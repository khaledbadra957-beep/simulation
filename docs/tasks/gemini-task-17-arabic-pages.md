MODEL: Gemini 4 Carbon · High

TASK 17: Arabic for the pages that have none (38 pages, two pages per PR).

START WITH PR 1 ONLY, then stop. Claude checks the Arabic and the layout. Start PR 2 when Mr Khaled says yes.
Pull the latest main and read AGENTS.md and docs/tasks/README.md before each PR. Branch names: `gemini/arabic-<page>-<page>`.
Open a PR into main. Never merge. Thumbnails are Claude's job.

WHY
Our students read Arabic at home and Inspire at school. 27 labs already have an Arabic button. 34 pages have no Arabic at all, and 4 pages have it on one screen only.

THE LIST, IN ORDER
| PR | Pages | Edit |
|---|---|---|
| 1 | Atom, Mixtures | `labsrc/atom`, `labsrc/mix` |
| 2 | Mole, Ionic Compounds | `labsrc/mole`, `labsrc/ionic` |
| 3 | Molecule Shapes, Solutions | `labsrc/mol`, `labsrc/solu` |
| 4 | Gas Laws, States of Matter (its 3D tab already has Arabic) | `labsrc/gas`, `labsrc/som` |
| 5 | Electrolysis, Redox (one screen already has Arabic) | `labsrc/elec`, `labsrc/redox` |
| 6 | Nuclear, Organic Reactions | `labsrc/nuc`, `labsrc/orx` |
| 7 | Five Types of Reactions, Chemical Change | the `.html` files |
| 8 | Electrons, Galvanic Cell | the `.html` files |
| 9 | Titration (one screen already has Arabic), Esterification | the `.html` files |
| 10 | Enthalpy, Entropy | the `.html` files |
| 11 | Reaction Rates, Kinetics | the `.html` files |
| 12 | Chemical Equilibrium, Equilibrium Table | the `.html` files |
| 13 | Organic Naming, Kepler's Laws | the `.html` files |
| 14 | Wave Speed (one screen already has Arabic), Pulse at a Boundary, Resonance on a String | the `.html` files |
| 15–17 | The nine `hands-on-*.html` pages, three per PR | the `.html` files |

For PRs 1–6 edit the folder, build with `python3 labsrc/mklab.py labsrc/<folder>`, and commit the folder and the page together. Never edit those built pages by hand.
Before each PR, check the open PRs. If someone else is working on a page, skip it and say so.

MODELS TO COPY
- `torque-lab.html`: `applyLang()`, `tr(en, ar)`, `LRI()` for symbols inside Arabic, the button `#langBtn`, and the Challenge with `q` and `qAr`.
- `capacitors-lab.html`, `renderChrome()`: the whole page turns right to left. This is the target for every page.
- `labsrc/forces/lab.js`, `syncChromeLang()`: Arabic names for the top bar, the bottom bar and the Home screen.

WHAT TO BUILD (the same on every page)
1. One button in the top bar, `#langBtn`: it says "عربي" in English mode and "English" in Arabic mode. At least 44 px high. It can be seen on a phone.
2. Remember the choice in `localStorage` under `site-lang` (`ar` or `en`), inside `try/catch`. Read it when the page opens.
3. In Arabic set `<html lang="ar" dir="rtl">`. In English set `lang="en"` and `dir="ltr"`. The top bar, the panel and the bottom bar must all turn right to left. If the page has a 3D or camera scene, the scene itself does not mirror.
4. Translate everything a student can read: titles, tab and bottom bar names, buttons, sliders, readouts, hints, the guided story, status and error messages, the Home screen, words drawn on a canvas or an SVG, `aria-label` and `title`. Top bar names too (Tour, Full screen, Dark and Light, Guide, Reset).
5. Challenge: question, options and explanation in both languages. Changing the language keeps the same question, the same numbers and the student's answer.
6. Changing the language must not restart the experiment or change a slider.
7. If a page has a story tab or "Your exercise" that already has Arabic, use one button for the whole page. No second language button.

Not in this task: the text inside Guide and Help, and the Tour text (`lab-guide.js`, `lab-guide-text.js`, `tour.js`). Those files are shared. Claude will do them.

ARABIC RULES
- Modern Standard Arabic, short and simple, for a student of 15. Translate the meaning, not word by word.
- Use the digits 0–9, as in the other labs.
- Symbols, units and formulas stay in Latin letters and left to right inside Arabic: v = 12 m/s, H₂O, ΔH, −1.10 V. Use `<bdi dir="ltr">` or `LRI()`. Check that a minus sign stays on the left of its number.
- Chemical equations and electron configurations always read left to right.
- Speak to the student in the same way everywhere (اختر، حرّك، اضغط).
- Line height at least 1.65. No letter-spacing on Arabic text.

