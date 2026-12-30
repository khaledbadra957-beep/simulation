/* Makes two files from the solver labs:
   - ex-catalog.js: the names of the labs and their kinds of exercise
   - ex-guide.js: the instructions that "Fill from text" (ex-read.js) copies for an AI app
   - solve-kinds.js: every kind of exercise with its equations, for solver.html (the floating x=? icon in every lab)
   They list every kind of exercise in the solver labs, straight from the lab sources, so they are never out of date.
   Run after any change to the kinds, options or quantities of a solver lab:   node tools/ex_catalog.js
   Check only (exit code 1 if one of them is old):                             node tools/ex_catalog.js --check
   Chemistry and the newer physics topics have no lab of their own: their kinds are in labsrc/solver/<topic>.js, with sub: 'chem' or 'phys' in LABS.
   A new solver lab: add one line to LABS (topic = its short name in solver.html) and load ex-read.js in its page. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + path.sep;
const LABS = [
  { id: 'motion', topic: ['Motion', 'الحركة'], page: 'motion-graphs-lab', src: 'motion', en: 'Motion Graphs', ar: 'الرسوم البيانية للحركة', about: 'motion in a straight line, free fall, stopping, two objects meeting, trips in parts' },
  { id: 'forces', topic: ['Forces', 'القوى'], page: 'forces-lab', src: 'forces', en: 'Forces', ar: 'القوى', about: 'net force, elevators, ropes and rockets, weight, air resistance, joined objects, action and reaction' },
  { id: 'ramp', topic: ['Ramps and friction', 'السطح المائل والاحتكاك'], page: 'ramp-friction-lab', src: 'ramp', en: 'Ramp and Friction', ar: 'السطح المائل والاحتكاك', about: 'friction on a floor, ramps, a ramp with a pulley, adding vectors, objects hanging from two ropes' },
  { id: 'projectile', topic: ['Projectiles and circles', 'المقذوفات والدوران'], page: 'projectile-circular-lab', src: 'proj', en: 'Projectiles and Circular Motion', ar: 'المقذوفات والحركة الدائرية', about: 'thrown objects, motion in a circle, relative velocity, a boat in a river' },
  { id: 'power', topic: ['Circuits', 'الدوائر الكهربائية'], page: 'power-circuits-lab', src: 'power', en: 'Electric Power and Household Circuits', ar: 'القدرة الكهربائية والدوائر المنزلية', about: 'Ohm\'s law, power, energy and cost, resistors in series and parallel, real batteries, two batteries, wires, capacitors, RC and RL circuits' },
  { id: 'momentum', topic: ['Momentum', 'الزخم'], page: 'momentum-lab', src: 'mom', en: 'Momentum and Collisions', ar: 'الزخم والتصادمات', about: 'momentum and kinetic energy of an object, impulse, a turn or a bounce at an angle, rockets and jets, collisions and explosions on a line or in a plane, a collision followed by a swing, a slide, a spring or a fall, spinning objects, centre of mass' },
  /* more physics: these topics have no lab picture yet. Their kinds are in labsrc/solver/<src>.js and they open in solver.html */
  { id: 'torque', sub: 'phys', topic: ['Torque and turning', 'العزم والدوران'], src: 'solver/torque', about: 'torque, seesaws and balance, a board on two supports, angular velocity and acceleration, wheels, moment of inertia, rolling' },
  { id: 'work', sub: 'phys', topic: ['Energy and machines', 'الطاقة والآلات'], src: 'solver/work', about: 'work, power, kinetic and potential energy, conservation of energy, springs, simple machines, efficiency' },
  { id: 'gravity', sub: 'phys', topic: ['Gravitation', 'الجاذبية'], src: 'solver/gravity', about: 'force of gravity between two masses, g on or above a planet, satellites, orbits, Kepler' },
  { id: 'fluids', sub: 'phys', topic: ['Fluids and solids', 'الموائع والمواد الصلبة'], src: 'solver/fluids', about: 'pressure, depth in a liquid, hydraulic lift, buoyancy, flow in a pipe, Bernoulli, density, thermal expansion, stretching a wire' },
  { id: 'heat', sub: 'phys', topic: ['Heat', 'الحرارة'], src: 'solver/heat', about: 'heat in kilograms: specific heat, mixing, melting and boiling, ice to steam, first law, heat engines, refrigerators, entropy, conduction, temperature scales' },
  { id: 'waves', sub: 'phys', topic: ['Waves and sound', 'الموجات والصوت'], src: 'solver/waves', about: 'speed of a wave, echo, mass on a spring, pendulum, strings, pipes, resonance tube, Doppler effect, beats, decibels' },
  { id: 'optics', sub: 'phys', topic: ['Light', 'الضوء'], src: 'solver/optics', about: 'curved mirrors, lenses, refraction, critical angle, speed of light in a medium, lamps, polarizing filters, double slit, grating, single slit, thin films, Rayleigh, Doppler shift of light' },
  { id: 'fields', sub: 'phys', topic: ['Electric and magnetic fields', 'المجالات الكهربائية والمغناطيسية'], src: 'solver/fields', about: 'Coulomb, three charges, electric field, voltage between plates, Millikan, magnetic force on a wire or a charge, field of a wire or coil, induced EMF, Faraday, AC generator, transformer' },
  { id: 'quantum', sub: 'phys', topic: ['Modern physics', 'الفيزياء الحديثة'], src: 'solver/quantum', about: 'photoelectric effect, photons, de Broglie waves, Bohr atom, X-ray tube, Compton, mass and energy, relativity, diodes and transistors' },
  /* chemistry: these topics have no lab picture. Their kinds are in labsrc/solver/<src>.js and they open in solver.html */
  { id: 'moles', sub: 'chem', topic: ['Moles and formulas', 'المولات والصيغ'], src: 'solver/moles', about: 'moles, mass, particles, gas volume at STP, percent composition, empirical and molecular formulas, hydrates, oxidation numbers' },
  { id: 'reactions', sub: 'chem', topic: ['Reactions', 'التفاعلات'], src: 'solver/reactions', about: 'stoichiometry, limiting reactant, percent yield, balancing' },
  { id: 'gas', sub: 'chem', topic: ['Gases', 'الغازات'], src: 'solver/gas', about: 'PV = nRT, Boyle, Charles, Gay-Lussac, combined gas law, Dalton, Graham' },
  { id: 'solutions', sub: 'chem', topic: ['Solutions', 'المحاليل'], src: 'solver/solutions', about: 'molarity, dilution, percent, ppm, molality, mole fraction, boiling and freezing points, osmotic pressure, Henry' },
  { id: 'acids', sub: 'chem', topic: ['Acids and pH', 'الأحماض و pH'], src: 'solver/acids', about: 'pH, pOH, strong and weak acids and bases, titration, buffers' },
  { id: 'energy', sub: 'chem', topic: ['Heat and energy', 'الحرارة والطاقة'], src: 'solver/energy', about: 'specific heat, calorimeter, melting and boiling, heating curve, heat of reaction, Hess, bond energies, entropy, free energy' },
  { id: 'rates', sub: 'chem', topic: ['Reaction rates', 'سرعة التفاعل'], src: 'solver/rates', about: 'average rate, rate laws, order, molarity and time, half-life of a reaction, activation energy' },
  { id: 'equilibrium', sub: 'chem', topic: ['Equilibrium', 'الاتزان'], src: 'solver/equilibrium', about: 'K, Q, ICE tables, K_p, K_sp, common ion' },
  { id: 'electro', sub: 'chem', topic: ['Electrochemistry', 'الكيمياء الكهربائية'], src: 'solver/electro', about: 'cell voltage, free energy, Nernst equation, electrolysis and plating' },
  { id: 'atoms', sub: 'chem', topic: ['Atoms and nuclei', 'الذرات والأنوية'], src: 'solver/atoms', about: 'protons and neutrons, isotopes, light and photons, hydrogen levels, radioactive half-life, binding energy, nuclear equations' }
];
LABS.forEach(l => { if (l.sub) { l.page = 'solver'; l.en = l.topic[0]; l.ar = l.topic[1]; } });
global.window = global; global.document = {}; global.innerWidth = 1200; const load = f => (0, eval)(fs.readFileSync(ROOT + f, 'utf8')); load('solve-kit.js'); load('solve-phys.js'); load('solve-chem.js');
const nums = t => (String(t).match(/\d+(?:[.,]\d+)?/g) || []).map(Number);

