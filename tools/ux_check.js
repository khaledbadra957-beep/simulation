/* Measures the main rules of the UI/UX checklist (.agents/skills/ui-ux-pro-max) on finished pages, so nobody has to guess.
   It opens every screen of a lab on a laptop, a smartboard and a phone, light and dark, English and Arabic.
     node tools/ux_check.js gas-laws-lab solutions-lab          all sizes
     node tools/ux_check.js gas-laws-lab --size 390 --lang ar   only the phone, only Arabic
   FAIL = must be fixed.  LOOK = a person must look (it can be right).  Ends with exit code 1 when there is a FAIL.
   Parts that every page shares (top bar, bottom bar) are listed as "shared": ChatGPT owns them, do not fix them in a lab.
   It needs playwright with chromium. It cannot see the drawings (canvas): look at the screenshots for those. */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { try { ({ chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'))); } catch (e2) { console.log('playwright is not installed: write "not tested" in the PR'); process.exit(2); } }
const args = process.argv.slice(2), opt = {}, pages = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i]) : pages.push(args[i].replace(/\.html$/, ''));
if (!pages.length) { console.log('node tools/ux_check.js <page> [<page>…] [--size 390|1440|1920] [--lang en|ar] [--theme light|dark]'); process.exit(2); }
const SIZES = [[390, 844], [1440, 900], [1920, 1080]].filter(s => !opt.size || s[0] === +opt.size), THEMES = ['light', 'dark'].filter(t => !opt.theme || t === opt.theme);
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { if (e || !f.startsWith(ROOT)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });

/* runs in the page, once for each screen */
function measure(phone, ar) {
  const out = [], seen = new Set(), add = (rule, el, say) => {
    const shared = !!el.closest('.topbar,.lg-nav,.lg-panel,.lh-panel,.lg-help,.sv-btn,.tour-tip'), t = (el.getAttribute('aria-label') || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 34), k = rule + t + say;
    if (!seen.has(k)) { seen.add(k); out.push({ rule, shared, say: `“${t}” ${say}` }); }
  };
  const vis = e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && +s.opacity > .05 && r.width > 1 && r.height > 1 && !e.closest('.vh,[hidden],[aria-hidden=true]'); };
  const rgb = c => { const m = c.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); if (/^color\(srgb/.test(c)) return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1]; return [v[0], v[1], v[2], v[3] ?? 1]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const f = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const back = e => { const st = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c[3] > 0) st.push(c); if (c[3] >= 1) break; } let b = [255, 255, 255, 1]; for (const c of st.reverse()) b = over(c, b); return b; };
  const off = e => e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[disabled],[aria-disabled=true],.locked');
  /* 1 · contrast of the text */
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const e = n.parentElement; if (!n.nodeValue.trim() || !e || /^(SCRIPT|STYLE|OPTION|TITLE|NOSCRIPT)$/.test(e.tagName) || !vis(e) || off(e)) continue;
    const s = getComputedStyle(e), b = back(e); if (!b) continue; let op = 1; for (let q = e; q; q = q.parentElement) op *= +getComputedStyle(q).opacity;
    const f = rgb(s.color); f[3] *= op; const c = ratio(over(f, b), b), px = parseFloat(s.fontSize), need = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
    if (c < need - .02) add('contrast', e, `contrast ${c.toFixed(2)}, needs ${need}`);
    if (px > 0 && px < 11) add('small text', e, `is ${+px.toFixed(1)}px`);
  }
  /* 2 · size and name of everything you can press */
  const name = e => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map(i => (document.getElementById(i) || {}).textContent || '').join(' ') || (e.labels && [...e.labels].map(l => l.textContent).join(' ')) || (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) ? '' : e.textContent) || e.title || (e.querySelector && e.querySelector('img[alt]') || {}).alt || '').trim();
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=tab],[role=slider],[tabindex="0"]')) {
    if (!vis(e) || e.type === 'hidden') continue;
    if (!name(e)) add('no name', e, `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}> has no name for screen readers`);
    if (phone && !off(e)) {
      const lab = /^(checkbox|radio)$/.test(e.type) && e.labels && e.labels[0], r = (lab || e).getBoundingClientRect(), inText = e.tagName === 'A' && e.closest('p,li');
      if (!inText && e.type !== 'range' && !(e.tagName === 'CANVAS') && (r.height < 43.5 || r.width < 43.5)) add('touch', e, `is ${Math.round(r.width)}×${Math.round(r.height)}, needs 44×44`);
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/^(range|checkbox|radio)$/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) add('zoom', e, `<${e.id || e.tagName}> has ${getComputedStyle(e).fontSize} text, needs 16px (iPhone zooms)`);
    }
  }
  /* 3 · layout */
  const wide = document.documentElement.scrollWidth - innerWidth; if (wide > 1) add('sideways', document.body, `page scrolls sideways by ${wide}px`);
  for (const e of document.querySelectorAll('button,h1,h2,h3,label,dt,dd,th,td,p,.status,.rule,.seg,.tabs')) {
    if (!vis(e) || getComputedStyle(e).display === 'inline') continue;
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) add('cut', e, `needs ${e.scrollWidth}px but has ${e.clientWidth}px`);
  }
  for (const e of document.querySelectorAll('main *, [role=tabpanel] *')) {
    const r = e.getBoundingClientRect(); if ((r.right < innerWidth + 3 && r.left > -3) || !vis(e) || e.closest('svg') && e.tagName !== 'svg') continue;
    let q = e.parentElement; while (q && !/auto|scroll/.test(getComputedStyle(q).overflowX)) q = q.parentElement;
    if (!q || q.scrollWidth <= q.clientWidth + 1 || q === document.body || q === document.documentElement) add('off screen', e, `goes ${Math.round(Math.max(r.right - innerWidth, -r.left))}px past the edge of the screen`);
  }
  /* 4 · headings */
  let last = 0; for (const h of document.querySelectorAll('h1,h2,h3,h4')) { if (!vis(h) || h.closest('.lg-panel,.lh-panel')) continue; const l = +h.tagName[1]; if (last && l > last + 1) add('headings', h, `h${last} is followed by h${l}`); last = l; }
  /* 5 · language */
  const R = [...document.querySelectorAll('main h2,main p,main .q')].find(vis) || document.body, L = (R.closest('[lang]') || { lang: '' }).lang; if ((L === 'ar') !== ar || (getComputedStyle(R).direction === 'rtl') !== ar) add('language', R, `says lang=${L} ${getComputedStyle(R).direction}`);
  if (ar) {
    const OK = /^(English|Inspire|Khaled|sin|cos|tan|log|atm|mmHg|mol|kPa|nRT|torr|STP|VSEPR|DNA|RNA|LED|min|rpm|amu|kcal|kJ|nm|cm|kWh|MeV|KMT|QR)$/;
    const lines = [...document.querySelectorAll('body *')].filter(e => vis(e) && !e.closest('.lg-panel,.lh-panel,[lang=en],.tb-lang')).flatMap(e => [...[...e.childNodes].filter(x => x.nodeType === 3).map(x => [e, x.nodeValue]), [e, e.getAttribute('aria-label')], [e, e.getAttribute('placeholder')]]).concat([...document.querySelectorAll('select')].filter(vis).flatMap(s => [...s.options].map(o => [s, o.textContent])));
    for (const [e, t] of lines) { const W = ((t || '').match(/[A-Za-z]{3,}/g) || []).filter(x => !OK.test(x) && !/^([A-Z][a-z]?)+$/.test(x)); if (W.length) add('English left', e, `has “${W.slice(0, 5).join(' ')}”`); }
  } else for (const e of document.querySelectorAll('body *')) for (const x of e.childNodes) if (x.nodeType === 3 && /[\u0600-\u06ff]{2}/.test(x.nodeValue) && vis(e) && !e.closest('[lang=ar],.ar,.tb-lang,.lg-help,.lg-panel,.lh-panel')) add('Arabic left', e, 'is Arabic on the English page');
  return out;
}
/* the ring around a control when you move with the Tab key */
async function focusRing(p) {
  const bad = []; await p.evaluate(() => document.activeElement && document.activeElement.blur());
  for (let i = 0; i < 24; i++) {
    await p.keyboard.press('Tab');
    const r = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e), par = e.parentElement ? getComputedStyle(e.parentElement) : s; const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== 'none' || par.boxShadow !== 'none' && /rgb/.test(par.boxShadow); return { ring, shared: !!e.closest('.topbar,.lg-nav,.lg-help'), t: (e.getAttribute('aria-label') || e.textContent || e.id || e.tagName).trim().slice(0, 30) }; });
    if (r && !r.ring) bad.push(r);
  }
  return bad;
}
const LOOK = new Set(['cut', 'small text', 'English left']);
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', b = await chromium.launch(), found = new Map(); let views = 0;
  const note = (pg, rule, shared, say, where) => { const k = [pg, rule, shared, say].join('|'); if (!found.has(k)) found.set(k, { pg, rule, shared, say, where: new Set() }); found.get(k).where.add(where); };
  const one = async (pg, [w, h], theme) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, colorScheme: theme, reducedMotion: 'reduce' }); await c.addInitScript(() => { localStorage.setItem('tour:any', '1'); });
    const p = await c.newPage(); p.on('pageerror', e => note(pg, 'console', false, e.message.slice(0, 120), w + ' ' + theme)); p.on('console', m => m.type() === 'error' && note(pg, 'console', false, m.text().slice(0, 120), w + ' ' + theme));
    await p.goto(base + pg + '.html#ex'); await p.waitForTimeout(600);
    const hasAr = await p.evaluate(() => !!document.querySelector('.tb-lang')), langs = ['en', 'ar'].filter(l => (!opt.lang || opt.lang === l) && (l === 'en' || hasAr)); if (!hasAr) note(pg, 'info', true, 'this page has no Arabic button', 'all');
    for (const l of langs) {
      if (l === 'ar') { await p.evaluate(() => document.querySelector('.tb-lang').click()); await p.waitForTimeout(150); }
      const tabs = await p.evaluate(() => [...document.querySelectorAll('.lg-nav [data-ph]')].map(x => x.dataset.ph).filter(x => x !== 'home'));
      for (const t of tabs.length ? tabs : ['']) {
        if (t) { await p.evaluate(s => document.querySelector('.lg-nav [data-ph="' + s + '"]').click(), t); await p.waitForTimeout(120); }
        views++; for (const f of await p.evaluate(`(${measure})(${w < 700},${l === 'ar'})`)) note(pg, f.rule, f.shared, f.say, `${t} ${w} ${theme} ${l}`);
        if (w === 1440) for (const f of await focusRing(p)) note(pg, 'focus', f.shared, `“${f.t}” shows no ring when you reach it with Tab`, `${t} ${w} ${theme} ${l}`);
      }
    }
    await c.close();
  };
  const jobs = pages.flatMap(pg => SIZES.flatMap(s => THEMES.map(t => () => one(pg, s, t)))); const run = async () => { while (jobs.length) await jobs.shift()(); }; await Promise.all([run(), run(), run(), run()]);
  await b.close(); server.close(); let fails = 0;
  for (const pg of pages) {
    const L = [...found.values()].filter(f => f.pg === pg), F = L.filter(f => !f.shared && !LOOK.has(f.rule)); fails += F.length; console.log(`\n== ${pg}: ${F.length ? F.length + ' FAIL' : 'PASS'}`);
    const show = (tag, list) => { for (const f of list.slice(0, 40)) console.log(`  ${tag} ${f.rule}: ${f.say}   [${[...f.where].slice(0, 2).join(' · ')}${f.where.size > 2 ? ` +${f.where.size - 2}` : ''}]`); if (list.length > 40) console.log(`  … ${list.length - 40} more`); };
    show('FAIL', F); show('LOOK', L.filter(f => !f.shared && LOOK.has(f.rule))); show('shared', L.filter(f => f.shared));
  }
  console.log(`\n${views} screens measured, ${fails} FAIL`); process.exit(fails ? 1 : 0);
})();
