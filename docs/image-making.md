# Making science pictures with Nano Banana 3 (Google Flow)

For every helper: Claude, ChatGPT, Gemini or another model. Written by Claude on Dec 11, 2026 for Mr Khaled.
Read AGENTS.md first. This file says how to make, check and add pictures; AGENTS.md rules still win.

## 1. What pictures are for

| Kind | Example | Where it goes |
|---|---|---|
| Texture (square, repeats) | copper coil, oak bench, zinc plate | `img/tex/<name>.webp` + `<name>-512.webp`, used on 3D objects |
| Apparatus drawing (wide) | DC motor, AC generator, galvanic cell | `img/apparatus/<name>.webp` + `<name>-800.webp`: the plan for a 3D model, or a "real apparatus" card in a lab guide |
| Concept picture | homepage lab bench | `docs/concepts/` only: a design reference, never shown on a live page without Mr Khaled's yes |

A picture never replaces a simulation. It is a plan, a texture or a small card. The science that moves is code.

## 2. Where and how

- Tool: Google Flow (flow.google.com), model **Nano Banana 3**, in Mr Khaled's browser. He signs in himself. **Never type a password, never sign in for him.**
- Use his account that shows **2K** and **Thinking level** (the "u/2" account in Dec 2026). Settings: **2K**, **Thinking: High**, **x2** (two choices per prompt).
- Shape: **1:1** for textures, **16:9** for apparatus drawings and concepts.
- Check the line "Generating will use N credits" before you press send. In Dec 2026 it showed 0 credits. If it shows more than 0, ask Mr Khaled first.
- **One prompt at a time.** With High thinking the prompt box takes a few seconds to clear. Wait until it is empty before you type the next prompt, or two prompts merge into one picture. Clear the box first (select all, delete).
- Flow **Tools** (Image Extract, SVG Editor, Sticker Maker, Parallax Poster, Mockup, Scout360…) say "may consume credits". Ask Mr Khaled before you use one. Some tools run in a sealed window that automation cannot click into; then Mr Khaled does that step by hand.

## 3. Prompt recipe

Write each prompt in this order. Keep it to one machine or one surface.

1. **Style:** `Isometric technical illustration` (apparatus) or `Seamless tileable texture` (texture).
2. **The object, as the Inspire book shows it:** say "from a high school physics/chemistry textbook", then each part with its correct shape, colour and position.
3. **Science words that stop common mistakes:** "ONE single rectangular loop of copper wire, no iron core", "TWO separate complete unbroken slip rings (full circles, no gaps)", "black wire to the zinc strip (−), red wire to the copper strip (+)".
4. **Only this one setup in the picture.**
5. **Finish:** `few large clear parts, soft shading, clean thin outlines, light off-white background, premium technical drawing style, no text, no labels, no numbers`.

Never ask for writing in the picture. Labels are added in code, in English and Arabic, so they are sharp and correct.

### Ready prompts that worked (Dec 2026)

- **DC motor:** `Isometric technical illustration of the simple DC motor from a high school physics textbook, on a small wooden base, light off-white background: ONE single rectangular loop of copper wire (a few turns, no iron core, open in the middle) on a thin steel axle, between two separate curved permanent magnets, red north on the left and blue south on the right, a small split-ring commutator of two copper half-rings with two gaps on the axle, two dark graphite brushes touching it, thin wires to a battery. Few large clear parts, soft shading, clean thin outlines, premium technical drawing style, no text, no labels, no numbers`
- **AC generator:** same, but `a crank handle turning…` and `TWO separate complete unbroken copper slip rings (full circles, no gaps), each touched by its own dark graphite brush; thin wires from the brushes to a small glowing light bulb. Only this one machine in the picture.`
- **Galvanic cell:** `Isometric technical illustration of a school galvanic cell on a small white lab bench, light off-white background: a grey zinc metal strip standing in a glass beaker of clear colourless solution on the left, a copper metal strip standing in a glass beaker of light blue solution on the right, a U-shaped glass salt bridge tube joining the two beakers, thin wires with crocodile clips from both metal strips to a small analog voltmeter in front. Only this one setup in the picture. …no text, no labels, no numbers`
- **Texture:** `Seamless tileable texture, light oak wooden lab bench surface with faint wear, even soft light, top-down, photorealistic, no text`