function source(lab) {
  const s = fs.readFileSync(ROOT + 'labsrc/' + lab.src + (lab.sub ? '.js' : '/lab.js'), 'utf8'), a = s.indexOf('/* ======================= YOUR EXERCISE'), e = ['/* THE PICTURE', '/* The scene that plays'].map(m => s.indexOf(m, a)).filter(i => i > 0)[0];
  if (a < 0 || !e) throw new Error('No exercise part found in labsrc/' + lab.src);
  return s.slice(a, e);
}
const kinds = lab => (0, eval)('(()=>{' + source(lab) + ';return EXK})()');
/* options as {id, name, list:[[value, name, preset]], def}; an option for each part of a trip becomes p1, p2, … */
const options = k => (k.opts || []).flatMap(o => o.inPart ? [1, 2, 3, 4].map(p => ({ id: o.id + p, name: 'Part ' + p, list: o.list(p), def: o.def(p) })) : o.text ? [{ id: o.id, name: o.name.en, text: true, list: [[o.def, { en: 'text' }]], def: o.def }] : [{ id: o.id, name: o.name.en, list: o.list, def: o.def || o.list[0][0], if: o.if }]);

function describe(lab, k) {
  const O = options(k), out = [], seen = new Map(); let combos = [{}];
  O.forEach(o => { combos = combos.flatMap(c => o.list.map(x => ({ ...c, [o.id]: x[0] }))); }); if (combos.length > 4000) throw new Error('Too many choices in ' + k.id);
  const sets = combos.map(c => ({ c, vars: (k.setup ? k.setup(c) : k).vars }));
  sets.forEach(({ c, vars }) => vars.forEach(v => { const x = seen.get(v.id) || { v, names: [], at: [] }; if (!x.names.includes(v.n.en)) x.names.push(v.n.en); x.at.push(c); seen.set(v.id, x); }));
  const when = x => { if (x.at.length === combos.length) return ''; let need = ''; for (const o of O) { const yes = o.list.map(l => l[0]).filter(l => x.at.some(c => c[o.id] === l)); if (yes.length < o.list.length && combos.filter(c => yes.includes(c[o.id])).length === x.at.length) return ', only when ' + o.id + ' = ' + yes.join(' or '); if (yes.length < o.list.length) need = ', only when ' + o.id + ' = ' + yes.join(' or '); } 
    const off = combos.filter(c => !x.at.includes(c)), lim = O.map(o => [o, o.list.map(l => l[0]).filter(l => off.some(c => c[o.id] === l))]).filter(q => q[1].length < q[0].list.length);   // "not when how = up and to = level"
    if (lim.length && combos.filter(c => lim.every(q => q[1].includes(c[q[0].id]))).length === off.length) return ', not when ' + lim.map(q => q[0].id + ' = ' + q[1].join(' or ')).join(' and '); return need || ', only with some options'; };
  out.push(`KIND: ${k.id}   (${k.name.en})`); if (k.hint) out.push('  Note: ' + k.hint.en);
  O.forEach(o => out.push(o.text ? `  Text option ${o.id} (${o.name}): write it in one line, for example ${o.id} = ${o.def}. The quantities below follow it: number 1 is the first substance.` : `  Option ${o.id} (${o.name}): ` + o.list.map(l => `${l[0]} = ${l[1].en}`).join(' | ') + ` [normal: ${o.def}]`));
  out.push('  Quantities: ' + [...seen.values()].map(x => `${x.v.id} = ${(x.v.part ? 'part ' + x.v.part + ': ' : '') + x.names.slice(0, 2).join(' / ')} (${x.v.q || 'no unit'}${when(x)})`).join('; '));
  /* one example. Numbers that the question does not say and that the lab fills in itself (g) are left out */
  const e = k.eg[0], set = e.o || {}, vars = (k.setup ? k.setup(set) : k).vars, T = nums(e.story.en), auto = {}; O.forEach(o => Object.assign(auto, (o.list.find(l => l[0] === (set[o.id] || o.def)) || [])[2])); vars.forEach(v => { if (v.val) auto[v.id] = v.val; });
  const val = Object.entries(e.v).filter(([i, t]) => nums(t).every(n => T.includes(n)) || auto[i] === undefined || nums(auto[i])[0] !== nums(t)[0]);
  out.push('  Example:', ...[`LAB: ${lab.id}`, `KIND: ${k.id}`, ...Object.entries(set).map(q => q.join(' = ')), `FIND: ${e.find}`, ...val.map(q => q.join(' = ')), `QUESTION: ${e.story.en}`].map(l => '    ' + l));
  return out.join('\n');
}

