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
function arNoun(n,one,two,few,many,hund){
 const a=Math.abs(n),r=a%100;
 if(a===0)return `0 ${hund||many}`;
 if(a===1)return one;
 if(a===2)return two;
 if(r>=3&&r<=10)return `${n} ${few}`;
 if(r>=11&&r<=99)return `${n} ${many}`;
 return `${n} ${hund||many}`;
}
const arProton=(n,c='nom')=>arNoun(n,c==='acc'?'بروتونًا واحدًا':'بروتون واحد',c==='nom'?'بروتونان':'بروتونين','بروتونات','بروتونًا','بروتون');
const arNeutron=(n,c='nom')=>arNoun(n,c==='acc'?'نيوترونًا واحدًا':'نيوترون واحد',c==='nom'?'نيوترونان':'نيوترونين','نيوترونات','نيوترونًا','نيوترون');
const arElectron=(n,c='nom')=>arNoun(n,c==='acc'?'إلكترونًا واحدًا':'إلكترون واحد',c==='nom'?'إلكترونان':'إلكترونين','إلكترونات','إلكترونًا','إلكترون');
const AR_FONT='Tahoma,"Noto Sans Arabic",sans-serif';
const txtD=(x,s,a,b,col,size=12,align='left',base='alphabetic',wt=500,fam='"IBM Plex Mono",monospace',dir='ltr',maxW)=>{
 x.save();x.direction=dir;x.fillStyle=col;x.font=`${wt} ${size}px ${fam}`;x.textAlign=align;x.textBaseline=base;
 if(maxW)x.fillText(s,a,b,maxW);else x.fillText(s,a,b);x.restore();
};
const SCREEN_AR={intro:'مقدمة',ruth:'رقاقة الذهب',build:'ابنِ ذرة',avg:'الكتلة الذرية',ex:'تمرين',chal:'التحدي'};
const SCREEN_EN={intro:'Intro',ruth:'Gold foil',build:'Build an atom',avg:'Atomic mass',ex:'Exercise',chal:'Challenge'};
const EL_AR={1:'الهيدروجين',2:'الهيليوم',3:'الليثيوم',4:'البيريليوم',5:'البورون',6:'الكربون',7:'النيتروجين',8:'الأكسجين',9:'الفلور',10:'النيون',11:'الصوديوم',12:'المغنيسيوم',13:'الألمنيوم',14:'السيليكون',15:'الفوسفور',16:'الكبريت',17:'الكلور',18:'الأرجون',19:'البوتاسيوم',20:'الكالسيوم',26:'الحديد',29:'النحاس',30:'الخارصين',35:'البروم',47:'الفضة',53:'اليود',79:'الذهب',80:'الزئبق',82:'الرصاص',92:'اليورانيوم'};
const EL_AR_N={1:'هيدروجين',2:'هيليوم',3:'ليثيوم',4:'بيريليوم',5:'بورون',6:'كربون',7:'نيتروجين',8:'أكسجين',9:'فلور',10:'نيون',11:'صوديوم',12:'مغنيسيوم',13:'ألمنيوم',14:'سيليكون',15:'فوسفور',16:'كبريت',17:'كلور',18:'أرجون',19:'بوتاسيوم',20:'كالسيوم'};
const ISO_AR=['الكلور','النحاس','الليثيوم','البروم','البورون','المغنيسيوم','النيون'];
const LP_TXT=[
 ['src','Alpha source','مصدر جسيمات ألفا','A radioactive source shoots fast alpha particles (helium nuclei, 2+).','مصدر مشع يطلق جسيمات ألفا سريعة (أنوية هيليوم بشحنة +2).','The box on the left.','الصندوق على اليسار.','Where do the alpha particles come from?','من أين تأتي جسيمات ألفا؟'],
 ['foil','Gold foil (zoomed in)','رقاقة الذهب (مكبّرة)','A very thin sheet of gold. Each dot is a gold nucleus; the atom around it is mostly empty space.','صفيحة رقيقة جدًا من الذهب. كل نقطة تمثل نواة ذهب، ومعظم الذرة حولها فراغ.','The shaded area with dots.','المنطقة المظللة التي تحتوي على النقاط.','Where are the gold nuclei?','أين توجد أنوية الذهب؟']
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
 const c=boxIn($('#rc'));
 return LP_TXT.map((p,i)=>({
  id:p[0],name:ar()?p[2]:p[1],what:ar()?p[4]:p[3],hint:ar()?p[6]:p[5],q:ar()?p[8]:p[7],
  x:i===0?24:c.width*.55,y:i===0?c.height/2:c.height*.5,
  boxes:i===0?[[2,c.height/2-28,48,c.height/2+28]]:[[120,0,c.width-20,c.height]]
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
     if(s.includes(x[1].toLowerCase())&&/^Not quite/.test(s)){fb.textContent=A?`ليس تمامًا — ${x[0]==='foil'?'هذه':'هذا'} ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
     if(s.includes(x[2])&&/^(Not quite|ليس تمامًا)/.test(s)){fb.textContent=A?`ليس تمامًا — ${x[0]==='foil'?'هذه':'هذا'} ${x[2]}. حاول مرة أخرى.`:`Not quite — that is the ${x[1][0].toLowerCase()+x[1].slice(1)}. Try again.`;break}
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
 document.title=tr('Inside the Atom','داخل الذرة');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('Inside the Atom','داخل الذرة');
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
  const tAr=[['أطلق!','تُطلق جسيمات ألفا نحو رقاقة ذهب رقيقة جدًا. شاهد أين تتجه.'],['نموذجان','قارن بين نموذج فطيرة البرقوق والنموذج النووي.']];
  const tEn=[['Fire!','Alpha particles are fired at very thin gold foil. Watch where they go.'],['Two models','Compare the plum-pudding model with the nuclear model.']];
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
  hm.setAttribute('aria-label',tr('Inside the Atom: choose a screen','داخل الذرة: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G9','الكيمياء · الصف 9');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('Inside the Atom','داخل الذرة');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&names[c.dataset.ph])b.textContent=names[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Gold foil */
 const rc=$('#rc');if(rc)rc.setAttribute('aria-label',tr('Alpha particles fired at gold atoms. In the nuclear model most pass straight through and a few bounce back.','جسيمات ألفا تُطلق نحو ذرات الذهب. في النموذج النووي يمر معظمها مباشرة ويرتد القليل منها.'));
 const rClr=$('#rClr');if(rClr)rClr.textContent=tr('Clear counts','امسح العدّ');
 const rMod=$('#rMod');if(rMod)rMod.setAttribute('aria-label',tr('Model','النموذج'));
 const rmN=$('[data-rm="n"]');if(rmN)rmN.textContent=tr('Nuclear model','النموذج النووي');
 const rmT=$('[data-rm="t"]');if(rmT)rmT.textContent=tr('Plum pudding','فطيرة البرقوق');
 const rMsgH=$('#rMsg')?.previousElementSibling;if(rMsgH)rMsgH.textContent=tr('Rutherford’s experiment','تجربة رذرفورد');
 const rCntH=$('#rN')?.closest('.group')?.querySelector('h2');if(rCntH)rCntH.textContent=tr('Detector counts','قراءات الكاشف');
 if($('#rN')?.previousElementSibling)$('#rN').previousElementSibling.textContent=tr('Fired','الجسيمات المُطلقة');
 if($('#rA')?.previousElementSibling)$('#rA').previousElementSibling.innerHTML=A?`مباشرة (أقل من ${BDI('10°')})`:'Straight through (&lt; 10°)';
 if($('#rB')?.previousElementSibling)$('#rB').previousElementSibling.innerHTML=A?`منحرفة (${BDI('10°–90°')})`:'Deflected (10°–90°)';
 if($('#rC')?.previousElementSibling)$('#rC').previousElementSibling.innerHTML=A?`مرتدة (أكبر من ${BDI('90°')})`:'Bounced back (&gt; 90°)';
 /* Screen 2: Build an atom */
 const bc=$('#bc');if(bc)bc.setAttribute('aria-label',tr('An atom with its nucleus of protons and neutrons and electrons in shells','ذرة بنواتها المكونة من بروتونات ونيوترونات وإلكترونات في مستويات الطاقة'));
 if($('#bP')?.previousElementSibling)$('#bP').previousElementSibling.innerHTML=A?`البروتونات (العدد الذري ${BDI('Z')})`:'Protons (atomic number Z)';
 if($('#bN')?.previousElementSibling)$('#bN').previousElementSibling.textContent=tr('Neutrons','النيوترونات');
 if($('#bE')?.previousElementSibling)$('#bE').previousElementSibling.textContent=tr('Electrons','الإلكترونات');
 if($('#bA')?.previousElementSibling)$('#bA').previousElementSibling.innerHTML=A?`العدد الكتلي ${BDI('A')}`:'Mass number A';
 if($('#bQ')?.previousElementSibling)$('#bQ').previousElementSibling.textContent=tr('Charge','الشحنة');
 if($('#bS')?.previousElementSibling)$('#bS').previousElementSibling.textContent=tr('Stable nucleus?','نواة مستقرة؟');
 /* Screen 3: Atomic mass */
 const ac=$('#ac');if(ac)ac.setAttribute('aria-label',tr('Mass spectrum: abundance of each isotope against mass','طيف الكتلة: نسبة وفرة كل نظير مقابل الكتلة'));
 const aElG=$('#aEl')?.closest('.group');if(aElG){const h=aElG.querySelector('h2');if(h)h.textContent=tr('Element','العنصر')}
 const aElL=$('label[for="aEl"]');if(aElL)aElL.textContent=tr('Choose','اختر');
 const aSlL=$('label[for="aSl"]');if(aSlL)aSlL.textContent=tr('Abundance of the lighter isotope','نسبة وفرة النظير الأخف');
 const aRealC=$('#aReal')?.parentElement;if(aRealC)setTrailText(aRealC,tr(' Use the real abundances',' استخدم نسب الوفرة الحقيقية'));
 const aCalcH=$('#aCalc')?.previousElementSibling;if(aCalcH)aCalcH.textContent=tr('Weighted average','المتوسط المرجّح');
 const aElSel=$('#aEl');if(aElSel){[...aElSel.options].forEach((o,i)=>{o.textContent=A?ISO_AR[i]:ISO[i][0]})}
 /* Screen 4: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Kind of exercise','نوع التمرين');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exPne=$('[data-exk="pne"]');if(exPne)exPne.textContent=tr('Protons, neutrons, electrons','البروتونات والنيوترونات والإلكترونات');
 const exAvg=$('[data-exk="avg"]');if(exAvg)exAvg.textContent=tr('Average atomic mass','متوسط الكتلة الذرية');
 /* Screen 5: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.textContent=tr('Inspire Chemistry Module 3. Isotope masses in amu.','كيمياء Inspire الوحدة 3. كتل النظائر بوحدة amu.');
 /* parts.js buttons */
 $('#rBar')?.querySelectorAll('.btn.small').forEach((b,i)=>{
  setTrailText(b,i===0?tr('Parts','الأجزاء'):tr('Find the part','حدّد الجزء'));
 });
 translateLpPanel();
}
/* names of the typed-number boxes (made by lab-guide.js), for screen readers */
function nbNames(){$$('.nb').forEach(n=>{const l=n.__r&&n.__r.id&&$(`label[for="${n.__r.id}"]`);if(l)n.setAttribute('aria-label',l.textContent.trim()+tr(': type a number',': اكتب رقمًا'))})}
function applyLang(){
 syncChrome();
 rUI();baUI();aUI();
 const prevBad=$$('#exF [aria-invalid]').map(el=>el.dataset.v);
 exBuild();
 $$('#exF [data-v]').forEach(el=>el.toggleAttribute('aria-invalid',prevBad.includes(el.dataset.v)));
 renderQ();
 drawAll();nbNames();
}

/* =========================================================
   RUTHERFORD GOLD FOIL
   ========================================================= */
const RU={model:'n',on:false,ps:[],trails:[],n:0,c:[0,0,0],acc:0,G:null};
$$('[data-rm]').forEach(b=>b.onclick=()=>{RU.model=b.dataset.rm;segPick(b);RU.ps=[];RU.trails=[];RU.n=0;RU.c=[0,0,0];rUI()});
$('#rGo').onclick=()=>{RU.on=!RU.on;rUI()};$('#rClr').onclick=()=>{RU.n=0;RU.c=[0,0,0];RU.trails=[];rUI()};
function rUI(){$('#rGo').textContent=RU.on?tr('Stop','إيقاف'):tr('Fire alpha particles','أطلق جسيمات ألفا');$('#rN').textContent=RU.n;$('#rA').textContent=RU.c[0];$('#rB').textContent=RU.c[1];$('#rC').textContent=RU.c[2];
 $('#rMsg').innerHTML=RU.model==='n'
  ?(ar()?`<b>النموذج النووي:</b> لكل ذرة ذهب نواة صغيرة جدًا وكثيفة وموجبة الشحنة. تمر معظم جسيمات ألفا (${BDI('2+')}) عبر الفراغ، وتنحرف فقط الجسيمات التي تقترب كثيرًا من النواة، ويرتد عدد قليل جدًا كما شاهد رذرفورد.`:'<b>Nuclear model:</b> each gold atom has a tiny, dense, positive nucleus. Most alpha particles (2+) pass through the empty space. Only those that come very close to a nucleus are pushed off course, and a very few bounce back, just as Rutherford saw.')
  :(ar()?'<b>نموذج فطيرة البرقوق (طومسون):</b> شحنة موجبة موزعة بانتظام وبكثافة ضعيفة في الذرة مع إلكترونات داخلها. لا تستطيع هذه الشحنة الضعيفة تغيير مسار جسيمات ألفا، لذا تمر جميعها تقريبًا في خط مستقيم. وهذا لا يطابق نتائج التجربة.':'<b>Plum-pudding model (Thomson):</b> positive charge spread thinly through the atom with electrons in it. The weak, spread-out charge cannot turn an alpha particle round, so they all go almost straight through. This does not match the experiment.')}
function ruGeo(w,h){const L=60,Rr=w-20,cols=4,rows=Math.max(3,Math.floor(h/110)),gx=(Rr-L-140)/cols,gy=h/rows,nuc=[];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)nuc.push([L+120+gx*(i+.5),gy*(j+.5)+(i%2?gy/2:0)-gy/4]);return {L,Rr,nuc,gx,gy,R:Math.min(gx,gy)*.45}}
function ruStep(dt){const G=RU.G||{w:900,h:400};if(!RU.geo)RU.geo=ruGeo(G.w,G.h);const g=RU.geo,v0=300,K=0.2;RU.acc+=dt;
 while(RU.acc>0.03){RU.acc-=0.03;RU.ps.push({x:0,y:10+Math.random()*(G.h-20),vx:v0,vy:0,tr:[[0,0]],hit:{}})}
 RU.ps.forEach(p=>{if(p.tr.length===1)p.tr[0]=[p.x,p.y];const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
  g.nuc.forEach(([nx,ny],k)=>{if(p.hit[k])return;const d0=(ox-nx)*p.vx+(oy-ny)*p.vy,d1=(p.x-nx)*p.vx+(p.y-ny)*p.vy;if(d0<0&&d1>=0){p.hit[k]=1;const v=Math.hypot(p.vx,p.vy),ux=p.vx/v,uy=p.vy/v,cr=ux*(p.y-ny)-uy*(p.x-nx),b=Math.abs(cr);
   let th=0;if(RU.model==='n'){if(b<g.R)th=2*Math.atan(K/Math.max(b,0.02))}else if(b<g.R)th=(Math.random()-.5)*0.02;const sg=cr>=0?1:-1,a=Math.atan2(p.vy,p.vx)+sg*th;
   if(th>0.05){const t_=d1/v;p.x-=ux*t_;p.y-=uy*t_;p.tr.push([p.x,p.y]);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.x+=p.vx*t_/v*1;p.y+=p.vy*t_/v*1}else{p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}}});
  p.tr.push([p.x,p.y]);if(p.tr.length>60)p.tr.splice(1,1)});
 RU.ps=RU.ps.filter(p=>{const out=p.x<-10||p.x>G.w+10||p.y<-10||p.y>G.h+10;if(out){RU.n++;const ang=Math.abs(Math.atan2(p.vy,p.vx))*180/Math.PI;RU.c[ang<10?0:ang<=90?1:2]++;if(ang>=10)RU.trails.push(p.tr);if(RU.trails.length>14)RU.trails.shift()}return !out})}
function drawRC(){const c=$('#rc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);if(!RU.G||RU.G.w!==w||RU.G.h!==h){RU.G={w,h};RU.geo=ruGeo(w,h)}const g=RU.geo;X.clearRect(0,0,w,h);
 X.fillStyle=alpha(C.brass,.08);X.fillRect(g.L+60,0,g.Rr-g.L-60,h);
 g.nuc.forEach(([nx,ny])=>{if(RU.model==='t'){X.fillStyle=alpha(C.rose,.18);X.beginPath();X.arc(nx,ny,g.R,0,7);X.fill();for(let i=0;i<8;i++){const a=i*0.785;X.fillStyle=C.solid;X.beginPath();X.arc(nx+Math.cos(a)*g.R*.6,ny+Math.sin(a)*g.R*.6,2.5,0,7);X.fill()}}
  else{X.strokeStyle=alpha(C.muted,.35);X.setLineDash([3,4]);X.lineWidth=1;X.beginPath();X.arc(nx,ny,g.R,0,7);X.stroke();X.setLineDash([]);X.fillStyle=C.brass;X.beginPath();X.arc(nx,ny,3.5,0,7);X.fill()}});
 X.strokeStyle=alpha(C.bad,.45);X.lineWidth=1.5;RU.trails.forEach(tr=>{X.beginPath();tr.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.stroke()});
 RU.ps.forEach(p=>{X.strokeStyle=alpha(C.accent,.35);X.lineWidth=1.2;X.beginPath();p.tr.slice(-12).forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.lineTo(p.x,p.y);X.stroke();X.fillStyle=C.accent;X.beginPath();X.arc(p.x,p.y,3,0,7);X.fill()});
 X.fillStyle=C.ink;rrect(X,4,h/2-24,40,48,6);X.fill();txtD(X,'α',24,h/2+6,C.stage,18,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,RU.model==='n'?tr('gold atoms (dots = nuclei, much smaller in reality)',w<500?'ذرات الذهب (النقاط = أنوية)':'ذرات الذهب (النقاط = أنوية، وهي أصغر بكثير في الحقيقة)'):tr('gold atoms as “plum pudding”',w<500?'نموذج «فطيرة البرقوق»':'ذرات الذهب وفق نموذج «فطيرة البرقوق»'),w<500?w/2:w/2+40,16,C.muted,w<500?11:12,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',w-16)}

/* =========================================================
   BUILD AN ATOM
   ========================================================= */
const EL=['','H hydrogen','He helium','Li lithium','Be beryllium','B boron','C carbon','N nitrogen','O oxygen','F fluorine','Ne neon','Na sodium','Mg magnesium','Al aluminum','Si silicon','P phosphorus','S sulfur','Cl chlorine','Ar argon','K potassium','Ca calcium'];
const STABLE={1:[1,2],2:[3,4],3:[6,7],4:[9],5:[10,11],6:[12,13],7:[14,15],8:[16,17,18],9:[19],10:[20,21,22],11:[23],12:[24,25,26],13:[27],14:[28,29,30],15:[31],16:[32,33,34,36],17:[35,37],18:[36,38,40],19:[39,41],20:[40,42,43,44,46,48]};
const BA={p:6,n:6,e:6};
$$('[data-ba]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.ba.split(',');BA[k]=clamp(BA[k]+(+d),k==='p'?1:0,k==='p'?20:k==='n'?30:24);baUI()});
const supc=q=>q===0?'':(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻');
function baUI(){const [sym,name]=EL[BA.p].split(' '),nameAr=EL_AR_N[BA.p]||name,A=BA.p+BA.n,q=BA.p-BA.e,st=(STABLE[BA.p]||[]).includes(A);
 $('#bName').textContent=ar()?(q?`أيون ${nameAr}-${A}`:`${nameAr}-${A}`):`${name}-${A}${q?' ion':''}`;
 $('#bNot').innerHTML=`<sup>${A}</sup><sub style="margin-left:-.6em">${BA.p}</sub>${sym}${q?`<sup>${supc(q)}</sup>`:''}`;
 $('#bP').textContent=BA.p;$('#bN').textContent=BA.n;$('#bE').textContent=BA.e;$('#bA').textContent=`${BA.p} + ${BA.n} = ${A}`;
 $('#bQ').innerHTML=q===0?(ar()?`${BDI('0')} (ذرة متعادلة)`:'0 (neutral atom)'):(q>0?'+':'−')+Math.abs(q);
 $('#bQ').setAttribute('dir',ar()&&q===0?'rtl':'ltr');
 $('#bS').textContent=st?tr('yes','نعم'):tr('no (radioactive)','لا (مشعة)');
 $('#bS').setAttribute('dir',ar()?'rtl':'ltr');
 const iso=(STABLE[BA.p]||[]).map(a=>ar()?`${nameAr}-${a}`:`${name}-${a}`).join(ar()?'، ':', ');
 $('#bMsg').innerHTML=ar()
  ?`عدد البروتونات <b>${BA.p}</b>، إذن العنصر هو ${EL_AR[BA.p]} (${BDI('Z = '+BA.p)}). ${q===0?'عدد البروتونات يساوي عدد الإلكترونات، لذا فهي ذرة متعادلة.':q>0?`فقدت ${arElectron(q,'acc')}: أيون موجب.`:`اكتسبت ${arElectron(-q,'acc')}: أيون سالب.`} النظائر المستقرة لعنصر ${EL_AR[BA.p]}: ${iso}. ${st?'':'هذا النظير يحتوي على عدد زائد أو ناقص من النيوترونات، لذا فنواته غير مستقرة.'}`
  :`The <b>${BA.p} protons</b> make it ${name} (Z = ${BA.p}). ${q===0?'Protons = electrons, so it is neutral.':q>0?`It has lost ${q} electron${q>1?'s':''}: a positive ion (cation).`:`It has gained ${-q} electron${-q>1?'s':''}: a negative ion (anion).`} Stable isotopes of ${name}: ${iso}. ${st?'':'This one has too many or too few neutrons, so its nucleus is unstable.'}`;drawBC()}
let BG=null;
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const cx=w/2,cy=h/2,t=performance.now()/1500,shells=[2,8,8,8],Rmax=Math.min(w,h)*.44;BG={cx,cy,Rmax};
 let left=BA.e;shells.forEach((cap,i)=>{const r=Rmax*(.35+i*.21);X.strokeStyle=alpha(C.muted,.4);X.lineWidth=1.2;X.beginPath();X.arc(cx,cy,r,0,7);X.stroke();const n=Math.min(cap,left);left-=n;for(let k=0;k<n;k++){const a=t*(1-i*.15)+k*Math.PI*2/n;X.fillStyle=C.solid;X.beginPath();X.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,5,0,7);X.fill()}});
 const N=BA.p+BA.n,rr=Math.max(5,Math.min(9,Rmax*.035)),list=[];for(let i=0;i<N;i++)list.push(i%2===0&&list.filter(x=>x==='p').length<BA.p||list.filter(x=>x==='n').length>=BA.n?'p':'n');
 list.forEach((k,i)=>{const a=i*2.39996,r=rr*1.05*Math.sqrt(i+.5),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;X.fillStyle=k==='p'?C.rose:C.muted;X.beginPath();X.arc(x,y,rr,0,7);X.fill();X.strokeStyle=alpha(C.ink,.4);X.lineWidth=1;X.stroke();if(rr>6)txtD(X,k==='p'?'+':'',x,y+4,'#fff',rr*1.1,'center','alphabetic',800,'"IBM Plex Mono",monospace','ltr')});
 txtD(X,tr('● proton   ● neutron   ● electron','● بروتون   ● نيوترون   ● إلكترون'),w/2,h-10,C.muted,12,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr')}

/* =========================================================
   AVERAGE ATOMIC MASS
   ========================================================= */
const ISO=[['chlorine','Cl',[[34.969,75.78],[36.966,24.22]]],['copper','Cu',[[62.930,69.2],[64.928,30.8]]],['lithium','Li',[[6.015,7.59],[7.016,92.41]]],['bromine','Br',[[78.918,50.69],[80.916,49.31]]],['boron','B',[[10.013,19.9],[11.009,80.1]]],['magnesium','Mg',[[23.985,78.99],[24.986,10.00],[25.983,11.01]]],['neon','Ne',[[19.992,90.48],[20.994,0.27],[21.991,9.25]]]];
const AV={e:0,real:true,ab:50};
$('#aEl').innerHTML=ISO.map((x,i)=>`<option value="${i}">${ar()?ISO_AR[i]:x[0]}</option>`).join('');$('#aEl').onchange=e=>{AV.e=+e.target.value;AV.ab=ISO[AV.e][2][0][1];aUI()};
$('#aSl').addEventListener('input',e=>{AV.ab=+e.target.value;AV.real=false;$('#aReal').checked=false;aUI()});$('#aReal').onchange=e=>{AV.real=e.target.checked;if(AV.real)AV.ab=ISO[AV.e][2][0][1];aUI()};
function avIso(){const d=ISO[AV.e];if(AV.real||d[2].length>2)return d[2];return [[d[2][0][0],AV.ab],[d[2][1][0],100-AV.ab]]}
function aUI(){const d=ISO[AV.e],I=avIso(),M=I.reduce((s,[m,a])=>s+m*a/100,0);$('#aSlF').hidden=d[2].length>2;$('#aSl').value=I[0][1];$('#aSlo').textContent=fx(I[0][1],1)+' %';
 $('#aCalc').innerHTML=ar()
  ?I.map(([m,a])=>BDI(`${fx(m,3)} amu × ${fx(a/100,4)} = ${fx(m*a/100,3)}`)).join('<br>')+`<br><b>الكتلة الذرية = ${BDI(fx(M,3)+' amu')}</b>${AV.real?` (في الجدول الدوري: ${BDI(fx(M,2))})`:''}<br><span style="color:var(--muted)">يكون المتوسط أقرب إلى كتلة النظير الأكثر وفرة.</span>`
  :I.map(([m,a])=>`${fx(m,3)} amu × ${fx(a/100,4)} = ${fx(m*a/100,3)}`).join('<br>')+`<br><b>atomic mass = ${fx(M,3)} amu</b>${AV.real?` (periodic table: ${fx(M,2)})`:''}<br><span style="color:var(--muted)">The average is closer to the mass of the more abundant isotope.</span>`;drawAC()}
function drawAC(){const c=$('#ac');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const d=ISO[AV.e],I=avIso(),M=I.reduce((s,[m,a])=>s+m*a/100,0),m0=Math.floor(I[0][0])-1,m1=Math.ceil(I[I.length-1][0])+1;
 const L=56,R=20,T=30,B=40,pw=w-L-R,ph=h-T-B,sx=m=>L+(m-m0)/(m1-m0)*pw,sy=a=>T+ph-a/100*ph;
 for(let a=0;a<=100;a+=20){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(a));X.lineTo(L+pw,sy(a));X.stroke();txtD(X,a+' %',L-6,sy(a)+4,C.muted,11,'right')}
 for(let m=m0;m<=m1;m++)txtD(X,String(m),sx(m),T+ph+16,C.muted,11,'center');X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();
 txtD(X,tr('abundance','نسبة الوفرة'),6,T-12,C.ink,11.5,'left','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr');
 txtD(X,tr('mass (amu)',`الكتلة (${LRI('amu')})`),L+pw,T+ph+32,C.ink,11.5,'right','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr');
 I.forEach(([m,a])=>{const x=sx(m);X.fillStyle=C.accent;X.fillRect(x-9,sy(a),18,sy(0)-sy(a));txtD(X,`${d[1]}-${Math.round(m)}`,x,sy(a)-22,C.ink,13,'center','alphabetic',700);txtD(X,fx(a,a<1?2:1)+' %',x,sy(a)-7,C.muted,12,'center')});
 /* the average label: the first place where it does not lie on a bar, a name or a percentage */
 const avT=tr(`average ${fx(M,2)} amu`,`المتوسط ${LRI(fx(M,2)+' amu')}`),avF=ar()?AR_FONT:'"IBM Plex Mono",monospace';X.font='700 12.5px '+avF;const avW=X.measureText(avT).width;
 const avOk=([x0,y])=>{const x1=x0+avW;return x0>L+2&&x1<w-2&&!I.some(([m,a])=>{const x=sx(m);return (x+24>x0&&x-24<x1&&y+5>sy(a)-35&&y-12<sy(a)-4)||(x+11>x0&&x-11<x1&&y+5>sy(a)-4)})};
 const xR=sx(M)+6,xL=sx(M)-6-avW,xB=I.map(([m])=>sx(m)+13).filter(x=>x>xR),avP=[[xR,T+12]];
 [50,70,30].forEach(a=>[xL,xR,...xB].forEach(x=>avP.push([x,sy(a)+4])));avP.push([w-4-avW,T+12],[L+4,T+12]);const [avX,avY]=avP.find(avOk)||avP[0];
 X.setLineDash([6,4]);X.strokeStyle=C.bad;X.lineWidth=2;X.beginPath();X.moveTo(sx(M),T);X.lineTo(sx(M),T+ph);X.stroke();X.setLineDash([]);
 txtD(X,avT,avX,avY,C.bad,12.5,'left','alphabetic',700,avF,ar()?'rtl':'ltr')}

/* =========================================================
   EXERCISE
   ========================================================= */
const ZS={H:1,He:2,Li:3,Be:4,B:5,C:6,N:7,O:8,F:9,Ne:10,Na:11,Mg:12,Al:13,Si:14,P:15,S:16,Cl:17,Ar:18,K:19,Ca:20,Fe:26,Cu:29,Zn:30,Br:35,Ag:47,I:53,Au:79,Hg:80,Pb:82,U:92};
const EXEG=[
 {k:'pne',v:{sym:'Ne',A:'22',q:'0'},s:'How many protons, neutrons and electrons are in neon-22?',sAr:'كم عدد البروتونات والنيوترونات والإلكترونات في نيون-22؟'},
 {k:'pne',v:{sym:'Ca',A:'46',q:'0'},s:'How many protons, neutrons and electrons are in calcium-46?',sAr:`كم عدد البروتونات والنيوترونات والإلكترونات في كالسيوم-46؟`},
 {k:'pne',v:{sym:'Hg',A:'204',q:'0'},s:'How many protons, neutrons and electrons are in mercury-204?',sAr:`كم عدد البروتونات والنيوترونات والإلكترونات في زئبق-204؟`},
 {k:'pne',v:{sym:'Na',A:'23',q:'1'},s:'How many protons, neutrons and electrons are in the sodium ion ²³Na⁺?',sAr:`كم عدد البروتونات والنيوترونات والإلكترونات في أيون الصوديوم ${BDI('²³Na⁺')}؟`},
 {k:'avg',v:{m1:'6.015',a1:'7.59',m2:'7.016',a2:'92.41',m3:'',a3:''},s:'Lithium is 7.59 % lithium-6 (6.015 amu) and 92.41 % lithium-7 (7.016 amu). Calculate the atomic mass of lithium.',sAr:`يتكوّن الليثيوم من ${BDI('7.59 %')} ليثيوم-6 (${BDI('6.015 amu')}) و${BDI('92.41 %')} ليثيوم-7 (${BDI('7.016 amu')}). احسب الكتلة الذرية لليثيوم.`},
 {k:'avg',v:{m1:'62.930',a1:'69.2',m2:'64.928',a2:'30.8',m3:'',a3:''},s:'Copper is 69.2 % copper-63 (62.930 amu) and 30.8 % copper-65 (64.928 amu). Calculate the atomic mass of copper.',sAr:`يتكوّن النحاس من ${BDI('69.2 %')} نحاس-63 (${BDI('62.930 amu')}) و${BDI('30.8 %')} نحاس-65 (${BDI('64.928 amu')}). احسب الكتلة الذرية للنحاس.`}
];
let exk='pne';const ex={v:{},story:null,eg:null};
function exBuild(){const v=ex.v;let h='';const inp=(k,l,dec=true)=>`<label><span>${l}</span><input data-v="${k}" ${dec?'inputmode="decimal"':''} autocomplete="off" dir="ltr" value="${v[k]??''}"></label>`;
 if(exk==='pne')h=`<label><span>${tr('Element','العنصر')}</span><select data-v="sym" dir="ltr">${Object.keys(ZS).map(s=>`<option${v.sym===s?' selected':''}>${s}</option>`).join('')}</select></label>`+inp('A',ar()?`العدد الكتلي ${BDI('A')}`:'Mass number A')+inp('q',ar()?`الشحنة (${BDI('0, 1, −2 …')})`:'Charge (0, 1, -2 …)');
 else h=inp('m1',ar()?`كتلة النظير 1 (${BDI('amu')})`:'Isotope 1 mass (amu)')+inp('a1',ar()?`نسبة وفرة النظير 1 (${BDI('%')})`:'Isotope 1 abundance (%)')+inp('m2',ar()?`كتلة النظير 2 (${BDI('amu')})`:'Isotope 2 mass (amu)')+inp('a2',ar()?`نسبة وفرة النظير 2 (${BDI('%')})`:'Isotope 2 abundance (%)')+inp('m3',tr('Isotope 3 mass (optional)','كتلة النظير 3 (اختياري)'))+inp('a3',ar()?`نسبة وفرة النظير 3 (${BDI('%')})`:'Isotope 3 abundance (%)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;ex.eg=null;exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[];let r=null;
 if(exk==='pne'){const Z=ZS[v.sym],A=num(v.A),q=num(v.q||0);if(!(A>=Z&&Number.isInteger(A)))bad.push('A');if(!Number.isInteger(q)||q>Z||q<-4)bad.push('q');if(!bad.length)r={Z,A,q,n:A-Z,e:Z-q}}
 else{const I=[];[1,2,3].forEach(i=>{const m=num(v['m'+i]),a=num(v['a'+i]);if(String(v['m'+i]||'').trim()===''&&i===3)return;if(!(m>0))bad.push('m'+i);if(!(a>=0&&a<=100))bad.push('a'+i);I.push([m,a])});const sum=I.reduce((s,x)=>s+x[1],0);if(!bad.length&&Math.abs(sum-100)>0.6)bad.push('a2');if(!bad.length)r={I,M:I.reduce((s,[m,a])=>s+m*a/100,0),sum}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').innerHTML=exk==='pne'?htmlLri(tr('The mass number must be a whole number at least as big as Z; the charge a small whole number.',`يجب أن يكون العدد الكتلي عددًا صحيحًا يساوي ${LRI('Z')} أو أكبر، والشحنة عددًا صحيحًا صغيرًا.`)):htmlLri(tr('Type each mass and abundance; the abundances must add up to 100 %.',`اكتب كل كتلة ونسبة وفرتها؛ يجب أن يساوي مجموع النسب ${LRI('100 %')}.`));$('#exText').innerHTML='';return null}
 $('#exMsg').textContent=tr('Ready. Press “Solve it in the lab” to work through it.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 if(ex.eg){$('#exText').innerHTML=ar()?ex.eg.sAr:ex.eg.s;return r}
 if(ex.story){$('#exText').innerHTML=ex.story;return r}
 const v=ex.v;$('#exText').innerHTML=exk==='pne'
  ?(ar()?`احسب عدد البروتونات والنيوترونات والإلكترونات في ${BDI(v.sym+'-'+v.A)}${+v.q?` بشحنة ${BDI((+v.q>0?'+':'−')+Math.abs(+v.q))}`:''}.`:`Find the protons, neutrons and electrons in ${v.sym}-${v.A}${+v.q?` with charge ${+v.q>0?'+':''}${v.q}`:''}.`)
  :tr('Find the average atomic mass.','احسب متوسط الكتلة الذرية.');return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.eg=d;ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent=tr('Fix the red box first.','صحّح المربع الأحمر أولًا.');return}tourGoAr(exSteps(r))};
const wrapAr=h=>ar()?`<div dir="rtl" style="font-family:Tahoma,'Noto Sans Arabic',sans-serif;line-height:1.65">${h}</div>`:h;
function tourGoAr(steps){if(!window.Tour)return;setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}
function exSteps(r){const v=ex.v;
 if(exk==='pne'){const S=[
  {title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(ar()?calcRtl(`عدد البروتونات = ${BDI('Z')}\nعدد النيوترونات = ${BDI('A − Z')}\nعدد الإلكترونات = ${BDI('Z')} − الشحنة`):calcLtr('protons = atomic number Z\nneutrons = mass number A − Z\nelectrons = Z − charge'))},
  {title:tr('1 · Protons','1 · البروتونات'),html:wrapAr(ar()?`<p>العدد الذري للعنصر ${BDI(v.sym)} هو <b>${r.Z}</b> (من الجدول الدوري)، إذن عدد البروتونات ${r.Z}.</p>`:`<p>${v.sym} has atomic number <b>${r.Z}</b> (periodic table), so ${r.Z} protons.</p>`)},
  {title:tr('2 · Neutrons','2 · النيوترونات'),html:wrapAr(ar()?calcRtl(`عدد النيوترونات = ${BDI(`${r.A} − ${r.Z} = ${r.n}`)}`):calcLtr(`neutrons = ${r.A} − ${r.Z} = ${r.n}`))},
  {title:tr('3 · Electrons','3 · الإلكترونات'),html:wrapAr((ar()?calcRtl(`عدد الإلكترونات = ${BDI(`${r.Z} − (${r.q}) = ${r.e}`)}`):calcLtr(`electrons = ${r.Z} − (${r.q}) = ${r.e}`))+(r.q?(ar()?`<p>${r.q>0?'الأيون الموجب قد فقد إلكترونات.':'الأيون السالب قد اكتسب إلكترونات.'}</p>`:`<p>A ${r.q>0?'positive':'negative'} ion has ${r.q>0?'lost':'gained'} electrons.</p>`):`<p>${tr('A neutral atom has as many electrons as protons.','للذرة المتعادلة عدد إلكترونات يساوي عدد البروتونات.')}</p>`))}
 ];
  if(r.Z<=20&&r.n<=30)S.push({el:'#bc',title:tr('Build it in the lab','ابنِها في المختبر'),html:wrapAr(`<p>${tr('The lab builds the same atom.','يبني المختبر الذرة نفسها.')}</p>`),onShow:()=>{go('build');BA.p=r.Z;BA.n=r.n;BA.e=r.e;baUI()}});
  S.push({title:tr('Your answer','إجابتك'),html:wrapAr(ar()?calcRtl(`${arProton(r.Z,'nom')}، ${arNeutron(r.n,'nom')}، ${arElectron(r.e,'nom')}`):calcLtr(`${r.Z} protons, ${r.n} neutrons, ${r.e} electrons`))});return S}
 const ei=ISO.findIndex(d=>d[2].length===r.I.length&&d[2].every(([m],i)=>Math.abs(m-r.I[i][0])<0.01));
 const S=[{title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(ar()?'<p>الكتلة الذرية هي <b>متوسط مرجّح</b>: اضرب كتلة كل نظير في نسبة وفرته (عددًا عشريًا) ثم اجمع النواتج.</p>':'<p>Atomic mass is a <b>weighted average</b>: multiply each isotope’s mass by its abundance (as a decimal) and add.</p>')}];
 S.push({title:tr('Multiply','الضرب'),html:wrapAr(calcLtr(r.I.map(([m,a],i)=>`${ex.v['m'+(i+1)]} amu × ${fx(a/100,4)} = ${fx(m*a/100,3)} amu`).join('\n')))});
 S.push({title:tr('Add','الجمع'),html:wrapAr(ar()?calcRtl(`الكتلة الذرية = ${BDI(r.I.map(([m,a])=>fx(m*a/100,3)).join(' + '))}\nالكتلة الذرية = ${BDI(fx(r.M,3)+' amu')}`):calcLtr(`atomic mass = ${r.I.map(([m,a])=>fx(m*a/100,3)).join(' + ')}\natomic mass = ${fx(r.M,3)} amu`))});
 if(ei>=0)S.push({el:'#ac',title:tr('The mass spectrum','طيف الكتلة'),html:wrapAr(`<p>${tr('The lab shows the same isotopes as a mass spectrum. The red line is the average.','يعرض المختبر النظائر نفسها في طيف الكتلة، ويمثّل الخط الأحمر المتوسط.')}</p>`),onShow:()=>{go('avg');AV.e=ei;$('#aEl').value=ei;AV.real=true;$('#aReal').checked=true;aUI()}});
 S.push({title:tr('Your answer','إجابتك'),html:wrapAr(calcLtr(`${fx(r.M,3)} amu`))});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const CONCEPT_Q=[
 ['In the gold-foil experiment, most alpha particles…',['passed straight through','bounced straight back','stuck to the foil','turned into electrons'],0,'Most of the atom is empty space.',
  'في تجربة رقاقة الذهب، معظم جسيمات ألفا…',['مرّت مباشرة','ارتدّت إلى الخلف','التصقت بالرقاقة','تحوّلت إلى إلكترونات'],'معظم الذرة فراغ.'],
 ['Who discovered the electron with the cathode-ray tube?',['J. J. Thomson','Ernest Rutherford','John Dalton','James Chadwick'],0,'Thomson measured the charge-to-mass ratio of the cathode-ray particles.',
  'من اكتشف الإلكترون باستخدام أنبوب أشعة المهبط؟',['جوزيف طومسون','إرنست رذرفورد','جون دالتون','جيمس تشادويك'],'قاس طومسون نسبة شحنة جسيمات أشعة المهبط إلى كتلتها.'],
 ['Who discovered the neutron (1932)?',['James Chadwick','Robert Millikan','J. J. Thomson','Democritus'],0,'Chadwick showed the nucleus also has neutral particles.',
  `من اكتشف النيوترون (${LRI('1932')})؟`,['جيمس تشادويك','روبرت ميليكان','جوزيف طومسون','ديمقريطس'],'بيّن تشادويك أن النواة تحتوي أيضًا على جسيمات متعادلة.'],
 ['Millikan’s oil-drop experiment measured…',['the charge of the electron','the mass of the proton','the size of the nucleus','the speed of light'],0,'With the charge-to-mass ratio, this gave the mass of the electron.',
  'قاست تجربة قطرة الزيت لميليكان…',['شحنة الإلكترون','كتلة البروتون','حجم النواة','سرعة الضوء'],'بجمعها مع نسبة الشحنة إلى الكتلة، حُسبت كتلة الإلكترون.'],
 ['Isotopes of an element have the same number of…',['protons','neutrons','nucleons','mass number'],0,'Same Z, different numbers of neutrons.',
  'لنظائر العنصر الواحد العدد نفسه من…',['البروتونات','النيوترونات','النيوكليونات','العدد الكتلي'],`نفس العدد الذري ${LRI('Z')} وعدد مختلف من النيوترونات.`],
 ['Which particle has the smallest mass?',['electron','proton','neutron','alpha particle'],0,'About 1/1840 of the proton’s mass.',
  'أي جسيم له أصغر كتلة؟',['الإلكترون','البروتون','النيوترون','جسيم ألفا'],`نحو ${LRI('1/1840')} من كتلة البروتون.`],
 ['Which part of Dalton’s atomic theory was later shown to be wrong?',['Atoms cannot be divided','Atoms of different elements differ','Atoms combine in whole-number ratios','Chemical reactions rearrange atoms'],0,'Atoms contain smaller particles: electrons, protons and neutrons.',
  'أي جزء من نظرية دالتون الذرية تبيّن لاحقًا أنه غير صحيح؟',['الذرات لا تنقسم','ذرات العناصر المختلفة تختلف','تتحد الذرات بنسب عددية صحيحة','التفاعلات الكيميائية تعيد ترتيب الذرات'],'تحتوي الذرات على جسيمات أصغر: إلكترونات وبروتونات ونيوترونات.']
];
const GEN=[
 ()=>{const s=pick(Object.keys(ZS)),Z=ZS[s],A=Z+Math.round(Z*(1+Math.random()*.4))+(Z<3?1:0),opts=uniq(A-Z,[A,Z,A+Z],'',x=>String(Math.round(x)));
  return [`How many neutrons are in ${s}-${A}?`,opts,0,`neutrons = A − Z = ${A} − ${Z} = ${A-Z}.`,
   `كم عدد النيوترونات في ${LRI(s+'-'+A)}؟`,opts,`عدد النيوترونات = ${LRI('A − Z = '+A+' − '+Z+' = '+(A-Z))}.`]},
 ()=>{const q=pick([['Mg',2],['Al',3],['O',-2],['Cl',-1],['Na',1],['S',-2],['Ca',2]]),Z=ZS[q[0]],opts=uniq(Z-q[1],[Z,Z+q[1],Z*2],'',x=>String(Math.round(x)));
  return [`How many electrons are in the ion ${q[0]}${supc(q[1])}?`,opts,0,`${q[0]} has ${Z} protons; electrons = ${Z} − (${q[1]}) = ${Z-q[1]}.`,
   `كم عدد الإلكترونات في الأيون ${LRI(q[0]+supc(q[1]))}؟`,opts,`يحتوي ${LRI(q[0])} على ${arProton(Z,'gen')}؛ عدد الإلكترونات = ${LRI(Z+' − ('+q[1]+') = '+(Z-q[1]))}.`]},
 ()=>{const idx=rint(0,4),d=ISO[idx],M=d[2].reduce((s,[m,a])=>s+m*a/100,0),opts=uniq(M,[(d[2][0][0]+d[2][1][0])/2,d[2][0][0],d[2][1][0]],' amu',x=>fx(x,2));
  return [`What is the average atomic mass of ${d[0]}? (${d[2].map(([m,a])=>`${m} amu, ${a} %`).join('; ')})`,opts,0,`Weighted average: ${d[2].map(([m,a])=>`${m} × ${+(a/100).toFixed(4)}`).join(' + ')} = ${fx(M,2)} amu.`,
   `ما متوسط الكتلة الذرية لعنصر ${ISO_AR[idx]}؟ (${d[2].map(([m,a])=>LRI(`${m} amu, ${a} %`)).join('؛ ')})`,opts,`المتوسط المرجّح: ${LRI(d[2].map(([m,a])=>`${m} × ${+(a/100).toFixed(4)}`).join(' + ')+' = '+fx(M,2)+' amu')}.`]},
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
function drawAll(){if(!C.ink)readColors();if(tab==='ruth')drawRC();if(tab==='build')drawBC();if(tab==='avg')drawAC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='ruth'){if(RU.on)ruStep(dt);else if(RU.ps.length){ruStep(dt);RU.acc=-1}drawRC();if(t-(loop.u||0)>250){loop.u=t;rUI()}}if(tab==='build'&&t-(loop.b||0)>40){loop.b=t;drawBC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'atom',wrap:$('#rc').parentElement,stage:$('#rc'),bar:$('#rBar'),max:2,parts:lpData})}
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
readColors();rUI();baUI();aUI();setExK('pne');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
