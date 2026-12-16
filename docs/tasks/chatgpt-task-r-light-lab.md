MODEL: GPT-6.3 Astra · High

TASK R: New lab "Light: Brightness, Colour and Polarization" (Inspire Physics Grade 11, Module 15 "Fundamentals of Light", Lessons 1–2).

Repo: khaledbadra957-beep/simulation. Pull the latest main first and read AGENTS.md again.
Branch: chatgpt/light-lab. Folder: labsrc/light → light-lab.html. Copy the structure of a recent kit lab (labsrc/binding or labsrc/quantum).
Register with `python3 labsrc/addlab.py labsrc/light`, build with `python3 labsrc/mklab.py labsrc/light`. Never edit the generated .html.
Home card in meta.json: "s": "phys", "g": "11", "tp": "optics", "m": "Module 15", "o": 15.1, "sim": 62 (fixed number; Gemini is taking 64 and 65 and your Task S takes 63). Tag "Physics · G11".
Open a PR. Never merge. Thumbnails and the social image are Claude's job.

BOOK FACTS (use only these; never invent a book number. Lines marked "Claude's check" are worked out by Claude, not printed in the book: use them to test your numbers, do not label them as book answers)
- Light travels in straight lines (ray model). Luminous sources give out light; illuminated objects reflect it. Materials are opaque, translucent or transparent.
- Luminous flux P is measured in lumens (lm). Illuminance E = P / (4πr²), in lux (lx). It follows an inverse-square law: a 1750 lm lamp at 1.00 m and at 2.00 m.
  Claude's check: 139 lx at 1.00 m, 34.8 lx at 2.00 m (a quarter).
- Example 1: a 1750 lm lamp hangs 2.50 m above a desk. Find the illuminance on the desk.
  Claude's check: E ≈ 22.3 lx.
- White light through a prism splits into colours. c = λf, c = 3.00 × 10⁸ m/s.
- Additive colours (light): red + green → yellow, green + blue → cyan, red + blue → magenta, red + green + blue → white. Complementary colours add to white.
- Subtractive colours (dyes and pigments): the primary pigments are cyan, magenta and yellow. A pigment absorbs some colours and reflects the rest. Chlorophyll is the book's example.
- Polarization by filtering (polarizer) and by reflection (glare). Malus's law: I₂ = I₁ cos²θ.
  Claude's check: θ = 0° → 100%, 30° → 75%, 45° → 50%, 60° → 25%, 90° → 0% of I₁.
- Doppler effect for light: f_obs = f(1 ± v/c); a receding galaxy shows a red shift of its hydrogen lines.
- Practice: a galaxy recedes at 6.55 × 10⁶ m/s; the hydrogen line is 486 nm.
  Claude's check: shift ≈ 10.6 nm, observed line ≈ 497 nm (the book's printed answer may round differently).

TABS (guided story beats in English and Arabic, 3D view with a 2D fallback when WebGL is off)
1. Brightness: a lamp over a desk with a light meter. Sliders for lamp power (lm) and height (m). Live E = P/(4πr²) with the numbers. A button that doubles the height shows E falling to a quarter. Feature Example 1. A short beat on opaque, translucent and transparent sheets in front of the lamp.
2. Colour mixing: three spotlights (red, green, blue) on a white wall with switches; the overlaps show yellow, cyan, magenta and white. A second view with cyan, magenta and yellow filters or paint on white paper (subtractive). Show what colour a coloured object looks under coloured light.
3. Polarizers: unpolarized light through a polarizer, then an analyser you can rotate. Live I₂ = I₁ cos²θ with a graph of I₂ against θ and a marker at the current angle. A glare beat: light reflecting off water, and a polarizing filter turned to cut the glare.
4. Red shift: a hydrogen spectrum line at 486 nm from a galaxy; a speed slider (towards and away); the line moves to blue or red with the live calculation. Feature the 6.55 × 10⁶ m/s practice problem.
5. Challenge: 10 GEN questions with changing numbers (illuminance, inverse square, additive and subtractive mixing, complementary colours, Malus angle and intensity, red or blue shift direction, c = λf). Wrong options from real mistakes: forgot to square r, used 2πr² or πr², used cos θ instead of cos²θ, mixed up additive and subtractive results, shift in the wrong direction.

lab-guide.js: add the lab's guide entries the normal way (addlab.py does it for a new lab). Arabic in correct Modern Standard Arabic, right to left.

RULES
- No new CDN, library or tracker (three.js r128 is in vendor/). No music. Sound effects only if they explain the science, with an on/off button that starts off.
- Optional 3D models with Sculta (lamp, light meter, polarizer filters, prism): follow docs/sculta-guide.md and load them with model-kit.js. Simple three.js shapes are fine too.
- The full-screen "3D" button comes from sim-kit.js. Check that it opens, shows the controls and closes.
- Before you open the PR, pull the latest main again. If index.html or lab-guide.js conflict, keep both labs' entries and keep sim 62.

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 375×812 and 390×844 phones, WebGL off. No console errors and no sideways scroll.
- Check every number above appears correctly in the lab and in the Challenge.

IN THE PR
- What changed, the book facts used, how you tested, and screenshots of each tab at 1440×900 and 390×844.
