# Away Gains
Flat static PWA. Upload every file in this archive to the root of a GitHub repository. No source subfolders or build dependencies are required.

## GitHub Pages
Settings → Pages → Deploy from a branch → main → /(root) → Save. Open the published URL. For Vercel or Cloudflare Pages use the static/Other preset, no build command, output directory `.`. HTTPS is needed for offline service workers.

## Local verification
Run `npm install` then `npm run build` (syntax checks and engine tests). Run `npm run dev` and open localhost:8080. Browser testing: enter profile, select a day, record sets and food, reload, export/import JSON, print each booklet. Install using browser install or iOS Share → Add to Home Screen. Offline use requires an initial successful online load.

## Printing
Booklet tab → choose volume → Print / Save PDF. A4 landscape, actual size, duplex short edge, disable browser headers/footers. Each volume has 22 imposed sides, 44 A5 pages. Print a test sheet first.

## Limitations
This is a dependency-free JavaScript implementation rather than the requested React/TypeScript/Tailwind stack, chosen for direct root-only GitHub Pages hosting. No stock photographs are included; original SVG icons are used. Google fonts require connectivity on first load and have system fallbacks. Meal portions are illustrative estimates, not exact macro-matched recipes. No cloud sync, payments, accounts, or clinical validation. Browser and physical print testing are required before commercial release. Changing profile/rotation can change the exercise associated with existing logs; export a backup first. Local data can be lost if browser storage is cleared.
