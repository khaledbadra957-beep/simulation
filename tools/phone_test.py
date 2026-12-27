#!/usr/bin/python3
"""The phone test, iPhone part: every screen of a lab in WebKit, the engine of Safari, at the size an iPhone really shows (393x659: Safari's bars take the rest).
Chrome made small does not find Safari's own faults. Example: a long choice in a <select> made the whole page wider, only in WebKit.

  sudo apt-get install -y gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb dbus     (once, on Ubuntu)
  python3 tools/phone_test.py forces-lab density-lab --shots out
  python3 tools/phone_test.py all --jobs 4 --shots out          every page of the homepage (about 10 minutes)
  options: --size 393x659   --first (like a first visit)   --ar (Arabic)   --nopress (only look)

A 3D box that is empty in a picture: run that lab again with GALLIUM_DRIVER=softpipe in front. If it draws then, the software graphics of this
machine (Mesa llvmpipe) were wrong, not the lab (seen with charged-waves-lab).
It uses the rules of phone-check.js. It is Safari's engine, not a real iPhone: for the last word open phone-check.html on a phone."""
import sys, os, re, json, subprocess, threading, http.server, collections, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Site(http.server.SimpleHTTPRequestHandler):
    """the site as a touch phone sees it: the CSS question "is this a finger?" gets the answer yes"""
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(s, *a): pass
    def do_GET(s):
        f = s.translate_path(s.path)
        if not (f.endswith(('.html', '.css', '.js')) and os.path.isfile(f)): return super().do_GET()
        t = open(f, encoding='utf8').read()
        t = re.sub(r'\((any-)?(pointer: *coarse|hover: *none)\)', '(min-width:1px)', t); t = re.sub(r'\((any-)?(pointer: *fine|hover: *hover)\)', '(max-width:1px)', t)
        b = t.encode(); s.send_response(200); s.send_header('Content-Type', s.guess_type(f) + ';charset=utf-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)


SHIM = '''(function(){%s
var P=Element.prototype;delete P.requestFullscreen;delete P.webkitRequestFullscreen;delete P.webkitRequestFullScreen;try{delete Document.prototype.fullscreenEnabled;delete Document.prototype.webkitFullscreenEnabled}catch(e){}
Object.defineProperty(Navigator.prototype,'maxTouchPoints',{get:function(){return 5}});Object.defineProperty(Navigator.prototype,'platform',{get:function(){return 'iPhone'}});window.ontouchstart=null;})();'''
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1'


def worker(base, W, H, out, shots, first, ar, press, pages):
    import gi
    gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
    from gi.repository import Gtk, WebKit2, GLib
    start = '' if first else "try{localStorage.setItem('tour:any','1');localStorage.setItem('solve-hello','1')}catch(e){}"
    if ar: start += "try{localStorage.setItem('site-lang','ar')}catch(e){}"
    um = WebKit2.UserContentManager(); code = SHIM % start + open(ROOT + '/phone-check.js', encoding='utf8').read() + ';PhoneCheck.watch(window);'
    um.add_script(WebKit2.UserScript.new(code, WebKit2.UserContentInjectedFrames.TOP_FRAME, WebKit2.UserScriptInjectionTime.START, None, None))
    v = WebKit2.WebView(web_context=WebKit2.WebContext.new_ephemeral(), user_content_manager=um); s = v.get_settings(); s.set_user_agent(UA); s.set_enable_webgl(True)
    win = Gtk.Window(); win.set_decorated(False); win.set_default_size(W, H); v.set_size_request(W, H); win.add(v); win.show_all(); loop = GLib.MainLoop()

    def spin(ms): GLib.timeout_add(ms, loop.quit); loop.run()

    def js(body, limit=20000):
        box = [None]; tm = [0]
        def late(): box[0] = '"no answer from the page"'; tm[0] = 0; loop.quit(); return False
        def cb(o, r):
            if box[0] is None:
                try: box[0] = o.call_async_javascript_function_finish(r).to_string()
                except Exception as e: box[0] = json.dumps('script: ' + str(e)[:120])
                loop.quit()
        tm[0] = GLib.timeout_add(limit, late); v.call_async_javascript_function('return JSON.stringify(await (async()=>{' + body + '})())', -1, None, None, None, None, cb); loop.run()
        if tm[0]: GLib.source_remove(tm[0])
        try: return json.loads(box[0])
        except Exception: return box[0]

    def shot(name):
        if not shots: return
        def cb(o, r):
            try: o.get_snapshot_finish(r).write_to_png(f'{shots}/{name}.png')
            except Exception as e: print('picture', e, file=sys.stderr)
            loop.quit()
        v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, cb); loop.run()

    def load(u):
        ok = [0]
        def ch(o, e):
            if e == WebKit2.LoadEvent.FINISHED: ok[0] = 1; loop.quit()
        h = v.connect('load-changed', ch); v.load_uri(u); t = GLib.timeout_add(25000, loop.quit); loop.run(); v.disconnect(h)
        if ok[0]: GLib.source_remove(t)
        return ok[0]

    lst = lambda x: x if isinstance(x, list) else [{'rule': 'test', 'say': str(x)}]
    for p in pages:
        R = {'': []}
        if not load(base + p + '.html'): R[''].append({'rule': 'slow', 'say': 'the page did not open in 25 seconds'})
        spin(700); ids = js('return PhoneCheck.screens(window)'); ids = ids if isinstance(ids, list) else []; n = 0
        if ids: shot(p + '.menu'); R['menu'] = lst(js('return PhoneCheck.look(window)'))
        for i in ids or ['']:
            if i: js('await PhoneCheck.open(window,%s);return 1' % json.dumps(i))
            e = lst(js('return PhoneCheck.drawn(window,7000)')); spin(400); shot(p + '.' + (i or 'page')); R.setdefault(i, []).extend(e + lst(js('return PhoneCheck.look(window)')))
        for i in (ids or ['']) if press else []:
            if i: js('await PhoneCheck.open(window,%s);return 1' % json.dumps(i))
            b = js('return PhoneCheck.press(window,4000)', 25000)
            if isinstance(b, dict): n += b['pressed']; R[i] += b['found']
            else: R[i] += lst(b)
        R[''] += [{'rule': 'error', 'say': e} for e in js('return window.__pc') or [] if 'mp4' not in e]   # this WebKit has no video
        json.dump({'page': p, 'screens': len(ids) or 1, 'presses': n, 'r': R}, open(f'{out}/{p}.json', 'w'), ensure_ascii=False); print(p, 'done', flush=True)
    os._exit(0)


