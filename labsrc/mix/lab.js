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
const AR_FONT='Tahoma,"Noto Sans Arabic",sans-serif';
const txtD=(x,s,a,b,col,size=12,align='left',base='alphabetic',wt=500,fam='"IBM Plex Mono",monospace',dir='ltr')=>{
 x.save();x.direction=dir;txt(x,s,a,b,col,size,align,base,wt,fam);x.restore();
};
const SCREEN_AR={intro:'مقدمة',sep:'فصل مخلوط',chrom:'الكروماتوغرافيا',ex:'تمرين',chal:'التحدي'};
const SCREEN_EN={intro:'Intro',sep:'Separate',chrom:'Chromatography',ex:'Exercise',chal:'Challenge'};
const TAB_EN={sep:'Separate a mixture',chrom:'Chromatography',ex:'Exercise',chal:'Challenge'};
const LP_TXT=[
 ['app','Apparatus','الأداة','Shows the step you chose: beaker, magnet, filter funnel, evaporating dish or distillation set.','تُظهر الخطوة التي اخترتها: كأس أو مغناطيس أو قمع ترشيح أو جفنة تبخير أو جهاز تقطير.','The middle of the picture.','منتصف الصورة.','Where is the separation happening?','أين يحدث الفصل؟'],
 ['shelf','Recovered parts','المواد المستعادة','Each part you separate goes here with its mass. They should add up to the starting mass.','تُوضع هنا كل مادة تفصلها مع كتلتها. يجب أن يساوي مجموعها الكتلة الأصلية.','The boxes on the side.','المربعات على الجانب.','Where are the separated substances?','أين توجد المواد المفصولة؟']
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
 const G=SG;if(!G)return [];
 const c=$('#sc').getBoundingClientRect();
 return LP_TXT.map((p,i)=>({
  id:p[0],name:ar()?p[2]:p[1],what:ar()?p[4]:p[3],hint:ar()?p[6]:p[5],q:ar()?p[8]:p[7],
  x:i===0?G.cx:c.width*.85,y:i===0?G.base-G.bh/2:c.height*.3,
  boxes:i===0?[[G.cx-G.bw,G.base-G.bh-80,G.cx+G.bw,G.base+24]]:[[c.width*.72,c.height*.08,c.width-6,c.height*.62]]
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
     if(s.includes(x[1].toLowerCase())&&/^Not quite/.test(s)){fb.textContent=A?`ليس تمامًا — هذه ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
     if(s.includes(x[2])&&/^(Not quite|ليس تمامًا)/.test(s)){fb.textContent=A?`ليس تمامًا — هذه ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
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
 document.title=tr('Mixtures and Separation','المخاليط والفصل');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('Mixtures and Separation','المخاليط والفصل');
 const tag=$('.tb-tag');if(tag)tag.textContent=tr('Chemistry · G9','الكيمياء · الصف 9');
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
  const tAr=[['اختر طريقة فصل','تعتمد كل طريقة على خاصية فيزيائية مختلفة، والترتيب مهم.'],['المواد المستعادة','يجب أن يعود كل غرام كما بدأ: الكتلة محفوظة.']];
  const tEn=[['Choose a technique','Each technique uses a different physical property. The order matters.'],['Recovered','Every gram should come back: mass is conserved.']];
  LAB.tour.forEach((s,i)=>{const p=(A?tAr:tEn)[i];if(p){s.title=p[0];s.text=p[1]}});
 }
 $$('.tabs [data-tab]').forEach(b=>{const id=b.dataset.tab;if(A?names[id]:(TAB_EN[id]||names[id]))b.textContent=A?names[id]:(TAB_EN[id]||names[id])});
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
  hm.setAttribute('aria-label',tr('Mixtures and Separation: choose a screen','المخاليط والفصل: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G9','الكيمياء · الصف 9');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('Mixtures and Separation','المخاليط والفصل');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&names[c.dataset.ph])b.textContent=names[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Separate */
 const sc=$('#sc');if(sc)sc.setAttribute('aria-label',tr('The mixture and the apparatus for the separation step you choose, with the parts you have recovered','المخلوط والأداة المناسبة لخطوة الفصل التي تختارها مع المواد المستعادة'));
 const techMap={mag:['Magnet','مغناطيس'],water:['Add water and stir','أضف ماءً وحرّك'],filt:['Filter','الترشيح'],evap:['Evaporate','التبخير'],dist:['Distil','التقطير']};
 Object.entries(techMap).forEach(([k,[en,a]])=>{const b=$(`[data-tech="${k}"]`);if(b)b.textContent=A?a:en});
 const sReset=$('#sReset');if(sReset)sReset.textContent=tr('New mixture','مخلوط جديد');
 const sMsgH=$('#sMsg')?.previousElementSibling;if(sMsgH)sMsgH.textContent=tr('Sand + salt + iron filings','رمل + ملح + برادة حديد');
 const sRecH=$('#sRec')?.previousElementSibling;if(sRecH)sRecH.textContent=tr('Recovered','المواد المستعادة');
 const sLogH=$('#sLog')?.previousElementSibling;if(sLogH)sLogH.textContent=tr('Your steps','خطواتك');
 /* Screen 2: Chromatography */
 const cc=$('#cc');if(cc)cc.setAttribute('aria-label',tr('Paper chromatography: ink spots on paper in a beaker of solvent; the dyes separate as the solvent rises','الكروماتوغرافيا الورقية: بقع حبر على ورق في كأس به مذيب؛ تنفصل الأصباغ مع صعود المذيب'));
 const cReset=$('#cReset');if(cReset)cReset.textContent=tr('New paper','ورقة جديدة');
 const cMsgH=$('#cMsg')?.closest('.group')?.querySelector('h2');if(cMsgH)cMsgH.textContent=tr('Paper chromatography','الكروماتوغرافيا الورقية');
 const cHint=$('#cMsg')?.previousElementSibling;if(cHint)cHint.textContent=tr('Tap a spot after the run to measure it.','اضغط على بقعة بعد انتهاء التشغيل لقياسها.');
 const cTblH=$('#cTbl')?.previousElementSibling;if(cTblH)cTblH.innerHTML=A?`قيم ${BDI('Rf')}`:'Rf values';
 /* Screen 3: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Kind of exercise','نوع التمرين');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exRf=$('[data-exk="rf"]');if(exRf)exRf.innerHTML=A?`قيمة ${BDI('Rf')}`:'Rf value';
 const exCons=$('[data-exk="cons"]');if(exCons)exCons.textContent=tr('Conservation of mass','حفظ الكتلة');
 const exPct=$('[data-exk="pct"]');if(exPct)exPct.textContent=tr('Percent by mass','النسبة المئوية بالكتلة');
 /* Screen 4: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.textContent=tr('Inspire Chemistry Module 2: physical properties and separation of mixtures.','كيمياء Inspire الوحدة 2: الخواص الفيزيائية وفصل المخاليط.');
 /* parts.js buttons */
 $('#sBar')?.querySelectorAll('.btn.small').forEach((b,i)=>{
  setTrailText(b,i===0?tr('Parts','الأجزاء'):tr('Find the part','حدّد الجزء'));
 });
 translateLpPanel();
}
function applyLang(){
 syncChrome();
 sUI();chUI();
 const prevBad=$$('#exF [aria-invalid]').map(el=>el.dataset.v);
 exBuild();
 $$('#exF [data-v]').forEach(el=>el.toggleAttribute('aria-invalid',prevBad.includes(el.dataset.v)));
 renderQ();
 drawAll();
}

/* =========================================================
   SEPARATING A MIXTURE
   ========================================================= */
const SP={m:{sand:10.0,salt:5.0,iron:3.0},iron:true,ironInSand:false,water:false,filtered:false,salt:'mix',wcol:false,anim:null,show:'mix',log:[],rec:{},last:null};
const grains=[];for(let i=0;i<220;i++)grains.push([Math.random(),Math.random(),Math.random()]);
function spNew(){const r=x=>+(x*(0.8+Math.random()*.4)).toFixed(1);SP.m={sand:r(10),salt:r(5),iron:r(3)};SP.iron=true;SP.ironInSand=false;SP.water=false;SP.filtered=false;SP.salt='mix';SP.wcol=false;SP.show='mix';SP.log=[];SP.rec={};SP.anim=null;SP.last=null;SP.msg='';sUI()}
function spMsgText(){
 const L=SP.last;
 if(!L)return ar()
  ?`المخلوط الأصلي: ${BDI(fx(SP.m.sand,1)+' g')} رمل + ${BDI(fx(SP.m.salt,1)+' g')} ملح + ${BDI(fx(SP.m.iron,1)+' g')} حديد = <b>${BDI(fx(SP.m.sand+SP.m.salt+SP.m.iron,1)+' g')}</b>. اختر طريقة فصل.`
  :`Original mixture: ${fx(SP.m.sand,1)} g sand + ${fx(SP.m.salt,1)} g salt + ${fx(SP.m.iron,1)} g iron = <b>${fx(SP.m.sand+SP.m.salt+SP.m.iron,1)} g</b>. Choose a technique.`;
 if(ar()){
  const pre=L.ok?'':'<b>ليس بعد.</b> ';
  if(L.err==='no_iron')return pre+'لا توجد برادة حديد متبقية لجذبها.';
  if(L.err==='iron_filt')return pre+'الحديد الآن مختلط بالرمل على ورقة الترشيح. قرّب المغناطيس من البقايا… (أعد البدء واستخدم المغناطيس أولًا ليكون الفصل أبسط).';
  if(L.err==='water_dup')return pre+'لقد أُضيف الماء بالفعل.';
  if(L.err==='filt_dry')return pre+'الترشيح لا يفصل مخلوطًا جافًا: سيبقى الملح والرمل معًا على الورقة. أذِب الملح أولًا.';
  if(L.err==='filt_dup')return pre+'تم الترشيح بالفعل.';
  if(L.err==='need_filt')return pre+'رشّح الرمل أولًا وإلا سيبقى مختلطًا مع الملح.';
  if(L.err==='need_water')return pre+'لا يوجد ما يُبخَّر بعد: لا يوجد محلول.';
  if(L.err==='salt_done')return pre+'تمت استعادة الملح بالفعل.';
  if(L.t==='mag')return `<b>المغناطيس:</b> الحديد مغناطيسي بينما الرمل والملح ليسا كذلك. تمت استعادة ${BDI(fx(SP.m.iron,1)+' g')} من برادة الحديد.`;
  if(L.t==='water')return `<b>إضافة الماء والتحريك:</b> يذوب الملح لأنه قابل للذوبان، بينما لا يذوب الرمل${L.hadIron?' ولا الحديد':''}. أصبح الملح الآن في محلول.`;
  if(L.t==='filt')return `<b>الترشيح:</b> لا يستطيع الرمل${L.hadIron?' والحديد':''} المرور عبر الورقة (بقايا، ${BDI(fx(SP.rec.sand,1)+' g')} بعد التجفيف${L.hadIron?': ما زالا مختلطين!':''}). يمر محلول الملح عبر الورقة (راشح).`;
  if(L.t==='dist')return `<b>التقطير:</b> يغلي الماء عند ${BDI('100 °C')}، ويبرد البخار في المكثف ويتقطر في الدورق ماءً نقيًا. يتبقى ${BDI(fx(SP.m.salt,1)+' g')} من الملح.`;
  if(L.t==='evap')return `<b>التبخير:</b> يتحوّل الماء إلى بخار ويتبلور الملح: تمت استعادة ${BDI(fx(SP.m.salt,1)+' g')} (يتصاعد الماء في الهواء؛ استخدم التقطير لحفظه).`;
 }
 const pre=L.ok?'':'<b>Not yet.</b> ';
 if(L.err==='no_iron')return pre+'There is no iron left to pull out.';
 if(L.err==='iron_filt')return pre+'The iron is mixed in with the sand on the filter paper now. Hold the magnet over the residue… (start again and use the magnet first to keep it simple).';
 if(L.err==='water_dup')return pre+'Water is already added.';
 if(L.err==='filt_dry')return pre+'Filtering a dry mixture does nothing: salt and sand would both stay on the paper. Dissolve the salt first.';
 if(L.err==='filt_dup')return pre+'Already filtered.';
 if(L.err==='need_filt')return pre+'Filter out the sand first, or the sand will end up in the salt.';
 if(L.err==='need_water')return pre+'There is nothing to evaporate yet: there is no solution.';
 if(L.err==='salt_done')return pre+'The salt is already recovered.';
 if(L.t==='mag')return `<b>Magnet:</b> iron is magnetic, sand and salt are not. ${fx(SP.m.iron,1)} g of iron filings recovered.`;
 if(L.t==='water')return '<b>Water and stir:</b> the salt dissolves (it is soluble). Sand does not dissolve'+(L.hadIron?', nor does iron':'')+'. Now the salt is in a solution.';
 if(L.t==='filt')return `<b>Filter:</b> the sand${L.hadIron?' and iron':''} cannot pass through the paper (residue, ${fx(SP.rec.sand,1)} g after drying${L.hadIron?': still mixed!':''}). The salt solution passes through (filtrate).`;
 if(L.t==='dist')return `<b>Distil:</b> the water boils at 100 °C, the vapour cools in the condenser and drips into the flask as pure water. ${fx(SP.m.salt,1)} g of salt is left behind.`;
 return `<b>Evaporate:</b> the water leaves as vapour and the salt crystallises: ${fx(SP.m.salt,1)} g recovered (the water is lost to the air; distil to keep it).`;
}
function spDo(t,quiet){let ok=true,err=null,hadIron=SP.iron;
 if(t==='mag'){if(!SP.iron){ok=false;err='no_iron'}else if(SP.filtered){ok=false;err='iron_filt'}else{SP.iron=false;SP.rec.iron=SP.m.iron}}
 if(t==='water'){if(SP.water){ok=false;err='water_dup'}else{SP.water=true;SP.salt='dissolved'}}
 if(t==='filt'){if(!SP.water){ok=false;err='filt_dry'}else if(SP.filtered){ok=false;err='filt_dup'}else{SP.filtered=true;SP.rec.sand=SP.m.sand+(SP.iron?SP.m.iron:0);if(SP.iron){SP.ironInSand=true;SP.iron=false}}}
 if(t==='evap'||t==='dist'){if(!SP.filtered){ok=false;err=SP.water?'need_filt':'need_water'}else if(SP.salt==='solid'){ok=false;err='salt_done'}else{SP.salt='solid';SP.rec.salt=SP.m.salt;if(t==='dist')SP.wcol=true}}
 if(ok){SP.show=t;SP.log.push(t);SP.anim=quiet?null:performance.now()}
 SP.last={t,ok,err,hadIron};SP.msg=spMsgText();sUI()}
$$('[data-tech]').forEach(b=>b.onclick=()=>spDo(b.dataset.tech));$('#sReset').onclick=spNew;
const TN={mag:'magnet',water:'add water and stir',filt:'filter',evap:'evaporate',dist:'distil'};
const TN_AR={mag:'مغناطيس',water:'إضافة الماء والتحريك',filt:'الترشيح',evap:'التبخير',dist:'التقطير'};
function sUI(){const R=SP.rec,tot=SP.m.sand+SP.m.salt+SP.m.iron,got=(R.iron||0)+(R.sand||0)+(R.salt||0),done=R.salt!=null&&R.sand!=null;
 $('#sMsg').innerHTML=spMsgText();
 $('#sRec').innerHTML=ar()
  ?`<div>برادة الحديد: <b>${R.iron!=null?BDI(fx(R.iron,1)+' g'):'–'}</b></div><div>الرمل: <b>${R.sand!=null?BDI(fx(R.sand,1)+' g')+(SP.ironInSand?' (مختلط بالحديد)':''):'–'}</b></div><div>الملح: <b>${R.salt!=null?BDI(fx(R.salt,1)+' g'):'–'}</b></div><div style="margin-top:4px">المجموع: <b>${BDI(fx(got,1)+' / '+fx(tot,1)+' g')}</b>${done?(Math.abs(got-tot)<.05?' ✓ الكتلة محفوظة':''):''}</div>`+(done?`<div style="margin-top:4px">النسبة المئوية بالكتلة: رمل ${BDI(fx(SP.m.sand/tot*100,1)+' %')}، ملح ${BDI(fx(SP.m.salt/tot*100,1)+' %')}، حديد ${BDI(fx(SP.m.iron/tot*100,1)+' %')}</div>`:'')
  :`<div>iron filings: <b>${R.iron!=null?fx(R.iron,1)+' g':'–'}</b></div><div>sand: <b>${R.sand!=null?fx(R.sand,1)+' g'+(SP.ironInSand?' (with iron mixed in)':''):'–'}</b></div><div>salt: <b>${R.salt!=null?fx(R.salt,1)+' g':'–'}</b></div><div style="margin-top:4px">total: <b>${fx(got,1)} of ${fx(tot,1)} g</b>${done?(Math.abs(got-tot)<.05?' ✓ mass is conserved':''):''}</div>`+(done?`<div style="margin-top:4px">percent by mass: sand ${fx(SP.m.sand/tot*100,1)} %, salt ${fx(SP.m.salt/tot*100,1)} %, iron ${fx(SP.m.iron/tot*100,1)} %</div>`:'');
 $('#sLog').innerHTML=SP.log.map(t=>`<li>${ar()?TN_AR[t]:TN[t]}</li>`).join('')||(ar()?'<li style="list-style:none;margin-right:-18px">لا توجد خطوات بعد</li>':'<li style="list-style:none;margin-left:-18px">none yet</li>');drawSC()}
let SG=null;
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const t=performance.now(),k=SP.anim?clamp((t-SP.anim)/1800,0,1):1,show=SP.show,wide=w>600;
 const A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 const cx=w>600?w*.4:w*.5,base=h*.8,bw=Math.min(150,w*.28),bh=Math.min(130,h*.4);SG={cx,base,bw,bh};
 const beaker=(x,y,ww,hh,water)=>{if(water){X.fillStyle=alpha(C.fill,.22);X.fillRect(x-ww/2,y-hh*.8,ww,hh*.8)}X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(x-ww/2,y-hh);X.lineTo(x-ww/2,y);X.lineTo(x+ww/2,y);X.lineTo(x+ww/2,y-hh);X.stroke()};
 const pile=(x,y,ww,list)=>{let i=0;list.forEach(([n,col,sz])=>{for(let j=0;j<n;j++){const g=grains[i++%220];X.fillStyle=col;const px=x-ww/2+4+g[0]*(ww-8),py=y-3-g[1]*Math.min(30,ww*.18);X.fillRect(px,py,sz,sz)}})};
 const flame=(x,y)=>{X.fillStyle='rgba(80,140,255,.7)';X.beginPath();X.moveTo(x-8,y);X.quadraticCurveTo(x+Math.sin(t/90)*3,y-30,x+8,y);X.fill();X.fillStyle=C.muted;X.fillRect(x-7,y,14,30)};
 const steam=(x,y)=>{for(let i=0;i<3;i++){const ph=(t/900+i/3)%1;X.strokeStyle=alpha(C.muted,.6*(1-ph));X.lineWidth=3;X.beginPath();for(let s=0;s<6;s++){const yy=y-ph*40-s*5,xx=x-12+i*12+Math.sin(t/300+s+i)*3;s?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}};
 const SAND='#D9B66A',SALT='#F2F2EE',IRON='#4A4E55';
 const SC=clamp(Math.min(w*.62/360,h/320),1,2.1);X.save();X.translate(cx,base);X.scale(SC,SC);X.translate(-cx,-base);
 if(show==='mix'||show==='mag'||show==='water'){beaker(cx,base,bw,bh,SP.water);const list=[[110,SAND,4]];if(!SP.water)list.push([55,SALT,4]);if(SP.iron||(show==='mag'&&k<1))list.push([40,IRON,3]);
  if(show==='mag'&&k<1){pile(cx,base,bw,[[110,SAND,4],[SP.water?0:55,SALT,4]]);const my=base-bh-60+(1-Math.abs(k*2-1))*40;X.fillStyle=C.rose;X.fillRect(cx-36,my,30,22);X.fillStyle=C.solid;X.fillRect(cx+6,my,30,22);X.fillStyle=C.muted;X.fillRect(cx-36,my-14,72,14);for(let i=0;i<40;i++){const g=grains[i],p=Math.min(1,k*1.6);X.fillStyle=IRON;X.fillRect(cx-bw/2+4+g[0]*(bw-8)+(cx-(cx-bw/2+4+g[0]*(bw-8)))*p*.7,base-3-g[1]*20+(my+28-(base-3-g[1]*20))*p,3,3)}}
  else pile(cx,base,bw,list);
  if(SP.water){for(let i=0;i<40;i++){const g=grains[i+50];X.fillStyle=alpha(C.accent,.5);X.beginPath();X.arc(cx-bw/2+6+g[0]*(bw-12),base-bh*.75+g[1]*bh*.5,1.6,0,7);X.fill()}txtD(X,tr('salt dissolved','ملح مذاب'),cx,base-bh*.85,C.muted,11,'center','alphabetic',500,A?AR_FONT:'"IBM Plex Mono",monospace',DF)}
  txtD(X,SP.water?tr('sand at the bottom, salt in the water','رمل في القاع وملح ذائب في الماء'):(A?'رمل + ملح'+(SP.iron?' + حديد':''):'sand + salt'+(SP.iron?' + iron':'')),cx,base+20,C.ink,13,'center','alphabetic',700,SF,DF)}
 if(show==='filt'){const fy=base-bh-30;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(cx-60,fy-60);X.lineTo(cx,fy);X.lineTo(cx+60,fy-60);X.moveTo(cx-6,fy);X.lineTo(cx-6,fy+30);X.moveTo(cx+6,fy);X.lineTo(cx+6,fy+30);X.stroke();X.fillStyle='#F4F4EE';X.beginPath();X.moveTo(cx-52,fy-56);X.lineTo(cx,fy-4);X.lineTo(cx+52,fy-56);X.closePath();X.fill();
  pile(cx,fy-14,50,[[90,SAND,4],[SP.ironInSand?40:0,IRON,3]]);txtD(X,tr('residue','بقايا'),cx+70,fy-30,C.muted,11,'left','alphabetic',500,A?AR_FONT:'"IBM Plex Mono",monospace',DF);beaker(cx,base,bw,bh*.8,true);const dy=fy+30+((t/400)%1)*(base-bh*.6-fy-30);X.fillStyle=alpha(C.fill,.8);X.beginPath();X.arc(cx,dy,3,0,7);X.fill();txtD(X,tr('filtrate: salt water','الراشح: ماء مالح'),cx,base+20,C.ink,13,'center','alphabetic',700,SF,DF)}
 if(show==='evap'){const dy=base-40;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.ellipse(cx,dy,70,20,0,0,Math.PI);X.stroke();X.fillStyle=alpha(C.fill,.25*(1-k));X.beginPath();X.ellipse(cx,dy,64*(1-k*.3),14*(1-k*.3),0,0,Math.PI);X.fill();pile(cx,dy+12,90*k+10,[[Math.round(70*k),SALT,4]]);flame(cx,dy+44);if(k<1)steam(cx,dy-10);txtD(X,k<1?tr('water evaporating','ماء يتبخر'):tr('salt crystals','بلورات ملح'),cx,base+40,C.ink,13,'center','alphabetic',700,SF,DF)}
 if(show==='dist'){const fx_=cx-110,fy=base-50;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.arc(fx_,fy,34,0,7);X.stroke();X.fillStyle=alpha(C.fill,.25*(1-k));X.beginPath();X.arc(fx_,fy,30,0.2,Math.PI-.2);X.fill();X.beginPath();X.moveTo(fx_-8,fy-34);X.lineTo(fx_-8,fy-70);X.moveTo(fx_+8,fy-34);X.lineTo(fx_+8,fy-60);X.lineTo(fx_+150,fy-20);X.stroke();
  X.fillStyle=alpha(C.cold,.25);X.save();X.translate(fx_+40,fy-56);X.rotate(Math.atan2(40,142));X.fillRect(0,-10,110,20);X.restore();txtD(X,tr('condenser (cold water)','مكثف (ماء بارد)'),fx_+90,fy-80,C.muted,11,'center','alphabetic',500,A?AR_FONT:'"IBM Plex Mono",monospace',DF);flame(fx_,fy+40);txtD(X,'100 °C',fx_-8,fy-76,C.bad,11,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
  beaker(fx_+160,base,60,60,false);X.fillStyle=alpha(C.fill,.4);X.fillRect(fx_+131,base-50*k,58,50*k);if(k<1){const dy=fy-18+((t/300)%1)*30;X.fillStyle=C.fill;X.beginPath();X.arc(fx_+152,dy,3,0,7);X.fill()}
  pile(fx_,fy+24,40,[[Math.round(40*k),SALT,3]]);txtD(X,tr('pure water','ماء نقي'),fx_+160,base+18,C.ink,12,'center','alphabetic',700,SF,DF)}
 X.restore();
 // recovered shelf
 if(!wide)return;
 const itemNames={iron:tr('iron','حديد'),sand:tr('sand','رمل'),salt:tr('salt','ملح'),water:tr('water','ماء')};
 const items=[['iron',SP.rec.iron,IRON],['sand',SP.rec.sand,SAND],['salt',SP.rec.salt,SALT]].concat(SP.wcol?[['water',null,C.fill]]:[]);const sx0=wide?w*.74:w*.08,sy0=wide?h*.12:h*.06;
 txtD(X,tr('Recovered','المواد المستعادة'),sx0,sy0,C.ink,13,'left','alphabetic',700,SF,DF);items.forEach(([n,m,col],i)=>{const y=sy0+16+i*52;X.fillStyle=C.surface;X.strokeStyle=C.line;X.lineWidth=1.5;rrect(X,sx0,y,wide?w*.22:110,44,8);X.fill();X.stroke();if(m!=null||n==='water'){X.fillStyle=col;X.beginPath();X.arc(sx0+20,y+22,10,0,7);X.fill();X.strokeStyle=alpha(C.ink,.3);X.stroke()}txtD(X,itemNames[n],sx0+38,y+19,C.ink,12,'left','alphabetic',700,SF,DF);txtD(X,m!=null?fx(m,1)+' g':n==='water'?tr('collected','مُجمَّع'):'–',sx0+38,y+36,C.muted,12,'left','alphabetic',500,m!=null?'"IBM Plex Mono",monospace':(A?AR_FONT:'"IBM Plex Mono",monospace'),m!=null?'ltr':DF)})}

/* =========================================================
   CHROMATOGRAPHY
   ========================================================= */
const DYES={y:['#E8C22E',0.82],r:['#D9364A',0.55],b:['#2F6BD8',0.30],g:['#2EA05A',0.68],p:['#8A3FB5',0.18]};
const INKS=[['black',['p','b','r','y']],['red',['r']],['blue',['b']],['green',['b','y']],['unknown',['b','r']]];
const INK_AR={black:'أسود',red:'أحمر',blue:'أزرق',green:'أخضر',unknown:'مجهول'};
const DYE_AR={yellow:'أصفر',red:'أحمر',blue:'أزرق',green:'أخضر',purple:'بنفسجي'};
const CH={t:0,run:false,sel:null,spots:[]};
$('#cGo').onclick=()=>{if(CH.t>=1)CH.t=0;CH.run=true;chUI()};$('#cReset').onclick=()=>{CH.t=0;CH.run=false;CH.sel=null;chUI()};
function chUI(){const done=CH.t>=1;$('#cGo').textContent=CH.run?tr('Running…','جارٍ التشغيل…'):done?tr('Run again','شغّل مرة أخرى'):tr('Run the solvent','شغّل المذيب');
 $('#cTbl').innerHTML=done?INKS.map(([n,ds])=>`<div><b>${ar()?INK_AR[n]:n}</b>: ${ds.map(d=>`<span style="color:${DYES[d][0]};font-weight:800">●</span> ${BDI(DYES[d][1].toFixed(2))}`).join('  ')}</div>`).join(''):tr('Run the solvent first.','شغّل المذيب أولًا.');
 $('#cMsg').innerHTML=CH.sel
  ?(ar()?`<b>حبر ${INK_AR[CH.sel.ink]}، صبغة ${DYE_AR[CH.sel.col]}:</b> تحرّكت البقعة ${BDI(fx(CH.sel.d,1)+' cm')} وجبهة المذيب ${BDI(fx(CH.sel.f,1)+' cm')}. ${BDI('Rf = '+fx(CH.sel.d,1)+' ÷ '+fx(CH.sel.f,1)+' = ')}<b>${BDI(fx(CH.sel.d/CH.sel.f,2))}</b>.`
    :`<b>${CH.sel.ink} ink, ${CH.sel.col} dye:</b> spot moved ${fx(CH.sel.d,1)} cm, solvent front ${fx(CH.sel.f,1)} cm. Rf = ${fx(CH.sel.d,1)} ÷ ${fx(CH.sel.f,1)} = <b>${fx(CH.sel.d/CH.sel.f,2)}</b>.`)
  :done
   ?(ar()?`<b>ينفصل الحبر الأسود إلى أربع أصباغ:</b> إذن هو مخلوط. الأصباغ الأقل التصاقًا بالورقة والأكثر ذوبانًا في المذيب تقطع مسافة أكبر (قيمة ${BDI('Rf')} أكبر). يطابق الحبر المجهول الصبغتين الزرقاء والحمراء.`
     :'<b>Black ink splits into four dyes:</b> it is a mixture. Dyes that stick less to the paper and dissolve better in the solvent travel further (bigger Rf). The unknown matches the blue and red dyes.')
   :(ar()?'خط بقلم الرصاص في الأسفل، وعليه بقع الحبر، والمذيب أسفل الخط. اضغط <b>شغّل المذيب</b>.':'Pencil line at the bottom, ink spots on it, solvent below the line. Press <b>Run the solvent</b>.');drawCC()}
let CG=null;
function drawCC(){const c=$('#cc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const pw=Math.min(w-80,520),px=(w-pw)/2,py=24,ph=h-70,start=py+ph-50,frontMax=py+30,sf_=start-(start-frontMax)*CH.t,cm=(start-frontMax)/10;CG={px,pw,start,cm,sf_};
 const A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 X.fillStyle=alpha(C.fill,.18);X.fillRect(px-20,py+ph-30,pw+40,30);X.strokeStyle=C.ink;X.lineWidth=2;X.strokeRect(px-24,py+ph-70,pw+48,70);
 X.fillStyle='#F7F5EC';X.fillRect(px,py,pw,ph-10);X.fillStyle=alpha(C.fill,.12);X.fillRect(px,sf_,pw,py+ph-10-sf_);
 X.strokeStyle='#888';X.lineWidth=1;X.beginPath();X.moveTo(px+6,start);X.lineTo(px+pw-6,start);X.stroke();
 if(A){const plX=(CH.sel&&CH.t>=1&&(CH.sel.ink==='unknown'||CH.sel.ink==='green'))?CH.sel.x-14:px+pw-6;txtD(X,'خط قلم الرصاص',plX,start-14,'#666',pw<340?10:11,'right','alphabetic',500,AR_FONT,DF)}
 else txtD(X,'pencil line',px+pw-8,start+(pw<340?13:14),'#666',pw<340?10:11,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr');
 if(CH.t>0){X.setLineDash([4,3]);X.strokeStyle=C.fill;X.lineWidth=1.5;X.beginPath();X.moveTo(px,sf_);X.lineTo(px+pw,sf_);X.stroke();X.setLineDash([]);txtD(X,tr('solvent front','جبهة المذيب'),px+pw-(A?6:8),sf_-5,C.fill,pw<340?10:11,'right','alphabetic',600,A?AR_FONT:'"IBM Plex Mono",monospace',DF)}
 CH.spots=[];const gap=pw/(INKS.length+1);INKS.forEach(([n,ds],i)=>{const x=px+gap*(i+1);txtD(X,A?INK_AR[n]:n,x,start+30,'#333',gap<52?10.5:12,'center','alphabetic',700,SF,DF);
  if(CH.t===0){X.fillStyle=n==='black'?'#222':n==='unknown'?'#5A2F8A':DYES[ds[0]][0];if(n==='green')X.fillStyle=DYES.g[0];X.beginPath();X.arc(x,start,7,0,7);X.fill();return}
  ds.forEach(d=>{const y=start-(start-sf_)*DYES[d][1];X.fillStyle=alpha(DYES[d][0],.85);X.beginPath();X.ellipse(x,y,9,6+CH.t*2,0,0,7);X.fill();CH.spots.push({x,y,ink:n,col:{y:'yellow',r:'red',b:'blue',g:'green',p:'purple'}[d],d:(start-y)/cm,f:(start-sf_)/cm})})});
 if(CH.sel&&CH.t>=1){const s=CH.sel,x=s.x+22;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(x,start);X.lineTo(x,s.y);X.moveTo(x-4,s.y);X.lineTo(x+4,s.y);X.moveTo(x-4,start);X.lineTo(x+4,start);X.stroke();txtD(X,fx(s.d,1)+' cm',x+6,(start+s.y)/2,C.ink,11,'left','alphabetic',700);
  X.strokeStyle=C.fill;X.beginPath();X.moveTo(px+12,start);X.lineTo(px+12,sf_);X.stroke();txtD(X,fx(s.f,1)+' cm',px+16,(start+sf_)/2,C.fill,11,'left','alphabetic',700)}}
$('#cc').addEventListener('click',e=>{if(CH.t<1)return;const r=$('#cc').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=20;CH.spots.forEach(s=>{const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s}});if(best){CH.sel=best;chUI()}});

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[
 {k:'rf',v:{d:'3.6',f:'8.0'},s:'A red dye moves 3.6 cm while the solvent moves 8.0 cm. What is its Rf value?',sAr:`تتحرّك صبغة حمراء مسافة ${BDI('3.6 cm')} بينما يتحرّك المذيب ${BDI('8.0 cm')}. ما قيمة ${BDI('Rf')} لها؟`},
 {k:'cons',v:{find:'p',r1:'10.00',p1:'9.26',r2:'',p2:''},s:'10.00 g of mercury(II) oxide is heated and decomposes into 9.26 g of mercury and oxygen gas. What mass of oxygen forms?',sAr:`تُسخَّن عيّنة كتلتها ${BDI('10.00 g')} من أكسيد الزئبق(II) فتتفكك إلى ${BDI('9.26 g')} من الزئبق وغاز الأكسجين. ما كتلة الأكسجين الناتج؟`},
 {k:'pct',v:{part:'8.44',whole:'20.00'},s:'A 20.00 g sample of sucrose contains 8.44 g of carbon. What is the percent by mass of carbon?',sAr:`تحتوي عيّنة كتلتها ${BDI('20.00 g')} من السكروز على ${BDI('8.44 g')} من الكربون. ما النسبة المئوية بالكتلة للكربون؟`},
 {k:'cons',v:{find:'p',r1:'110.3',p1:'8.2',r2:'',p2:''},s:'10.3 g of aluminum and 100.0 g of bromine (110.3 g in all) are mixed. After the reaction 8.2 g of bromine is left over. What mass of aluminum bromide formed?',sAr:`يُمزج ${BDI('10.3 g')} من الألمنيوم و${BDI('100.0 g')} من البروم (المجموع ${BDI('110.3 g')}). بعد التفاعل يتبقى ${BDI('8.2 g')} من البروم. ما كتلة بروميد الألمنيوم الناتج؟`}
];
let exk='rf';const ex={v:{},story:null,eg:null};
function exBuild(){const v=ex.v;let h='';const inp=(k,l)=>`<label><span>${l}</span><input data-v="${k}" inputmode="decimal" autocomplete="off" dir="ltr" value="${v[k]??''}"></label>`;
 if(exk==='rf')h=inp('d',ar()?`المسافة التي قطعتها الصبغة (${BDI('cm')})`:'Distance moved by the dye (cm)')+inp('f',ar()?`المسافة التي قطعها المذيب (${BDI('cm')})`:'Distance moved by the solvent (cm)');
 if(exk==='cons')h=`<label><span>${tr('Find','احسب')}</span><select data-v="find"><option value="p"${v.find==='p'?' selected':''}>${tr('a product mass','كتلة مادة ناتجة')}</option><option value="r"${v.find==='r'?' selected':''}>${tr('a reactant mass','كتلة مادة متفاعلة')}</option></select></label>`+(v.find==='p'?inp('r1',ar()?`مجموع كتل المتفاعلات (${BDI('g')})`:'Total mass of reactants (g)')+inp('p1',ar()?`كتلة ناتج معلوم (${BDI('g')})`:'Known product mass (g)'):inp('r1',ar()?`كتلة متفاعل معلوم (${BDI('g')})`:'Known reactant mass (g)')+inp('p2',ar()?`مجموع كتل النواتج (${BDI('g')})`:'Total mass of products (g)'));
 if(exk==='pct')h=inp('part',ar()?`كتلة العنصر أو الجزء (${BDI('g')})`:'Mass of the element or part (g)')+inp('whole',ar()?`كتلة العينة كاملة (${BDI('g')})`:'Mass of the whole sample (g)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;ex.eg=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],P=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='rf'){const d=P('d'),f=P('f');if(!bad.length&&d>f)bad.push('d');if(!bad.length)r={X:d/f}}
 if(exk==='cons'){if(v.find==='p'){const a=P('r1'),b=P('p1');if(!bad.length&&b>=a)bad.push('p1');if(!bad.length)r={X:a-b}}else{const a=P('r1'),b=P('p2');if(!bad.length&&a>=b)bad.push('r1');if(!bad.length)r={X:b-a}}}
 if(exk==='pct'){const a=P('part'),b=P('whole');if(!bad.length&&a>b)bad.push('part');if(!bad.length)r={X:a/b*100}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent=tr('Type positive numbers in the red boxes (a part cannot be bigger than the whole).','أدخل أعدادًا موجبة في المربعات الحمراء (لا يمكن أن يكون الجزء أكبر من الكل).');$('#exText').innerHTML='';return null}
 $('#exMsg').textContent=tr('Ready. Press “Solve it in the lab” to work through it.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 if(ex.eg){$('#exText').innerHTML=ar()?ex.eg.sAr:ex.eg.s;return r}
 if(ex.story){$('#exText').innerHTML=ex.story;return r}
 const v=ex.v;
 $('#exText').innerHTML=exk==='rf'
  ?(ar()?`تتحرّك صبغة مسافة ${BDI(v.d+' cm')} والمذيب ${BDI(v.f+' cm')}. احسب قيمة ${BDI('Rf')}.`:`A dye moves ${v.d} cm and the solvent ${v.f} cm. Find Rf.`)
  :exk==='cons'
   ?(v.find==='p'?(ar()?`تُعطي ${BDI(v.r1+' g')} من المتفاعلات ${BDI(v.p1+' g')} من أحد النواتج. احسب كتلة الناتج الآخر.`:`${v.r1} g of reactants give ${v.p1} g of one product. Find the mass of the other product.`):(ar()?`يُعطي ${BDI(v.r1+' g')} من أحد المتفاعلات ${BDI(v.p2+' g')} من النواتج. احسب كتلة المتفاعل الآخر.`:`${v.r1} g of one reactant gives ${v.p2} g of product. Find the mass of the other reactant.`))
   :(ar()?`تحتوي عيّنة كتلتها ${BDI(v.whole+' g')} على ${BDI(v.part+' g')} من أحد العناصر. احسب نسبته المئوية بالكتلة.`:`${v.part} g of a ${v.whole} g sample is one element. Find its percent by mass.`);return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.eg=d;ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent=tr('Fix the red box first.','صحّح المربع الأحمر أولًا.');return}tourGoAr(exSteps(r))};
const wrapAr=h=>ar()?`<div dir="rtl" style="font-family:Tahoma,'Noto Sans Arabic',sans-serif;line-height:1.65">${h}</div>`:h;
function tourGoAr(steps){if(!window.Tour)return;setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}
function exSteps(r){const v=ex.v;
 if(exk==='rf'){return [
  {title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr((ar()?calcRtl(`${BDI('Rf')} = مسافة الصبغة ÷ مسافة المذيب`):calcLtr('Rf = distance moved by the dye ÷ distance moved by the solvent'))+`<p>${tr('Both distances are measured from the pencil line.','تُقاس المسافتان انطلاقًا من خط قلم الرصاص.')}</p>`)},
  {el:'#cc',title:tr('In the lab','في المختبر'),html:wrapAr(`<p>${tr('The lab runs a chromatogram. Tap any spot to see its distances.','يشغّل المختبر رسمًا كروماتوغرافيًا. اضغط على أي بقعة لترى مسافتها.')}</p>`),onShow:()=>{go('chrom');CH.t=1;CH.run=false;CH.sel=null;chUI()}},
  {title:tr('Substitute','التعويض'),html:wrapAr(calcLtr(`Rf = ${v.d} ÷ ${v.f} = ${fx(r.X,2)}`))},
  {title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(`Rf = ${fx(r.X,2)}`)+`<p>${tr('Rf has no unit and is always between 0 and 1.',`ليس لقيمة ${BDI('Rf')} وحدة وهي دائمًا بين ${BDI('0')} و${BDI('1')}.`)}</p>`)}
 ]}
 const dp=Math.min(...[v.r1,v.p1,v.p2].filter(x=>x!=null&&x!=='').map(x=>(String(x).split('.')[1]||'').length));
 if(exk==='cons')return [
  {title:tr('Law of conservation of mass','قانون حفظ الكتلة'),html:wrapAr(`<p>${tr('Mass is neither created nor destroyed in a chemical reaction:','الكتلة لا تُستحدث ولا تُفنى في التفاعل الكيميائي:')}</p>`+(ar()?calcRtl('كتلة المتفاعلات = كتلة النواتج'):calcLtr('mass of reactants = mass of products')))},
  {title:tr('Substitute','التعويض'),html:wrapAr(calcLtr(v.find==='p'?`${v.r1} g = ${v.p1} g + m\nm = ${v.r1} − ${v.p1} = ${fx(r.X,dp)} g`:`${v.r1} g + m = ${v.p2} g\nm = ${v.p2} − ${v.r1} = ${fx(r.X,dp)} g`))},
  {title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(`${fx(r.X,dp)} g`))}
 ];
 return [
  {title:tr('Percent by mass','النسبة المئوية بالكتلة'),html:wrapAr(ar()?calcRtl(`النسبة المئوية بالكتلة = (كتلة الجزء ÷ كتلة الكل) × ${BDI('100')}`):calcLtr('percent by mass = mass of part ÷ mass of whole × 100'))},
  {title:tr('Substitute','التعويض'),html:wrapAr(calcLtr(`${v.part} ÷ ${v.whole} × 100 = ${fx(r.X,2)} %`))},
  {title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(`${fx(r.X,2)} %`)+`<p>${tr('Law of definite proportions: every sample of the same compound has the same percent by mass, whatever its size.','قانون النسب الثابتة: لكل عينة من المركب نفسه النسبة المئوية بالكتلة نفسها مهما كان حجمها.')}</p>`)}
 ]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const CLS=[
 ['Iron (Fe)','element','الحديد (Fe)'],['Oxygen gas (O₂)','element','غاز الأكسجين (O₂)'],['Mercury','element','الزئبق'],
 ['Water (H₂O)','compound','الماء (H₂O)'],['Table salt (NaCl)','compound','ملح الطعام (NaCl)'],['Sugar (sucrose)','compound','السكر (السكروز)'],['Carbon dioxide','compound','ثاني أكسيد الكربون'],
 ['Salt water','homogeneous mixture','الماء المالح'],['Air','homogeneous mixture','الهواء'],['Brass','homogeneous mixture','النحاس الأصفر'],['Vinegar','homogeneous mixture','الخل'],
 ['Sand and water','heterogeneous mixture','الرمل والماء'],['Granite','heterogeneous mixture','الجرانيت'],['Salad dressing (oil and vinegar)','heterogeneous mixture','تتبيلة السلطة (زيت وخل)'],['Sand, salt and iron filings','heterogeneous mixture','رمل وملح وبرادة حديد']
];
const CLS_EN=['element','compound','homogeneous mixture','heterogeneous mixture'];
const CLS_AR={element:'عنصر',compound:'مركب','homogeneous mixture':'مخلوط متجانس','heterogeneous mixture':'مخلوط غير متجانس'};
const CLS_EXP={
 element:['One kind of atom only.','نوع واحد من الذرات فقط.'],
 compound:['Two or more elements chemically combined in a fixed ratio.','عنصران أو أكثر متحدان كيميائيًا بنسبة ثابتة.'],
 'homogeneous mixture':['A mixture that is the same throughout (a solution).','مخلوط متماثل التركيب في جميع أجزائه (محلول).'],
 'heterogeneous mixture':['A mixture you can see is not the same throughout.','مخلوط يمكن تمييز أجزائه غير المتماثلة.']
};
const TECH_Q=[
 ['iron filings from sand','a magnet','برادة الحديد عن الرمل'],
 ['sand from salt water','filtration','الرمل عن الماء المالح'],
 ['salt from salt water','evaporation (crystallization)','الملح عن الماء المالح'],
 ['pure water from sea water','distillation','الماء النقي عن ماء البحر'],
 ['the dyes in black ink','chromatography','الأصباغ في الحبر الأسود'],
 ['iodine from sand (iodine sublimes)','sublimation','اليود عن الرمل (اليود يتسامى)']
];
const TECH_LIST=['a magnet','filtration','evaporation (crystallization)','distillation','chromatography','sublimation'];
const TECH_AR={'a magnet':'المغناطيس',filtration:'الترشيح','evaporation (crystallization)':'التبخير (التبلور)',distillation:'التقطير',chromatography:'الكروماتوغرافيا',sublimation:'التسامي'};
const CONCEPT_Q=[
 ['Which is a chemical change?',['Iron rusting','Ice melting','Salt dissolving','Water boiling'],0,'Rusting makes a new substance (iron oxide).',
  'أي مما يلي تغيّر كيميائي؟',['صدأ الحديد','انصهار الجليد','ذوبان الملح','غليان الماء'],'ينتج عن الصدأ مادة جديدة هي أكسيد الحديد.'],
 ['Which is an intensive property?',['Density','Mass','Volume','Length'],0,'Intensive properties do not depend on the amount of matter.',
  'أي مما يلي خاصية نوعية (لا تعتمد على الكمية)؟',['الكثافة','الكتلة','الحجم','الطول'],'الخواص النوعية لا تعتمد على كمية المادة.'],
 ['Which is a chemical property of copper?',['It forms a green coating in moist air','It is shiny','It conducts electricity','Its density is 8.96 g/cm³'],0,'A chemical property describes how a substance reacts.',
  'أي مما يلي خاصية كيميائية للنحاس؟',['يكوّن طبقة خضراء في الهواء الرطب','لامع','يوصل الكهرباء',`كثافته ${LRI('8.96 g/cm³')}`],'تصف الخاصية الكيميائية كيف تتفاعل المادة.'],
 ['Water decomposes into hydrogen and oxygen in a volume ratio of…',['2 : 1','1 : 1','1 : 2','8 : 1'],0,'Electrolysis of water gives twice as much hydrogen as oxygen by volume.',
  'يتفكك الماء إلى هيدروجين وأكسجين بنسبة حجمية تساوي…',[LRI('2 : 1'),LRI('1 : 1'),LRI('1 : 2'),LRI('8 : 1')],'يعطي التحليل الكهربائي للماء حجمًا من الهيدروجين ضعف حجم الأكسجين.'],
 ['H₂O and H₂O₂ show the law of…',['multiple proportions','definite proportions','conservation of mass','Charles'],0,'The same elements combine in different whole-number mass ratios to make different compounds.',
  `يُوضّح ${LRI('H₂O')} و${LRI('H₂O₂')} قانون…`,['النسب المتضاعفة','النسب الثابتة','حفظ الكتلة','شارل'],'يتحد العنصران أنفسهما بنسب كتلية صحيحة مختلفة لتكوين مركبات مختلفة.'],
 ['Why can filtration not separate dissolved salt from water?',['The dissolved particles pass through the paper','Salt is magnetic','Salt is heavier than water','Filter paper dissolves salt'],0,'Use evaporation or distillation instead.',
  'لماذا لا يفصل الترشيح الملح الذائب عن الماء؟',['لأن الجسيمات الذائبة تمر عبر الورقة','لأن الملح مغناطيسي','لأن الملح أثقل من الماء','لأن ورق الترشيح يذيب الملح'],'استخدم التبخير أو التقطير بدلًا من ذلك.']
];
const GEN=[
 ()=>{const q=pick(CLS),opts=[q[1],...CLS_EN.filter(x=>x!==q[1])];
  const labelAr=q[2].replace(/\(([^)]+)\)/g,(_,s)=>'('+LRI(s)+')');
  return [`Classify: ${q[0]}.`,opts,0,CLS_EXP[q[1]][0],`صنّف: ${labelAr}.`,opts.map(x=>CLS_AR[x]),CLS_EXP[q[1]][1]]},
 ()=>{const q=pick(TECH_Q),opts=[q[1],...TECH_LIST.filter(x=>x!==q[1]).sort(()=>Math.random()-.5)].slice(0,4);
  return [`Which technique separates ${q[0]}?`,opts,0,`${q[1][0].toUpperCase()+q[1].slice(1)} uses a physical property that differs between the parts.`,`أي طريقة تفصل ${q[2]}؟`,opts.map(x=>TECH_AR[x]),`${TECH_AR[q[1]]} ${q[1]==='chromatography'?'تعتمد':'يعتمد'} على خاصية فيزيائية تختلف بين مكونات المخلوط.`]},
 ()=>{const d=+(1+Math.random()*6).toFixed(1),f=+(d+1+Math.random()*4).toFixed(1),opts=uniq(d/f,[f/d,f-d,d/(f+d)],'',x=>fx(x,2));
  return [`A spot moves ${d} cm and the solvent ${f} cm. What is the Rf value?`,opts,0,`Rf = ${d} ÷ ${f} = ${fx(d/f,2)}.`,`تتحرّك بقعة مسافة ${LRI(d+' cm')} والمذيب ${LRI(f+' cm')}. ما قيمة ${LRI('Rf')}؟`,opts,`قيمة ${LRI('Rf = '+d+' ÷ '+f+' = '+fx(d/f,2))}.`]},
 ()=>{const a=+(5+Math.random()*20).toFixed(2),b=+(a*(.6+Math.random()*.3)).toFixed(2),opts=uniq(a-b,[a+b,b,a],' g',x=>fx(x,2));
  return [`${a} g of a compound decomposes into ${b} g of one product and one other product. What is the mass of the other product?`,opts,0,`Conservation of mass: ${a} − ${b} = ${fx(a-b,2)} g.`,`يتفكك ${LRI(a+' g')} من مركب إلى ${LRI(b+' g')} من ناتج واحد وناتج آخر. ما كتلة الناتج الآخر؟`,opts,`حفظ الكتلة: ${LRI(a+' − '+b+' = '+fx(a-b,2)+' g')}.`]},
 ()=>pick(CONCEPT_Q)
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
  else if(/^[0-9.\-−:×+/() a-zA-Z%⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/.test(opts[k]))b.innerHTML=BDI(escH(opts[k]));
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
 curQ={raw,order:shuffle([0,1,2,3]),picked:null};
 renderQ();
};
$('#qNext').onclick=nextQ;

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='sep')drawSC();if(tab==='chrom')drawCC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='sep'&&(SP.anim&&t-SP.anim<2000||['filt','evap','dist'].includes(SP.show))&&t-(loop.p||0)>40){loop.p=t;drawSC()}
 if(tab==='chrom'&&CH.run){CH.t=Math.min(1,CH.t+dt/6);if(CH.t>=1){CH.run=false;chUI()}else drawCC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'mixtures',wrap:$('#sc').parentElement,stage:$('#sc'),bar:$('#sBar'),max:2,parts:lpData})}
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
readColors();spNew();chUI();setExK('rf');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
