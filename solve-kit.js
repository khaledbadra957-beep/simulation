/* solve-kit.js — "Your exercise": one solver for any exercise, shared by the labs.
   The student types what they know, in any common unit, leaves the rest blank and chooses what to find.
   The kit finds a way through the lab's equations, shows every step, and gives the lab the full set of
   numbers so it can play that exercise. It never refuses big or small numbers. If something is missing,
   does not agree, or cannot happen, it says so in short words. English and Arabic.

   A lab gives:  SolveKit.create({id, kinds, onSolve(kind, sols, L), onIdle(kind), onWatch(), watch:{en,ar} or (kind) -> text or null (another text for "Watch it"; null = no button)}) -> {render(el, L), solve(), example(), fill(d), peek(kind, set), test()}
   kind = {id, name:{en,ar}, hint:{en,ar}, vars:[var], eqs:[eq], find:'id', assume:[{id, v | from, if(k, target), why, soft}],
           ok(k) -> bool, why(k, L) -> text, note(sols, L, find) -> [html], eg:[{story:{en,ar}, v:{id:'90 km/h'}, find}],
           opts:[{id, name, list:[[value, name, {varId:'0'}]], if(o)}],  setup(cfg) -> {vars, eqs, assume, fixed} (kinds that change shape)}
           fine:true for kinds with atoms: no number is too small (the equations then round their own rests to 0),
           own:'len' works in the unit that the student typed for this quantity, no:{en,ar,ask:1} asks for something, partName(p, L) names a part.
           opts can also be {id, name, text:true, def:'2H2 + O2 -> 2H2O', ph}: a text box; setup(cfg) reads cfg[id]. setup can return tip (shown below the options) and
           stop (why it cannot be solved yet). free:true = no number is needed. like:true = the answer takes the unit that the student used. byUnit(unit) -> fixed values that follow the unit of `own` (R in the gas law)
   var  = {show(value, K) -> text (an answer that is a formula and not a number), dp:true (4 digits: pH), id, s:'v_i', n:{en,ar}, q:'vel', u:'m/s', group, abs, min0, val, nf (not to find), auto:['A','mA'] (units to choose from for the answer)}   q = a key of SolveKit.units, or nothing for a plain number
   eq   = {t:'v_f = v_i + at', v:['vf','vi','a','t'], m:{vf:'vf_1',…} (optional), part (optional), r(k) -> [left, right],
           s:{vf:(k, N) => ({f:'v_i + at', n:`${N('vi')} + …`, v:[number…], no:{en,ar} when v is empty}) or null = "cannot tell from this one"}} */