def main():
    a = sys.argv[1:]; opt = {}; pages = []
    while a:
        x = a.pop(0)
        if x in ('--first', '--ar', '--nopress'): opt[x[2:]] = 1
        elif x.startswith('--'): opt[x[2:]] = a.pop(0)
        else: pages.append(re.sub(r'\.html$', '', x))
    if not pages: print(__doc__); return 2
    if pages == ['all']: pages = [p for p in dict.fromkeys(re.findall(r'href="(?:\./)?([\w-]+)\.html', open(ROOT + '/index.html', encoding='utf8').read())) if p != 'index'] + ['index', 'solver']; pages = list(dict.fromkeys(pages))
    if 'part' in opt: k, m = map(int, opt['part'].split('/')); pages = pages[k - 1::m]
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Site); threading.Thread(target=srv.serve_forever, daemon=True).start()
    size = opt.get('size', '393x659').split('x'); out = tempfile.mkdtemp(); shots = os.path.abspath(opt['shots']) if 'shots' in opt else ''; Q = pages[:]; lock = threading.Lock()
    if shots: os.makedirs(shots, exist_ok=True)

    def run():
        while True:
            with lock:
                if not Q: return
                p = Q.pop(0)
            cmd = ['xvfb-run', '-a', '-s', '-screen 0 1200x1400x24', 'dbus-run-session', sys.executable, os.path.abspath(__file__), '--worker', json.dumps([f'http://127.0.0.1:{srv.server_port}/', int(size[0]), int(size[1]), out, shots, 'first' in opt, 'ar' in opt, 'nopress' not in opt, [p]])]
            try: subprocess.run(cmd, timeout=240, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except subprocess.TimeoutExpired: pass
            print('.', end='', flush=True)
    T = [threading.Thread(target=run) for _ in range(int(opt.get('jobs', 3)))]; [t.start() for t in T]; [t.join() for t in T]
    F = collections.defaultdict(list); sc = pr = 0
    for p in pages:
        f = f'{out}/{p}.json'
        if not os.path.exists(f): F['test | the page was not finished'].append(p); continue
        d = json.load(open(f)); sc += d['screens']; pr += d['presses']
        for i, v in d['r'].items():
            for x in v: F[x['rule'] + ' | ' + x['say']].append(p + ('#' + i if i else ''))
    print(f'\n{len(pages)} pages · {sc} screens · {pr} presses · WebKit {size[0]}×{size[1]}')
    for k, v in sorted(F.items()): print(k, '|', len(v), '·', ' '.join(list(dict.fromkeys(v))[:4]))
    return 1 if F else 0


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--worker': worker(*json.loads(sys.argv[2]))
    else: sys.exit(main())
