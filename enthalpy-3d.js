/* enthalpy-3d.js — the two 3D screens of the Enthalpy Lab (three.js r128 from vendor/, look3d.js).
   They only draw. All temperatures, masses and heats come from the page, so 2D and 3D always agree.
   Loaded by enthalpy-lab.html when a 3D screen first opens.

   var v = Cal3D(host, o)    the coffee-cup calorimeter      var v = Heat3D(host, o)    two samples on two burners
       o = { dark(): bool, still: bool (no idle motion), color: {name: '#hex'}, sf(number), onLost(), onView(changed) }     null when 3D cannot start
   v.draw(S)       Cal3D:  { name, mm, mw, Tm, Tw, tm, tw, Q, t, tau, end, inCup }   masses g, temperatures °C, Q = total heat J, t = s since the drop
                   Heat3D: { on, q, s: [{ name, m, c, T, q, qmax, full, kind: 'liquid' | 'solid' | 'gas' }, …] }   q = heat from each burner so far, J
   v.boxes(id)     the part on the screen, [[x0, y0, x1, y1], …] in CSS px inside host     v.at(id)   where its number marker goes
   v.home()        first camera position          v.tick(now)  one frame, only drawn when something changed

   Lengths are in cm and to scale: a sample of mass m and density d has the volume m / d. */
