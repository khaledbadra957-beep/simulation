/* airdrop-scene.js: the 3D world of the AirDrop lab, drawn only in code (no model or picture files). Loaded only when the lab opens its 3D view.
   1 unit = 10 m. x = along the flight, y = height, z = toward the viewer.
     const W = AirScene.make(THREE, scene);   W.update(o)   on every frame, with
     o = { world: 'earth'|'moon'|'mars'|'venus', dark, simple, time, camera, dist, focus: [x, y, z],
           plane: {x, h, spin} | null, bodies: [{x, h, u, D, dir: [dx, dy], tint, roll, show}], target: {x, r} | null, sock: x, wind, air, k (how much bigger the small things are drawn) } */
window.AirScene = (function () {
  'use strict';
  var P = 600, SPAN = 1300;   // the land repeats every 6 km, so the flight can be as long as it wants
  function hash(x, y) { var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x, y, per) {   // smooth random heights that repeat after `per` cells
    var X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, m = function (a) { return ((a % per) + per) % per; }; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    var a = hash(m(X), Y), b = hash(m(X + 1), Y), c = hash(m(X), Y + 1), d = hash(m(X + 1), Y + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var LOOK = {
    earth: { sky: ['#5E97CF', '#A9CDE8', '#E3EEF3'], sea: '#4F9DB8', sand: '#DCCBA0', land: ['#8FB573', '#A9C283', '#7BA468'], rock: ['#7C8F78', '#8D938E', '#F4F7F8'], sun: .5, hemi: ['#F2F7FB', '#9AA48C', .62], fog: '#DCE9EF' },
    earthD: { sky: ['#101B33', '#2B3F5E', '#5D6B82'], sea: '#1D4458', sand: '#7D7460', land: ['#3D5A42', '#4A664A', '#34503C'], rock: ['#37474A', '#465257', '#A9B7C2'], sun: .42, hemi: ['#9DB2CE', '#33433E', .62], fog: '#4D5B70' },
    moon: { sky: ['#04060A', '#070A10', '#0D1118'], sea: '#6F7276', sand: '#8B8D90', land: ['#9A9B9D', '#A7A8A9', '#8E8F92'], rock: ['#85868A', '#94959A', '#B3B4B7'], sun: .75, hemi: ['#B9BEC6', '#4D4E52', .3], fog: null, stars: 1 },
    mars: { sky: ['#B98A66', '#D9AE85', '#EBCFAE'], sea: '#A4572F', sand: '#C67B4B', land: ['#C0693B', '#CB7A48', '#B15F36'], rock: ['#9A5230', '#A9623D', '#C98F68'], sun: .45, hemi: ['#F6E6D4', '#8A5A42', .62], fog: '#E3C19B' },
    venus: { sky: ['#C98F35', '#E0B05A', '#EBC981'], sea: '#8D5B2C', sand: '#A56F38', land: ['#9B6633', '#AB763E', '#8B5A2C'], rock: ['#7C5029', '#8C5F33', '#A97C4A'], sun: .28, hemi: ['#FBE9C4', '#8A6537', .72], fog: '#E3BB6E', thick: 1 }
  };
  LOOK.moonD = LOOK.moon; LOOK.marsD = LOOK.mars; LOOK.venusD = LOOK.venus;

  function make(TH, scene) {
    var col = function (c) { return new TH.Color(c); }, key = '', env = null, lights = new TH.Group(), sun = new TH.DirectionalLight('#FFF4E0', 1), hemi = new TH.HemisphereLight('#fff', '#888', .8), S = {}, tmp = { q: new TH.Quaternion(), q2: new TH.Quaternion(), up: new TH.Vector3(0, 1, 0), v: new TH.Vector3() };
    sun.position.set(-60, 120, 90); lights.add(sun, sun.target, hemi); scene.add(lights);
    function canvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new TH.CanvasTexture(c); t.anisotropy = 4; return t; }
    function drop(g) { g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); }); }

    /* ---------- land, sea, mountains, sky ---------- */
    function grid(nx, nz, at, paint) {   // a surface from a function; flat colours by corner
      var pos = new Float32Array((nx + 1) * (nz + 1) * 3), cl = new Float32Array(pos.length), ix = [], i, j, n = 0, p, c = new TH.Color(), g = new TH.BufferGeometry();
      for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) { p = at(i / nx, j / nz); pos.set(p, n); paint(c, p[0], p[1], p[2], j / nz); cl[n] = c.r; cl[n + 1] = c.g; cl[n + 2] = c.b; n += 3; }
      for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
      g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('color', new TH.BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    function coast(x) { var a = x / P * 2 * Math.PI; return -11 + 2.2 * Math.sin(3 * a + 1) + 1.4 * Math.sin(7 * a + 2) + .7 * Math.sin(17 * a); }
    function world(k) {
      if (env) { scene.remove(env); drop(env); } env = new TH.Group(); scene.add(env); var L = LOOK[k], earth = /^earth/.test(k), moon = /^moon/.test(k), dark = /^earthD/.test(k), R = rng(11), i, m; S = { land: new TH.Group(), L: L };
      env.add(S.land); sun.intensity = L.sun; sun.color.set(dark ? '#FFD9B0' : '#FFF6E6'); hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
      scene.fog = L.fog ? new TH.Fog(L.fog, 200, 1500) : null;
      S.sky = new TH.Mesh(new TH.SphereGeometry(1000, 24, 20), new TH.MeshBasicMaterial({ side: TH.BackSide, fog: false, depthWrite: false, depthTest: false, map: canvas(4, 256, function (x) { var g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, L.sky[0]); g.addColorStop(.3, L.sky[1]); g.addColorStop(.495, L.sky[2]); g.addColorStop(.51, L.fog || L.sky[2]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); }) }));
      S.sky.renderOrder = -20; env.add(S.sky);
      if (L.stars || dark) { var sp = [], n = dark ? 160 : 500; for (i = 0; i < n; i++) { var a = R() * 6.283, e = Math.asin(R() * .96 + .04); sp.push(900 * Math.cos(e) * Math.cos(a), 900 * Math.sin(e), 900 * Math.cos(e) * Math.sin(a)); }
        m = new TH.BufferGeometry(); m.setAttribute('position', new TH.Float32BufferAttribute(sp, 3)); S.stars = new TH.Points(m, new TH.PointsMaterial({ color: '#FFFFFF', size: 1.6, sizeAttenuation: false, fog: false, depthWrite: false, depthTest: false })); S.stars.material.color.set(dark ? '#8E9DB8' : '#E8ECF2'); S.stars.renderOrder = -19; env.add(S.stars); }
      if (moon) { S.ball = new TH.Mesh(new TH.SphereGeometry(34, 24, 18), new TH.MeshLambertMaterial({ fog: false, map: canvas(128, 64, function (x) { x.fillStyle = '#3F79B5'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#6E9A5B'; for (var q = 0; q < 9; q++) { x.beginPath(); x.ellipse(R() * 128, 12 + R() * 40, 6 + R() * 12, 4 + R() * 7, R(), 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.75)'; for (q = 0; q < 16; q++) { x.beginPath(); x.ellipse(R() * 128, R() * 64, 5 + R() * 12, 1 + R() * 2, 0, 0, 7); x.fill(); } }) })); S.ball.position.set(-330, 300, -700); env.add(S.ball); }

      /* the sea (a dark plain on the other worlds) */
      var tex = canvas(256, 256, function (x) { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); for (var q = 0; q < (earth ? 420 : 160); q++) { var w = 8 + R() * 30, y = R() * 256, z = R() * 256; x.fillStyle = earth ? (q % 2 ? 'rgba(225,244,250,.5)' : 'rgba(20,70,95,.16)') : 'rgba(0,0,0,.035)'; x.beginPath(); x.ellipse(z, y, w / 2, earth ? .9 : 4 + R() * 9, 0, 0, 7); x.fill(); } });
      tex.wrapS = tex.wrapT = TH.RepeatWrapping; tex.repeat.set(SPAN / 12, 80);
      S.sea = new TH.Mesh(new TH.PlaneGeometry(SPAN * 2, 1000), new TH.MeshPhongMaterial({ color: L.sea, map: tex, shininess: earth ? 60 : 4, specular: earth ? '#5F8A99' : '#000' })); S.sea.rotation.x = -Math.PI / 2; S.sea.position.set(0, -.14, -500); S.land.add(S.sea);
      /* the land under the flight is flat: height 0 is the ground of the graphs */
      var g = [col(L.land[0]), col(L.land[1]), col(L.land[2])], sand = col(L.sand), lo = col(L.rock[0]), mid = col(L.rock[1]), hi = col(L.rock[2]);
      m = grid(520, 26, function (u, v) { var x = (u - .5) * 2 * SPAN, c = coast(x), z = v < .08 ? c + v * 16 : c + 1.28 + Math.pow((v - .08) / .92, 2.3) * 900; return [x, v === 0 ? -.3 : 0, z]; },
        function (c, x, y, z, v) { if (v < .09) c.copy(sand); else { var q = noise(x / 12, z / 9 + 50, P / 12); c.copy(g[0]).lerp(q > .5 ? g[1] : g[2], Math.min(1, Math.abs(q - .5) * 2.2)); } });
      S.land.add(new TH.Mesh(m, new TH.MeshLambertMaterial({ vertexColors: true })));
      function ridge(z0, z1, H, f, seed, snow) {
        var geo = grid(300, 9, function (u, v) { var x = (u - .5) * 2 * SPAN, s = Math.sin(Math.PI * v), a = 1 - Math.abs(2 * noise(x / f, v * 2.2 + seed, P / f) - 1), b = noise(x / f * 3, v * 5 + seed, P / f * 3); return [x + (hash(Math.round(u * 300) % 139, v * 9) - .5) * 3, -.4 + H * s * (Math.pow(a, 1.5) * .8 + b * .28), z0 + (z1 - z0) * v]; },
          function (c, x, y) { var t = y / H; c.copy(lo).lerp(mid, Math.min(1, t * 2)); if (snow && t > .52) c.lerp(hi, Math.min(1, (t - .52) * 9)); });
        geo = geo.toNonIndexed(); geo.computeVertexNormals(); S.land.add(new TH.Mesh(geo, new TH.MeshLambertMaterial({ vertexColors: true }))); }
      ridge(-520, -330, 105, 60, 3, true); ridge(-300, -225, 34, 40, 9, false);

      if (earth) {
        /* clouds: soft pictures that always face the camera */
        var puff = canvas(256, 256, function (x) { for (var q = 0; q < 34; q++) { var px = 40 + R() * 176, py = 128 + (R() - .5) * 50 * Math.sin((px - 20) / 216 * 3.14), r = 18 + R() * 30 * Math.sin((px - 20) / 216 * 3.14), gr = x.createRadialGradient(px, py - r * .2, 0, px, py, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } });
        S.clouds = new TH.Group(); for (i = 0; i < 34; i++) { m = new TH.Sprite(new TH.SpriteMaterial({ map: puff, transparent: true, opacity: dark ? .25 : .8, depthWrite: false, fog: false, color: dark ? '#8C9BB5' : '#FFFFFF' })); var far = R(); m.position.set(0, 62 + R() * 80 + far * 45, -70 - far * 300); m.scale.setScalar(36 + R() * 50 + far * 46); m.userData.x = (i + R()) / 34 * P; S.clouds.add(m); } env.add(S.clouds);
        /* trees and houses: they show how big 10 m is */
        var T = 300, M4 = new TH.Matrix4(), leaf = new TH.InstancedMesh(new TH.ConeGeometry(.34, 1, 7), new TH.MeshLambertMaterial({ color: dark ? '#2F4F3A' : '#4E8156'}), T * 3), wood = new TH.InstancedMesh(new TH.CylinderGeometry(.05, .07, .3, 5), new TH.MeshLambertMaterial({ color: '#7A5B40' }), T * 3);
        for (i = 0; i < T; i++) { var x0 = R() * P, back = R() < .22, z0 = back ? -7.6 + R() * 1.4 : 8 + Math.pow(R(), 1.7) * 80, s = .6 + R() * .8; if (noise(x0 / 14, z0 / 10, P / 14) < .38 && !back) z0 += 60; for (var q = -1; q < 2; q++) { M4.makeScale(s, s, s); M4.setPosition(x0 + q * P, .25 + s * .5, z0); leaf.setMatrixAt(i * 3 + q + 1, M4); M4.setPosition(x0 + q * P, s * .12, z0); wood.setMatrixAt(i * 3 + q + 1, M4); } }
        S.trees = new TH.Group(); S.trees.add(leaf, wood); leaf.frustumCulled = wood.frustumCulled = false;
        var H = 26, wall = new TH.InstancedMesh(new TH.BoxGeometry(1, .55, .8), new TH.MeshLambertMaterial({ color: dark ? '#8B8E90' : '#F3EEE4' }), H * 3), roof = new TH.InstancedMesh(new TH.ConeGeometry(.86, .5, 4), new TH.MeshLambertMaterial({ color: dark ? '#7A4638' : '#C3664A'}), H * 3), tq = new TH.Matrix4().makeRotationY(Math.PI / 4);
        for (i = 0; i < H; i++) { x0 = Math.floor(R() * 5) * 120 + R() * 26; z0 = 12 + R() * 16; for (q = -1; q < 2; q++) { M4.makeTranslation(x0 + q * P, .27, z0); wall.setMatrixAt(i * 3 + q + 1, M4); M4.makeTranslation(x0 + q * P, .8, z0).multiply(tq); roof.setMatrixAt(i * 3 + q + 1, M4); } }
        wall.frustumCulled = roof.frustumCulled = false; S.trees.add(wall, roof); S.land.add(S.trees);
      } else {   // stones and craters
        var N = 260, St = new TH.InstancedMesh(new TH.DodecahedronGeometry(.3, 0), new TH.MeshLambertMaterial({ color: L.rock[1]}), N * 3), MM = new TH.Matrix4(), E = new TH.Euler(), Q = new TH.Quaternion(); for (i = 0; i < N; i++) { var sx = R() * P, sz = R() < .2 ? -8 + R() * 2 : 7 + Math.pow(R(), 1.7) * 90, sc = .3 + R() * 1.5; E.set(R() * 3, R() * 3, 0); Q.setFromEuler(E); for (var w = -1; w < 2; w++) { MM.compose(new TH.Vector3(sx + w * P, .05, sz), Q, new TH.Vector3(sc, sc * .7, sc)); St.setMatrixAt(i * 3 + w + 1, MM); } } St.frustumCulled = false; S.land.add(St);
        if (moon) for (i = 0; i < 40; i++) { var cx = R() * P, cz = 12 + R() * 90, cr = 1 + R() * 5, rim = new TH.TorusGeometry(cr, cr * .13, 5, 26); rim.rotateX(Math.PI / 2); rim.scale(1, .5, 1); var rm = new TH.MeshLambertMaterial({ color: L.rock[2] }), dm = new TH.MeshLambertMaterial({ color: L.rock[0] }), disc = new TH.CircleGeometry(cr, 24); disc.rotateX(-Math.PI / 2); for (w = -1; w < 2; w++) { var a1 = new TH.Mesh(rim, rm), a2 = new TH.Mesh(disc, dm); a1.position.set(cx + w * P, 0, cz); a2.position.set(cx + w * P, .03, cz); S.land.add(a1, a2); } }
      }
    }

    /* ---------- the aircraft (sizes in metres; the group is scaled by 0.1) ---------- */
    var WHITE = '#F5F4EF', RED = '#D9633C', DARK = '#22323A', GREY = '#9AA7AD', air = new TH.Group(), props = [], discs = [];
    function mat(c, o) { return new TH.MeshPhongMaterial(Object.assign({ color: c, shininess: 40, specular: '#30363A' }, o || {})); }
    (function () {
      var white = mat(WHITE), red = mat(RED), grey = mat(GREY), glass = mat(DARK, { shininess: 120, specular: '#9FC4D2' });
      function add(g, m, x, y, z, to) { var o = new TH.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); (to || air).add(o); return o; }
      function lathe(pts, seg, from, len) { var g = new TH.LatheGeometry(pts.map(function (p) { return new TH.Vector2(p[1], p[0]); }), seg || 28, from, len); g.rotateZ(-Math.PI / 2); return g; }   // points: [along x, radius]
      function bend(g) { var p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i); if (x < -2.5) p.setY(i, p.getY(i) + Math.pow(-2.5 - x, 1.25) * .135); if (x > 8) p.setY(i, p.getY(i) - Math.pow(x - 8, 1.5) * .07); } g.computeVertexNormals(); return g; }
      var hull = [[-11.2, .02], [-11, .28], [-9.5, .62], [-7.5, 1.05], [-5, 1.42], [-2.5, 1.62], [0, 1.66], [6, 1.66], [7.6, 1.58], [8.8, 1.36], [9.8, 1.02], [10.5, .66], [10.95, .3], [11.08, .02]];
      function girth(x) { for (var j = 1; j < hull.length; j++) if (x <= hull[j][0]) { var a = hull[j - 1], b = hull[j], f = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; } return .02; }
      hull = (function () { var o = [], x; for (x = -11.2; x < 11.08; x += .2) o.push([x, (girth(x - .35 > -11.2 ? x - .35 : x) + 2 * girth(x) + girth(Math.min(11.08, x + .35))) / 4]); o.push([11.08, .01]); return o; })();
      add(bend(lathe(hull, 36)), white);
      function band(x0, x1, out, m, from, len) { var pts = [], i, k = 8; for (i = 0; i <= k; i++) { var x = x0 + (x1 - x0) * i / k; pts.push([x, girth(x) + out]); } add(bend(lathe(pts, 24, from, len)), m); }
      band(-4.4, -3.1, .025, red); band(-2.7, -2.4, .025, red);
      band(8.15, 9.35, .03, glass, Math.PI * 1.22, Math.PI * .56);   // the windows of the cockpit
      for (var i = 0; i < 7; i++) [-1, 1].forEach(function (s) { var w = add(new TH.CylinderGeometry(.24, .24, .06, 14), glass, 5.6 - i * 1.25, .5, s * 1.6); w.rotation.x = Math.PI / 2 - s * .3; });
      /* wings: one shape for the wing, the tail and the fin */
      function wing(span, root, tip, th, sweep, rise) {
        var sec = [[.5, 0], [.36, .5], [.1, .62], [-.25, .36], [-.5, 0], [-.25, -.14], [.1, -.24], [.36, -.2]], pos = [], ix = [], n = sec.length, k;
        [0, 1].forEach(function (e) { var c = e ? tip : root; sec.forEach(function (s) { pos.push(s[0] * c + e * sweep, s[1] * th * c / root + e * rise, e * span); }); });
        for (k = 0; k < n; k++) { var b = (k + 1) % n; ix.push(k, b, k + n, b, b + n, k + n); } for (k = 1; k < n - 1; k++) ix.push(n, n + k, n + k + 1);
        var g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); return g; }
      var both = function (c) { return mat(c, { side: TH.DoubleSide }); }, ww = both(WHITE), wr = both(RED), wg = both(GREY);
      [-1, 1].forEach(function (s) {
        var W = add(wing(11.2, 3.3, 2.2, .62, -.25, .3), ww, 1.6, 1.66, 0); W.scale.z = s; var tip = add(wing(2.6, 2.2, 1.4, .41, -.3, .1), wr, 1.35, 1.96, s * 11.2); tip.scale.z = s;
        var fl = add(new TH.BoxGeometry(.55, .1, 8.2), wg, -.35, 1.72, s * 5.6); fl.rotation.set(s * -.027, 0, .22);
        var H = add(wing(4.6, 2.2, 1.3, .3, -.5, .1), ww, -9.6, 1.5, 0); H.scale.z = s; var ht = add(wing(.9, 1.3, .9, .18, -.2, 0), wr, -10.1, 1.6, s * 4.6); ht.scale.z = s;
        /* engine and propeller */
        var z = s * 4.3; add(lathe([[-1.9, .05], [-1.2, .42], [.6, .62], [2.1, .6], [2.6, .42], [2.62, 0]], 20), white, 2.1, 1.55, z); add(lathe([[2.1, .615], [2.45, .5]], 20), red, 2.1, 1.55, z);
        var pr = new TH.Group(); pr.position.set(4.95, 1.55, z); air.add(pr); add(lathe([[-.25, .3], [.1, .28], [.5, .14], [.62, 0]], 16), mat(DARK), 0, 0, 0, pr);
        for (var b = 0; b < 6; b++) { var bl = new TH.BoxGeometry(.07, 1.75, .26); bl.translate(0, 1.05, 0); bl.rotateY(.5); var m = add(bl, mat(DARK), 0, 0, 0, pr); m.rotation.x = b * Math.PI / 3; var te = new TH.BoxGeometry(.075, .2, .265); te.translate(0, 1.83, 0); te.rotateY(.5); var y = add(te, mat('#E9C46A'), 0, 0, 0, pr); y.rotation.x = b * Math.PI / 3; }
        props.push(pr); var d = add(new TH.CircleGeometry(1.95, 36), new TH.MeshBasicMaterial({ color: '#8FA1A9', transparent: true, opacity: .2, side: TH.DoubleSide, depthWrite: false }), 4.98, 1.55, z); d.rotation.y = Math.PI / 2; discs.push(d);
        /* wheels are in: only their round covers show */
        var gear = new TH.SphereGeometry(1, 18, 12); gear.scale(2.3, .55, .55); add(gear, white, -.2, -1.15, s * 1.35);
      });
      var fin = wing(4.4, 3.4, 1.9, .34, -1.5, 0); fin.rotateX(-Math.PI / 2); add(fin, wr, -9, 1.1, 0);
      /* the open cargo door: the crate leaves here, at the point (0, 0) of the group `hold` */
      var ramp = add(new TH.BoxGeometry(3, .12, 1.9), wg, -6.35, -1.35, 0); ramp.rotation.z = .2; var hole = add(new TH.BoxGeometry(3.2, 1.3, 1.75), mat('#39474E', { shininess: 0 }), -5.4, -.62, 0); hole.rotation.z = -.16;
      air.children.slice().forEach(function (c) { c.position.x += 7.4; c.position.y += 2; }); air.userData.part = 'plane'; scene.add(air);
    })();

    /* ---------- the crate and its parachute ---------- */
    var bodies = [], wood = canvas(128, 128, function (x) { var r = rng(5); for (var i = 0; i < 4; i++) { x.fillStyle = ['#C79A62', '#BD8F58', '#CDA26B', '#C2955D'][i]; x.fillRect(0, i * 32, 128, 32); x.fillStyle = 'rgba(90,58,28,.5)'; x.fillRect(0, i * 32, 128, 2); for (var q = 0; q < 14; q++) { x.fillStyle = 'rgba(100,66,32,' + (.06 + r() * .1) + ')'; x.fillRect(r() * 128, i * 32 + 3 + r() * 27, 20 + r() * 70, 1); } } x.strokeStyle = '#8D6334'; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118); });
    var GORE = 16, RING = 9, COLS = 5;
    function body() {
      var b = { all: new TH.Group(), hang: new TH.Group(), box: new TH.Group(), tint: null }, B = .8;
      var cube = new TH.Mesh(new TH.BoxGeometry(B, B, B), new TH.MeshLambertMaterial({ map: wood })); b.cube = cube; b.box.add(cube);
      b.strap = new TH.MeshLambertMaterial({ color: RED }); [[B * 1.02, B * 1.03, .1], [.1, B * 1.03, B * 1.02]].forEach(function (s) { b.box.add(new TH.Mesh(new TH.BoxGeometry(s[0], s[1], s[2]), b.strap)); });
      b.pack = new TH.Mesh(new TH.BoxGeometry(.5, .2, .5), new TH.MeshLambertMaterial({ color: '#3C5663' })); b.pack.position.y = .5; b.box.add(b.pack); b.box.userData.part = 'crate';
      var n = GORE * COLS * RING, g = new TH.BufferGeometry(), ix = [], i, j, k; b.pos = new Float32Array(n * 3); b.col = new Float32Array(n * 3);
      for (i = 0; i < GORE; i++) for (j = 0; j < RING - 1; j++) for (k = 0; k < COLS - 1; k++) { var a = (i * RING + j) * COLS + k, c = a + COLS; ix.push(a, c, a + 1, c, c + 1, a + 1); }
      g.setIndex(ix); g.setAttribute('position', new TH.BufferAttribute(b.pos, 3)); g.setAttribute('color', new TH.BufferAttribute(b.col, 3)); b.geo = g;
      b.canopy = new TH.Mesh(g, new TH.MeshPhongMaterial({ vertexColors: true, side: TH.DoubleSide, shininess: 12, specular: '#222' })); b.canopy.frustumCulled = false; b.canopy.userData.part = 'chute';
      b.lp = new Float32Array(GORE * 6); b.lg = new TH.BufferGeometry(); b.lg.setAttribute('position', new TH.BufferAttribute(b.lp, 3)); b.lines = new TH.LineSegments(b.lg, new TH.LineBasicMaterial({ color: '#4B5A61', transparent: true, opacity: .8 })); b.lines.frustumCulled = false;
      b.hang.add(b.canopy, b.lines); b.all.add(b.hang, b.box);
      b.shade = new TH.Mesh(new TH.CircleGeometry(1, 24), new TH.MeshBasicMaterial({ color: '#0B1A20', transparent: true, opacity: .25, depthWrite: false })); b.shade.rotation.x = -Math.PI / 2; b.shade.renderOrder = 2;
      scene.add(b.all, b.shade); return b;
    }
    function paint(b, tint) {
      if (b.tint === tint) return; b.tint = tint; var A = col(tint || RED), W = col('#F7F3EA'), i, v; b.strap.color.copy(A);
      for (i = 0; i < GORE; i++) for (v = 0; v < RING * COLS; v++) { var c = i % 2 ? W : A, n = (i * RING * COLS + v) * 3; b.col[n] = c.r; b.col[n + 1] = c.g; b.col[n + 2] = c.b; } b.geo.attributes.color.needsUpdate = true; }
    /* the cloth: a long bag first, a round dome when it is full. The rim has exactly the radius that the physics uses. */
    function cloth(b, D, u, time) {
      var R = D / 2, r = R * Math.max(u, .05), H = Math.sqrt(Math.max(.42 * R * R, 1.72 * R * R - r * r)), L = D * 1.15, base = Math.sqrt(L * L - r * r) + .5, i, j, k, n = 0, sm = (1 - u) * .1 + .012;
      for (i = 0; i < GORE; i++) for (j = 0; j < RING; j++) { var a = .05 + .95 * j / (RING - 1), q = a * Math.PI / 2, rr = Math.pow(Math.sin(q), .8 + (1 - u) * .9), yy = Math.cos(q);
        for (k = 0; k < COLS; k++) { var f = k / (COLS - 1), th = (i + f) / GORE * 2 * Math.PI, bulge = Math.sin(Math.PI * f), w = 1 + bulge * (.05 + .06 * u) * a + sm * Math.sin(time * 9 + i * 2.4 + j) * a;
          b.pos[n++] = r * rr * w * Math.cos(th); b.pos[n++] = base + H * yy + bulge * a * a * R * .09 * u + (j === RING - 1 ? 0 : sm * R * .4 * Math.sin(time * 7 + i)); b.pos[n++] = r * rr * w * Math.sin(th); } }
      for (i = 0; i < GORE; i++) { var t = i / GORE * 2 * Math.PI, v = ((i * RING + RING - 1) * COLS) * 3; b.lp.set([0, .45, 0, b.pos[v], b.pos[v + 1], b.pos[v + 2]], i * 6); }
      b.geo.attributes.position.needsUpdate = true; b.geo.computeVertexNormals(); b.lg.attributes.position.needsUpdate = true; b.top = base + H;
    }

    /* ---------- the target, the windsock, the wind ---------- */
    var target = new TH.Group(), disc = new TH.Mesh(new TH.CircleGeometry(1, 56), new TH.MeshBasicMaterial({ transparent: true, map: canvas(512, 512, function (x) { [[256, '#D9633C'], [212, '#F7F3EA'], [154, '#D9633C'], [100, '#F7F3EA'], [48, '#D9633C']].forEach(function (c) { x.fillStyle = c[1]; x.beginPath(); x.arc(256, 256, c[0] - 2, 0, 7); x.fill(); }); }), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = .03; target.add(disc); target.userData.part = 'target'; scene.add(target);
    var flags = []; for (var fi = 0; fi < 4; fi++) { var fl = new TH.Group(), pole = new TH.Mesh(new TH.CylinderGeometry(.02, .02, .7, 6), new TH.MeshLambertMaterial({ color: '#E8ECEE' })), cl = new TH.Mesh(new TH.PlaneGeometry(.42, .26, 4, 1), new TH.MeshLambertMaterial({ color: RED, side: TH.DoubleSide })); pole.position.y = .35; cl.position.set(.21, .56, 0); fl.add(pole, cl); fl.userData.cloth = cl; target.add(fl); flags.push(fl); }
    var sock = new TH.Group(), sp = new TH.Mesh(new TH.CylinderGeometry(.025, .035, 1.1, 8), new TH.MeshLambertMaterial({ color: '#E8ECEE' })), cone = new TH.Group(), rings = []; sp.position.y = .55; sock.add(sp, cone); cone.position.y = 1.08;
    for (var si = 0; si < 5; si++) { var seg = new TH.Group(), r0 = .13 - si * .015, sg = new TH.CylinderGeometry(r0, r0 - .015, .17, 14, 1, true); sg.rotateZ(Math.PI / 2); sg.translate(.085, 0, 0); seg.add(new TH.Mesh(sg, new TH.MeshLambertMaterial({ color: si % 2 ? '#F7F3EA' : RED, side: TH.DoubleSide }))); seg.position.x = si ? .17 : 0; (si ? rings[si - 1] : cone).add(seg); rings.push(seg); }
    sock.userData.part = 'sock'; scene.add(sock);
    var NP = 110, wp = new Float32Array(NP * 6), wg = new TH.BufferGeometry(), seeds = [], wr = rng(77); for (fi = 0; fi < NP; fi++) seeds.push([wr(), wr(), wr(), .5 + wr()]); wg.setAttribute('position', new TH.BufferAttribute(wp, 3)); var wind = new TH.LineSegments(wg, new TH.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .6, fog: false, depthWrite: false })); wind.frustumCulled = false; scene.add(wind);

    function update(o) {
      var want = o.world + (o.dark ? 'D' : ''), F = o.focus, d = o.dist, i, b, U = .1; if (!LOOK[want]) want = 'earth'; if (key !== want) { key = want; world(want); }
      var c = o.camera, L = S.L; if (c) { var nr = Math.max(.04, d * .015), fr = 4200; if (Math.abs(c.near - nr) > nr * .2 || c.far !== fr) { c.near = nr; c.far = fr; c.updateProjectionMatrix(); } S.sky.position.copy(c.position); S.sky.scale.setScalar(3.5); if (S.stars) { S.stars.position.copy(c.position); } }
      if (scene.fog) { scene.fog.near = (L.thick ? 40 : 240) + d * 1.3; scene.fog.far = (L.thick ? 800 : 1700) + d * 3; }
      S.land.position.x = Math.round(F[0] / P) * P; if (S.ball) S.ball.position.x = F[0] - 330;
      if (S.sea.material.map && /^earth/.test(key)) { S.sea.material.map.offset.set(o.time * .004, o.time * .01); }
      if (S.trees) S.trees.visible = !o.simple;
      if (S.clouds) { S.clouds.visible = !o.simple; S.clouds.children.forEach(function (m) { var x = m.userData.x + o.time * (.15 + o.wind * .05) - F[0]; x = ((x % P) + P * 1.5) % P - P / 2; m.position.x = F[0] + x; }); }
      var k = o.k;
      air.visible = !!o.plane; if (o.plane) { air.position.set(o.plane.x * U, o.plane.h * U, 0); air.scale.setScalar(U * (o.plane.k || k)); air.rotation.set(o.plane.bank || 0, 0, .01); props.forEach(function (p, n) { p.rotation.x = (n ? -1 : 1) * o.time * (o.plane.spin ? 23 : 1.2); }); discs.forEach(function (q) { q.visible = !!o.plane.spin; }); }
      while (bodies.length < o.bodies.length) bodies.push(body());
      bodies.forEach(function (b, n) { var s = o.bodies[n], on = !!(s && s.show !== false); b.all.visible = b.shade.visible = on; if (!on) return; paint(b, s.tint || '');
        b.all.position.set(s.x * U, s.h * U + .04 * k, (s.z || 0) * U); b.all.scale.setScalar(U * k); tmp.v.set(s.dir[0], s.dir[1], 0); if (tmp.v.lengthSq() < 1e-9) tmp.v.set(0, 1, 0); tmp.v.normalize();
        var open = s.u > 0 && s.D > 0; b.hang.visible = open; b.pack.visible = !open; tmp.q.setFromUnitVectors(tmp.up, tmp.v); if (open) { b.hang.quaternion.copy(tmp.q); cloth(b, s.D, s.u, o.time); }
        tmp.q2.setFromEuler(new TH.Euler(s.roll * .35, s.roll * .2, -s.roll)); b.box.quaternion.copy(tmp.q2).slerp(tmp.q, Math.min(1, s.u * 4)); if (s.h <= 0) b.box.quaternion.set(0, 0, 0, 1);
        var sh = .9 + s.h * .02 + (open ? s.D * .5 * s.u : 0); b.shade.position.set(s.x * U, .045, (s.z || 0) * U); b.shade.scale.setScalar(Math.min(3, sh * U * k)); b.shade.material.opacity = Math.max(.08, .34 - s.h * .001); });
      target.visible = !!o.target; if (o.target) { target.position.set(o.target.x * U, 0, 0); var tr = o.target.r * U; disc.scale.setScalar(tr); flags.forEach(function (f, n) { var a = Math.PI / 4 + n * Math.PI / 2; f.position.set(Math.cos(a) * tr, 0, Math.sin(a) * tr); f.scale.setScalar(Math.max(1, k * .5)); var w = o.air ? Math.max(-1, Math.min(1, o.wind / 8)) : 0; f.userData.cloth.rotation.set(0, w < 0 ? Math.PI : 0, 0); f.userData.cloth.position.set(w < 0 ? -.21 : .21, .56, 0); f.userData.cloth.rotation.y += Math.sin(o.time * 6 + n) * .3 * Math.abs(w); }); }
      sock.position.set(o.sock * U, 0, -3.4); sock.scale.setScalar(Math.max(1, k * .55)); var lift = o.air ? Math.min(1, Math.abs(o.wind) / 8) : 0, side = o.wind < 0 ? Math.PI : 0; cone.rotation.set(0, side, 0); rings.forEach(function (r, n) { r.rotation.z = (n ? -.14 : -1) * (1 - lift) * (n ? 1 : 1.35) + Math.sin(o.time * 7 - n * .9) * .07 * (o.air ? .25 + lift : 0); });
      wind.visible = o.air && !o.simple; if (wind.visible) { var B = Math.max(3, d * 1.5), vx = o.wind * U, len = Math.max(.012 * d * .35, Math.min(d * .2, Math.abs(vx) * .11 + .004 * d)) * (vx < 0 ? -1 : 1); wind.material.opacity = Math.min(.65, .22 + Math.abs(o.wind) * .03) * (L.stars ? .5 : 1);
        for (i = 0; i < NP; i++) { var s = seeds[i], wrapv = function (v, B) { return ((v % B) + B * 1.5) % B - B / 2; }, x = F[0] + wrapv(s[0] * B + vx * o.wtime - F[0], B), y = F[1] + wrapv(s[1] * B - F[1], B), z = F[2] + (s[2] - .62) * B * .8; if (y < .1) y = -50; wp.set([x, y, z, x + len * s[3], y, z], i * 6); } wg.attributes.position.needsUpdate = true; }
    }
    return { update: update, chuteTop: function (D, u) { var R = D / 2, r = R * Math.max(u, .05); return Math.sqrt(D * D * 1.3225 - r * r) + .5 + Math.sqrt(Math.max(.42 * R * R, 1.72 * R * R - r * r)); } };
  }
  return { make: make };
})();
