/* =========================================================
   LANGUAGE (EN / AR)
   ========================================================= */
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch(e){}
const ar=()=>lang==='ar';
const tr=(en,a)=>lang==='ar'?a:en;
const LRI=s=>{const t=String(s);return '\u2066\u200e'+(t.length<24?t.replace(/ /g,'\u00a0'):t)+'\u200e\u2069'};
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const htmlLri=s=>escH(s).replace(/\u2066\u200e?([^\u2069]+?)\u200e?\u2069/g,(_,m)=>{const c=m.replace(/\u00a0/g,' ');return `<bdi dir="ltr"${c.length<24?' style="white-space:nowrap"':''}>${c}</bdi>`});
const BDI=s=>{const t=String(s);return '<bdi dir="ltr"'+(t.length<24?' style="white-space:nowrap"':'')+'>'+t+'</bdi>'};
const calcLtr=t=>`<div class="t-calc" dir="ltr" style="text-align:left">${t}</div>`;
const calcRtl=h=>`<div class="t-calc" dir="rtl" style="text-align:right;font-family:Tahoma,'Noto Sans Arabic',sans-serif;line-height:1.65">${h}</div>`;
const wrapAr=h=>ar()?`<div dir="rtl" style="font-family:Tahoma,'Noto Sans Arabic',sans-serif;line-height:1.65">${h}</div>`:h;
function arNoun(n,one,two,few,many,hund){
 const a=Math.abs(n),r=a%100;
 if(a===0)return `0 ${hund||many}`;
 if(a===1)return one;
 if(a===2)return two;
 if(r>=3&&r<=10)return `${n} ${few}`;
 if(r>=11&&r<=99)return `${n} ${many}`;
 return `${n} ${hund||many}`;
}
const arAtom=n=>arNoun(n,'ذرة واحدة','ذرتان','ذرات','ذرةً','ذرة');
const AR_FONT='Tahoma,"Noto Sans Arabic",sans-serif';
const txtD=(x,s,a,b,col,size=12,align='left',base='alphabetic',wt=500,fam='"IBM Plex Mono",monospace',dir='ltr',maxW)=>{
 x.save();x.direction=dir;x.fillStyle=col;x.font=`${wt} ${size}px ${fam}`;x.textAlign=align;x.textBaseline=base;
 if(maxW)x.fillText(s,a,b,maxW);else x.fillText(s,a,b);x.restore();
};
const SCREEN_AR={intro:'مقدمة',mole:'خريطة المول',hyd:'الملح المائي',sto:'الحسابات الكيميائية',ex:'تمرين',chal:'التحدي'};
const SCREEN_EN={intro:'Intro',mole:'Mole map',hyd:'Hydrate',sto:'Stoichiometry',ex:'Exercise',chal:'Challenge'};
const LP_TXT=[
 ['bal','Balance','الميزان','Measures mass in grams. Grams are what you can weigh; moles are what you count.','يقيس الكتلة بالغرامات. الغرامات هي ما يمكن وزنه، والمولات هي ما يمكن عدّه.','The scale with the substance.','الميزان الذي يحمل المادة.','What measures the mass?','ما الذي يقيس الكتلة؟'],
 ['map','Mole map','خريطة المول','Mass ⇄ moles uses the molar mass; moles ⇄ particles uses Avogadro’s number.','التحويل بين الكتلة والمولات يستخدم الكتلة المولية، وبين المولات والجسيمات يستخدم عدد أفوجادرو.','The three boxes with arrows.','المربعات الثلاثة ذات الأسهم.','Which box is always in the middle?','أي مربع يكون في الوسط دائمًا؟']
];

let langBtn=$('#langBtn');
if(!langBtn){
 const tb=$('.topbar'),fsTool=tb&&tb.querySelector('[data-tool="fs"]');
 langBtn=document.createElement('button');
 langBtn.id='langBtn';langBtn.type='button';langBtn.className='tb-btn tb-lang';
 if(tb)tb.insertBefore(langBtn,fsTool||null);
}
langBtn.onclick=()=>{lang=ar()?'en':'ar';try{localStorage.setItem('site-lang',lang)}catch(e){}applyLang()};

