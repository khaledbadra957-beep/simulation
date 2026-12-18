"""Make the thumbnails the site uses (DESIGN.md §2, §7).
   thumbs/<lab>-card.jpg      one picture per lab for the homepage card (640x400)
   thumbs/<lab>-<screen>.jpg  one per screen of a stage-layout lab, for the bottom bar and home screen (320x200)
Run from the repo folder with a local server on :8765:  python3 -m http.server 8765 & python3 tools/thumbs.py [lab ...]
Needs playwright + chromium. Fonts load from Google Fonts (or a local copy, see FONT_ROUTE)."""
import asyncio, sys, os, glob, io
from playwright.async_api import async_playwright
from PIL import Image
BASE = 'http://localhost:8765/'
OUT = 'thumbs'
ROUTE = os.environ.get('FONT_ROUTE')  # optional: path to a module with an async route(r) for offline fonts

def cover(png, w, h):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    r = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * r)), max(h, round(im.height * r))), Image.LANCZOS)
    x = (im.width - w) // 2; y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

# a good moment to photograph, per lab (runs in the page before the picture is taken)
PREP = {
  'esterification-lab': "document.querySelector('[data-tab=eq]').click()",
  'gas-laws-lab': "(()=>{if(tab==='law'&&!g.pts.length){setLaw('boyle');[2.5,1.25,0.8,4].forEach(v=>{setV(v);record()});setV(1.6)}if(tab==='graham'&&!gh.done){gh.t=99;gh.done=true;gUI();drawTube()}})()",
  'solutions-lab': "(()=>{if(tab==='sol'&&S.add<1){S.salt=0;S.T=20;S.add=40;S.D=0;sMix();sUI()}if(tab==='mix'){M.torch=true;mUI()}})()",
  'acids-bases-ph-lab': "(()=>{if(tab==='buf'&&B.drops===0){for(let i=0;i<6;i++)bDrop(1)}})()",
  'ionic-compounds-lab': "(()=>{if(tab==='ion'&&!IB.done){IB.cat=1;IB.an=4;IB.t=1;IB.done=true;iUI()}})()",
  'molecule-shapes-lab': "(()=>{if(tab==='lewis'&&LW.step<5){LW.m=1;LW.step=5;lUI()}if(tab==='shape'){SH.m=2;SH.pol=true;shUI()}})()",
  'mole-lab': "(()=>{if(tab==='hyd'&&HY.step<5){hyAuto()}if(tab==='sto'&&!ST.done){ST.r=1;ST.n=[3,3];ST.done=true;ST.t=1;stUI()}})()",
  'density-lab': "(()=>{if(tab==='rock'){if(!window.__rk)drawAll();if(window.__rk)__rk.goBeat(6)}if(tab==='meas'&&DM.step<4){while(DM.step<4)dmNext()}if(tab==='graph'&&!GR.pts.length){[1,4,6].forEach(i=>{GR.s=i;for(let k=0;k<4;k++)grAdd()});grUI()}})()",
  'mixtures-lab': "(()=>{if(tab==='sep'&&SP.log.length===0){['mag','water','filt'].forEach(t=>spDo(t,true))}if(tab==='chrom'&&CH.t<1){CH.t=1;CH.run=false;chUI()}})()",
  'atom-lab': "(()=>{if(tab==='ruth'&&RU.n<50){for(let i=0;i<400;i++)ruStep(1/30);RU.on=true}if(tab==='build'){BA.p=6;BA.n=8;BA.e=6;baUI()}})()",
  'redox-lab': "(()=>{if(tab==='bal'&&BL.step<7){BL.r=4;BL.step=7;blUI()}})()",
  'electrolysis-lab': "(()=>{if(tab==='cell'){CL.V=1.6;CL.t=40;clUI()}if(tab==='elec'){EL.s=2;EL.t=600;elUI()}})()",
  'organic-reactions-lab': "(()=>{if(tab==='rx'){OR.r=9;OR.t=1;orUI()}if(tab==='poly'&&PL.n<5){PL.m=1;PL.n=6;plUI()}})()",
  'nuclear-lab': "(()=>{if(tab==='band'&&BD.hist.length<2){bdSeries(true)}if(tab==='half'&&HL.t<1){HL.s=0;HL.t=HL.iso().h*2.2;hlSim(true);hlUI()}})()",
  'states-of-matter-lab': "(()=>{if(tab==='heat'&&H.q<1){H.q=qTot()*0.55;H.run=false;hUI()}if(tab==='phase'){setPT(373,30)}})()",
  'roller-coaster-lab': "(()=>{if(window.__rc){__rc.goBeat(2)}})()",
  'motion-graphs-lab': "(()=>{if(window.__mg1&&tab==='road'){__mg1.goBeat(4)}if(window.__mg2&&tab==='fall'){__mg2.goBeat(1)}})()",
  'forces-lab': "(()=>{if(window.__fo1&&tab==='push'){__fo1.goBeat(0)}if(window.__fo2&&tab==='lift'){__fo2.goBeat(1)}if(window.__fo3&&tab==='fall'){__fo3.goBeat(2)}})()",
  'ramp-friction-lab': "(()=>{if(tab==='floor'){if(!window.__rfFloor)drawAll();if(window.__rfFloor)__rfFloor.goBeat(1)}if(tab==='ramp'){if(!window.__rfRamp)drawAll();if(window.__rfRamp)__rfRamp.goBeat(4)}if(tab==='vectors'){if(!window.__rfVectors)drawAll();if(window.__rfVectors)__rfVectors.goBeat(1)}})()",
  'projectile-circular-lab': "(()=>{const go=(k,n)=>{if(!window[k])drawAll();const K=window[k];if(K){K.goBeat(n);K.state.t=K.state.stop!=null?K.state.stop-.001:K.state.T}};if(tab==='launch')go('__prLaunch',3);if(tab==='circle')go('__prCircle',5);if(tab==='relative')go('__prRelative',4)})()",
  'momentum-lab': "(()=>{const go=(k,n)=>{if(!window[k])drawAll();const K=window[k];if(K){K.goBeat(n);K.state.t=K.state.end-.001}};if(tab==='stop')go('__moStop',2);if(tab==='track')go('__moTrack',1);if(tab==='crash')go('__moCrash',1)})()",
  'optics-lab': "(()=>{const k=window.opticsKits?.[tab];if(k){k.goBeat(tab==='mirrors'?2:0);k.state.travel=k.state.model.end}})()",
  'fluids-lab': "(()=>{const k=window.fluidKits?.[tab];if(k){k.goBeat(tab==='buoyancy'?3:0);for(let i=0;i<5000&&!k.state.done;i++)specs[tab].module.step(0.02,k.P,k.state);k.setActive(true)}})()",
  'waveoptics-lab': "(()=>{const k=window.waveKits?.[tab];if(k){k.state.travel=k.state.end;k.setActive(true)}})()",
  'magnetism-lab': "(()=>{const go=(k,n,t)=>{if(!window[k])drawAll();const K=window[k];if(K){K.goBeat(n);if(t!=null)K.state.t=t}};if(tab==='fields')go('__mgFields',0,1.2);if(tab==='wires')go('__mgWires',4,1.5);if(tab==='force')go('__mgForce',0,1.2);if(tab==='motor')go('__mgMotor',0,0);if(tab==='charges')go('__mgCharges',0,1.8)})()",
  'shm-lab': "(()=>{const go=(k,n,t)=>{if(!window[k])drawAll();const K=window[k];if(K){K.goBeat(n);if(t!=null)K.state.t=t}};if(tab==='hooke')go('__shHooke',0,1.2);if(tab==='spring')go('__shSpring',0,0.18);if(tab==='pend')go('__shPend',0,0.15);if(tab==='res'){go('__shRes',0,0);const K=window.__shRes;if(K)for(let i=0;i<260;i++)RES.step(0.04,K.P,K.state)}})()",
  'sound-lab': "(()=>{const go=(k,n,t)=>{if(!window[k])drawAll();const K=window[k];if(K){K.goBeat(n);if(t!=null)K.state.t=t}};if(tab==='speed'){go('__snSpeed',0,0);const K=window.__snSpeed;if(K)for(let i=0;i<36;i++)SPD.step(0.04,K.P,K.state)}if(tab==='doppler'){go('__snDoppler',0,0);const K=window.__snDoppler;if(K)for(let i=0;i<32;i++)DOP.step(0.04,K.P,K.state)}if(tab==='pipes')go('__snPipes',0,0.22);if(tab==='tube'){go('__snTube',0,0.18);const K=window.__snTube;if(K)TUB.act('markEx2',K.state,K.P)}})()",
  'gravitation-lab': "(()=>{if(!KITS[tab])drawAll();const K=KITS[tab];if(!K)return;if(tab.endsWith('3d'))K.goBeat(tab==='cannon3d'?2:0);if(tab==='cannon')__gravReset();if(tab==='sat'||tab==='sat3d')K.state.t=(K.state.t||0)+0.6})()",
  'chemistry-of-life-lab': "(()=>{const go=(k,n,t)=>{if(!window[k])drawAll();const K=window[k];if(K){if(K.goBeat)K.goBeat(n);if(t!=null)K.state.t=t}};if(tab==='prot3d')go('__lfProt3d',1,0.5);if(tab==='prot')go('__lfProt',0,0.5);if(tab==='enz3d')go('__lfEnz3d',0,0.5);if(tab==='enz')go('__lfEnz',0,0.5);if(tab==='carb3d')go('__lfCarb3d',3,0.4);if(tab==='carb')go('__lfCarb',0,0.4);if(tab==='dna3d')go('__lfDna3d',1,0.5);if(tab==='dna')go('__lfDna',0,0.5)})()",
  'electrons-lab': "(()=>{if(tab==='cfg'&&cf.z!==26){setZ(26);setMode('show')}if(tab==='trend'){tr.b=17;drawTrend()}if(tab==='light'&&!lt.lines.length){lt.lines=[3,4,5,6].map(n=>({nm:lam(n,2),lab:n+'→2'}));lt.e.n=2;showPhoton(lam(4,2));drawLight();drawSpec()}})()",
  'five-types-of-chemical-reactions': "document.querySelector('[data-tab=pat]').click()",
  'galvanic-cell-lab': "(()=>{const b=document.getElementById('swBtn');if(/Close/.test(b.textContent))b.click()})()",
  'pulse-at-a-boundary': "(()=>{const s=document.getElementById('scrub');document.getElementById('play').click();s.value=330;s.dispatchEvent(new Event('input'))})()",
}
# which screen makes the homepage card of a stage-layout lab (default: 'lab', else the first screen)
CARD = {'chemistry-of-life-lab': 'dna3d', 'gravitation-lab': 'sat3d', 'sound-lab': 'doppler', 'shm-lab': 'hooke', 'magnetism-lab': 'fields', 'waveoptics-lab': 'double', 'fluids-lab': 'buoyancy', 'optics-lab': 'mirrors', 'momentum-lab': 'stop', 'projectile-circular-lab': 'launch', 'ramp-friction-lab': 'floor', 'forces-lab': 'push', 'motion-graphs-lab': 'road', 'roller-coaster-lab': 'ride', 'mole-lab': 'sto', 'states-of-matter-lab': 'phase', 'organic-naming-lab': 'build', 'chemical-change-lab': 'signs'}

