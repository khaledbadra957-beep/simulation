/* hand-input.js — your hand as a controller for the 3-D story labs (sim-kit).
   Uses the same MediaPipe hand tracker as hand-kit.js (the camera labs). Everything runs in the browser:
   the camera picture never leaves the device.
   HandInput.state = { has, x, y, fist, curl, tilt, src: 'cam' | 'mouse' | 'test', lms }
     x, y: where the middle of your palm is, 0..1 across the picture (mirrored, so moving your hand right moves right).
     fist: close your hand to grab, open it to let go (with a gap between the two, so it does not flicker).
   HandInput.start() → Promise (asks for the camera, loads the tracker). HandInput.stop() turns the camera off.
   HandInput.pointer(x, y, down) lets a mouse or finger stand in for the hand. HandInput.feed(landmarks) is for tests. */
(function () {
  'use strict';
  var MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  var HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  var S = { has: false, x: .5, y: .5, fist: false, curl: 2, tilt: 0, src: null, lms: null, seen: 0 };
  var video = null, stream = null, tracker = null, running = false, ef = null, sm = null, ft = 0, subs = [];
  /* One Euro filter (Casiez, Roussel and Vogel 2012), the same settings as hand-kit.js */
  function euro(f, x, dt, mc, beta) {
    if (f.x == null) { f.x = x; f.dx = 0; return x; }
    var ad = 1 / (1 + 1 / (2 * Math.PI * dt)), d = (x - f.x) / dt; f.dx += (d - f.dx) * ad;
    var fc = mc + beta * Math.abs(f.dx), a = 1 / (1 + 1 / (2 * Math.PI * fc * dt)); f.x += (x - f.x) * a; return f.x;
  }
  function smooth(lms, now) {
    var dt = Math.max(.008, Math.min(.1, (now - (ft || now - 33)) / 1000)); if (!sm || now - S.seen > 300) { ef = []; sm = []; for (var i = 0; i < 21; i++) { ef.push([{}, {}]); sm.push({ x: 0, y: 0 }); } } ft = now;
    for (var j = 0; j < 21; j++) { sm[j].x = euro(ef[j][0], lms[j].x, dt, 1.2, 9); sm[j].y = euro(ef[j][1], lms[j].y, dt, 1.2, 9); }
    return sm;
  }
  function emit() { for (var i = 0; i < subs.length; i++) try { subs[i](S); } catch (e) { } }
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  function feed(raw, now, src) {
    now = now || performance.now();
    if (!raw) { if (S.has && S.src !== 'mouse' && now - S.seen > 450) { S.has = false; S.fist = false; S.lms = null; emit(); } return; }
    var l = smooth(raw, now); S.lms = l; S.seen = now; S.has = true; S.src = src || 'cam';
    var A = video && video.videoWidth ? video.videoWidth / video.videoHeight : 16 / 9, px = function (i) { return (1 - l[i].x) * A; }, py = function (i) { return l[i].y; };
    var tx = 0, ty = 0; [0, 5, 9, 13, 17].forEach(function (i) { tx += 1 - l[i].x; ty += l[i].y; }); tx /= 5; ty /= 5;
    var REACH = 1.35; S.x = clamp(.5 + (tx - .5) * REACH); S.y = clamp(.5 + (ty - .5) * REACH);
    /* how open the hand is: fingertip-to-wrist over knuckle-to-wrist. About 1.9 open, about 1.1 for a fist */
    var curl = 0; [[8, 5], [12, 9], [16, 13], [20, 17]].forEach(function (f) { curl += Math.hypot(px(f[0]) - px(0), py(f[0]) - py(0)) / (Math.hypot(px(f[1]) - px(0), py(f[1]) - py(0)) || 1); });
    S.curl = curl / 4; S.fist = S.fist ? S.curl < 1.5 : S.curl < 1.3;
    S.tilt = Math.atan2(px(9) - px(0), py(0) - py(9));
    emit();
  }
  function pointer(x, y, down) { S.src = 'mouse'; S.has = true; S.x = clamp(x); S.y = clamp(y); S.fist = !!down; S.lms = null; S.seen = performance.now(); emit(); }
  async function start() {
    if (running) return 'on';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser will not give this page a camera.');
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 540 } }, audio: false });
    video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.srcObject = stream; await video.play();
    var vision = await import(MP + '/vision_bundle.mjs'), files = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
    var mk = function (d) { return vision.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: HAND_MODEL, delegate: d }, runningMode: 'VIDEO', numHands: 1 }); };
    try { tracker = await mk('GPU'); } catch (e) { tracker = await mk('CPU'); }
    running = true; var last = -1;
    (function tick() { if (!running) return; requestAnimationFrame(tick); if (video.readyState < 2 || video.currentTime === last) return; last = video.currentTime;
      var now = performance.now(); try { var r = tracker.detectForVideo(video, now), l = r.landmarks && r.landmarks[0]; feed(l || null, now, 'cam'); } catch (e) { } })();
    return 'on';
  }
  function stop() { running = false; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; if (tracker && tracker.close) try { tracker.close(); } catch (e) { } tracker = null; video = null; S.has = false; S.fist = false; S.lms = null; emit(); }
  window.HandInput = { state: S, start: start, stop: stop, pointer: pointer, feed: function (l, now) { feed(l, now, 'test'); }, on: function (f) { subs.push(f); }, get video() { return video; }, get running() { return running; } };
})();
