MODEL: GPT-6.3 Astra · High

TASK T: New lab "Thermal Energy: Heat, Calorimetry and Engines" (Inspire Physics Grade 11, Module 11, Lessons 1–2).

Repo: khaledbadra957-beep/simulation. Pull the latest main first and read AGENTS.md and docs/tasks/README.md again.
Branch: chatgpt/thermal-energy. Folder: labsrc/thermal → thermal-energy-lab.html. Copy the structure of a recent kit lab (labsrc/binding or labsrc/quantum).
Register with `python3 labsrc/addlab.py labsrc/thermal`, build with `python3 labsrc/mklab.py labsrc/thermal`. Never edit the generated .html.
Home card in meta.json: "s": "phys", "g": "11", "tp": "energy", "m": "Module 11", "o": 11.1, "sim": 66 (fixed number; 62–65 are taken). Tag "Physics · G11".
The chemistry labs Enthalpy, States of Matter and Entropy teach the same ideas in chemistry units (J/g·°C, kJ/mol). This lab is the physics version: J/(kg·K), J/kg and kelvin. Link to those three labs at the end of the story; do not change them.
Open a PR. Never merge. Thumbnails and the social image are Claude's job.

BOOK FACTS (use only these; never invent a book number. Lines marked "Claude's check" are worked out by Claude, not printed in the book: use them to test your numbers, do not label them as book answers)
Lesson 1 Temperature, Heat and Thermal Energy
- Temperature depends on the average kinetic energy of the particles. Two objects at the same temperature can hold different thermal energy (two muffins, one bigger).
- Thermal equilibrium: heat flows from hot to cold until the temperatures are equal.
- Kelvin and Celsius: T(K) = T(°C) + 273. 0 K is the lowest temperature.
- Heat moves by conduction, convection and radiation.
- Specific heat C, Table 1 in J/(kg·K): aluminium 897, brass 376, carbon 710, copper 385, glass 840, ice 2060, iron 450, lead 130, methanol 2450, silver 235, steam 2020, water 4180, zinc 388.
- Q = mCΔT. Book case: 10.0 kg of water from 80 K to 85 K (the book's wording; ΔT = 5 K).
  Claude's check: Q = 2.09 × 10⁵ J.
- Example 1: a 5.10 kg cast-iron skillet heated from 295 K to 373 K.
  Claude's check: Q ≈ 1.8 × 10⁵ J (1.79 × 10⁵ J).
- Calorimeter: in a closed, isolated system the heat lost by the hot object equals the heat gained by the cold one.
- Example 2: 0.50 kg of water at 15 °C; 0.10 kg of an unknown sample at 62 °C is added; the final temperature is 16 °C. Identify the substance.
  Claude's check: C ≈ 454 J/(kg·K) → iron (450).
Lesson 2 Changes of State and Thermodynamics
- Heating curve of 1.0 kg of water starting at 243 K: the temperature rises, stays flat while melting at 273 K, rises, stays flat while boiling at 373 K, then rises again (steam). On a constant-rate heating graph the slopes show heating and the flat parts show changes of state.
- Heat of fusion Hf (ice) = 3.34 × 10⁵ J/kg; heat of vaporization Hv (water) = 2.26 × 10⁶ J/kg. Q = mHf, Q = mHv.
  Claude's check for 1.0 kg from 243 K: ice to 273 K 6.18 × 10⁴ J; melting 3.34 × 10⁵ J; water 273 → 373 K 4.18 × 10⁵ J; boiling 2.26 × 10⁶ J.
- Example 3: melt 1.50 kg of snow at 0.0 °C and heat the water to 70.0 °C.
  Claude's check: 5.01 × 10⁵ J + 4.39 × 10⁵ J = 9.40 × 10⁵ J.
- First law of thermodynamics: ΔU = Q − W.
- A heat engine takes in heat at a high temperature, does work and gives out waste heat at a lower temperature. Refrigerators and heat pumps move heat from cold to hot using work.
- Second law: energy spreads out by itself; entropy ΔS = Q/T.

TABS (guided story beats in English and Arabic, 3D view with a 2D fallback when WebGL is off)
1. Temperature and heat: a box of moving particles with a temperature slider (speed ∝ temperature), a °C ↔ K readout, and two blocks touching that reach thermal equilibrium. One beat with conduction (metal rod), convection (water in a beaker) and radiation (lamp).
2. Specific heat: heat a sample on a hot plate. Choose the material from Table 1, set the mass and the temperature change; live Q = mCΔT with the numbers. Compare water and iron given the same heat. Feature the 10.0 kg water case and Example 1.
3. Calorimeter: drop a hot sample into water in an insulated cup and watch both temperatures meet. Show heat lost = heat gained. Feature Example 2 as a mystery sample the student identifies from Table 1.
4. Changes of state: heat 1.0 kg of ice from 243 K at a constant rate. Draw the heating curve live, with the flat parts labelled "melting" and "boiling" and the heat used in each stage. Feature Example 3.
5. Heat engine: an energy-flow diagram (hot reservoir → engine → work, waste heat → cold reservoir) with a piston animation. Show ΔU = Q − W. Switch to a refrigerator, where the arrows reverse and work goes in. One short beat on the second law: heat spreads from hot to cold by itself.
6. Challenge: 10 GEN questions with changing numbers (Q = mCΔT, °C ↔ K, calorimeter final temperature or unknown C, Q = mHf and mHv, multi-stage heating, first law). Wrong options from real mistakes: used J/g instead of J/kg, added 273 to a temperature change, forgot the melting stage, mixed up Hf and Hv, sign of W in ΔU = Q − W.

lab-guide.js: addlab.py adds the guide entries for a new lab. Arabic in correct Modern Standard Arabic, right to left. Use the kit's iso() for powers of ten in Arabic.

RULES
- No new CDN, library or tracker. No music. Sound effects only if they explain the science, with an on/off button that starts off.
- Optional 3D models with Sculta (insulated calorimeter cup with stirrer and thermometer, cast-iron skillet, hot plate, engine cylinder with piston): follow docs/sculta-guide.md and load them with model-kit.js. models/som-heater.glb already exists; reuse it if it fits.
- The full-screen "3D" button comes from sim-kit.js. Check that it opens, shows the controls and closes.
- Before you open the PR, pull the latest main again. If index.html or lab-guide.js conflict, keep both labs' entries and keep sim 66.

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 375×812 and 390×844 phones, WebGL off. No console errors and no sideways scroll.
- Check every number above appears correctly in the lab and in the Challenge.

IN THE PR
- What changed, the book facts used, how you tested, and screenshots of each tab at 1440×900 and 390×844.
