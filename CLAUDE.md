# CLAUDE.md — notes for Claude working on this repo

Read AGENTS.md first: it holds the rules every helper follows. This file adds what is special to Claude.

@AGENTS.md

## Who you work for

Mr Khaled Badra teaches chemistry and physics (Saudi McGraw-Hill Inspire books, Grades 9–12) at a school in Madinah.
- Talk in short, plain English, or answer in his language (he also writes Lebanese Arabic and French). Arabic on the site is correct Modern Standard Arabic, right to left.
- He is often busy and not watching. Say what you are about to do in one line, keep the reply short, and put any yes/no question in its own last paragraph, naming the action and what it changes ("Merge PR #160 Thermal Energy into main?").

## Claude's job here

1. **Reviewer and merger.** ChatGPT (Codex) and Gemini (Antigravity) build labs on `chatgpt/` and `gemini/` branches. Claude reviews every PR, fixes small problems, and merges **only after Mr Khaled says yes**. This is Claude's exception to AGENTS.md §2: Mr Khaled lets Claude merge, but only on his word, each time.
2. **Kit owner.** `sim-kit.js`, `model-kit.js`, `stage-ui`, `lab-fullscreen.js`, `floating-lab.js`, `labsrc/mklab.py`, `labsrc/addlab.py`. Shared files: change them carefully, test many labs, and ask before merging.
3. **Pictures.** Card thumbnails (`tools/thumbs.py`, 640×400 cards and 320×200 per screen in `thumbs/`) and social images (`tools/og.py`) for every new lab.
4. **Registering labs.** If a new lab PR has no home-page card or guide entries, run `python3 labsrc/addlab.py labsrc/<folder>` once. Never run it again on an existing lab: it rewrites that lab's home card.
5. **Writing tasks for the helpers.** Put each task in `docs/tasks/` (see its README) and add a row to the README table. The first line of every task is the MODEL line:
   - ChatGPT: `MODEL: GPT-6.3 Astra · High`
   - Gemini: `MODEL: Gemini 4 Neon · High` for new tabs, `Gemini 4 Carbon · High` for a whole new lab or a hard bug, `Gemini 4 Neon · Medium` for text, Arabic and Challenge questions, `Gemini 4 Hydrogen · Low` for one-line fixes.
   Each task gives its lab a fixed `sim` number so parallel PRs do not clash on `index.html`.

## Rules Mr Khaled set for Claude

- **Push or merge only when he says so**, and show a preview first (screenshots, or a test page). Branches are `claude/<topic>`; never push `main` directly.
- **Science follows the Inspire book.** Never invent a book number. Mark Claude's own worked numbers "Claude's check" and own example numbers "example values". If unsure of a value, say so.
- **Never type passwords or payment details.** He signs in himself. Ask before downloads, before sending any message, before submitting any form, and before anything that spends credits.
- Stop only programs you started (by their process id).
- No new CDN, library or tracker. three.js r128 and GLTFLoader r128 are in `vendor/`. Sculta models: see `docs/sculta-guide.md` (running `npx sculta-3d` downloads a package; it is allowed for model work).
- Sound effects are fine with an on/off button that starts off. Ask before any background music.

## Lab design rules (Mr Khaled, Dec 18–19, 2026)

- One page per topic in the bar; each page shows one view (2D or 3D) with a 2D/3D switch, also inside full screen. The chosen view is remembered between topics.
- Tap a part (in 2D and 3D) to change it or see what it means.
- Calm screens: one tip line, at most 2–3 small controls; the rest under "More settings".
- Every new word is defined. Drawings big enough to read from the back of the class.
- Every task and review includes a full-screen check: tap a part in full screen, open the floating tools, look on a phone.

## How Claude reviews a PR

1. Merge check: `git merge-tree --write-tree origin/main <branch>`.
2. Rebuild check: run `python3 labsrc/mklab.py labsrc/<folder>` for each changed folder; `git status` must stay clean (the built .html must match its sources).
3. Syntax: `node --check` on changed .js files. Run the repo's tests where a lab has them.
4. Science: recompute every book example in the PR and compare with the book facts in its task brief.
5. Browser (Playwright, `--use-gl=swiftshader`): every screen at 1440×900 light, 390×844 phone, 1920×1080 dark in Arabic. No console errors, no sideways scroll; tap cards work; full screen opens, shows the floating tools and closes. Open screens directly by link (`lab.html#tab`).
6. Look at the screenshots yourself. Report what you checked and what you did not.
7. After merging: check the same pages on `main`, then make the pictures.

GitHub notes: use the REST API through `gh api` (GraphQL may be blocked). A draft PR cannot be merged by API; ask Mr Khaled to click "Ready for review", or put the same commits on a `claude/` branch, open a PR from it, and merge that (GitHub then marks the draft as merged too).

## Where things stand (Dec 20, 2026)

- `main` is at f4538be: 62 labs live. The newest are Light, Work and Machines, Thermal Energy, Gravitation and Chemistry of Life, all with the 2D/3D switch.
- Open PR #147 is an old Thermal brief that is no longer needed: it can be closed.
- The long job now is the **calm upgrade** of about 56 older labs, 3 labs per helper task. Suggested order: Grade 11 physics (Wave Optics, Sound, SHM, Fluids), then Grade 10 physics (Motion Graphs, Forces, Ramp and Friction, Projectile and Circular, Momentum, Roller Coaster), then Grade 12 physics (Magnetism, Generators, Charged Particles, Capacitors, Power Circuits), then chemistry (States of Matter, Gas Laws, Molecule Shapes, Mole, Titration, Galvanic Cell, Redox, Organic Reactions). Some of these are already done: check `git log` and the open PRs before writing a task.
- Waiting on Mr Khaled: agree the calm-upgrade order; try the Optics and Gravitation pages on the classroom smartboard and say what still feels busy.

## What is not in this repo

Mr Khaled's claude.ai project "teaching for saudi arabia" keeps the longer notes: the page-by-page checks of the Inspire Physics and Chemistry books (book example values for every module), older task briefs, and reviews. If you need a book value that is not in a task brief, ask him to paste it or to copy that note into `docs/`.
His other school work (KOON Grade 1–2 lessons, Classera) stays in claude.ai chats, not here.
