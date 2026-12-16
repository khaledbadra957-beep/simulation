#!/usr/bin/env python3
"""Register a lab: index card, lab-guide entries (lab-guide.js and lab-guide-text.js), thumbs PREP. usage: addlab.py <dir> (meta.json has card, guide, answers, cfg, ph, prep)"""
import json, os, re, sys
from home_catalog import static_catalog
D = sys.argv[1]; S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = json.load(open(os.path.join(D, 'meta.json'), encoding='utf-8')); f = m['file']; stem = f[:-5]
J = lambda o: json.dumps(o, ensure_ascii=False)
# index card
p = os.path.join(S, 'index.html'); s = open(p, encoding='utf-8').read()
card = dict(m['card']); card = {'f': f, **card}
txt = '{\n' + ',\n'.join('%s: %s' % (J(k), J(v)) for k, v in card.items()) + '\n},\n'
s = re.sub(r'\{\n"f": "%s",.*?\n\},\n' % re.escape(f), '', s, flags=re.S)
a = 'var LABS = ['; i = s.index(a); j = s.index('{', i)
s = s[:j] + txt + s[j:]
if 'groups' in m:
    for g, name in m['groups']:
        if "['%s'," % g not in s:
            s = s.replace("['atoms', 'Light and the nucleus'],", "['atoms', 'Light and the nucleus'], ['%s', '%s']," % (g, name), 1)
open(p, 'w', encoding='utf-8').write(static_catalog(s))
# lab guide: the text goes in lab-guide-text.js, the screens and the HAS list in lab-guide.js
G = m['guide']
gtxt = "    '%s': {\n" % f + ',\n'.join('      %s: %s' % (k, J(v)) for k, v in G.items()) + '\n    },\n'
for fname, items in [
    ('lab-guide-text.js', [
        ('GUIDES', "    'electrons-lab.html': {\n      big:", gtxt),
        ('ANSWERS', "    'electrons-lab.html': ['4s", "    '%s': %s,\n" % (f, J(m['answers'])))]),
    ('lab-guide.js', [
        ('HAS', "    'electrons-lab.html',\n", "    '%s',\n" % f),
        ('CFG', "    'electrons-lab.html': { hide:", "    '%s': %s,\n" % (f, J(m['cfg']))),
        ('PH', "    'electrons-lab.html': { intro:", "    '%s': %s,\n" % (f, J(m['ph'])))])]:
    p = os.path.join(S, fname); s = open(p, encoding='utf-8').read()
    for name, anchor, entry in items:
        k = s.index(anchor)
        # remove an old entry of this file right before the anchor region
        old = entry.split('\n')[0]
        if old + ('\n' if name == 'HAS' else '') in s:
            a = s.index(old)
            if name == 'GUIDES':
                b = s.index('\n    },\n', a) + 8
            else:
                b = s.index('\n', a) + 1
            s = s[:a] + s[b:]
            k = s.index(anchor)
        s = s[:k] + entry + s[k:]
    open(p, 'w', encoding='utf-8').write(s)
# thumbs prep
p = os.path.join(S, 'tools/thumbs.py'); s = open(p, encoding='utf-8').read()
s = re.sub(r"  '%s': \".*\",\n" % re.escape(stem), '', s)
if m.get('prep'):
    a = "  'electrons-lab': \""; i = s.index(a); s = s[:i] + "  '%s': %s,\n" % (stem, J(m['prep'])) + s[i:]
if m.get('cardscreen'):
    s = s.replace("CARD = {", "CARD = {'%s': '%s', " % (stem, m['cardscreen']), 1) if "'%s':" % stem not in s.split('CARD = {')[1].split('}')[0] else s
open(p, 'w', encoding='utf-8').write(s)
print('registered', f)
