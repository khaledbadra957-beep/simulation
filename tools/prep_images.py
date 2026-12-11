#!/usr/bin/env python3
"""Prepare AI-made pictures (Nano Banana 3 / Google Flow) for the site.

Every helper (Claude, ChatGPT, Gemini) uses this, so all pictures are made the same way.
See docs/image-making.md.

  python3 tools/prep_images.py texture  <in.png|jpg> <name>   # square, seamless -> img/tex/<name>.webp (1024) + <name>-512.webp
  python3 tools/prep_images.py picture  <in.png|jpg> <name>   # wide picture    -> img/apparatus/<name>.webp (1600 wide) + <name>-800.webp
  python3 tools/prep_images.py check    <file>                # size and seam report only

Textures: the centre square is cut (dark edges dropped), then each edge is blended
with the opposite edge so the tile repeats with no visible line. Pictures are only
resized. Everything is saved as WebP for phones. Needs Pillow and numpy.
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def seam(a):
    a = a.astype(np.float32)
    return (float(np.abs(a[:, 0] - a[:, -1]).mean()), float(np.abs(a[:, a.shape[1] // 2] - a[:, a.shape[1] // 2 + 1]).mean()),
            float(np.abs(a[0] - a[-1]).mean()), float(np.abs(a[a.shape[0] // 2] - a[a.shape[0] // 2 + 1]).mean()))


def make_seamless(a, k):
    a = a.astype(np.float32)
    h, w, _ = a.shape
    t = np.linspace(0, 1, k, dtype=np.float32)[None, :, None]
    b = a[:, :w - k].copy()
    b[:, :k] = a[:, w - k:] * (1 - t) + a[:, :k] * t
    h, w, _ = b.shape
    t = np.linspace(0, 1, k, dtype=np.float32)[:, None, None]
    c = b[:h - k].copy()
    c[:k] = b[h - k:] * (1 - t) + b[:k] * t
    return c.clip(0, 255).astype(np.uint8)


def report(path):
    im = Image.open(path).convert('RGB')
    lr, lr_in, tb, tb_in = seam(np.asarray(im))
    print(f'{os.path.basename(path)}: {im.size[0]}x{im.size[1]}, {os.path.getsize(path) // 1024} KB, '
          f'edge L/R {lr:.1f} (middle {lr_in:.1f}), T/B {tb:.1f} (middle {tb_in:.1f})')
    return lr / max(lr_in, 1), tb / max(tb_in, 1)


def texture(src, name):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    s = int(min(w, h) * 0.9)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2))
    a = np.asarray(im)
    lr, lr_in, tb, tb_in = seam(a)
    if lr > 1.4 * lr_in or tb > 1.4 * tb_in:
        a = make_seamless(a, max(32, s // 10))
        print('edges blended to make the tile seamless')
    out = os.path.join(ROOT, 'img', 'tex')
    os.makedirs(out, exist_ok=True)
    t = Image.fromarray(a).resize((1024, 1024), Image.LANCZOS)
    t.save(os.path.join(out, name + '.webp'), 'WEBP', quality=80)
    t.resize((512, 512), Image.LANCZOS).save(os.path.join(out, name + '-512.webp'), 'WEBP', quality=78)
    for f in (name + '.webp', name + '-512.webp'):
        report(os.path.join(out, f))


def picture(src, name):
    im = Image.open(src)
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    out = os.path.join(ROOT, 'img', 'apparatus')
    os.makedirs(out, exist_ok=True)
    for width, suffix, q in ((1600, '', 82), (800, '-800', 80)):
        r = im.resize((width, round(im.size[1] * width / im.size[0])), Image.LANCZOS) if im.size[0] > width else im
        p = os.path.join(out, name + suffix + '.webp')
        r.save(p, 'WEBP', quality=q)
        print(f'{os.path.basename(p)}: {r.size[0]}x{r.size[1]}, {os.path.getsize(p) // 1024} KB')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('texture', 'picture', 'check'):
        print(__doc__)
        sys.exit(1)
    mode, src = sys.argv[1], sys.argv[2]
    if mode == 'check':
        report(src)
    else:
        if len(sys.argv) < 4:
            sys.exit('give an output name, for example: copper-plate')
        name = sys.argv[3]
        if not name.replace('-', '').isalnum() or name != name.lower():
            sys.exit('name: lower case letters, digits and - only')
        (texture if mode == 'texture' else picture)(src, name)
