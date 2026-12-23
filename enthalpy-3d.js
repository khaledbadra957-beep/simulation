/* enthalpy-3d.js — the 3D coffee-cup calorimeter of the Enthalpy Lab (three.js r128 from vendor/, look3d.js).
   It only draws. All temperatures and masses come from the page (calIn / calTemps), so 2D and 3D always agree.
   Loaded by enthalpy-lab.html when the Calorimeter screen first needs it.

   var v = Cal3D(host, { dark(): bool, still: bool, color: {metal name: '#hex'}, onLost() })   null when 3D cannot start
   v.draw(S)       S = { name, mm, mw, Tm, Tw, tm, tw, Q, t, tau, inCup }   masses g, temperatures °C, Q = total heat J, t = s since the drop
   v.box(id)       the part on the screen, [x0, y0, x1, y1] in CSS px inside host
   v.home()        first camera position          v.tick(now)  one frame, only drawn when something changed

   Lengths are in cm and to scale: a sample of mass m and density d has the volume m / d, and the water rises by that volume. */
(function () {
  'use strict';
  /* g/cm³ at room temperature (standard reference values, only used for the size of the sample) */
  var DENS = { Aluminum: 2.70, Iron: 7.87, Copper: 8.96, Silver: 10.5, Gold: 19.3 }, DENS_X = 8;   // the unknown gets a neutral size: no hint
  var FLOOR = .5, TOP = 9.7, RB = 2.9, SL = .105, CUT = 2.3, JDOT = 50, MAXD = 520, HIT = .35;
  var PARTS = {
    cup: ['Insulated cup (calorimeter)', 'Foam keeps the heat in. So the heat lost by the metal equals the heat gained by the water. The cup is cut open here so you can see inside.', 'كوب معزول (مِسعَر)', 'يمنع الكوب انتقال الحرارة إلى الخارج، لذلك فإن الحرارة التي يفقدها الفلز تساوي الحرارة التي يكتسبها الماء. رُسم الكوب مفتوحًا من الأمام لترى ما بداخله.'],
    lid: ['Lid', 'Stops heat leaving through the top. It closes as soon as the metal is in the water.', 'الغطاء', 'يمنع خروج الحرارة من الأعلى، ويُغلق فور وضع الفلز في الماء.'],
    water: ['Water', 'Takes in the heat from the metal and gets warmer: q = c × m × ΔT.', 'الماء', 'يكتسب الحرارة من الفلز فترتفع درجة حرارته.'],
    metal: ['Metal sample', 'Starts hot and cools in the water until both have the same temperature. More mass, bigger sample.', 'عيّنة الفلز', 'تبدأ ساخنة ثم تبرد في الماء حتى تتساوى درجتا الحرارة. كلما زادت كتلتها زاد حجمها.'],
    stirrer: ['Stirrer', 'Mixes the water, so all of it has the same temperature.', 'المحرِّك', 'يخلط الماء لتصبح درجة حرارته متساوية في كل مكان.'],
    thermo: ['Thermometer', 'Measures the temperature of the water. The highest steady value is T_f.'.replace('T_f', 'T<sub>f</sub>'), 'مقياس الحرارة', 'يقيس درجة حرارة الماء. أعلى قراءة ثابتة هي درجة الحرارة النهائية.'],
    stand: ['Stand', 'Holds the metal on a thread above the cup.', 'الحامل', 'يحمل الفلز بخيط فوق الكوب.']
  };
  function R(y) { return RB + SL * y; }                                    // inside radius, y above the cup floor
  function vol(y) { return Math.PI * y * (RB * RB + RB * R(y) + R(y) * R(y)) / 3; }
  function levelOf(v) { var a = 0, b = TOP - FLOOR; for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if (vol(m) < v) a = m; else b = m; } return a; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  function size(name, mm) { var V = mm / (DENS[name] || DENS_X), r = Math.pow(V / (1.3 * Math.PI), 1 / 3); return { V: V, r: r, h: 1.3 * r }; }

  function make(host, o) {
    var T = window.THREE, L = window.Look3D; if (!T || !L) return null;
    var lite = false; try { lite = localStorage.getItem('simkit.graphics') === 'simple'; } catch (e) { }
    var view = document.createElement('div'); view.className = 'c3-view'; view.tabIndex = 0; view.setAttribute('role', 'group');
    view.setAttribute('aria-label', '3D calorimeter. Drag or use the arrow keys to turn it, plus and minus to zoom, Home for the first view.');
    var canvas = document.createElement('canvas'), ren; canvas.setAttribute('aria-hidden', 'true'); view.appendChild(canvas);
    var opt = { antialias: true, powerPreference: 'low-power' };
    try { var gl = canvas.getContext('webgl2', opt) || canvas.getContext('webgl', opt); if (!gl) return null; ren = new T.WebGLRenderer({ canvas: canvas, context: gl, antialias: true }); } catch (e) { return null; }
    ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = !lite; ren.shadowMap.type = T.PCFSoftShadowMap;
    var tags = document.createElement('div'); tags.className = 'c3-tags'; tags.setAttribute('aria-hidden', 'true');
    tags.innerHTML = '<svg><line class="lm"/><line class="lw"/></svg><div class="c3-tag hot"></div><div class="c3-tag cold"></div>';
    view.appendChild(tags);
    var card = document.createElement('div'); card.className = 'c3-card'; card.hidden = true; card.setAttribute('role', 'status'); view.appendChild(card);
    host.insertBefore(view, host.firstChild);
    var tgM = tags.children[1], tgW = tags.children[2], lnM = tags.querySelector('.lm'), lnW = tags.querySelector('.lw');

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1.5, 1, 300), parts = {};
    function lin(c) { return new T.Color(c).convertSRGBToLinear(); }   // screen colour -> the renderer's linear colour
    function std(c, r, m) { return new T.MeshStandardMaterial({ color: lin(c), roughness: r == null ? .6 : r, metalness: m || 0 }); }
    function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function part(id) { var g = new T.Group(); g.userData.part = id; parts[id] = g; scene.add(g); return g; }
    function rod(g, a, b, r, mat) { var m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), mat), A = new T.Vector3().fromArray(a), B = new T.Vector3().fromArray(b), d = B.clone().sub(A);
      m.scale.y = d.length(); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(m); return m; }
    function lathe(p, mat) { return new T.Mesh(new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), 72, CUT / 2, 2 * Math.PI - CUT), mat); }

    var hemi = new T.HemisphereLight(0xffffff, 0x9fb0b4, .62), sun = L.sun(T, { pos: [-14, 30, 22], at: [0, 6, 0], half: 17, size: 1024, intensity: .72, far: 90 });
    scene.add(hemi, sun, sun.target);

    /* bench */
    var benchM = std('#C9D2D0', .85), bench = add(scene, new T.CircleGeometry(150, 48), benchM); bench.rotation.x = -Math.PI / 2; bench.receiveShadow = true; bench.userData.bg = true;

    /* foam cup, cut open towards the camera */
    var foam = std('#F4F3EE', .95), foamIn = std('#FBFAF6', .95), foamCut = std('#DDDACF', 1); foamIn.side = foam.side = foamCut.side = T.DoubleSide;
    L.grain(T, foam, 'speck', [10, 5]); L.grain(T, foamCut, 'speck', [2, 6]);
    var cup = part('cup'), wall = new T.Group(); cup.add(wall);
    add(cup, new T.CylinderGeometry(3.4, 3.35, FLOOR, 64), foam, 0, FLOOR / 2, 0);
    var RT = R(TOP - FLOOR), RO = RT + .42, lip = []; for (var i = 0; i <= 14; i++) { var a = -Math.PI / 2 + i / 14 * 2 * Math.PI; lip.push([RT + .3 + .32 * Math.cos(a), TOP - .1 + .24 * Math.sin(a)]); }
    wall.add(lathe([[3.35, 0], [RO, TOP - .1]], foam), lathe([[RB, FLOOR], [RT, TOP]], foamIn), lathe(lip, foam));
    [CUT / 2, -CUT / 2].forEach(function (phi) { var s = new T.Shape(); s.moveTo(3.35, 0); s.lineTo(RO, TOP); s.lineTo(RT, TOP); s.lineTo(RB, FLOOR); s.lineTo(RB, 0); s.closePath(); var m = new T.Mesh(new T.ShapeGeometry(s), foamCut); m.rotation.y = phi - Math.PI / 2; wall.add(m); });

    /* lid */
    var lid = part('lid'); add(lid, new T.CylinderGeometry(RO + .3, RO + .3, .34, 64), foam, 0, .17, 0); add(lid, new T.CylinderGeometry(RT - .1, RT - .25, .3, 64), foamIn, 0, -.13, 0);
    add(lid, new T.CylinderGeometry(.32, .32, .05, 24), std('#8E8C84', 1), 0, .35, 0);   // hole for the thread

    /* water */
    var water = part('water'), wMat = new T.MeshStandardMaterial({ color: lin('#2F93DA'), transparent: true, opacity: .24, roughness: .15, depthWrite: false }), wTop = new T.MeshStandardMaterial({ color: lin('#7FC0EC'), transparent: true, opacity: .42, roughness: .05, depthWrite: false, side: T.DoubleSide });
    var wBody = add(water, new T.CylinderGeometry(1, 1, 1, 8), wMat), wFace = add(water, new T.CircleGeometry(1, 64), wTop); wFace.rotation.x = -Math.PI / 2; wBody.renderOrder = 3; wFace.renderOrder = 4; var wLev = -1;
    var ripM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), rip = add(water, new T.RingGeometry(.9, 1, 48), ripM); rip.rotation.x = -Math.PI / 2; rip.renderOrder = 5;

    /* metal sample on its thread */
    var metal = part('metal'), mMat = std('#C27740', .36, .35); mMat.emissive = lin('#E0480F'); var steel = std('#AEB8BE', .3, .85), dkSteel = std('#5D6970', .45, .6);
    var mBody = add(metal, new T.CylinderGeometry(1, 1, 1, 56), mMat), mHook = add(metal, new T.TorusGeometry(.2, .05, 10, 24), steel);
    var threadM = std('#6B5B49', 1), thread = add(scene, new T.CylinderGeometry(.035, .035, 1, 8), threadM);

    /* stand */
    var stand = part('stand'), ARM = 17; add(stand, new T.BoxGeometry(7, .35, 3.6), dkSteel, -1.2, .18, -6.4); rod(stand, [-1.2, .3, -6.4], [-1.2, ARM + .9, -6.4], .2, steel); rod(stand, [-1.2, ARM, -6.4], [-1.2, ARM, .2], .13, steel); rod(stand, [-1.4, ARM, 0], [2.3, ARM, 0], .1, steel); add(stand, new T.BoxGeometry(.8, .8, .8), dkSteel, -1.2, ARM, -6.4);

    /* stirrer: a ring on a rod */
    var stir = part('stirrer'); rod(stir, [-2.15, 0, -.9], [-2.15, 11.4, -.9], .075, steel); var sr = add(stir, new T.TorusGeometry(2.33, .075, 10, 56), steel); sr.rotation.x = Math.PI / 2; var knob = add(stir, new T.CylinderGeometry(.24, .24, .7, 20), std('#26343B', .6), -2.15, 11.6, -.9);

    /* thermometer, always turned to the reader; scale 0 to 100 °C */
    var th = part('thermo'), S0 = 1.1, SH = 10.2, glass = new T.MeshStandardMaterial({ color: lin('#E6F4FA'), transparent: true, opacity: .16, roughness: .08, depthWrite: false }), redM = new T.MeshStandardMaterial({ color: lin('#D31F26'), roughness: .4, emissive: lin('#8A1218') });
    var cv = document.createElement('canvas'); cv.width = 160; cv.height = 1440; (function () { var c = cv.getContext('2d'), n = 1440; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 160, n); c.strokeStyle = c.fillStyle = '#13232B'; c.font = '700 46px "IBM Plex Mono",monospace'; c.textBaseline = 'middle';
      for (var k = 0; k <= 50; k++) { var y = n - 60 - k * (n - 120) / 50, big = k % 10 === 0, mid = k % 5 === 0; c.lineWidth = big ? 6 : 3; c.beginPath(); c.moveTo(62, y); c.lineTo(big ? 92 : mid ? 84 : 76, y); c.stroke(); if (big) { c.save(); c.translate(k === 50 ? 97 : 100, y); c.scale(k === 50 ? .72 : 1, 1); c.fillText(k * 2, 0, 0); c.restore(); } } })();
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; L.aniso(ren, tex); var pad = SH * 60 / 1320;
    add(th, new T.PlaneGeometry(1.26, SH + 2 * pad), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }), .32, S0 + SH / 2, -.02).userData.noShadow = true;
    var stem = add(th, new T.CylinderGeometry(.17, .17, S0 + SH + .9, 24), glass, 0, (S0 + SH + .9) / 2, .05); stem.renderOrder = 6; add(th, new T.SphereGeometry(.29, 28, 20), redM); var col = add(th, new T.CylinderGeometry(.095, .095, 1, 16), redM, 0, 0, .08);
    add(th, new T.TorusGeometry(.17, .04, 8, 20), steel, 0, S0 + SH + 1.05, 0); var string = add(scene, new T.CylinderGeometry(.025, .025, 1, 8), threadM);

    /* heat: one dot = 50 J, it leaves the metal and stays in the water */
    var dots = new T.InstancedMesh(new T.SphereGeometry(.1, 10, 8), new T.MeshBasicMaterial({ color: lin('#F0600F') }), MAXD); dots.frustumCulled = false; dots.renderOrder = 2; scene.add(dots);
    var seed = 5, U = []; function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; } for (i = 0; i < MAXD; i++) U.push([rnd(), rnd(), rnd() * 6.283, .7 + rnd() * .7]);

    scene.traverse(function (m) { if (!m.isMesh || m.userData.bg) return; if (!m.material.transparent && !m.isInstancedMesh && !m.userData.noShadow) { m.castShadow = true; m.receiveShadow = true; } });
    mBody.receiveShadow = false;   // the lid's shadow would hide the metal's own colour
    foamIn.shadowSide = foam.shadowSide = T.FrontSide;

    /* ---- camera ---- */
    var HOME = { yaw: -.16, pitch: .2, zoom: 1 }, yaw = HOME.yaw, pitch = HOME.pitch, zoom = 1, W = 0, H = 0, inset = 0, dirty = true, S = null, geo = null, dark = null, env = {}, dead = false, was = false, low = 0, prev = 0, avg = 0, cnt = 0, busy = false, turned = -1e9;
    function resize() {
      var w = view.clientWidth, h = view.clientHeight, r = (lite ? 1 : Math.min(2, window.devicePixelRatio || 1)) * (busy ? [1, .75, .5][low] : 1), g = host.querySelector('svg.c3-graph'), side = g && g.getBoundingClientRect(), v = view.getBoundingClientRect();
      var ins = side && side.top < v.bottom - 4 && side.width ? Math.max(0, v.right - side.left) : 0;
      if (!w || !h || (w === W && h === H && ren.getPixelRatio() === r && Math.abs(ins - inset) < 1)) return !!w && !!h;
      W = w; H = h; inset = ins; ren.setPixelRatio(r); ren.setSize(w, h, false); return dirty = true;
    }
    function place() {
      var free = W - inset, asp = free / H, tan = Math.tan(cam.fov * Math.PI / 360), small = W < 480, d = Math.max((small ? 21.6 : 19.8) / 2 / tan, 21.5 / 2 / tan / asp) / zoom, y = small ? 7.35 : 8.3;
      cam.aspect = W / H; cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, y, 0);
      if (inset) cam.setViewOffset(W, H, inset / 2, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      wall.rotation.y = yaw; th.rotation.y = yaw; var mv = Math.abs(yaw - HOME.yaw) + Math.abs(pitch - HOME.pitch) + Math.abs(zoom - 1) > .02; if (mv !== was) { was = mv; if (o.onView) o.onView(mv); }
    }
    var P3 = new T.Vector3(); function px(x, y, z) { P3.set(x, y, z).project(cam); return [(P3.x + 1) / 2 * W, (1 - P3.y) / 2 * H]; }
    function theme() {
      var d = !!o.dark(); if (d === dark) return; dark = d; var bg = d ? '#15262D' : '#EAF1F0'; scene.background = new T.Color(bg); scene.fog = new T.Fog(new T.Color(bg), 40, 95); /* r128 adds both after its colour conversion */ benchM.color.copy(lin(d ? '#3A4C54' : '#C6D0CE'));
      hemi.intensity = d ? .55 : .62; sun.intensity = d ? .6 : .7; if (!lite) { var k = d ? 'd' : 'l'; if (!(k in env)) env[k] = L.env(T, ren, d); scene.environment = env[k]; }
      scene.traverse(function (m) { if (m.isMesh && m.material.isMeshStandardMaterial) m.material.envMapIntensity = m.material.metalness > .5 ? .9 : .22; }); view.classList.toggle('dk', d); dirty = true;
    }

    /* ---- the scene for one moment of the experiment ---- */
    var M4 = new T.Matrix4(), hide = new T.Matrix4().makeScale(0, 0, 0);
    function pose() {
      var z = size(S.name, S.mm), t = S.inCup ? S.t : 0, HANG = TOP + 1, fall = S.inCup ? Math.min(1, t / HIT) : 0; fall *= fall;
      var y = HANG + (FLOOR - HANG) * fall, l0 = levelOf(S.mw), l1 = levelOf(S.mw + z.V), lev = l0 + (l1 - l0) * (S.inCup ? ease((t - HIT * .8) / .2) : 0);
      mBody.scale.set(z.r, z.h, z.r); mBody.position.y = z.h / 2; mHook.position.y = z.h + .18; metal.position.y = y; mMat.color.copy(lin(o.color[S.name] || '#9AA0A6')); mMat.emissiveIntensity = .5 * clamp((S.tm - 25) / 150, 0, 1);
      var a = y + z.h + .36; thread.scale.y = ARM - a; thread.position.y = (ARM + a) / 2;
      lid.position.y = TOP + .14 + (HANG + z.h + .75 - TOP - .14) * (1 - (S.inCup ? ease((t - HIT) / .8) : 0));
      if (Math.abs(lev - wLev) > .004) { wLev = lev; wBody.geometry.dispose(); wBody.geometry = new T.CylinderGeometry(R(lev) - .03, RB - .03, lev, 64, 1, true); wBody.position.y = FLOOR + lev / 2 + .01; wFace.scale.setScalar(R(lev) - .03); wFace.position.y = FLOOR + lev + .01; }
      var big = z.r > 1.45, bulb = FLOOR + (big ? z.h + .38 : .75); th.position.set(1.95, bulb, .35); var cl = S0 + clamp(S.tw, 0, 100) / 100 * SH; col.scale.y = cl; col.position.y = cl / 2;
      var s0 = bulb + S0 + SH + 1.2; string.scale.y = Math.max(.01, ARM - s0); string.position.set(1.95, (ARM + s0) / 2, .35);
      var lo = (z.r > 2.1 ? z.h : 0) + .3, hi = Math.max(lo, l0 - .35), run = S.inCup && S.t < S.end; stir.position.y = FLOOR + lo + (hi - lo) * (run ? .5 - .5 * Math.cos(t * 5) : .12);
      var rr = (t - HIT) / .9; rip.visible = S.inCup && rr > 0 && rr < 1; if (rip.visible) { rip.scale.setScalar(z.r + (R(lev) - .2 - z.r) * rr); rip.position.y = FLOOR + lev + .03; ripM.opacity = .8 * (1 - rr); }
      /* heat dots */
      var n = S.inCup ? Math.min(MAXD, Math.round(S.Q / JDOT)) : 0, wob = t * .5;
      for (var i = 0; i < n; i++) {
        var u = U[i], tb = Math.max(HIT, -S.tau * Math.log(Math.max(1e-4, 1 - (i + .5) / n))), k = (t - tb) / (.9 * u[3]);
        if (k < 0) { dots.setMatrixAt(i, hide); continue; } k = 1 - Math.pow(1 - Math.min(1, k), 2);
        var yy = .2 + (lev - .4) * u[0], rm = yy < z.h + .15 ? Math.min(z.r + .15, R(yy) - .2) : 0, r1 = Math.sqrt(rm * rm + (Math.pow(R(yy) - .16, 2) - rm * rm) * u[1]), an = u[2] + wob * (.4 + .3 * u[3]);
        var r0 = Math.min(z.r, r1), y0 = clamp(yy, .1, z.h); r0 = yy > z.h ? r0 * u[1] : r0; var rq = r0 + (r1 - r0) * k;
        M4.makeTranslation(Math.sin(an) * rq, FLOOR + y0 + (yy - y0) * k, Math.cos(an) * rq); dots.setMatrixAt(i, M4);
      }
      dots.count = n; dots.visible = n > 0; dots.instanceMatrix.needsUpdate = true; geo = { z: z, y: y, lev: lev, bulb: bulb };
    }
    function label() {
      var z = geo.z, m = px(0, geo.y + z.h / 2, 0), edge = px(-Math.cos(yaw) * (RO + .6), geo.y + z.h / 2, Math.sin(yaw) * (RO + .6))[0], small = W < 480, gap = small ? 6 : 22;
      tgM.innerHTML = '<b>' + S.name.replace('Unknown metal X', 'Metal X') + '</b> ' + S.mm + ' g<br><span>' + S.tm.toFixed(1) + ' °C</span>'; tgW.innerHTML = '<b>Water</b> ' + S.mw + ' g<br><span>' + S.tw.toFixed(1) + ' °C</span>';
      var mw = tgM.offsetWidth, mh = tgM.offsetHeight, ww = tgW.offsetWidth, x = clamp(edge - gap - mw, 6, W - mw), y = clamp(m[1] - mh / 2, x < 250 ? 66 : 6, H - mh - (small ? 28 : 42));
      tgM.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; var r = px(Math.cos(yaw) * z.r, 0, -Math.sin(yaw) * z.r)[0] - px(0, 0, 0)[0]; set(lnM, x + mw, y + mh / 2, m[0] - Math.abs(r) * .6, m[1]);
      var e2 = px(Math.cos(yaw) * (RO + .6), FLOOR + geo.lev * .7, -Math.sin(yaw) * (RO + .6)), wp = px(Math.cos(yaw) * (R(geo.lev) - .5) + Math.sin(yaw) * 1.4, FLOOR + geo.lev * .7, -Math.sin(yaw) * (R(geo.lev) - .5) + Math.cos(yaw) * 1.4);
      x = clamp(e2[0] + gap, 0, W - inset - ww - 6); y = clamp(e2[1] - mh / 2, 6, H - mh - 6); tgW.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; set(lnW, x, y + mh / 2, wp[0], wp[1]);
    }
    function set(l, a, b, c, d) { l.setAttribute('x1', a.toFixed(1)); l.setAttribute('y1', b.toFixed(1)); l.setAttribute('x2', c.toFixed(1)); l.setAttribute('y2', d.toFixed(1)); }
    var chk = 0; function tick(now) { if (dead || !S) return; now = now || performance.now();
      var bz = S.inCup && S.t < S.end || now - turned < 300; if (bz !== busy) { busy = bz; if (low) dirty = true; }   // sharp again as soon as nothing moves
      if ((!dirty && now - chk < 200)) return; chk = now; if (!resize()) return; theme(); if (!dirty) return; dirty = false; place(); pose(); ren.render(scene, cam); label(); pace(now); }
    /* a slow device: first drop the shadows, then the sharpness, so the experiment keeps moving */
    function pace(now) {
      var d = now - prev; prev = now; if (!(S.inCup && S.t < S.end) || !(d > 0 && d < 1000)) { cnt = avg = 0; return; }
      avg = cnt ? avg * .75 + d * .25 : d; if (++cnt < 8 || avg < 50 || low > 1) return;
      low++; cnt = 0; sun.castShadow = false; dirty = true;
    }

    /* ---- turn, zoom, tap ---- */
    var pts = {}, moved = 0, pinch = 0, ray = new T.Raycaster();
    function turn(dx, dy) { yaw += dx; pitch = clamp(pitch + dy, .02, .85); if (yaw > Math.PI) yaw -= 2 * Math.PI; if (yaw < -Math.PI) yaw += 2 * Math.PI; card.hidden = true; dirty = true; turned = performance.now(); }
    function zoomBy(k) { zoom = clamp(zoom * k, .8, 2.4); card.hidden = true; dirty = true; }
    canvas.addEventListener('pointerdown', function (e) { if (e.button) return; pts[e.pointerId] = [e.clientX, e.clientY]; if (Object.keys(pts).length === 1) moved = 0; else moved = 99; pinch = 0; try { canvas.setPointerCapture(e.pointerId); } catch (x) { } });
    canvas.addEventListener('pointermove', function (e) { var p = pts[e.pointerId]; if (!p) return; var dx = e.clientX - p[0], dy = e.clientY - p[1], ids = Object.keys(pts); pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length > 1) { var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && d) zoomBy(d / pinch); pinch = d; return; }
      moved += Math.abs(dx) + Math.abs(dy); if (moved >= 5) turn(-dx * .008, dy * .006); });
    canvas.addEventListener('pointerup', function (e) { var one = Object.keys(pts).length === 1 && pts[e.pointerId]; delete pts[e.pointerId]; pinch = 0; if (one && moved < 5) tap(e); });
    ['pointercancel', 'lostpointercapture'].forEach(function (n) { canvas.addEventListener(n, function (e) { delete pts[e.pointerId]; pinch = 0; }); });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * .001)); }, { passive: false });
    view.addEventListener('keydown', function (e) { var k = e.key, u = true; if (k === 'ArrowLeft') turn(-.12, 0); else if (k === 'ArrowRight') turn(.12, 0); else if (k === 'ArrowUp') turn(0, .08); else if (k === 'ArrowDown') turn(0, -.08); else if (k === '+' || k === '=') zoomBy(1.12); else if (k === '-') zoomBy(1 / 1.12); else if (k === 'Home') home(); else if (k === 'Escape' && !card.hidden) card.hidden = true; else u = false; if (u) { e.preventDefault(); tick(); } });
    function pickAt(x, y) { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
      var all = Object.keys(parts).map(function (k) { return parts[k]; }), hits = ray.intersectObjects(all, true), id = null;
      for (var i = 0; i < hits.length; i++) { var g = hits[i].object; while (g && !g.userData.part) g = g.parent; var p = g && g.userData.part; if (!p) continue; if (p === 'water') { id = id || 'water'; continue; } if (p === 'cup' && id === 'water') return 'water'; return p; }   // you can tap things through the water
      return id; }
    function tap(e) { var b = view.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, id = pickAt(x, y), p = PARTS[id]; if (!p) { card.hidden = true; return; }
      card.innerHTML = '<button type="button" aria-label="Close">×</button><h3>' + p[0] + '</h3><p>' + p[1] + '</p><div lang="ar" dir="rtl"><h3>' + p[2] + '</h3><p>' + p[3] + '</p></div>'; card.hidden = false; card.dataset.part = id; card.firstChild.onclick = function () { card.hidden = true; };
      var cw = card.offsetWidth, ch = card.offsetHeight; card.style.left = clamp(x + 16 + cw > W - 8 ? x - cw - 16 : x + 16, 8, Math.max(8, W - cw - 8)) + 'px'; card.style.top = clamp(y - ch / 2, 8, Math.max(8, H - ch - 8)) + 'px'; }
    function home() { yaw = HOME.yaw; pitch = HOME.pitch; zoom = 1; card.hidden = true; dirty = true; }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; if (o.onLost) o.onLost(); });

    function box(id) {
      if (!geo || !W) return null; var g = parts[id], b = new T.Box3(), q = [1e9, 1e9, -1e9, -1e9]; if (!g) return null; place(); scene.updateMatrixWorld();
      if (id === 'cup') b.set(new T.Vector3(-RO, 0, -1), new T.Vector3(RO, TOP, 1)); else if (id === 'water') b.set(new T.Vector3(-R(geo.lev), FLOOR, -.5), new T.Vector3(R(geo.lev), FLOOR + geo.lev, .5)); else b.setFromObject(g);
      for (var i = 0; i < 8; i++) { var p = px(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z); q = [Math.min(q[0], p[0]), Math.min(q[1], p[1]), Math.max(q[2], p[0]), Math.max(q[3], p[1])]; }
      return [Math.max(0, q[0]), Math.max(0, q[1]), Math.min(W, q[2]), Math.min(H, q[3])];
    }
    /* where a number marker goes, so that no two sit on each other */
    function at(id) { if (!geo || !W) return null; place(); var c = Math.cos(yaw), n = Math.sin(yaw), q = { cup: [-(RO - .3) * c, 6.6, (RO - .3) * n], water: [-(R(geo.lev) - .5) * c + 1.2 * n, FLOOR + geo.lev - .35, (R(geo.lev) - .5) * n + 1.2 * c], metal: [0, geo.y + geo.z.h * .45, 0], stirrer: [-2.15, stir.position.y + 11.6, -.9], thermo: [1.95, geo.bulb + S0 + SH + .6, .35] }[id]; return q && px(q[0], q[1], q[2]); }
    return { el: view, at: at, draw: function (s) { S = s; dirty = true; }, tick: tick, home: home, box: box, pick: pickAt, touch: function () { dirty = true; }, get geo() { return geo; }, get yaw() { return yaw; }, get zoom() { return zoom; }, dots: function () { return S && S.inCup ? Math.round(S.Q / JDOT) : 0; }, hideCard: function () { card.hidden = true; } };
  }
  window.Cal3D = make; window.Cal3D.size = size; window.Cal3D.level = levelOf; window.Cal3D.parts = PARTS;
})();