async def shot_screen(pg):
    """The visible screen's scene; for a solo (scrolling) screen, the part of it in view."""
    # The visible 3D scene, else the biggest visible drawing (a 2D screen can share its section with a hidden 3D scene).
    box = await pg.evaluate("""(() => { const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 120 && r.height > 80 && s.visibility !== 'hidden' && s.display !== 'none' && e.offsetParent !== null; };
      const sc = [...document.querySelectorAll('.screen:not([hidden]) .scene')].find(vis);
      let best = sc || null, area = 0;
      if (!best) document.querySelectorAll('.screen:not([hidden]) svg, .screen:not([hidden]) canvas').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.width * r.height > area) { area = r.width * r.height; best = e; } });
      if (!best) return null; const r = best.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()""")
    if box: return await pg.screenshot(clip={'x': box['x'], 'y': box['y'], 'width': box['w'], 'height': box['h']})
    r = await pg.evaluate("(() => { const e = document.querySelector('.screens').getBoundingClientRect(); return {x: e.left, y: e.top, w: e.width, h: e.height}; })()")
    return await pg.screenshot(clip={'x': r['x'], 'y': r['y'], 'width': r['w'], 'height': r['h']})

BIGGEST = """(() => {
  document.querySelectorAll('.lg-home,.lg-nav,.lg-btn,.intro,.start,.overlay').forEach(e => e.style.display = 'none');
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 120 && r.height > 80 && s.visibility !== 'hidden' && s.display !== 'none'; };
  let best = null, area = 0;
  document.querySelectorAll('.scene, canvas, svg, .stage, .bench-art, .apparatus').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); const a = r.width * r.height; if (a > area) { area = a; best = r; } });
  return best ? { x: best.left, y: best.top + scrollY, w: best.width, h: best.height } : null;
})()"""

