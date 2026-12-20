MODEL: Gemini 4 Carbon · High

TASK 15: Calm screens, tap cards and the 2D/3D switch for two more physics labs (Tasks 12 + 14 together).

Labs, one PR each, in this order:
1. Projectiles and Circular Motion: folder `labsrc/proj` → `projectile-circular-lab.html`. Branch `gemini/calm-proj`.
2. Generators and Transformers: folder `labsrc/gen` → `generators-lab.html`. Branch `gemini/calm-gen`. Start after the first PR is open.

Pull the latest main and read AGENTS.md again before each lab.
Build with `python3 labsrc/mklab.py labsrc/<folder>`. Never edit the generated .html. Commit the folder and the rebuilt .html together.
Open a PR into main. Never merge. Thumbnails and the social image are Claude's job.

WHY
Both labs already have a 3D scene, but 2D and 3D share one busy screen. Your Sound, SHM, Magnetism, Momentum, Fluids, Wave Optics, Gravitation and Chemistry of Life PRs gave students a calm screen per view, tap cards and one bar button per topic. These two labs should look and work the same way.

MODEL TO COPY
- `labsrc/sound` (PR #152 for Task 12, PR #163 for Task 14) and `labsrc/mom` (PR #157). The switch first came from `labsrc/optics`.
- Tap a 3D part: AGENTS.md section 5 (`mesh.userData.part` and `three.tap`).

NO BOOK FACTS IN THIS TASK
Do not change any physics, number, preset, worked example, guided-story value, Challenge (`GEN`) question or Arabic sentence. Move them; do not rewrite them. If you find a number that looks wrong, leave it and list it in the PR for Claude to check against the book.

WHAT TO BUILD (the same in both labs)
1. Separate screens for each topic: a 3D screen (`<id>3d`) and a 2D screen (`<id>`, `no3d: true`). Keep Challenge.
   - 3D screen: only the 3D scene, the guided story, Pause, Restart, camera views and the full-screen button. No formula boxes on the canvas.
   - 2D screen: the flat drawing only, as big as it can be, with round drag handles (`role="slider"`) where a value can be dragged.
2. One bar button per topic (Task 14): the 2D twin is hidden in `.lg-nav` and `.lg-home`. A `2D | 3D` switch (`viewSwitch`) with the storage keys `proj:view` and `gen:view`.
   - On 3D: the switch sits inside `.scene`, top left, after the icon-only full-screen button.
   - On 2D: the switch sits in a bar just above `.scene` (never on the drawing), with an icon-only 2D full-screen button.
   - The chosen view is remembered across topics. Old links open the exact view: `#launch #circle #relative` (proj) and `#wire #ac #lenz #transformer` (gen) open 2D; the new `…3d` links open 3D.
3. Tap cards in both 2D and 3D, with the same calm card look as Sound and Gravitation: buttons at least 44 px; near the tap on a laptop, docked under the drawing on a phone; close on ×, Escape or a tap on empty space; a drag never opens a card; Enter opens a 2D part from the keyboard.
   - The card shows the part's name, one short line about it, and the slider or choice for that part. Use the lab's existing sliders and values only.
   - Suggested parts (change them if a part does not exist in the scene):
     - Projectiles: launcher (angle, speed), ball, path, landing point (range). Circular motion: ball, string, centre, velocity arrow, force arrow. Relative velocity: boat, current, river bank.
     - Generators: magnet (N and S), wire or coil, slip rings, brushes, meter. Transformer: primary coil, secondary coil, iron core.
4. Calm panels: one tip line and 1–2 visible buttons per screen. All other sliders, presets and "How to calculate" steps go inside a closed "More settings". At most 3 "Right now" rows, in words with symbols, plus a short key under the drawing that names every symbol.

RULES
- Change only `labsrc/proj` and `projectile-circular-lab.html` (PR 1), or `labsrc/gen` and `generators-lab.html` (PR 2). Do not change `sim-kit.js`, `site.css`, `lab-guide.js` or `model-kit.js`. If you need a kit feature, ask in the PR.
- Arabic in correct Modern Standard Arabic, right to left. Keep symbols and units left to right inside Arabic text (v = 12 m/s).
- No new CDN, library or tracker. No music. Keep any existing sound effects and their on/off button.
- Every lab must still work with WebGL off (the 3D screen shows the 2D drawing).

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 390×844 and 375×812 phones, WebGL off (`--disable-webgl --disable-webgl2`). No console errors and no sideways scroll.
- Check every old hash link and the view memory.
- Tap every part in 2D and in 3D with a mouse, a touch and the keyboard.
- The 5 full-screen checks, for every topic, at 1440×900 and 390×844:
  1. 3D full screen fills the screen and the model is not tiny.
  2. Tap a 3D part in full screen: the card opens and can be seen.
  3. The floating tools (`.fc-dot`) open and their buttons work.
  4. Press 2D in full screen: the drawing fills the screen, a 2D part can be tapped, and pressing 3D goes back to 3D full screen.
  5. Exit full screen: back to the normal page, same topic and view.
- Compare with main: every number on every screen and in the Challenge is the same as before.

IN THE PR
- What changed, with the bar before and after (English and Arabic).
- The list of tap parts per topic.
- The full-screen check table (PASS or FAIL for each topic).
- How you tested, and screenshots of normal 3D, normal 2D, full-screen 3D and full-screen 2D at 1440×900 and 390×844 (in a secret Gist, not in the repo).
- Any number that looked wrong (left unchanged).

LATER (not in this task)
Charge and Coulomb's Law (`labsrc/charge`) and Semiconductors and Diodes (`labsrc/solid`) have no 3D scene yet. They need new 3D benches first, so they will get their own task.
