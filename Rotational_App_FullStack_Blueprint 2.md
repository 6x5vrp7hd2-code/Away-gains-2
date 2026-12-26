# Rotational Worker Fitness & Nutrition App — Full-Stack Starter Blueprint

## 1. Recommended Monorepo Folder Structure (Expo + Supabase)

```text
rotafit-app/
├── app/                          # Expo Router (file-based navigation)
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── onboarding.tsx        # 3-step rotation, shift & location setup
│   ├── (tabs)/
│   │   ├── index.tsx             # Today's Wake-to-Sleep Timeline
│   │   ├── rotation.tsx          # Multi-week Rotation & Travel Calendar
│   │   ├── locations.tsx         # Saved Equipment & Food Environment Profiles
│   │   └── macros.tsx            # Calorie/Macro Calculator & Shift Adjustments
│   └── workout/[id].tsx          # Active Workout Player, Rest Timer & Set Logger
├── src/
│   ├── engine/
│   │   ├── macroCalculator.ts    # BMR/TDEE & shift-type macro distribution
│   │   ├── workoutGenerator.ts   # Filters exercises by equipment + fatigue_modifier
│   │   └── timelineBuilder.ts    # Maps wake_time + shift_type to +Hours Awake slots
│   ├── db/
│   │   ├── schema.ts             # Local SQLite / WatermelonDB offline schema
│   │   └── sync.ts               # Offline-first queue syncing with Supabase
│   └── lib/
│       └── supabase.ts           # Supabase client initialization
├── supabase/
│   ├── migrations/
│   │   └── 202612260001_init_schema.sql
│   └── functions/
│       └── generate-swap/        # Edge function for AI-assisted meal/workout swaps
└── package.json
```

---

## 2. Supabase PostgreSQL Database Migration (`202612260001_init_schema.sql`)

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. User Profiles & Macro Targets
create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  goal text check (goal in ('fat_loss', 'maintenance', 'muscle_gain')) default 'maintenance',
  bodyweight_kg numeric(5,2),
  target_calories integer not null default 2400,
  target_protein_g integer not null default 180,
  target_carbs_g integer not null default 240,
  target_fats_g integer not null default 75,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Saved Location Profiles (Equipment + Food Environment)
create table public.location_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  name text not null,
  equipment_available text[] not null default '{}',
  max_session_minutes integer not null default 35,
  food_environment text check (food_environment in ('canteen_mess_hall', 'hotel_eating_out', 'self_catering')) not null,
  cooking_facilities boolean default false,
  created_at timestamptz default now()
);

-- 3. Rotation Cycles & Blocks
create table public.rotation_cycles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  name text not null,
  start_date date not null,
  total_days integer not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table public.rotation_blocks (
  id uuid primary key default uuid_generate_v4(),
  cycle_id uuid not null references public.rotation_cycles(id) on delete cascade,
  day_start integer not null,
  day_end integer not null,
  location_id uuid references public.location_profiles(id) on delete set null,
  shift_type text check (shift_type in ('day_shift', 'night_shift', 'transit_travel', 'off_rotation')) not null,
  wake_time time not null default '06:00',
  bed_time time not null default '22:00',
  fatigue_modifier text check (fatigue_modifier in ('low_intensity_mobility', 'shift_flip_moderate', 'normal', 'progressive_overload')) default 'normal'
);

-- 4. Master Exercise & Meal Seed Libraries
create table public.exercises (
  id text primary key,
  name text not null,
  pattern text not null,
  equipment text not null,
  fatigue_cost text check (fatigue_cost in ('low', 'moderate', 'high')) not null,
  sets integer not null,
  reps text not null,
  rest_sec integer not null,
  cue text
);

create table public.meal_templates (
  id text primary key,
  title text not null,
  food_env text not null,
  timeline_slot text not null,
  shift_suitability text not null,
  calories integer not null,
  protein_g integer not null,
  carbs_g integer not null,
  fats_g integer not null,
  guidance text not null
);

-- 5. Daily Plan & Offline Set Logs
create table public.workout_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  logged_date date not null,
  exercise_id text references public.exercises(id),
  set_number integer not null,
  weight_kg numeric(5,2),
  reps_completed integer,
  rpe numeric(3,1),
  synced_at timestamptz default now()
);

-- Row Level Security (RLS)
alter table public.user_profiles enable row level security;
alter table public.location_profiles enable row level security;
alter table public.rotation_cycles enable row level security;
alter table public.rotation_blocks enable row level security;
alter table public.workout_logs enable row level security;

create policy "Users manage own profile" on public.user_profiles for all using (auth.uid() = id);
create policy "Users manage own locations" on public.location_profiles for all using (auth.uid() = user_id);
create policy "Users manage own cycles" on public.rotation_cycles for all using (auth.uid() = user_id);
create policy "Users manage own blocks" on public.rotation_blocks for all using (
  exists (select 1 from public.rotation_cycles c where c.id = cycle_id and c.user_id = auth.uid())
);
create policy "Users manage own logs" on public.workout_logs for all using (auth.uid() = user_id);
```

---

## 3. Core Deterministic Engine Logic (`src/engine/timelineBuilder.ts`)

```typescript
export interface TimelineSlot {
  offsetHours: string;
  clockTime: string;
  slotType: 'meal' | 'workout';
  title: string;
  details: string;
}

function addMinutesToTime(wakeTime: string, minutesToAdd: number): string {
  const [hours, mins] = wakeTime.split(':').map(Number);
  const totalMins = (hours * 60 + mins + minutesToAdd) % (24 * 60);
  const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const mm = String(totalMins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function buildWakeToSleepSkeleton(wakeTime: string, shiftType: string): TimelineSlot[] {
  const isNight = shiftType === 'night_shift';
  return [
    {
      offsetHours: '+0:30',
      clockTime: addMinutesToTime(wakeTime, 30),
      slotType: 'meal',
      title: isNight ? 'Wake-Up Crossover Fuel' : 'Wake-Up High-Protein Meal',
      details: 'High protein + moderate complex carbs to anchor circadian rhythm.'
    },
    {
      offsetHours: '+5:00',
      clockTime: addMinutesToTime(wakeTime, 300),
      slotType: 'meal',
      title: 'Mid-Shift Steady-Energy Meal',
      details: 'Lean protein + fibrous vegetables + controlled carbs to prevent mid-shift fatigue.'
    },
    {
      offsetHours: '+10:30',
      clockTime: addMinutesToTime(wakeTime, 630),
      slotType: 'meal',
      title: 'Pre-Session Light Fuel',
      details: 'Fast-digesting carbs + light protein 60–90 mins before training.'
    },
    {
      offsetHours: '+12:00',
      clockTime: addMinutesToTime(wakeTime, 720),
      slotType: 'workout',
      title: shiftType === 'transit_travel' ? '20-Min Travel Mobility & Core' : '25–35 Min Site/Hotel Session',
      details: 'Filtered automatically by location equipment and fatigue modifier.'
    },
    {
      offsetHours: '+14:00',
      clockTime: addMinutesToTime(wakeTime, 840),
      slotType: 'meal',
      title: 'Wind-Down Sleep-Support Meal',
      details: 'Slow-digesting protein + complex carbs; zero caffeine within 6 hours of bed.'
    }
  ];
}
```
