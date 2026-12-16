MODEL: Gemini 4 Carbon · High

TASK 10: New lab "Gravitation: Satellites and Newton's Cannon" (Inspire Physics Grade 10, Module 7, Lessons 1–2).

Repo: khaledbadra957-beep/simulation. Pull the latest main first and read AGENTS.md again.
Branch: gemini/gravitation. Folder: labsrc/grav → gravitation-lab.html. Copy the structure of a recent kit lab (labsrc/binding or labsrc/shm).
Register with `python3 labsrc/addlab.py labsrc/grav`, build with `python3 labsrc/mklab.py labsrc/grav`. Never edit the generated .html.
Home card in meta.json: "s": "phys", "g": "10", "tp": "fields", "m": "Module 7", "o": 7.2, "sim": 64 (fixed number; ChatGPT is taking 62 and 63). Tag "Physics · G10".
keplers-laws.html already teaches Kepler's three laws. Do not edit it and do not repeat it; link to it at the start of the story.
Open a PR. Never merge. Thumbnails and the social image are Claude's job.

BOOK FACTS (use only these; never invent a book number. Lines marked "Claude's check" are worked out by Claude, not printed in the book: use them to test your numbers, do not label them as book answers)
- Newton's law of universal gravitation: Fg = G m₁m₂ / r², G = 6.67 × 10⁻¹¹ N·m²/kg². The forces on the two masses are equal and opposite.
- Proportional reasoning: doubling one mass doubles the force; doubling the distance gives a quarter of the force (inverse square).
- Cavendish balance: two 7.26 kg balls 0.30 m apart attract with 3.9 × 10⁻⁸ N. Knowing G lets us "weigh the Earth".
- Newton's cannon on a mountain: the faster the ball, the farther it lands, until it falls around the Earth in an orbit.
- Satellite in a circular orbit: v = √(G mE / r), T = 2π √(r³ / (G mE)), where r is measured from Earth's centre.
- Example 2: a satellite 225 km above Earth's surface, r = 6.60 × 10⁶ m. Find its speed and period.
  Claude's check (mE = 5.97 × 10²⁴ kg): v ≈ 7.77 × 10³ m/s, T ≈ 5.34 × 10³ s (about 89 minutes).
- Practice: the Moon takes 27.3 days at 3.9 × 10⁵ km; find the period of a satellite at 6.70 × 10³ km.
  Claude's check: about 88.5 minutes.
- Landsat 8 makes about 14 orbits a day. A geosynchronous satellite takes one day and stays over the same place.
  Claude's check: geosynchronous radius ≈ 4.22 × 10⁷ m (about 3.58 × 10⁴ km above the surface).
- Astronauts in orbit are in free fall: they and the station fall around the Earth together, so they feel weightless.
- Gravitational field g = G mE / r², drawn as arrows pointing to Earth's centre, weaker farther away.
- Use Earth radius 6.38 × 10⁶ m and mass 5.97 × 10²⁴ kg. Mr Khaled will check them against the book's Table 1.

TABS (guided story beats in English and Arabic, 3D view with a 2D fallback when WebGL is off)
1. Universal gravitation: two balls on a track. Sliders for both masses and the distance. Equal and opposite force arrows that grow and shrink, the live Fg with the numbers, and a graph of F against r with a marker. Buttons "double a mass" and "double the distance" show ×2 and ×¼. Feature the Cavendish 7.26 kg balls at 0.30 m.
2. Newton's cannon: Earth with a very tall mountain and a cannon. A launch-speed slider. Slow shots land near the mountain, faster ones land farther, and at orbital speed the ball circles the Earth. Keep the trail of each shot.
3. Satellites: a satellite on a circular orbit with an altitude slider. Live r, v and T with the numbers. Presets: Example 2 (225 km), the practice satellite (6.70 × 10³ km), Landsat, geosynchronous (the satellite stays above one spot while the Earth turns). One beat on astronauts in free fall.
4. Gravitational field: arrows around the Earth, and a probe you drag outwards with a live g = G mE / r²; g at the surface ≈ 9.8 N/kg.
5. Challenge: 10 GEN questions with changing numbers (Fg, ratio questions when a mass or the distance changes, orbital speed and period, r = radius + altitude, field strength at a height). Wrong options from real mistakes: used the altitude as r, forgot to square r, used r² in the period instead of r³, left km in the formula.

lab-guide.js: add the lab's guide entries the normal way (addlab.py does it for a new lab). Arabic in correct Modern Standard Arabic, right to left. Use the kit's iso() for powers of ten in Arabic.

RULES
- No new CDN, library or tracker (three.js r128 is in vendor/). No music. Sound effects only if they explain the science, with an on/off button that starts off (the kit's snd.blip).
- Use simple three.js shapes for Earth, the mountain, the cannon and the satellite. Earth must be clearly an Earth (blue and green, no photo texture).
- The full-screen "3D" button comes from sim-kit.js. Check that it opens, shows the controls and closes.
- Before you open the PR, pull the latest main again. If index.html or lab-guide.js conflict, keep both labs' entries and keep sim 64.

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 390×844 phone, WebGL off. No console errors and no sideways scroll.
- Check every number above appears correctly in the lab and in the Challenge.
- Then run the Impeccable "audit" (.agents/skills/impeccable; read .agents/skills/README.md first) as a self-check for accessibility and phone layout. Fix what is inside your lab only.

IN THE PR
- What changed, the book facts used, how you tested, what the audit found and fixed, and screenshots of each tab.
