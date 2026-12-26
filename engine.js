export const rotations=['11/3','10/4','17/4','3/1','14/14','21/7'];
export const equipment=['Rack','Dumbbells','Cables','Leg machines','Upper machines','Pull-up bar','Bands'];
export const defaults={industry:'Data centres / construction',environment:'Onshore',catering:'Self-catered',weight:90,height:183,age:33,sex:'male',frame:'medium',goal:'recomp',rotation:'11/3',offset:0,workSteps:10000,homeSteps:5500,start:'',work:['Dumbbells','Leg machines','Upper machines','Cables'],home:['Dumbbells'],joint:true,topup:false};
export function targets(p,work){const b=(10*p.weight+6.25*p.height-5*p.age+(p.sex==='male'?5:-161))*(p.frame==='large'?1.03:p.frame==='small'?.97:1);const t=b*1.25+(work?p.workSteps:p.homeSteps)*.00048*p.weight;const protein=Math.round(p.weight*(p.goal==='fat_loss'?2.2:2.05)),fat=Math.round(p.weight*.7);const offset=p.goal==='fat_loss'?(work?-580:-520):p.goal==='lean_bulk'?(work?250:200):-400;const carbs=Math.max(70,Math.round((Math.max(1500,t+offset)-4*protein-9*fat)/4));return {kcal:4*protein+9*fat+4*carbs,protein,carbs,fat};}
export function calendar(p){let n=0;const [on,off]=p.rotation.split('/').map(Number);return Array.from({length:70},(_,i)=>{const pos=(i+p.offset)%(on+off),work=pos<on;const lift=work?pos%3!==2: p.topup&&pos===on+1;const session=lift?n++%4:-1;let date='';if(p.start){const d=new Date(p.start+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);date=d.toISOString().slice(0,10)}return {i,work,session,date,express:work&&pos===on-1&&lift};});}
const row=(name,sets,reps,rest,choices,fallback,cue)=>({name,sets,reps,rest,choices,fallback,cue});
export const sessions=[
{title:'Lower A · Quads & core',rows:[
row('Quad builder',4,'8–10','150s',{'Leg machines':'Leg press','Dumbbells':'Goblet squat'},'Bodyweight squat','Controlled depth'),
row('Hamstrings',3,'10–12','90s',{'Leg machines':'Seated leg curl','Bands':'Band leg curl'},'Glute bridge walkout','Slow lowering'),
row('Quad isolation',3,'12–15','90s',{'Leg machines':'Leg extension','Dumbbells':'Reverse lunge'},'Supported split squat','Pain-free range'),
row('Adductors',3,'12–15','90s',{'Leg machines':'Hip adductor machine'},'Side-lying adduction','Control each rep'),
row('Calves',4,'12–15','60s',{'Dumbbells':'DB calf raise'},'Standing calf raise','Pause at top'),
row('Core',3,'10/side','60s',{},'Dead bug','Brace gently')]},
{title:'Upper A · Strength',rows:[
row('Chest',4,'8–10','120s',{'Upper machines':'Neutral chest press','Dumbbells':'DB floor press'},'Push-up','Neutral grip'),
row('Back',4,'8–10','120s',{'Upper machines':'Chest-supported row','Cables':'Seated cable row','Dumbbells':'Supported DB row'},'Prone W raise','Support torso'),
row('Upper chest',3,'10–12','120s',{'Upper machines':'Incline chest press','Dumbbells':'DB floor press'},'Push-up','Controlled tempo'),
row('Lats',3,'10–12','90s',{'Cables':'Lat pulldown','Pull-up bar':'Pull-up','Bands':'Band pulldown'},'Prone pulldown','Avoid swinging'),
row('Shoulders',3,'10–12','90s',{'Upper machines':'Shoulder press','Dumbbells':'DB shoulder press'},'Pike push-up','Comfortable range'),
row('Arms',3,'12–15','60s',{'Cables':'Rope curl / pressdown','Dumbbells':'Hammer curl / extension'},'Self-resisted curl / close push-up','Smooth reps')]},
{title:'Lower B · Posterior chain',rows:[
row('Glutes',4,'8–12','120s',{'Dumbbells':'DB hip thrust','Rack':'Barbell hip thrust'},'Glute bridge','Avoid hyperextension'),
row('Hamstrings',3,'10–12','90s',{'Leg machines':'Leg curl','Bands':'Band curl'},'Bridge walkout','Slow lowering'),
row('Back',3,'12–15','90s',{'Dumbbells':'Supported single-leg RDL'},'Bird dog','Neutral spine'),
row('Quads',3,'10/side','90s',{'Dumbbells':'Goblet squat'},'Supported reverse lunge','Controlled depth'),
row('Calves',4,'10–15','60s',{'Dumbbells':'DB calf raise'},'Standing calf raise','Full comfortable range'),
row('Core',3,'12/side','60s',{'Cables':'Pallof press','Bands':'Band Pallof press'},'Side plank','Brace gently')]},
{title:'Upper B · Hypertrophy',rows:[
row('Chest',3,'8–12','120s',{'Dumbbells':'DB floor press','Upper machines':'Chest press'},'Push-up','Controlled tempo'),
row('Back',3,'10–12','90s',{'Cables':'Single-arm cable row','Dumbbells':'Supported DB row'},'Prone W raise','Support torso'),
row('Chest fly',3,'12–15','90s',{'Upper machines':'Pec deck','Cables':'Cable fly'},'Isometric palm press','Comfortable range'),
row('Lats',3,'10–12','90s',{'Cables':'Lat pulldown','Pull-up bar':'Pull-up'},'Prone pulldown','No swinging'),
row('Delts',4,'12–15','60s',{'Dumbbells':'Lateral raise','Cables':'Cable lateral raise'},'Unloaded lateral raise','Slow reps'),
row('Rear delts',3,'12–15','60s',{'Upper machines':'Reverse pec deck','Dumbbells':'Rear delt raise'},'Prone T raise','Control'),
row('Arms',3,'12–15','60s',{'Dumbbells':'Curl / triceps extension','Cables':'Rope curl / extension'},'Self-resisted curl / close push-up','Smooth reps')]}];
export function exercise(r,p,work){const eq=work?p.work:p.home;if(!p.joint&&r.name==='Quad builder'&&eq.includes('Rack'))return 'Barbell squat';return Object.entries(r.choices).find(([k])=>eq.includes(k))?.[1]||r.fallback;}
export const foods=[['Chicken breast',180,295,55,0,6],['Lean steak',180,340,50,0,14],['White fish',180,180,39,0,2],['Salmon',180,370,40,0,23],['Eggs',150,230,19,2,16],['Whey',30,120,24,3,1],['Greek yogurt',200,130,20,8,1],['Cooked rice',200,260,5,56,1],['Potatoes',250,215,5,48,0],['Porridge',250,320,13,50,7],['Toast',80,210,8,36,3],['Banana',120,105,1,27,0],['Chilli',250,380,32,18,19],['Curry',280,490,34,22,29],['Fried fish',200,460,28,32,24],['Vegetables',150,65,4,11,0],['Olive oil',10,90,0,0,10]];
export const supplements=['Whey (if needed to meet protein)','Creatine monohydrate (optional, 3–5 g/day)','Vitamin D (follow local guidance)','Omega-3 (if appropriate)','Magnesium (if appropriate)'];
export function totals(log){return foods.reduce((a,f,i)=>{const q=Number(log[i]||0);['kcal','protein','carbs','fat'].forEach((k,j)=>a[k]+=f[j+2]*q);return a},{kcal:0,protein:0,carbs:0,fat:0});}
export function impose(){return Array.from({length:11},(_,i)=>[[44-2*i,1+2*i],[2+2*i,43-2*i]]).flat();}
