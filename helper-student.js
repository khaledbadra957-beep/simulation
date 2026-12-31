/* The two student helpers, Sami and Noura: flat drawings (SVG) with a big head, like an emoji. Used by helper.js. No library, no WebGL.
   HelperStudent.create(box, who) → { set(who), pose(name, angle), talk(0..1), look(x, y), ride(name), draw(seconds, dt), moving(), blinkIn(), skip(s) }
   Poses: rest, wave, point (angle: 0 = straight down, +90° = to the right of the screen), press, hang.
   Rides: 'chute' (physics: a parachute), 'bubble' (chemistry: a bubble from a flask), '' (none).
   HelperStudent.face(who) → the head alone, as SVG text (for buttons). */
(function () {
  'use strict';
  var SKIN = { sami: ['#F2C39B', '#E3A577'], noura: ['#F7D0AE', '#E8B089'] }, n = 0;
  function head(who, u) {
    var boy = who === 'sami', s = SKIN[who], hair = '#3A2A24';
    return (boy ? '' : '<path d="M85 121c-34 0-52 24-52 55 0 24 8 41 20 52h64c12-11 20-28 20-52 0-31-18-55-52-55z" fill="#2B8AA3"/><path d="M53 228c9 9 20 12 32 12s23-3 32-12l-6-14H59z" fill="#237489"/>') +
      (boy ? '<ellipse cx="39" cy="184" rx="8" ry="10" fill="' + s[1] + '"/><ellipse cx="131" cy="184" rx="8" ry="10" fill="' + s[1] + '"/>' : '') +
      '<path d="' + (boy ? 'M85 131c-29 0-45 20-45 48 0 30 20 49 45 49s45-19 45-49c0-28-16-48-45-48z' : 'M85 139c-26 0-40 17-40 41 0 27 18 45 40 45s40-18 40-45c0-24-14-41-40-41z') + '" fill="url(#hs' + u + ')"/>' +
      (boy ? '<path d="M37 180c-6-36 14-60 47-60 36 0 56 24 49 60-3-11-7-18-13-23-10 5-24 6-36 2-9 5-22 6-32 3-8 4-13 10-15 18z" fill="' + hair + '"/><path d="M62 128c10-9 34-11 47-1-14-3-32-2-47 1z" fill="#5A443A"/>'
        : '<path d="M45 176c1-24 15-37 40-37s39 13 40 37c-7-16-20-24-40-24s-33 8-40 24z" fill="#237489"/><path d="M41 160c6-20 22-31 44-31" fill="none" stroke="#5FB4C8" stroke-width="4" stroke-linecap="round" opacity=".7"/>') +
      '<ellipse cx="56" cy="201" rx="8.5" ry="5.5" fill="#F0836B" opacity=".42"/><ellipse cx="114" cy="201" rx="8.5" ry="5.5" fill="#F0836B" opacity=".42"/>' +
      '<g data-b><path d="M58 169q9-6 17-2M95 167q9-4 17 2" fill="none" stroke="' + hair + '" stroke-width="3.6" stroke-linecap="round"/></g>' +
      '<g data-e><g data-l><ellipse cx="67" cy="184" rx="7.2" ry="9" fill="#2A1D1A"/><ellipse cx="103" cy="184" rx="7.2" ry="9" fill="#2A1D1A"/><circle cx="69.6" cy="180.3" r="2.9" fill="#fff"/><circle cx="105.6" cy="180.3" r="2.9" fill="#fff"/><circle cx="64.8" cy="188" r="1.5" fill="#fff" opacity=".8"/><circle cx="100.8" cy="188" r="1.5" fill="#fff" opacity=".8"/></g></g>' +
      (boy ? '' : '<path d="M59 178l-4.5-3M111 178l4.5-3" stroke="#2A1D1A" stroke-width="2.6" stroke-linecap="round"/>') +
      '<path d="M82 196q3 3 6 0" fill="none" stroke="' + s[1] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path data-s d="M73 205q12 11 24 0" fill="none" stroke="#7A2F2A" stroke-width="3.6" stroke-linecap="round"/>' +
      '<g data-m style="display:none"><ellipse cx="85" cy="209" rx="9" ry="8" fill="#7A2F2A"/><ellipse cx="85" cy="213.5" rx="5.5" ry="3.2" fill="#F0836B"/></g>';
  }
  function defs(who, u) { return '<defs><radialGradient id="hs' + u + '" cx=".42" cy=".36" r=".75"><stop offset=".45" stop-color="' + SKIN[who][0] + '"/><stop offset="1" stop-color="' + SKIN[who][1] + '"/></radialGradient></defs>'; }
  function face(who) { var u = 'f' + (++n); return '<svg viewBox="28 116 114 116" aria-hidden="true">' + defs(who, u) + head(who, u) + '</svg>'; }
  function arm(side, who) {   // drawn hanging down from the shoulder at 0,0
    return '<g data-a="' + side + '"><path d="M0 0v18" stroke="#CFDBE0" stroke-width="15" stroke-linecap="round"/><path d="M0 0v18" stroke="#fff" stroke-width="12.5" stroke-linecap="round"/><path data-f d="M0 28v11" stroke="' + SKIN[who][0] + '" stroke-width="5" stroke-linecap="round" style="display:none"/><circle cy="28" r="6.8" fill="' + SKIN[who][0] + '" stroke="' + SKIN[who][1] + '" stroke-width="1"/></g>';
  }
  function whole(who, u) {
    return '<svg viewBox="0 0 170 283" aria-hidden="true">' + defs(who, u) +
      '<g data-chute><path d="M20 78 72 232M52 84 78 230M118 84 92 230M150 78 98 232" stroke="#8FA3AC" stroke-width="1.6"/><path d="M12 78C14 26 48 4 85 4s71 22 73 74c-9-9-22-9-30 0-9-9-27-9-43 0-16-9-34-9-43 0-8-9-21-9-30 0z" fill="#fff"/><path d="M12 78C14 26 48 4 85 4 58 18 43 44 42 78c-8-9-21-9-30 0zM128 78c-1-34-16-60-43-74 37 0 71 22 73 74-9-9-22-9-30 0z" fill="#2B8AA3"/><path d="M85 4v74" stroke="#D7E3E8" stroke-width="1.5"/></g>' +
      '<g data-fig><path d="M74 256v17M96 256v17" stroke="#33434C" stroke-width="13" stroke-linecap="round"/><path d="M66 278q0-7 9-7t8 7zM87 278q0-7 9-7t8 7z" fill="#C9553A"/>' +
      '<path d="M61 236q24-11 48 0l6 27q-30 8-60 0z" fill="#0F7FA0"/><path d="M62 233q-9 6-11 32 13 5 25 5l2-40zM108 233q9 6 11 32-13 5-25 5l-2-40z" fill="#fff" stroke="#CFDBE0" stroke-width="1.5"/><path d="M103 248h9v7h-9z" fill="#E6EEF1"/><path d="M106 243v8" stroke="#C9553A" stroke-width="2.4" stroke-linecap="round"/>' +
      arm('l', who) + arm('r', who) + '<g data-h>' + head(who, u) + '</g></g>' +
      '<g data-bubble><circle cx="85" cy="200" r="80" fill="#8ED3E6" fill-opacity=".13" stroke="#4FA9C2" stroke-width="2.5"/><path d="M29 176a60 60 0 0 1 32-36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/><circle cx="131" cy="246" r="4.5" fill="#fff" opacity=".8"/></g></svg>';
  }
  function create(box, who) {
    var q = {}, P = { n: 'rest', a: 0 }, ride = '', rideNow = 0, talk = 0, lx = 0, ly = 0, ex = 0, ey = 0, L = 0.3, R = -0.3, next = 2.4, blink = 0, busy = false, t = 0;
    function build(w) { who = w; box.innerHTML = whole(w, 'w' + (++n)); ['[data-chute]', '[data-bubble]', '[data-fig]', '[data-h]', '[data-b]', '[data-e]', '[data-l]', '[data-s]', '[data-m]', '[data-a=l]', '[data-a=r]'].forEach(function (s) { q[s.replace(/\[data-|\]/g, '')] = box.querySelector(s); }); }
    build(who);
    function ease(v, to, k) { var d = to - v; if (Math.abs(d) > 0.004) { busy = true; return v + d * k; } return to; }
    return {
      set: build, resize: function () { }, ride: function (r) { if (r) ride = r; P.ride = r ? 1 : 0; }, pose: function (p, a) { P.n = p; P.a = a || 0; }, talk: function (v) { talk = v; }, look: function (x, y) { lx = Math.max(-1, Math.min(1, x)); ly = Math.max(-1, Math.min(1, y)); },
      moving: function () { return busy; }, blinkIn: function () { return Math.max(0, next); }, skip: function (s) { next -= s; },
      draw: function (now, dt) {
        t = now; busy = false; var k = 1 - Math.exp(-dt * 11), l = 0.28, r = -0.28, tilt = 0, bob = 0, fing = 0;   // l, r: the arms, in radians away from straight down (+ = to the right of the screen)
        if (P.n === 'wave') { r = 2.02 + Math.sin(now * 9) * 0.28; tilt = 0.05; busy = true; }
        else if (P.n === 'point' || P.n === 'press') { var a = P.a, on = a >= 0, reach = Math.max(0.35, Math.abs(a)) + (P.n === 'press' ? Math.sin(now * 8) * 0.12 : 0); if (on) r = reach; else l = -reach; fing = on ? 1 : -1; tilt = (on ? 1 : -1) * 0.06; }
        else if (P.n === 'hang') { l = -2.2; r = 2.2; tilt = Math.sin(now * 2.2) * 0.06; busy = true; }
        L = ease(L, l === 0.28 ? -0.22 : l, k); R = ease(R, r === -0.28 ? 0.22 : r, k);
        q['a=l'].setAttribute('transform', 'translate(62 243) rotate(' + (-L * 57.3).toFixed(1) + ')'); q['a=r'].setAttribute('transform', 'translate(108 243) rotate(' + (-R * 57.3).toFixed(1) + ')');
        q['a=l'].querySelector('[data-f]').style.display = fing < 0 ? '' : 'none'; q['a=r'].querySelector('[data-f]').style.display = fing > 0 ? '' : 'none';
        ex = ease(ex, lx, k); ey = ease(ey, ly, k); q.l.setAttribute('transform', 'translate(' + (ex * 3.6).toFixed(2) + ' ' + (ey * 3).toFixed(2) + ')');
        next -= dt; if (next < 0) { blink = 0.16; next = 2.6 + (Math.sin(now * 7.3) + 1) * 1.6; } if (blink > 0) { blink -= dt; busy = true; }
        var sy = blink > 0 ? Math.max(0.08, Math.abs(blink - 0.08) / 0.08) : 1; q.e.setAttribute('transform', 'translate(0 ' + (184 * (1 - sy)).toFixed(2) + ') scale(1 ' + sy.toFixed(3) + ')');
        var open = talk > 0.12; q.s.style.display = open ? 'none' : ''; q.m.style.display = open ? '' : 'none'; if (open) { bob = -talk * 1.6; q.m.setAttribute('transform', 'translate(0 ' + (207 * (1 - (0.3 + talk * 0.8))).toFixed(2) + ') scale(1 ' + (0.3 + talk * 0.8).toFixed(3) + ')'); }
        q.b.setAttribute('transform', 'translate(0 ' + (open ? -talk * 2.4 : 0).toFixed(2) + ')'); q.h.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ') rotate(' + ((tilt + ex * 0.05) * 57.3).toFixed(2) + ' 85 230)');
        rideNow = ease(rideNow, P.ride ? 1 : 0, 1 - Math.exp(-dt * 7)); var c = ride === 'chute' ? rideNow : 0, u = ride === 'bubble' ? rideNow : 0, w = Math.sin(now * 2.1) * 3 * rideNow;
        q.chute.style.display = c > 0.02 ? '' : 'none'; q.chute.setAttribute('transform', 'translate(' + (85 * (1 - c)).toFixed(1) + ' ' + (228 * (1 - c)).toFixed(1) + ') scale(' + c.toFixed(3) + ')'); q.chute.style.opacity = Math.min(1, c * 1.6);
        var pop = P.ride ? u : 1 + (1 - u) * 0.25; q.bubble.style.display = u > 0.02 ? '' : 'none'; q.bubble.style.opacity = P.ride ? 1 : u; q.bubble.setAttribute('transform', 'translate(' + (85 * (1 - pop)).toFixed(1) + ' ' + (200 * (1 - pop)).toFixed(1) + ') scale(' + pop.toFixed(3) + ')');
        box.firstChild.style.transform = w ? 'rotate(' + w.toFixed(2) + 'deg)' : '';
      }
    };
  }
  window.HelperStudent = { create: create, face: face };
})();