(function () {
  'use strict';
  var UN = {
    len: [['m', 1], ['km', 1e3], ['cm', .01], ['mm', .001], ['ft', .3048], ['mi', 1609.344]],
    time: [['s', 1], ['min', 60], ['h', 3600], ['ms', .001], ['day', 86400], ['year', 31557600]],   // year = 365.25 days
    vel: [['m/s', 1], ['km/h', 1 / 3.6], ['cm/s', .01], ['km/s', 1e3], ['mi/h', .44704]],
    acc: [['m/s²', 1], ['km/h/s', 1 / 3.6], ['cm/s²', .01]],
    mass: [['kg', 1], ['g', .001], ['mg', 1e-6], ['t', 1e3], ['u', 1.66053907e-27]],   // u = atomic mass unit
    force: [['N', 1], ['kN', 1e3], ['MN', 1e6], ['mN', .001], ['lb', 4.448222]],
    grav: [['m/s²', 1], ['N/kg', 1]],
    freq: [['Hz', 1], ['rpm', 1 / 60], ['kHz', 1e3]],
    angv: [['rad/s', 1], ['rpm', Math.PI / 30], ['rev/s', 2 * Math.PI], ['°/s', Math.PI / 180]],
    ang: [['°', 1], ['rad', 180 / Math.PI]],   // angles are in degrees inside
    dir: [['°', 1]],                           // a direction: degrees from east (+x) towards north (+y), or "40 N of W"
    /* momentum */
    mom: [['kg·m/s', 1], ['N·s', 1], ['g·m/s', .001], ['kg·km/h', 1 / 3.6], ['g·cm/s', 1e-5]],
    inert: [['kg·m²', 1], ['g·cm²', 1e-7], ['kg·cm²', 1e-4]],
    amom: [['kg·m²/s', 1], ['J·s', 1], ['g·cm²/s', 1e-7]],
    torq: [['N·m', 1], ['kN·m', 1e3], ['N·cm', .01]],
    spring: [['N/m', 1], ['kN/m', 1e3], ['N/cm', 100]],
    flow: [['kg/s', 1], ['g/s', .001], ['kg/min', 1 / 60], ['t/s', 1e3]],
    dens: [['kg/m³', 1], ['g/cm³', 1e3], ['kg/L', 1e3]],
    pct: [['%', 1]],
    /* electricity */
    volt: [['V', 1], ['mV', .001], ['kV', 1e3], ['μV', 1e-6], ['MV', 1e6]],
    cur: [['A', 1], ['mA', .001], ['μA', 1e-6], ['nA', 1e-9], ['kA', 1e3]],
    res: [['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6], ['mΩ', .001]],
    pow: [['W', 1], ['kW', 1e3], ['MW', 1e6], ['mW', .001], ['μW', 1e-6]],
    en: [['J', 1], ['kJ', 1e3], ['MJ', 1e6], ['mJ', .001], ['μJ', 1e-6], ['nJ', 1e-9], ['Wh', 3600], ['kWh', 3.6e6], ['eV', 1.602176634e-19], ['MeV', 1.602176634e-13]],
    chg: [['C', 1], ['mC', .001], ['μC', 1e-6], ['nC', 1e-9], ['pC', 1e-12], ['mAh', 3.6], ['Ah', 3600]],
    cap: [['F', 1], ['mF', .001], ['μF', 1e-6], ['nF', 1e-9], ['pF', 1e-12]],
    ind: [['H', 1], ['mH', .001], ['μH', 1e-6]],
    etime: [['s', 1], ['ms', .001], ['μs', 1e-6], ['min', 60], ['h', 3600], ['day', 86400]],
    area: [['m²', 1], ['cm²', 1e-4], ['mm²', 1e-6]],
    rho: [['Ω·m', 1], ['Ω·cm', .01], ['Ω·mm²/m', 1e-6]],
    field: [['V/m', 1], ['kV/m', 1e3], ['V/cm', 100], ['MV/m', 1e6]],
    /* chemistry: grams, litres, moles and kelvins inside. A third number is an offset: K = °C + 273 */
    gmass: [['g', 1], ['kg', 1e3], ['mg', 1e-3], ['μg', 1e-6], ['t', 1e6]],
    amt: [['mol', 1], ['mmol', 1e-3], ['kmol', 1e3]],
    molar: [['g/mol', 1]],                       // the box also takes a formula: H2O
    vol: [['L', 1], ['mL', 1e-3], ['cm³', 1e-3], ['dm³', 1], ['m³', 1e3]],
    molv: [['L/mol', 1]],
    conc: [['M', 1], ['mM', 1e-3], ['μM', 1e-6]],
    molal: [['mol/kg', 1]],
    pres: [['kPa', 1], ['atm', 101.325], ['mmHg', .133322368], ['bar', 100], ['Pa', 1e-3], ['psi', 6.894757]],
    temp: [['K', 1], ['°C', 1, 273], ['°F', 5 / 9, 273 - 160 / 9]],
    tempc: [['°C', 1], ['K', 1, -273], ['°F', 5 / 9, -160 / 9]],        // for ΔT and heat, where °C is easier to follow
    dtemp: [['°C', 1], ['K', 1], ['°F', 5 / 9]],
    heat: [['J', 1], ['kJ', 1e3], ['cal', 4.184], ['kcal', 4184], ['MJ', 1e6]],
    kj: [['kJ', 1], ['J', 1e-3], ['kcal', 4.184], ['MJ', 1e3]],
    kjm: [['kJ/mol', 1], ['J/mol', 1e-3], ['kcal/mol', 4.184]],
    ent: [['J/K', 1], ['kJ/K', 1e3]],
    cp: [['J/(g·°C)', 1], ['J/(kg·°C)', 1e-3], ['kJ/(kg·°C)', 1], ['cal/(g·°C)', 4.184]],
    gdens: [['g/cm³', 1], ['g/mL', 1], ['g/L', 1e-3], ['kg/m³', 1e-3]],
    gasd: [['g/L', 1], ['kg/m³', 1], ['g/mL', 1e3]],
    sol: [['g/L', 1], ['mg/L', 1e-3]],
    rate: [['M/s', 1], ['M/min', 1 / 60], ['M/h', 1 / 3600]],
    umass: [['u', 1]],
    mev: [['MeV', 1], ['J', 1 / 1.602176634e-13]],
    wave: [['m', 1], ['nm', 1e-9], ['μm', 1e-6], ['pm', 1e-12], ['mm', .001], ['cm', .01], ['km', 1e3]],
    hz: [['Hz', 1], ['kHz', 1e3], ['MHz', 1e6], ['GHz', 1e9], ['THz', 1e12]],
    /* more physics: SI units inside */
    rot: [['rad', 1], ['°', Math.PI / 180], ['rev', 2 * Math.PI]],                // how far something turns
    anga: [['rad/s²', 1], ['rev/s²', 2 * Math.PI], ['°/s²', Math.PI / 180]],
    far: [['m', 1], ['km', 1e3], ['cm', .01], ['AU', 1.496e11]],
    mvol: [['m³', 1], ['L', 1e-3], ['mL', 1e-6], ['cm³', 1e-6]],
    ppres: [['Pa', 1], ['kPa', 1e3], ['MPa', 1e6], ['GPa', 1e9], ['atm', 101325], ['bar', 1e5], ['mmHg', 133.322368], ['psi', 6894.757]],
    vflow: [['m³/s', 1], ['L/s', 1e-3], ['L/min', 1e-3 / 60], ['m³/h', 1 / 3600], ['cm³/s', 1e-6]],
    pcp: [['J/(kg·K)', 1], ['J/(kg·°C)', 1], ['kJ/(kg·K)', 1e3], ['kJ/(kg·°C)', 1e3], ['J/(g·K)', 1e3], ['J/(g·°C)', 1e3], ['cal/(g·°C)', 4184]],
    lat: [['J/kg', 1], ['kJ/kg', 1e3], ['MJ/kg', 1e6], ['J/g', 1e3]],
    kcond: [['W/(m·K)', 1], ['W/(m·°C)', 1]],
    expan: [['°C⁻¹', 1], ['K⁻¹', 1]],
    lden: [['kg/m', 1], ['g/m', 1e-3], ['g/cm', .1]],
    inten: [['W/m²', 1], ['mW/m²', 1e-3], ['μW/m²', 1e-6]],
    db: [['dB', 1]],
    lum: [['lm', 1]],
    lux: [['lx', 1]],
    cand: [['cd', 1]],
    diop: [['D', 1]],
    lines: [['lines/m', 1], ['lines/mm', 1e3], ['lines/cm', 100]],
    fast: [['m/s', 1], ['km/s', 1e3], ['km/h', 1 / 3.6], ['c', 3e8]],             // c = the speed of light
    efield: [['N/C', 1], ['V/m', 1], ['kN/C', 1e3], ['kV/m', 1e3], ['V/cm', 100], ['MV/m', 1e6]],
    mag: [['T', 1], ['mT', 1e-3], ['μT', 1e-6], ['nT', 1e-9], ['G', 1e-4]],
    flux: [['Wb', 1], ['mWb', 1e-3], ['μWb', 1e-6]],
    qm: [['C/kg', 1]]
  };
  var TX = {
    en: { h: 'Your exercise', kind: 'Kind of exercise', find: 'Find', eg: 'Example', clear: 'Clear', solve: 'Solve it', ans: 'Answer', watch: 'Watch it', know: 'What we know', fill: 'Type what you know. Leave the rest blank.',
      unit: 'Unit of', or: 'or', first: '1st', second: '2nd', si: 'Change to SI units', none: 'Type at least one number first.', zero: 'You left these blank, so we use 0:', bad: 'I cannot read this number:', neg: 'cannot be negative. Check', one: 'One more number is needed. Add one of these:',
      more: 'Not enough numbers yet. Add two or more of these:', open: 'These numbers fit many answers. Add another one:', clash: 'Your numbers do not agree. Check them with', gives: 'gives', keep: 'We keep', time: 'The other answer needs a negative time.', cant: 'This cannot happen with these numbers.', gu: 'We used', gu2: 'Type your own value if it is different.', want: 'In the unit you chose', want2: 'In a handier unit', stale: 'You changed a number. Press Solve it.', abs: 'We use the size of a here.' },
    ar: { h: 'تمرينك', kind: 'نوع التمرين', find: 'أوجد', eg: 'مثال', clear: 'مسح', solve: 'حُلّ التمرين', ans: 'الجواب', watch: 'شاهد الحركة', know: 'المعطيات', fill: 'اكتب ما تعرفه واترك الباقي فارغًا.',
      unit: 'وحدة', or: 'أو', first: 'الأول', second: 'الثاني', si: 'التحويل إلى وحدات SI', none: 'اكتب عددًا واحدًا على الأقل أولًا.', zero: 'تركت هذه فارغة، لذلك نستخدم 0:', bad: 'لا أستطيع قراءة هذا العدد:', neg: 'لا يمكن أن يكون سالبًا. راجع', one: 'نحتاج إلى عدد آخر. أضف واحدًا من هذه:',
      more: 'الأعداد غير كافية بعد. أضف اثنين أو أكثر من هذه:', open: 'هذه الأعداد لها أجوبة كثيرة. أضف عددًا آخر:', clash: 'أعدادك لا تتفق معًا. راجعها بالمعادلة', gives: 'تعطي', keep: 'نأخذ', time: 'الجواب الآخر يحتاج إلى زمن سالب.', cant: 'لا يمكن أن يحدث هذا بهذه الأعداد.', gu: 'استخدمنا', gu2: 'اكتب قيمتك إذا كانت مختلفة.', want: 'بالوحدة التي اخترتها', want2: 'بوحدة أنسب', stale: 'غيّرت عددًا. اضغط «حُلّ التمرين».', abs: 'نستخدم هنا مقدار a.' }
  };
  var CSS = '.sx{display:flex;flex-direction:column;gap:10px}.sx[dir=rtl]{line-height:1.65}.sx p{margin:0}' +
    '.sx .sx-f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:700}' +
    '.sx select,.sx input{font:600 15px/1.2 var(--body);min-height:44px;width:100%;min-width:0;box-sizing:border-box;border:1.5px solid var(--line);border-radius:8px;background:var(--sunk);color:var(--ink);padding:0 8px}' +
    '.sx input{font-family:var(--data);direction:ltr;text-align:left}.sx input:disabled{opacity:1;color:var(--accent);border-style:dashed;border-color:var(--accent);background:var(--surface);-webkit-text-fill-color:currentColor}' +
    '.sx :is(input,select):focus-visible{outline:3px solid var(--focus);outline-offset:1px}.sx .sx-bad{border-color:var(--bad)}.sx .sx-in{border-color:var(--accent);border-width:2px}.sx-read p+p{margin-top:6px}' +
    '.sx-row{display:grid;grid-template-columns:minmax(0,1fr) 80px 80px;gap:6px;align-items:center}.sx-row+.sx-row{margin-top:6px}' +
    '.sx-row label{font-size:14px;line-height:1.25;overflow-wrap:break-word}.sx-row label bdi{font:700 15px var(--data);margin-right:5px;white-space:nowrap}.sx[dir=rtl] .sx-row label bdi{margin:0 0 0 5px}.sx-row select{font-family:var(--data);font-size:14px;padding:0 4px}' +
    '.sx-row label bdi.on{color:var(--accent)}' +
    '.sx sub,.sx-out sub{font-size:.72em;line-height:0;vertical-align:-.25em}.sx summary,.sx-out summary{cursor:pointer;font-weight:700;font-size:14px;min-height:44px;display:flex;align-items:center;gap:6px;color:var(--accent)}' +
    '.sx summary::before{content:"▸"}.sx[dir=rtl] summary::before{content:"◂"}.sx details[open]>summary::before{content:"▾"}' +
    '.sx-part{border-top:1px solid var(--line);padding-top:8px}.sx-part>.sx-f{margin-bottom:6px}' +
    '.sx .sx-txt{font-size:16px}.sx-tip{font-size:15px;font-weight:700;background:var(--sunk);border-radius:8px;padding:8px 10px;overflow-wrap:anywhere}' +
    '.sx-hint{font-size:14px;color:var(--muted)}.sx-story{font-size:15px;background:var(--sunk);border-radius:8px;padding:10px}' +
    '.sx-btns{display:flex;flex-wrap:wrap;gap:8px}.sx-btns .btn{min-height:44px}.sx-btns .xl-btn{order:9}' +
    '@media (min-width:860px){.sx>.sx-btns{position:sticky;bottom:0;z-index:2;background:var(--surface);padding:8px 0;border-top:1px solid var(--line)}}' +
    '.sx-msg{font-size:15px;border-inline-start:4px solid var(--bad);padding-inline-start:10px}.sx-msg.info{border-color:var(--accent)}.sx-msg:empty{display:none}' +
    '.sx-out{display:flex;flex-direction:column;gap:10px}.sx-out[hidden]{display:none}.sx-out[dir=rtl]{line-height:1.65}.sx-out p{margin:0}' +
    '.sx-ans{border:2px solid var(--accent);border-radius:10px;padding:10px 12px;font:700 20px/1.4 var(--data);color:var(--accent);overflow-wrap:anywhere}.sx-ans small{display:block;font-size:14px;font-weight:600;color:var(--muted)}' +
    '.sx-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:s}.sx-steps li{counter-increment:s;background:var(--sunk);border-radius:8px;padding:8px 10px;font-size:14px}' +
    '.sx-steps li>b{display:block;margin-bottom:2px}.sx-steps li>b::before{content:counter(s) ". "}' +
    '.sx-eq{display:block;direction:ltr;text-align:left;font:600 14.5px/1.6 var(--data);overflow-wrap:anywhere}.sx-eq.r{color:var(--accent);font-weight:700}' +
    '.sx-note{font-size:14px;border-inline-start:4px solid var(--c-ochre,var(--accent));padding-inline-start:10px}' +
    '@media (max-width:859px){#p-ex .scene{scroll-margin-top:72px}.sx-row{grid-template-columns:minmax(0,1fr) 104px 88px}.sx select,.sx input{font-size:16px}}';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sy(s) { return esc(s).replace(/_(\d+|[A-Za-z][A-Za-z0-9]*)/g, '<sub>$1</sub>'); }              // v_i -> v with a small i
  function bd(s) { return '<bdi dir="ltr">' + s + '</bdi>'; }
  function plain(s) { return s.replace(/_i/g, 'ᵢ').replace(/_/g, ''); }                        // for <option>, which has no subscripts
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  /* a number for people: 4 significant figures inside the work, 3 in the answer, no useless zeros */
  function fmt(v, n) {
    n = n || 4; if (!isFinite(v)) return '–'; if (Math.abs(v) < 1e-60) return '0'; var a = Math.abs(v), s;
    if (a >= 1e6 || a < 1e-3) { var e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e); m = +m.toFixed(n - 1); if (Math.abs(m) >= 10) { m /= 10; e++; } s = m + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, function (d) { return SUP[+d]; }); }
    else s = a >= 1000 ? String(n > 3 ? +v.toFixed(1) : Math.round(v)) : String(+v.toPrecision(n));
    return s.replace(/-/g, '−');
  }
  function put(t, u) { return u ? t + (u === '°' ? '' : ' ') + u : t; }                        // 5 N, but 30°
  /* "40° north of west", "N 40 E", "southwest", "up", "٤٠ شمال الغرب" -> degrees from east */
  var DIR = { e: 0, east: 0, right: 0, n: 90, north: 90, up: 90, w: 180, west: 180, left: 180, s: 270, south: 270, down: 270, ne: 45, northeast: 45, nw: 135, northwest: 135, sw: 225, southwest: 225, se: 315, southeast: 315, forward: 0, forwards: 0, ahead: 0, front: 0, back: 180, backward: 180, backwards: 180 };
  function compass(s) {
    s = s.toLowerCase().replace(/(?:ال)?شمالي?/g, ' north ').replace(/(?:ال)?جنوبي?/g, ' south ').replace(/(?:ال)?شرقي?/g, ' east ').replace(/(?:ال)?غربي?/g, ' west ').replace(/(?:لل|ال)?[أا]مام|(?:لل|ال)?يمين/g, ' east ').replace(/(?:لل|ال)?خلف|(?:لل|ال)?يسار/g, ' west ').replace(/(?:لل|ال)?[أا]على/g, ' north ').replace(/(?:لل|ال)?[أا]سفل/g, ' south ').replace(/نحو|إلى|باتجاه/g, ' ').replace(/°|degrees?|deg|\bof\b|\bthe\b|من|درجة/g, ' ').replace(/[-]/g, ' ').trim().replace(/\s+/g, ' ').replace(/^(north|south) (east|west)$/, '$1$2');
    if (DIR[s] !== undefined) return DIR[s];
    var m = /^(\d+(?:[.,]\d+)?) ([a-z]+) ([a-z]+)$/.exec(s), b, t; if (m) { t = DIR[m[2]]; b = DIR[m[3]]; } else { m = /^([a-z]+) (\d+(?:[.,]\d+)?) ([a-z]+)$/.exec(s); if (!m) return null; b = DIR[m[1]]; t = DIR[m[3]]; m = [0, m[2]]; }
    if (b === undefined || t === undefined || b % 90 || t % 90 || (b - t) % 180 === 0) return null;
    var turn = (t - b + 360) % 360 === 90 ? 1 : -1; return (b + turn * Number(m[1].replace(',', '.')) + 360) % 360;
  }
  /* "1,200", "1,5", "٢٥٫٥", "3×10^8", "1/2", "20 km/h" */
  function parse(txt, q) {
    var s = String(txt == null ? '' : txt).trim(); if (!s) return null;
    s = s.replace(/µ/g, 'μ').replace(/\u2126/g, 'Ω').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/٫/g, '.').replace(/٬/g, '').replace(/[−–]/g, '-').replace(/،/g, ',');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m, i, all) { return /10$/.test(all.slice(0, i)) ? '^' + m.replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (d) { return SUP.indexOf(d); }) : m; });
    if (q === 'molar' && window.ChemKit && !/^[-+\d.,]/.test(s)) { var fm = ChemKit.formula(s); return fm && fm.mass > 0 ? { v: fm.mass, unit: 'g/mol', f: fm } : { bad: true }; }
    if (q === 'dir' && /[a-z\u0621-\u064a]/i.test(s) && !/^[-\d.,\s]+(deg|degrees?)$/i.test(s)) { var cd = compass(s); return cd === null ? { bad: true } : { v: cd, unit: null }; }
    var big = 1; s = s.replace(/(\d)\s*(thousand|million|billion|ألف|مليون|مليار)(?=\s|$)/i, function (m, d, w) { big = { thousand: 1e3, 'ألف': 1e3, million: 1e6, 'مليون': 1e6 }[w.toLowerCase()] || 1e9; return d; });
    var unit = null, m = /^([-+]?[\d.,\s]*(?:[x×*·]\s*10\s*\^?\s*[-+]?\d+|e[-+]?\d+)?(?:\s*\/\s*\d+)?)\s*([A-Za-zμ°Ω%].*)?$/i.exec(s); if (!m) return { bad: true };
    if (m[2]) { var u = m[2].replace(/\s+/g, '').replace(/\^?2$/, '²').replace(/\^?2\/s$/, '²/s').replace(/\^?3$/, '³').replace(/^(kg|g|N|kN|J)[·.*⋅]?(m\/s|cm\/s|km\/h|c?m²(?:\/s)?|s|c?m)$/, '$1·$2').replace(/^(kph|kmh|km\/hr)$/i, 'km/h').replace(/^mph$/i, 'mi/h').replace(/^(sec|seconds?)$/i, 's').replace(/^(hr|hours?)$/i, 'h').replace(/^minutes?$/i, 'min').replace(/^(d|days)$/i, 'day').replace(/^(y|yr|yrs|years)$/i, 'year').replace(/^met(er|re)s?$/i, 'm').replace(/^newtons?$/i, 'N').replace(/^kilograms?$|^kgs$/i, 'kg').replace(/^grams?$/i, 'g').replace(/^(tons?|tonnes?)$/i, 't').replace(/^lbf$/i, 'lb').replace(/^(deg|degrees?)$/i, '°').replace(/^radians?$/i, 'rad').replace(/^volts?$/i, 'V').replace(/^(amps?|amperes?)$/i, 'A').replace(/^watts?$/i, 'W').replace(/^joules?$/i, 'J').replace(/^farads?$/i, 'F').replace(/^coulombs?$/i, 'C').replace(/^henr(y|ys|ies)$/i, 'H').replace(/^(k|kilo|M|mega|m|milli)?-?ohms?$/i, function (a, p) { return (!p ? '' : /^k/i.test(p) ? 'k' : p === 'M' || /^mega/i.test(p) ? 'M' : 'm') + 'Ω'; }).replace(/^Ω[·.*]?m$/, 'Ω·m').replace(/^Ω[·.*]?cm$/, 'Ω·cm').replace(/^u(?=[VAFCHJWs]$)/, 'μ');
      if (/^(temp|tempc|dtemp)$/.test(q)) u = u.replace(/^(°|deg|degrees?)?(c|celsius)$/i, '°C').replace(/^(°|deg|degrees?)?(f|fahrenheit)$/i, '°F').replace(/^°?(k|kelvins?)$/i, 'K');
      else if (/^(vol|conc|amt|pres|gdens|gasd|heat|kj|rate)$/.test(q)) u = u.replace(/^(litres?|liters?)$/i, 'L').replace(/^(millilit(re|er)s?|cc)$/i, 'mL').replace(/^(mol\/L|mol\/dm³|molar)$/i, 'M').replace(/^moles?$/i, 'mol').replace(/^torr$/i, 'mmHg').replace(/^mol\/L\/s$|^mol\/\(L·?s\)$/i, 'M/s').replace(/^g\/cm3$/, 'g/cm³');
      (UN[q] || []).forEach(function (x) { if (x[0].toLowerCase() === u.toLowerCase() && unit !== u) unit = x[0]; });   // the exact letters win: mN is not MN
      if (!unit) return { bad: true }; }
    var n = m[1].replace(/\s/g, ''); n = /^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(n) ? n.replace(/,/g, '') : n.replace(/,/g, '.');
    n = n.replace(/[x×*·]10\^?([-+]?\d+)/i, 'e$1'); var fr = n.split('/'), v = fr.length === 2 ? Number(fr[0]) / Number(fr[1]) : Number(n);
    return n === '' || !isFinite(v) ? { bad: true } : { v: v * big, unit: unit, big: big > 1 };
  }
  function fac(q, u) { var f = 1; (UN[q] || []).forEach(function (x) { if (x[0] === u) f = x[1]; }); return f; }
  function off(q, u) { var f = 0; (UN[q] || []).forEach(function (x) { if (x[0] === u) f = x[2] || 0; }); return f; }        // only temperatures have one
  function same(q, a, b) { return fac(q, a) === fac(q, b) && off(q, a) === off(q, b); }
  function si(q) { return UN[q] ? UN[q][0][0] : ''; }

  /* ---------- the engine ---------- */
  function engine(K) {
    var eqs = K.eqs.map(function (e) { return { e: e, ids: e.v.map(function (b) { return e.m ? e.m[b] : b; }) }; });
    function local(q, k) { var o = {}; q.e.v.forEach(function (b, i) { o[b] = k[q.ids[i]]; }); return o; }
    function run(q, id, k) { var b = q.e.v[q.ids.indexOf(id)], fn = q.e.s[b]; if (!fn) return null; var o = local(q, k);
      var r = fn(o, function (x) { var v = o[x], t = fmt(v); return v < 0 || t.indexOf('×') > 0 ? '(' + t + ')' : t; }); if (!r) return null;
      r.v = r.v.filter(function (v, i, a) { return isFinite(v) && !a.slice(0, i).some(function (w) { return near(v, w); }); }).map(function (v) { return !K.fine && Math.abs(v) < 1e-13 && !(r.f && !/[−±]/.test(r.f)) ? 0 : v; }); return r; }   // a tiny rest of a subtraction is 0; a tiny product or quotient is a real answer
    function near(a, b) { return Math.abs(a - b) <= 1e-9 * Math.max(K.fine ? 0 : 1e-6, Math.abs(a), Math.abs(b)); }
    function open(k, tried) { var out = []; eqs.forEach(function (q, i) { var u = q.ids.filter(function (id) { return k[id] === undefined; }); if (u.length === 1 && q.e.s[q.e.v[q.ids.indexOf(u[0])]] && !(tried && tried[i])) out.push({ q: q, u: u[0], i: i }); }); return out; }
    function add(st, c, r, v) { var k = Object.assign({}, st.k); k[c.u] = v; return { k: k, steps: st.steps.concat([{ q: c.q, u: c.u, r: r, v: v }]), no: st.no }; }
    var stuck;
    /* shortest way to the target */
    function path(st, target, depth) {
      var cs = open(st.k).filter(function (c) { return !c.q.e.late; }), i, r;   // late: a shortcut that must not win over the usual way
      for (i = 0; i < cs.length; i++) if (cs[i].u === target) { r = run(cs[i].q, target, st.k); if (!r) continue; if (!r.v.length) { stuck = r.no || true; return []; } return r.v.map(function (v) { return add(st, cs[i], r, v); }); }
      if (depth < 2) return null;
      for (var pass = 0; pass < 2; pass++) for (i = 0; i < cs.length; i++) { if (cs[i].u === target) continue; r = run(cs[i].q, cs[i].u, st.k); if (!r || (r.v.length > 1) !== (pass === 1)) continue;
        if (!r.v.length) { stuck = r.no || true; return []; }
        var any = false, open_ = false, all = []; r.v.forEach(function (v) { var s = path(add(st, cs[i], r, v), target, depth - 1); if (s) { any = true; all = all.concat(s); } else open_ = true; }); if (any && (all.length || !open_)) return all; }   // one dead branch does not make the exercise impossible
      return null;
    }
    /* work out everything else that follows (for the check and for the picture) */
    function fill(st) {
      var tried = {}, c, r, multi = null;
      for (; ;) { c = open(st.k, tried); if (!c.length) break; multi = null; var moved = false;
        for (var i = 0; i < c.length; i++) { r = run(c[i].q, c[i].u, st.k); if (!r) { tried[c[i].i] = 1; continue; } if (!r.v.length) { stuck = r.no || true; return []; } if (r.v.length > 1) { multi = multi || { c: c[i], r: r }; continue; } st = add(st, c[i], r, r.v[0]); moved = true; break; }
        if (!moved) { if (multi) return multi.r.v.reduce(function (a, v) { return a.concat(fill(add(st, multi.c, multi.r, v))); }, []); break; } }
      return [st];
    }
    function clash(k) { for (var i = 0; i < eqs.length; i++) { var q = eqs[i]; if (!q.e.r || q.ids.some(function (id) { return k[id] === undefined; })) continue; var p = q.e.r(local(q, k)), sc = Math.max(Math.abs(p[0]), Math.abs(p[1]), p[2] || 0); if (Math.abs(p[0] - p[1]) > .03 * sc + (K.fine ? 0 : 1e-9)) return { q: q, l: p[0], r: p[1] }; } return null; }
    function assume(k, target, given, hard) { var L = K.assume || [], i, a; for (i = 0; i < L.length; i++) { a = L[i]; if (k[a.id] !== undefined || a.id === target) continue; if (a.from && k[a.from] === undefined) continue; if (a.if && !a.if(given, target) || hard && a.soft) continue; return { a: a, v: a.from ? k[a.from] : a.v }; } return null; }
    function reach(k, target) { k = Object.assign({}, k); for (var n = 0; n < 60 && k[target] === undefined; n++) { var c = open(k); if (c.length) { k[c[0].u] = 1; continue; } var a = assume(k, target, k); if (!a) return false; k[a.a.id] = 1; } return k[target] !== undefined; }

    function soft(x) { return x.a.soft; }
    /* early: true in a kind says that its ok() also works when some numbers are missing. Then its clearer reason comes first */
    function early(k) { return K.early && K.ok && !K.ok(k) && K.why ? { en: K.why(k, 'en'), ar: K.why(k, 'ar') } : null; }
    function solve(given, target, again) {
      var k = Object.assign({}, K.fixed || {}, given), base = Object.assign({}, k), used = [], c = clash(k); stuck = null;
      if (c) return { err: 'clash', c: c };
      var sts = null, a, st0 = { k: k, steps: [] };
      for (; ;) { for (var d = 1; d <= 3 && !sts; d++) sts = path(st0, target, d);
        if (!sts) { var F = fill(st0), f = F.filter(function (s) { return s.k[target] !== undefined; }); if (f.length) sts = f; else if (stuck && !F.length) sts = []; else if (F.length === 1) st0 = F[0]; }
        if (sts) break; a = assume(st0.k, target, base); if (!a) break; k = Object.assign({}, st0.k); k[a.a.id] = a.v; used.push(a);
        st0 = { k: k, steps: a.a.from ? st0.steps.concat([{ as: a.a, q: { e: {}, ids: [a.a.from] }, u: a.a.id, v: a.v, r: {} }]) : st0.steps }; }
      if (sts) sts = sts.map(function (s) { return { k: s.k, steps: need(s.steps, target) }; });
      if (!sts || again) {
        if (reach(base, target)) return { err: 'open', vars: K.vars.filter(function (v) { return base[v.id] === undefined && v.id !== target; }) };
        var one = K.vars.filter(function (v) { if (base[v.id] !== undefined || v.id === target) return false; var t = Object.assign({}, base); t[v.id] = 1; return reach(t, target); });
        return { err: one.length ? 'one' : 'more', vars: one.length ? one : K.vars.filter(function (v) { return base[v.id] === undefined && v.id !== target && v.group !== 'more'; }) };
      }
      if (!sts.length) return used.some(soft) ? solve(given, target, true) : { err: 'cant', no: early(k) || stuck, k: k };   // a guess of ours must never look like the student's mistake
      /* the rest of the numbers: each branch must pass the kind's own test (time cannot be negative, …) */
      var full, bad, cl, guess = false;
      function rest(hard) { full = []; bad = null; cl = null; sts.forEach(function (st) { var own = st.steps; var L = fill({ k: st.k, steps: [] }); for (var g = 0; g < 12; g++) { var more = false; L = L.reduce(function (o, s) { var x = assume(s.k, target, base, hard); if (!x) return o.concat([s]); more = true; if (x.a.soft) guess = true; var kk = Object.assign({}, s.k); kk[x.a.id] = x.v; return o.concat(fill({ k: kk, steps: [] })); }, []); if (!more) break; }
        L.forEach(function (s) { var x = clash(s.k); if (x) { cl = cl || x; return; } if (K.ok && !K.ok(s.k)) { bad = bad || s.k; return; } if (!full.some(function (z) { return near(z.k[target], s.k[target]); })) full.push({ k: s.k, steps: own }); }); }); }
      rest(false); if (!full.length && guess && !used.some(soft)) rest(true);   // our guess does not fit: leave it out
      if (!full.length && !bad && used.some(soft)) return solve(given, target, true);
      if (!full.length) return bad ? { err: 'cant', used: used.filter(soft), no: K.why ? { en: K.why(bad, 'en'), ar: K.why(bad, 'ar') } : null, k: bad } : cl ? { err: 'clash', c: cl } : { err: 'cant', no: early(k) || stuck, k: k };
      if (full.length > 1 && K.trivial) { var nt = full.filter(function (s) { return !K.trivial(s.k, given); }); if (nt.length) full = nt; }
      if (K.order) full.sort(function (p, q) { return K.order(p.k) - K.order(q.k); });
      var deps = {}; full.forEach(function (s) { s.steps.forEach(function (t) { t.q.ids.forEach(function (id) { deps[id] = 1; }); }); });
      return { sols: full, used: used.filter(function (x) { return deps[x.a.id] && !x.a.from; }), dropped: sts.length > full.length };
    }
    function need(steps, target) { var want = {}, out = []; want[target] = 1; for (var i = steps.length - 1; i >= 0; i--) if (want[steps[i].u]) { out.unshift(steps[i]); steps[i].q.ids.forEach(function (id) { want[id] = 1; }); } return out; }
    return { solve: solve };
  }

  /* ---------- the form, the steps ---------- */
  function create(O) {
    var L = 'en', self, el = null, kind = O.kinds[0], ST = {}, res = null, out, msg, egN = {};
    function T(o) { return o == null ? '' : typeof o === 'string' ? o : o[L] || o.en; }
    function st(k) { return ST[k.id] || (ST[k.id] = { v: {}, u: {}, o: {}, find: k.find, story: null }); }
    function shape(k) { var s = st(k); return k.setup ? Object.assign({}, k, k.setup(s.o)) : k; }
    function uid(id) { return 'sx-' + kind.id + '-' + id; }
    function unitOf(v) { var u = st(kind).u[v.id]; return u && (UN[v.q] || []).some(function (x) { return x[0] === u; }) ? u : v.u || si(v.q); }   // an old unit (km) does not stay when the quantity becomes a force
    function textOf(v) { var t = st(kind).v[v.id]; return t === undefined ? (v.val || '') : t; }
    function sym(v) { return bd(sy(v.s)); }
    function partOf(p) { return kind.partName ? kind.partName(p, L) : (L === 'ar' ? 'الجزء ' : 'Part ') + p; }                  // partName: "Resistor 1" in place of "Part 1"
    function nameOf(v) { return (v.part ? partOf(v.part) + ' · ' : '') + T(v.n); }

    function row(v, K) { var s = st(kind), f = s.find === v.id, u = unitOf(v), us = UN[v.q] || [];
      return '<div class="sx-row"><label for="' + uid(v.id) + '"><bdi dir="ltr"' + (f ? ' class="on"' : '') + '>' + sy(v.s) + '</bdi>' + esc(T(v.n)) + '</label>' +
        '<input id="' + uid(v.id) + '" data-v="' + v.id + '" type="text" inputmode="text" autocomplete="off" spellcheck="false"' + (!f && s.from && s.from[v.id] ? ' class="sx-in"' : '') + ' value="' + esc(f ? '?' : textOf(v)) + '"' + (f ? ' disabled' : '') + '>' +
        (us.length === 1 ? '<span dir="ltr">' + us[0][0] + '</span>' : us.length ? '<select id="' + uid(v.id) + '-u" data-u="' + v.id + '" aria-label="' + esc(TX[L].unit + ' ' + T(v.n)) + '" dir="ltr">' + us.map(function (x) { return '<option' + (x[0] === u ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</select>' : '<span></span>') + '</div>'; }

    function form() {
      var K = shape(kind), s = st(kind), X = TX[L], h = ''; if (!K.vars.some(function (v) { return v.id === s.find && !v.nf; })) s.find = (K.vars.find(function (v) { return v.id === (K.find || kind.find) && !v.nf; }) || K.vars.find(function (v) { return !v.nf; })).id;
      K.vars.forEach(function (v) { var t = textOf(v), p; if (!v.q || v.q === 'dir' || !/^\s*[-+]?[\d.,]+(?:e[-+]?\d+)?\s*[^\d\s.,e]/i.test(t)) return; p = parse(t, v.q); if (p && !p.bad && p.unit && !p.f) { s.u[v.id] = p.unit; s.v[v.id] = t.trim().replace(/^([-+]?[\d.,]+(?:e[-+]?\d+)?).*$/i, '$1'); } });   // a ready value "385 J/(kg·K)": the number in the box, the unit in the list
      h += '<h2>' + X.h + '</h2><div class="sx" dir="' + (L === 'ar' ? 'rtl' : 'ltr') + '" lang="' + L + '">';
      h += '<label class="sx-f" for="sx-kind">' + X.kind + '<select id="sx-kind">' + O.kinds.map(function (k) { return '<option value="' + k.id + '"' + (k === kind ? ' selected' : '') + '>' + esc(T(k.name)) + '</option>'; }).join('') + '</select></label>';
      h += '<p class="sx-story" dir="auto"' + (s.story ? '' : ' hidden') + '>' + (s.story ? iso(T(s.story), /[\u0600-\u06ff]/.test(T(s.story))) : '') + '</p>';
      if (s.read) h += '<div class="sx-note sx-read">' + s.read(L).map(function (t) { return '<p>' + iso(t) + '</p>'; }).join('') + '</div>';   // the form was filled from text: what to check
      (kind.opts || []).forEach(function (o) { if (o.inPart || o.if && !o.if(s.o)) return; h += opt(o, s); });
      if (K.tip) h += '<p class="sx-tip">' + iso(T(K.tip)) + '</p>';   // the balanced equation, or why the text cannot be read
      /* find */
      var groups = []; K.vars.forEach(function (v) { if (v.nf) return; var g = v.part ? partOf(v.part) : v.group === 'total' ? T(kind.totalName) : ''; var G = groups.find(function (x) { return x.g === g; }); if (!G) groups.push(G = { g: g, v: [] }); G.v.push(v); });
      h += '<label class="sx-f" for="' + uid('find') + '">' + X.find + '<select id="' + uid('find') + '" data-find>' + groups.map(function (G) { var o = G.v.map(function (v) { return '<option value="' + v.id + '"' + (v.id === s.find ? ' selected' : '') + '>' + esc((L === 'ar' ? T(v.n) + ' \u2066' + plain(v.s) + '\u2069' : plain(v.s) + ' · ' + T(v.n))) + '</option>'; }).join(''); return G.g ? '<optgroup label="' + esc(G.g) + '">' + o + '</optgroup>' : o; }).join('') + '</select></label>';
      h += '<p class="sx-hint">' + X.fill + (kind.hint ? ' ' + iso(T(kind.hint)) : '') + '</p>';
      var main = K.vars.filter(function (v) { return !v.part && !v.group; }), more = K.vars.filter(function (v) { return v.group && !v.part; }), parts = []; K.vars.forEach(function (v) { if (v.part && parts.indexOf(v.part) < 0) parts.push(v.part); });
      if (main.length) h += '<div>' + main.map(function (v) { return row(v, K); }).join('') + '</div>';
      parts.concat(K.spare || []).sort().forEach(function (p) { h += '<div class="sx-part" role="group" aria-label="' + esc(partOf(p)) + '">' + (kind.partName ? '<b>' + esc(partOf(p)) + '</b>' : ''); (kind.opts || []).forEach(function (o) { if (o.inPart) h += opt(inP(o, p), s); }); h += K.vars.filter(function (v) { return v.part === p; }).map(function (v) { return row(v, K); }).join('') + '</div>'; });
      if (more.length) { var openIt = more.some(function (v) { return v.id === s.find || textOf(v); }); h += '<details' + (openIt ? ' open' : '') + '><summary>' + iso(T(kind.moreName)) + '</summary>' + more.map(function (v) { return row(v, K); }).join('') + '</details>'; }
      h += '<p class="sx-msg" role="status" aria-live="polite"></p><div class="sx-btns"><button class="btn primary" type="button" id="exSolve">' + X.solve + '</button><button class="btn" type="button" id="exEg">' + X.eg + '</button><button class="btn" type="button" id="exClear">' + X.clear + '</button></div></div>';
      el.innerHTML = h; msg = el.querySelector('.sx-msg');
      el.querySelector('#sx-kind').onchange = function (e) { kind = O.kinds.find(function (k) { return k.id === e.target.value; }) || kind; res = null; form(); show(); if (!ST[kind.id].seen) example(true); };
      el.querySelector('[data-find]').onchange = function (e) { s.find = e.target.value; s.story = null; stale(); form(); refocus(uid('find')); };
      el.querySelectorAll('[data-opt]').forEach(function (e) { e.onchange = function () { var id = e.dataset.opt; if (e.dataset.text !== undefined) { if (e.value.trim() === textOpt(id, s)) return; s.o[id] = e.value.trim(); s.v = {}; s.u = {}; s.from = null; shape(kind).vars.forEach(function (v) { if (v.val) s.v[v.id] = v.val; }); stale(); form(); return refocus(e.id); }   // another equation: the old numbers belong to other substances
        var o = kind.opts.find(function (x) { return x.id === id; }) || inP(kind.opts.find(function (x) { return x.inPart; }), +id.slice(-1)), was = s.o[id] === undefined ? o.def || o.list && o.list[0][0] : s.o[id], pick = function (v) { return o.list.find(function (x) { return x[0] === v; }) || o.list[0]; };
        var a = pick(was)[2] || {}, b = pick(e.value)[2] || {}; for (var i in a) if (s.v[i] === a[i]) s.v[i] = ''; for (i in b) s.v[i] = b[i]; s.o[e.dataset.opt] = e.value; if (b[s.find] !== undefined) s.find = Object.keys(b).length && kind.find !== s.find && b[kind.find] === undefined ? kind.find : (K.vars.find(function (v) { return b[v.id] === undefined; }) || {}).id; stale(); form(); refocus(e.id); }; });
      el.querySelectorAll('[data-v]').forEach(function (e) { var v = K.vars.find(function (x) { return x.id === e.dataset.v; });
        e.oninput = function () { if (e.disabled) return; s.v[v.id] = e.value; e.classList.remove('sx-bad', 'sx-in'); if (s.from) delete s.from[v.id]; stale(); };
        e.onchange = function () { if (e.disabled) return; var p = parse(e.value, v.q); if (p && p.unit && !p.f) { s.u[v.id] = p.unit; s.v[v.id] = e.value = p.big ? String(p.v) : e.value.replace(/\s*[A-Za-zμ°Ω%][^\d]*[²2]?\s*$/, function (m) { return /^\s*e[-+]?\d/i.test(m) ? m : ''; }); var us = document.getElementById(uid(v.id) + '-u'); if (us) us.value = p.unit; } };
        e.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); e.onchange(); solve(); } }; });
      el.querySelectorAll('[data-u]').forEach(function (e) { e.onchange = function () { s.u[e.dataset.u] = e.value; s.au = null; if (e.dataset.u === s.find && res) show(); else stale(); }; });
      el.querySelector('#exSolve').onclick = function () { solve(); }; el.querySelector('#exEg').onclick = function () { example(); }; el.querySelector('#exClear').onclick = clear;
      if (window.ExLink && ExLink.addButton) ExLink.addButton(); if (window.ExRead) ExRead.addButton();
    }
    function inP(o, p) { return { id: o.id + p, name: { en: 'Part ' + p, ar: 'الجزء ' + p }, list: o.list(p), def: o.def(p) }; }
    function textOpt(id, s) { var o = kind.opts.find(function (x) { return x.id === id; }); return s.o[id] === undefined ? o.def : s.o[id]; }
    function opt(o, s) { if (o.text) return '<label class="sx-f" for="' + uid('opt-' + o.id) + '">' + esc(T(o.name)) + '<input id="' + uid('opt-' + o.id) + '" class="sx-txt" data-opt="' + o.id + '" data-text type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(o.ph || '') + '" value="' + esc(textOpt(o.id, s)) + '"></label>'; var v = s.o[o.id] === undefined ? o.def || o.list[0][0] : s.o[o.id], i = uid('opt-' + o.id); return '<label class="sx-f" for="' + i + '">' + esc(T(o.name)) + '<select id="' + i + '" data-opt="' + o.id + '">' + o.list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(T(x[1])) + '</option>'; }).join('') + '</select></label>'; }
    function refocus(id) { var e = document.getElementById(id); if (e) e.focus(); }
    /* in Arabic text, keep "20 m/s" and "v = 0" left to right */
    function iso(t, rtl) { t = esc(t); t = (rtl === undefined ? L === 'ar' : rtl) ? t.replace(/[A-Za-z0-9½√Δ−μθφετρκΩ](?:(?!\. )[A-Za-z0-9 .=×÷+−\-()²½·\/°Δᵢ_⁰¹³⁴⁵⁶⁷⁸⁹⁻ⁿμθφετρκΩ%₀₁₂₃₄₅₆₇₈₉⁺→\[\]])*[A-Za-z0-9)²ᵢ°⁰¹³⁴⁵⁶⁷⁸⁹ⁿμθφετρκΩ%₀₁₂₃₄₅₆₇₈₉⁺⁻\]]|[A-Za-z0-9μθφετρκΩ]/g, function (m) { return '<bdi dir="ltr"' + (m.length < 24 ? ' style="white-space:nowrap"' : '') + '>' + m.replace(/_(\d+|[A-Za-z][A-Za-z0-9]*)/g, '<sub>$1</sub>') + '</bdi>'; }) : t.replace(/([A-Za-zΔμθφετρκ])_(\d+|[A-Za-z][A-Za-z0-9]*)/g, '$1<sub>$2</sub>'); return t; }
    function say(h, info) { msg.className = 'sx-msg' + (info ? ' info' : ''); msg.innerHTML = h; if (h) msg.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    function stale() { var K = st(kind); if (!K.keep) K.story = K.story; if (res) { res = null; show(); say(TX[L].stale, true); var t = document.getElementById(uid(K.find)); if (t && t.disabled) t.value = '?'; } else if (msg) say(''); }
    function clear() { var s = st(kind); s.v = {}; s.u = {}; s.au = null; s.story = null; s.read = null; s.from = null; shape(kind).vars.forEach(function (v) { if (!v.val) s.v[v.id] = ''; }); res = null; form(); show(); var f = el.querySelector('[data-v]:not(:disabled)'); if (f) f.focus(); }
    function example(quiet) { var s = st(kind), n = egN[kind.id] = ((egN[kind.id] === undefined ? -1 : egN[kind.id]) + 1) % kind.eg.length, e = kind.eg[n]; s.seen = true; s.o = Object.assign({}, e.o || {}); s.v = {}; s.u = {}; s.au = null; s.find = e.find; s.story = e.story; s.read = null; s.from = null; res = null;
      var K = shape(kind); K.vars.forEach(function (v) { s.v[v.id] = v.val || ''; }); for (var i in e.v) { var v = K.vars.find(function (x) { return x.id === i; }), p = parse(e.v[i], v.q); s.u[i] = p.unit || v.u || si(v.q); s.v[i] = p.unit && !p.f ? String(e.v[i]).replace(/\s*[A-Za-zμ°Ω%][^\d]*²?$/, '') : e.v[i]; } if (e.u) s.u[e.find] = e.u;
      form(); show(); var r = work(); if (r && r.sols && O.onIdle) O.onIdle(kind, r.sols, r.K); if (!quiet) refocus('exSolve'); }

    /* fill the form from another place (ex-read.js): d = {kind, set:[[key, text]…], find, story, read(L) -> [text]}. A key is an option or a quantity.
       It never solves: the teacher checks first. Returns {used:[…], bad:[…]}: the pairs that went into a box, and the pairs it could not use. */
    function fill(d) {
      var low = function (x) { return String(x).trim().toLowerCase(); }, k = O.kinds.find(function (x) { return low(x.id) === low(d.kind); }), bad = [], good = []; if (!k) return null;
      var s = st(k), K, all = [], used = {}, by = function (a, id) { return a.find(function (x) { return x.id === id; }) || a.filter(function (x) { return low(x.id) === low(id); }).slice(0, 2).reduce(function (p, x, i) { return i ? null : x; }, null); };
      s.seen = true; s.o = {}; s.v = {}; s.u = {}; s.au = null; s.from = {}; s.story = d.story ? { en: d.story, ar: d.story } : null; s.read = d.read || null;
      (k.opts || []).forEach(function (o) { if (o.inPart) [1, 2, 3, 4].forEach(function (p) { all.push(inP(o, p)); }); else all.push(o); });
      d.set.forEach(function (q, i) { var o = by(all, q[0]); if (!o) return; used[i] = 1; if (o.text) { s.o[o.id] = String(q[1]).trim(); return; } var x = o.list.find(function (y) { return low(y[0]) === low(q[1]); }); if (x) s.o[o.id] = x[0]; else used[i] = 0; });   // F can be a choice (up the ramp) and a quantity (50 N)
      K = shape(k); K.vars.forEach(function (v) { s.v[v.id] = v.val || ''; });
      all.forEach(function (o) { if (o.text || o.if && !o.if(s.o)) return; var c = s.o[o.id] === undefined ? o.def || o.list[0][0] : s.o[o.id], x = (o.list.find(function (y) { return y[0] === c; }) || [])[2]; for (var i in x) s.v[i] = x[i]; });
      var F = d.find && by(K.vars.filter(function (v) { return !v.nf; }), d.find); if (d.find && !F) bad.push(['FIND', d.find]); s.find = F ? F.id : K.find || k.find;
      d.set.forEach(function (q, i) { if (used[i]) return; var v = by(K.vars, q[0]), p; if (!v) return bad.push(q); if (v.id === s.find) return; p = parse(q[1], v.q); if (!p) return; if (p.bad) return bad.push(q);
        if (p.unit) s.u[v.id] = p.unit; s.v[v.id] = p.f || v.q === 'dir' && !p.unit ? String(q[1]).trim() : String(p.v); s.from[v.id] = 1; good.push(q); });
      kind = k; res = null; if (el) { form(); show(); } return { used: good, bad: bad };
    }

    /* the quantities of a kind with these options, for the questions of ex-read.js: [{id, q, s (symbol), name, nf}…] */
    function peek(id, set) {
      var k = O.kinds.find(function (x) { return x.id === id; }), o = {}; if (!k) return null; (k.opts || []).forEach(function (q) { (q.inPart ? [1, 2, 3, 4].map(function (p) { return inP(q, p); }) : [q]).forEach(function (y) { set.forEach(function (e) { if (e[0] === y.id && o[y.id] === undefined && y.text) o[y.id] = e[1]; else if (e[0] === y.id && o[y.id] === undefined && y.list.some(function (x) { return x[0] === e[1]; })) o[y.id] = e[1]; }); }); });
      return (k.setup ? k.setup(o) : k).vars.map(function (v) { return { id: v.id, q: UN[v.q] || v.q === 'dir' ? v.q : '', s: plain(v.s), name: nameOf(v), nf: v.nf }; });
    }

    /* read the form, run the engine; returns the result or null (and says why) */
    function work(talk) {
      var K = shape(kind), s = st(kind), X = TX[L], g = {}, stop = K.stop ? { m: iso(T(K.stop)) } : null, n = 0;
      var wu = K.own && si(K.own), first = K.own && K.vars.find(function (v) { var p = v.q === K.own && v.id !== s.find && parse(textOf(v), v.q); if (p && !p.bad) wu = p.unit || unitOf(v); return p; });
      var fw = K.own && !first && K.vars.find(function (v) { return v.id === s.find && v.q === K.own; }); if (fw && s.u[fw.id] && s.au !== fw.id) wu = s.u[fw.id];   // no pressure is given: work in the unit of the answer
      K.vars.forEach(function (v) { if (stop || v.id === s.find) return; var t = textOf(v), p = parse(t, v.q); if (!p) return; if (p.bad) { stop = { v: v, m: X.bad + ' ' + bd(esc(t)) }; return; }
        var x = (p.v * fac(v.q, p.unit || unitOf(v)) + off(v.q, p.unit || unitOf(v))) / (K.own === v.q ? fac(v.q, wu) : 1); if (v.abs) x = Math.abs(x); if (v.min0 && x < 0) { stop = { v: v, m: nameOf(v) + ' ' + X.neg + ' ' + sym(v) + '.' }; return; } g[v.id] = x; n++; });
      if (!stop && !n && !K.free) stop = { m: X.none };   // free: a kind that needs no number, such as balancing
      if (stop) { if (talk) { say(stop.m); var e = stop.v && document.getElementById(uid(stop.v.id)); if (e) { e.classList.add('sx-bad'); e.focus({ preventScroll: true }); } } return null; }
      if (K.byUnit) K.fixed = K.byUnit(wu);   // the gas constant R follows the pressure unit
      var r = engine(K).solve(g, s.find); r.given = g; r.K = K; K.wu = wu || null; r.find = s.find; r.kind = kind; return r;
    }
    /* like: true in a kind: the answer comes in the unit of a number of the same sort that the student typed (mL -> mL) */
    function K_like(r, F) { if (!r.K.like || F.like === false) return null; var v = r.K.vars.find(function (x) { return x.q && x.q === F.q && x.id !== F.id && r.given[x.id] !== undefined; }), p = v && parse(textOf(v), v.q); return v ? p.unit || unitOf(v) : null; }
    function K_wu(K, q) { return K.wu && q === K.own ? K.wu : si(q); }
    function solve() {
      var r = work(true); res = null; if (!r) { show(); return null; }
      var X = TX[L], names = function (a) { return '<ul style="margin:4px 0 0;padding-inline-start:20px">' + a.map(function (v) { return '<li>' + sym(v) + ' ' + esc(nameOf(v)) + '</li>'; }).join('') + '</ul>'; };
      if (r.err) { show(); if (r.err === 'clash') say(X.clash + ' ' + bd(sy(r.c.q.e.t)) + '<br>' + bd(fmt(r.c.l, 3) + ' ≠ ' + fmt(r.c.r, 3))); else if (r.err === 'cant' && r.no && r.no.ask) say(iso(T(r.no)), true); else if (r.err === 'cant') say(X.cant + (r.no && r.no !== true ? ' ' + iso(T(r.no)) : '') + (r.used && r.used.length ? '<br>' + X.gu + ' ' + r.used.map(function (x) { var v = r.K.vars.find(function (q) { return q.id === x.a.id; }); return bd(sy(v.s) + ' = ' + put(fmt(x.v, 3), v.q && UN[v.q] ? K_wu(r.K, v.q) : '')); }).join(L === 'ar' ? '، ' : ', ') + '. ' + X.gu2 : '')); else say(X[r.err] + names(r.vars.slice(0, 7))); return r; }
      /* the answer comes in the unit the student typed (km/h), until the student picks another one */
      var s = st(kind), F = r.K.vars.find(function (v) { return v.id === r.find; }), us; if (r.K.own && F.q === r.K.own && r.K.wu && (!s.u[F.id] || s.au === F.id)) { s.u[F.id] = r.K.wu; s.au = F.id; us = document.getElementById(uid(F.id) + '-u'); if (us) us.value = r.K.wu; }
      else if (K_like(r, F) && (!s.u[F.id] || s.au === F.id)) { s.u[F.id] = K_like(r, F); s.au = F.id; us = document.getElementById(uid(F.id) + '-u'); if (us) us.value = s.u[F.id]; }
      else if (F.auto && (!s.u[F.id] || s.au === F.id)) { var av = Math.abs(r.sols[0].k[F.id]), best = F.auto.filter(function (x) { return av / fac(F.q, x) >= .9995; }).sort(function (a, b) { return fac(F.q, b) - fac(F.q, a); })[0] || (av ? F.auto.slice().sort(function (a, b) { return fac(F.q, a) - fac(F.q, b); })[0] : F.auto[0]); s.u[F.id] = best; s.au = F.id; us = document.getElementById(uid(F.id) + '-u'); if (us) us.value = best; }
      say(''); res = r; show(); if (O.onSolve) O.onSolve(kind, r.sols, r.K, r.find);
      var top = out.closest('.panel'), o = out.getBoundingClientRect(); if (innerWidth < 860 || !top) out.scrollIntoView({ block: 'start', behavior: 'smooth' }); else top.scrollTo({ top: top.scrollTop + o.top - top.getBoundingClientRect().top - 8, behavior: 'smooth' });
      return r;
    }
    function show() {
      if (!out) return; if (!res) { out.hidden = true; out.innerHTML = ''; return; }
      var K = res.K, X = TX[L], F = K.vars.find(function (v) { return v.id === res.find; }), V = {}, wq = function (q) { return K.wu && q === K.own ? K.wu : si(q); }, u = unitOf(F), f = fac(F.q, u) / fac(F.q, wq(F.q)), S = res.sols, h, inU = function (x) { return (x - off(F.q, u)) / f; }; K.vars.forEach(function (v) { V[v.id] = v; });
      var w = function (v, id, n) { if (V[id].show) return V[id].show(v, K); var q = V[id].q; return put(fmt(v, n), q && UN[q] ? wq(q) : ''); };
      out.hidden = false; out.dir = L === 'ar' ? 'rtl' : 'ltr'; out.lang = L;
      var vals = S.map(function (s) { return F.show ? F.show(s.k[F.id], K) : put(fmt(inU(s.k[F.id]), F.dp ? 4 : 3), u); });
      h = '<h2>' + X.ans + '</h2><p class="sx-ans">' + bd(sy(F.s) + ' = ' + vals[0]) + vals.slice(1).map(function (v) { return ' ' + X.or + ' ' + bd(v); }).join('') + '<small>' + esc(nameOf(F)) + '</small></p>';
      var wt = typeof O.watch === 'function' ? O.watch(kind) : O.watch || X.watch; if (wt) h += '<div class="sx-btns"><button class="btn" type="button" id="exWatch">' + esc(T(wt)) + '</button></div>';
      var notes = [], zs = res.used.filter(function (x) { return !x.a.why; }); if (zs.length) notes.push(iso(X.zero) + ' ' + zs.map(function (x) { return bd(sy(V[x.a.id].s)); }).join(L === 'ar' ? '، ' : ', '));
      res.used.forEach(function (x) { if (x.a.why) notes.push(iso(T(x.a.why)) + ' ' + bd(sy(V[x.a.id].s) + ' = ' + w(x.v, x.a.id))); });
      if (res.dropped && S.length === 1) notes.push(X.keep + ' ' + bd(sy(F.s) + ' = ' + vals[0]) + '. ' + (kind.drop ? iso(T(kind.drop)) : X.time));
      (kind.note ? kind.note(S, L, res.find, K, res.given) || [] : []).forEach(function (n) { notes.push(iso(n)); });
      h += notes.map(function (n) { return '<p class="sx-note">' + n + '</p>'; }).join('');
      /* 1: what we know, in SI */
      h += '<ol class="sx-steps"><li><b>' + X.know + '</b>' + Object.keys(res.given).map(function (id) { var v = V[id], t = textOf(v), un = unitOf(v), p = parse(t, v.q), a = p.f ? p.f.sum : put(fmt(p.v, 6), p.unit || un); return '<span class="sx-eq">' + sy(v.s) + (v.part && !kind.partName ? ' (' + v.part + ')' : '') + ' = ' + (!p.f && (same(v.q, p.unit || un, wq(v.q)) || p.v === 0 && !off(v.q, p.unit || un)) ? put(fmt(p.v, 6), wq(v.q)) : a + ' = ' + w(res.given[id], id)) + '</span>'; }).join('') + '</li>';
      if (!Object.keys(res.given).length) h = h.replace('<li><b>' + X.know + '</b></li>', '');
      /* the steps; two answers are written side by side */
      S[0].steps.forEach(function (t, i) { var same = S.filter(function (s) { return s.steps[i] && s.steps[i].u === t.u && s.steps[i].q === t.q; }), list = []; same.forEach(function (s) { if (!list.some(function (x) { return x.v === s.steps[i].v && x.r.n === s.steps[i].r.n; })) list.push(s.steps[i]); });
        var v = V[t.u]; if (t.as) { h += '<li><b>' + esc(nameOf(v)) + '</b>' + iso(T(t.as.why)) + '<span class="sx-eq r">' + sy(v.s) + ' = ' + w(t.v, t.u) + '</span></li>'; return; }
        var tx = t.q.e.t, vs = t.q.e.sy && t.q.e.sy[t.u] || v.s, is = t.r.eq ? '' : sy(vs) + ' = ';   // eq: the line is an equation to solve, not "x = …"
         h += '<li><b>' + esc(nameOf(v)) + '</b><span class="sx-eq">' + sy(tx) + '</span>'; var one = list.every(function (x) { return x.r.n === list[0].r.n; });
        if (t.r.f && t.r.f !== tx.split(' = ')[1]) h += '<span class="sx-eq">' + is + sy(t.r.f) + '</span>'; else if (tx.split(' = ')[0] !== vs && t.r.f) h += '<span class="sx-eq">' + sy(vs) + ' = ' + sy(t.r.f) + '</span>';
        if (t.r.mid) h += t.r.mid.en ? '<p>' + iso(T(t.r.mid)) + '</p>' : '<span class="sx-eq">' + sy(t.r.mid) + '</span>';
        if (one) h += '<span class="sx-eq">' + is + t.r.n + '</span><span class="sx-eq r">' + sy(vs) + ' = ' + list.map(function (x) { return w(x.v, t.u); }).join(' ' + (L === 'ar' ? 'or' : X.or) + ' ') + '</span>';
        else list.forEach(function (x) { h += '<span class="sx-eq">' + sy(vs) + ' = ' + x.r.n + '</span><span class="sx-eq r">' + sy(vs) + ' = ' + w(x.v, t.u) + '</span>'; }); h += '</li>'; });
      if (!F.show && (f !== 1 && S[0].k[F.id] !== 0 || off(F.q, u))) h += '<li><b>' + (st(kind).au === F.id && F.auto ? X.want2 : X.want) + '</b><span class="sx-eq r">' + S.map(function (s, i) { return w(s.k[F.id], F.id) + ' = ' + vals[i]; }).join('<br>') + '</span></li>';
      out.innerHTML = h + '</ol>'; var box = document.getElementById(uid(F.id)); if (box && box.disabled) box.value = (F.show ? F.show(S[0].k[F.id], K) : fmt(inU(S[0].k[F.id]), F.dp ? 4 : 3)) + (S.length > 1 ? ' …' : ''); if (box) { box.style.fontSize = ''; if (box.scrollWidth > box.clientWidth + 1) box.style.fontSize = '13px'; }   // a long answer still fits its box
      if (wt) out.querySelector('#exWatch').onclick = function () { if (O.onWatch) O.onWatch(); };
    }
    function render(panel, lang) { L = lang || L; window.SolveKit.current = self; el = document.createElement('section'); el.className = 'group sx-form'; out = document.createElement('section'); out.className = 'group sx-out'; out.hidden = true; out.setAttribute('aria-live', 'off');
      panel.insertBefore(out, panel.firstChild); panel.insertBefore(el, out); if (!document.getElementById('sx-css')) { var c = document.createElement('style'); c.id = 'sx-css'; c.textContent = CSS; document.head.appendChild(c); }
      if (!st(kind).seen) example(true); else { form(); show(); } }
    return self = { render: render, solve: solve, example: example, fill: fill, peek: peek, test: function () { var r = work(); return !!(r && r.sols && r.sols.length); }, show: function () { form(); show(); }, get lang() { return L; }, get result() { return res; }, get kind() { return kind; }, state: ST, setKind: function (id) { kind = O.kinds.find(function (k) { return k.id === id; }) || kind; res = null; form(); show(); } };
  }

  window.SolveKit = { create: create, engine: engine, parse: parse, fmt: function (v, n) { return Math.abs(v) < 1e-12 ? '0' : fmt(v, n); }, num: fmt, units: UN };
})();
