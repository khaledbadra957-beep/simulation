MODEL: Gemini 4 Carbon · High

TASK 16: Calm screens, tap cards and the 2D/3D switch for two Grade 10 physics labs (the same work as Task 15).

Labs, one PR each, in this order:
1. Forces in One Dimension: folder `labsrc/forces` → `forces-lab.html`. Branch `gemini/calm-forces`.
2. Ramp and Friction: folder `labsrc/ramp` → `ramp-friction-lab.html`. Branch `gemini/calm-ramp`. Start after the first PR is open.

Pull the latest main and read AGENTS.md and docs/tasks/README.md again before each lab.
Build with `python3 labsrc/mklab.py labsrc/<folder>`. Never edit the generated .html. Commit the folder and the rebuilt .html together.
Open a PR into main. Never merge. Thumbnails and the social image are Claude's job.

WHY
Both labs already have a 3D scene (with the Sculta push cart, crate and storage box models), but 2D and 3D share one busy screen. Your Task 15 labs (Projectiles, Generators) and Momentum, Sound, SHM, Magnetism, Fluids, Wave Optics and Gravitation give students a calm screen per view, tap cards and one bar button per topic. Forces and Ramp should look and work the same way.

MODEL TO COPY
- `labsrc/proj` and `labsrc/gen` (your Task 15, PRs #168 and #169), and `labsrc/mom` (PR #157).
- Tap a 3D part: AGENTS.md section 5 (`mesh.userData.part` and `three.tap`).
- Keep the existing Sculta models and their ModelKit calls exactly as they are. When you add `userData.part` to a part that a model replaces, set it on the group that holds the model too, so a tap on the model still works.

NO BOOK FACTS IN THIS TASK
Do not change any physics, number, preset, worked example, guided-story value, Challenge (`GEN`) question or Arabic sentence. Move them; do not rewrite them. If a number looks wrong, leave it and list it in the PR for Claude to check against the book.

WHAT TO BUILD (the same in both labs)
1. Separate screens for each topic: a 3D screen (`<id>3d`) and a 2D screen (`<id>`, `no3d: true`). Keep Challenge.
   - 3D screen: only the 3D scene, the guided story, Pause, Restart, camera views and the full-screen button. No formula boxes on the canvas.
   - 2D screen: the flat drawing only, as big as it can be, with round drag handles (`role="slider"`) where a value can be dragged (for example the push force arrow, the ramp angle, a vector tip).
2. One bar button per topic: the 2D twin is hidden in `.lg-nav` and `.lg-home`. A `2D | 3D` switch (`viewSwitch`) with the storage keys `forces:view` and `ramp:view`.
   - On 3D: the switch sits inside `.scene`, top left, after the icon-only full-screen button.
   - On 2D: the switch sits in a bar just above `.scene` (never on the drawing), with an icon-only 2D full-screen button.
   - The chosen view is remembered across topics. Old links open the exact view: `#push #lift #fall` (forces) and `#floor #ramp #vectors` (ramp) open 2D; the new `…3d` links open 3D. If a topic has no 3D scene (check `vectors`), keep it as one 2D screen with no switch, and say so in the PR.
3. Tap cards in both 2D and 3D, with the same calm card look as Projectiles and Gravitation: buttons at least 44 px; near the tap on a laptop, docked under the drawing on a phone; close on ×, Escape or a tap on empty space; a drag never opens a card; Enter opens a 2D part from the keyboard.
   - The card shows the part's name, one short line about it, and the slider or choice for that part. Use the lab's existing sliders and values only.
   - Suggested parts (change them if a part does not exist in the scene):
     - Forces: cart (mass), push arrow (force), friction arrow, net force arrow, person in the elevator, scale, elevator (motion), falling object, drag arrow, weight arrow.
     - Ramp: box or crate (mass), floor surface or ramp surface (material and μ), ramp (angle), weight and its two parts, normal force arrow, friction arrow, push arrow; Vectors: each vector arrow and the resultant.
4. Calm panels: one tip line and 1–2 visible buttons per screen. All other sliders, presets and "How to calculate" steps go inside a closed "More settings". At most 3 "Right now" rows, in words with symbols, plus a short key under the drawing that names every symbol.
5. Free-body diagrams stay readable: arrow labels never overlap each other or the object, at 390 px too.

RULES
- Change only `labsrc/forces` and `forces-lab.html` (PR 1), or `labsrc/ramp` and `ramp-friction-lab.html` (PR 2). Do not change `sim-kit.js`, `site.css`, `lab-guide.js`, `model-kit.js` or anything in `models/`. If you need a kit feature, ask in the PR.
- Arabic in correct Modern Standard Arabic, right to left. Keep symbols and units left to right inside Arabic text (F = 49 N).
- No new CDN, library or tracker. No music. Keep any existing sound effects and their on/off button.
- Every lab must still work with WebGL off (the 3D screen shows the 2D drawing).

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 390×844 and 375×812 phones, WebGL off (`--disable-webgl --disable-webgl2`). No console errors and no sideways scroll.
- Check every old hash link and the view memory.
- Tap every part in 2D and in 3D with a mouse, a touch and the keyboard, including the parts drawn by the Sculta models.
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

NEXT (not in this task)
Motion Graphs and Free Fall (`labsrc/motion`) and Roller Coaster (`labsrc/coaster`) come next, in Task 17.
