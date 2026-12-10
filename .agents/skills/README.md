# Design skills for AI helpers

Two outside design skills, checked by Claude and added on Mr Khaled's word (Dec 11, 2026).
Codex (ChatGPT) and Antigravity (Gemini) load skills from this folder.

| Skill | Source | Licence | Version copied |
|---|---|---|---|
| `hallmark/` | https://github.com/Nutlope/hallmark (`skills/hallmark`) | MIT (`hallmark/LICENSE`) | commit 04977e1, v2.0.0 |
| `impeccable/` | https://github.com/pbakaus/impeccable (`plugin/skills/impeccable`) | Apache 2.0 (`impeccable/LICENSE`, `impeccable/NOTICE.md`) | commit fa4e80b, v4.13.8 |

## What was changed from the originals

- **Only the written rules are here** (SKILL.md, the reference notes, Hallmark's theme index). **All scripts were left out**:
  Hallmark's `sloplint`, `theme.mjs`, `capture`, `imagegen`, the install hooks, and Impeccable's launcher, which downloads a program.
  Both skills have a written path for this: Hallmark picks a theme by hand from `references/themes/index.json` ("No Node"),
  Impeccable reads PRODUCT.md and DESIGN.md directly ("Launcher unavailable"). Do not download or run the missing scripts.
- Hallmark's theme preview pictures (5 MB) were left out.
- Both skills are set to run **only when a task names them** (`agents/openai.yaml`: `allow_implicit_invocation: false`).
- Nothing else was edited.

## Our site's rules win

When these skills disagree with this repo, follow the repo:

1. `AGENTS.md` and `DESIGN.md` come first. Hallmark already treats `DESIGN.md` as a locked system. To change it, propose the change to Mr Khaled first.
2. **Fonts:** keep the site's fonts (Bricolage Grotesque, Atkinson Hyperlegible, IBM Plex Mono, and Tahoma or Noto Sans Arabic for Arabic). Do not add fonts from Google Fonts or Fontshare without Mr Khaled's yes.
3. **Arabic and right-to-left:** every page works in English and Arabic (`html[lang=ar]`, `dir=rtl`, line-height 1.65, numbers and symbols kept left-to-right). These skills do not cover this; we do.
4. **Students first:** Grades 9–12, not native English speakers. Short words, big touch targets (44px), phones (375/390) and smartboards (1920×1080), light and dark.
5. **Science is not decoration:** never change science values, equations or simulation physics while restyling.
6. **No stand-in photos, no invented numbers or quotes**, no outside services or trackers.
7. Hallmark's rules ("the Floor") and Impeccable's critique are welcome as a **quality bar** and as the **critic's checklist**.
