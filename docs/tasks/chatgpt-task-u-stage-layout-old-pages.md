MODEL: GPT-6.3 Astra · High

> **Update, 21 December 2026:** Claude did the pilot (Torque and Esterification) because Mr Khaled asked for it. Do not redo those two. Claude then did Kepler's Laws, Capacitors, Enthalpy and Entropy the same way. Ask Mr Khaled who does the other 4 pages (Reaction Rates, Chemical Equilibrium, Equilibrium Table, Titration) before you start.

TASK U: Move the 10 oldest lab pages to the shared lab screen ("stage" layout, DESIGN.md sections 1 and 6).

These 10 pages are hand-written (no `labsrc/` folder), so edit the `.html` directly. They load `site.css` and `lab-guide.js`, but they do not use `<html class="stage-ui">` or `window.LAB.screens`. So they still have their own tab row, their own Reset and their own layout, and they do not look like the other labs.

| Page | Subject |
|---|---|
| torque-lab.html | Physics G10 |
| keplers-laws.html | Physics G10 |
| capacitors-lab.html | Physics G12 |
| esterification-lab.html | Chemistry G12 |
| enthalpy-lab.html | Chemistry G11 |
| entropy-lab.html | Chemistry G11 |
| reaction-rates-lab.html | Chemistry G11–12 |
| chemical-equilibrium-lab.html | Chemistry G11–12 |
| equilibrium-table-lab.html | Chemistry G11 |
| titration-lab.html | Chemistry G10–12 (do it last) |

WORK IN TWO STEPS
1. Pilot PR: `torque-lab.html` and `esterification-lab.html` only. Branch `chatgpt/stage-pilot`. Put before-and-after screenshots in the PR and wait for Mr Khaled's yes.
2. After his yes: the other 8 pages, in one or two PRs (branch `chatgpt/stage-old-pages`). Do Titration last: its "4 · Real lab" tab (burette readings, concordant titres, error analysis, pH plot) is new and must keep working exactly as it does now.

Pull the latest main and read AGENTS.md and DESIGN.md again before each step. Open PRs into main. Never merge.

PAGES TO COPY
- Hand-written pages already on the stage layout: `kinetics-lab.html`, `wave-speed-lab.html`, `pulse-at-a-boundary.html`, `electrons-lab.html`.
- The markup in DESIGN.md section 6, and the tokens and components in `site.css` / `kitchen-sink-preview.html`.

WHAT TO DO ON EACH PAGE
1. Add `class="stage-ui"` to `<html>`. Use the shared top bar: back link, lab title, subject tag, Full screen and Dark buttons.
2. Turn the page's own tabs into `window.LAB.screens` (same ids and names), so the bottom bar from `lab-guide.js` is the only navigation. Remove the old tab row. If the page has hash links (#tab), they must still open the same tab.
3. Give `window.LAB.reset` a function that calls the page's existing reset code. Remove the page's own Reset button, so Reset is the one round orange button at the bottom right, as on every other lab.
4. Layout per screen: the scene on the left, as big as possible; play, pause and step under the scene; the control panel on the right (300–340 px) in about 3 groups. Extra controls go in a closed "More" section. Long text moves to the Guide (DESIGN.md section 3).
5. Use `site.css` tokens. Delete hard-coded page colours where a token exists. Keep the role colours (DESIGN.md section 4).
6. Phones (< 860 px): top bar, scene, play controls, then the panel; the page scrolls. No sideways scroll at 375 and 390.

DO NOT CHANGE
- Any science: equations, values, presets, worked examples, Challenge questions and answers. Move them; do not rewrite them. If a value looks wrong, leave it and list it in the PR for Claude to check against the book.
- Arabic text (you may move it, keep it right to left).
- `lab-guide.js` behaviour, `sim-kit.js`, other pages, `index.html` cards. If `site.css` needs a new component, add it there and show it in `kitchen-sink-preview.html` (AGENTS.md section 6b), and say so in the PR.
- No new CDN, library or tracker. Keep any existing sound effects and their on/off button.

Thumbnails (`thumbs/`, `og/`) are Claude's job after the merge. Tell Claude which screen ids changed.

TESTING (AGENTS.md section 6 and DESIGN.md section 8)
- 1440×900 and 1920×1080: no page scroll, nothing overlaps, every control can be reached. Light and dark.
- 390×844 and 375×812: no sideways scroll, text at least 13 px, touch targets at least 44 px.
- Arabic on: right to left, equations not broken.
- Every tab, the Guide, Reset, Full screen and Dark work. Old hash links open the right tab. No console errors.
- Compare with main: every number and every Challenge question is the same as before.

IN THE PR
- What changed on each page: tab names before and after, where Reset moved, what moved into "More" or into the Guide.
- How you tested.
- Before-and-after screenshots for each page at 1440×900 and 390×844, light and dark (in a secret Gist, not in the repo).
- Any value that looked wrong (left unchanged).

NEXT (not in this task)
Task V will be a design proposal, with a mockup first, for two buttons on every lab: a Projector (high-contrast) button and a teacher "Copy link" that opens a lab with chosen settings. Do not start it until Mr Khaled says yes.
