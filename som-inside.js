/* States of Matter — "Inside the particles (3D)": 1 mol of water (18.02 g) heated from −20 °C to 130 °C.
   Book values (Inspire Chemistry M11 / Physics M11): c(ice) 2.03, c(water) 4.184, c(steam) 2.01 J/(g·°C), ΔH(fus) 6.01 kJ/mol, ΔH(vap) 40.7 kJ/mol.
   Runs on sim-kit.js. Colours: solid blue, liquid teal, gas orange (as on the Heating curve tab); "you" = gold. */
(function () {
  'use strict';
  var Mg = 18.02, c = { ice: 2.03, w: 4.184, s: 2.01 }, Hf = 6.01, Hv = 40.7;
  var Q1 = Mg * c.ice * 20 / 1000, Q2 = Hf, Q3 = Mg * c.w * 100 / 1000, Q4 = Hv, Q5 = Mg * c.s * 30 / 1000, QT = Q1 + Q2 + Q3 + Q4 + Q5;
  function at(q) { q = Math.max(0, Math.min(QT, q));
    if (q < Q1) return { k: 'ice', T: -20 + 20 * q / Q1, fm: 0, fb: 0 };
    if (q < Q1 + Q2) return { k: 'melt', T: 0, fm: (q - Q1) / Q2, fb: 0 };
    if (q < Q1 + Q2 + Q3) return { k: 'water', T: 100 * (q - Q1 - Q2) / Q3, fm: 1, fb: 0 };
    if (q < Q1 + Q2 + Q3 + Q4) return { k: 'boil', T: 100, fm: 1, fb: (q - Q1 - Q2 - Q3) / Q4 };
    return { k: 'steam', T: 100 + 30 * (q - Q1 - Q2 - Q3 - Q4) / Q5, fm: 1, fb: 1 }; }
  var NAME = { en: { ice: 'Solid (ice)', melt: 'Melting', water: 'Liquid', boil: 'Boiling', steam: 'Gas (steam)' },
    ar: { ice: 'صلب (جليد)', melt: 'انصهار', water: 'سائل', boil: 'غليان', steam: 'غاز (بخار)' } };
  var YOU = { en: { s: 'held in the crystal', l: 'sliding in the liquid', g: 'flying as steam' }, ar: { s: 'مثبَّت في البلّورة', l: 'ينزلق في السائل', g: 'يطير كبخار' } };
  var N = 125, BX = 4, BY = 12, R = .42, SP = 1.0;
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };

  function init(P) {
    var S = { p: [], t: 0, you: 0, ride: null };
    for (var i = 0; i < N; i++) { var x = i % 5, y = Math.floor(i / 25), z = Math.floor(i / 5) % 5;
      var home = [(x - 2) * SP, .55 + y * SP, (z - 2) * SP];
      S.p.push({ h: home, x: home.slice(), v: [0, 0, 0], ph: [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3], st: 's', mr: 0, br: 0 }); }
    // melting starts at the surface (top and outer layers first), boiling picks random liquid particles
    var order = S.p.map(function (p, i) { var h = p.h, d = Math.max(Math.abs(h[0]), Math.abs(h[2])) + (h[1] - .55) * .9; return [i, -d + Math.random() * .6]; }).sort(function (a, b) { return a[1] - b[1]; });
    order.forEach(function (o, r) { S.p[o[0]].mr = r / N; });
    var bo = S.p.map(function (p, i) { return [i, Math.random()]; }).sort(function (a, b) { return a[1] - b[1]; });
    bo.forEach(function (o, r) { S.p[o[0]].br = r / N; });
    // "you": an inner particle that melts about half way and boils about half way
    var best = 0, bd = 9; S.p.forEach(function (p, i) { var d = Math.abs(p.mr - .45) + (Math.abs(p.h[0]) + Math.abs(p.h[2]) > 3 ? 1 : 0); if (d < bd) { bd = d; best = i; } });
    S.you = best; var yb = S.p[best].br, j = S.p.findIndex(function (p) { return Math.abs(p.br - .42) < .5 / N; }); if (j >= 0) { S.p[j].br = yb; S.p[best].br = .42; }
    S.ph = at(P.q); return S; }

  function step(dt, P, S, snd) {
    if (P.pow > 0) { P.q = Math.min(QT, P.q + P.pow * dt); }
    var a = at(P.q); S.ph = a; S.t += dt; var TK = a.T + 273.15, sv = Math.sqrt(TK / 273.15);
    var bubbles = 0;
    S.p.forEach(function (p, i) { var want = a.fb > p.br ? 'g' : a.fm > p.mr ? 'l' : 's';
      if (want !== p.st) { if (want === 'g') { p.v = [(Math.random() - .5) * 4, 1 + Math.random() * 2.5, (Math.random() - .5) * 4]; bubbles++; }
        if (want === 's') { p.x = p.h.slice(); p.v = [0, 0, 0]; } p.st = want; } });
    if (bubbles && snd) snd.blip(700 + Math.random() * 300, .06, .03);
    var nG = 0, nS = 0; S.p.forEach(function (p) { if (p.st === 'g') nG++; if (p.st === 's') nS++; });
    var surf = .25 + (N - nG) / (8 * 8) * 1.08 * SP * SP * SP + (nS ? 0 : 0);
    // forces between condensed particles (soft spheres), liquid kept below its surface by gravity
    for (var i = 0; i < N; i++) { var p = S.p[i]; if (p.st !== 'l') continue;
      var v = p.v, s = .9 * sv; v[0] += (Math.random() - .5) * 18 * s * dt; v[1] += (Math.random() - .5) * 18 * s * dt - 6 * dt; v[2] += (Math.random() - .5) * 18 * s * dt;
      for (var j = 0; j < N; j++) { if (j === i) continue; var q = S.p[j]; if (q.st === 'g') continue; var dx = p.x[0] - q.x[0], dy = p.x[1] - q.x[1], dz = p.x[2] - q.x[2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < .81 && d2 > 1e-6) { var d = Math.sqrt(d2), k = (.9 - d) * 22 * dt / d; v[0] += dx * k; v[1] += dy * k; v[2] += dz * k; } }
      var sp = Math.hypot(v[0], v[1], v[2]), mx = 1.6 * s; if (sp > mx) { v[0] *= mx / sp; v[1] *= mx / sp; v[2] *= mx / sp; }
      p.x[0] += v[0] * dt; p.x[1] += v[1] * dt; p.x[2] += v[2] * dt;
      if (p.x[1] > surf) { p.x[1] = surf; v[1] = -Math.abs(v[1]) * .5; } }
    for (i = 0; i < N; i++) { p = S.p[i]; if (p.st !== 'g') continue; v = p.v; var gs = 4.2 * sv;
      var spd = Math.hypot(v[0], v[1], v[2]) || 1; v[0] *= gs / spd; v[1] *= gs / spd; v[2] *= gs / spd;
      p.x[0] += v[0] * dt; p.x[1] += v[1] * dt; p.x[2] += v[2] * dt;
      if (p.x[1] < surf + .3) { p.x[1] = surf + .3; v[1] = Math.abs(v[1]); } }
    // walls
    S.p.forEach(function (p) { if (p.st === 's') { var A = .07 * sv * (a.k === 'melt' ? 1.4 : 1), w = 7 * sv; for (var k = 0; k < 3; k++) p.x[k] = p.h[k] + A * Math.sin(w * S.t + p.ph[k]) * (1 + .3 * Math.sin(1.7 * S.t + p.ph[(k + 1) % 3])); return; }
      for (var k = 0; k < 3; k++) { var lo = k === 1 ? R : -BX + R, hi = k === 1 ? BY - R : BX - R; if (p.x[k] < lo) { p.x[k] = lo; p.v[k] = Math.abs(p.v[k]); } if (p.x[k] > hi) { p.x[k] = hi; p.v[k] = -Math.abs(p.v[k]); } } });
    // smooth ride camera
    var y = S.p[S.you].x; if (!S.ride) S.ride = y.slice(); var kf = 1 - Math.exp(-dt * 4); for (var k = 0; k < 3; k++) S.ride[k] += (y[k] - S.ride[k]) * kf;
    if (P.q >= QT) P.pow = 0; }

  function readout(S, P, L) { var a = S.ph || at(P.q), TK = a.T + 273.15, v = Math.sqrt(3 * 8.314 * TK / (Mg / 1000)), me = S.p[S.you].st, ar = L === 'ar';
    return [[ar ? 'درجة الحرارة' : 'Temperature', f1(a.T) + ' °C'], [ar ? 'الحالة' : 'State', NAME[L][a.k]],
      [ar ? 'الطاقة المضافة' : 'Energy added', f1(P.q) + ' kJ'], [ar ? 'نسبة الانصهار' : 'Melted', Math.round(a.fm * 100) + ' %'],
      [ar ? 'نسبة التبخر' : 'Boiled away', Math.round(a.fb * 100) + ' %'], [ar ? 'متوسط سرعة الجسيمات' : 'Average particle speed', Math.round(v) + ' m/s'],
      [ar ? 'أنت (الجسيم الذهبي)' : 'You (gold particle)', YOU[L][me]], [ar ? 'الكمية' : 'Amount', ar ? '1 mol = 18.02 g ماء' : '1 mol = 18.02 g water']]; }

  /* ---------- 2D view (also the fallback) ---------- */
  function draw2d(x, V, C, S, P, hi) { var w = V.w, h = V.h, a = S.ph || at(P.q);
    var sc = Math.min((w - 140) / (2 * BX + 1), (h - 70) / (BY + 1)), ox = w / 2 - 30, oy = h - 46;
    var X = function (v) { return ox + v * sc; }, Y = function (v) { return oy - v * sc; };
    x.lineWidth = hi === 'box' ? 4 : 2; x.strokeStyle = hi === 'box' ? C.accent : C.line; x.strokeRect(X(-BX), Y(BY), 2 * BX * sc, BY * sc);
    x.fillStyle = 'rgba(217,83,79,' + (.25 + .5 * Math.min(1, P.pow / 2)) + ')'; x.fillRect(X(-BX) - 6, oy + 6, 2 * BX * sc + 12, 14);
    if (hi === 'heater') { x.strokeStyle = C.accent; x.lineWidth = 3; x.strokeRect(X(-BX) - 8, oy + 4, 2 * BX * sc + 16, 18); }
    var col = { s: C.solid || '#3D7BE0', l: C.liq || '#0A8A7A', g: C.gas || '#C2571A' };
    S.p.slice().sort(function (p, q) { return p.x[2] - q.x[2]; }).forEach(function (p) { var i = S.p.indexOf(p), me = i === S.you, r = R * sc * .82 * (1 + p.x[2] * .025);
      x.beginPath(); x.arc(X(p.x[0]), Y(p.x[1]), r, 0, 6.3); x.fillStyle = me ? (C.brass || '#B8913A') : col[p.st]; x.globalAlpha = me ? 1 : (hi === 'you' ? .35 : .55 + .1 * (p.x[2] + BX) / BX); x.fill(); x.globalAlpha = 1;
      if (me) { x.lineWidth = 3; x.strokeStyle = C.ink; x.stroke(); } });
    var tx = X(BX) + 46, t0 = Y(1), t1 = Y(BY - 1), fr = (a.T + 20) / 150;
    x.lineWidth = hi === 'thermo' ? 4 : 2; x.strokeStyle = hi === 'thermo' ? C.accent : C.line; x.strokeRect(tx - 7, t1, 14, t0 - t1);
    x.fillStyle = C.hot || '#D9534F'; x.fillRect(tx - 4, t0 - (t0 - t1) * fr, 8, (t0 - t1) * fr); x.beginPath(); x.arc(tx, t0 + 10, 11, 0, 6.3); x.fill();
    x.fillStyle = C.ink; x.font = '700 14px "IBM Plex Mono",monospace'; x.textAlign = 'left'; x.fillText(f1(a.T) + ' °C', tx + 14, t0 - (t0 - t1) * fr + 5);
    [0, 100].forEach(function (T) { var yy = t0 - (t0 - t1) * (T + 20) / 150; x.fillStyle = C.muted; x.font = '500 11px "IBM Plex Mono",monospace'; x.fillText(T + '', tx - 36, yy + 4); x.fillRect(tx - 12, yy, 5, 1.5); }); }

  /* ---------- 3D view ---------- */
  var G = {};
  function build(TH, scene, S, C) {
    scene.add(new TH.AmbientLight(0xffffff, .55)); var dl = new TH.DirectionalLight(0xffffff, .75); dl.position.set(6, 14, 9); scene.add(dl);
    var sg = new TH.SphereGeometry(R, 18, 14);
    G.mat = new TH.MeshStandardMaterial({ roughness: .45, metalness: .05 });
    G.inst = new TH.InstancedMesh(sg, G.mat, N); G.inst.instanceMatrix.setUsage(TH.DynamicDrawUsage); scene.add(G.inst);
    G.col = new TH.Color(); G.m4 = new TH.Matrix4(); G.v3 = new TH.Vector3(); G.q = new TH.Quaternion(); G.s3 = new TH.Vector3();
    for (var i = 0; i < N; i++) G.inst.setColorAt(i, G.col.set('#3D7BE0'));
    G.you = new TH.Mesh(new TH.SphereGeometry(R * 1.12, 24, 18), new TH.MeshStandardMaterial({ color: 0xE0B040, emissive: 0x5a4210, roughness: .3 })); scene.add(G.you);
    G.ring = new TH.Mesh(new TH.TorusGeometry(R * 1.6, .05, 8, 32), new TH.MeshBasicMaterial({ color: 0xE0B040 })); scene.add(G.ring);
    var bg = new TH.BoxGeometry(2 * BX, BY, 2 * BX); G.box = new TH.LineSegments(new TH.EdgesGeometry(bg), new TH.LineBasicMaterial({ color: 0x8aa0a8 })); G.box.position.set(0, BY / 2, 0); scene.add(G.box);
    G.glass = new TH.Mesh(bg, new TH.MeshBasicMaterial({ color: 0x88bbcc, transparent: true, opacity: .06, depthWrite: false, side: TH.BackSide })); G.glass.position.copy(G.box.position); scene.add(G.glass);
    G.heat = new TH.Mesh(new TH.BoxGeometry(2 * BX + 1, .5, 2 * BX + 1), new TH.MeshStandardMaterial({ color: 0x553333, emissive: 0x000000 })); G.heat.position.set(0, -.3, 0); scene.add(G.heat);
    G.tube = new TH.Mesh(new TH.CylinderGeometry(.28, .28, BY - 2, 16, 1, true), new TH.MeshBasicMaterial({ color: 0x8aa0a8, transparent: true, opacity: .35, side: TH.DoubleSide })); G.tube.position.set(BX + 1.4, BY / 2, 0); scene.add(G.tube);
    G.bulb = new TH.Mesh(new TH.SphereGeometry(.45, 16, 12), new TH.MeshStandardMaterial({ color: 0xd9534f })); G.bulb.position.set(BX + 1.4, 1, 0); scene.add(G.bulb);
    G.merc = new TH.Mesh(new TH.CylinderGeometry(.16, .16, 1, 12), new TH.MeshStandardMaterial({ color: 0xd9534f })); scene.add(G.merc);
    G.nb = []; var yh = S.p[S.you].h; S.p.forEach(function (q, j) { var d = Math.abs(q.h[0] - yh[0]) + Math.abs(q.h[1] - yh[1]) + Math.abs(q.h[2] - yh[2]); if (j !== S.you && Math.abs(d - SP) < .01) G.nb.push(j); });
    G.bondPos = new Float32Array(G.nb.length * 6); var bgm = new TH.BufferGeometry(); bgm.setAttribute('position', new TH.BufferAttribute(G.bondPos, 3));
    G.bonds = new TH.LineSegments(bgm, new TH.LineDashedMaterial({ color: 0xE0B040, dashSize: .12, gapSize: .08 })); scene.add(G.bonds);
    G.floor = new TH.Mesh(new TH.CircleGeometry(16, 48), new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .05 })); G.floor.rotation.x = -Math.PI / 2; G.floor.position.y = -.56; scene.add(G.floor);
    /* Sculta hot plate and thermometer, in the same places. The coil uses the heater material, so it still glows with the
       heater power; the red bulb and liquid column stay the lab's own. The simple shapes stay if the model cannot load. */
    G.heatModel = null; G.glass3 = null;
    if (window.ModelKit) { var here = G.inst;
      ModelKit.mount(TH, 'som-heater', function () { return G.inst === here && !!here.parent; }, function (parts) {
        var hg = new TH.Group(); hg.position.y = -.3;
        ['housing', 'plate', 'coil', 'knob', 'lamp', 'feet'].forEach(function (n) { var p = parts[n]; if (!p) return; p.position.y += .3; hg.add(p); });
        if (parts.coil) parts.coil.traverse(function (m) { if (m.isMesh) m.material = G.heat.material; });
        scene.add(hg); G.heatModel = hg; G.heat.visible = false;
        ['board', 'ticks', 'glass', 'clip', 'stand'].forEach(function (n) { if (parts[n]) scene.add(parts[n]); });
        if (parts.glass) parts.glass.traverse(function (m) { if (m.isMesh) { G.glass3 = m.material; m.renderOrder = 2; } });
        G.tube.visible = false; }); }
  }
  function update(TH, S, P, C, hi, cm) { if (!G.inst) return; var a = S.ph || at(P.q), col = { s: C.solid || '#3D7BE0', l: C.liq || '#0A8A7A', g: C.gas || '#C2571A' };
    var rs = cm === 'ride' ? .5 : 1;
    for (var i = 0; i < N; i++) { var p = S.p[i], sc = (i === S.you) ? 0 : (hi === 'you' ? .8 : 1) * rs;
      G.v3.set(p.x[0], p.x[1], p.x[2]); G.s3.set(sc, sc, sc); G.m4.compose(G.v3, G.q, G.s3); G.inst.setMatrixAt(i, G.m4);
      G.col.set(col[p.st]); if (hi === 'you') G.col.lerp(new TH.Color(C.dark ? '#222' : '#ddd'), .45); G.inst.setColorAt(i, G.col); }
    G.inst.instanceMatrix.needsUpdate = true; if (G.inst.instanceColor) G.inst.instanceColor.needsUpdate = true;
    var y = S.p[S.you].x; G.you.position.set(y[0], y[1], y[2]); G.you.visible = cm !== 'ride'; G.ring.position.copy(G.you.position); G.ring.visible = cm !== 'ride';
    var me = S.p[S.you], k = 0; G.nb.forEach(function (j) { var q = S.p[j], show = me.st === 's' && q.st === 's'; for (var c3 = 0; c3 < 3; c3++) { G.bondPos[k + c3] = y[c3]; G.bondPos[k + 3 + c3] = show ? q.x[c3] : y[c3]; } k += 6; });
    G.bonds.geometry.attributes.position.needsUpdate = true; G.bonds.computeLineDistances(); G.bonds.visible = me.st === 's';
    G.ring.rotation.x = S.t * .8; G.ring.rotation.y = S.t * .5;
    var pw = Math.min(1, P.pow / 2); G.heat.material.emissive.setRGB(.6 * pw, .12 * pw, .05 * pw);
    var fr = (a.T + 20) / 150, hh = .3 + (BY - 2.6) * fr; G.merc.scale.y = hh; G.merc.position.set(BX + 1.4, 1.2 + hh / 2, 0);
    var accent = new TH.Color(C.accent || '#0A6A88');
    G.box.material.color.set(hi === 'box' ? accent : new TH.Color(C.dark ? '#5d7078' : '#9fb2b8')); G.tube.material.color.set(hi === 'thermo' ? accent : new TH.Color('#8aa0a8'));
    G.heat.scale.y = hi === 'heater' ? 1.6 : 1; if (G.heatModel) G.heatModel.scale.y = G.heat.scale.y; if (G.glass3) G.glass3.color.set(hi === 'thermo' ? accent : new TH.Color('#a9c3cc')); G.floor.material.color.set(C.dark ? '#ffffff' : '#000000'); }
  var THREE3 = { build: build, update: update, fov: function (m) { return m === 'ride' ? 72 : 50; }, observer: { pos: [12, 11, 16], look: [0, 4.5, 0] },
    zoom: function (S) { var y = S.p[S.you].x; return { pos: [y[0] + 1.6, y[1] + 1.4, y[2] + 3.2], look: y.slice() }; },
    ride: function (S) { var r = S.ride || S.p[S.you].x, near = Math.abs(r[0]) + Math.abs(r[2]) < .3;
      return { pos: [r[0], r[1] + .05, r[2]], look: near ? [r[0] + 1, r[1], r[2]] : [0, r[1] * .85 + .3, 0] }; } };

  var MOD = { init: init, step: step, readout: readout, draw2d: draw2d, three: THREE3,
    sync: function (S, P, set) { set('q', Math.round(P.q * 10) / 10); set('pow', P.pow); },
    badge: function (S, P, L) { return L === 'ar' ? 'ماء: 1 mol' : 'Water · 1 mol'; } };

  var SPEC = { id: 'som3d', lang: 'en', cam: 'ride',
    title: { en: 'Inside the particles', ar: 'داخل الجسيمات' },
    alt: { en: 'A glass box of water particles on a heater, with a thermometer. You ride one gold particle as ice melts and the water boils.', ar: 'صندوق زجاجي فيه جسيمات ماء فوق سخّان مع ميزان حرارة.' },
    params: [
      { id: 'q', hero: true, label: { en: 'Energy added', ar: 'الطاقة المضافة' }, min: 0, max: Math.round(QT * 10) / 10, step: .1, value: 0, fmt: function (v) { return f1(v) + ' kJ'; } },
      { id: 'pow', label: { en: 'Heater power', ar: 'قدرة السخّان' }, min: 0, max: 2, step: .25, value: 0, fmt: function (v, L) { return v ? v + ' kJ/s' : (L === 'ar' ? 'مطفأ' : 'off'); } }],
    elements: [
      { id: 'you', label: { en: 'You', ar: 'أنت' }, note: { en: 'The gold particle: one water molecule. Ride along to see the world from inside.', ar: 'الجسيم الذهبي: جزيء ماء واحد. اختر «رافِق الجسيم» لترى من الداخل.' } },
      { id: 'box', label: { en: 'Container', ar: 'الوعاء' }, note: { en: 'A closed glass box. The steam stays inside, so we can count every particle.', ar: 'صندوق زجاجي مغلق، يبقى البخار داخله.' } },
      { id: 'heater', label: { en: 'Heater', ar: 'السخّان' }, note: { en: 'Adds energy at a steady rate: kJ every second.', ar: 'يضيف الطاقة بمعدّل ثابت (كيلوجول كل ثانية).' } },
      { id: 'thermo', label: { en: 'Thermometer', ar: 'ميزان الحرارة' }, note: { en: 'Stops at 0 °C while melting and at 100 °C while boiling.', ar: 'يثبت عند 0 °C أثناء الانصهار وعند 100 °C أثناء الغليان.' } }],
    beats: [
      { label: { en: 'You are a water particle in ice', ar: 'أنت جسيم ماء داخل الجليد' }, cam: 'ride', reset: true, set: { q: 0, pow: 0 }, play: true, focus: 'you',
        caption: { en: 'It is −20 °C. Hydrogen bonds (gold dashes) hold you in a crystal with your neighbours. You cannot move away: you only vibrate in your place.', ar: 'درجة الحرارة −20 °C. تربطك الروابط الهيدروجينية (الخطوط الذهبية) بجيرانك في بلّورة. لا تستطيع الابتعاد، فقط تهتز في مكانك.' } },
      { label: { en: 'The heater adds energy', ar: 'السخّان يضيف طاقة' }, cam: 'ride', set: { q: .3, pow: .25 }, play: true,
        caption: { en: 'You and your neighbours vibrate faster, so the temperature rises. Temperature measures the average kinetic energy of the particles.', ar: 'تهتز أنت وجيرانك أسرع، فترتفع درجة الحرارة. درجة الحرارة مقياس لمتوسط الطاقة الحركية للجسيمات.' } },
      { label: { en: 'Melting: 0 °C, and it stays 0 °C', ar: 'الانصهار: 0 °C وتبقى 0 °C' }, cam: 'observer', set: { q: Math.round((Q1 + Q2 * .55) * 10) / 10, pow: 0 }, play: true, focus: 'thermo',
        caption: { en: 'Now the energy breaks the crystal instead of making the particles faster. Half the ice has melted but the thermometer still reads 0 °C. Melting one mole needs 6.01 kJ.', ar: 'الآن تكسر الطاقة البلّورة بدل أن تزيد سرعة الجسيمات. انصهر نصف الجليد وميزان الحرارة ما زال 0 °C. انصهار مول واحد يحتاج 6.01 kJ.' } },
      { label: { en: 'Liquid: you slide past your neighbours', ar: 'السائل: تنزلق بين جيرانك' }, cam: 'ride', set: { q: Math.round((Q1 + Q2 + Q3 * .5) * 10) / 10, pow: 0 }, play: true,
        caption: { en: 'All the ice has melted and the water is at 50 °C. You are still close to the others and attracted to them, but now you slide past them.', ar: 'انصهر كل الجليد والماء عند 50 °C. ما زلت قريبًا من الآخرين ومنجذبًا إليهم، لكنك الآن تنزلق بينهم.' } },
      { label: { en: 'Boiling at 100 °C: you escape as steam', ar: 'الغليان عند 100 °C: تهرب كبخار' }, cam: 'observer', set: { q: Math.round((Q1 + Q2 + Q3 + Q4 * .6) * 10) / 10, pow: 0 }, play: true, focus: 'you',
        caption: { en: 'At 100 °C the energy pulls particles completely apart and you fly free as steam. Boiling one mole needs 40.7 kJ, almost 7 times the energy of melting.', ar: 'عند 100 °C تفصل الطاقة الجسيمات تمامًا فتطير حرًّا كبخار. غليان مول واحد يحتاج 40.7 kJ، أي نحو 7 أضعاف طاقة الانصهار.' } }],
    module: MOD };
  window.SOM3D = { SPEC: SPEC, at: at, QT: QT };
})();
