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
- **Bottom bar = the only navigation.** One level of screens, each with a real thumbnail. No second row of tabs.
- **Reset is the same round orange button, bottom right, on every lab.**
- **Phones (< 860 px wide):** top bar (one line), scene, play controls, then the panel; the page scrolls.
- **The x=? icon** floats over every lab (`solve-all.js`). Its place is the bottom corner on the Guide side. Keep fixed buttons out of that corner; a panel gets free space at its end so everything can scroll clear of the icon.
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

## 7 · Homepage

- One filter row: search, the grade ruler (All, 7 to 12), Physics / Chemistry.
- A grade picked → labs in **textbook order** (Module, Lesson). All grades → about ten topic groups.
- **One row per experiment**: real picture, title, grade. A camera version is a small "Also with camera" link in the same row.
- No SIM numbers, no cut-off descriptions.
- The first screen is a working experiment (`home-ride.js`), with the numbers of the Roller Coaster lab.

## 7b · The School board look (Mr Khaled, 30 December 2026)

One real piece of apparatus, free on a flat colour. Very large words. Rulers and ink rules do the work of boxes.

- **Join a page:** put the class `look-bench` on `<html>` and load Rubik (`family=Rubik:wght@400..900`). For a built lab, write `"look": "bench"` in `meta.json`. Pages without the class do not change. The rules are at the end of `site.css`.
- **Colour:** white, ink, and one dark green school board (`--ride`, `--band`) behind the experiment and the lab room. **No yellow** (Mr Khaled, 30 December 2026).
- **Every grade has its colour**, `--g7` to `--g12`: the colours of universal indicator at pH 7 to pH 12, green to violet (the exact colours differ a little between makers). They show on the grade ruler, as a small square beside the grade, and on the chosen button in a lab (`data-g` on `<html>`, from the grade in `meta.json`). Always write the grade too: colour alone is not enough.
- **Colours with a meaning** stay for the science: kinetic energy blue `--kinetic`, potential energy green `--potential`, thermal energy red. The same on the homepage and in the lab.
- **Type:** one family, Rubik (it has Arabic letters). Titles 800, words 400 to 600, readings 700.
- **Buttons:** one solid button for each group. The others are plain words. The chosen one has the colour of the grade.
- **Sliders** look like rulers.
- **Not in this look:** rounded cards, pills, shadows, small labels over titles, 01 / 02 / 03, coloured side stripes, little line icons as decoration, gradients.
- **Pictures** in `img/home/` come from our own labs.
- Now on: the homepage and the Roller Coaster lab.

## 8 · Before publishing any change

Test at 1440×900, 1920×1080 and 390×844, in light and dark. Check: no page scroll on the first two; nothing overlaps; every control reachable; text ≥ 13 px.

## 9. Science Simulations front end, proposed 12 December 2026, waiting for Mr Khaled

Show the Roller Coaster lab in the hero: a short silent film of its own 3D ride, light and dark, with live KE, GPE and total bars, a Pause button and a link to the lab (no stock-style art). It stays still for reduced motion and data saver. Place the standing wave under the lab library in “Try it here”. A student can change the amplitude of a standing wave and watch a single rose bead move while the ends stay fixed. Pause holds the string at its current position. The hero film does not mirror in Arabic, because it contains readings and signs. Keep text and readings upright.

Put the lab search, grade and subject choices together directly below the hero. Give topics a compact index beside the experiments on large screens and a single disclosure on phones. Keep module and lesson order under each grade, real thumbnails, camera links, Share and QR, Top labs, the newest lab and the teacher’s bilingual sections. Include every experiment link in the static page.

### Shared visual rules

- Use the existing paper and ink tokens. Light surfaces are white on #F4F5F7 with #13232B type. Dark surfaces are #152229 on #0E161A with #E6EEF0 type. Use #0A6A88 or #56C3DF for actions and selection. Keep the orange orbit and Reset, violet chemistry and the existing roles for teaching colours. Text needs 4.5 to 1 contrast and controls need 3 to 1.
- Use Bricolage Grotesque 800 for the 44–88 px homepage title, 28–36 px section headings and 20–24 px lab titles. Set Atkinson Hyperlegible labels at 15–18 px and body text at 16–20 px. Use IBM Plex Mono 600 for values with units. Arabic uses Tahoma or Noto Sans Arabic, line height 1.65 and isolated left-to-right quantities.
- Space on 4, 8, 12, 16, 24 and 32 px steps. Use 8 px control radii, 12 px panels and 44 px minimum hit areas. Use a single hairline between control groups, a 1 px contact shadow under the experiment cards in light mode and the existing dialog shadow for overlays.
- Keep a 56 px lab header, one clear selected tab, the largest available scene and a 300–340 px control panel. Place each reading beside its label and adjustment. Keep guided steps adjacent to their scene and use the same selection treatment for challenge choices. Stack in reading order on phones. Give the smartboard the larger labels.
- Animate only transforms and opacity. Use 160 ms for tabs and page entry, 180 ms for card lift and one short topic loop on hover or keyboard focus. Keep focus immediate. Stop the wave when paused, offscreen or the tab is hidden. Reduced motion starts with a still scene and instant state changes. Keep content readable before enhancement. Use native HTML, SVG, CSS and JavaScript.
