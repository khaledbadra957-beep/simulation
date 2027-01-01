# Rules for AI helpers working on this repo

Read this whole file before you change anything.

This is **Mr Khaled's science simulations site**: free, interactive labs for chemistry and physics students (Grades 9–12) at a school in Madinah, Saudi Arabia, using the McGraw-Hill **Inspire** books (Saudi edition).
Live site: https://khaledbadra957-beep.github.io/simulation/ (GitHub Pages, served straight from `main`).

Three AI helpers work on this repo: Claude, ChatGPT and Gemini (see section 6c). Mr Khaled decides what goes live.

---

## 1. Mr Khaled's rules (always)

1. **Science must be correct first.** Use values, wording and examples from the Inspire books. If you are not sure of a value, say so in the PR. Do not guess silently.
2. **Sound is welcome (rule changed by Mr Khaled, Dec 10, 2026).** Labs may use sound effects that explain the science (a motor hum that follows the speed, a click when a switch closes, bubbling, a tone at the real frequency). Always give a visible sound on/off button, start quiet, and keep every lab fully usable with sound off. Ask Mr Khaled before adding background music.
3. **Short, simple English.** Students are not native speakers. Short sentences, common words.
4. **Arabic help** where it is useful (labels, captions, the guided story). Arabic must be correct Modern Standard Arabic, right-to-left.
5. **Works everywhere:** laptop 1440×900, classroom smartboard 1920×1080, phone 390×844, in light and dark mode.
6. **Exercises must be universal (Mr Khaled, Dec 24, 2026).** A student must be able to type any exercise, not only the book's: any numbers, any common unit, any quantity as the unknown. See section 5b.
7. **No new outside services:** no trackers, no analytics, no new CDNs or libraries. three.js r128 is already in `vendor/`.

## 2. How to work in Git

- **Never push to `main`, never merge.** Mr Khaled merges.
- Make a branch named after yourself: `chatgpt/<short-topic>`, `gemini/<short-topic>` or `claude/<topic>`, and open a pull request into `main`. All helpers push from Mr Khaled's account, so the branch prefix is how we tell the work apart.
- Before you start, check the open PRs and branches. If another helper already works on the same lab or file, pick another task or ask Mr Khaled.
- One topic per PR. Keep it small.
- Do not change files you were not asked to change (other labs, `index.html` cards, shared CSS) unless the task says so.
- In the PR description, fill in the template: what changed, which book pages the values come from, how you tested.
- Before starting, pull the latest `main`. Do not work on someone else's open branch.

## 3. Where things are

| Path | What it is |
|---|---|
| `*.html` (root) | The live pages, one per lab. `index.html` is the homepage. |
| `labsrc/` | **Sources** for 17 labs, and the scripts that build them. |
| `sim-kit.js` | The shared 2D/3D story engine (guided scenes, cameras, Arabic). Used by the newest labs. |
| `site.css`, `tour.js`, `lab-guide.js`, `qr.js`, `parts.js`… | Shared files used by many pages. Change only if asked. |
| `lab-guide.js` | The teacher guide text for each lab. |
| `stage-tags.js` | Turns the side panel of a lab into small tags on the experiment (DESIGN.md section 1). Write the panel in `body.html` as before. In a kit lab, `window.TAG_ON` at the end of `lab.js` says on which 3D part a slider's tag stands. Claude owns it. |
| `helper.js`, `helper-student.js`, `helper-voice.js`, `audio/helper/` | Sami and Noura, the drawn student on the homepage and in every lab, with one menu for all help (DESIGN.md section 7). New words: `tools/helper_lines.json`, then `tools/helper_voices.py`. |
| `audio/story/`, `tools/story_texts.js`, `tools/story_voices.py`, `tools/say_math.py` | The lab stories spoken by Sami and Noura, in English and Arabic. After you change a story (`beats`), ask Claude to record it again: until then that step has no sound button. |
| `vendor/three.min.js` | three.js r128. Do not upgrade. |
| `airdrop-physics.js`, `airdrop-scene.js` | The AirDrop lab: the physics (no drawing) and the 3D world. After any change to the physics run `node tools/airdrop_test.js`: all checks must pass. Claude owns them. |
| `thumbs/`, `og/` | Card pictures and social pictures, made by `tools/thumbs.py` and `tools/og.py`. |
| `DESIGN.md` | The design rules every lab follows (layout, colours, controls). Read it before UI work. |
| `docs/image-making.md`, `tools/prep_images.py` | How to make, check and add AI pictures (Nano Banana 3 in Google Flow): textures in `img/tex/`, apparatus drawings in `img/apparatus/`. |

