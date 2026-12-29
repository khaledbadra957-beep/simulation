/* The phone test, Android part: opens every screen of a lab on a small phone with touch, checks it with phone-check.js and presses everything.
     node tools/phone_test.js forces-lab density-lab                 a small Android phone, 360×640
     node tools/phone_test.js forces-lab --size 667x331              an iPhone held sideways
     node tools/phone_test.js forces-lab --lang ar --press off       Arabic, only looking
     node tools/phone_test.js forces-lab --first on --shots out      like a first visit (tour card, long icon), with pictures in out/
     node tools/phone_test.js gas-laws-lab --present on --size 1920x1080   the classroom screen in Present mode (off: the same screen without it)
     node tools/phone_test.js all --webgl off                        every page of the homepage, without 3D (faster)
   The iPhone part is tools/phone_test.py (Safari's engine). The real phone: open phone-check.html on it. Needs playwright with chromium. */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const opt = {}, args = process.argv.slice(2); let pages = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i]) : pages.push(args[i].replace(/\.html$/, ''));
if (!pages.length) { console.log('node tools/phone_test.js <page>… | all [--size 360x640] [--lang ar] [--press off] [--first on] [--webgl off] [--present on --size 1920x1080] [--shots dir] [--jobs 3]'); process.exit(2); }
if (pages[0] === 'all') pages = [...new Set([...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/href="(?:\.\/)?([\w-]+)\.html/g)].map(m => m[1]))].filter(p => p !== 'index').concat('index', 'solver').filter((p, i, a) => a.indexOf(p) === i);
if (opt.part) { const [a, b] = opt.part.split('/').map(Number); pages = pages.filter((p, i) => i % b === a - 1); }
const [W, H] = (opt.size || '360x640').split('x').map(Number), TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { if (e || !f.startsWith(ROOT)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
const found = new Map(); let screens = 0, presses = 0;
const note = (p, s, f) => { const k = f.rule + ' | ' + f.say; if (!found.has(k)) found.set(k, []); found.get(k).push(p + (s ? '#' + s : '')); };
async function one(b, name) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: opt.shots || opt.present ? 1 : 2, isMobile: !opt.present, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-A156B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36' }), p = await c.newPage();
  await p.addInitScript({ content: `${opt.first === 'on' ? '' : "try{localStorage.setItem('tour:any','1');localStorage.setItem('solve-hello','1')}catch(e){}"}${opt.lang === 'ar' ? "try{localStorage.setItem('site-lang','ar')}catch(e){}" : ''}${opt.present ? `try{localStorage.setItem('lg:present','${opt.present === 'on' ? 1 : 0}')}catch(e){}` : ''}` });
  await p.addInitScript({ path: path.join(ROOT, 'phone-check.js') }); await p.addInitScript('PhoneCheck.watch(window)');
  try {
    await p.goto(`http://127.0.0.1:${server.address().port}/${name}.html`, { waitUntil: 'load', timeout: 40000 }); await p.waitForTimeout(700);
    const ids = await p.evaluate(() => PhoneCheck.screens(window)), shot = s => opt.shots ? p.screenshot({ path: path.join(opt.shots, `${name}.${s}.png`) }) : 0;
    if (ids.length) { await shot('menu'); (await p.evaluate(() => PhoneCheck.look(window))).forEach(f => note(name, 'menu', f)); }
    for (const id of ids.length ? ids : ['']) { screens++; if (id) await p.evaluate(i => PhoneCheck.open(window, i), id); (await p.evaluate(() => PhoneCheck.drawn(window, 5000))).forEach(f => note(name, id, f)); await shot(id || 'page'); (await p.evaluate(() => PhoneCheck.look(window))).forEach(f => note(name, id, f)); }
    if (opt.press !== 'off') for (const id of ids.length ? ids : ['']) { if (id) await p.evaluate(i => PhoneCheck.open(window, i), id); const r = await p.evaluate(() => PhoneCheck.press(window, 4000)); presses += r.pressed; r.found.forEach(f => note(name, id, f)); }
    (await p.evaluate(() => window.__pc)).forEach(e => note(name, '', { rule: 'error', say: e }));
  } catch (e) { note(name, '', { rule: 'test', say: e.message.split('\n')[0].slice(0, 140) }); }
  await c.close();
}
(async () => {
  if (opt.shots) fs.mkdirSync(opt.shots, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await pw.chromium.launch({ args: opt.webgl === 'off' ? ['--disable-3d-apis'] : [] }), n = pages.length, Q = pages.slice();
  await Promise.all(Array.from({ length: +opt.jobs || 3 }, async () => { for (let p; (p = Q.shift());) await one(b, p); })); await b.close(); server.close();
  console.log(`${n} pages · ${screens} screens · ${presses} presses · ${W}×${H}`); [...found].sort().forEach(([k, v]) => console.log(k + ' | ' + v.length + ' · ' + [...new Set(v)].slice(0, 4).join(' ')));
  process.exit([...found.keys()].length ? 1 : 0);
})();
