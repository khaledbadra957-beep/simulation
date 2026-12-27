---
name: ui-ux-pro-max
description: "Checklist for checking a finished screen: contrast, names for screen readers, touch size, phone layout, forms, charts. Use only when a task names it."
---

# UI/UX Pro Max: checklist only

This is a short version made for this repo. The full skill (search scripts, styles, colours, fonts) is **not** here. Do not download or run it.

1. Read `AGENTS.md` and `DESIGN.md` first. They win over every rule here.
2. Open `references/quick-reference.md`. Use sections 1, 2, 5 and 8 for every page, and section 10 for graphs. Use the others only if the task needs them.
3. Check the real page in a browser at 1440×900, 1920×1080 and 390×844 (and once with the phone sideways, 844×390), light and dark, English and Arabic. Open every tab.
4. Measure first: `node tools/ux_check.js <page> [<page>…]` opens every screen in all sizes and themes, in English and Arabic, and measures the main rules of sections 1, 2, 5 and 8. It must say **0 FAIL**. It also reads the words inside the drawings: `LOOK drawing` means words on top of each other, cut off or too small. It cannot see lines and colours: look at screenshots for those. Add `--webgl off` for 3D labs: much faster, and it tests the lab without 3D.
5. Report what you measured (for example "contrast 3.7, needs 4.5"), not opinions.

**Skip these rules on this site:**
- Section 4 `style-match` and `color-palette-from-product`. Its answer for a science site was a clay style, indigo, Comic Neue and "avoid dark modes". Our look is already chosen.
- Any rule that adds a font, an icon library, GSAP, a tracker or another outside service.
- Rules for native phone apps (haptics, tab bars, Dynamic Type, store sign-in).
- Section 9 `adaptive-navigation`. Our bottom bar stays the same on every lab.

**One rule to remember:** on phones, text in a box you can type in or choose from must be 16 px or more. Under 16 px, an iPhone zooms the whole page. `site.css` does this for every lab.
