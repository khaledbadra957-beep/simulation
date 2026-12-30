#!/usr/bin/env python3
"""Assemble a stage-ui lab page from parts.
usage: mklab.py <dir>   where <dir> holds meta.json, style.css, body.html, lab.js
meta.json: {file, title, desc, tag, tabs:[[id,label],...], colors:[extra css var names]}
"""
import json, os, re, sys, html
D = sys.argv[1]
B = os.path.dirname(os.path.abspath(__file__))
m = json.load(open(os.path.join(D, 'meta.json'), encoding='utf-8'))
head = open(os.path.join(B, 'head_base.html'), encoding='utf-8').read()
stem = m['file'][:-5]
head = head.replace('<title>Electrons and Periodic Trends</title>', '<title>%s</title>' % m['title'])
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % html.escape(m['desc']), head)
head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % html.escape(m['desc']), head)
head = head.replace('Electrons and Periodic Trends · Mr Khaled', m['title'] + ' · Mr Khaled')
head = head.replace('electrons-lab.html', m['file']).replace('og/electrons-lab.jpg', 'og/%s.jpg' % stem)
head = head.replace('Electrons and Periodic Trends: a picture of the lab', m['title'] + ': a picture of the lab')
head = re.sub(r'/\* Same lab-bench layout[^*]*\*/', '/* Same lab-bench layout as the other labs. */', head)
# "look": "bench" in meta.json: the new look (site.css), with its one font and the colour of the grade
if m.get('look') == 'bench':
    head = head.replace('<html lang="en" class="stage-ui">', '<html lang="en" class="stage-ui look-bench" data-g="%s">' % m['card']['g'].split()[0])
    head = re.sub(r'family=Atkinson[^"\']*?&display=swap', 'family=Rubik:wght@400..900&display=swap', head)
    assert 'stage-ui look-bench' in head and 'Rubik' in head
assert 'Electrons' not in head, 'leftover title'
css = open(os.path.join(D, 'style.css'), encoding='utf-8').read()
body = open(os.path.join(D, 'body.html'), encoding='utf-8').read()
js = open(os.path.join(D, 'lab.js'), encoding='utf-8').read()
EXB = '''<section class="screen solo" id="p-ex" data-screens="ex" role="tabpanel" hidden><div class="solo-in">
  <div class="benchhead"><h2>Exercise</h2><div class="transport"><button class="btn" type="button" id="exEg">Example</button>
   <button class="btn primary" type="button" id="exSolve"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>Solve it in the lab</button></div></div>
  <div class="card"><div class="field"><span class="flabel">Kind of exercise</span>
   <div class="seg" role="group" aria-label="Kind of exercise" id="exKSeg" style="width:auto;flex-wrap:wrap">%s</div></div>
   <div class="exgrid" id="exF"></div><p class="note" id="exMsg"></p><p id="exText" class="q" style="font-size:1rem"></p></div>
 </div></section>
 <section class="screen solo" id="p-chal" data-screens="chal" role="tabpanel" hidden><div class="solo-in">
  <div class="benchhead"><h2>Challenge</h2><span class="mono" id="score">Score 0 / 0</span></div>
  <p class="q" id="qText"></p><div class="opts" id="qOpts"></div><p class="status" id="qStatus" aria-live="polite" hidden></p>
  <div class="transport"><button class="btn primary" id="qNext" type="button">Next question</button></div>
 </div></section>''' % ''.join('<button type="button" data-exk="%s" aria-pressed="%s">%s</button>' % (k, 'true' if i == 0 else 'false', t) for i, (k, t) in enumerate(m.get('exk', [])))
body = body.replace('<!--EXCHAL-->', EXB)
core = open(os.path.join(B, 'core_base.js'), encoding='utf-8').read()
if m.get('shared', True): core += '\n' + open(os.path.join(B, 'chal_base.js'), encoding='utf-8').read()
cols = ['stage','surface','ink','muted','line','grid','accent','brass','rose','ok','bad','a','b','prod'] + m.get('colors', [])
core = re.sub(r"\['stage','surface'[^\]]*\]", repr(cols).replace(' ', ''), core, count=1)
core = re.sub(r"let tab='[a-z]+';", "let tab='%s';" % m['tabs'][0][0], core)
core = re.sub(r"const TABS=\[[^\]]*\];", 'const TABS=%s;' % json.dumps([t[0] for t in m['tabs']]), core)
tabs = '\n'.join(' <button class="tab" role="tab" aria-selected="%s" data-tab="%s" aria-controls="p-%s">%s</button>' % ('true' if i == 0 else 'false', t[0], t[0], t[1]) for i, t in enumerate(m['tabs']))
header = '''</style><script src="lab-viz.js"></script><script src="parts.js"></script><link rel="stylesheet" href="site.css"></head><body>

<header class="topbar">
 <a class="tb-back" href="index.html" aria-label="All simulations"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
 <h1>%s</h1>
 <span class="tb-tag">%s</span>
 <span class="tb-space"></span>
 <button class="tb-btn" type="button" data-tool="fs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Full screen</span></button>
 <button class="tb-btn" type="button" data-tool="theme"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg><span>Dark</span></button>
</header>
<button id="fsBtn" type="button" hidden></button><button id="themeBtn" type="button" hidden></button>
<div class="tabs" role="tablist" hidden>
%s
</div>
''' % (m['title'], m['tag'], tabs)
out = head + '\n/* ---------- this lab ---------- */\n' + css + header + body + '\n<script>\n' + core + '\n' + js + '\n</script>\n<script src="tour.js" defer></script>\n<script src="lab-guide.js" defer></script>\n</body></html>\n'
dst = os.path.join(os.path.dirname(B), m['file'])
open(dst, 'w', encoding='utf-8').write(out)
print('wrote', dst, len(out))