## 4. Science check (every picture, before anything else)

Nano Banana 3 can miscount, swap left and right, and keep a pose from a reference. Look at the full-size file, not the small preview. Reject the picture if any check fails.

| Picture | Must be true |
|---|---|
| DC motor | one coil, open in the middle; split ring with **two gaps**; two brushes; magnets curved toward the coil; red = N, blue = S |
| AC generator | **two full slip rings**, no gaps (a split ring makes it a DC generator); one brush per ring; crank turns the axle |
| Galvanic cell | zinc in **colourless** solution, copper in **blue**; salt bridge dips into both; **black to zinc (−), red to copper (+)** |
| Any liquid | the right colour for the chemical; oil floats on water; levels flat |
| Any texture | no visible seam when tiled 2×2; no letters or logos |
| Everything | no text, no people, no brand names, nothing that looks like a real company's product |

Write in the PR which picture you chose, which you rejected, and why.

## 5. Download and prepare

1. In Flow: open the picture → download icon → **2K (original size)**. Ask Mr Khaled before downloading ("download these N pictures to your Downloads folder?"). If a save window appears on his screen, he presses Save.
2. Prepare it with the shared script, from the repo root:
   ```bash
   python3 tools/prep_images.py texture  <file> <name>   # -> img/tex/<name>.webp + <name>-512.webp (seams blended if needed)
   python3 tools/prep_images.py picture  <file> <name>   # -> img/apparatus/<name>.webp (1600) + <name>-800.webp
   python3 tools/prep_images.py check    <file>          # size and seam report
   ```
   Names: lower case and `-` only (`dc-motor`, `galvanic-cell-zn-cu`).
3. Size targets: a texture under 160 KB (1024) and 40 KB (512); a picture under 120 KB (1600) and 40 KB (800). Phones first.
4. For a texture, look at a 2×2 tiled copy before you commit it.

## 6. Use and hand-off

- In a lab, load the small version on phones and the big one on laptops and smartboards.
- A picture shown to students needs a short alt text in English and Arabic.
- Pictures are AI-made (Google adds an invisible SynthID mark). Do not present them as photographs of real equipment.
- One PR per batch of pictures, on your own branch (`claude/`, `chatgpt/`, `gemini/`). In the PR: the prompts used, the Flow settings, the science check results, the file sizes. Never merge; Mr Khaled merges.

## 7. Task template for another model

```
MODEL: <model and effort, e.g. Gemini 4 Neon · High, or GPT-6.2 Sol · High>

TASK: Make <N> science pictures with Nano Banana 3 in Google Flow and add them to the repo.
Repo: khaledbadra957-beep/simulation. Pull main. Read AGENTS.md and docs/image-making.md first and follow them exactly.
Branch: <helper>/<topic>. Open a PR. Never merge.

PICTURES
1. <name>: <kind: texture / apparatus / concept>, <shape 1:1 or 16:9>, <what it must show, part by part, as in the Inspire book>, <the science checks from section 4 that apply>.
2. …

RULES
- Mr Khaled's browser and account; never sign in; ask before downloads and before any tool that uses credits.
- 2K, Thinking High, x2, one prompt at a time. No text in pictures.
- Check every picture at full size against section 4. Reject and remake if one check fails (one more try, then report).
- Prepare with tools/prep_images.py. Keep the size targets.

IN THE PR
- Each picture: the prompt, which of the two you chose and why, the science checks, the file sizes.
- What you could not do (for example a Flow tool you could not open).
```
