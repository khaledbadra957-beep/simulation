# Science Simulations · Design plan

One set of rules for every page, so 26 labs look like one site.
Based on the 20 Nov 2026 review (PhET's interview research, PhET, Brilliant, CK-12, oPhysics, Physics Classroom, Gizmos).

**The rule behind all the others: the scene can be anything; everything around it is the same on every lab.**

---

## 1 · The lab screen ("stage")

```
┌──────────────────────────────────────────────────────────────┐
│ ←  Pulse at a Boundary   Physics · G11        ⛶ Full  ◐ Dark │  top bar, 56 px
├───────────────────────────────────────────┬──────────────────┤
│                                           │ Group 1          │
│                SCENE                      │  · · ·           │
│    (fills the space, any style)           │ Group 2          │  control panel
│                                           │  · · ·           │  300–340 px
│                                           │ Group 3          │  (scrolls only if
│ ▶ Pause   ↺ Again   ───●──────  1.62 s    │  · · ·           │   it must)
├───────────────────────────────────────────┴──────────────────┤
│ ⌂  [▢ Intro] [▢ Lab] [▢ Predict]                 ⟲ Reset  ? Guide │  bottom bar, 64 px
└──────────────────────────────────────────────────────────────┘
```

- **One screen, no page scroll** on a laptop (1440×900) or a smartboard (1920×1080).
- **Scene on the left**, as big as possible. It owns its look (carbon well, glassware bench, space…).
- **Play / pause / step along the bottom of the scene**, always in that order, always there.
- **Control panel on the right**, a different background from the scene (PhET: students must tell them apart).
- **What students see instead of the panel (Mr Khaled, 31 December 2026): tags.** `stage-tags.js` hides the panel and makes one small tag for each control. The drawing gets the full width. A tag stands on the part it changes (3D scenes with `TAG_ON`) or in one line under the drawing. Press it: a small card opens beside it with the slider and the box to type in. Drag it left or right: the value changes at once. The readings stay in one line and keep changing while a card is open. Long text of the panel is said by the student ("Explain this screen"), not shown. The panel stays in `body.html`: write it as before, with a `<label>` and an `<output>` for each control. "Your exercise", Challenge and full view keep their old layout.
- **Bottom bar = the only navigation.** One level of screens, each with a real thumbnail. No second row of tabs.
- **Reset is the same round orange button, bottom right, on every lab.**
- **Phones (< 860 px wide):** top bar (one line), scene, play controls, then the panel; the page scrolls.
- **The x=? icon** (`solve-all.js`) floats only on pages without the student (camera pages, old pages). In a lab the student's menu opens the solver.
- **Phone held sideways:** the whole drawing fits between the two bars (`--low-scene` in `site.css`; `--low-own` for a lab with a drawing of its own). Do not make the story labs lower than `--low-scene`: their labels touch.
- **Arabic:** the top and bottom bars start on the right on *every* screen of the lab. `lab-guide.js` turns them; a lab does not.
- **Words in a canvas:** write the font by name (`"Atkinson Hyperlegible"`, `"IBM Plex Mono"`). A canvas cannot read `var(--body)` and makes the words 10 px.

Opt in with `<html class="stage-ui">` and the markup in §6. Labs not yet converted keep working as before.

## 2 · Screens

| Screen | What it has |
|---|---|
| **Intro** | The main idea. At most **one group** of controls. Nothing marked `data-adv`. |
| **Lab** (one or more) | Everything, in **about 3 groups of about 3 controls**. Extras go in a closed "More" section. |
| **Challenge / Predict** | Questions, the sketch, the game. |

Each screen **adds** to the one before (PhET video: each screen introduces new representations).
Screens are listed in `window.LAB.screens`; thumbnails live in `thumbs/<lab>-<screen>.jpg` (made by `tools/thumbs.py`).

## 3 · Words

- Labels are **1–3 words**, sentence case. Students read 1–3 words at a time (PhET).
- **No paragraphs on the lab screen.** Explanations, questions and lesson notes go in the Guide.
- No UPPERCASE typewriter labels. Monospace is **only for numbers and readings**.
- Results say what happened in a few words ("Reflected · upright"), the maths stays behind "Show the maths".

## 4 · Colour (about 20 tokens, in `site.css`)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F4F5F1` | `#0E161A` | page behind everything |
| `--surface` | `#FFFFFF` | `#152229` | panels, cards, bars |
| `--sunk` | `#EEF1EC` | `#0F1A1F` | inputs, segmented controls, wells |
| `--stage` | `#FFFFFF` | `#0F1B20` | default scene background |
| `--ink` | `#13232B` | `#E6EEF0` | text |
| `--muted` | `#55666E` | `#9AB0B8` | secondary text |
| `--line` | `#D9DED7` | `#263840` | borders, dividers |
| `--accent` | `#0A6A88` | `#56C3DF` | anything you press; selected state |
| `--on-accent` | `#FFFFFF` | `#06222B` | text on accent |
| `--reset` | `#E2632B` | `#F0844F` | Reset only |
| `--focus` | `#E2632B` | `#F59E5B` | keyboard focus ring |
| `--ok` / `--bad` | `#1E8A55` / `#C0392B` | `#4ACB8A` / `#FF8A7A` | right / wrong |
| `--c-teal` `--c-terra` `--c-green` `--c-ochre` `--c-violet` `--c-rose` | | | data and roles |

**Role colours mean the same thing on every lab** (colour is read before labels):
teal = the main object / spring 2 / transmitted · terra = reflected / force / heat out · green = incident / spring 1 / products ·
ochre = the thing you change (the knob, the ratio) · violet = chemistry particles · rose = the bead or point you are watching.

No grid paper on lab pages; a grid appears only inside a scene where it measures something.

## 5 · Type, spacing, shape

- **Bricolage Grotesque 800**: lab title (20 px in the top bar), homepage titles. Nothing else.
- **Atkinson Hyperlegible**: everything you read. Body 15–16 px, labels 14–15 px bold, never under 13 px.
- **IBM Plex Mono 600**: numbers, readings, units.
- Spacing steps: 4 · 8 · 12 · 16 · 24 · 32.
- Radius: 8 px for controls, 12 px for panels and scenes, round only for the Reset button and small tags.
- Touch targets ≥ 44 px on touch screens.

### Present mode (the classroom screen)
The **Present** button in the top bar (from 1200 px wide) and Guide > For teachers > Present mode set `html.lg-present`, and it stays on in every lab. Both use `LabPresent` in `lab-guide.js` (`on()`, `toggle()`, event `labpresent`). At 1920×1080: words and numbers 18 px or more, buttons and small tags 16 px or more, no page scroll.
- `sim-kit.js` draws the 2D picture `V.k` times bigger (up to 1.65) on a smaller `V.w` × `V.h`. Draw with `V.w` and `V.h` as always. `V.k > 1` means Present mode is on.
- The 14 built chemistry labs draw with `fit(canvas)` from `labsrc/core_base.js`. In Present mode it scales the drawing up to 1.8 times and gives a smaller `w` × `h`; `canvas.__k > 1` means Present mode is on. For the place of a finger use `ptIn(canvas, event)`, and for the size in drawing units use `boxIn(canvas)`: never `clientX` or `getBoundingClientRect()` alone. `parts.js` scales its marks by itself.
- `titration-lab.html` has its own `fit`, `fitK` and Present rules in its style block.
- Test: `node tools/phone_test.js <page> --present on --size 1920x1080` (words that lie on each other, buttons you cannot reach) and `node tools/ux_check.js <page> --present on` (sizes).
- In a drag, divide screen positions by `SimKit.viewScale(view)`.
- Sizes of the panel, captions and buttons: the `--pr-…` tokens at the end of `site.css`.
- Check: `node tools/ux_check.js <page> --present on --size 1920`.

## 6 · Components (markup)

```html
<html class="stage-ui">
<header class="topbar">
  <a class="tb-back" href="index.html" aria-label="All simulations">…</a>
  <h1>Lab name</h1><span class="tb-tag">Physics · G11</span>
  <span class="tb-space"></span>
  <button class="tb-btn" data-tool="fs">Full screen</button>
  <button class="tb-btn" data-tool="theme">Dark</button>
</header>
<main class="screens">
  <section class="screen" data-screens="intro lab">
    <div class="play">
      <div class="scene"><canvas></canvas></div>
      <div class="transport">…play / pause / step…</div>
    </div>
    <aside class="panel">
      <section class="group"><h2>Group name</h2> … </section>
      <section class="group" data-adv>…only in Lab…</section>
    </aside>
  </section>
  <section class="screen solo" data-screens="predict">…</section>
</main>
<script>window.LAB = { screens: [ {id:'intro',name:'Intro'}, {id:'lab',name:'Lab'}, {id:'predict',name:'Predict'} ], reset: function(){…} };</script>
<script src="lab-guide.js"></script>
```

- **Buttons:** `.btn` (outline), `.btn.primary` (filled accent), `.btn-reset` (round orange, bar only).
- **Choice of one:** segmented control `.seg` (radio behaviour). **On/off:** checkbox, at most 3–4 per group (students turn them on, rarely off).
- **Number to change:** slider + a value pill in mono; the object in the scene is draggable whenever possible (students touch the object first).
- **Group:** `.group` with an `h2` of 1–2 words. Advanced groups get `data-adv` (hidden on Intro).

## 7 · Homepage (the calm page, Mr Khaled, 30 December 2026)

Mr Khaled turned down a bold look (very large black type, dark green board): the site must feel **calm and quiet**. This section wins over section 9 for the homepage.

- One near-white page colour from top to bottom (`--page`), no grey bands, no gradients, no shadows, no card borders. A thin line parts the sections.
- One accent: the site teal, for one solid button, links and the chosen filter (`--accent-soft`). The hero title is 42–64 px, weight 600. Body text is 17 px.
- First screen: the title, one button, one text link, and the Roller Coaster film with thin live bars under it (kinetic, potential, total). Nothing lies on the film.
- Lab library: grade, subject and topic in one plain column beside the labs (above them on phones). A lab is a picture on a soft tile (`--tile`), its title, and one line: grade and subject, or the book module when a grade is chosen.
- The first six labs are chosen by hand (`FIRST`). Use cut-out pictures of our own 3D apparatus (`ART`, `img/home/`) where they exist, screen pictures for the rest.
- A grade picked: labs in **textbook order**. All grades: the topic groups.
- One card per experiment. A camera version is a small "Also with camera" link. No SIM numbers, no cut-off descriptions, no icons before words.
- **Background** (`home-scene.js`): scrolling goes down from the sky, past hills, through rock layers with a fossil, to a salt crystal. Pale paper-cut shapes (`--sc-*`), moved with transforms only. Every scene colour must keep 4.5:1 with ink, muted and accent text. Still for reduced motion.
- **The student guide** (`helper.js`, `helper-student.js`, `helper-voice.js`) replaces the tour on the homepage. Sami or Noura stands in the corner; on request the student goes to each part, points, tries it, and says it in English or Arabic. Rules: no sound before a press; every word is also on the card; the visitor's own filters come back at the end; the guide can be hidden. The card says that the voices are made by a computer (the voice licence asks for it).
- **No window opens by itself (2 January 2027; only a lab story may).** A visitor said that the site looks made by AI; a chat box that covered the first screen was the main reason. On a first visit the student only says "Need help? Press me." in one small line for 9 seconds. The first words of the page are Mr Khaled's own ("I'm Khaled Badra…"), not a slogan. Buttons use plain words ("See the labs").
- **The same student in every lab (31 December 2026)**: a flat drawing (SVG, `helper-student.js`), like a big emoji. A parachute brings them to a physics lab, a bubble to a chemistry lab. Pressing the student opens **one menu for all help**: Show me this lab, Tell me the story, Explain this screen, Parts, Find the part, Solve an exercise, Guide and worksheet, All simulations, voice on/off, Sami or Noura. Do not add separate Help, Tour, Parts or Guide buttons to a lab. A lab's story is the student's speech card with Back and Next. `lab-guide.js` makes the menu (`helpMenu()`) and the tour steps (`tourSteps()`); `LAB.noStory()` returns true when the story does not belong to the screen. Nobody has touched the lab yet: the student presses Run and Reset. The card must never lie on the part it talks about, and nothing to press may lie under the student.
- A `LAB.tour` text needs a line with exactly the same words in `tools/helper_lines.json`; without it the step is silent.
- **The stories are spoken too (31 December 2026).** Each step of a lab story has four recordings (Sami, Noura, English, Arabic) in `audio/story/<lab>/`. They load one by one, only when the sound is on. The id of a recording is made from the words, so after a change in a story the sound button of that step is hidden until it is recorded again: `node tools/story_texts.js <lab>`, then `tools/story_voices.py <lab>`. `tools/say_math.py` says how formulas, numbers and units are read aloud; the words on the screen stay as they are.
- **Formulas in an Arabic line** keep their own direction: a power, a minus sign and a bracket such as [H₃O⁺] stay with their number (`iso()` in `sim-kit.js`, `unicode-bidi:plaintext` in `site.css`).
- **New words for the guide:** edit `tools/helper_lines.json`, then run `tools/helper_voices.py` (it makes `audio/helper/*.mp3` and `helper-voice.js`).

## 8 · Before publishing any change

Test at 1440×900, 1920×1080 and 390×844, in light and dark. Check: no page scroll on the first two; nothing overlaps; every control reachable; text ≥ 13 px.

## 9. Science Simulations front end, proposed 12 December 2026, waiting for Mr Khaled

Show the Roller Coaster lab in the hero: a short silent film of its own 3D ride, light and dark, with live KE, GPE and total bars, a Pause button and a link to the lab (no stock-style art). It stays still for reduced motion and data saver. (The standing wave was taken off the homepage on 30 December 2026.) A student can change the amplitude of a standing wave and watch a single rose bead move while the ends stay fixed. Pause holds the string at its current position. The hero film does not mirror in Arabic, because it contains readings and signs. Keep text and readings upright.

Put the lab search, grade and subject choices together directly below the hero. Give topics a compact index beside the experiments on large screens and a single disclosure on phones. Keep module and lesson order under each grade, real thumbnails, camera links, Share and QR, Top labs, the newest lab and the teacher’s bilingual sections. Include every experiment link in the static page.

### Shared visual rules

- Use the existing paper and ink tokens. Light surfaces are white on #F4F5F7 with #13232B type. Dark surfaces are #152229 on #0E161A with #E6EEF0 type. Use #0A6A88 or #56C3DF for actions and selection. Keep the orange orbit and Reset, violet chemistry and the existing roles for teaching colours. Text needs 4.5 to 1 contrast and controls need 3 to 1.
- Use Bricolage Grotesque 800 for the 44–88 px homepage title, 28–36 px section headings and 20–24 px lab titles. Set Atkinson Hyperlegible labels at 15–18 px and body text at 16–20 px. Use IBM Plex Mono 600 for values with units. Arabic uses Tahoma or Noto Sans Arabic, line height 1.65 and isolated left-to-right quantities.
- Space on 4, 8, 12, 16, 24 and 32 px steps. Use 8 px control radii, 12 px panels and 44 px minimum hit areas. Use a single hairline between control groups, a 1 px contact shadow under the experiment cards in light mode and the existing dialog shadow for overlays.
- Keep a 56 px lab header, one clear selected tab, the largest available scene and a 300–340 px control panel. Place each reading beside its label and adjustment. Keep guided steps adjacent to their scene and use the same selection treatment for challenge choices. Stack in reading order on phones. Give the smartboard the larger labels.
- Animate only transforms and opacity. Use 160 ms for tabs and page entry, 180 ms for card lift and one short topic loop on hover or keyboard focus. Keep focus immediate. Stop the wave when paused, offscreen or the tab is hidden. Reduced motion starts with a still scene and instant state changes. Keep content readable before enhancement. Use native HTML, SVG, CSS and JavaScript.