(function () {
  'use strict';
  /* g/cm³ at room temperature (standard reference values, only used for the size of the samples) */
  var DENS = { Aluminum: 2.70, Iron: 7.87, Copper: 8.96, Silver: 10.5, Gold: 19.3, Lead: 11.3, Granite: 2.7, Concrete: 2.4, Beryllium: 1.85, Magnesium: 1.74, Calcium: 1.55, Strontium: 2.64, Barium: 3.62,
    'Ice (solid)': .917, 'Water (liquid)': 1, 'Ethanol (liquid)': .789 }, DENS_X = 8;   // the unknown metal gets a neutral size: no hint
  var JDOT = 50;                                                            // one heat dot = 50 J, on both screens
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function randoms(n) { var s = 5, U = []; function r() { s = s * 16807 % 2147483647; return s / 2147483647; } for (var i = 0; i < n; i++) U.push([r(), r(), r() * 6.283, .7 + r() * .7]); return U; }

  /* ==================== the stage: renderer, light, camera, turn / zoom / tap, theme ====================
     cfg = { label, tags: html, home: {yaw, pitch}, yawMax, sun: half size, texts(id): [en, en, ar, ar],
             frame(small, width / height): {h, w, y}  what must fit, cm,   turn(yaw)  after the camera moved,   pose(now), busy(now), label(), idle: bool } */
  function stage(host, o, cfg) {
    var T = window.THREE, L = window.Look3D; if (!T || !L) return null;
    var lite = false; try { lite = localStorage.getItem('simkit.graphics') === 'simple'; } catch (e) { }
    var view = document.createElement('div'); view.className = 'c3-view'; view.tabIndex = 0; view.setAttribute('role', 'group');
    view.setAttribute('aria-label', cfg.label + ' Drag or use the arrow keys to turn it, plus and minus to zoom, Home for the first view.');
    var canvas = document.createElement('canvas'), ren; canvas.setAttribute('aria-hidden', 'true'); view.appendChild(canvas);
    var opt = { antialias: true, powerPreference: 'low-power' };
    try { var gl = canvas.getContext('webgl2', opt) || canvas.getContext('webgl', opt); if (!gl) return null; ren = new T.WebGLRenderer({ canvas: canvas, context: gl, antialias: true }); } catch (e) { return null; }
    ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = !lite; ren.shadowMap.type = T.PCFSoftShadowMap;
    var tags = document.createElement('div'); tags.className = 'c3-tags'; tags.setAttribute('aria-hidden', 'true'); tags.innerHTML = cfg.tags; view.appendChild(tags);
    var card = document.createElement('div'); card.className = 'c3-card'; card.hidden = true; card.setAttribute('role', 'status'); view.appendChild(card);
    host.insertBefore(view, host.firstChild);

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1.5, 1, 400), parts = {}, SC = cfg.sun || 17;
    function lin(c) { return new T.Color(c).convertSRGBToLinear(); }   // screen colour -> the renderer's linear colour
    function std(c, r, m) { return new T.MeshStandardMaterial({ color: lin(c), roughness: r == null ? .6 : r, metalness: m || 0 }); }
    function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function part(id) { var g = new T.Group(); g.userData.part = id; parts[id] = g; scene.add(g); return g; }
    function rod(g, a, b, r, mat) { var m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), mat), A = new T.Vector3().fromArray(a), B = new T.Vector3().fromArray(b), d = B.clone().sub(A);
      m.scale.y = d.length(); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(m); return m; }
    var hemi = new T.HemisphereLight(0xffffff, 0x9fb0b4, .62), sun = L.sun(T, { pos: [-14 * SC / 17, 30 * SC / 17, 22 * SC / 17], at: [0, 6, 0], half: SC, size: 1024, intensity: .72, far: 90 * SC / 17 });
    scene.add(hemi, sun, sun.target);
    var benchM = std('#C9D2D0', .85), bench = add(scene, new T.CircleGeometry(170, 48), benchM); bench.rotation.x = -Math.PI / 2; bench.receiveShadow = true; bench.userData.bg = true;
    var mats = { steel: std('#AEB8BE', .3, .85), dark: std('#5D6970', .45, .6), black: std('#26343B', .6), thread: std('#6B5B49', 1) };
    /* call once, after the scene is built */
    function shadows() { scene.traverse(function (m) { if (!m.isMesh || m.userData.bg) return; if (!m.material.transparent && !m.isInstancedMesh && !m.userData.noShadow) { m.castShadow = true; m.receiveShadow = true; } }); }

    /* ---- camera ---- */
    var HOME = cfg.home, YM = cfg.yawMax || 0, yaw = HOME.yaw, pitch = HOME.pitch, zoom = 1, W = 0, H = 0, inset = 0, dirty = true, dark = null, env = {}, dead = false, was = false, low = 0, plain = false, prev = 0, avg = 0, cnt = 0, busy = false, turned = -1e9, live = false, fog = 0;
    function resize() {
      var w = view.clientWidth, h = view.clientHeight, r = (lite ? 1 : Math.min(2, window.devicePixelRatio || 1)) * (busy ? [1, .75, .5][low] : 1), g = host.querySelector('svg.c3-graph'), side = g && g.getBoundingClientRect(), v = view.getBoundingClientRect();
      var ins = side && side.top < v.bottom - 4 && side.width ? Math.max(0, v.right - side.left) : 0;
      if (!w || !h || (w === W && h === H && ren.getPixelRatio() === r && Math.abs(ins - inset) < 1)) return !!w && !!h;
      W = w; H = h; inset = ins; ren.setPixelRatio(r); ren.setSize(w, h, false); return dirty = true;
    }
    function place() {
      var free = W - inset, asp = free / H, tan = Math.tan(cam.fov * Math.PI / 360), f = cfg.frame(W < 480, asp), d0 = Math.max(f.h / 2 / tan, f.w / 2 / tan / asp), d = d0 / zoom, y = f.y;
      cam.aspect = W / H; cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, y, 0);
      if (inset) cam.setViewOffset(W, H, inset / 2, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      if (scene.fog && fog !== d0) { fog = d0; scene.fog.near = d0; scene.fog.far = d0 + 55; }
      cfg.turn(yaw); var mv = Math.abs(yaw - HOME.yaw) + Math.abs(pitch - HOME.pitch) + Math.abs(zoom - 1) > .02; if (mv !== was) { was = mv; if (o.onView) o.onView(mv); }
    }
    var P3 = new T.Vector3(); function px(x, y, z) { P3.set(x, y, z).project(cam); return [(P3.x + 1) / 2 * W, (1 - P3.y) / 2 * H]; }
    function theme() {
      var d = !!o.dark(); if (d === dark) return; dark = d; var bg = d ? '#15262D' : '#EAF1F0'; scene.background = new T.Color(bg); scene.fog = new T.Fog(new T.Color(bg), 40, 95); fog = 0; /* r128 adds both after its colour conversion */
      benchM.color.copy(lin(d ? '#3A4C54' : '#C6D0CE'));
      hemi.intensity = (d ? .55 : .62) * (plain ? 1.25 : 1); sun.intensity = d ? .6 : .7; if (!lite) { var k = d ? 'd' : 'l'; if (!(k in env)) env[k] = L.env(T, ren, d); scene.environment = plain ? null : env[k]; }
      scene.traverse(function (m) { if (m.isMesh && m.material.isMeshStandardMaterial) m.material.envMapIntensity = m.material.metalness > .5 ? .9 : .22; }); view.classList.toggle('dk', d); dirty = true;
    }
    var chk = 0; function tick(now) {
      if (dead || !live) return; now = now || performance.now();
      var run = cfg.busy(now), bz = run || now - turned < 300; if (bz !== busy) { busy = bz; if (low) dirty = true; }   // sharp again as soon as nothing moves
      if (cfg.idle && !o.still && now - chk >= (low && !run ? 120 : 30)) dirty = true;
      if (!dirty && now - chk < 200) return; chk = now; if (!resize()) return; theme(); if (!dirty) return;
      dirty = false; place(); cfg.pose(now); ren.render(scene, cam); cfg.label(); pace(now, run || cfg.idle && !o.still && low < 2);
    }
    /* a slow device: first drop the shadows, then the sharpness (and the reflections on the heating screen), so the experiment keeps moving */
    function pace(now, run) {
      var d = now - prev; prev = now; if (!run || !(d > 0 && d < 1000)) { cnt = avg = 0; return; }
      avg = cnt ? avg * .75 + d * .25 : d; if (++cnt < 8 || avg < (cfg.idle ? 70 : 50) || low > 1) return;
      low++; cnt = 0; sun.castShadow = false; dirty = true; if (cfg.idle && low === 2) { plain = true; scene.environment = null; hemi.intensity *= 1.25; }
    }

    /* ---- turn, zoom, tap ---- */
    var pts = {}, moved = 0, pinch = 0, ray = new T.Raycaster();
    function turn(dx, dy) { yaw += dx; pitch = clamp(pitch + dy, .02, .85); if (YM) yaw = clamp(yaw, -YM, YM); if (yaw > Math.PI) yaw -= 2 * Math.PI; if (yaw < -Math.PI) yaw += 2 * Math.PI; card.hidden = true; dirty = true; turned = performance.now(); }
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
      for (var i = 0; i < hits.length; i++) { var g = hits[i].object; while (g && !g.userData.part) g = g.parent; var p = g && g.userData.part; if (!p) continue; if (hits[i].object.userData.glass) { id = id || p; continue; } if (p === 'cup' && id === 'water') return 'water'; return p; }   // you can tap things through water and glass
      return id; }
    function tap(e) { var b = view.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, id = pickAt(x, y), p = id && cfg.texts(id); if (!p) { card.hidden = true; return; }
      card.innerHTML = '<button type="button" aria-label="Close">×</button><h3>' + p[0] + '</h3><p>' + p[1] + '</p><div lang="ar" dir="rtl"><h3>' + p[2] + '</h3><p>' + p[3] + '</p></div>'; card.hidden = false; card.dataset.part = id; card.firstChild.onclick = function () { card.hidden = true; };
      var cw = card.offsetWidth, ch = card.offsetHeight; card.style.left = clamp(x + 16 + cw > W - 8 ? x - cw - 16 : x + 16, 8, Math.max(8, W - cw - 8)) + 'px'; card.style.top = clamp(y - ch / 2, 8, Math.max(8, H - ch - 8)) + 'px'; }
    function home() { yaw = HOME.yaw; pitch = HOME.pitch; zoom = 1; card.hidden = true; dirty = true; }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; if (o.onLost) o.onLost(); });

    /* the screen box of a part; b = a world box [x0, y0, z0, x1, y1, z1], or nothing for the part's own size */
    function boxOf(id, w) { if (!live || !W || !(w || parts[id])) return null; place(); scene.updateMatrixWorld(); var b = new T.Box3(), q = [1e9, 1e9, -1e9, -1e9];
      if (w) b.set(new T.Vector3(w[0], w[1], w[2]), new T.Vector3(w[3], w[4], w[5])); else b.setFromObject(parts[id]);
      for (var i = 0; i < 8; i++) { var p = px(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z); q = [Math.min(q[0], p[0]), Math.min(q[1], p[1]), Math.max(q[2], p[0]), Math.max(q[3], p[1])]; }
      return [Math.max(0, q[0]), Math.max(0, q[1]), Math.min(W, q[2]), Math.min(H, q[3])]; }
    function set(l, a, b, c, d) { l.setAttribute('x1', a.toFixed(1)); l.setAttribute('y1', b.toFixed(1)); l.setAttribute('x2', c.toFixed(1)); l.setAttribute('y2', d.toFixed(1)); }
    return { T: T, L: L, ren: ren, view: view, tags: tags, scene: scene, parts: parts, mats: mats, lin: lin, std: std, add: add, part: part, rod: rod, shadows: shadows, px: px, place: place, set: set, boxOf: boxOf, start: function () { live = true; dirty = true; },
      get W() { return W; }, get H() { return H; }, get inset() { return inset; }, get yaw() { return yaw; }, get dark() { return dark; }, get ready() { return live && !!W; },
      api: { el: view, tick: tick, home: home, pick: pickAt, touch: function () { dirty = true; }, get yaw() { return yaw; }, get zoom() { return zoom; }, hideCard: function () { card.hidden = true; } } };
  }

  /* a glass thermometer, 0 to 100 °C, always turned to the reader. put(bulb height, height of the 0 mark, T) */
  var SH = 10.2;
  function thermometer(K, id) {
    var T = K.T, g = K.part(id), glass = new T.MeshStandardMaterial({ color: K.lin('#E6F4FA'), transparent: true, opacity: .16, roughness: .08, depthWrite: false }), redM = new T.MeshStandardMaterial({ color: K.lin('#D31F26'), roughness: .4, emissive: K.lin('#8A1218') });
    var cv = document.createElement('canvas'); cv.width = 160; cv.height = 1440; (function () { var c = cv.getContext('2d'), n = 1440; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 160, n); c.strokeStyle = c.fillStyle = '#13232B'; c.font = '700 46px "IBM Plex Mono",monospace'; c.textBaseline = 'middle';
      for (var k = 0; k <= 50; k++) { var y = n - 60 - k * (n - 120) / 50, big = k % 10 === 0, mid = k % 5 === 0; c.lineWidth = big ? 6 : 3; c.beginPath(); c.moveTo(62, y); c.lineTo(big ? 92 : mid ? 84 : 76, y); c.stroke(); if (big) { c.save(); c.translate(k === 50 ? 97 : 100, y); c.scale(k === 50 ? .72 : 1, 1); c.fillText(k * 2, 0, 0); c.restore(); } } })();
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; K.L.aniso(K.ren, tex); var pad = SH * 60 / 1320;
    var plate = K.add(g, new T.PlaneGeometry(1.26, SH + 2 * pad), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }), .32, 0, -.02); plate.userData.noShadow = true;
    var stem = K.add(g, new T.CylinderGeometry(.17, .17, 1, 24), glass, 0, 0, .05), col = K.add(g, new T.CylinderGeometry(.095, .095, 1, 16), redM, 0, 0, .08), ring = K.add(g, new T.TorusGeometry(.17, .04, 8, 20), K.mats.steel); stem.renderOrder = 6;
    K.add(g, new T.SphereGeometry(.29, 28, 20), redM);
    return { g: g, put: function (bulb, zero, t) { var z = zero - bulb, len = z + SH + .9, c = z + clamp(t, 0, 100) / 100 * SH; g.position.y = bulb; plate.position.y = z + SH / 2; stem.scale.y = len; stem.position.y = len / 2; col.scale.y = c; col.position.y = c / 2; ring.position.y = len + .15; return bulb + len + .3; } };
  }

  /* ==================== 1. the coffee-cup calorimeter ==================== */
  var FLOOR = .5, TOP = 9.7, RB = 2.9, SL = .105, CUT = 2.3, MAXD = 520, HIT = .35;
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
  function size(name, mm) { var V = mm / (DENS[name] || DENS_X), r = Math.pow(V / (1.3 * Math.PI), 1 / 3); return { V: V, r: r, h: 1.3 * r }; }

  function make(host, o) {
    var S = null, geo = null, K = stage(host, o, { label: '3D calorimeter.', home: { yaw: -.16, pitch: .2 }, texts: function (id) { return PARTS[id]; }, tags: '<svg><line class="lm"/><line class="lw"/></svg><div class="c3-tag hot"></div><div class="c3-tag cold"></div>',
      frame: function (small) { return { h: small ? 21.6 : 19.8, w: 21.5, y: small ? 7.35 : 8.3 }; }, turn: function (yaw) { wall.rotation.y = yaw; th.g.rotation.y = yaw; }, busy: function () { return S.inCup && S.t < S.end; }, pose: function () { pose(); }, label: function () { label(); } });
    if (!K) return null;
    var T = K.T, L = K.L, scene = K.scene, std = K.std, lin = K.lin, add = K.add, part = K.part, rod = K.rod, px = K.px, set = K.set, steel = K.mats.steel, dkSteel = K.mats.dark, threadM = K.mats.thread, tags = K.tags;
    var tgM = tags.children[1], tgW = tags.children[2], lnM = tags.querySelector('.lm'), lnW = tags.querySelector('.lw');
    function lathe(p, mat) { return new T.Mesh(new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), 72, CUT / 2, 2 * Math.PI - CUT), mat); }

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
    var wBody = add(water, new T.CylinderGeometry(1, 1, 1, 8), wMat), wFace = add(water, new T.CircleGeometry(1, 64), wTop); wFace.rotation.x = -Math.PI / 2; wBody.userData.glass = wFace.userData.glass = true; wBody.renderOrder = 3; wFace.renderOrder = 4; var wLev = -1;
    var ripM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), rip = add(water, new T.RingGeometry(.9, 1, 48), ripM); rip.rotation.x = -Math.PI / 2; rip.renderOrder = 5;

    /* metal sample on its thread */
    var metal = part('metal'), mMat = std('#C27740', .36, .35); mMat.emissive = lin('#E0480F'); 
    var mBody = add(metal, new T.CylinderGeometry(1, 1, 1, 56), mMat), mHook = add(metal, new T.TorusGeometry(.2, .05, 10, 24), steel);
    var thread = add(scene, new T.CylinderGeometry(.035, .035, 1, 8), threadM);

    /* stand */
    var stand = part('stand'), ARM = 17; add(stand, new T.BoxGeometry(7, .35, 3.6), dkSteel, -1.2, .18, -6.4); rod(stand, [-1.2, .3, -6.4], [-1.2, ARM + .9, -6.4], .2, steel); rod(stand, [-1.2, ARM, -6.4], [-1.2, ARM, .2], .13, steel); rod(stand, [-1.4, ARM, 0], [2.3, ARM, 0], .1, steel); add(stand, new T.BoxGeometry(.8, .8, .8), dkSteel, -1.2, ARM, -6.4);

    /* stirrer: a ring on a rod */
    var stir = part('stirrer'); rod(stir, [-2.15, 0, -.9], [-2.15, 11.4, -.9], .075, steel); var sr = add(stir, new T.TorusGeometry(2.33, .075, 10, 56), steel); sr.rotation.x = Math.PI / 2; var knob = add(stir, new T.CylinderGeometry(.24, .24, .7, 20), K.mats.black, -2.15, 11.6, -.9);

    var th = thermometer(K, 'thermo'), string = add(scene, new T.CylinderGeometry(.025, .025, 1, 8), threadM); th.g.position.set(1.95, 0, .35);

    /* heat: one dot = 50 J, it leaves the metal and stays in the water */
    var dots = new T.InstancedMesh(new T.SphereGeometry(.1, 10, 8), new T.MeshBasicMaterial({ color: lin('#F0600F') }), MAXD); dots.frustumCulled = false; dots.renderOrder = 2; scene.add(dots);
    var U = randoms(MAXD);

    K.shadows();
    mBody.receiveShadow = false;   // the lid's shadow would hide the metal's own colour
    foamIn.shadowSide = foam.shadowSide = T.FrontSide;

    /* ---- the scene for one moment of the experiment ---- */
    var M4 = new T.Matrix4(), hide = new T.Matrix4().makeScale(0, 0, 0);
    function pose() {
      var z = size(S.name, S.mm), t = S.inCup ? S.t : 0, HANG = TOP + 1, fall = S.inCup ? Math.min(1, t / HIT) : 0; fall *= fall;
      var y = HANG + (FLOOR - HANG) * fall, l0 = levelOf(S.mw), l1 = levelOf(S.mw + z.V), lev = l0 + (l1 - l0) * (S.inCup ? ease((t - HIT * .8) / .2) : 0);
      mBody.scale.set(z.r, z.h, z.r); mBody.position.y = z.h / 2; mHook.position.y = z.h + .18; metal.position.y = y; mMat.color.copy(lin(o.color[S.name] || '#9AA0A6')); mMat.emissiveIntensity = .5 * clamp((S.tm - 25) / 150, 0, 1);
      var a = y + z.h + .36; thread.scale.y = ARM - a; thread.position.y = (ARM + a) / 2;
      lid.position.y = TOP + .14 + (HANG + z.h + .75 - TOP - .14) * (1 - (S.inCup ? ease((t - HIT) / .8) : 0));
      if (Math.abs(lev - wLev) > .004) { wLev = lev; wBody.geometry.dispose(); wBody.geometry = new T.CylinderGeometry(R(lev) - .03, RB - .03, lev, 64, 1, true); wBody.position.y = FLOOR + lev / 2 + .01; wFace.scale.setScalar(R(lev) - .03); wFace.position.y = FLOOR + lev + .01; }
      var big = z.r > 1.45, bulb = FLOOR + (big ? z.h + .38 : .75); var s0 = th.put(bulb, bulb + 1.1, S.tw); string.scale.y = Math.max(.01, ARM - s0); string.position.set(1.95, (ARM + s0) / 2, .35);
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
      var W = K.W, H = K.H, inset = K.inset, yaw = K.yaw, z = geo.z, m = px(0, geo.y + z.h / 2, 0), edge = px(-Math.cos(yaw) * (RO + .6), geo.y + z.h / 2, Math.sin(yaw) * (RO + .6))[0], small = W < 480, gap = small ? 6 : 22;
      tgM.innerHTML = '<b>' + S.name.replace('Unknown metal X', 'Metal X') + '</b> ' + S.mm + ' g<br><span>' + S.tm.toFixed(1) + ' °C</span>'; tgW.innerHTML = '<b>Water</b> ' + S.mw + ' g<br><span>' + S.tw.toFixed(1) + ' °C</span>';
      var mw = tgM.offsetWidth, mh = tgM.offsetHeight, ww = tgW.offsetWidth, x = clamp(edge - gap - mw, 6, W - mw), y = clamp(m[1] - mh / 2, x < 250 ? 66 : 6, H - mh - (small ? 28 : 42));
      tgM.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; var r = px(Math.cos(yaw) * z.r, 0, -Math.sin(yaw) * z.r)[0] - px(0, 0, 0)[0]; set(lnM, x + mw, y + mh / 2, m[0] - Math.abs(r) * .6, m[1]);
      var e2 = px(Math.cos(yaw) * (RO + .6), FLOOR + geo.lev * .7, -Math.sin(yaw) * (RO + .6)), wp = px(Math.cos(yaw) * (R(geo.lev) - .5) + Math.sin(yaw) * 1.4, FLOOR + geo.lev * .7, -Math.sin(yaw) * (R(geo.lev) - .5) + Math.cos(yaw) * 1.4);
      x = clamp(e2[0] + gap, 0, W - inset - ww - 6); y = clamp(e2[1] - mh / 2, 6, H - mh - 6); tgW.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; set(lnW, x, y + mh / 2, wp[0], wp[1]);
    }
    function box(id) { return geo && K.boxOf(id, id === 'cup' ? [-RO, 0, -1, RO, TOP, 1] : id === 'water' ? [-R(geo.lev), FLOOR, -.5, R(geo.lev), FLOOR + geo.lev, .5] : null); }
    /* where a number marker goes, so that no two sit on each other */
    function at(id) { if (!geo || !K.ready) return null; K.place(); var c = Math.cos(K.yaw), n = Math.sin(K.yaw), q = { cup: [-(RO - .3) * c, 6.6, (RO - .3) * n], water: [-(R(geo.lev) - .5) * c + 1.2 * n, FLOOR + geo.lev - .35, (R(geo.lev) - .5) * n + 1.2 * c], metal: [0, geo.y + geo.z.h * .45, 0], stirrer: [-2.15, stir.position.y + 11.6, -.9], thermo: [1.95, geo.bulb + SH + 1.7, .35] }[id]; return q && px(q[0], q[1], q[2]); }
    var v = K.api; v.draw = function (s) { S = s; K.start(); }; v.boxes = function (id) { var b = box(id); return b && [b]; }; v.at = at; v.info = function () { return geo; };
    return v;
  }

  /* ==================== 2. two samples on two burners ==================== */
  var GA = 8.4, BR = 4.6, BH = 11, LENS = 2.4, NB = 16;                      // gauze height, beaker radius and height, half the particle box
  var HT = {
    burner: ['Burner', 'Gives each sample the same heat: 200 J every second.', 'الموقد', 'يعطي كل عيّنة كمية الحرارة نفسها: 200 جول في كل ثانية.'],
    tripod: ['Tripod and gauze', 'Hold the sample above the flame.', 'الحامل الثلاثي والشبكة', 'يحملان العيّنة فوق اللهب.'],
    sample: ['Sample', 'The substance we heat. How much its temperature rises depends on its mass and its specific heat c.', 'العيّنة', 'المادة التي نسخّنها. يعتمد ارتفاع درجة حرارتها على كتلتها وحرارتها النوعية.'],
    thermo: ['Thermometer', 'Measures the temperature of the sample. Both samples start at 20 °C.', 'مقياس الحرارة', 'يقيس درجة حرارة العيّنة. تبدأ العيّنتان من درجة الحرارة نفسها.'],
    lens: ['Particles (a model)', 'A zoom into the sample. Hotter means faster particles. The motion is drawn larger than it really is.', 'الجسيمات (نموذج)', 'صورة مكبّرة لما بداخل العيّنة. كلما ارتفعت درجة الحرارة زادت سرعة الجسيمات. الحركة مرسومة أكبر من الواقع.'],
    stand: ['Stand', 'Holds the thermometer.', 'الحامل', 'يحمل مقياس الحرارة.']
  };
  function blockSize(name, m) { return Math.pow(m / (DENS[name] || DENS_X), 1 / 3); }                     // edge of a cube, cm
  function beakerLevel(name, m) { return m / (DENS[name] || 1) / (Math.PI * BR * BR); }                    // depth of the liquid, cm

  function heat3(host, o) {
    var S = null, st = [], lay = '', topY = 22.5, K = stage(host, o, { label: '3D picture of two samples on two burners.', sun: 25, idle: true, home: { yaw: 0, pitch: .16 }, yawMax: .8,
      texts: function (id) { var k = id.slice(-1), p = HT[id.slice(0, -1)]; return p && [p[0] + (id.indexOf('sample') ? '' : ' ' + k + ': ' + S.s[k === 'A' ? 0 : 1].name), p[1], p[2] + (id.indexOf('sample') ? '' : ' ' + k), p[3]]; },
      tags: '<svg><line class="ll"/><line class="ll"/></svg>' + ['a', 'b'].map(function (k) { return '<div class="c3-tag two ' + k + '"></div>'; }).join('') + '<div class="c3-word">particles</div><div class="c3-word">particles</div>',
      frame: function (small, asp) { var ex = Math.max(0, topY - (small ? 25.4 : 22.8)) + (!small && asp < 1.6 ? 2.6 : 0); arrange(small ? 's' : 'w'); return small ? { h: 39 + ex, w: 30 + ex * .7, y: 13.1 + ex / 2 } : { h: 27.4 + ex, w: 41, y: 9.7 + ex / 2 + Math.max(0, 41 / asp - 27.4 - ex) * .5 }; },
      turn: function (yaw) { st.forEach(function (s) { s.th.g.rotation.y = yaw; s.face.rotation.y = yaw; }); }, busy: function () { return S.on; }, pose: function (now) { pose(now); }, label: function () { label(); } });
    if (!K) return null;
    var T = K.T, L = K.L, std = K.std, lin = K.lin, add = K.add, part = K.part, rod = K.rod, px = K.px, steel = K.mats.steel, dk = K.mats.dark, tags = K.tags, U = randoms(64), M4 = new T.Matrix4(), hide = new T.Matrix4().makeScale(0, 0, 0);
    var lines = tags.querySelectorAll('line'), tg = [tags.children[1], tags.children[2]], wd = [tags.children[3], tags.children[4]];
    var iron = std('#3F4A50', .55, .55), brass = std('#C79A3E', .35, .8), hoseM = std('#B9402F', .6), edgeM = new T.MeshBasicMaterial({ color: lin('#7FA3B3'), transparent: true, opacity: .75, depthWrite: false });
    var glassM = new T.MeshStandardMaterial({ color: lin('#DDF0F7'), transparent: true, opacity: .13, roughness: .05, depthWrite: false, side: T.DoubleSide });
    function canvas(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; L.aniso(K.ren, t); return t; }
    var gauzeT = canvas(256, 256, function (c) { c.fillStyle = '#7C888E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#4E5A60'; c.lineWidth = 2; for (var i = 0; i <= 256; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } c.fillStyle = '#D9D6CC'; c.beginPath(); c.arc(128, 128, 84, 0, 7); c.fill(); });
    var gauzeM = new T.MeshStandardMaterial({ map: gauzeT, roughness: .8, metalness: .1 });
    /* 100 mL to 600 mL at their true heights */
    var marksT = canvas(256, 704, function (c) { c.strokeStyle = c.fillStyle = '#FFFFFF'; c.lineWidth = 5; c.font = '600 34px "IBM Plex Mono",monospace'; c.textBaseline = 'middle';
      for (var i = 1; i <= 6; i++) { var y = 704 - 704 * i * 100 / (Math.PI * BR * BR) / BH; c.beginPath(); c.moveTo(14, y); c.lineTo(74, y); c.stroke(); c.fillText(i * 100 + (i === 6 ? ' mL' : ''), 86, y); } });
    var speck = L.noise(T, { size: 128, lo: 120, hi: 255, blobs: 26, seed: 9 }), hoseC = new T.CatmullRomCurve3([[.5, 1.1, 0], [2.6, 1.0, -.6], [4.4, .35, -2.6], [5.2, .3, -7], [5, .3, -16]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }));
    var flameP = [[.02, 0], [.42, .15], [.62, .7], [.52, 1.5], [.26, 2.3], [.01, 2.95]].map(function (p) { return new T.Vector2(p[0], p[1]); }), dotM = new T.MeshBasicMaterial({ color: lin('#F0600F') });

    ['A', 'B'].forEach(function (k, n) {
      var s = { k: k }, g;
      g = s.burner = part('burner' + k); add(g, new T.CylinderGeometry(1.7, 1.95, .5, 40), iron, 0, .25, 0); add(g, new T.CylinderGeometry(.42, .42, 4.6, 28), steel, 0, 2.8, 0); add(g, new T.CylinderGeometry(.62, .62, .9, 28), brass, 0, 1.75, 0); add(g, new T.TubeGeometry(hoseC, 40, .24, 12, false), hoseM);
      s.flame = new T.Group(); s.flame.position.y = 5.1; g.add(s.flame);
      s.f1 = add(s.flame, new T.LatheGeometry(flameP, 28), new T.MeshBasicMaterial({ color: lin('#2F6BFF'), transparent: true, opacity: .5, depthWrite: false })); s.f2 = add(s.flame, new T.LatheGeometry(flameP, 24), new T.MeshBasicMaterial({ color: lin('#BFE6FF'), transparent: true, opacity: .85, depthWrite: false })); s.f2.scale.set(.5, .45, .5); s.f1.renderOrder = 7; s.f2.renderOrder = 8;
      s.glow = add(s.flame, new T.CircleGeometry(1.7, 32), new T.MeshBasicMaterial({ color: lin('#FF9A4A'), transparent: true, opacity: .45, depthWrite: false, side: T.DoubleSide }), 0, GA - .28 - 5.1, 0); s.glow.rotation.x = -Math.PI / 2;
      g = s.tripod = part('tripod' + k); var ring = add(g, new T.TorusGeometry(4.3, .17, 12, 56), iron, 0, GA - .32, 0); ring.rotation.x = Math.PI / 2; [.5, 2.6, 4.7].forEach(function (a) { rod(g, [Math.sin(a) * 4.3, GA - .35, Math.cos(a) * 4.3], [Math.sin(a) * 5.1, 0, Math.cos(a) * 5.1], .17, iron); }); add(g, new T.BoxGeometry(10.6, .12, 10.6), gauzeM, 0, GA - .07, 0);
      g = s.sample = part('sample' + k);
      s.bMat = std('#9AA0A6', .4, .35); s.block = add(g, new T.BoxGeometry(1, 1, 1), s.bMat); s.hole = add(g, new T.CylinderGeometry(.27, .27, .04, 24), K.mats.black);
      s.beaker = new T.Group(); g.add(s.beaker); var wall = add(s.beaker, new T.CylinderGeometry(BR + .12, BR + .12, BH, 56, 1, true), glassM, 0, BH / 2, 0), rim = add(s.beaker, new T.TorusGeometry(BR + .12, .07, 10, 64), edgeM, 0, BH, 0), foot = add(s.beaker, new T.TorusGeometry(BR + .08, .06, 10, 64), edgeM, 0, .08, 0); rim.rotation.x = foot.rotation.x = Math.PI / 2;
      s.lMat = new T.MeshStandardMaterial({ color: lin('#2F93DA'), transparent: true, opacity: .26, roughness: .15, depthWrite: false }); s.tMat = new T.MeshStandardMaterial({ color: lin('#7FC0EC'), transparent: true, opacity: .42, roughness: .05, depthWrite: false, side: T.DoubleSide });
      s.liq = add(s.beaker, new T.CylinderGeometry(BR, BR, 1, 56, 1, true), s.lMat); s.top = add(s.beaker, new T.CircleGeometry(BR, 56), s.tMat); s.top.rotation.x = -Math.PI / 2; s.lid = add(s.beaker, new T.CylinderGeometry(BR + .35, BR + .35, .28, 56), new T.MeshStandardMaterial({ color: lin('#BFD5DE'), transparent: true, opacity: .55, roughness: .1, depthWrite: false }), 0, BH + .1, 0);
      s.face = new T.Group(); s.beaker.add(s.face); [-1, 1].forEach(function (q) { add(s.face, new T.BoxGeometry(.07, BH, .07), edgeM, q * (BR + .12), BH / 2, 0); }); s.marks = add(s.face, new T.CylinderGeometry(BR + .16, BR + .16, BH, 20, 1, true, -.95, .52), new T.MeshBasicMaterial({ map: marksT, transparent: true, depthWrite: false }), 0, BH / 2, 0);
      wall.renderOrder = 5; s.liq.renderOrder = 3; s.top.renderOrder = 4; s.marks.renderOrder = 6; s.beaker.traverse(function (m) { m.userData.glass = true; });
      s.bub = new T.InstancedMesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }), NB); s.bub.frustumCulled = false; s.bub.renderOrder = 4; s.beaker.add(s.bub);
      s.th = thermometer(K, 'thermo' + k);
      g = s.stand = part('stand' + k); add(g, new T.BoxGeometry(5, .3, 3), dk, 0, .15, -8); s.post = add(g, new T.CylinderGeometry(.16, .16, 1, 16), steel, 0, 0, -8); s.arm = new T.Group(); g.add(s.arm); rod(s.arm, [0, 0, -8], [0, 0, .1], .1, steel); add(s.arm, new T.BoxGeometry(.6, .6, .6), dk, 0, 0, -8);
      g = s.lens = part('lens' + k); var cube = new T.BoxGeometry(2 * LENS, 2 * LENS, 2 * LENS); add(g, cube, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .14, depthWrite: false })).renderOrder = 9; s.edge = new T.LineBasicMaterial({ color: '#13232B' }); g.add(new T.LineSegments(new T.EdgesGeometry(cube), s.edge));
      s.pMat = std('#5A8CDC', .35); s.pMat.color = new T.Color(); s.pts = new T.InstancedMesh(new T.SphereGeometry(.6, 22, 16), s.pMat, 27); s.pts.frustumCulled = false; g.add(s.pts);
      s.dots = new T.InstancedMesh(new T.SphereGeometry(.17, 12, 10), dotM, 12); s.dots.frustumCulled = false; s.dots.renderOrder = 9; K.scene.add(s.dots);
      st.push(s);
    });
    K.shadows(); st.forEach(function (s) { s.lens.traverse(function (m) { m.castShadow = false; }); });

    /* w: particle box beside each sample. s (phone): above it */
    function arrange(l) { if (l === lay) return; lay = l; st.forEach(function (s, n) { s.x = l === 's' ? [-7.3, 7.9][n] : [-8.3, 13.6][n]; s.lx = l === 's' ? -4 : -8; s.ly = l === 's' ? 22.7 : 15.6;
      [s.burner, s.tripod, s.sample].forEach(function (g) { g.position.x = s.x; }); s.lens.position.set(s.x + s.lx, s.ly, 0); }); }

    function shape(s, d) {   // only when the substance or the mass changed
      var key = d.name + d.m; if (s.key === key) return; s.key = key; var solid = d.kind === 'solid', a = blockSize(d.name, d.m), m = s.bMat;
      s.block.visible = s.hole.visible = solid; s.beaker.visible = !solid; s.h = solid ? a : 0; s.a = a; s.lev = d.kind === 'liquid' ? beakerLevel(d.name, d.m) : 0;
      if (solid) { var rock = d.name === 'Granite' || d.name === 'Concrete', ice = d.name === 'Ice (solid)'; s.block.scale.set(a, a, a); s.block.position.y = GA + a / 2; m.color.copy(lin(o.color[d.name] || (d.name === 'Concrete' ? '#B5B2AA' : '#A3A9AC'))); m.metalness = rock || ice ? 0 : .35; m.roughness = rock ? .9 : ice ? .12 : .36; m.map = rock ? speck : null; m.transparent = ice; m.opacity = ice ? .72 : 1; m.needsUpdate = true; }
      else { var et = d.name.indexOf('Ethanol') === 0, lq = d.kind === 'liquid'; s.beaker.position.y = GA; s.liq.visible = s.top.visible = lq; s.lid.visible = !lq; if (lq) { s.liq.scale.y = s.lev; s.liq.position.y = s.lev / 2 + .05; s.top.position.y = s.lev + .05; s.lMat.color.copy(lin(et ? '#9DB7C2' : '#2F93DA')); s.lMat.opacity = et ? .2 : .26; s.tMat.color.copy(lin(et ? '#C7DAE2' : '#7FC0EC')); } }
    }
    function pose(now) {
      var t = (o.still ? S.q / 200 : now / 1000), i; S.s.forEach(function (d, n) { shape(st[n], d); });
      var zero = GA + Math.max(2.2, st[0].h + .75, st[1].h + .75), top0 = topY; topY = zero;
      st.forEach(function (s, n) {
        var d = S.s[n], hot = clamp((d.T - 20) / 80, 0, 1), on = S.on && !d.full, solid = d.kind === 'solid', tx = s.x + (solid ? s.a * .2 : 1.9), bulb = GA + (solid ? s.a / 2 : Math.max(.45, Math.min(1.2, s.lev / 2)));
        s.th.g.position.x = tx; s.th.g.position.z = solid ? 0 : .8; var up = s.th.put(bulb, zero, d.T); topY = Math.max(topY, up + 1.2); s.stand.position.x = tx; s.stand.position.z = s.th.g.position.z; s.arm.position.y = up + .1; s.post.scale.y = up + 1; s.post.position.y = (up + 1) / 2;
        s.hole.position.set(s.a * .2, GA + s.a + .01, 0);
        s.flame.visible = on; if (on) { var fl = 1 + .05 * Math.sin(t * 17 + n * 2) + .04 * Math.sin(t * 29 + n); s.f1.scale.set(1 + .04 * Math.sin(t * 23 + n), fl, 1); s.f2.scale.y = .45 * (2 - fl); s.glow.material.opacity = .4 + .08 * Math.sin(t * 13 + n); }
        /* heat: a dot starts for every 50 J from the burner, so both sides always show the same number */
        var c = 0, q = Math.min(S.q, d.qmax), TR = 220; for (i = Math.max(0, Math.ceil((S.q - TR) / JDOT)); i * JDOT <= S.q && c < 12; i++) { if (i * JDOT > d.qmax || S.q === 0) break; var u = (S.q - i * JDOT) / TR, a = i * 2.4, r = .35 + 1.5 * u * u; M4.makeTranslation(s.x + Math.sin(a) * r, 5.4 + (GA - .1 - 5.4) * u, Math.cos(a) * r + .3); s.dots.setMatrixAt(c++, M4); }
        s.dots.count = c; s.dots.visible = on && c > 0; s.dots.instanceMatrix.needsUpdate = true;
        /* small bubbles in hot water, while it is still being heated */
        var nb = d.kind === 'liquid' && on ? Math.round(NB * clamp((d.T - 60) / 40, 0, 1)) : 0; for (i = 0; i < nb; i++) { var v = U[i], y = (t * (.35 + .3 * v[0]) + v[1]) % 1; M4.makeTranslation(Math.sin(v[2]) * 3.6 * v[1], .2 + y * Math.max(.1, s.lev - .3), Math.cos(v[2]) * 3.6 * v[1]); s.bub.setMatrixAt(i, M4); } s.bub.count = nb; s.bub.visible = nb > 0; s.bub.instanceMatrix.needsUpdate = true;
        particles(s, d, t, hot, n);
      });
      if (topY !== top0) K.place();   // taller now: the camera steps back in the same frame
    }
    /* solid: rows, each particle shakes in its place. liquid: close together, no order, they move past each other. gas: far apart, straight lines */
    function particles(s, d, t, hot, n) {
      s.pMat.color.setRGB((90 + 165 * hot) / 255, (140 - 60 * hot) / 255, (220 - 170 * hot) / 255).convertSRGBToLinear(); s.edge.color.set(K.dark ? '#C9DBE2' : '#13232B'); s.marks.material.color.set(K.dark ? '#DCEBF1' : '#1D3A47');
      var dt = clamp(t - (s.pt == null ? t : s.pt), 0, .1); s.pt = t; s.ph = (s.ph || 0) + dt * (1 + hot); var c = 0, i, j, k, A;
      function put(x, y, z) { M4.makeTranslation(x, y, z); s.pts.setMatrixAt(c++, M4); }
      if (d.kind === 'gas') for (i = 0; i < 7; i++) put.apply(null, [0, 1, 2].map(function (q) { var L2 = 2 * (LENS - .62), v = U[i * 3 + q], p = (v[0] * 2 + s.ph * (.35 + .5 * v[1])) % 2; return (p > 1 ? 2 - p : p) * L2 - L2 / 2; }));
      else { var liquid = d.kind === 'liquid'; A = (.03 + .27 * hot) * (liquid ? 1.3 : 1); for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) { var m = c + 1, w = U[m]; if (liquid && m % 9 === 0) { put(99, 99, 99); continue; }
        var x = i * 1.38, y = j * 1.38, z = k * 1.38; if (liquid) { x += (w[0] - .5) * .75 + .32 * Math.sin(s.ph * .7 * w[3] + w[2]); y += (w[1] - .5) * .75 - .1 + .32 * Math.sin(s.ph * .6 * w[3] + w[2] * 2); z += .4 * Math.sin(w[2] * 3) + .32 * Math.cos(s.ph * .65 * w[3] + w[2]); }
        var b = LENS - .62; put(clamp(x + Math.sin(t * (9 + m % 5) + m) * A, -b, b), clamp(y + Math.cos(t * (8 + m % 7) + m * 1.3) * A, -b, b), clamp(z + Math.sin(t * (10 + m % 4) + m * 2.1) * A, -b, b)); } }
      s.pts.count = c; s.pts.instanceMatrix.needsUpdate = true;
    }
    /* the "1 dot = 50 J" note is bottom left on a wide screen: keep label A to its right */
    var key = host.querySelector('.c3-key'); function keyR() { return key && key.offsetTop > K.H / 2 ? key.offsetLeft + key.offsetWidth + 8 : 6; }
    function label() {
      var W = K.W, H = K.H, small = W < 480; st.forEach(function (s, n) { var d = S.s[n], e = tg[n], p = px(s.x, 0, 5), q = small ? 0 : 6, low = H < 330;   // a low picture (phone on its side): the label goes beside the tripod
        e.innerHTML = '<b>' + s.k + ': ' + d.name.replace(/ \((liquid|solid)\)/, '') + '</b>, ' + d.m + ' g<br><span>' + d.T.toFixed(1) + ' °C</span><br><i>q = ' + o.sf(d.q) + ' J' + (d.full ? (small ? '<br>' : ' · ') + 'stopped' : '') + '</i>';
        var w = e.offsetWidth, h = e.offsetHeight, x = low ? (n ? Math.min(W - w - 6, px(s.x + 5.6, 0, 0)[0]) : Math.max(6, px(s.x - 5.6, 0, 0)[0] - w)) : clamp(p[0] - w / 2, n ? W / 2 + 3 : keyR(), n ? W - w - 6 : W / 2 - w - 3), y = clamp(p[1] + q, 60, H - h - 6); e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        var ww = wd[n].offsetWidth, sg = small ? 1 : -1, e1 = px(s.x + s.lx, s.ly + sg * LENS, LENS), e2 = px(s.x + s.lx, s.ly + sg * LENS, -LENS);   // the word: under the box, on a phone above it
        wd[n].style.transform = 'translate(' + ((e1[0] + e2[0] - ww) / 2).toFixed(1) + 'px,' + (small ? Math.min(e1[1], e2[1]) - wd[n].offsetHeight - 3 : Math.max(e1[1], e2[1]) + 4).toFixed(1) + 'px)';
        var f = px(s.x + s.lx + (small ? .4 : LENS), s.ly - LENS * (small ? 1 : .6), 0), to = d.kind === 'solid' ? px(s.x - s.a * .2, GA + s.a * .6, s.a / 2) : px(s.x - 1.6, GA + Math.max(1, s.lev * .55), 1); K.set(lines[n], f[0], f[1], to[0], to[1]); });
    }
    function split(id) { return [id.slice(0, -1), st[id.slice(-1) === 'B' ? 1 : 0]]; }
    function boxes(id) { if (!S || !K.ready || !st[0].key) return null; var a = split(id), s = a[1], x = s.x; return ({ burner: [[x - 1.95, 0, -1, x + 1.95, 7.9, 1]], tripod: [[x - 5.3, 0, 0, x - 2.3, GA - .2, 0], [x + 2.3, 0, 0, x + 5.3, GA - .2, 0]], lens: [null],
      sample: [s.beaker.visible ? [x - BR, GA, 0, x + BR, GA + BH, 0] : [x - s.a / 2, GA, 0, x + s.a / 2, GA + s.a, 0]] }[a[0]] || [null]).map(function (w) { return K.boxOf(id, w); }).filter(Boolean); }
    function at(id) { if (!S || !K.ready || !st[0].key) return null; K.place(); var a = split(id), s = a[1], x = s.x, q = { burner: [x - 1.3, .6, 1.7], tripod: [x + 4.6, 3, 2.4], lens: [x + s.lx - LENS, s.ly + LENS, 0], sample: s.beaker.visible ? [x - BR + .4, GA + BH - 1.6, 0] : [x - s.a / 2, GA + s.a * .7, s.a / 2], thermo: [s.th.g.position.x + 1.5, topY - 2.2, 0] }[a[0]]; return q && px(q[0], q[1], q[2]); }
    var v = K.api; v.draw = function (s) { S = s; K.start(); }; v.boxes = boxes; v.at = at; v.info = function () { return S && st[0].key ? { zero: st[0].th.g.position.y, dots: st.map(function (s) { return s.dots.visible ? s.dots.count : 0; }), a: st.map(function (s) { return s.a; }), lev: st.map(function (s) { return s.lev; }), flame: st.map(function (s) { return s.flame.visible; }) } : null; };
    return v;
  }

  window.Cal3D = make; make.size = size; make.level = levelOf; make.parts = PARTS;
  window.Heat3D = heat3; heat3.size = blockSize; heat3.level = beakerLevel;
})();
