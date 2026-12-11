/* Mockup-only catalogue behaviour. The static entries also work without JavaScript. */
(() => {
  const root = document.documentElement;
  const byId = id => document.getElementById(id);
  const tr = (en, ar) => root.lang === 'ar' ? ar : en;
  window.T = tr;
  const normalize = text => text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(^| )ال(?=\p{L}{2})/gu,'$1').trim();
  const data = JSON.parse(byId('lab-data').textContent);
  const records = new Map(data.map(l => [l.f,l]));
  const shelves = [...document.querySelectorAll('.shelf')];
  const items = [...document.querySelectorAll('[data-file]')].map(el => {
    const lab = records.get(el.dataset.file);
    return {el,lab,terms:normalize([lab.t,lab.k,lab.m,el.textContent,el.closest('.shelf').querySelector('h3').textContent].join(' '))};
  });
  function filter() {
    const words = normalize(byId('q').value).split(' ').filter(Boolean);
    const grade = byId('grade').value, subject = byId('subject').value, topic = byId('topic').value;
    let total = 0;
    for (const {el,lab,terms} of items) {
      el.hidden = Boolean((grade && !lab.g.split(' ').includes(grade)) || (subject && lab.s !== subject) || (topic && lab.tp !== topic) || !words.every(w => terms.includes(w)));
      if (!el.hidden) total++;
    }
    // With a class selected, use the textbook order across topics.
    const sorted = byId('catalog');
    if (grade) {
      const list = document.createElement('ul'); list.className = 'grade-results';
      items.filter(i=>!i.el.hidden).sort((a,b)=>a.lab.o-b.lab.o).forEach(i=>list.append(i.el));
      sorted.querySelector('.grade-results')?.remove(); sorted.append(list);
    } else {
      for (const shelf of shelves) {
        const sectionItems = items.filter(i=>i.lab.tp===shelf.dataset.topic);
        for (const i of sectionItems) shelf.querySelector('ul').append(i.el);
      }
      sorted.querySelector('.grade-results')?.remove();
    }
    for (const shelf of shelves) shelf.hidden = Boolean(grade) || !shelf.querySelector('li:not([hidden])');
    const count = byId('count');
    count.replaceChildren();
    const n = document.createElement('bdi'); n.textContent = total;
    if (root.lang === 'ar') count.append('عدد المختبرات: ', n);
    else count.append(n, total === 1 ? ' lab' : ' labs');
    const jump = byId('resultsLink');
    if (jump) {
      const visibleCount = n.cloneNode(true);
      jump.replaceChildren(tr('Show results','اعرض النتائج'),' (',visibleCount,')');
    }
    document.querySelector('.no-results').hidden = total > 0;
  }
  const scheme = matchMedia('(prefers-color-scheme:dark)');
  function dark() { return root.dataset.theme ? root.dataset.theme === 'dark' : scheme.matches; }
  function themeLabel() { byId('theme').textContent = dark()?tr('Light','فاتح'):tr('Dark','داكن'); }
  function language(lang) {
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = tr('Science Simulations · Mr Khaled','محاكاة العلوم · الأستاذ خالد');
    for (const el of document.querySelectorAll('[data-ar],option[data-en]')) {
      el.dataset.en ??= el.textContent;
      el.textContent = tr(el.dataset.en,el.dataset.ar);
    }
    for (const el of document.querySelectorAll('[data-ar-aria]')) {
      el.dataset.enAria ??= el.getAttribute('aria-label'); el.setAttribute('aria-label',tr(el.dataset.enAria,el.dataset.arAria));
    }
    const eyebrow = document.querySelector('.eyebrow');
    if (eyebrow && eyebrow.textContent.includes('7–12')) {
      const [before,after] = eyebrow.textContent.split('7–12');
      const grades = document.createElement('bdi'); grades.textContent = '7–12';
      eyebrow.replaceChildren(before,grades,after);
    }
    byId('q').placeholder = tr('Lab name or topic',byId('q').dataset.arPlaceholder);
    byId('lang').textContent = tr('عربي','English'); byId('lang').lang = tr('ar','en');
    byId('lang').setAttribute('aria-label',tr('التبديل إلى العربية','Switch to English'));
    themeLabel(); filter(); document.dispatchEvent(new Event('site-lang'));
  }
  byId('lang').onclick = () => {const lang=tr('ar','en');try{localStorage.setItem('site-lang',lang)}catch(e){} language(lang)};
  byId('theme').onclick = () => {root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('site-theme',root.dataset.theme)}catch(e){} themeLabel()};
  scheme.addEventListener('change',themeLabel);
  byId('q').addEventListener('input',filter);
  for (const id of ['grade','topic','subject']) byId(id).addEventListener('change',filter);
  byId('reset').onclick = () => {for(const id of ['q','grade','topic','subject'])byId(id).value='';filter();byId('q').focus()};
  for(const link of document.querySelectorAll('a[href="#q"]'))link.onclick=()=>byId('q').focus();
  language(root.lang);
})();
