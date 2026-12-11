/* look3d.js — shared helpers that make the three.js (r128) scenes look more real, with no image or model files.
   Everything is drawn in code when the 3D view opens, so a lab grows by a few KB, not by megabytes.
   Light on purpose: no libraries, nothing runs until a lab calls it. Colours that carry meaning stay with each lab.

   Look3D.env(TH, renderer, dark)          soft sky / studio reflections for metal, paint and glass (scene.environment)
   Look3D.sky(TH, radius)                  big sphere with a vertical gradient; .paint(dark) recolours it
   Look3D.noise(TH, o)                     grey canvas texture for grass, concrete, brushed metal, wood
                                           o = { size, lo, hi, blobs, streak, repeat:[u,v], seed }
   Look3D.sun(TH, o)                       directional light that casts soft shadows over a box
                                           o = { pos:[x,y,z], at:[x,y,z], half, size, intensity, far }
   Look3D.cast(obj, cast, receive)         turn shadows on for every mesh under obj
   Look3D.beam(TH, m4, a, b, w)            matrix for a unit box (1 long in z) from point a to point b, w thick
   Look3D.aniso(renderer, tex)             sharper ground textures at a low angle, where the GPU allows it
   Look3D.grain(TH, mat, kind, repeat)     fine surface texture through the bump map only (wood, speckle, brushed), so the colour stays the same

   For the sim-kit labs sim-kit calls these three for you, when a lab loads this file with
   <script src="look3d.js" data-auto></script> (every 3D scene of the page) or sets three: { look: {...} } on one scene:
   Look3D.dress(TH, scene, renderer, o, dark)  after the scene is built: soft shadows from the lab's own sun, reflections, rounder shapes
                                           o = { half, k, size, fill, envLevel, smooth, smoothCap, env, shadow }
   Look3D.tag(TH, scene, renderer, dark)   now and then: shadows and reflections for parts the lab adds later; light or dark reflections
   Look3D.follow(scene, look, dist)        every frame: keeps the shadow box around the point the camera looks at */
