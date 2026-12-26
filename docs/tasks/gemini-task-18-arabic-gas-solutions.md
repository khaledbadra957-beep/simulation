# Gemini Task 18: Arabic for Gas Laws and Solutions

This is the next part of Task 17. Use the same model and effort as Task 17.

Read AGENTS.md and DESIGN.md first and follow them.

Your pull requests 188 and 194 are reviewed. Claude fixes the small points, so do not change them. Start this task from the latest `main`, on a new branch `gemini/arabic-gas-solutions`. Open one pull request. Never push to `main` and never merge.

**Job:** add Arabic to two labs: Gas Laws (`labsrc/gas`, page `gas-laws-lab.html`) and Solutions (`labsrc/solu`, page `solutions-lab.html`). Use the same way as your pull request 194.

**Change only these files:** `lab.js`, `style.css`, `body.html` and `meta.json` (only if needed) in `labsrc/gas` and `labsrc/solu`, and the two built pages. Edit `labsrc/`, then build:

```bash
python3 labsrc/mklab.py labsrc/gas
python3 labsrc/mklab.py labsrc/solu
```

Do not change `site.css`, `lab-guide.js`, `sim-kit.js`, `parts.js`, `ex-link.js` or any other lab. If you need a change there, write it in the pull request.

**New in `parts.js`:** the Parts panel now speaks Arabic by itself. Give `LabParts.attach` the option `tr: (en, ar) => ...`, and call `api.lang()` each time the language changes. So do NOT write `translateLpPanel` or `setTrailText` again. The part names, hints and questions still come translated from your lab. Model: `torque-lab.html`.

**New in `ex-link.js`:** to make the "Share this exercise" button Arabic, set `LAB.lang = () => lang;` and after each language change run `window.dispatchEvent(new Event('lablang'));`. Model: `torque-lab.html`.

**Translate everything the student sees:** tabs, titles, labels, buttons, words in the drawings, messages, the guided solution steps, the tour, the Exercise screen and the Challenge questions, answers and explanations. Also the labels for screen readers.

**Rules**
1. English must stay exactly as it is now, also after a change to Arabic and back.
2. Do not change any number, formula or science value. If you find a mistake, write it in the pull request and do not fix it silently.
3. Modern Standard Arabic, short sentences, words for students of Grades 9 to 12.
4. Equations, symbols, units and formulas stay left to right. Put them in `<bdi dir="ltr">`. Check that brackets, colons and minus signs are on the correct side, also in the drawings.
5. Use the correct counted noun: 1, 2, 3 to 10, 11 to 99.
6. Changing the language must not reset the experiment, the exercise or the Challenge question.
7. The language is remembered in `site-lang`, as in your pull request 194.

**Test in a browser, then write PASS or FAIL for each line in the pull request**
- English is the same as `main` on every screen
- no English words are left in Arabic, on every screen and in every step of every example
- 150 Challenge questions in Arabic: four different answers each, no `undefined`
- 1440×900, 1920×1080 and 390×844, light and dark: nothing slides sideways, no words on top of each other
- the language stays after a reload
- "Find the part" (حدّد الجزء): the messages after a right answer, a wrong answer and Skip are fully Arabic (in 188 and 194 they mixed both languages)
- no console errors

If you did not test a line, write "not tested". Do not write PASS. Add a list of the Arabic science words you used, and mark each word you are not sure about. Send screenshots of each screen in Arabic at 390×844 and 1440×900.
