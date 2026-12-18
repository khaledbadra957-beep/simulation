MODEL: Gemini 4 Carbon · High

TASK 11: New lab "The Chemistry of Life" (Inspire Chemistry Grade 12, Module 22, Lessons 1–4).

Start after your Task 10 PR is open. Pull the latest main and read AGENTS.md again.
Branch: gemini/chemistry-of-life. Folder: labsrc/life → chemistry-of-life-lab.html. Copy the structure of a recent kit lab (labsrc/ph or labsrc/binding).
Register with `python3 labsrc/addlab.py labsrc/life`, build with `python3 labsrc/mklab.py labsrc/life`. Never edit the generated .html.
Home card in meta.json: "s": "chem", "g": "12", "tp": "organic", "m": "Module 22", "o": 22.5, "sim": 65 (fixed number). Tag "Chemistry · G12".
This is the only chemistry module with no lab yet. It follows the Esterification and Organic Reactions labs, so link to Esterification in the lipids beat.
Open a PR. Never merge. Thumbnails and the social image are Claude's job.

BOOK FACTS (use only these. This module has no worked numbers; do not add any. Lines marked "general" are standard chemistry that Mr Khaled will check against the book's wording)
Lesson 1 Proteins
- Amino acids join by a condensation reaction: a water molecule leaves and a peptide bond forms. A peptide bond is an amide linkage.
- Two amino acids make a dipeptide; Gly-Phe and Phe-Gly are different molecules. Many make a polypeptide.
- A protein folds into a 3D shape (helix and sheet, held by hydrogen bonds). Denaturing (for example by heat) destroys the shape and the protein stops working.
- Enzymes are proteins that speed up reactions. The substrate fits the active site. An enzyme lowers the activation energy.
- Examples of proteins: hemoglobin, keratin, hormones.
Lesson 2 Carbohydrates
- Monosaccharides: glucose, galactose, fructose. Glucose exists as an open chain and as a ring.
- Disaccharides form by condensation: glucose + fructose → sucrose + water.
- Polysaccharides: starch, glycogen and cellulose are long chains of glucose units.
Lesson 3 Lipids
- Fatty acids: oleic acid is unsaturated (a C=C double bond, a kink in the chain); stearic acid is saturated (no double bonds, a straight chain).
- A triglyceride is glycerol joined to three fatty acids by ester bonds. Unsaturated triglycerides are liquid oils; saturated ones are solid fats.
- Saponification: a triglyceride with a strong base (NaOH) gives glycerol and soap.
- Phospholipids form bilayers (cell membranes). Waxes and steroids are also lipids.
Lesson 4 Nucleic acids
- A nucleotide has a sugar, a phosphate group and a nitrogen base.
- DNA is a double helix. Base pairs: A–T with 2 hydrogen bonds, G–C with 3 hydrogen bonds.
- General: RNA has the sugar ribose, uses uracil (U) instead of thymine (T), and is usually single-stranded.
Do not build Lesson 5 (metabolism).

TABS (guided story beats in English and Arabic, 3D molecules with a 2D fallback when WebGL is off)
1. Proteins: drag two amino acids together; the H and OH glow, a water molecule leaves and the peptide bond forms. Swap the order to show Gly-Phe vs Phe-Gly. Add more to make a short chain, fold it into a helix, then heat it and watch the shape unfold while the chain order stays the same.
2. Enzymes: a substrate fits the active site and splits. An energy diagram with and without the enzyme: the enzyme lowers the activation energy and the start and end energies stay the same. Heat the enzyme until it denatures and the substrate no longer fits.
3. Carbohydrates and lipids: glucose open chain ⇌ ring; glucose + fructose → sucrose + water; a short starch chain. Then stearic vs oleic acid side by side (straight vs kinked chain), building a triglyceride from glycerol and three fatty acids, and saponification with NaOH giving glycerol and soap.
4. DNA: a short double-helix strand. Match the missing bases on the second strand; correct pairs show 2 or 3 hydrogen bonds. Switch to RNA to see the differences.
5. Challenge: 10 GEN questions (what leaves in a condensation reaction, which bond forms, dipeptide order, effect of denaturing, what an enzyme changes, monosaccharide or disaccharide or polysaccharide, saturated or unsaturated from a structure, products of saponification, the matching base and number of H-bonds). Wrong options from real mistakes: "an enzyme changes ΔH", "denaturing breaks the peptide bonds", "glucose is a disaccharide", A pairing with G.

lab-guide.js: add the lab's guide entries the normal way (addlab.py does it for a new lab). Arabic in correct Modern Standard Arabic, right to left. Keep formulas left to right (C₆H₁₂O₆) inside Arabic text.

RULES
- Atom colours as in organic-naming-lab.html (copy its colours; do not invent new ones). Show H atoms where a reaction uses them.
- No people, faces or body pictures. No food photos. No new CDN, library or tracker. No music. Sound effects only if they explain the science, with an on/off button that starts off.
- The full-screen "3D" button comes from sim-kit.js. Check that it opens, shows the controls and closes.
- Before you open the PR, pull the latest main again. If index.html or lab-guide.js conflict, keep both labs' entries and keep sim 65.

TESTING (AGENTS.md section 6)
- 1440×900 light, 1920×1080 dark in Arabic, 390×844 phone, WebGL off. No console errors and no sideways scroll.
- Then run the Impeccable "audit" (.agents/skills/impeccable; read .agents/skills/README.md first) as a self-check for accessibility and phone layout. Fix what is inside your lab only.

IN THE PR
- What changed, the book facts used, how you tested, what the audit found and fixed, and screenshots of each tab.