(function () {
  'use strict';
  function rnd(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function gradientCanvas(stops) {
    var c = document.createElement('canvas'); c.width = 4; c.height = 256; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return c;
  }
  var SKY = {
    light: [[0, '#6E9FD4'], [.42, '#AFCDEA'], [.5, '#DCE9F2'], [1, '#DCE9F2']],   // below the horizon = the fog colour, so the far ground melts into it
    dark: [[0, '#0B1622'], [.42, '#1F3449'], [.5, '#33495B'], [1, '#33495B']]
  };
  var HORIZON = { light: '#DCE9F2', dark: '#33495B' };

  function sky(TH, radius) {
    var tex = new TH.CanvasTexture(gradientCanvas(SKY.light));
    var m = new TH.Mesh(new TH.SphereGeometry(radius || 400, 32, 16), new TH.MeshBasicMaterial({ map: tex, side: TH.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -10; m.userData.look = 'sky';
    // keep the dome centred on the camera so its far side never passes the camera's far plane
    m.onBeforeRender = function (r, s, cam) { m.matrixWorld.setPosition(cam.matrixWorld.elements[12], cam.matrixWorld.elements[13], cam.matrixWorld.elements[14]); };
    m.paint = function (dark) { if (m.userData.dark === dark) return; m.userData.dark = dark; tex.image = gradientCanvas(dark ? SKY.dark : SKY.light); tex.needsUpdate = true; };
    m.horizon = function (dark) { return HORIZON[dark ? 'dark' : 'light']; };
    return m;
  }

  function env(TH, renderer, dark) {
    if (!renderer || !TH.PMREMGenerator) return null;
    try {
      var pm = new TH.PMREMGenerator(renderer), es = new TH.Scene();
      es.add(new TH.Mesh(new TH.SphereGeometry(30, 24, 12), new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(gradientCanvas(dark ? SKY.dark : SKY.light)), side: TH.BackSide })));
      function pane(w, h, p, c) { var q = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshBasicMaterial({ color: c, side: TH.DoubleSide })); q.position.set(p[0], p[1], p[2]); q.lookAt(0, 0, 0); es.add(q); }
      pane(18, 8, [4, 22, 6], dark ? 0x9fb3c8 : 0xffffff);      // soft key light from above
      pane(10, 12, [-22, 6, 4], dark ? 0x56677a : 0xe3ecff);    // cool fill
      pane(9, 10, [20, 5, -10], dark ? 0x6d6252 : 0xfff1dc);    // warm rim
      var t = pm.fromScene(es, .04).texture; pm.dispose(); return t;
    } catch (e) { return null; }
  }

  function noise(TH, o) {
    o = o || {}; var n = o.size || 256, c = document.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), r = rnd(o.seed || 7);
    var lo = o.lo == null ? 205 : o.lo, hi = o.hi == null ? 255 : o.hi, img = x.createImageData(n, n), d = img.data;
    var rows = []; for (var k = 0; k < n; k++) rows.push(r());   // streak: each row has its own shade, like brushed metal or wood grain
    for (var i = 0; i < n * n; i++) { var v = lo + (hi - lo) * (o.streak ? .65 * rows[Math.floor(i / n)] + .35 * r() : r()); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (var b = 0; b < (o.blobs || 0); b++) { var bx = r() * n, by = r() * n, br = 6 + r() * n / 6, g = x.createRadialGradient(bx, by, 0, bx, by, br), a = .08 + r() * .1;
      g.addColorStop(0, r() < .5 ? 'rgba(0,0,0,' + a + ')' : 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g;
      [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]].forEach(function (s) { x.save(); x.translate(s[0], s[1]); x.fillRect(bx - br, by - br, br * 2, br * 2); x.restore(); }); }
    var t = new TH.CanvasTexture(c); t.wrapS = t.wrapT = TH.RepeatWrapping; if (o.repeat) t.repeat.set(o.repeat[0], o.repeat[1]); return t;
  }

  function sun(TH, o) {
    o = o || {}; var dl = new TH.DirectionalLight(0xffffff, o.intensity == null ? .8 : o.intensity), p = o.pos || [40, 60, 50], a = o.at || [0, 0, 0], h = o.half || 30;
    dl.position.set(p[0], p[1], p[2]); dl.target.position.set(a[0], a[1], a[2]);
    dl.castShadow = true; var s = dl.shadow; s.mapSize.set(o.size || 2048, o.size || 2048);
    s.camera.left = -h; s.camera.right = h; s.camera.top = h; s.camera.bottom = -h; s.camera.near = .5; s.camera.far = o.far || 300;
    s.bias = o.bias == null ? -.0004 : o.bias; if ('normalBias' in s) s.normalBias = o.normalBias == null ? .03 : o.normalBias; s.radius = 3;
    return dl;
  }

  function cast(obj, c, r) { obj.traverse(function (m) { if (m.isMesh) { if (c != null) m.castShadow = c; if (r != null) m.receiveShadow = r; } }); return obj; }

  var Z = null, V = null, Q = null, S = null;
  function beam(TH, m4, a, b, w) {
    if (!Z) { Z = new TH.Vector3(0, 0, 1); V = new TH.Vector3(); Q = new TH.Quaternion(); S = new TH.Vector3(); }
    V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); var L = V.length() || 1e-6; Q.setFromUnitVectors(Z, V.multiplyScalar(1 / L));
    S.set(w || 1, w || 1, L); return m4.compose(new TH.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, S);
  }

  function aniso(renderer, tex) { try { if (renderer && tex) tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); } catch (e) { } return tex; }

  var GR = {};
  function grain(TH, mat, kind, rep) {
    if (!mat || !mat.isMeshStandardMaterial) return mat; kind = kind || 'speck';
    if (!GR[kind]) GR[kind] = noise(TH, kind === 'wood' ? { size: 256, lo: 90, hi: 255, streak: true, seed: 11 } : kind === 'brushed' ? { size: 128, lo: 170, hi: 255, streak: true, seed: 5 } : { size: 128, lo: 140, hi: 255, blobs: 18, seed: 3 });
    var t = GR[kind].clone(); t.needsUpdate = true; t.repeat.set(rep ? rep[0] : 2, rep ? rep[1] : 2);
    mat.bumpMap = t; mat.bumpScale = kind === 'wood' ? .012 : .006; mat.needsUpdate = true; return mat;
  }

  /* ---- automatic dressing for an existing scene ---- */
  function tris(g) { return g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0); }
  function smooth(TH, scene, o) {
    if (o.smooth === false) return; var done = new Map(), extra = 0, cap = o.smoothCap || 90000;
    scene.traverse(function (m) {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry || m.userData.keepShape) return;
      var g = m.geometry, p = g.parameters, mt = [].concat(m.material); if (!p || mt.some(function (x) { return x && x.flatShading; })) return;
      var ng = done.get(g);
      if (ng === undefined) { ng = null;
        if (g.type === 'SphereGeometry' && p.widthSegments >= 12 && p.widthSegments < 32) ng = new TH.SphereGeometry(p.radius, 32, Math.max(p.heightSegments, 20), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
        else if (g.type === 'CylinderGeometry' && p.radialSegments >= 12 && p.radialSegments < 32) ng = new TH.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 32, p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength);
        else if (g.type === 'TorusGeometry' && p.tubularSegments >= 16 && p.tubularSegments < 48) ng = new TH.TorusGeometry(p.radius, p.tube, Math.max(p.radialSegments, 12), 48, p.arc);
        if (ng) { var add = tris(ng) - tris(g); if (extra + add > cap) { ng.dispose(); ng = null; } else extra += add; }
        done.set(g, ng); }
      if (ng) m.geometry = ng;
    });
  }
  function envFor(TH, R, dark) { if (!R) return null; var c = R.__look3d || (R.__look3d = {}), k = dark ? 'd' : 'l'; if (!(k in c)) c[k] = env(TH, R, dark); return c[k]; }
  function tag(TH, scene, R, dark) {
    var st = scene.userData.look3d; if (!st) return; var o = st.o;
    if (o.env !== false) { var e = envFor(TH, R, !!dark); if (e && scene.environment !== e) scene.environment = e; }
    var lv = o.envLevel == null ? .35 : o.envLevel;   // see-through liquids get little reflection, so they keep their colour
    scene.traverse(function (m) {
      if (!m.isMesh || m.userData.look3d) return; m.userData.look3d = 1;
      var mt = [].concat(m.material), solid = mt.length && mt.every(function (x) { return x && !x.isMeshBasicMaterial && !x.transparent && x.depthWrite !== false; });
      mt.forEach(function (x) { if (x && x.isMeshStandardMaterial && !x.userData.look3d) { x.userData.look3d = 1; if (!x.envMap) x.envMapIntensity = x.transparent ? Math.min(lv, .2) : lv + (1 - lv) * (x.metalness || 0); } });
      if (!solid || m.userData.noShadow) return; m.receiveShadow = true;
      var t = m.geometry && m.geometry.type; if (t !== 'PlaneGeometry' && t !== 'CircleGeometry' && t !== 'RingGeometry') m.castShadow = true;
    });
  }
  function dress(TH, scene, R, o, dark) {
    o = o === true || !o ? {} : o; var st = scene.userData.look3d = { o: o, sun: null, dir: null }, best = null;
    scene.traverse(function (l) {
      if (l.isDirectionalLight && (!best || l.intensity > best.intensity)) best = l;
      if ((l.isHemisphereLight || l.isAmbientLight) && !l.userData.look3d) { l.userData.look3d = 1; if (o.env !== false && R) l.intensity *= o.fill == null ? .8 : o.fill; }
    });
    if (best && o.shadow !== false) {
      st.dir = new TH.Vector3().subVectors(best.position, best.target.position).normalize(); if (!st.dir.lengthSq()) st.dir.set(.4, 1, .6).normalize();
      best.castShadow = true; var s = best.shadow, n = o.size || 1024; s.mapSize.set(n, n); s.bias = -.0005; if ('normalBias' in s) s.normalBias = .02; s.radius = 3;
      if (!best.target.parent) scene.add(best.target); st.sun = best; st.half = 0;
    }
    smooth(TH, scene, o); if (o.grain !== false) grainAuto(TH, scene); tag(TH, scene, R, dark);
  }
  // Fine texture on the biggest matte boxes and floors (benches, tables, floors) and on metal parts, through the bump map only.
  function grainAuto(TH, scene) {
    var flat = [], seen = new Set();
    scene.traverse(function (m) {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.parameters) return; var x = m.material, t = m.geometry.type, p = m.geometry.parameters;
      if (!x || !x.isMeshStandardMaterial || x.transparent || x.map || x.bumpMap || seen.has(x)) return;
      if (x.metalness >= .6 && (t === 'CylinderGeometry' || t === 'BoxGeometry')) { seen.add(x); grain(TH, x, 'brushed', [1, 3]); return; }
      if (x.roughness < .6 || x.metalness > .3 || (t !== 'BoxGeometry' && t !== 'PlaneGeometry')) return;
      var w = p.width || 1, d = t === 'BoxGeometry' ? Math.max(p.depth, p.height) : p.height, sc = m.getWorldScale(new TH.Vector3());
      flat.push({ x: x, w: w * Math.abs(sc.x), d: d * Math.max(Math.abs(sc.y), Math.abs(sc.z)) });
    });
    flat.sort(function (a, b) { return b.w * b.d - a.w * a.d; });
    flat.slice(0, 3).forEach(function (f) { if (seen.has(f.x)) return; seen.add(f.x); var c = f.x.color, hsl = {}; c.getHSL(hsl);
      var wood = hsl.h > .04 && hsl.h < .14 && hsl.s > .25 && hsl.l > .15 && hsl.l < .7, r = f.w / Math.max(f.d, 1e-6);
      grain(TH, f.x, wood ? 'wood' : 'speck', wood ? [1, Math.max(1, Math.min(6, Math.round(4 / Math.max(r, .3))))] : [Math.max(1, Math.min(12, Math.round(r * 4))), 4]); });
  }
  function follow(scene, look, dist) {
    var st = scene.userData.look3d; if (!st || !st.sun) return; var o = st.o, s = st.sun;
    var h = typeof o.half === 'function' ? o.half(dist) : o.half || Math.max(.5, dist * (o.k || .8));
    s.target.position.set(look[0], look[1], look[2]); s.position.copy(s.target.position).addScaledVector(st.dir, h * 3); s.target.updateMatrixWorld();
    if (Math.abs(st.half - h) > h * .02) { st.half = h; var c = s.shadow.camera; c.left = -h; c.right = h; c.top = h; c.bottom = -h; c.near = h * .05; c.far = h * 7; c.updateProjectionMatrix(); }
  }

  var me = document.currentScript;
  window.Look3D = { auto: !!(me && me.hasAttribute('data-auto')), env: env, sky: sky, noise: noise, sun: sun, cast: cast, beam: beam, aniso: aniso, grain: grain, dress: dress, tag: tag, follow: follow };
})();