### The golden rule about built pages

These 17 pages are **built** from `labsrc/`. **Never edit the `.html` file for these directly.** Your change will be lost at the next build. Edit the files in the folder, then rebuild:

| Folder | Page |
|---|---|
| `labsrc/airdrop` | airdrop-lab.html |
| `labsrc/atom` | atom-lab.html |
| `labsrc/coaster` | roller-coaster-lab.html |
| `labsrc/dens` | density-lab.html |
| `labsrc/elec` | electrolysis-lab.html |
| `labsrc/gas` | gas-laws-lab.html |
| `labsrc/ionic` | ionic-compounds-lab.html |
| `labsrc/mix` | mixtures-lab.html |
| `labsrc/mol` | molecule-shapes-lab.html |
| `labsrc/mole` | mole-lab.html |
| `labsrc/motion` | motion-graphs-lab.html |
| `labsrc/nuc` | nuclear-lab.html |
| `labsrc/orx` | organic-reactions-lab.html |
| `labsrc/ph` | acids-bases-ph-lab.html |
| `labsrc/redox` | redox-lab.html |
| `labsrc/solu` | solutions-lab.html |
| `labsrc/som` | states-of-matter-lab.html |

Every other page (for example `galvanic-cell-lab.html`, `torque-lab.html`, the `hands-on-*.html` pages) is hand-written: edit that `.html` directly.

Each folder has 4 files:
- `meta.json`: title, description, tabs, homepage card, teacher guide, answers.
- `style.css`: styles for this lab only.
- `body.html`: the screens.
- `lab.js`: the code.

Build and register:
```bash
python3 labsrc/mklab.py labsrc/<folder>    # writes <page>.html in the repo root
python3 labsrc/addlab.py labsrc/<folder>   # only for a NEW lab: homepage card, teacher guide, thumbnail setup
bash labsrc/thumbs.sh <page-stem>          # only for a NEW lab: card and social pictures (needs playwright + chromium)
```
Commit the folder **and** the rebuilt `.html` together.

## 4. Challenge questions (the "Challenge" tab)

In `lab.js` there is a `GEN` array. Each item is a function that returns
`[question, options, indexOfCorrectOption, explanation]`:

```js
()=>{const v=pick([5,12,15]),t=pick([3.0,4.0,2.5]);
 return [`A motorcyclist moves at a constant ${v} m/s for ${t.toFixed(1)} s from x = 0. Where is it at the end?`,
  uniq(v*t,[v/t,v+t,v*t*2],' m'), 0,
  `x = vt + xᵢ = ${v} × ${t.toFixed(1)} = ${sf(v*t)} m.`]},
```
- `pick(array)` chooses a value. `uniq(right, [wrong…], unit)` makes 4 different options with the right one first, so the index is `0`. Options are shuffled on screen.
- Wrong options should come from real student mistakes (wrong sign, forgot to square, mixed units).
- Use proper symbols: `−` (minus), `×`, `²`, `ᵢ`, `Δ`. Use the book's numbers and significant figures.

## 5. Story labs built with sim-kit.js

The newest labs (`labsrc/coaster`, `labsrc/motion`, the 3D tab in `labsrc/som`) use `SimKit.mount(host, SPEC)`. Copy the pattern from `labsrc/motion/lab.js`:
- `params`: the sliders.
- `elements`: the parts students can point at.
- `beats`: the guided scenes, each with a caption in English and Arabic and the exact slider values.
- `module`: physics (`step`), readouts, 2D drawing, the 3D scene (`three.build`, `three.update`) and cameras.

- **Tap a 3D part** (sim-kit, Dec 18): set `mesh.userData.part = 'id'` on a mesh or group in `three.build`, and give `three.tap(id, state, P, info)`. A tap (less than 5 px movement) on that part calls it with the id; a tap on empty space calls it with `null` (close your card). `info` has `x`, `y` (screen point), `point`, `host`, `lang`. Dragging still turns the camera. Lines, points and sprites never catch a tap; for a thin part (an orbit ring, a path, a distance line) add a transparent or invisible mesh with its own `userData.part` as the tap area. Open the same tap card as the 2D screens, placed near `info.x, info.y`.