async def main(only):
    labs = sorted(f[:-5] for f in os.listdir('.') if f.endswith('.html') and f != 'index.html')
    if only: labs = [l for l in labs if l in only]
    os.makedirs(OUT, exist_ok=True)
    route = None
    if ROUTE:
        sys.path.insert(0, os.path.dirname(ROUTE)); route = __import__(os.path.basename(ROUTE)[:-3]).route
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', None) or None, args=['--no-sandbox'])
        for lab in labs:
            src = open(lab + '.html', encoding='utf-8').read()
            stage = 'class="stage-ui"' in src
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='light')
            await ctx.add_init_script("try{localStorage.setItem('simkit.graphics','full')}catch(e){}")  # no slow-computer prompt in pictures
            pg = await ctx.new_page()
            if route: await pg.route('**/*', route)
            await pg.goto(BASE + lab + ('.html#lab' if stage else '.html#intro')); await pg.wait_for_timeout(2600)
            await pg.add_style_tag(content='.tour-offer,.xl-note{display:none!important}')   # never photograph the "New to this lab?" offer
            if stage:
                screens = await pg.evaluate("(window.LAB && LAB.screens || []).map(s => s.id)")
                for sid in screens:
                    await pg.evaluate(f"document.querySelector('.lg-nav [data-ph=\"{sid}\"]').click()"); await pg.wait_for_timeout(1400)
                    if lab in PREP: await pg.evaluate(PREP[lab]); await pg.wait_for_timeout(2000)
                    png = await shot_screen(pg)
                    cover(png, 320, 200).save(f'{OUT}/{lab}-{sid}.jpg', quality=82, optimize=True)
                card = CARD.get(lab) or ('lab' if 'lab' in screens else screens[0])
                await pg.evaluate(f"document.querySelector('.lg-nav [data-ph=\"{card}\"]').click()"); await pg.wait_for_timeout(1400)
                if lab in PREP: await pg.evaluate(PREP[lab]); await pg.wait_for_timeout(2000)
                png = await shot_screen(pg)
            else:
                if lab in PREP: await pg.evaluate(PREP[lab]); await pg.wait_for_timeout(1500)
                box = await pg.evaluate(BIGGEST)
                if box: png = await pg.screenshot(clip={'x': box['x'], 'y': box['y'], 'width': box['w'], 'height': box['h']}, full_page=True)
                else: png = await pg.screenshot()
            cover(png, 640, 400).save(f'{OUT}/{lab}-card.jpg', quality=80, optimize=True)
            print('ok', lab, '(stage)' if stage else '')
            await ctx.close()
        await b.close()

asyncio.run(main(sys.argv[1:]))
