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
   Look3D.aniso(renderer, tex)             sharper ground textures at a low angle, where the GPU allows it */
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

  window.Look3D = { env: env, sky: sky, noise: noise, sun: sun, cast: cast, beam: beam, aniso: aniso };
})();