- **Speed:** the kit draws on every frame, and it asks for `readout` about 12 times a second. Update your panel (texts, buttons, an open tap card) in `readout`, never in `draw2d` or `three.update`. In a hand-written loop, write a text only when it is new. Never build a card's buttons again while it is open: a press on them is lost.

Every lab must still work with WebGL off (2D drawing) and in Arabic.

## 5b. "Your exercise": the universal solver

- `solve-kit.js` is the shared solver. Model to copy: the "YOUR EXERCISE" part of `labsrc/motion/lab.js`. `solve-phys.js` holds the physics equations that the labs share (second model to copy: `labsrc/forces/lab.js`). `solve-draw.js` has the drawing tools: arrows at any angle, free-body diagram, velocity–time graph (model: `labsrc/ramp/lab.js`). Claude owns these files; ask for a feature instead of changing them.
- A lab gives the kinds of exercise, their quantities and their equations. The kit finds the way to the answer, converts units, writes every step in English and Arabic, and gives the lab all the numbers.
- Never refuse a number because it is big, small or not whole. Change the scale of the drawing instead.
- If a number is missing, does not agree with the others, or cannot happen, say so in one short sentence. Never show a wrong answer.
- If the solver uses a value the student did not give (for example a start position of 0), show that value next to the answer.
- If there are two correct answers, show both.
- **Read my question** (`ex-read.js` + `read-kit.js`, `read-circuit.js` for electricity, `read-momentum.js` for momentum, `read-phys.js` for the nine physics topics below and `read-chem.js` for chemistry): the student types or pastes a question, in English, Arabic or French. French has no reader of its own: `read-french.js` writes the question again in simple English (one line for each word rule), and a French word it does not know makes the reader ask. Our own reader finds the kind, the numbers and the unknown with word rules (no AI, nothing is sent anywhere) and fills the boxes. When it is not sure it asks: a wrong answer that looks sure is worse than a question. Nothing is solved before a person has checked the numbers. After any change to `read-kit.js`, `read-french.js`, `read-circuit.js`, `read-momentum.js`, `read-phys.js`, `read-chem.js`, `solve-kit.js` or a kind in a solver lab, run `node tools/read_test.js`: WRONG must stay 0. Claude owns `read-kit.js`; send wordings it does not understand and they go in the test.
- **For teachers, in the same window:** copy our instructions into an AI app you already use, send it a question or photo, and paste its answer (it starts with `LAB:`). The instructions come from the lab sources: after you change a kind, an option or a quantity in a solver lab, run `node tools/ex_catalog.js` and commit `ex-catalog.js`, `ex-guide.js` (the text for the AI app, loaded only when it is asked for) and `solve-kinds.js`. A new solver lab: add one line to `LABS` in that script and in `tools/read_test.js`, and load `ex-read.js` in its `body.html`.
- **One solver for every lab:** the floating **x=?** icon (`solve-all.js`, loaded by `lab-guide.js` and `hand-kit.js`) opens `solver.html` beside the lab; on a phone it fills the screen. Students can drag the icon. In a lab with the student, the student's menu opens it and the icon is hidden. It holds every kind of every solver lab. The kinds come from `solve-kinds.js`: never edit that file; change `labsrc/<lab>/lab.js` and run `node tools/ex_catalog.js`, which writes `ex-catalog.js`, `ex-guide.js` and `solve-kinds.js`. The code between `YOUR EXERCISE` and `THE PICTURE` must not use anything from the rest of the lab. Claude owns these files.
- **More physics** (Dec 2026): torque, work, gravity, fluids, heat, waves, optics, fields and quantum also live in `labsrc/solver/<topic>.js` (81 kinds) and show only in `solver.html`; in `tools/ex_catalog.js` they have `sub: 'phys'`. Product formulas use `SolvePhys.mono`. `read-phys.js` is one table: for each kind the words that point to it, and for each box its quantity, the words near a number and the words that ask for it. Claude owns these files.
- **Chemistry** has no lab with a solver tab. Its kinds live in `labsrc/solver/<topic>.js` (10 topics) and show only in `solver.html`; in `tools/ex_catalog.js` they have `sub: 'chem'`. `solve-chem.js` reads formulas, names and reactions, balances reactions and gives molar masses. In `solver.html`, `NEAR` says which topic each lab opens on. Claude owns these files.
- Before the PR, test each kind with random numbers: make a true motion first, hide one quantity, and check that the solver finds it again.

