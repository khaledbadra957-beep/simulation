/* The two student helpers, Sami and Noura: small 3D figures drawn with three.js (r128). Used by helper.js.
   HelperStudent.create(canvas, who) → { set(who), pose(name, angle), talk(0..1), look(x, y), chute(on), draw(seconds), moving() , ok }
   Poses: rest, wave, point (angle: 0 = straight down, +90° = to the right of the screen), press, hang. */
(function () {
  'use strict';
  var SKIN = { sami: 0xD9A07A, noura: 0xE3B08C }, BACK = 'sami';
  function create(canvas, who) {
    var R;
    try { R = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { return null; }
    R.outputEncoding = THREE.sRGBEncoding; R.setClearColor(0, 0);
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 0.6, 0.1, 40);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc9c2bb, 0.92));
    var sun = new THREE.DirectionalLight(0xfff6ea, 0.62); sun.position.set(-2.2, 4, 4.5); scene.add(sun);
    var rim = new THREE.DirectionalLight(0xbfe6f2, 0.35); rim.position.set(3, 2, -3); scene.add(rim);
    function mat(c, r) { return new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r == null ? 0.78 : r, metalness: 0, side: THREE.DoubleSide }); }
    function add(p, g, m, x, y, z) { var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); p.add(o); return o; }
    function ball(p, r, m, x, y, z, sx, sy, sz) { var o = add(p, new THREE.SphereGeometry(r, 48, 36), m, x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
    function limb(p, r1, r2, len, m) { var o = add(p, new THREE.CylinderGeometry(r1, r2, len, 24), m, 0, -len / 2, 0); ball(p, r1, m, 0, 0, 0); ball(p, r2, m, 0, -len, 0); return o; }
    var pt = function (a) { return a.map(function (q) { return new THREE.Vector2(q[0], q[1]); }); };

    var skin = mat(SKIN[who], 0.7), coat = mat(0xF7FAFB), seam = mat(0xD3DDE1), shirt = mat(0x0F7FA0), dark = mat(0x33434C), shoe = mat(0xF1F4F5), sole = mat(0xC9553A),
      hairM = mat(0x2B2220, 0.62), scarf = mat(0x2F8FA6, 0.9), eyeM = mat(0x22191a, 0.25), white = new THREE.MeshBasicMaterial({ color: 0xffffff }), lip = mat(0x7E2F2C, 0.9), blush = mat(0xE58E72), glass = mat(0xBFE7F1, 0.15), strap = mat(0x263840);
    glass.transparent = true; glass.opacity = 0.62; blush.transparent = true; blush.opacity = 0.4;

    var root = new THREE.Group(); scene.add(root);
    var body = new THREE.Group(); root.add(body);
    // legs
    var legs = [-1, 1].map(function (s) { var g = new THREE.Group(); g.position.set(s * 0.125, 0.5, 0); body.add(g); limb(g, 0.105, 0.085, 0.36, dark); ball(g, 0.115, shoe, 0, -0.43, 0.05, 0.95, 0.62, 1.45); ball(g, 0.117, sole, 0, -0.462, 0.05, 0.97, 0.32, 1.46); return g; });
    // shirt, then the open lab coat over it
    add(body, new THREE.LatheGeometry(pt([[0.0, 0.46], [0.2, 0.46], [0.225, 0.62], [0.215, 0.85], [0.17, 0.99], [0.08, 1.04], [0, 1.04]]), 40), shirt);
    var open = 0.62, cg = new THREE.LatheGeometry(pt([[0.292, 0.36], [0.282, 0.5], [0.262, 0.7], [0.245, 0.86], [0.195, 0.99], [0.105, 1.05]]), 48, open / 2, Math.PI * 2 - open); add(body, cg, coat);
    [-1, 1].forEach(function (s) { var e = [[0.292, 0.36], [0.282, 0.5], [0.262, 0.7], [0.245, 0.86], [0.195, 0.99], [0.105, 1.05]].map(function (q) { return new THREE.Vector3(s * Math.sin(open / 2) * q[0], q[1], Math.cos(open / 2) * q[0] + 0.004); });
      add(body, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e), 30, 0.012, 8), seam); });
    var hem = add(body, new THREE.TorusGeometry(0.292, 0.011, 8, 60, Math.PI * 2 - open), seam, 0, 0.36, 0); hem.rotation.x = -Math.PI / 2; hem.rotation.z = -Math.PI / 2 + open / 2;
    var pocket = add(body, new THREE.BoxGeometry(0.11, 0.1, 0.02), seam, 0.155, 0.79, 0.205); pocket.rotation.y = 0.62; pocket.rotation.x = -0.05;
    var pen = add(body, new THREE.CylinderGeometry(0.011, 0.011, 0.12, 10), sole, 0.15, 0.845, 0.212);
    limb(add(body, new THREE.BufferGeometry(), skin, 0, 1.12, 0), 0.08, 0.085, 0.12, skin);
    // arms: shoulder → elbow → hand
    var arms = [-1, 1].map(function (s) {
      var a = new THREE.Group(); a.position.set(s * 0.225, 0.955, 0); body.add(a); limb(a, 0.078, 0.07, 0.22, coat);
      var f = new THREE.Group(); f.position.y = -0.22; a.add(f); limb(f, 0.07, 0.066, 0.17, coat); var c = add(f, new THREE.TorusGeometry(0.064, 0.012, 8, 28), seam, 0, -0.19, 0); c.rotation.x = Math.PI / 2;
      ball(f, 0.066, skin, 0, -0.255, 0, 0.92, 1.05, 0.8); var th = ball(f, 0.026, skin, -s * 0.052, -0.235, 0.02, 1, 1.6, 1); th.rotation.z = -s * 0.6;
      var finger = new THREE.Group(); finger.position.set(0, -0.3, 0); f.add(finger); limb(finger, 0.021, 0.018, 0.075, skin);
      return { s: s, up: a, fore: f, finger: finger, z: s * 0.12, x: 0, e: 0, tz: s * 0.12, tx: 0, te: 0 };
    });
    // head
    var head = new THREE.Group(); head.position.y = 1.17; body.add(head);
    ball(head, 0.36, skin, 0, 0.3, 0, 1, 0.98, 0.94);
    ball(head, 0.032, skin, 0, 0.235, 0.345, 1, 0.9, 0.9);
    var eyes = [-1, 1].map(function (s) { var g = new THREE.Group(); g.position.set(s * 0.125, 0.29, 0.305); g.rotation.y = s * 0.36; head.add(g); ball(g, 0.047, eyeM, 0, 0, 0, 0.86, 1.18, 0.5); ball(g, 0.014, white, -0.013, 0.02, 0.022); return g; });
    var brows = [-1, 1].map(function (s) { var g = new THREE.Group(); g.position.set(s * 0.128, 0.395, 0.3); g.rotation.y = s * 0.4; head.add(g); var b = add(g, new THREE.CylinderGeometry(0.0115, 0.0085, 0.1, 10), hairM); b.rotation.z = Math.PI / 2 - s * 0.13; return g; });
    [-1, 1].forEach(function (s) { var c = ball(head, 0.05, blush, s * 0.205, 0.185, 0.262, 1, 0.66, 0.3); c.rotation.y = s * 0.7; });
    var smile = add(head, new THREE.TorusGeometry(0.062, 0.0105, 10, 28, Math.PI * 0.72), lip, 0, 0.183, 0.318); smile.rotation.z = Math.PI * 1.14; smile.rotation.x = 0.18;
    var mouth = ball(head, 0.05, lip, 0, 0.135, 0.312, 1, 1, 0.42), teeth = ball(head, 0.034, white, 0, 0.158, 0.33, 1, 0.3, 0.2);
    // Sami: short hair and ears.  Noura: a headscarf.
    var sami = new THREE.Group(), noura = new THREE.Group(); head.add(sami); head.add(noura);
    ball(sami, 0.375, hairM, 0, 0.385, -0.062, 1.02, 0.93, 0.98);
    [[-0.2, 0.55, 0.2, 0.13], [-0.09, 0.6, 0.25, 0.13], [0.04, 0.615, 0.245, 0.135], [0.17, 0.575, 0.2, 0.13], [0.0, 0.7, 0.05, 0.17]].forEach(function (q) { ball(sami, q[3], hairM, q[0], q[1], q[2], 1.05, 0.72, 0.95); });
    [-1, 1].forEach(function (s) { ball(sami, 0.066, skin, s * 0.352, 0.27, -0.01, 0.5, 1, 0.8); });
    ball(noura, 0.41, scarf, 0, 0.315, -0.085, 1, 1.03, 0.98);
    add(noura, new THREE.LatheGeometry(pt([[0.27, 0.05], [0.25, 0.0], [0.24, -0.045], [0.255, -0.1], [0.285, -0.17], [0.27, -0.2]]), 44), scarf, 0, 0, -0.035);
    var fold = add(noura, new THREE.TorusGeometry(0.3, 0.03, 14, 64), scarf, 0, 0.268, 0.226); fold.scale.set(1, 0.865, 1); fold.rotation.x = 0.16;
    var tail = ball(noura, 0.12, scarf, 0.15, -0.16, 0.2, 0.75, 1.35, 0.42); tail.rotation.z = 0.35;
    // safety goggles, pushed up
    var gog = new THREE.Group(); gog.position.set(0, 0.5, 0.0); gog.rotation.x = -0.5; head.add(gog);
    [-1, 1].forEach(function (s) { var g = new THREE.Group(); g.position.set(s * 0.112, 0.02, 0.355); g.rotation.y = s * 0.28; gog.add(g); add(g, new THREE.TorusGeometry(0.083, 0.02, 12, 36), strap); ball(g, 0.08, glass, 0, 0, 0, 1, 1, 0.32); });
    var band = add(gog, new THREE.TorusGeometry(0.36, 0.017, 10, 60), strap, 0, 0.02, -0.03); band.rotation.x = Math.PI / 2;
    // parachute
    var chute = new THREE.Group(); chute.position.set(0, 2.62, -0.02); root.add(chute);
    for (var i = 0; i < 8; i++) add(chute, new THREE.SphereGeometry(0.78, 10, 14, i * Math.PI / 4 + 0.39, Math.PI / 4, 0, 1.25), i % 2 ? mat(0xF4F8F9) : mat(0x2F8FA6)).scale.y = 0.72;
    var lines = []; for (i = 0; i < 8; i++) { var q = i * Math.PI / 4 + 0.39; lines.push(new THREE.Vector3(Math.cos(q) * 0.74, 0.18, Math.sin(q) * 0.74), new THREE.Vector3((Math.cos(q) > 0 ? 1 : -1) * 0.27, -0.98, 0.02)); }
    chute.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), new THREE.LineBasicMaterial({ color: 0x6E8088 })));
    chute.visible = false;

    var st = { pose: 'rest', ang: 0, talk: 0, m: 0, lx: 0, ly: 0, hx: 0, hy: 0, ch: 0, cht: 0, blink: 2.2, since: 0, W: 0, H: 0 };
    function dress(w) { BACK = w; sami.visible = w === 'sami'; noura.visible = w === 'noura'; skin.color.setHex(SKIN[w]).convertSRGBToLinear(); gog.position.y = w === 'sami' ? 0.52 : 0.5; band.scale.setScalar(w === 'sami' ? 1.03 : 1); }
    dress(who);
    function size() { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === st.W && h === st.H)) return; st.W = w; st.H = h; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    // the drawing holds 3.5 units of height: 1.95 for the student, the rest for the parachute
    var H = 3.5; cam.position.set(0, H / 2 - 0.02, H / 2 / Math.tan(cam.fov * Math.PI / 360)); cam.lookAt(0, H / 2 - 0.02, 0);
    function aims(t) {
      var p = st.pose, a = arms, s = st.ang >= 0 ? 1 : 0;   // the arm on the side of the target
      a.forEach(function (q) { q.tz = q.s * 0.13; q.tx = 0; q.te = 0; q.tf = 0; });
      if (p === 'wave') { a[1].tz = 2.35; a[1].te = 0.45 + Math.sin(t * 9) * 0.42; }
      else if (p === 'point' || p === 'press') { a[s].tz = st.ang; a[s].tx = p === 'press' ? -0.75 - 0.3 * Math.abs(Math.sin(t * 6)) : -0.32; a[s].tf = 1; }
      else if (p === 'hang') { a.forEach(function (q) { q.tz = q.s * 2.72; q.te = q.s * -0.15; }); }
      if (st.talk > 0.02 && p !== 'hang') { var o = a[p === 'rest' ? 1 : 1 - s]; if (p !== 'wave' || o === a[0]) { o.tx -= 0.35 + Math.sin(t * 3.1) * 0.2; o.te = -o.s * (0.35 + Math.sin(t * 2.3) * 0.25); } }
    }
    function draw(t, dt) {
      size(); if (!st.W) return; dt = Math.min(0.05, dt || 0.016); st.since += dt; var k = 1 - Math.exp(-dt * 11);
      aims(t); arms.forEach(function (q) { q.z += (q.tz - q.z) * k; q.x += (q.tx - q.x) * k; q.e += (q.te - q.e) * k; q.f = (q.f || 0) + (q.tf - (q.f || 0)) * k; q.up.rotation.set(q.x, 0, q.z); q.fore.rotation.z = q.e; q.finger.scale.setScalar(Math.max(0.001, q.f)); });
      st.m += (st.talk - st.m) * (1 - Math.exp(-dt * 26)); st.hx += (st.lx - st.hx) * k; st.hy += (st.ly - st.hy) * k; st.ch += (st.cht - st.ch) * (1 - Math.exp(-dt * 8));
      head.rotation.set(st.hy * 0.34 + Math.sin(t * 5.2) * 0.03 * st.m, st.hx * 0.62, st.pose === 'wave' ? 0.09 : Math.sin(t * 2.4) * 0.05 * st.m);
      body.rotation.y = st.hx * 0.16; body.scale.y = 1 + Math.sin(t * 2.1) * 0.006;
      var op = st.m > 0.06; mouth.visible = op; teeth.visible = st.m > 0.3; smile.visible = !op; mouth.scale.set(1 - st.m * 0.18, 0.25 + st.m * 0.85, 0.42);
      st.blink -= dt; var b = st.blink < 0 ? Math.max(0.08, Math.abs(st.blink + 0.075) / 0.075) : 1; if (st.blink < -0.15) st.blink = 2.4 + (t * 7.3 % 1) * 2.6; eyes.forEach(function (e) { e.scale.y = Math.min(1, b); });
      brows.forEach(function (e) { e.position.y = 0.395 + st.m * 0.012 + (st.pose === 'wave' ? 0.014 : 0); });
      chute.visible = st.ch > 0.02; chute.scale.set(st.ch, 0.4 + st.ch * 0.6, st.ch); root.rotation.z = st.ch * Math.sin(t * 1.7) * 0.07; root.position.y = st.ch * 0.12;
      legs.forEach(function (l, i) { l.rotation.x = st.ch * (0.22 + Math.sin(t * 2.6 + i * 2) * 0.16); l.rotation.z = (i ? 1 : -1) * st.ch * 0.1; });
      R.render(scene, cam);
    }
    return {
      set: function (w) { dress(w); st.since = 0; }, pose: function (n, a) { st.pose = n; if (a != null) st.ang = a; st.since = 0; }, talk: function (v) { st.talk = v; st.since = 0; },
      look: function (x, y) { x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y)); if (Math.abs(x - st.lx) + Math.abs(y - st.ly) > 0.01) st.since = 0; st.lx = x; st.ly = y; },
      chute: function (on) { st.cht = on ? 1 : 0; st.since = 0; }, draw: draw, free: function () { R.dispose(); R.forceContextLoss(); }, resize: function () { st.W = 0; st.since = 0; },
      moving: function () { return st.since < 1.2 || st.pose === 'wave' || st.pose === 'press' || st.pose === 'hang' || st.talk > 0; }   // else only the blink needs a drawing
      , blinkIn: function () { return st.blink; }, skip: function (s) { st.blink -= s; }
    };
  }
  window.HelperStudent = { create: create };
})();
