/* Collect the words of every lab story (English and Arabic), so that tools/story_voices.py can record them.
     node tools/story_texts.js              all pages, writes tools/story_lines.json
     node tools/story_texts.js optics,shm   only these pages (part of a page name); the other pages stay as they were
   Titration has no story: its card shows live readings.
   It opens each lab, each screen, each step, and reads what the student's card would say (StageTags.story). */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'story_lines.json'), want = (process.argv[2] || '').split(',').filter(Boolean);
const plain = t => t.replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
const pages = fs.readdirSync(ROOT).filter(f => /\.html$/.test(f)).filter(f => { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); return /lab-guide\.js/.test(s) && /sim-kit\.js|guided-layout\.js/.test(s) && !/^titration/.test(f) && (!want.length || want.some(w => f.includes(w))); });
const walk = async () => {   // in the page: every step of the story on this screen
  const wait = ms => new Promise(r => setTimeout(r, ms)), get = () => window.StageTags && StageTags.story(), T = [], add = t => { if (t && t.text) T.push([!!t.ar, t.text]); }; let t = get(); if (!t) return T;
  const S = document.querySelector('.screen:not([hidden])') || document, d = [...S.querySelectorAll('.sk-dots button')];
  if (d.length) for (const b of d) { b.click(); await wait(70); add(get()); }
  else if (t.pick) for (let i = 0; i < t.pick.options.length; i++) { t.pick.selectedIndex = i; t.pick.dispatchEvent(new Event('change', { bubbles: true })); await wait(90); t = get(); add(t); if (!t || !t.pick) break; }
  else for (let i = 0; i < 12; i++) { add(t); const at = t.at; if (!t.next || t.next.disabled || t.n && t.at >= t.n) break; t.next.click(); await wait(120); t = get(); if (!t || t.at <= at) break; }
  return T; };
server.listen(0, async () => {
  const base = 'http://localhost:' + server.address().port + '/', b = await chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis', '--mute-audio'] }), got = {}, todo = pages.flatMap(f => ['en', 'ar'].map(l => [f, l]));
  const work = async () => { for (let j; (j = todo.shift());) { const [f, lang] = j, p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(l => { localStorage.setItem('tour:any', '1'); localStorage.setItem('helper-story', 'off'); localStorage.setItem('solve-hello', '1'); localStorage.setItem('site-lang', l); }, lang);
    await p.goto(base + f); await p.waitForTimeout(800); const ids = await p.evaluate(() => window.LAB && LAB.screens ? LAB.screens.map(s => s.id) : []);
    for (const id of ids) { await p.evaluate(h => { location.hash = h; }, id); await p.waitForTimeout(260);
      for (let t = 0; t < 2; t++) { const on = await p.evaluate(ar => { const s = StageTags.story(); if (!s || s.ar === ar) return 0; const x = [...document.querySelectorAll('button')].find(e => e.getClientRects().length && (ar ? /^(عربي|العربية|ع)$/ : /^(English|EN)$/i).test(e.textContent.trim())); if (x) x.click(); return x ? 1 : 0; }, lang === 'ar'); if (!on) break; await p.waitForTimeout(400); }
      const r = await p.evaluate(walk).catch(e => { console.log(f, id, e.message.slice(0, 80)); return []; }), g = got[f.slice(0, -5)] = got[f.slice(0, -5)] || { en: {}, ar: {} };
      for (const [ar, t] of r) g[ar ? 'ar' : 'en'][plain(t)] = 1; }
    await p.close(); } };
  await Promise.all([work(), work(), work()]); await b.close(); server.close();
  const old = want.length && fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  for (const f of pages) { const k = f.slice(0, -5), g = got[k]; delete old[k]; if (g && (Object.keys(g.en).length || Object.keys(g.ar).length)) old[k] = { en: Object.keys(g.en), ar: Object.keys(g.ar) }; }
  fs.writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(old).sort()), null, 1) + '\n'); for (const k in old) console.log(k, old[k].en.length, old[k].ar.length);
});