WORD LIST (use these words on every page)
These are Claude's suggestions, not copied from the Arabic book. Mr Khaled can change any word. If a page needs a word that is not here and you are not sure of it, use your best word and list it in the PR.
| English | Arabic | English | Arabic |
|---|---|---|---|
| atom, nucleus | ذرة، نواة | isotope, half-life | نظير، عمر النصف |
| electron configuration | التوزيع الإلكتروني | valence electrons | إلكترونات التكافؤ |
| energy level | مستوى الطاقة | ionization energy | طاقة التأين |
| electronegativity | السالبية الكهربائية | lone pair | زوج إلكترونات غير مرتبط |
| ion, cation, anion | أيون، أيون موجب، أيون سالب | ionic / covalent bond | رابطة أيونية / تساهمية |
| mixture, compound, element | مخلوط، مركب، عنصر | filtration, evaporation, distillation | الترشيح، التبخير، التقطير |
| mole, molar mass | المول، الكتلة المولية | Avogadro's number | عدد أفوجادرو |
| limiting / excess reactant | المادة المحددة / الفائضة | yield | المردود |
| solute, solvent, solution | المذاب، المذيب، المحلول | solubility | الذوبانية |
| unsaturated, saturated, supersaturated | غير مشبع، مشبع، فوق مشبع | molarity, dilution | المولارية، التخفيف |
| pressure, volume, temperature | الضغط، الحجم، درجة الحرارة | ideal gas | الغاز المثالي |
| oxidation, reduction | الأكسدة، الاختزال | oxidation number | عدد التأكسد |
| anode, cathode | المصعد، المهبط | salt bridge | القنطرة الملحية |
| galvanic cell | الخلية الجلفانية | electrolysis | التحليل الكهربائي |
| synthesis, decomposition, combustion | التكوين، التفكك، الاحتراق | single / double replacement | الإحلال البسيط / المزدوج |
| reactants, products | المتفاعلات، النواتج | precipitate | راسب |
| enthalpy | المحتوى الحراري | entropy | الإنتروبيا |
| specific heat | الحرارة النوعية | calorimeter | المسعر |
| reaction rate | سرعة التفاعل | activation energy, catalyst | طاقة التنشيط، المحفز |
| chemical equilibrium | الاتزان الكيميائي | equilibrium constant | ثابت الاتزان |
| titration, equivalence point | المعايرة، نقطة التكافؤ | indicator, burette, pipette | الكاشف، السحاحة، الماصة |
| functional group, isomer | المجموعة الوظيفية، متشكل | ester, esterification | إستر، الأسترة |
| wavelength, frequency, amplitude | الطول الموجي، التردد، السعة | standing wave, node, antinode | موجة موقوفة، عقدة، بطن |
| tension, harmonic | قوة الشد، التوافقي | reflected / transmitted pulse | نبضة منعكسة / نافذة |
| ellipse, focus, period | إهليلج، بؤرة، الزمن الدوري | perihelion, aphelion | الحضيض الشمسي، الأوج الشمسي |
| magnetic flux, induction | التدفق المغناطيسي، الحث | work function | دالة الشغل |
| threshold frequency | تردد العتبة | stopping potential | جهد الإيقاف |

DO NOT CHANGE
- Any physics, number, preset, English sentence, colour or layout in English mode. If a number or an English sentence looks wrong, leave it and list it in the PR.
- `sim-kit.js`, `solve-kit.js`, `site.css`, `lab-guide.js`, `lab-guide-text.js`, `tour.js`, `hand-kit.js`, and pages not in your PR. If a shared file must change, ask in the PR.
- No new library, font, CDN or tracker.

TESTING
Run each check on every screen of each page and put a PASS / FAIL table in the PR.
1. Sizes 1440×900, 1920×1080 and 390×844, light and dark, in both languages. No console errors, no sideways scroll, no cut Arabic words, no text on top of text.
2. After pressing عربي: `document.documentElement.lang` is `ar`, `dir` is `rtl`, and the computed `direction` of the top bar, the panel and the bottom bar is `rtl`.
3. Search the visible text for English words left in Arabic mode. Only symbols, units, formulas and Inspire may stay.
4. Press English: every word and every place is the same as on main (compare screenshots).
5. Change a slider, start the experiment, then change the language: the values and the time do not jump.
6. Reload the page and open another translated page: the language is remembered.
7. Challenge: answer a question, change the language, and check that the same question and result stay.
8. WebGL off (`--disable-webgl --disable-webgl2`) for pages with 3D. Camera pages: mouse mode, and the message when the camera is refused.

IN THE PR
- What changed, the PASS / FAIL table, and how you tested.
- Screenshots of every screen in Arabic at 1440×900 and 390×844 (in a secret Gist, not in the repo).
- New Arabic words that are not in the word list.
- Anything in English or in the numbers that looked wrong (left unchanged).

LATER (not in this task)
On most of the 27 labs that already have Arabic, only part of the page turns right to left (the bottom bar stays left to right). Claude will fix that in the shared files, together with the Guide, Help and Tour text.