const units = Object.entries({ len: 'length', time: 'time', vel: 'velocity', acc: 'acceleration', mass: 'mass', force: 'force', grav: 'gravity g', freq: 'frequency', angv: 'angular speed', ang: 'angle', volt: 'voltage', cur: 'current', res: 'resistance', pow: 'power', en: 'energy', chg: 'charge', cap: 'capacitance', ind: 'inductance', etime: 'time in circuits', area: 'area', rho: 'resistivity', field: 'electric field', mom: 'momentum and impulse', inert: 'moment of inertia', amom: 'angular momentum', torq: 'torque', spring: 'spring constant', flow: 'mass each second', dens: 'density', pct: 'percent', gmass: 'mass in chemistry', amt: 'moles', molar: 'molar mass; a formula such as H2O also works', vol: 'volume', molv: 'volume of 1 mol', conc: 'molarity', molal: 'molality', pres: 'pressure', temp: 'temperature', tempc: 'temperature', dtemp: 'temperature change', heat: 'heat', kj: 'heat', kjm: 'energy for 1 mol', ent: 'entropy', cp: 'specific heat', gdens: 'density', gasd: 'density of a gas', sol: 'grams in 1 L', umass: 'atomic mass', mev: 'nuclear energy', wave: 'wavelength', hz: 'frequency', rot: 'angle turned', anga: 'angular acceleration', far: 'distance in space', mvol: 'volume in physics', ppres: 'pressure in physics', vflow: 'volume each second', pcp: 'specific heat in physics', lat: 'heat of fusion or vaporization', kcond: 'thermal conductivity', expan: 'expansion coefficient', lden: 'mass of 1 m of string', inten: 'intensity', db: 'sound level', lum: 'luminous flux', lux: 'illuminance', cand: 'luminous intensity', diop: 'power of a lens', lines: 'lines of a grating', fast: 'high speed; c = speed of light', efield: 'electric field', mag: 'magnetic field', flux: 'magnetic flux', qm: 'charge to mass ratio' }).map(([q, n]) => `${q} (${n}): ${SolveKit.units[q].map(u => u[0]).join(', ')}`).join('\n');
const text = `You are a careful reader of school physics and chemistry exercises. A solver on a website does the maths. You only READ the question and fill in a form.
DO NOT solve the exercise. DO NOT give the answer.

The question can be text or a photo, in English, Arabic or French. Reply with ONE code block and nothing else, in this form:

LAB: the lab id
KIND: the kind id
option = value          (one line for each option you need)
FIND: the id of the quantity the question asks for
id = number unit        (one line for each quantity that the question gives)
CHECK: anything the teacher must check (leave this line out if there is nothing)
QUESTION: the question, copied word by word, on one line

RULES
1. Copy each number and unit exactly as the question writes it. Do not change units. Do not round. Do not calculate.
2. Never add a number that is not in the question. Only these may become 0: words such as "from rest", "dropped" or "stops", and the point where you start to measure.
3. Do not write g if the question does not give it. The site fills it in.
4. If you cannot read a number, leave it out and say so in CHECK. Never guess.
5. Use only the ids below, exactly as written. Use only quantities that belong to the options you chose.
6. Read the Note of the kind for the positive direction. Add a minus sign only when the Note asks for it.
7. If the question asks for more than one thing, FIND the first one and write the others in CHECK.
8. If no kind fits, or you need a picture that you do not have, reply with two lines: "LAB: none" and "REASON: " with one short, simple sentence.
9. One exception to rule 1: when the Note of the kind tells you to halve a diameter or to use 90 minus an angle, write that number and say so in CHECK.
10. Write CHECK and REASON in the language of the question.
11. If there is no question yet, reply only: Ready. Send your question.
12. Each new question gets a new code block.

UNITS (write one of these after the number)
${units}
dir (direction): degrees from east (+x) towards north (+y), such as 130°, or words such as 40 N of W, west, up

LABS AND KINDS
` + LABS.map(l => `\n===== LAB: ${l.id}   (${l.about}) =====\n` + kinds(l).map(k => describe(l, k)).join('\n')).join('\n') + '\n';

