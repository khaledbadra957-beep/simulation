/* A guided view of an existing experiment. Move the original controls, so measurements,
   keyboard bindings and simulation state survive the desktop/phone layout change. */
window.GuidedLayout = {
  mount(screen, spec) {
    const root = document.documentElement;
    const small = matchMedia('(max-width: 860px)');
    const layout = document.createElement('div');
    layout.className = 'gl-layout';
    layout.innerHTML = `
      <div class="gl-tools">
        <button type="button" data-gl="lab"></button><button type="button" data-gl="graph"></button>
        <span class="gl-spacer"></span><button type="button" data-gl="help"></button><button type="button" data-gl="lang"></button>
      </div>
      <div class="gl-stage"><div class="gl-bench"></div><div class="gl-plot"></div>
        <button type="button" data-gl="controls" aria-haspopup="dialog"></button></div>
      <div class="gl-transport"></div>
      <div class="gl-side"><section class="gl-guide">
        <h2></h2><ol></ol><button type="button" class="gl-main" data-gl="act"></button>
        <h3 class="gl-compare-title"></h3><div class="gl-presets"></div>
        <details><summary></summary><div class="gl-adjust"></div></details>
      </section></div>
      <section class="gl-explain"><h3 aria-level="2" role="heading"></h3><p></p><output dir="ltr" aria-live="off"></output></section>
      <dialog class="gl-dialog"><div class="gl-sheet-head"><b></b><button type="button" data-gl="close"></button></div></dialog>`;
    const find = selector => layout.querySelector(selector);
    const button = name => find('[data-gl="'+name+'"]');
    const guide = find('.gl-guide'), sheet = find('dialog');
    find('.gl-side').append(find('.gl-explain'));

    const originals = [];
    const instrumentPanels = [...screen.querySelectorAll(".lp-panel,.su-panel")];
    let active = false, graph = false, step = 0, language = 'en';
    try { language = localStorage.getItem('site-lang') === 'ar' ? 'ar' : 'en'; } catch (_) {}
    const tr = (english, arabic) => language === 'ar' ? arabic : english;
    function label(el, value) {
      if (el.textContent !== value) el.textContent = value;
    }
    const stages = spec.steps.map(() => find('ol').appendChild(document.createElement('li')));
    const presets = spec.presets.map((preset, i) => {
      const el = document.createElement('button');
      el.type = 'button'; el.textContent = preset; el.dir = 'ltr';
      el.onclick = () => { step = spec.choose(i); render(); };
      return find('.gl-presets').appendChild(el);
    });
    function render() {
      if (!active) return;
      const view = spec.read(step,tr);
      step = view.step;
      stages.forEach((el,i) => {
        label(el,tr(...spec.steps[i]));
        if (i === step) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
      });
      presets.forEach((el,i) => el.setAttribute('aria-pressed',String(i === view.preset)));
      const action = language === 'ar' ? view.action.replace(/\d+(?:\.\d+)? Hz/g, '\u2066$&\u2069') : view.action;
      label(button('act'),action);
      button('act').disabled = !!view.disabled;
      label(find('.gl-explain p'),view.note);
      label(find('.gl-explain output'),view.equation);
    }
    // Translate the labels on the original instruments without replacing their buttons or icons.
    const labels = Object.entries(spec.labels);
    const restore = new Map();
    function instrumentLabels() {
      for (const el of layout.querySelectorAll('.gl-transport button,.gl-transport dt,.gl-transport .flabel,.gl-adjust :is(h2,h3,summary,label,button,option,.flabel)')) {
        for (const node of el.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          const match = labels.find(([en,ar]) => en === node.textContent.trim() || ar === node.textContent.trim());
          if (!match) continue;
          const value = tr(...match);
          if (node.textContent.trim() === value) continue;
          restore.set(node,match);
          node.textContent = node.textContent.replace(node.textContent.trim(),value);
        }
      }
    }
    layout.addEventListener('click',() => { if (language === 'ar') queueMicrotask(instrumentLabels); });
    function translate() {
      layout.dir = language === 'ar' ? 'rtl' : 'ltr'; layout.lang = language;
      button('lang').lang = tr('ar','en');
      label(button('lang'),tr('العربية','English'));
      label(button('lab'),tr('Lab','المختبر')); label(button('graph'),tr('Graph','الرسم'));
      label(button('controls'),tr('Controls','أدوات التحكّم')); label(button('help'),tr('Help','مساعدة'));
      label(button('close'),tr('Close','إغلاق')); label(find('.gl-sheet-head b'),button('controls').textContent);
      sheet.setAttribute('aria-label',button('controls').textContent);
      label(guide.querySelector('h2'),tr(...spec.question)); label(find('.gl-compare-title'),tr('Quick compare','مقارنة سريعة'));
      label(guide.querySelector('summary'),tr('Fine-tune','ضبط دقيق')); label(find('.gl-explain h3'),tr('What the numbers show','ماذا توضّح القيم؟'));
      spec.translate?.(tr); instrumentLabels();
      render();
    }
    function switchView(showGraph) {
      graph = showGraph; layout.dataset.view = graph ? 'graph' : 'lab';
      button('lab').setAttribute('aria-pressed',String(!graph));
      button('graph').setAttribute('aria-pressed',String(graph));
      if (active) spec.draw(graph);
    }
    function closeSheet() {
      if (sheet.open) sheet.close();
      find('.gl-side').prepend(guide);
      button('controls').setAttribute('aria-expanded','false');
    }
    button('controls').onclick = () => {
      sheet.append(guide); sheet.showModal();
      button('controls').setAttribute('aria-expanded','true'); button('close').focus();
    };
    button('close').onclick = closeSheet;
    sheet.addEventListener('close',() => { if (!sheet.open) closeSheet(); });
    sheet.addEventListener('click',e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) closeSheet(); });
    button('lang').onclick = () => { language = tr('ar','en'); try { localStorage.setItem('site-lang',language); } catch (_) {} translate(); };
    button('help').onclick = () => window.LABHelp?.open();
    button('act').onclick = () => {
      step = spec.advance(step);
      if (sheet.open) closeSheet();
      render();
    };
    button('lab').onclick = () => switchView(false);
    button('graph').onclick = () => switchView(true);
    function sync() {
      const visible = !root.classList.contains('st-help') && spec.visible() && !screen.hidden && !document.querySelector('.tour-tip,.hp-card.say') && instrumentPanels.every(el => el.hidden);
      if (visible === active) return;
      active = visible;
      if (active) {
        // Parts and bench setup can reposition their own trays while open.
        for (const node of instrumentPanels) {
          const marker = document.createComment('instrument tray');
          node.before(marker); originals.push([marker,node]);
        }
        for (const [slot, nodes] of Object.entries(spec.slots())) {
          for (const node of nodes) {
            const marker = document.createComment('guided layout');
            node.before(marker); originals.push([marker,node]); find('.gl-'+slot).append(node);
          }
        }
        screen.append(layout); spec.enter?.(); screen.classList.add('gl-active'); translate(); switchView(false);
      } else {
        closeSheet();
        spec.leave?.();
        for (const [node,[en,ar]] of restore) {
          if (node.textContent.trim() === ar) node.textContent = node.textContent.replace(ar,en);
        }
        restore.clear();
        for (const [marker,node] of originals.splice(0)) marker.replaceWith(node);
        screen.classList.remove('gl-active'); layout.remove();
      }
    }
    /* Labs with tags (stage-tags.js): the page keeps its own layout and the student tells these steps (helper.js). */
    window.GuidedTale = host => host !== screen || !spec.visible() ? null : () => {
      const ar = !!window.PageLang?.ar(), say = (english, arabic) => ar ? arabic : english, view = spec.read(step,say);
      step = view.step;
      return { ar, title: say(...spec.steps[step]), text: [view.note, view.equation].filter(Boolean).join(' '), at: step + 1, n: spec.steps.length, back: null,
        go: ar ? view.action.replace(/\d+(?:\.\d+)? Hz/g, '\u2066$&\u2069') : view.action, next: { disabled: !!view.disabled, click() { step = spec.advance(step); } } };
    };
    const stateWatch = new MutationObserver(sync);
    for (const panel of instrumentPanels) stateWatch.observe(panel,{attributes:true,attributeFilter:['hidden']});
    stateWatch.observe(root,{attributes:true,attributeFilter:['data-phase','data-screen']});
    stateWatch.observe(screen,{attributes:true,attributeFilter:['hidden']});
    stateWatch.observe(document.body,{childList:true}); // Tours use the original layout and targets.
    small.addEventListener('change',() => { if (!small.matches) closeSheet(); if (active) { spec.resize?.(); switchView(false); } });
    document.addEventListener('DOMContentLoaded',sync);
    return {refresh:render, reset() { step = 0; render(); }};
  }
};
