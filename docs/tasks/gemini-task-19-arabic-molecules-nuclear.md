# Gemini Task 19: Arabic for Molecule Shapes and Nuclear Chemistry

This is the next part of Task 18. Use the same model and effort as Task 18.

Read `AGENTS.md` and `DESIGN.md` first and follow them.

Your pull request 208 is reviewed. It was good work: the English did not change, and 520 Arabic Challenge questions had no fault. Claude fixed the small points, so do not change them. Start this task from the latest `main`, on a new branch `gemini/arabic-molecules-nuclear`. Open one pull request. Never push to `main` and never merge.

**Job:** add Arabic to two labs, in the same way as Task 18:

| Folder | Page | Screens |
|---|---|---|
| `labsrc/mol` | `molecule-shapes-lab.html` | Lewis structure, Shape & polarity, Exercise, Challenge |
| `labsrc/nuc` | `nuclear-lab.html` | Band of stability, Half-life, Fission, Exercise, Challenge |

**Model to copy:** `labsrc/gas/lab.js` and `labsrc/gas/style.css` as they are now in `main` (the language button, `tr`, `LRI`, `applyLang`, `tagD`).

**Change only these files:** `lab.js`, `style.css`, `body.html` and `meta.json` (only if needed) in the two folders, and the two built pages. Edit `labsrc/`, then build:

```bash
python3 labsrc/mklab.py labsrc/mol
python3 labsrc/mklab.py labsrc/nuc
```

Do not change `site.css`, `lab-guide.js`, `solve-all.js`, `sim-kit.js`, `parts.js`, `tools/` or any other lab. If you need a change there, write it in the pull request.

**Translate everything the student sees:** tabs, titles, labels, buttons, lists to choose from, words in the drawings, messages, the five Lewis steps, the guided solution steps, the tour, the Exercise screen, the Parts panel, and the Challenge questions, answers and explanations. Also the labels for screen readers.

The top bar, the bottom bar and the common words of the tour change to Arabic by themselves when the lab sets `document.documentElement.lang='ar'` and an Arabic title (`lab-guide.js` does it). Do not translate them again.

## Rules

1. English must stay exactly as it is now, also after a change to Arabic and back.
2. Do not change any number, formula or science value. If you find a mistake, write it in the pull request and do not fix it silently.
3. Modern Standard Arabic, short sentences, words for students of Grades 9 to 12.
4. Equations, symbols, units and formulas stay left to right: `<bdi dir="ltr">` in the page, `LRI(...)` in the drawings. Check every charge (NO₃⁻, PO₄³⁻), every nuclear equation (¹⁴₆C → ¹⁴₇N + ⁰₋₁e) and every ΔEN line.
5. Use the correct counted noun: 1, 2, 3 to 10, 11 to 99 (زوج واحد، زوجان، 3 أزواج، 11 زوجًا).
6. Changing the language must not reset the molecule, the Lewis step, the nucleus, the decays on the chart, the half-life sample, the exercise or the Challenge question.
7. The language is remembered in `site-lang`, as in Task 18.

## Be careful in these two labs

- **Some English words are also used by the code.** Keep them in English inside the code and translate them only when you show them. Examples: the answer of `vsepr()` (`bent`, `tetrahedral`…), of `bondType()`, the test `/resonance/.test(m.note)`, and `DEC[k].n`. If you translate them at the source, answers and drawings can break.
- **Upper case:** `m.note[0].toUpperCase()` is only for English.
- **Molecule names** need a full Arabic list (20 molecules and ions). In the naming question of the Challenge, use the Arabic number words, for example P₂O₅ = خماسي أكسيد ثنائي الفوسفور, and make wrong answers that show the same mistakes as in English.
- **Arrows on the nuclear chart** show a real direction. They do not turn around in Arabic: α ↙, β⁻ ↘, β⁺/EC ↖. "Left" stays يسار and "right" stays يمين.
- **The graph axes** do not turn around in Arabic. Only the words change.

## What Claude had to fix in 208 (do not repeat it)

