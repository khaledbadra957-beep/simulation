MODEL: GPT-6.3 Astra · High

TASK S: New lab "Work, Power and Machines" (Inspire Physics Grade 10, Module 10 "Energy and Its Conservation", Lessons 1 and 4).

Start after Task R's PR is open. Pull the latest main and read AGENTS.md again.
Branch: chatgpt/work-machines. Folder: labsrc/machines → work-machines-lab.html. Copy the structure of a recent kit lab (labsrc/binding or labsrc/quantum).
Register with `python3 labsrc/addlab.py labsrc/machines`, build with `python3 labsrc/mklab.py labsrc/machines`. Never edit the generated .html.
Home card in meta.json: "s": "phys", "g": "10", "tp": "energy", "m": "Module 10", "o": 10.2, "sim": 63 (fixed number). Tag "Physics · G10".
The Roller Coaster lab already teaches Lessons 2–3 (KE, GPE, conservation). Do not repeat them; link to it at the end of the story.
Open a PR. Never merge. Thumbnails and the social image are Claude's job.

BOOK FACTS (use only these; never invent a book number. Lines marked "Claude's check" are worked out by Claude, not printed in the book: use them to test your numbers, do not label them as book answers)
- Work W = Fd, in joules. With a force at an angle, only the part along the motion does work: W = Fd cos θ. Pushing with 125 N at 25.0° gives 113 N along the motion.
- On a force–displacement graph, the area under the line is the work.
- Work–energy theorem: W = ΔKE, KE = ½mv².
- Example 1: a hockey stick pushes a 105 g puck with 4.50 N over 0.150 m.
  Claude's check: W ≈ 0.675 J; if the puck starts at rest, v ≈ 3.59 m/s.
- Example 2: a sailor pulls a boat 30.0 m with a rope at 25.0°, tension 255 N.
  Claude's check: W ≈ 6.93 × 10³ J.
- Power P = W/t, in watts. Two forklifts lift the same load; the faster one has more power. P = Fv.
- Example 3: a motor lifts an elevator 9.00 m in 15.0 s with a force of 1.20 × 10⁴ N.
  Claude's check: W = 1.08 × 10⁵ J, P = 7.20 kW.
- A machine does not reduce the work; it changes the force or its direction. Effort force Fe, resistance force Fr.
- Mechanical advantage MA = Fr/Fe. Ideal mechanical advantage IMA = de/dr. Efficiency = MA/IMA × 100%.
- A fixed pulley has MA = 1 and changes the direction of the force. Six simple machines: lever, pulley, wheel and axle, inclined plane, wedge, screw.
- Wheel and axle: IMA = re/rr (a steering wheel).
- Example 7 (bicycle): rear wheel radius 35.6 cm, gear radius 4.00 cm (IMA 0.112), chain force 155 N, the rim moves 14.0 cm, efficiency 95.0%.
  Claude's check: MA ≈ 0.107, force at the rim ≈ 16.5 N, the chain moves ≈ 1.57 cm. Mr Khaled will confirm which of these the book asks for.

TABS (guided story beats in English and Arabic, 3D view with a 2D fallback when WebGL is off)
1. Work: push a crate along the floor. Sliders for force, angle and distance. Show the force split into its part along the motion and its part upwards, with the live W = Fd cos θ. A live F–d graph with the area shaded. Feature the 125 N at 25.0° case, Example 1 and Example 2.
2. Power: the elevator motor of Example 3 and two forklifts lifting the same load at different speeds. Live W, t and P. One beat with P = Fv.
3. Pulleys and levers: a fixed pulley, a movable pulley and a pulley system you can add strands to. Show the effort distance against the load distance (IMA = de/dr), the measured MA and the efficiency. A friction slider lowers the efficiency. A lever and a wheel-and-axle beat (IMA = re/rr).
4. Bicycle: Example 7 with the gear, chain and rear wheel; change gears and see IMA and the force at the rim change.
5. Challenge: 10 GEN questions with changing numbers (work at an angle, area under F–d, W = ΔKE, power, MA, IMA, efficiency, which pulley set-up). Wrong options from real mistakes: used sin instead of cos, forgot to change g to kg or cm to m, MA and IMA swapped, efficiency above 100%, power with time and work swapped.

lab-guide.js: add the lab's guide entries the normal way (addlab.py does it for a new lab). Arabic in correct Modern Standard Arabic, right to left.

RULES
- No new CDN, library or tracker. No music. Sound effects only if they explain the science, with an on/off button that starts off.
- Optional 3D models with Sculta (crate, pulley block, forklift, bicycle gear set): follow docs/sculta-guide.md and load them with model-kit.js. models/security-forklift.glb already exists; reuse it if it fits.
- The full-screen "3D" button comes from sim-kit.js. Check that it opens, shows the controls and closes.
- Before you open the PR, pull the latest main again. If index.html or lab-guide.js conflict, keep both labs' entries and keep sim 63.

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 375×812 and 390×844 phones, WebGL off. No console errors and no sideways scroll.
- Check every number above appears correctly in the lab and in the Challenge.

IN THE PR
- What changed, the book facts used, how you tested, and screenshots of each tab at 1440×900 and 390×844.