function setTrailText(el,s){
 if(!el)return;
 for(let i=el.childNodes.length-1;i>=0;i--){
  const n=el.childNodes[i];
  if(n.nodeType===3){if(n.nodeValue!==s)n.nodeValue=s;return}
 }
 el.appendChild(document.createTextNode(s));
}
function fsActive(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function lpData(){
 const G=MG;if(!G)return [];
 const c=boxIn($('#mc'));
 return LP_TXT.map((p,i)=>({
  id:p[0],name:ar()?p[2]:p[1],what:ar()?p[4]:p[3],hint:ar()?p[6]:p[5],q:ar()?p[8]:p[7],
  x:i===0?G.bx+G.bw/2:c.width*.65,y:i===0?G.by+G.bh*.75:c.height*.35,
  boxes:i===0?[[G.bx,G.by,G.bx+G.bw,G.by+G.bh]]:[[c.width*.36,c.height*.2,c.width-10,c.height*.5]]
 }));
}
let lpTranslating=false,lpObs=null;
function watchLp(lp){
 if(!lp||lp.dataset.arObs)return;
 lp.dataset.arObs='1';
 lpObs=new MutationObserver(translateLpPanel);
 lpObs.observe(lp,{childList:true,subtree:true});
}
function translateLpPanel(){
 if(lpTranslating)return;
 const panel=$('.lp-panel');if(!panel)return;
 lpTranslating=true;
 if(lpObs)lpObs.disconnect();
 try{
  const A=ar();
  const kRow=panel.querySelector('.lp-k');
  if(kRow){
   const sp=kRow.querySelectorAll('span');
   if(sp[0]){
    const m=sp[0].textContent.match(/(\d+)$/);
    if(/^(Parts|الأجزاء)/.test(sp[0].textContent))sp[0].textContent=A?`الأجزاء · ${m?m[1]:''}`:`Parts · ${m?m[1]:''}`;
    else if(/^(Find the part|حدّد الجزء)/.test(sp[0].textContent))sp[0].textContent=A?'حدّد الجزء':'Find the part';
   }
   if(sp[1]){
    const qm=sp[1].textContent.match(/(\d+)\s+(?:of|من)\s+(\d+)/);
    if(/^(Done|انتهى)$/.test(sp[1].textContent.trim()))sp[1].textContent=A?'انتهى':'Done';
    else if(qm)sp[1].textContent=A?`السؤال ${qm[1]} من ${qm[2]}`:`Question ${qm[1]} of ${qm[2]}`;
   }
  }
  panel.querySelectorAll('button').forEach(b=>{
   const t=b.textContent.trim();
   if(b.hasAttribute('data-x'))b.textContent=A?'إغلاق':'Close';
   else if(b.hasAttribute('data-pv'))b.textContent=A?'→ السابق':'← Back';
   else if(b.hasAttribute('data-nx'))b.textContent=A?'التالي ←':'Next →';
   else if(b.hasAttribute('data-all'))b.textContent=A?'كل الأجزاء':'All parts';
   else if(b.hasAttribute('data-hint'))b.textContent=A?'تلميح':'Hint';
   else if(b.hasAttribute('data-skip'))b.textContent=A?'تخطٍ':'Skip';
   else if(b.hasAttribute('data-next'))b.textContent=A?'التالي ←':'Next →';
   else if(b.hasAttribute('data-again'))b.textContent=A?'العب مرة أخرى':'Play again';
   else if(b.hasAttribute('data-lab'))b.textContent=A?'أظهر الأجزاء':'Show the parts';
   else if(b.hasAttribute('data-i')){
    const idx=+b.dataset.i,p=LP_TXT[idx];
    if(p){const ico=b.querySelector('i');b.textContent='';if(ico)b.appendChild(ico);b.appendChild(document.createTextNode(A?p[2]:p[1]))}
   }else if(!t)return;
  });
  panel.querySelectorAll('.lp-k').forEach(k=>{
   const s=k.textContent.trim();
   if(/^(Tap a number|اضغط على رقم)/.test(s))k.textContent=A?'اضغط على رقم في الرسم أو على اسم هنا.':'Tap a number on the drawing or a name here.';
   else if(/^(Click it on the drawing|اضغط عليه في الرسم)/.test(s))k.textContent=A?'اضغط عليه في الرسم.':'Click it on the drawing.';
   else{const sm=s.match(/^(?:Score|النتيجة)\s+(\d+)/);if(sm)k.textContent=(A?'النتيجة ':'Score ')+sm[1]}
  });
  const card=panel.querySelector('.lp-card');
  if(card){
   const h4=card.querySelector('h4'),pEl=card.querySelector('p');
   if(h4){
    const m=h4.textContent.match(/^(\d+)\s*·\s*(.+)$/);
    if(m){
     const found=LP_TXT.find(x=>x[1]===m[2]||x[2]===m[2]);
     if(found){h4.textContent=`${m[1]} · ${A?found[2]:found[1]}`;if(pEl)pEl.textContent=A?found[4]:found[3]}
    }
   }
  }
  const qEl=panel.querySelector('.lp-q');
  if(qEl){
   const s=qEl.textContent.trim();
   const sm=s.match(/^(?:Score:|النتيجة:)\s*(\d+)\s*\/\s*(\d+)/);
   if(sm){
    qEl.textContent=`${A?'النتيجة:':'Score:'} ${LRI(sm[1]+' / '+sm[2])}`;
    const msg=qEl.nextElementSibling;
    if(msg&&msg.tagName==='P'){
     const bm=msg.textContent.match(/(\d+)\s*\/\s*(\d+)\.?$/);
     const sc=+sm[1],n=+sm[2];
     let txtM=A?(sc===n?'ممتاز — أنت تعرف هذا الجهاز جيدًا.':sc>=n-2?'أحسنت. جولة أخرى وستصيبها كلها.':'افتح الأجزاء وانظر مجددًا ثم جرّب جولة أخرى.'):(sc===n?'Flawless — you know this equipment by sight.':sc>=n-2?'Nice work. One more round and you’ll get them all.':'Open Parts, look again, then try another round.');
     if(bm)txtM+=A?` أفضل نتيجة على هذا الجهاز: ${LRI(bm[1]+' / '+bm[2])}.`:` Best on this device: ${bm[1]} / ${bm[2]}.`;
     msg.textContent=txtM;
    }
   }else{
    const found=LP_TXT.find(x=>x[7]===s||x[8]===s);
    if(found)qEl.textContent=A?found[8]:found[7];
   }
  }
  const fb=panel.querySelector('.lp-fb');
  if(fb){
   const s=fb.textContent.trim();
   if(/^(Not quite\. Try again\.|ليس تمامًا\. حاول مرة أخرى\.)$/.test(s))fb.textContent=A?'ليس تمامًا. حاول مرة أخرى.':'Not quite. Try again.';
   else{
    for(const x of LP_TXT){
     if(s===x[5]||s===x[6]){fb.textContent=A?x[6]:x[5];break}
     if(s.startsWith('Correct — '+x[1])||s.startsWith('Correct — '+x[2])||s.startsWith('صحيح — '+x[2])){fb.textContent=A?`صحيح — ${x[2]}. ${x[4]}`:`Correct — ${x[1]}. ${x[3]}`;break}
     if(s.startsWith('Answer: '+x[1])||s.startsWith('Answer: '+x[2])||s.startsWith('الإجابة: '+x[2])){fb.textContent=A?`الإجابة: ${x[2]}. هي محددة على الرسم.`:`Answer: ${x[1]}. It is outlined on the drawing.`;break}
     if(s.includes(x[1].toLowerCase())&&/^Not quite/.test(s)){fb.textContent=A?`ليس تمامًا — ${x[0]==='map'?'هذه':'هذا'} ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
     if(s.includes(x[2])&&/^(Not quite|ليس تمامًا)/.test(s)){fb.textContent=A?`ليس تمامًا — ${x[0]==='map'?'هذه':'هذا'} ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
    }
   }
  }
 }finally{
  if(lpObs){lpObs.takeRecords();lpObs.observe(panel,{childList:true,subtree:true})}
  lpTranslating=false;
 }
}
function syncChrome(){
 const A=ar();
 root.lang=lang;root.dir=A?'rtl':'ltr';
 document.title=tr('The Mole and Stoichiometry','المول والحسابات الكيميائية');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('The Mole and Stoichiometry','المول والحسابات الكيميائية');
 const tag=$('.tb-tag');if(tag)tag.textContent=tr('Chemistry · G10','الكيمياء · الصف 10');
 const back=$('.tb-back');if(back)back.setAttribute('aria-label',tr('All simulations','جميع المختبرات'));
 if(langBtn){
  langBtn.textContent=A?'English':'عربي';
  langBtn.setAttribute('lang',A?'en':'ar');
  langBtn.setAttribute('aria-label',A?'التبديل إلى الإنجليزية':'Switch language to Arabic');
 }
 const tourB=$('[data-tool="tour"]');
 if(tourB){
  const sp=tourB.querySelector('span');if(sp)sp.textContent=tr('Tour','جولة');
  tourB.setAttribute('aria-label',tr('Take a tour of this lab','جولة في هذا المختبر'));
 }
 const fsB=$('[data-tool="fs"]');
 if(fsB){
  const on=fsActive();
  const sp=fsB.querySelector('span');if(sp)sp.textContent=on?tr('Exit','خروج'):tr('Full screen','ملء الشاشة');
  fsB.setAttribute('aria-label',on?tr('Exit full screen','الخروج من ملء الشاشة'):tr('Full screen','ملء الشاشة'));
 }
 const thB=$('[data-tool="theme"]');
 if(thB){
  const dk=isDark();
  const sp=thB.querySelector('span');if(sp)sp.textContent=dk?tr('Light','فاتح'):tr('Dark','داكن');
  thB.setAttribute('aria-label',dk?tr('Light mode','الوضع الفاتح'):tr('Dark mode','الوضع الداكن'));
 }
 const names=A?SCREEN_AR:SCREEN_EN;
 if(window.LAB&&LAB.screens){
  LAB.screens.forEach(s=>{if(names[s.id])s.name=names[s.id]});
 }
 if(window.LAB&&LAB.tour){
  const tAr=[['اختر مادة','عناصر ومركبات. تُحسب الكتلة المولية من الجدول الدوري.'],['غيّر الكمية','تتبّع خريطة المول: الكتلة ⇄ المولات ⇄ الجسيمات.']];
  const tEn=[['Choose a substance','Elements and compounds. The molar mass is worked out from the periodic table.'],['Change the amount','Follow the mole map: mass ⇄ moles ⇄ particles.']];
  LAB.tour.forEach((s,i)=>{const p=(A?tAr:tEn)[i];if(p){s.title=p[0];s.text=p[1]}});
 }
 $$('.tabs [data-tab]').forEach(b=>{const id=b.dataset.tab;if(names[id])b.textContent=names[id]});
 const nav=$('.lg-nav');
 if(nav){
  nav.setAttribute('aria-label',tr('Screens','الشاشات'));
  const home=nav.querySelector('.home');
  if(home){home.setAttribute('aria-label',tr('Home screen','الشاشة الرئيسية'));setTrailText(home,tr('Home','الرئيسية'))}
  nav.querySelectorAll('.ph:not(.home)').forEach(b=>{
   const id=b.dataset.ph;if(names[id])setTrailText(b,names[id]);
  });
  const rst=nav.querySelector('.btn-reset');
  if(rst){const t=tr('Reset','إعادة الضبط');rst.title=t;rst.setAttribute('aria-label',t)}
  const gtxt=nav.querySelector('.lg-btn .gtxt');if(gtxt)gtxt.textContent=tr('Guide','الدليل');
 }
 $$('.lg-help').forEach(b=>b.setAttribute('aria-label',A?'مساعدة: كيف تستخدم هذه الشاشة':'Help: how to use this screen. مساعدة'));
 const hm=$('.lg-home');
 if(hm){
  hm.setAttribute('dir',A?'rtl':'ltr');hm.setAttribute('lang',A?'ar':'en');
  hm.setAttribute('aria-label',tr('The Mole and Stoichiometry: choose a screen','المول والحسابات الكيميائية: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G10','الكيمياء · الصف 10');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('The Mole and Stoichiometry','المول والحسابات الكيميائية');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&names[c.dataset.ph])b.textContent=names[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Mole map */
 const mc=$('#mc');if(mc)mc.setAttribute('aria-label',tr('A balance with the substance, and the mole map: mass, moles and particles with the conversion factors','ميزان يحمل المادة وخريطة المول: الكتلة والمولات والجسيمات مع عوامل التحويل'));
 const mSet=$('#mSet');if(mSet)mSet.setAttribute('aria-label',tr('Set','تحديد'));
 const msG=$('[data-ms="g"]');if(msG)msG.textContent=tr('Set the mass','حدّد الكتلة');
 const msN=$('[data-ms="mol"]');if(msN)msN.textContent=tr('Set the moles','حدّد المولات');
 const mSubG=$('#mSub')?.closest('.group');if(mSubG){const h=mSubG.querySelector('h2');if(h)h.textContent=tr('Substance','المادة')}
 const mSubL=$('label[for="mSub"]');if(mSubL)mSubL.textContent=tr('Choose','اختر');
 const mSubSel=$('#mSub');if(mSubSel){[...mSubSel.options].forEach((o,i)=>{const s=SUBS[i];o.textContent=A?`${LRI(pretty(s[0]))}، ${s[3]}`:`${pretty(s[0])}, ${s[1]}`})}
 const mMMH=$('#mMM')?.previousElementSibling;if(mMMH)mMMH.textContent=tr('Molar mass','الكتلة المولية');
 const mResH=$('#mG')?.closest('.group')?.querySelector('h2');if(mResH)mResH.textContent=tr('Results','النتائج');
 if($('#mG')?.previousElementSibling)$('#mG').previousElementSibling.textContent=tr('Mass','الكتلة');
 if($('#mN')?.previousElementSibling)$('#mN').previousElementSibling.textContent=tr('Moles','المولات');
 /* Screen 2: Hydrate */
 const hc=$('#hc');if(hc)hc.setAttribute('aria-label',tr('A crucible of hydrate over a burner and a balance','جفنة تحتوي على ملح مائي فوق موقد وبجانبها ميزان'));
 const hHeat=$('#hHeat');if(hHeat)hHeat.textContent=tr('Heat again','سخّن مرة أخرى');
 const hReset=$('#hReset');if(hReset)hReset.textContent=tr('Start again','ابدأ من جديد');
 const hSubG=$('#hSub')?.closest('.group');if(hSubG){const h=hSubG.querySelector('h2');if(h)h.textContent=tr('Heating a hydrate','تسخين ملح مائي')}
 const hSubL=$('label[for="hSub"]');if(hSubL)hSubL.textContent=tr('Hydrate','الملح المائي');
 const hSubSel=$('#hSub');if(hSubSel){[...hSubSel.options].forEach((o,i)=>{const s=HYD[i];o.textContent=A?`${LRI(pretty(s[0]))}، ${s[6]}`:`${pretty(s[0])}, ${s[1]}`})}
 const hML=$('label[for="hM"]');if(hML)hML.textContent=tr('Mass of hydrate to add','كتلة الملح المائي المراد إضافتها');
 const hDataH=$('#hData')?.previousElementSibling;if(hDataH)hDataH.textContent=tr('Data','البيانات');
 /* Screen 3: Stoichiometry */
 const sc=$('#sc');if(sc)sc.setAttribute('aria-label',tr('Reactant particles before the reaction and products with the left-over reactant after it','جسيمات المتفاعلات قبل التفاعل والنواتج مع المادة الفائضة بعده'));
 const sGo=$('#sGo');if(sGo)sGo.textContent=tr('React','تفاعل');
 const sBack=$('#sBack');if(sBack)sBack.textContent=tr('Before','قبل');
 const sRG=$('#sR')?.closest('.group');if(sRG){const h=sRG.querySelector('h2');if(h)h.textContent=tr('Reaction','التفاعل')}
 const sRL=$('label[for="sR"]');if(sRL)sRL.textContent=tr('Equation','المعادلة');
 const sTblH=$('#sTbl')?.closest('.group')?.querySelector('h2');if(sTblH)sTblH.textContent=tr('Results','النتائج');
 const sActL=$('label[for="sAct"]');if(sActL)sActL.innerHTML=A?`المردود الفعلي الذي حصلت عليه (${BDI('g')})`:'Actual yield you got (g)';
 /* Screen 4: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Kind of exercise','نوع التمرين');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exMap={conv:['Mass · moles · particles','الكتلة · المولات · الجسيمات'],comp:['Percent & formulas','التركيب المئوي والصيغ'],hyd:['Hydrate','الملح المائي'],sto:['Stoichiometry','الحسابات الكيميائية']};
 Object.entries(exMap).forEach(([k,[en,a]])=>{const b=$(`[data-exk="${k}"]`);if(b)b.textContent=A?a:en});
 /* Screen 5: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.innerHTML=A?`عدد أفوجادرو ${BDI('6.02 × 10²³')}. الكتل الذرية كما في كيمياء Inspire (منزلتان عشريتان).`:`Avogadro's number 6.02 × 10²³. Atomic masses as in Inspire Chemistry (2 decimal places).`;
 /* parts.js buttons */
 $('#mBar')?.querySelectorAll('.btn.small').forEach((b,i)=>{
  setTrailText(b,i===0?tr('Parts','الأجزاء'):tr('Find the part','حدّد الجزء'));
 });
 translateLpPanel();
}
/* names of the typed-number boxes (made by lab-guide.js), for screen readers */
function nbNames(){$$('.nb').forEach(n=>{const l=n.__r&&n.__r.id&&$(`label[for="${n.__r.id}"]`);if(l)n.setAttribute('aria-label',l.textContent.trim()+tr(': type a number',': اكتب رقمًا'))})}
function applyLang(){
 syncChrome();
 mUI();hUI();stUI();
 const prevBad=$$('#exF [aria-invalid]').map(el=>el.dataset.v);
 exBuild();
 $$('#exF [data-v]').forEach(el=>el.toggleAttribute('aria-invalid',prevBad.includes(el.dataset.v)));
 renderQ();
 drawAll();nbNames();
}

/* =========================================================
   FORMULAS AND MOLAR MASS
   ========================================================= */
const NA=6.02e23;
const AM={H:1.008,He:4.003,C:12.01,N:14.01,O:16.00,F:19.00,Na:22.99,Mg:24.31,Al:26.98,Si:28.09,P:30.97,S:32.07,Cl:35.45,K:39.10,Ca:40.08,Ti:47.87,Cr:52.00,Mn:54.94,Fe:55.85,Co:58.93,Cu:63.55,Zn:65.38,Br:79.90,Ag:107.87,I:126.90,Ba:137.33,Au:196.97,Pb:207.2};
function parse(f){f=f.replace(/·/g,'.');const parts=f.split('.');const tot={};parts.forEach(p=>{let k=1;const m=p.match(/^(\d+)(.*)$/);if(m){k=+m[1];p=m[2]}const c=parseGroup(p);for(const e in c)tot[e]=(tot[e]||0)+c[e]*k});return tot}
function parseGroup(s){const st=[{}];let i=0;while(i<s.length){const ch=s[i];if(ch==='('){st.push({});i++}else if(ch===')'){i++;let n='';while(/\d/.test(s[i]||''))n+=s[i++];const g=st.pop(),k=n?+n:1;for(const e in g)st[st.length-1][e]=(st[st.length-1][e]||0)+g[e]*k}else{const m=s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);if(!m)return {};i+=m[0].length;const e=m[1],k=m[2]?+m[2]:1;st[st.length-1][e]=(st[st.length-1][e]||0)+k}}return st[0]}
const amS=e=>AM[e]<5?String(AM[e]):fx(AM[e],2);
const molar=f=>{const c=parse(f);let s=0;for(const e in c){if(!AM[e])return NaN;s+=AM[e]*c[e]}return s};
const pretty=f=>f.replace(/\d+/g,(d,i,s)=>(i===0||s[i-1]==='.'||s[i-1]==='·')?d:d.split('').map(x=>'₀₁₂₃₄₅₆₇₈₉'[+x]).join('')).replace(/\./g,'·');
const atomsPer=f=>Object.values(parse(f)).reduce((a,b)=>a+b,0);
function mmText(f){const c=parse(f);return Object.entries(c).map(([e,n])=>`${n>1?n+' × ':''}${amS(e)} (${e})`).join(' + ')+` = <b>${fx(molar(f),2)} g/mol</b>`}
const PART_AR={atom:['ذرة','الذرات'],molecule:['جزيء','الجزيئات'],'formula unit':['وحدة صيغة','وحدات الصيغة']};
const SUBS=[
 ['C','carbon','atom','الكربون'],['He','helium','atom','الهيليوم'],['Fe','iron','atom','الحديد'],
 ['Cu','copper','atom','النحاس'],['Au','gold','atom','الذهب'],['Zn','zinc','atom','الخارصين'],
 ['Ca','calcium','atom','الكالسيوم'],['H2O','water','molecule','الماء'],['CO2','carbon dioxide','molecule','ثاني أكسيد الكربون'],
 ['NaCl','sodium chloride','formula unit','كلوريد الصوديوم'],['C12H22O11','sucrose','molecule','السكروز'],
 ['Ca(OH)2','calcium hydroxide','formula unit','هيدروكسيد الكالسيوم'],['AlCl3','aluminum chloride','formula unit','كلوريد الألمنيوم'],
 ['NaHCO3','sodium hydrogen carbonate','formula unit','كربونات الصوديوم الهيدروجينية'],['K2CrO4','potassium chromate','formula unit','كرومات البوتاسيوم']
];

/* =========================================================
   TAB 1: mole map
   ========================================================= */
const MM={s:0,set:'g',lv:Math.log10(20)};
$('#mSub').innerHTML=SUBS.map((s,i)=>`<option value="${i}">${pretty(s[0])}, ${s[1]}</option>`).join('');
$('#mSub').onchange=e=>{MM.s=+e.target.value;mUI()};$('#mV').addEventListener('input',e=>{MM.lv=+e.target.value;mUI()});
$$('[data-ms]').forEach(b=>b.onclick=()=>{const st=mState();MM.set=b.dataset.ms;segPick(b);MM.lv=Math.log10(MM.set==='g'?st.g:st.n);$('#mV').min=MM.set==='g'?-2:-3;$('#mV').max=MM.set==='g'?3:1.3;mUI()});
function mState(){const s=SUBS[MM.s],M_=molar(s[0]),v=Math.pow(10,MM.lv),g=MM.set==='g'?v:v*M_,n=MM.set==='g'?v/M_:v;return {s,M:M_,g,n,P:n*NA,A:n*NA*atomsPer(s[0])}}
function mUI(){const st=mState(),s=st.s;$('#mV').value=MM.lv;
 $('#mVl').textContent=MM.set==='g'?tr('Mass','الكتلة'):tr('Moles','المولات');nbNames();
 $('#mVo').textContent=MM.set==='g'?sf(st.g)+' g':sf(st.n)+' mol';
 $('#mMM').innerHTML=ar()?`${BDI(pretty(s[0])+': '+mmText(s[0]))}`:`${pretty(s[0])}: ${mmText(s[0])}`;
 $('#mG').textContent=sf(st.g)+' g';$('#mN').textContent=sf(st.n)+' mol';
 $('#mPl').textContent=ar()?PART_AR[s[2]][1]:(s[2][0].toUpperCase()+s[2].slice(1)+'s');
 $('#mP').textContent=sci(st.P,2);
 $('#mAl').textContent=tr('Atoms in total','مجموع الذرات');
 $('#mA').textContent=sci(st.A,2);drawMC()}
let MG=null;
function drawMC(){const c=$('#mc');if(!c.offsetParent)return;const {x:X,w,h,k}=fit(c),pr_=k>1;X.clearRect(0,0,w,h);const st=mState(),s=st.s,wide=w>640,A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 const bal=s[0]==='He'||s[0]==='CO2',nt=bal&&!wide?18:0;/* a balloon has its own label, so the name of the gas goes 20 higher */
 const bx=wide?w*.05:w*.1,bw=wide?w*.27:w*.8,by=wide?h*.12:16+nt,bh=wide?h*.74:h*.34-nt;MG={bx,by,bw,bh};
 const pr=clamp(Math.cbrt(st.g)*(wide?20:12),8,bh*.3),py=by+bh*.62;X.fillStyle=s[0]==='Au'?'#D9B341':s[0]==='Cu'?'#C77B4A':s[0]==='Fe'?'#8A8F96':s[0]==='C'?'#333':s[0]==='H2O'?alpha(C.fill,.6):s[0]==='CO2'?alpha(C.muted,.25):s[0]==='K2CrO4'?'#E8C23A':'#E8E6DE';
 if(bal){X.strokeStyle=C.muted;X.lineWidth=2;X.beginPath();X.arc(bx+bw/2,py-pr,pr,0,7);X.fill();X.stroke();txtD(X,tr('(in a balloon)','(داخل بالون)'),bx+bw/2,py-pr*2-8,C.muted,11,'center','alphabetic',500,A?AR_FONT:'"IBM Plex Mono",monospace',DF)}
 else if(s[0]==='H2O'){rrect(X,bx+bw/2-pr,py-pr*1.6,pr*2,pr*1.6,6);X.fill()}else{X.beginPath();X.moveTo(bx+bw/2-pr*1.4,py);X.quadraticCurveTo(bx+bw/2,py-pr*2.2,bx+bw/2+pr*1.4,py);X.closePath();X.fill();X.strokeStyle=alpha(C.ink,.3);X.lineWidth=1;X.stroke()}
 X.fillStyle=C.line;X.fillRect(bx+bw*.15,py,bw*.7,6);X.fillStyle=C.ink;rrect(X,bx+bw*.1,py+6,bw*.8,bh*.3,8);X.fill();X.fillStyle='#CFE8C8';rrect(X,bx+bw*.25,py+bh*.08,bw*.5,bh*.15,4);X.fill();
 txtD(X,fx(st.g,st.g<10?3:st.g<100?2:1)+' g',bx+bw/2,py+bh*.08+bh*.12,'#16351C',Math.min(22,bh*.11),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,A?`${s[3]} · ${LRI(pretty(s[0]))}`:(pretty(s[0])+' · '+s[1]),bx+bw/2,by-(bal?20:0),C.ink,14,'center','alphabetic',700,SF,DF,bw+30);
 const mx=wide?w*(pr_?.34:.38):20,mw=wide?w-mx-20:w-40,my=wide?h*.24:by+bh+40,tight=wide&&!pr_&&mw<640,nodeW=Math.min(150,mw*(wide?(pr_||tight?.195:.22):.3)),nodeH=wide?72:56,gap=(mw-3*nodeW)/2,ys=wide?h*.36:my+30;
 const nodes=[[tr('Mass','الكتلة'),sf(st.g)+' g'],[tr('Moles','المولات'),sf(st.n)+' mol'],[A?PART_AR[s[2]][1]:(s[2][0].toUpperCase()+s[2].slice(1)+'s'),sci(st.P,2)]];
 nodes.forEach(([a,b],i)=>{const x=mx+i*(nodeW+gap);X.fillStyle=i===1?alpha(C.accent,.18):C.surface;X.strokeStyle=i===1?C.accent:C.line;X.lineWidth=2;rrect(X,x,ys,nodeW,nodeH,10);X.fill();X.stroke();
  txtD(X,a,x+nodeW/2,ys+20,C.muted,wide?12:11,'center','alphabetic',600,SF,DF,nodeW-8);
  txtD(X,b,x+nodeW/2,ys+(wide?54:44),C.ink,wide?19:13,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr',nodeW-10)});
 const arr=(x1,x2,y,lab,up)=>{X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(x1,y);X.lineTo(x2,y);X.stroke();const d=Math.sign(x2-x1);X.beginPath();X.moveTo(x2,y);X.lineTo(x2-d*8,y-5);X.lineTo(x2-d*8,y+5);X.closePath();X.fillStyle=C.ink;X.fill();txtD(X,lab,(x1+x2)/2,y+(up?-8:16),C.accent,wide?12:10,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr',pr_||tight?gap-4:undefined)};
 for(let i=0;i<2;i++){const x1=mx+i*(nodeW+gap)+nodeW+4,x2=x1+gap-8;arr(x1,x2,ys+nodeH*.32,wide?(i===0?`÷ ${fx(st.M,2)} g/mol`:'× 6.02 × 10²³'):'',true);arr(x2,x1,ys+nodeH*.72,wide?(i===0?`× ${fx(st.M,2)} g/mol`:'÷ 6.02 × 10²³'):'',false)}
 if(!wide){
  txtD(X,A?`الكتلة ⇄ المولات: ${LRI('÷ / × '+fx(st.M,2)+' g/mol')}`:`mass ⇄ moles: ÷ or × ${fx(st.M,2)} g/mol`,mx+mw/2,ys+nodeH+18,C.accent,11,'center','alphabetic',700,A?AR_FONT:'"IBM Plex Mono",monospace',DF,mw);
  txtD(X,A?`المولات ⇄ الجسيمات: ${LRI('× / ÷ 6.02 × 10²³')}`:'moles ⇄ particles: × or ÷ 6.02 × 10²³',mx+mw/2,ys+nodeH+35,C.accent,11,'center','alphabetic',700,A?AR_FONT:'"IBM Plex Mono",monospace',DF,mw);
 }
 txtD(X,tr('The mole is at the centre: always go through moles.','المول في المركز: مرّ بالمولات دائمًا.'),mx+mw/2,ys+nodeH+(wide?34:55),C.muted,wide?12.5:11.5,'center','alphabetic',600,SF,DF,mw);
 if(s[2]!=='atom'&&wide)txtD(X,A?`${s[2]==='molecule'?'جزيء واحد':'وحدة صيغة واحدة'} من ${LRI(pretty(s[0]))} ${s[2]==='molecule'?'فيه':'فيها'} ${arAtom(atomsPer(s[0]))} ← ${LRI(sci(st.A,2))} ذرة`:`1 ${s[2]} of ${pretty(s[0])} has ${atomsPer(s[0])} atoms → ${sci(st.A,2)} atoms`,mx+mw/2,ys+nodeH+56,C.muted,12.5,'center','alphabetic',600,SF,DF,mw)}

/* =========================================================
   TAB 2: hydrate
   ========================================================= */
const HYD=[
 ['CuSO4.5H2O','copper(II) sulfate pentahydrate','CuSO4',5,'#2F7DD1','#EDEDE6','كبريتات النحاس(II) خماسية الماء'],
 ['CoCl2.6H2O','cobalt(II) chloride hexahydrate','CoCl2',6,'#D9506E','#3A4FB8','كلوريد الكوبالت(II) سداسي الماء'],
 ['MgSO4.7H2O','magnesium sulfate heptahydrate (Epsom salt)','MgSO4',7,'#F2F2F0','#E4E4DF','كبريتات المغنيسيوم سباعية الماء'],
 ['BaCl2.2H2O','barium chloride dihydrate','BaCl2',2,'#F4F4F2','#E8E8E3','كلوريد الباريوم ثنائي الماء'],
 ['Na2CO3.10H2O','sodium carbonate decahydrate','Na2CO3',10,'#F4F4F2','#E8E8E3','كربونات الصوديوم عشارية الماء']
];
const HY={s:0,mh:2.5,step:0,cr:24.316,heat:0,heating:null,lost:0,data:[]};
const STEPS=['Weigh the empty crucible','Add the hydrate and weigh','Heat it','Weigh it','Heat again','Weigh again','Work out x'];
const STEPS_AR=['زِن الجفنة الفارغة','أضف الملح المائي وزِنه','سخّنه','زِنه','سخّن مرة أخرى','زِنه مرة أخرى','احسب x'];
const DATA_LAB={empty:['empty crucible','الجفنة الفارغة'],hyd:['crucible + hydrate','الجفنة + الملح المائي'],h1:['after heating','بعد التسخين'],h2:['after heating again','بعد التسخين مرة أخرى']};
$('#hSub').innerHTML=HYD.map((s,i)=>`<option value="${i}">${pretty(s[0])}, ${s[1]}</option>`).join('');$('#hSub').onchange=e=>{HY.s=+e.target.value;hyReset()};$('#hM').addEventListener('input',e=>{HY.mh=+e.target.value;if(HY.step<2)hUI()});
function hyReset(){HY.step=0;HY.heat=0;HY.heating=null;HY.data=[];hUI()}
const waterFrac=i=>{const d=HYD[i];return d[3]*18.02/molar(d[0])};
const curMass=()=>HY.cr+HY.mh*(1-waterFrac(HY.s)*HY.heat);
function hyAct(){const s=HY.step;if(HY.heating)return;
 if(s===0){HY.data.push(['empty',HY.cr]);HY.step=1}else if(s===1){HY.data.push(['hyd',curMass()]);HY.step=2}
 else if(s===2||s===4){HY.heating={t:performance.now(),from:HY.heat,to:s===2?0.93:1};HY.step++}
 else if(s===3||s===5){HY.data.push([s===3?'h1':'h2',curMass()]);HY.step++}hUI()}
$('#hNext').onclick=hyAct;$('#hHeat').onclick=()=>{if(HY.step>=6&&!HY.heating){HY.heating={t:performance.now(),from:HY.heat,to:1};HY.step=5}};$('#hReset').onclick=hyReset;
function hyAuto(){hyReset();for(let i=0;i<6;i++){if(HY.step===2||HY.step===4){HY.heat=HY.step===2?0.93:1;HY.step++}else hyAct()}hUI()}
function hUI(){const d=HYD[HY.s],D=HY.data,A=ar();$('#hMo').textContent=fx(HY.mh,2)+' g';
 $('#hNext').textContent=HY.step<6?(A?STEPS_AR[HY.step]:STEPS[HY.step]):tr('Done','تم');
 $('#hNext').disabled=HY.step>=6||!!HY.heating;$('#hHeat').hidden=HY.step<6;$('#hM').disabled=HY.step>=2;
 let txt_='';D.forEach(([k,b])=>txt_+=`<div>${DATA_LAB[k]?DATA_LAB[k][A?1:0]:k}: <b>${A?BDI(fx(b,3)+' g'):fx(b,3)+' g'}</b></div>`);
 if(D.length>=4){const mh=D[1][1]-D[0][1],ma=D[D.length-1][1]-D[0][1],mw=mh-ma,Ma=molar(d[2]),na=ma/Ma,nw=mw/18.02,x=nw/na;
  txt_+=A
   ?`<div style="margin-top:6px">الملح المائي: ${BDI(`${fx(D[1][1],3)} − ${fx(D[0][1],3)} =`)} <b>${BDI(fx(mh,3)+' g')}</b></div><div>الملح اللامائي ${BDI(pretty(d[2]))}: <b>${BDI(fx(ma,3)+' g')}</b></div><div>الماء المفقود: <b>${BDI(fx(mw,3)+' g')}</b></div><div>${BDI(`n(${pretty(d[2])}) = ${fx(ma,3)} ÷ ${fx(Ma,2)} = ${fx(na,5)}`)}</div><div>${BDI(`n(H₂O) = ${fx(mw,3)} ÷ 18.02 = ${fx(nw,5)}`)}</div><div>${BDI(`x = ${fx(nw,5)} ÷ ${fx(na,5)} =`)} <b>${BDI(fx(x,2))}</b></div>`
   :`<div style="margin-top:6px">hydrate: ${fx(D[1][1],3)} − ${fx(D[0][1],3)} = <b>${fx(mh,3)} g</b></div><div>anhydrous ${pretty(d[2])}: <b>${fx(ma,3)} g</b></div><div>water lost: <b>${fx(mw,3)} g</b></div><div>mol ${pretty(d[2])} = ${fx(ma,3)} ÷ ${fx(Ma,2)} = ${fx(na,5)}</div><div>mol H₂O = ${fx(mw,3)} ÷ 18.02 = ${fx(nw,5)}</div><div>x = ${fx(nw,5)} ÷ ${fx(na,5)} = <b>${fx(x,2)}</b></div>`;HY.x=x}
 $('#hData').innerHTML=txt_||tr('No measurements yet.','لا توجد قياسات بعد.');
 const two=D.length>=4?Math.abs(D[D.length-1][1]-D[D.length-2][1]):null;
 $('#hMsg').innerHTML=HY.step<2
  ?tr('Weigh the empty crucible first, then add the hydrate. The water in the crystals is part of the mass.','زِن الجفنة الفارغة أولًا، ثم أضف الملح المائي. الماء الموجود في البلورات جزء من الكتلة.')
  :HY.heating||HY.step===3
   ?tr('Heating drives the water out of the crystals as steam.','يطرد التسخين الماء من البلورات على هيئة بخار.')
   :HY.step===4
    ?tr('Some water may still be left. Heat again and weigh: the mass must stop changing (heating to constant mass).','قد يتبقى بعض الماء. سخّن مرة أخرى وزِن: يجب أن تتوقف الكتلة عن التغير (التسخين حتى ثبات الكتلة).')
    :HY.step===5
     ?tr('Weigh it again.','زِنه مرة أخرى.')
     :(A?`<b>${BDI(`x = ${fx(HY.x,2)} ≈ ${Math.round(HY.x)}`)}</b>، إذن الصيغة الكيميائية هي ${BDI(`${pretty(d[2])}·${Math.round(HY.x)}H₂O`)}. ${two!=null&&two<0.002?'تتطابق الكتلتان الأخيرتان: لقد تَبخّر الماء كله.':'تختلف الكتلتان الأخيرتان: سخّن مرة أخرى.'}`
       :`<b>x = ${fx(HY.x,2)} ≈ ${Math.round(HY.x)}</b>, so the formula is ${pretty(d[2])}·${Math.round(HY.x)}H₂O. ${two!=null&&two<0.002?'The last two masses agree: all the water is gone.':'The last two masses differ: heat again.'}`);drawHC()}
let HG=null;
function drawHC(){const c=$('#hc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const d=HYD[HY.s],wide=w>620,t=performance.now()/500,A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 const onBal=HY.step===0||HY.step===1||(HY.step>=3&&!HY.heating&&HY.step!==4)||(HY.step===6);
 const cx=wide?w*.32:w*.3,cy=h*.42,cr=Math.min(60,w*.09),bx=wide?w*.62:w*.62,bw=Math.min(240,w*.34);HG={cx,cy,cr,bx,bw};
 X.strokeStyle=C.muted;X.lineWidth=3;X.beginPath();X.moveTo(cx-cr*1.3,cy+cr*.55);X.lineTo(cx+cr*1.3,cy+cr*.55);X.moveTo(cx-cr*1.1,cy+cr*.55);X.lineTo(cx-cr*1.5,h-30);X.moveTo(cx+cr*1.1,cy+cr*.55);X.lineTo(cx+cr*1.5,h-30);X.stroke();
 X.fillStyle=C.muted;X.fillRect(cx-10,h-80,20,50);X.fillRect(cx-28,h-32,56,8);
 if(HY.heating){for(let i=0;i<3;i++){X.fillStyle=i===0?'rgba(80,140,255,.65)':'rgba(120,170,255,.4)';X.beginPath();X.moveTo(cx-10+i*3,h-80);X.quadraticCurveTo(cx+Math.sin(t*6+i)*4,h-80-((h-80)-(cy+cr*.6))*(0.9-i*.15),cx+10-i*3,h-80);X.fill()}}
 const filled=HY.step>=2,col=mix(d[4],d[5],HY.heat);X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(cx-cr,cy-cr*.4);X.lineTo(cx-cr*.7,cy+cr*.5);X.lineTo(cx+cr*.7,cy+cr*.5);X.lineTo(cx+cr,cy-cr*.4);X.closePath();X.fill();X.stroke();
 if(filled){X.fillStyle=col;X.beginPath();X.moveTo(cx-cr*.86,cy-cr*.05);X.lineTo(cx-cr*.7,cy+cr*.45);X.lineTo(cx+cr*.7,cy+cr*.45);X.lineTo(cx+cr*.86,cy-cr*.05);X.closePath();X.fill();for(let i=0;i<14;i++){X.fillStyle=alpha(C.ink,.15);X.fillRect(cx-cr*.7+((i*37)%(cr*1.4)),cy+((i*17)%(cr*.4)),4,4)}}
 if(HY.heating){for(let i=0;i<4;i++){const ph=(t*.8+i*.25)%1;X.strokeStyle=alpha(C.muted,.6*(1-ph));X.lineWidth=3;X.beginPath();for(let k=0;k<6;k++){const yy=cy-cr*.4-ph*cr*1.6-k*6,xx=cx-cr*.4+i*cr*.27+Math.sin(t*3+k+i)*4;k?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}txtD(X,tr('steam (water leaving)','بخار (ماء يتصاعد)'),cx,cy-cr*2.2,C.muted,12,'center','alphabetic',600,SF,DF)}
 X.fillStyle=C.stage;X.fillRect(cx-cr*1.6,cy+cr*.55+9,cr*3.2,18);
 txtD(X,filled?(HY.heat>.9?(A?`${LRI(pretty(d[2]))} لامائي`:`anhydrous ${pretty(d[2])}`):pretty(d[0])):tr('empty crucible','جفنة فارغة'),cx,cy+cr*.55+22,C.ink,13,'center','alphabetic',700,filled&&HY.heat<=.9?'"IBM Plex Mono",monospace':SF,filled&&HY.heat<=.9?'ltr':DF);
 const by=h*.55;X.fillStyle=C.line;X.fillRect(bx+bw*.2,by-6,bw*.6,6);X.fillStyle=C.ink;rrect(X,bx,by,bw,70,10);X.fill();X.fillStyle='#CFE8C8';rrect(X,bx+20,by+14,bw-40,36,5);X.fill();
 txtD(X,onBal&&!HY.heating?fx(HY.step===0?HY.cr:curMass(),3)+' g':'—',bx+bw/2,by+41,'#16351C',Math.min(22,bw*.12),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,tr('balance','الميزان'),bx+bw/2,by+86,C.muted,11,'center','alphabetic',600,SF,DF)}

/* =========================================================
   TAB 3: stoichiometry
   ========================================================= */
const RX=[{eq:'2H₂ + O₂ → 2H₂O',r:[['H2',2],['O2',1]],p:[['H2O',2]]},{eq:'N₂ + 3H₂ → 2NH₃',r:[['N2',1],['H2',3]],p:[['NH3',2]]},{eq:'P₄ + 5O₂ → P₄O₁₀',r:[['P4',1],['O2',5]],p:[['P4O10',1]]},{eq:'4Fe + 3O₂ → 2Fe₂O₃',r:[['Fe',4],['O2',3]],p:[['Fe2O3',2]]},{eq:'2Mg + O₂ → 2MgO',r:[['Mg',2],['O2',1]],p:[['MgO',2]]},{eq:'2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃',r:[['AgNO3',2],['K2CrO4',1]],p:[['Ag2CrO4',1],['KNO3',2]]}];
const ST={r:1,n:[1,3],t:0,anim:null,done:false};
const PCOL={H2:'#DDDDDD',O2:'#E5322B',N2:'#3D5BE8',H2O:'#5AA8E8',NH3:'#7C8CF0',P4:'#F08A1C',P4O10:'#E8B35A',Fe:'#8A8F96',Fe2O3:'#B5502B',Mg:'#B8B8B8',MgO:'#F0F0EA',AgNO3:'#E0E0E0',K2CrO4:'#E8C23A',Ag2CrO4:'#B23A3A',KNO3:'#CFCFE8'};
$('#sR').innerHTML=RX.map((r,i)=>`<option value="${i}">${r.eq}</option>`).join('');$('#sR').value=ST.r;$('#sR').onchange=e=>{ST.r=+e.target.value;const R=RX[ST.r];ST.n=R.r.map(x=>x[1]);ST.t=0;stSl();stUI()};
function stSl(){const R=RX[ST.r];$('#sSl').innerHTML=R.r.map(([f],i)=>`<div class="field"><div class="field-head"><label for="sN${i}" dir="ltr">${pretty(f)}</label><output id="sNo${i}"></output></div><input id="sN${i}" type="range" min="0" max="6" step="0.1" value="${ST.n[i]}"></div>`).join('');R.r.forEach((_,i)=>$('#sN'+i).addEventListener('input',e=>{ST.n[i]=+e.target.value;ST.t=0;stUI()}))}
function stCalc(){const R=RX[ST.r],ext=Math.min(...R.r.map(([f,c],i)=>ST.n[i]/c)),lim=R.r.findIndex(([f,c],i)=>Math.abs(ST.n[i]/c-ext)<1e-9);
 return {R,ext,lim,after:R.r.map(([f,c],i)=>ST.n[i]-c*ext),prod:R.p.map(([f,c])=>c*ext)}}
$('#sGo').onclick=()=>{ST.anim=performance.now();ST.t=0};$('#sBack').onclick=()=>{ST.anim=null;ST.t=0;stUI()};$('#sAct').addEventListener('input',stUI);
function stUI(){const k=stCalc(),R=k.R,A=ar();R.r.forEach(([f],i)=>{const o=$('#sNo'+i);if(o)o.textContent=fx(ST.n[i],1)+' mol = '+sf(ST.n[i]*molar(f))+' g'});
 const row=(f,b,a)=>`<tr><td>${pretty(f)}</td><td>${fx(b,2)}</td><td>${fx(a,2)}</td><td>${sf(a*molar(f))} g</td></tr>`;
 $('#sTbl').innerHTML=`<table class="ptbl" style="width:100%;border-collapse:collapse;font:500 12px var(--data)"><tr><th style="text-align:${A?'right':'left'}"></th><th>${tr('before','قبل')}</th><th>${tr('after','بعد')}</th><th>${tr('mass after','الكتلة بعد')}</th></tr>${R.r.map(([f],i)=>row(f,ST.n[i],ST.t>=1?k.after[i]:ST.n[i])).join('')}${R.p.map(([f],i)=>row(f,0,ST.t>=1?k.prod[i]:0)).join('')}</table>`;
 const p0=R.p[0],th=k.prod[0]*molar(p0[0]),none=ST.n.some(x=>x===0);
 $('#sMsg').innerHTML=none
  ?tr('Add some of each reactant.','أضف كمية من كل مادة متفاعلة.')
  :(A?`<b>المادة المحددة: ${BDI(pretty(R.r[k.lim][0]))}</b>. تكفي لتكوين ${BDI(fx(k.ext,3)+' ×')} من المعادلة فقط. ${R.r.map(([f],i)=>i===k.lim?'':(k.after[i]>1e-6?`يتبقى ${BDI(fx(k.after[i],2)+' mol')} من ${BDI(pretty(f))} (مادة فائضة).`:`تُستهلك مادة ${BDI(pretty(f))} أيضًا: الكميتان في النسبة المولية المضبوطة.`)).join(' ')} المردود النظري من ${BDI(pretty(p0[0]))}: <b>${BDI(sf(th)+' g')}</b>.`
    :`<b>Limiting reactant: ${pretty(R.r[k.lim][0])}</b>. It can make only ${fx(k.ext,3)} × the equation. ${R.r.map(([f,c],i)=>i===k.lim?'':(k.after[i]>1e-6?`${fx(k.after[i],2)} mol ${pretty(f)} is left over (excess).`:`${pretty(f)} is used up too: the amounts were in the exact mole ratio.`)).join(' ')} Theoretical yield of ${pretty(p0[0])}: <b>${sf(th)} g</b>.`);
 const a=num($('#sAct').value);
 $('#sPY').innerHTML=isFinite(a)&&a>0&&th>0
  ?(A?`نسبة المردود المئوية = ${BDI(`${sf(a)} ÷ ${sf(th)} × 100 =`)} <b>${BDI(fx(a/th*100,1)+' %')}</b>${a>th?` (أكثر من ${BDI('100 %')}: لا بد أن الناتج رطب أو غير نقي)`:''}`
    :`Percent yield = ${sf(a)} ÷ ${sf(th)} × 100 = <b>${fx(a/th*100,1)} %</b>${a>th?' (over 100 %: the product must be wet or impure)':''}`):'';drawSC()}
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const k=stCalc(),R=k.R,e=ST.t,A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 const half=w/2,bx=[16,half+8],bw=half-24,by=40,bh=h-80;
 [0,1].forEach(j=>{X.fillStyle=C.surface;rrect(X,bx[j],by,bw,bh,12);X.fill();txtD(X,j?tr('After','بعد'):tr('Before','قبل'),bx[j]+bw/2,by-12,C.ink,14,'center','alphabetic',700,SF,DF)});
 const scale=4,draw=(list,x0)=>{let idx=0;const cols=Math.max(4,Math.floor(bw/54)),cell=bw/cols,tot=list.reduce((a,[f,n])=>a+Math.round(n*scale),0),rows=Math.ceil(tot/cols),y0=by+Math.max(16,(bh-rows*cell)/2);list.forEach(([f,n])=>{const N=Math.round(n*scale);for(let i=0;i<N;i++){const q=idx++,x=x0+cell*(q%cols)+cell/2,y=y0+cell*Math.floor(q/cols)+cell/2;if(y>by+bh-10)continue;X.fillStyle=PCOL[f]||C.accent;X.beginPath();X.arc(x,y,cell*.36,0,7);X.fill();X.strokeStyle=alpha(C.ink,.35);X.lineWidth=1;X.stroke();txtD(X,pretty(f),x,y+4,'#222',Math.min(13,cell*.24),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}})};
 draw(R.r.map(([f],i)=>[f,ST.n[i]]),bx[0]);
 if(e>=1)draw([...R.p.map(([f],i)=>[f,k.prod[i]]),...R.r.map(([f],i)=>[f,k.after[i]])],bx[1]);
 else txtD(X,tr('press React','اضغط «تفاعل»'),bx[1]+bw/2,by+bh/2,C.muted,13,'center','alphabetic',600,SF,DF);
 txtD(X,A?`${LRI(R.eq)}   (كل دائرة = ${LRI('¼')} مول)`:(R.eq+'   (each circle = ¼ mol)'),w/2,h-14,C.muted,12.5,'center','alphabetic',600,A?AR_FONT:'"IBM Plex Mono",monospace',DF,w-16)}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[
 {k:'conv',v:{f:'Zn',giv:'P',val:'4.50e24'},s:'How many moles of zinc are in 4.50 × 10²⁴ atoms of zinc?',sAr:`كم مولًا من الخارصين في ${BDI('4.50 × 10²⁴')} ذرة من الخارصين؟`},
 {k:'conv',v:{f:'Cr',giv:'n',val:'0.0450'},s:'What is the mass of 0.0450 mol of chromium?',sAr:`ما كتلة ${BDI('0.0450 mol')} من الكروم؟`},
 {k:'conv',v:{f:'Ca',giv:'g',val:'525'},s:'How many moles of calcium are in 525 g of calcium?',sAr:`كم مولًا من الكالسيوم في ${BDI('525 g')} من الكالسيوم؟`},
 {k:'conv',v:{f:'He',giv:'P',val:'5.50e22'},s:'What is the mass of 5.50 × 10²² atoms of helium?',sAr:`ما كتلة ${BDI('5.50 × 10²²')} ذرة من الهيليوم؟`},
 {k:'comp',v:{type:'pc',f:'NaHCO3'},s:'What is the percent composition of sodium hydrogen carbonate, NaHCO₃?',sAr:`ما التركيب المئوي لكربونات الصوديوم الهيدروجينية ${BDI('NaHCO₃')}؟`},
 {k:'comp',v:{type:'ef',pC:'48.64',pH:'8.16',pO:'43.20',pN:'0',M:''},s:'Methyl acetate is 48.64 % C, 8.16 % H and 43.20 % O. What is its empirical formula?',sAr:`يتكوّن أسيتات الميثيل من ${BDI('48.64 % C')} و${BDI('8.16 % H')} و${BDI('43.20 % O')}. ما صيغته الأولية؟`},
 {k:'comp',v:{type:'ef',pC:'40.68',pH:'5.08',pO:'54.24',pN:'0',M:'118.1'},s:'Succinic acid is 40.68 % C, 5.08 % H and 54.24 % O, and its molar mass is 118.1 g/mol. Find its molecular formula.',sAr:`يتكوّن حمض السكسينيك من ${BDI('40.68 % C')} و${BDI('5.08 % H')} و${BDI('54.24 % O')}، وكتلته المولية ${BDI('118.1 g/mol')}. احسب صيغته الجزيئية.`},
 {k:'hyd',v:{h:'0',mh:'2.50',ma:'1.59'},s:'A 2.50 g sample of CuSO₄·xH₂O is heated until all the water is gone. 1.59 g of anhydrous CuSO₄ is left. Find x.',sAr:`تُسخَّن عيّنة كتلتها ${BDI('2.50 g')} من ${BDI('CuSO₄·xH₂O')} حتى يتبخّر الماء كله، فيتبقى ${BDI('1.59 g')} من ${BDI('CuSO₄')} اللامائي. احسب ${BDI('x')}.`},
 {k:'sto',v:{r:'2',type:'lim',m1:'25.0',m2:'50.0'},s:'25.0 g of P₄ reacts with 50.0 g of O₂: P₄ + 5O₂ → P₄O₁₀. Which is the limiting reactant, and what mass of P₄O₁₀ forms?',sAr:`يتفاعل ${BDI('25.0 g')} من ${BDI('P₄')} مع ${BDI('50.0 g')} من ${BDI('O₂')}: ${BDI('P₄ + 5O₂ → P₄O₁₀')}. ما المادة المحددة، وما كتلة ${BDI('P₄O₁₀')} الناتجة؟`},
 {k:'sto',v:{r:'5',type:'py',m1:'0.500',act:'0.455'},s:'0.500 g of AgNO₃ reacts with excess K₂CrO₄: 2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃. 0.455 g of Ag₂CrO₄ is collected. What is the percent yield?',sAr:`يتفاعل ${BDI('0.500 g')} من ${BDI('AgNO₃')} مع كمية فائضة من ${BDI('K₂CrO₄')}: ${BDI('2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃')}. جُمعت ${BDI('0.455 g')} من ${BDI('Ag₂CrO₄')}. ما نسبة المردود المئوية؟`}
];
let exk='conv';const ex={v:{},story:null,eg:null};
function exBuild(){const v=ex.v,A=ar();let h='';
 const sel=(k,o,ltr=false)=>`<select data-v="${k}"${ltr?' dir="ltr"':''}>${o.map(([a,b])=>`<option value="${a}"${String(v[k])===String(a)?' selected':''}>${b}</option>`).join('')}</select>`;
 const inp=(k,l)=>`<label><span>${l}</span><input data-v="${k}" inputmode="decimal" autocomplete="off" dir="ltr" value="${v[k]??''}"></label>`;
 const tin=(k,l)=>`<label><span>${l}</span><input data-v="${k}" autocomplete="off" dir="ltr" value="${v[k]??''}"></label>`;
 if(exk==='conv')h=tin('f',A?`الصيغة الكيميائية (مثال: ${BDI('Ca(OH)2')})`:'Formula (e.g. Ca(OH)2)')+`<label><span>${tr('You know','المعطى')}</span>${sel('giv',[['g',A?`الكتلة (${BDI('g')})`:'mass (g)'],['n',tr('moles','المولات')],['P',tr('number of particles','عدد الجسيمات')]])}</label>`+inp('val',tr('Value','القيمة'));
 if(exk==='comp'){h=`<label><span>${tr('Find','احسب')}</span>${sel('type',[['pc',tr('percent composition','التركيب المئوي')],['ef',tr('empirical / molecular formula','الصيغة الأولية / الجزيئية')]])}</label>`;
  h+=v.type==='pc'?tin('f',tr('Formula','الصيغة الكيميائية')):inp('pC',A?`نسبة الكربون (${BDI('% C')})`:'% carbon')+inp('pH',A?`نسبة الهيدروجين (${BDI('% H')})`:'% hydrogen')+inp('pO',A?`نسبة الأكسجين (${BDI('% O')})`:'% oxygen')+inp('pN',A?`نسبة النيتروجين (${BDI('% N')})`:'% nitrogen')+inp('M',A?`الكتلة المولية (اختياري، ${BDI('g/mol')})`:'Molar mass (optional, g/mol)')}
 if(exk==='hyd')h=`<label><span>${tr('Anhydrous salt','الملح اللامائي')}</span>${sel('h',HYD.map((d,i)=>[i,pretty(d[2])]),true)}</label>`+inp('mh',A?`كتلة الملح المائي (${BDI('g')})`:'Mass of hydrate (g)')+inp('ma',A?`الكتلة بعد التسخين (${BDI('g')})`:'Mass after heating (g)');
 if(exk==='sto'){const R=RX[+v.r||0];h=`<label><span>${tr('Reaction','التفاعل')}</span>${sel('r',RX.map((r,i)=>[i,r.eq]),true)}</label><label><span>${tr('Find','احسب')}</span>${sel('type',[['mm',tr('mass of product from a reactant','كتلة ناتج من متفاعل')],['lim',tr('limiting reactant','المادة المحددة')],['py',tr('percent yield','نسبة المردود المئوية')]])}</label>`+inp('m1',A?`كتلة ${BDI(pretty(R.r[0][0]))} (${BDI('g')})`:`Mass of ${pretty(R.r[0][0])} (g)`)+(v.type==='lim'?inp('m2',A?`كتلة ${BDI(pretty(R.r[1][0]))} (${BDI('g')})`:`Mass of ${pretty(R.r[1][0])} (g)`):'')+(v.type==='py'?inp('act',A?`الكتلة الفعلية من ${BDI(pretty(R.p[0][0]))} (${BDI('g')})`:`Actual mass of ${pretty(R.p[0][0])} (g)`):'')}
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;ex.eg=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],P=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='conv'){const M_=molar(String(v.f||'').trim());if(!isFinite(M_)||!(M_>0))bad.push('f');const x=P('val');if(!bad.length){const n=v.giv==='g'?x/M_:v.giv==='n'?x:x/NA;r={M:M_,n,g:n*M_,P:n*NA,x}}}
 if(exk==='comp'){if(v.type==='pc'){const M_=molar(String(v.f||'').trim());if(!isFinite(M_)||!(M_>0))bad.push('f');else{const c=parse(v.f);r={M:M_,c,pc:Object.entries(c).map(([e,n])=>[e,n,AM[e]*n/M_*100])}}}
  else{const els=[['C','pC'],['H','pH'],['O','pO'],['N','pN']].map(([e,k])=>[e,num(v[k])]).filter(([e,p])=>p>0);if(els.length<2)bad.push('pC');const sum=els.reduce((s,x)=>s+x[1],0);if(Math.abs(sum-100)>1.5)bad.push('pO');
   if(!bad.length){const mol=els.map(([e,p])=>[e,p/AM[e]]),mn=Math.min(...mol.map(x=>x[1]));let rat=mol.map(([e,n])=>[e,n/mn]),mult=1;for(const k of [1,2,3,4,5,6]){if(rat.every(([e,q])=>Math.abs(q*k-Math.round(q*k))<0.12)){mult=k;break}}
    const ints=rat.map(([e,q])=>[e,Math.round(q*mult)]),ef=ints.map(([e,n])=>e+(n>1?n:'')).join(''),Mef=molar(ef),Mm=num(v.M);let mf=null,kk=null;if(Mm>0){kk=Math.round(Mm/Mef);mf=ints.map(([e,n])=>e+(n*kk>1?n*kk:'')).join('')}r={mol,rat,mult,ints,ef,Mef,Mm,mf,kk}}}}
 if(exk==='hyd'){const mh=P('mh'),ma=P('ma');if(!bad.length&&ma>=mh)bad.push('ma');if(!bad.length){const d=HYD[+v.h],Ma=molar(d[2]),mw=mh-ma,na=ma/Ma,nw=mw/18.02;r={d,Ma,mw,na,nw,x:nw/na}}}
 if(exk==='sto'){const R=RX[+v.r],m1=P('m1');let m2=null,act=null;if(v.type==='lim')m2=P('m2');if(v.type==='py')act=P('act');if(!bad.length){const f1=R.r[0],f2=R.r[1],p=R.p[0],n1=m1/molar(f1[0]);let ext=n1/f1[1],lim=0,n2=null;if(m2!=null){n2=m2/molar(f2[0]);if(n2/f2[1]<ext){ext=n2/f2[1];lim=1}}const np=ext*p[1];r={R,m1,m2,n1,n2,ext,lim,np,mp:np*molar(p[0]),act}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve(),A=ar();if(!r){$('#exMsg').innerHTML=A?`تحقّق من المربع الأحمر: صيغة كيميائية مثل ${BDI('CaCO3')} أو ${BDI('Ca(OH)2')}، وأعداد موجبة، ونسب مئوية مجموعها نحو ${BDI('100 %')}.`:'Check the red box: a formula such as CaCO3 or Ca(OH)2, positive numbers, and percentages that add up to about 100.';$('#exText').innerHTML='';return null}
 $('#exMsg').textContent=tr('Ready. Press “Solve it in the lab” to work through it.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 if(ex.eg){$('#exText').innerHTML=A?ex.eg.sAr:ex.eg.s;return r}
 if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='conv'
  ?(A?`${BDI(pretty(v.f))}: المعطى هو ${{g:'الكتلة',n:'المولات',P:'عدد الجسيمات'}[v.giv]} (${BDI(v.val)}). احسب القيم الأخرى.`:`${pretty(v.f)}: you know the ${{g:'mass',n:'moles',P:'number of particles'}[v.giv]} (${v.val}). Find the others.`)
  :exk==='comp'
   ?(v.type==='pc'?(A?`احسب التركيب المئوي للمركب ${BDI(pretty(v.f))}.`:`Find the percent composition of ${pretty(v.f)}.`):tr('Find the empirical formula'+(r.Mm>0?' and the molecular formula.':'.'),'احسب الصيغة الأولية'+(r.Mm>0?' والصيغة الجزيئية.':'.')))
   :exk==='hyd'
    ?(A?`يتبقى ${BDI(v.ma+' g')} بعد تسخين ${BDI(v.mh+' g')} من ${BDI(pretty(HYD[+v.h][2])+'·xH₂O')}. احسب ${BDI('x')}.`:`${v.mh} g of ${pretty(HYD[+v.h][2])}·xH₂O leaves ${v.ma} g after heating. Find x.`)
    :(A?`${BDI(RX[+v.r].eq)}: احسب ${{mm:'كتلة الناتج',lim:'المادة المحددة وكتلة الناتج',py:'نسبة المردود المئوية'}[v.type]}.`:`${RX[+v.r].eq}: find the ${{mm:'mass of product',lim:'limiting reactant and the mass of product',py:'percent yield'}[v.type]}.`);return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.eg=d;ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent=tr('Fix the red box first.','صحّح المربع الأحمر أولًا.');return}tourGoAr(exSteps(r))};
function tourGoAr(steps){if(!window.Tour)return;setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}
function exSteps(r){const v=ex.v,S=[],A=ar();
 if(exk==='conv'){const f=pretty(v.f),sIdx=SUBS.findIndex(s=>s[0]===v.f);
  S.push({title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr((A?`<p>المول في مركز الخريطة: الكتلة ÷ الكتلة المولية = المولات؛ المولات × ${BDI('6.02 × 10²³')} = الجسيمات.</p>`:'<p>The mole is at the centre of the map: mass ÷ molar mass = moles; moles × 6.02 × 10²³ = particles.</p>')+(A?calcRtl(`الكتلة المولية للمركب ${BDI(f)}: ${BDI(fx(r.M,2)+' g/mol')}`):calcLtr(`molar mass of ${f}: ${fx(r.M,2)} g/mol`)))});
  if(sIdx>=0&&r.g>=0.01&&r.g<=1000)S.push({el:'#mc',title:tr('On the mole map','على خريطة المول'),html:wrapAr(A?`<p>يعرض المختبر ${BDI(sf(r.g)+' g')} من ${BDI(f)}.</p>`:`<p>The lab shows ${sf(r.g)} g of ${f}.</p>`),onShow:()=>{go('mole');MM.s=sIdx;$('#mSub').value=sIdx;MM.set='g';segPick($('[data-ms="g"]'));$('#mV').min=-2;$('#mV').max=3;MM.lv=Math.log10(r.g);mUI()}});
  if(v.giv==='g')S.push({title:tr('Mass → moles','الكتلة ← المولات'),html:wrapAr(calcLtr(`n = ${v.val} g ÷ ${fx(r.M,2)} g/mol = ${sf(r.n)} mol`))});
  if(v.giv==='P')S.push({title:tr('Particles → moles','الجسيمات ← المولات'),html:wrapAr(calcLtr(`n = ${sci(r.x,2)} ÷ 6.02 × 10²³ = ${sf(r.n)} mol`))});
  if(v.giv!=='g')S.push({title:tr('Moles → mass','المولات ← الكتلة'),html:wrapAr(calcLtr(`m = ${sf(r.n)} mol × ${fx(r.M,2)} g/mol = ${sf(r.g)} g`))});
  if(v.giv!=='P')S.push({title:tr('Moles → particles','المولات ← الجسيمات'),html:wrapAr(calcLtr(`N = ${sf(r.n)} mol × 6.02 × 10²³ = ${sci(r.P,2)}`))});
  S.push({title:tr('Your answer','إجابتك'),html:wrapAr(A?calcRtl(`${BDI(`${sf(r.g)} g = ${sf(r.n)} mol = ${sci(r.P,2)}`)} جسيمًا`):calcLtr(`${sf(r.g)} g = ${sf(r.n)} mol = ${sci(r.P,2)} particles`))});return S}
 if(exk==='comp'){
  if(v.type==='pc'){
   S.push({title:tr('1 · Molar mass','1 · الكتلة المولية'),html:wrapAr(calcLtr(`${pretty(v.f)}: ${mmText(v.f).replace(/<\/?b>/g,'')}`))});
   S.push({title:tr('2 · Percent of each element','2 · النسبة المئوية لكل عنصر'),html:wrapAr(calcLtr(r.pc.map(([e,n,p])=>`${e}: ${n>1?n+' × ':''}${amS(e)} ÷ ${fx(r.M,2)} × 100 = ${fx(p,2)} %`).join('\n')))});
   S.push({title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(r.pc.map(([e,n,p])=>`${e} ${fx(p,2)} %`).join('   '))+`<p>${tr('The percentages add up to 100 %.',`مجموع النسب المئوية يساوي ${BDI('100 %')}.`)}</p>`)});return S}
  S.push({title:tr('1 · Assume 100 g',`1 · افترض ${LRI('100 g')}`),html:wrapAr(`<p>${tr('Then each percentage is a mass in grams.','عندها تصبح كل نسبة مئوية كتلة بالغرامات.')}</p>`+calcLtr(r.mol.map(([e,n])=>`${e}: ${fx(n*AM[e],2)} g ÷ ${amS(e)} = ${fx(n,3)} mol`).join('\n')))});
  S.push({title:tr('2 · Divide by the smallest','2 · اقسم على الأصغر'),html:wrapAr(calcLtr(r.rat.map(([e,q])=>`${e}: ${fx(q,2)}`).join('   '))+(r.mult>1?`<p>${tr(`Not whole numbers: multiply all by ${r.mult}.`,`ليست أعدادًا صحيحة: اضرب الجميع في ${BDI(r.mult)}.`)}</p>`:''))});
  S.push({title:tr('3 · Empirical formula','3 · الصيغة الأولية'),html:wrapAr(calcLtr(`${pretty(r.ef)}   (${fx(r.Mef,2)} g/mol)`))});
  if(r.mf)S.push({title:tr('4 · Molecular formula','4 · الصيغة الجزيئية'),html:wrapAr(A?calcRtl(`${BDI(`n = ${v.M} ÷ ${fx(r.Mef,2)} = ${fx(r.Mm/r.Mef,2)} ≈ ${r.kk}`)}\nالصيغة الجزيئية = ${BDI(pretty(r.mf))}`):calcLtr(`n = ${v.M} ÷ ${fx(r.Mef,2)} = ${fx(r.Mm/r.Mef,2)} ≈ ${r.kk}\nmolecular formula = ${pretty(r.mf)}`))});
  S.push({title:tr('Your answer','إجابتك'),html:wrapAr(A?calcRtl(r.mf?`الأولية ${BDI(pretty(r.ef))}، الجزيئية ${BDI(pretty(r.mf))}`:`الصيغة الأولية ${BDI(pretty(r.ef))}`):calcLtr(r.mf?`empirical ${pretty(r.ef)}, molecular ${pretty(r.mf)}`:`empirical formula ${pretty(r.ef)}`))});return S}
 if(exk==='hyd'){const d=r.d;
  S.push({title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(`<p>${tr('Heating drives off the water. The mass lost is the water; what is left is the anhydrous salt.','يطرد التسخين الماء. الكتلة المفقودة هي كتلة الماء، وما يتبقى هو الملح اللامائي.')}</p>`)});
  S.push({el:'#hc',title:tr('In the lab','في المختبر'),html:wrapAr(`<p>${tr('The lab heats a hydrate to constant mass (your own numbers are used below).','يسخّن المختبر ملحًا مائيًا حتى ثبات الكتلة (تُستخدم أرقامك أدناه).')}</p>`),onShow:()=>{go('hyd');HY.s=+v.h;$('#hSub').value=HY.s;HY.mh=clamp(+v.mh,1,5);$('#hM').value=HY.mh;hyAuto()}});
  S.push({title:tr('1 · Masses','1 · الكتل'),html:wrapAr(A?calcRtl(`الماء المفقود = ${BDI(`${v.mh} − ${v.ma} = ${sf(r.mw,3)} g`)}\nالملح اللامائي ${BDI(pretty(d[2]))} = ${BDI(v.ma+' g')}`):calcLtr(`water lost = ${v.mh} − ${v.ma} = ${sf(r.mw,3)} g\nanhydrous ${pretty(d[2])} = ${v.ma} g`))});
  S.push({title:tr('2 · Moles','2 · المولات'),html:wrapAr(calcLtr(`n(${pretty(d[2])}) = ${v.ma} ÷ ${fx(r.Ma,2)} = ${fx(r.na,5)} mol\nn(H₂O) = ${sf(r.mw,3)} ÷ 18.02 = ${fx(r.nw,5)} mol`))});
  S.push({title:tr('3 · Ratio','3 · النسبة المولية'),html:wrapAr(calcLtr(`x = ${fx(r.nw,5)} ÷ ${fx(r.na,5)} = ${fx(r.x,2)} ≈ ${Math.round(r.x)}`))});
  S.push({title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(`${pretty(d[2])}·${Math.round(r.x)}H₂O`))});return S}
 const R=r.R,f1=R.r[0][0],f2=R.r[1][0],p=R.p[0][0],c1=R.r[0][1],c2=R.r[1][1],cp=R.p[0][1];
 S.push({title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(`<p>${tr('Mass → moles → mole ratio → moles → mass.','الكتلة ← المولات ← النسبة المولية ← المولات ← الكتلة.')}</p>`+calcLtr(R.eq))});
 S.push({title:A?`1 · مولات ${LRI(pretty(f1))}`:('1 · Moles of '+pretty(f1)),html:wrapAr(r.n2!=null?calcLtr(`n(${pretty(f1)}) = ${v.m1} g ÷ ${fx(molar(f1),2)} g/mol = ${sf(r.n1)} mol\nn(${pretty(f2)}) = ${v.m2} g ÷ ${fx(molar(f2),2)} g/mol = ${sf(r.n2)} mol`):calcLtr(`n = ${v.m1} g ÷ ${fx(molar(f1),2)} g/mol = ${sf(r.n1)} mol`))});
 if(v.type==='lim'){
  S.push({title:tr('2 · Which runs out?','2 · أيهما ينفد أولًا؟'),html:wrapAr((A?calcRtl(`يحتاج ${BDI(pretty(f1))} إلى ${BDI(`${sf(r.n1)} × ${c2}/${c1} = ${sf(r.n1*c2/c1)} mol ${pretty(f2)}`)}\nالمتوفر لدينا: ${BDI(`${sf(r.n2)} mol ${pretty(f2)}`)}`):calcLtr(`${pretty(f1)} needs ${sf(r.n1)} × ${c2}/${c1} = ${sf(r.n1*c2/c1)} mol ${pretty(f2)}\nwe have ${sf(r.n2)} mol ${pretty(f2)}`))+`<p>${A?`<b>${BDI(pretty(r.lim?f2:f1))}</b> هي المادة المحددة.`:`<b>${pretty(r.lim?f2:f1)}</b> is the limiting reactant.`}</p>`)});
  S.push({el:'#sc',title:tr('In the lab','في المختبر'),html:wrapAr(`<p>${tr('The lab mixes the same mole amounts and reacts them.','يمزج المختبر الكميات المولية نفسها ويفاعلها.')}</p>`),onShow:()=>{go('sto');ST.r=+v.r;$('#sR').value=ST.r;ST.n=[clamp(+sf(r.n1,2),0,6),clamp(+sf(r.n2,2),0,6)];stSl();ST.t=1;ST.anim=null;stUI()}})}
 S.push({title:A?`${v.type==='lim'?'3':'2'} · مولات ${LRI(pretty(p))}`:((v.type==='lim'?'3':'2')+' · Moles of '+pretty(p)),html:wrapAr(calcLtr(`n(${pretty(p)}) = ${sf(r.lim?r.n2:r.n1)} mol × ${cp}/${r.lim?c2:c1} = ${sf(r.np)} mol`))});
 S.push({title:A?`${v.type==='lim'?'4':'3'} · كتلة ${LRI(pretty(p))}`:((v.type==='lim'?'4':'3')+' · Mass of '+pretty(p)),html:wrapAr(calcLtr(`m = ${sf(r.np)} mol × ${fx(molar(p),2)} g/mol = ${sf(r.mp)} g`)+(v.type==='py'?`<p>${tr('This is the theoretical yield.','هذا هو المردود النظري.')}</p>`:''))});
 if(v.type==='py')S.push({title:tr('4 · Percent yield','4 · نسبة المردود المئوية'),html:wrapAr(A?calcRtl(`نسبة المردود المئوية = ${BDI(`${v.act} ÷ ${sf(r.mp)} × 100 = ${fx(r.act/r.mp*100,1)} %`)}`):calcLtr(`percent yield = ${v.act} ÷ ${sf(r.mp)} × 100 = ${fx(r.act/r.mp*100,1)} %`))});
 S.push({title:tr('Your answer','إجابتك'),html:wrapAr(v.type==='py'?calcLtr(`${fx(r.act/r.mp*100,1)} %`):(v.type==='lim'?(A?calcRtl(`المادة المحددة: ${BDI(pretty(r.lim?f2:f1))}؛ ${BDI(`${sf(r.mp)} g ${pretty(p)}`)}`):calcLtr(`limiting: ${pretty(r.lim?f2:f1)}; ${sf(r.mp)} g ${pretty(p)}`)):calcLtr(`${sf(r.mp)} g ${pretty(p)}`)))});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const s=pick(SUBS),M_=molar(s[0]),g=pick([5,10,25,50,100]),n=g/M_,opts=uniq(n,[g*M_,M_/g,n*NA],' mol');
  return [`How many moles are in ${g} g of ${pretty(s[0])}?`,opts,0,`n = ${g} ÷ ${fx(M_,2)} = ${sf(n)} mol.`,
   `كم مولًا في ${LRI(g+' g')} من ${LRI(pretty(s[0]))}؟`,opts,LRI(`n = ${g} ÷ ${fx(M_,2)} = ${sf(n)} mol`)+'.']},
 ()=>{const s=pick(SUBS),M_=molar(s[0]),n=pick([0.25,0.5,1.5,2,3]),opts=uniq(n*M_,[M_/n,n/M_*100,M_],' g');
  return [`What is the mass of ${n} mol of ${pretty(s[0])}?`,opts,0,`m = ${n} × ${fx(M_,2)} = ${sf(n*M_)} g.`,
   `ما كتلة ${LRI(n+' mol')} من ${LRI(pretty(s[0]))}؟`,opts,LRI(`m = ${n} × ${fx(M_,2)} = ${sf(n*M_)} g`)+'.']},
 ()=>{const n=pick([0.5,1.5,2,2.5,0.25]),opts=[sci(n*NA,2),sci(NA/n,2),sci(n*6.02e22,2),sci(n*NA*10,2)];
  return [`How many particles are in ${n} mol?`,opts,0,`${n} × 6.02 × 10²³ = ${sci(n*NA,2)}.`,
   `كم جسيمًا في ${LRI(n+' mol')}؟`,opts,LRI(`${n} × 6.02 × 10²³ = ${sci(n*NA,2)}`)+'.']},
 ()=>{const s=pick(SUBS.slice(7)),M_=molar(s[0]),opts=uniq(M_,[M_-16,M_+18.02,M_*1.5],' g/mol',x=>fx(x,2)),ex_=mmText(s[0]).replace(/<\/?b>/g,'');
  return [`What is the molar mass of ${pretty(s[0])}?`,opts,0,ex_,
   `ما الكتلة المولية للمركب ${LRI(pretty(s[0]))}؟`,opts,LRI(ex_)]},
 ()=>{const f=pick(['H2O','CO2','NaCl','CaCO3','NH3','CH4']),c=parse(f),e=Object.keys(c)[0],p=AM[e]*c[e]/molar(f)*100,opts=uniq(p,[100-p,AM[e]/molar(f)*100*(c[e]>1?1:2),p/2],' %',x=>fx(x,1)),calcS=`${c[e]>1?c[e]+' × ':''}${amS(e)} ÷ ${fx(molar(f),2)} × 100 = ${fx(p,1)} %.`;
  return [`What is the percent by mass of ${e} in ${pretty(f)}?`,opts,0,calcS,
   `ما النسبة المئوية بالكتلة للعنصر ${LRI(e)} في ${LRI(pretty(f))}؟`,opts,LRI(calcS)]},
 ()=>{const q=pick([['C6H12O6','CH2O','C2H4O2','C6H6O6'],['C2H4','CH2','CH4','C2H2'],['H2O2','HO','H2O','OH2'],['C4H10','C2H5','C2H10','CH3'],['N2O4','NO2','N2O','NO4'],['C6H6','CH','C3H3','CH2']]),opts=[q[1],q[0],q[2],q[3]].map(pretty);
  return [`What is the empirical formula of ${pretty(q[0])}?`,opts,0,'Divide every subscript by their greatest common factor.',
   `ما الصيغة الأولية للمركب ${LRI(pretty(q[0]))}؟`,opts,'اقسم كل رقم سفلي على القاسم المشترك الأكبر لها.']},
 ()=>{const R=pick(RX.slice(0,5)),f1=R.r[0],p=R.p[0],n=pick([1,2,3,4,6]),opts=uniq(n*p[1]/f1[1],[n*f1[1]/p[1],n,n*p[1]],' mol');
  return [`In ${R.eq}, how many moles of ${pretty(p[0])} form from ${n} mol of ${pretty(f1[0])} (with enough of the other reactant)?`,opts,0,`Mole ratio ${p[1]} : ${f1[1]}: ${n} × ${p[1]}/${f1[1]} = ${sf(n*p[1]/f1[1])} mol.`,
   `في التفاعل ${LRI(R.eq)}، كم مولًا من ${LRI(pretty(p[0]))} تتكوّن من ${LRI(n+' mol')} من ${LRI(pretty(f1[0]))} (مع وفرة المتفاعل الآخر)؟`,opts,`النسبة المولية ${LRI(p[1]+' : '+f1[1])}: ${LRI(n+' × '+p[1]+'/'+f1[1]+' = '+sf(n*p[1]/f1[1])+' mol')}.`]},
 ()=>{const t=pick([10,20,25,40]),a=t*pick([.75,.8,.9,.95]),opts=uniq(a/t*100,[t/a*100,100-a/t*100,a],' %',x=>fx(x,1));
  return [`The theoretical yield is ${t}.0 g and you collect ${sf(a)} g. What is the percent yield?`,opts,0,`${sf(a)} ÷ ${t} × 100 = ${fx(a/t*100,1)} %.`,
   `المردود النظري ${LRI(t+'.0 g')} وجمعت ${LRI(sf(a)+' g')}. ما نسبة المردود المئوية؟`,opts,LRI(`${sf(a)} ÷ ${t} × 100 = ${fx(a/t*100,1)} %`)+'.']},
 ()=>{const n1=pick([1,2,3]),n2=pick([1,2,3,4,6]),lim=n1/1<n2/3?'N₂':'H₂',exact=n1/1===n2/3;
  const oEn=exact?['Neither: they are in the exact ratio','N₂','H₂','NH₃']:[lim,lim==='N₂'?'H₂':'N₂','Neither','NH₃'];
  const oAr=exact?['لا توجد: الكميتان في النسبة المضبوطة','N₂','H₂','NH₃']:[lim,lim==='N₂'?'H₂':'N₂','لا توجد','NH₃'];
  return [`${n1} mol N₂ is mixed with ${n2} mol H₂ (N₂ + 3H₂ → 2NH₃). Which is limiting?`,oEn,0,`${n1} mol N₂ needs ${3*n1} mol H₂; there is ${n2} mol.`,
   `مُزج ${LRI(n1+' mol')} من ${LRI('N₂')} مع ${LRI(n2+' mol')} من ${LRI('H₂')} (${LRI('N₂ + 3H₂ → 2NH₃')}). أيهما المادة المحددة؟`,oAr,`يحتاج ${LRI(n1+' mol N₂')} إلى ${LRI(3*n1+' mol H₂')}؛ المتوفر ${LRI(n2+' mol')}.`]}
];
let curQ=null;
function renderQ(){
 if(!curQ)return;
 const q=curQ.raw,A=ar();
 $('#qText').innerHTML=A&&q[4]?htmlLri(q[4]):escH(q[0]);
 const opts=A&&q[5]?q[5]:q[1];
 $('#score').textContent=A?`النتيجة ${LRI(score+' / '+tries)}`:`Score ${score} / ${tries}`;
 const box=$('#qOpts');box.innerHTML='';
 curQ.order.forEach(k=>{
  const b=document.createElement('button');b.type='button';
  if(!A)b.textContent=opts[k];
  else if(/^[0-9.\-−:×+/() a-zA-Z%⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉·]+$/.test(opts[k]))b.innerHTML=BDI(escH(opts[k]));
  else b.innerHTML=htmlLri(opts[k]);
  if(curQ.picked!==null){
   if(k===q[2])b.classList.add('right');
   else if(k===curQ.picked)b.classList.add('wrong');
  }
  b.onclick=()=>{
   if(curQ.picked!==null)return;
   curQ.picked=k;answered=true;tries++;
   if(k===q[2])score++;
   renderQ();
  };
  box.appendChild(b);
 });
 const st=$('#qStatus');
 if(curQ.picked===null){st.hidden=true;}
 else{
  const ok=curQ.picked===q[2];
  st.hidden=false;st.className='status '+(ok?'ok':'bad');
  st.innerHTML=htmlLri((ok?tr('Correct. ','إجابة صحيحة. '):tr('Not quite. ','ليس تمامًا. '))+(A&&q[6]?q[6]:q[3]));
 }
}
nextQ=function(){
 let g_;do{g_=rint(0,GEN.length-1)}while(g_===lastG&&GEN.length>1);lastG=g_;
 const raw=GEN[g_]();answered=false;
 curQ={raw,order:shuffle(raw[1].map((_,k)=>k)),picked:null};
 renderQ();
};
$('#qNext').onclick=nextQ;

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='mole')drawMC();if(tab==='hyd')drawHC();if(tab==='sto')drawSC()}
addEventListener('resize',drawAll);
function loop(t){if(tab==='hyd'&&HY.heating){const k=Math.min(1,(t-HY.heating.t)/2600);HY.heat=HY.heating.from+(HY.heating.to-HY.heating.from)*k;if(k>=1){HY.heating=null;hUI()}else drawHC()}
 if(tab==='sto'&&ST.anim){ST.t=Math.min(1,(t-ST.anim)/600);if(ST.t>=1){ST.anim=null;stUI()}}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'mole',wrap:$('#mc').parentElement,stage:$('#mc'),bar:$('#mBar'),max:2,parts:lpData})}
new MutationObserver(()=>setTimeout(syncChrome,0)).observe(root,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('fullscreenchange',()=>setTimeout(syncChrome,10));
document.addEventListener('webkitfullscreenchange',()=>setTimeout(syncChrome,10));
let obsLock=false;
const bodyObs=new MutationObserver(muts=>{
 if(obsLock)return;
 for(const m of muts){
  for(const n of m.addedNodes){
   if(n.nodeType===1&&(n.classList.contains('lg-nav')||n.classList.contains('lg-home')||n.classList.contains('lg-btn')||n.classList.contains('lg-help')||n.classList.contains('lp-panel')||n.querySelector?.('.lp-panel'))){
    obsLock=true;bodyObs.disconnect();
    try{syncChrome()}finally{bodyObs.takeRecords();bodyObs.observe(document.body,{childList:true,subtree:true});obsLock=false}
    const lp=n.classList.contains('lp-panel')?n:n.querySelector?.('.lp-panel');
    if(lp)watchLp(lp);
    return;
   }
  }
 }
});
bodyObs.observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',()=>setTimeout(syncChrome,0));
watchLp($('.lp-panel'));
readColors();mUI();hUI();stSl();stUI();setExK('conv');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