1. **The score.** `النتيجة 3 / 5` was shown as `5 / 3`. Write `` `النتيجة ${LRI(score+' / '+tries)}` ``.
2. **Word for word translation.** A gauge does not "read" (يقرأ): it shows (يُظهر). Water does not "carry" salt (يحمل): it dissolves it (يُذيب). Write the sentence a teacher would say.
3. **Two science words mixed.** Ice melts = ينصهر. Salt dissolves = يذوب. In these labs, do not mix: decay (اضمحلال) and fission (انشطار); atom (ذرة) and nucleus (نواة); shape of the molecule and arrangement of the electron pairs; lone pair and bonding pair.
4. **Axis titles** must stay next to their own axis, also in Arabic.
5. **Words over a line or a moving part** could not be read. Put them on a small plate with `tagD`, or move them.
6. **Equations in the side panel** (`.eqn`) start at the right in Arabic. Copy the rule from `labsrc/gas/style.css`.
7. **Buttons on phones** jumped to strange places because of `.grow`. `site.css` does this for every lab now: do not write your own rule.
8. The quiz button is **أين الجزء؟** (this comes from `parts.js`; do not write your own).

## Science words

The first four lines are already used on our site: use the same words. The others are suggestions. If you know that the Saudi book uses a different word, use it and say so in the pull request.

| English | Arabic |
|---|---|
| half-life · decay | عمر النصف · اضمحلال |
| atomic number · mass number | العدد الذري · العدد الكتلي |
| fission · chain reaction | انشطار · تفاعل متسلسل |
| valence electrons | إلكترونات التكافؤ |
| Lewis structure · octet | تركيب لويس · الثمانية |
| bonding pair · lone pair | زوج رابط · زوج غير رابط |
| sigma bond · pi bond | رابطة سيجما · رابطة باي |
| resonance (molecules) | الرنين |
| electronegativity | الكهروسالبية |
| polar · nonpolar covalent | تساهمية قطبية · تساهمية غير قطبية |
| hybridization | التهجين |
| linear · bent | خطي · منحنٍ |
| trigonal planar · trigonal pyramidal | مثلث مستوٍ · هرمي ثلاثي |
| tetrahedral · octahedral | رباعي الأوجه · ثماني الأوجه |
| trigonal bipyramidal · square planar | ثنائي الهرم المثلثي · مربع مستوٍ |
| band of stability | حزام الاستقرار |
| positron emission · electron capture | انبعاث البوزيترون · أسر الإلكترون |
| critical mass · control rods | الكتلة الحرجة · قضبان التحكم |

## UI/UX check (new, needed for this task)

This task uses the skill `.agents/skills/ui-ux-pro-max`. Read its `SKILL.md`, then sections 1, 2, 5, 8 and 10 of `references/quick-reference.md`. Use it only to check the Arabic screens. Do not redesign anything.

Then run our measuring tool on both pages:

```bash
node tools/ux_check.js molecule-shapes-lab nuclear-lab
```

It opens every screen in three sizes, light and dark, English and Arabic. It measures contrast, touch size, text that is cut off, things that leave the screen, English that is left in Arabic, and more. **It must say 0 FAIL.** Before your work it says 0 FAIL, so every FAIL is new. Lines that start with `shared` are not yours. Copy the last line and every LOOK line into the pull request.

The tool also reads the words in the drawings: it says `LOOK drawing` when two words are on top of each other, cut off or too small. It cannot see lines and colours. Look at the screenshots yourself for those.

## Test in a browser, then write PASS or FAIL for each line in the pull request

- `node tools/ux_check.js molecule-shapes-lab nuclear-lab`: 0 FAIL
- English is the same as `main` on every screen
- no English words are left in Arabic: every screen, all 20 molecules, all six Lewis steps (0 to 5), all four decays, every isotope, and every step of every example
- 150 Challenge questions in Arabic for each lab: four different answers each, the right answer is marked right, no `undefined`
- drawings: no words on top of each other at 390×844, light and dark
- the 3D molecule still turns, and the arrows for polarity still show
- changing the language in the middle of a Lewis structure, a decay series, a half-life run and a solution keeps everything
- the language stays after a reload
- "Find the part" (أين الجزء؟): the messages after a right answer, a wrong answer and Skip are fully Arabic
- no console errors

If you did not test a line, write "not tested". Do not write PASS. Add a list of the Arabic science words you used, and mark each word you are not sure about with (?). Send screenshots of each screen in Arabic at 390×844 and 1440×900.