## 6. Testing before you open a PR

1. Serve the repo: `python3 -m http.server 8765`, then open `http://localhost:8765/<page>.html`.
2. Check the three sizes (1440×900, 1920×1080, 390×844) in light and dark mode.
3. Open the browser console: **no errors.**
4. Press the Arabic button: the text reads right-to-left, and equations are not broken.
5. Check every number you changed against the book, and write the book page in the PR.
6. **Phone test** (Dec 2026). A small Chrome window does not find what goes wrong on a phone. Three ways, all with the rules of `phone-check.js` (page too wide, cut words, covered or unreachable buttons, empty drawing, words in a drawing that lie on each other, errors, every button pressed):
   - `python3 tools/phone_test.py all --shots <dir>`: WebKit, the engine of Safari, at the size an iPhone shows (393×659). Set-up is in the file.
   - `node tools/phone_test.js all`: Android Chrome with touch, 360×640. Add `--lang ar`, `--size 734x343` (sideways), `--first on` (first visit).
   - `phone-check.html` on the live site, opened on a **real phone**: it checks all labs by itself and gives a report to copy. Nothing is sent.
   Then look at the pictures yourself. A rule cannot see that a label in a 3D picture is too small to read.

If you cannot run a browser, say so clearly in the PR ("not tested in a browser").

## 6b. UI/UX designer role (ChatGPT)

ChatGPT is the standing UI/UX designer and front-end owner of the site (Mr Khaled, Dec 2026).
- One design system: tokens and components in `site.css`, shown in `kitchen-sink-preview.html`. Add a token or component there before any one-off style; no hard-coded colours in labs.
- Do not change `lab-guide.js` behaviour. Restyle through `site.css` with `html body` specificity (its CSS loads after `site.css`).
- Big design changes (new layout, navigation, component): propose first with screenshots or a mockup, wait for Mr Khaled's yes, then build on a `chatgpt/<topic>` branch and open a PR. Never merge.
- Before designing a screen, study 3-5 matching references from `docs/design-references.md`, write what pattern you learned (not a copy), and log it there. Never copy another site's logo, brand, illustrations, copy or exact layout.
- Targets: 44px touch, contrast 4.5:1 text / 3:1 controls, visible focus, light + dark, English + Arabic (line-height 1.65, LTR isolation for symbols), `prefers-reduced-motion`, no sideways scroll at 375/390.
- Claude still checks the science against Inspire, compares each PR with main, remakes thumbnails/og and merges only on Mr Khaled's word.
- Design skills: `.agents/skills/hallmark` (design rules, "study" a reference, build), `.agents/skills/impeccable` (critique, audit, polish) and `.agents/skills/ui-ux-pro-max` (checklist for a finished screen). Use them only when the task names them. Read `.agents/skills/README.md` first: the scripts were removed on purpose, and this repo's rules win over the skills (fonts, Arabic, students, science).

## 6c. Who does what (three AI helpers, Dec 2026)

| Helper | Owns | Does not |
|---|---|---|
| ChatGPT (`chatgpt/`) | UI/UX and front-end: layout, site.css tokens/components, homepage, phone layout, motion, accessibility (see 6b) | change science values or sim-kit physics |
| Gemini (`gemini/`) | Content builder: new scenes in existing kit labs and new labs, from the list in the task, with the book facts given in the task; Challenge questions; Arabic text; self-testing | change `site.css`, `lab-guide.js` or `sim-kit.js` core (ask for a kit feature instead) |
| Claude (`claude/`) | sim-kit engine (timeline, cameras, live equations, VR/AR), science check against the Inspire books for every PR, main-vs-PR comparison, thumbnails/og, previews, merging only on Mr Khaled's word | redesign pages without ChatGPT's design |

- Each task message names one helper and one topic. If a task needs a file another helper owns, say so in the PR and keep that change small.
- Book values come only from the task message (the helpers do not have the Inspire pages). If a number is missing, ask; never invent one and present it as the book's.
- Model to copy for a kit lab: `labsrc/forces/`. Edit `labsrc/`, rebuild with `python3 labsrc/mklab.py`, never edit the generated `.html`.

## 7. Open questions (ask Mr Khaled, don't guess)

None now. The braking value 8.5 m/s² in the Motion Graphs story is an example, not a book value to check. Students can type any value in "Your exercise".
