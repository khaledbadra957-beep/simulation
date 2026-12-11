# Homepage background · "Geometry becomes science"

Made by Claude in Google Flow (Nano Banana 3, 2K, Thinking High), 11 Dec 2026.
An Islamic geometric pattern (interlaced 8-pointed stars) that turns, from left to right, into science:
fused benzene rings, a cube crystal lattice, a sine wave and magnetic field lines with an arrow.
The text side stays calm and empty. Dark and light versions have the same layout, so switching theme does not jump.

## Files
| File | Size | Used when |
|---|---|---|
| `img/bg/home-bg-dark-2560.webp` / `-light-2560.webp` | 126 / 234 KB | ≥ 1600 px wide, or ≥ 1100 px on a sharp screen |
| `img/bg/home-bg-dark-1600.webp` / `-light-1600.webp` | 70 / 134 KB | other screens wider than 860 px |
| `img/bg/home-bg-dark-tall-1080.webp` / `-light-tall-1080.webp` | 65 / 99 KB | phones (≤ 860 px) with 2× screens |
| `img/bg/home-bg-dark-tall-720.webp` / `-light-tall-720.webp` | 39 / 60 KB | other phones |
| `home-bg.css` | | picks the file by theme and width, fades the text side, gentle drift and wandering light |
| `home-bg.js` | | orange glints that twinkle on the picture's own orange points, slow parallax |

The browser downloads **one** picture (the one that matches the theme and screen).

## Putting it on a page (homepage only)
```html
<!-- in <head>, after site.css -->
<link rel="stylesheet" href="home-bg.css">
<!-- first thing inside <body> -->
<div class="home-bg" aria-hidden="true"><div class="home-bg__par"><div class="home-bg__img"></div></div></div>
<!-- before </body> (after the hero script, so it can follow the hero Pause button) -->
<script src="home-bg.js"></script>
```
Not on lab pages: the scene owns its look there (DESIGN.md §1).

**Mr Khaled's choice (Dec 11): remove the atom-and-wave hero card.** The background is now the hero picture.
Keep the `#heroPause` button (moved into the hero, bottom corner; under the buttons on phones). With no `#heroCv` on the page,
home-bg.js runs the button itself (Pause/Play, English and Arabic, starts as Play under reduced motion). Tested layout:
```css
.hero{grid-template-columns:minmax(0,1fr);min-height:clamp(420px,50vh,560px);align-content:center;position:relative;margin-bottom:24px}
.hero .home-bg-pause{position:absolute;inset-inline-end:0;bottom:0}
@media (max-width:860px){.hero{min-height:0}.hero .home-bg-pause{position:static;justify-self:start;margin-top:4px}}
```
```html
<button type="button" class="hero-pause home-bg-pause" id="heroPause" aria-pressed="false" data-ar="إيقاف">Pause</button>
```
Then the hero canvas script and its CSS (`.hero-art`) can go.

## Motion rules (kept by the code)
- Drift 70 s, glints and rings at ~30 fps, pixel ratio capped at 1.5 for school laptops.
- Stops with `prefers-reduced-motion`, when scrolled away, in a hidden tab, and when the hero **Pause** button is pressed (one button pauses all motion at the top of the page, WCAG 2.2.2).
- No sound.
- Arabic (`dir="rtl"`): the picture is mirrored so the calm side is under the Arabic text.

## Glint positions
Found from the orange points of the light pictures with OpenCV (HSV orange mask → blob centres), in % of the picture.
They match the dark pictures because the light ones were made as edits of the dark ones. If a picture is replaced, find them again the same way.

## Prompts that worked
**Wide, dark (16:9):**
> Website hero background image, wide 16:9, dark mode. Deep blue-black background colour #0E161A. On the RIGHT half: a fine Islamic geometric pattern of interlaced 8-pointed stars (girih), drawn with thin glowing teal lines (#56C3DF). Moving to the right edge the pattern slowly turns into science: hexagonal benzene rings, a crystal lattice of small spheres, a sine wave and faint curved magnetic field lines, all made of the same thin teal lines so it feels like one continuous drawing. A few tiny warm orange (#F0844F) glowing points where lines cross. Soft light glow from the upper right, gentle depth of field, very subtle fine grain. The LEFT half is calm and nearly empty dark space with only a very faint trace of the pattern, so white headline text can sit there. Elegant, premium, minimal, high detail, sharp thin lines. No text, no letters, no numbers, no people, no faces, no logos, no frame.

**Phone, dark (9:16):** the same, with the pattern in the TOP third, science toward the top right corner, and "below the top third everything fades smoothly into calm, nearly empty dark space".

**Light versions:** open the dark picture in Flow and edit it (do not start a new prompt, or the layout changes):
> Turn this into the LIGHT MODE version of the same background. Keep exactly the same composition, pattern, lines and positions. Background becomes a soft warm off-white paper colour #F4F5F1 with a very subtle paper grain. All lines become thin deep teal ink lines (#0A6A88) at low contrast… The glowing points become small solid orange dots (#E2632B), no glow. Remove the dark areas, vignette and glow… No text, no letters, no numbers.

## Checked
1440×900 light and dark, 1920×1080 light and dark, 390 and 375 phones, Arabic RTL: headline and buttons readable, no sideways scroll, no console errors; reduced motion = still; Pause stops it; off-screen = stopped.
