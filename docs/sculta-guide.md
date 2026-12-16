# Sculta guide: making 3D apparatus models for the simulations

This replaces Blender for our labs. Sculta is a small free program (npm package `sculta-3d`) that turns a short text script into a clean 3D model (.glb) in a fraction of a second. No GPU, no manual modelling. Source: github.com/wrong-nebula/sculta. The language is called Sculta-Pipe.

Models already made with it (read them as examples): `models/titration-stand`, `ac-generator`, `transformer`, `capacitor-bench`, `collision-track`, `galvanic-cell` (each as .sculta source + .glb).

## 1. Run it
```
npx -y sculta-3d spec                      # the core language reference (short, read it first)
npx -y sculta-3d spec --topic scene        # more: deform | curves | uv | remesh | scene
npx -y sculta-3d lint --json models/NAME.sculta
npx -y sculta-3d eval --strict --scene --out models/NAME.glb --render /tmp/NAME.png models/NAME.sculta
```
- Always pass `--scene` when the model has several parts. Without it only the last part is exported.
- `--strict` rejects any broken (non-manifold) result. The output must say `WT=ok NM=0`.
- `--render` makes a preview picture. Look at it before you commit. Try `--view iso`, `front`, `top`.
- If you cannot run it, stop and say so in the PR. Never hand-write a .glb and never download models.

## 2. Our rules (every model)
1. **Source and file together.** Commit `models/NAME.sculta` next to `models/NAME.glb`. The first comment line is the rebuild command, exactly like the existing files:
   `# Rebuild: npx -y sculta-3d eval --scene --out models/NAME.glb models/NAME.sculta`
2. **Axes.** Sculta is Z-up. three.js is Y-up. Three (x, y, z) maps to Sculta (x, -z, y). Write this as the second comment line. Same place and size as the simple shapes the model replaces.
3. **One named part per moving or colour-coded piece.** Each top-level name (`armature`, `primary`, `key`, `jaws`) becomes a node the lab can find by name and move. Put helpers in names that start with `_` (they stay out of the scene).
4. **Teaching colours stay.** Use `mat("name", color=(r,g,b))` with a different name for each colour. Colours are sRGB 0 to 1. Poles, charges, liquids and indicator colours must keep the lab's colours. Glass: `mat("glass", color=(0.8,0.92,0.95), alpha=0.25)`. Glow: `emissive=(r,g,b)`.
5. **Size budget.** Each .glb at most 300 KB and 10,000 triangles. At most 600 KB of models per page. Use `segs=24` to `40` for round parts, and `decimate(0.7)` on detail nobody sees. No Draco, no textures, no downloaded files.
6. **No text on the model.** Labels, numbers and Arabic stay in the page.
7. **Science first.** Draw what the book shows (slip rings for AC, a U-tube salt bridge, a laminated core). Do not invent parts.
8. **Moving parts.** A part that turns or slides keeps its own name, and its origin sits on the axis it turns about (the titration key turns about its own axis). The lab's existing animation code then moves it.

## 3. How a lab loads it
`model-kit.js` is the shared loader. In a lab's 3D build, after the simple shapes exist:
```js
ModelKit.mount(T, 'transformer', () => !!parent.parent, parts => {
  // parts.core, parts.primary, parts.secondary ... are the named nodes
  // add them to the scene, hide the simple shapes, keep any pivot the lab animates
});
```
- The simple shapes stay on screen until the model arrives. If the file fails (offline, or the page opened from a saved file) they stay and nothing breaks.
- Edit built labs in `labsrc/<folder>` and rebuild with `python3 labsrc/mklab.py labsrc/<folder>`. Never edit the generated .html.

## 4. The language in 60 seconds
```
# comments start with #
_w = 2.0                                   # helpers start with _
body = box(2, 1, 0.5, z0=0) | bevel(all, 0.03, segs=2) | mat("steel", color=(0.6,0.65,0.7), metallic=0.8, roughness=0.3)
hole = cyl(0.2, 2)                         # cyl(r, h, segs=32, axis=x|y|z, at=(x,y,z))
body = body | cut(hole, at=(0.5,0,0))      # cut, add, intersect take a shape and optional at=
rod  = tube([(0,0,0),(1,0,0.5),(2,0,0)], r=0.04) | mat("copper", color=(0.9,0.49,0.22))
cap  = revolve([(0.2,0),(0.4,0),(0.4,0.3),(0.2,0.3)], segs=40)      # profile (r, z) spun around Z
coil = [torus(0.8, 0.05, segs=32) | move(0, 0.1*i, 0) for i in range(8)]   # list = union
```
- Primitives: `box, cyl, cone, sphere, torus, pipe, gear, extrude2d, revolve, loft, thread, arc_tube, tube, sheet`.
- Operations: `add, cut, intersect, bevel, shell, mirror, pattern_linear, pattern_radial, decimate, move, rot (degrees), scale, align`.
- `at=[(x,y,z), ...]` places many copies in one call (batch). `inst(_part, at=...)` repeats a part cheaply.
- Make cutters longer than the solid they cut. Overlap joined parts by about 0.02. Bevel before shell.
- Check with `section(part, z)` and `clearance(a, b)` when two parts must not touch.

## 5. Working order that works
1. Read the lab's simple shapes (sizes and positions) so the model fits the same place.
2. Write the whole model in one file, run `eval --strict --scene --render`, look at the picture, fix, repeat.
3. Check the size (KB and triangles). Reduce `segs` or use `decimate` if over budget.
4. Wire it in with `ModelKit.mount`. Test: model on, model blocked (rename the .glb), light and dark, Arabic, 390 px phone, no console errors.
5. Put a before and after picture in the PR.

## 6. Ideas not yet modelled
Burette and flask set for the Acid-Base and pH lab (beyond the stand), beaker and electrodes for Electrolysis, spring and pendulum rig for SHM, lenses and mirrors on an optical bench, U-tube and hydraulic lift for Fluids, solenoid and bar magnet for Magnetism, discharge tube for the Charged Particles lab, a reactor vessel with control rods for Binding Energy (no weapons).