const js = `/* Made by tools/ex_catalog.js from the solver labs. Do not edit: run "node tools/ex_catalog.js" again. */\nwindow.EX_CATALOG = ${JSON.stringify({ labs: LABS.map(l => ({ id: l.id, sub: l.sub || 'phys', page: l.page, en: l.en, ar: l.ar, topic: l.topic, kinds: kinds(l).map(k => [k.id, k.name.en, k.name.ar]) })) }, null, 1)};\n`, F = ROOT + 'ex-catalog.js';
const guide = `/* Made by tools/ex_catalog.js. Do not edit. The instructions for an AI app: loaded only when a teacher asks for them. */\nwindow.EX_GUIDE = ${JSON.stringify(text)};\n`;
const all = `/* Made by tools/ex_catalog.js from the "YOUR EXERCISE" part of each solver lab and from labsrc/solver/. Do not edit: change labsrc/<lab>/lab.js or labsrc/solver/<topic>.js, then run "node tools/ex_catalog.js". */\nwindow.SOLVE_KINDS = {};\n` + LABS.map(l => `SOLVE_KINDS.${l.id} = function () {\n${source(l).trim()}\nreturn EXK;\n};\n`).join('');
const FILES = [[F, js], [ROOT + 'ex-guide.js', guide], [ROOT + 'solve-kinds.js', all]];
if (process.argv[2] === '--check') { const old = FILES.filter(f => !fs.existsSync(f[0]) || fs.readFileSync(f[0], 'utf8') !== f[1]).map(f => path.basename(f[0])); console.log(old.length ? old.join(', ') + ' is OLD: run node tools/ex_catalog.js' : 'ex-catalog.js, ex-guide.js and solve-kinds.js are up to date'); process.exit(old.length ? 1 : 0); }
FILES.forEach(f => fs.writeFileSync(f[0], f[1])); console.log('wrote ex-catalog.js', js.length, 'ex-guide.js', guide.length, 'and solve-kinds.js', all.length, 'characters,', LABS.map(l => l.id + ' ' + kinds(l).length + ' kinds').join(', '));
