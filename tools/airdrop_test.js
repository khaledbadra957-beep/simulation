/* Check the physics of the AirDrop lab against exact answers from the textbook, with random numbers.
     node tools/airdrop_test.js            prints the largest error of each check; ends with exit code 1 if one is too big */
const P = require('../airdrop-physics.js');
let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed - 1) / 2147483646; };
let bad = 0;
function check(name, limit, n, one) {
  let worst = 0, what = ''; const t0 = Date.now();
  for (let i = 0; i < n; i++) { const r = one(i); for (const [got, want, scale] of r.list) { const e = Math.abs(got - want) / Math.max(scale || 0, Math.abs(want), 1e-9); if (!(e <= worst)) { worst = isNaN(e) ? Infinity : e; what = JSON.stringify(r.s) + ` got ${got} want ${want}`; } } }
  const ok = worst <= limit; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'BAD '} ${name}: largest error ${(worst * 100).toExponential(1)} % in ${n} drops (${Date.now() - t0} ms)${ok ? '' : '\n     ' + what}`);
}
const any = () => ({ g: rnd(.5, 30), rho: rnd(.02, 2), w: rnd(-50, 50), v0: rnd(0, 150), h0: rnd(10, 1000), m: rnd(1, 200), D: rnd(.5, 15), Cd: rnd(.2, 2.5), openAt: rnd(0, 15) });

check('No air: t = √(2h/g), x = v·t, v² = v₀² + 2gh', 1e-6, 400, () => { const s = { ...any(), rho: 0 }, r = P.solve(s), t = Math.sqrt(2 * s.h0 / s.g); return { s, list: [[r.end, t], [r.x, s.v0 * t, 1], [r.v, Math.sqrt(s.v0 ** 2 + 2 * s.g * s.h0)], [r.maxF, 0, 1]] }; });
check('No air, half way in time: h = h₀ − ½gt², v_y = −gt', 1e-6, 200, () => { const s = { ...any(), rho: 0 }, r = P.solve(s), t = r.end / 2, o = P.at(r, t); return { s, list: [[o.h, s.h0 - s.g * t * t / 2], [o.vy, -s.g * t]] }; });
check('Straight down with drag: v = v_t·tanh(gt/v_t), t = v_t/g·arcosh(e^(gh/v_t²))', 1e-5, 400, () => {
  const s = { ...any(), w: 0, v0: 0, openAt: null }, r = P.solve(s), vt = r.vtBox, z = s.g * s.h0 / vt / vt, T = vt / s.g * (z > 300 ? z + Math.log(2) : Math.acosh(Math.exp(z))), t = T * rnd(.1, .9), o = P.at(r, t);
  const lc = x => x > 30 ? x - Math.log(2) : Math.log(Math.cosh(x)); return { s, list: [[r.end, T], [r.v, vt * Math.tanh(s.g * T / vt)], [o.v, vt * Math.tanh(s.g * t / vt)], [o.h, s.h0 - vt * vt / s.g * lc(s.g * t / vt), 1]] }; });
check('Terminal velocity v_t = √(2mg/(ρC_dA)), parachute alone', 1e-5, 300, () => { const s = { ...any(), box: false, openAt: 0, v0: 60, h0: 1000, D: rnd(3, 15), Cd: rnd(.8, 2.5), rho: rnd(.8, 2), m: rnd(1, 100) }, r = P.solve(s), A = Math.PI * s.D ** 2 / 4, vt = Math.sqrt(2 * s.m * s.g / (s.rho * s.Cd * A)); return { s, list: [[-r.vy, vt], [r.vt, vt], [r.vx, s.w, 1]] }; });
check('No gravity: v = v₀/(1 + kv₀t), x = ln(1 + kv₀t)/k, and it never lands', 1e-5, 200, () => { const s = { ...any(), g: 0, w: 0, v0: rnd(1, 150), openAt: null }, r = P.solve(s), k = r.c.kBox / s.m, t = rnd(1, 110), o = P.at(r, t); return { s, list: [[o.v, s.v0 / (1 + k * s.v0 * t)], [o.x, Math.log(1 + k * s.v0 * t) / k], [o.h, s.h0], [r.landed ? 1 : 0, 0, 1]] }; });
check('No gravity and no air: constant velocity', 1e-9, 50, () => { const s = { ...any(), g: 0, rho: 0 }, r = P.solve(s), o = P.at(r, 50); return { s, list: [[o.x, s.v0 * 50, 1], [o.v, s.v0, 1], [o.h, s.h0]] }; });
check('Only the velocity relative to the air counts: wind w = the same drop in still air + w·t', 2e-5, 300, () => { const s = any(), a = P.solve(s), b = P.solve({ ...s, v0: s.v0 - s.w, w: 0 }); return { s, list: [[a.end, b.end], [a.x, b.x + s.w * b.end, 10], [a.vy, b.vy], [a.vx, b.vx + s.w, 1], [a.maxF, b.maxF]] }; });
check('Energy: what the crate loses = the work done against the drag', 5e-4, 120, () => { const s = { ...any(), w: 0 }, r = P.solve(s); let W = 0; for (let i = 1; i < r.T.length; i++) { const a = r.T[i - 1], h = r.T[i] - a; if (!h) continue; const p = [0, .5, 1].map(f => { const o = P.at(r, a + h * f); return -(o.Fx * o.vx + o.Fy * o.vy); }); W += h / 6 * (p[0] + 4 * p[1] + p[2]); } const e0 = P.at(r, 0).E, e1 = P.at(r, r.end).E; return { s, list: [[e0 - W, e1, e0]] }; });
check('The parachute fills over 8 diameters of air (or in 10 s)', 1e-3, 200, () => { const s = { ...any(), h0: 1000, openAt: 1, v0: 80, w: 0 }, r = P.solve(s); if (r.tFull == null) return { s, list: [] }; let d = 0; for (let i = 1; i < r.T.length && r.T[i] <= r.tFull + 1e-9; i++) if (r.T[i - 1] >= r.tOpen - 1e-9) { const a = r.T[i - 1], h = r.T[i] - a, v = [0, .5, 1].map(f => Math.max(P.at(r, a + h * f).vr, .8 * s.D)); d += h / 6 * (v[0] + 4 * v[1] + v[2]); } return { s, list: [[d, 8 * s.D]] }; });

/* a second, much simpler program (small equal steps, written again from the formulas) must give the same landing */
check('A second, independent program lands at the same place and time', 1e-3, 24, () => {
  const s = { ...any(), h0: rnd(50, 600), rho: rnd(.4, 1.5), m: rnd(20, 200), D: rnd(1, 7), openAt: rnd(0, 6) }, r = P.solve(s), h = 1 / 4000, A = Math.PI * s.D ** 2 / 4; let x = 0, y = s.h0, vx = s.v0, vy = 0, u = 0, t = 0;
  const acc = (vx, vy, u) => { const rx = vx - s.w, v = Math.hypot(rx, vy), F = .5 * s.rho * (1.05 * .64 + s.Cd * A * u * u) * v; return [-F * rx / s.m, -s.g - F * vy / s.m, v]; };
  for (; y > 0 && t < 400; t += h) { const a = acc(vx, vy, u), mx = vx + a[0] * h / 2, my = vy + a[1] * h / 2, on = t >= s.openAt ? 1 : 0, um = Math.min(1, u + on * Math.max(.1, a[2] / (8 * s.D)) * h / 2), b = acc(mx, my, um); x += mx * h; y += my * h; vx += b[0] * h; vy += b[1] * h; u = Math.min(1, u + on * Math.max(.1, b[2] / (8 * s.D)) * h); }
  return { s, list: [[r.end, t, 1], [r.x, x, 50], [r.vy, vy, 1]] }; });

/* every corner of the sliders: always a finite answer, never too slow */
let n = 0, slow = 0, most = 0, steps = 0; const lim = { g: [0, .1, 9.8, 30], rho: [0, .02, 1.2, 2, 65], w: [-50, 0, 50], v0: [0, 150], h0: [10, 1000], m: [1, 200], D: [0, .5, 15], Cd: [0, 2.5], openAt: [0, 15, null] };
const keys = Object.keys(lim), go = (i, s) => { if (i === keys.length) { const t0 = performance.now(), r = P.solve(s), ms = performance.now() - t0, o = P.at(r, r.end * .37), fine = [r.end, r.x, r.v, r.maxF, o.x, o.h, o.vx, o.vy, o.Fd, o.E].every(isFinite) && (s.g === 0 ? !r.landed : r.landed) && o.u >= 0 && o.u <= 1 && o.h <= s.h0 + 1e-6; n++; slow = Math.max(slow, ms); steps = Math.max(steps, r.T.length); most = Math.max(most, r.end); if (!fine) { bad++; if (bad < 6) console.log('BAD  corner', JSON.stringify(s), r.landed, r.end, r.x, r.v); } return; } for (const v of lim[keys[i]]) go(i + 1, { ...s, [keys[i]]: v }); };
go(0, {}); console.log(`${bad ? '    ' : 'ok  '} ${n} corners of the sliders: always a finite answer. Slowest ${slow.toFixed(0)} ms, most steps ${steps}, longest fall ${(most / 3600).toFixed(1)} h`);
const d = P.solve({ g: 9.8, rho: 1.2, w: 5, v0: 60, h0: 200, m: 100, D: 6, Cd: 1.5, openAt: 2 }); console.log(`     the first drop of the lab: lands after ${d.end.toFixed(2)} s at ${d.x.toFixed(1)} m, ${d.v.toFixed(2)} m/s, v_t ${d.vt.toFixed(2)} m/s, largest drag ${d.maxF.toFixed(0)} N, full at ${d.tFull.toFixed(2)} s, ${d.T.length} steps`);
console.log(bad ? `\n${bad} problem(s)` : '\nAll checks passed.'); process.exit(bad ? 1 : 0);
