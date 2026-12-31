# New Year 2027

A static countdown to 1 January 2027, 00:00 Pakistan Standard Time, followed by canvas fireworks and a greeting written by golden particles. No build step, backend or dependencies (Google Fonts only, with fallbacks).

## Features
- Fixed target `2027-01-01T00:00:00+05:00`; late visitors go straight to the celebration.
- Six firework styles with gravity, trails and secondary bursts.
- Separate canvases for fireworks and particle text.
- Responsive, pauses in hidden tabs, respects reduced motion.

## Visitor name
First-time visitors are asked for a name (with Skip; it continues after 12 seconds if untouched). The name is saved in that browser only. A link ending in `?name=Ali` uses that name without asking. To be asked again, clear the site data.

## Run locally
Open `index.html`, or run `python3 -m http.server` and visit http://localhost:8000.

## Development mode
In `script.js`, set `developmentMode: true`.
- A countdown of `testCountdownSeconds` replaces the real one.
- `forceCelebration: true` skips the countdown.
- Keys (keyboard only): `R` restart, `F` fireworks only, `T` particle text only.

**Set `developmentMode: false` before deploying.** Both test settings are then ignored.

## Deploy to GitHub Pages
1. Create a repository named `new-year-2027`.
2. Upload all files, including `preview.png`, to its root. Link previews assume the site is at `https://amaanshakeel.github.io/new-year-2027/`.
3. Open Settings, then Pages.
4. Choose "Deploy from a branch", then `main` and `/ (root)`.
5. Save, wait for the deployment, and open the URL shown.
