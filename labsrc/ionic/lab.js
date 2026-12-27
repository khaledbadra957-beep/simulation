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
const arElectron=(n,c='acc')=>arNoun(n,c==='acc'?'إلكترونًا واحدًا':'إلكترون واحد',c==='nom'?'إلكترونان':'إلكترونين','إلكترونات','إلكترونًا','إلكترون');
const AR_FONT='Tahoma,"Noto Sans Arabic",sans-serif';
const txtD=(x,s,a,b,col,size=12,align='left',base='alphabetic',wt=500,fam='"IBM Plex Mono",monospace',dir='ltr',maxW)=>{
 x.save();x.direction=dir;x.fillStyle=col;x.font=`${wt} ${size}px ${fam}`;x.textAlign=align;x.textBaseline=base;
 if(maxW)x.fillText(s,a,b,maxW);else x.fillText(s,a,b);x.restore();
};
const SCREEN_AR={intro:'مقدمة',ion:'بناء الصيغة',prop:'الخواص',ex:'تمرين',chal:'التحدي'};
const SCREEN_EN={intro:'Intro',ion:'Formula builder',prop:'Properties',ex:'Exercise',chal:'Challenge'};
const LP_TXT=[
 ['cat','Metal atom → cation','ذرة فلز ← أيون موجب','A metal atom loses its valence electrons and becomes a smaller positive ion.','تفقد ذرة الفلز إلكترونات التكافؤ وتصبح أيونًا موجبًا أصغر حجمًا.','The red circles.','الدوائر الحمراء.','Where are the metal atoms?','أين ذرات الفلز؟'],
 ['dots','Valence electrons (dots)','إلكترونات التكافؤ (نقاط)','Electron-dot structures show only the valence electrons. They move from the metal to the nonmetal.','تُظهر التمثيلات النقطية إلكترونات التكافؤ فقط، وهي تنتقل من الفلز إلى اللافلز.','The small dots round the atoms.','النقاط الصغيرة حول الذرات.','Where are the valence electrons?','أين إلكترونات التكافؤ؟'],
 ['tiles','Charge tiles','بلاطات الشحنة','Each tile is as long as the ion’s charge. The rows must be the same length: total charge zero.','طول كل بلاطة يساوي شحنة الأيون. يجب أن يتساوى طول الصفين ليصبح مجموع الشحنة صفرًا.','The coloured bars below the atoms.','الأشرطة الملوّنة أسفل الذرات.','What shows the charges balancing?','ما الذي يوضّح تعادل الشحنات؟']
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
 const G=IG;if(!G)return [];
 const c=$('#ic').getBoundingClientRect(),w=c.width,h=c.height;
 const coords=[[G.x0,G.rowY,[[G.x0-G.R-20,G.rowY-G.R-20,G.x0+G.R+20,G.rowY+G.R+20]]],[w/2,G.rowY-G.R-12,[[20,G.rowY-G.R-24,w-20,G.rowY+G.R+20]]],[w/2,h*.66+20,[[30,h*.66-20,w-30,h*.66+80]]]];
 return LP_TXT.map((p,i)=>({
  id:p[0],name:ar()?p[2]:p[1],what:ar()?p[4]:p[3],hint:ar()?p[6]:p[5],q:ar()?p[8]:p[7],
  x:coords[i][0],y:coords[i][1],boxes:coords[i][2]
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
 document.title=tr('Ionic Compounds','المركبات الأيونية');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('Ionic Compounds','المركبات الأيونية');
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
  const tAr=[['اختر الأيونين','اختر فلزًا ولافلزًا.'],['انقل الإلكترونات','تفقد ذرات الفلز الإلكترونات لصالح ذرات اللافلز حتى يصل كل أيون إلى التركيب الإلكتروني للغاز النبيل.']];
  const tEn=[['Choose the ions','Pick a metal and a nonmetal.'],['Move the electrons','The metal atoms give electrons to the nonmetal atoms until every ion has a noble-gas configuration.']];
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
  hm.setAttribute('aria-label',tr('Ionic Compounds: choose a screen','المركبات الأيونية: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G10','الكيمياء · الصف 10');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('Ionic Compounds','المركبات الأيونية');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&names[c.dataset.ph])b.textContent=names[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Formula builder */
 const ic=$('#ic');if(ic)ic.setAttribute('aria-label',tr('Metal atoms give electrons to nonmetal atoms; below, charge tiles show the charges balancing','ذرات الفلز تعطي إلكترونات لذرات اللافلز، وتُظهر بلاطات الشحنة في الأسفل تعادل الشحنات'));
 const iGo=$('#iGo');if(iGo)iGo.textContent=tr('Move the electrons','انقل الإلكترونات');
 const iBack=$('#iBack');if(iBack)iBack.textContent=tr('Back to atoms','العودة إلى الذرات');
 const iCatG=$('#iCat')?.closest('.group');if(iCatG){const h=iCatG.querySelector('h2');if(h)h.textContent=tr('Choose two ions','اختر أيونين')}
 const iCatL=$('label[for="iCat"]');if(iCatL)iCatL.textContent=tr('Metal (cation)','فلز (أيون موجب)');
 const iAnL=$('label[for="iAn"]');if(iAnL)iAnL.textContent=tr('Nonmetal or polyatomic ion (anion)','لافلز أو أيون متعدد الذرات (أيون سالب)');
 const iCatSel=$('#iCat');if(iCatSel){[...iCatSel.options].forEach((o,i)=>{const c=CATS[i];o.textContent=A?`${LRI(c[0]+supc(c[2]))}، ${catDisplayAr(c)}`:`${c[0]}${supc(c[2])}, ${c[4]||c[1]}${c[4]?'':' ion'}`})}
 const iAnSel=$('#iAn');if(iAnSel){[...iAnSel.options].forEach((o,i)=>{const a=ANS[i];o.textContent=A?`${LRI(a[0]+supc(a[2]))}، ${ANS_AR[i]}`:`${a[0]}${supc(a[2])}, ${a[1]}`})}
 const iCompH=$('#iF')?.closest('.group')?.querySelector('h2');if(iCompH)iCompH.textContent=tr('The compound','المركب');
 if($('#iE')?.previousElementSibling)$('#iE').previousElementSibling.textContent=tr('Electrons moved','الإلكترونات المنتقلة');
 if($('#iQ')?.previousElementSibling)$('#iQ').previousElementSibling.textContent=tr('Total charge','الشحنة الكلية');
 /* Screen 2: Properties */
 const pc=$('#pc');if(pc)pc.setAttribute('aria-label',tr('Properties of ionic compounds and metals','خواص المركبات الأيونية والفلزات'));
 const pSeg=$('#pSeg');if(pSeg)pSeg.setAttribute('aria-label',tr('Property','الخاصية'));
 const pmMap={lat:['Lattice energy','طاقة الشبكة البلورية'],hit:['Hit it','اطرقها'],cond:['Conductivity','التوصيل الكهربائي']};
 Object.entries(pmMap).forEach(([k,[en,a]])=>{const b=$(`[data-pm="${k}"]`);if(b)b.textContent=A?a:en});
 const pAct=$('#pAct');if(pAct)pAct.textContent=tr('Hit both','اطرق كليهما');
 const pCondH=$('#pCondG h2');if(pCondH)pCondH.innerHTML=A?`حالة ${BDI('NaCl')}`:'State of the NaCl';
 const pState=$('#pState');if(pState)pState.setAttribute('aria-label',tr('State','الحالة'));
 const stMap={s:['Solid','صلب'],m:['Molten','منصهر'],aq:['Dissolved','مذاب']};
 Object.entries(stMap).forEach(([k,[en,a]])=>{const b=$(`[data-st="${k}"]`);if(b)b.textContent=A?a:en});
 /* Screen 3: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Kind of exercise','نوع التمرين');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exF=$('[data-exk="formula"]');if(exF)exF.textContent=tr('Write the formula','اكتب الصيغة الكيميائية');
 const exN=$('[data-exk="name"]');if(exN)exN.textContent=tr('Name the compound','سمِّ المركب');
 /* Screen 4: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.innerHTML=A?`طاقات الشبكة البلورية من كيمياء Inspire الوحدة 6 الجدول 6 (${BDI('kJ/mol')}).`:'Lattice energies from Inspire Chemistry Module 6 Table 6 (kJ/mol).';
 /* parts.js buttons */
 $('#iBar')?.querySelectorAll('.btn.small').forEach((b,i)=>{
  setTrailText(b,i===0?tr('Parts','الأجزاء'):tr('Find the part','حدّد الجزء'));
 });
 translateLpPanel();
}
function applyLang(){
 syncChrome();
 iUI();pUI();
 exBuild();
 renderQ();
 drawAll();
}

/* =========================================================
   IONS
   ========================================================= */
/* [symbol, name, charge, valence dots (atom) or null, Stock?, poly?] */
const CATS=[['Li','lithium',1,1],['Na','sodium',1,1],['K','potassium',1,1],['Mg','magnesium',2,2],['Ca','calcium',2,2],['Ba','barium',2,2],['Al','aluminum',3,3],['Zn','zinc',2,null],['Ag','silver',1,null],['Fe','iron',2,null,'iron(II)'],['Fe','iron',3,null,'iron(III)'],['Cu','copper',1,null,'copper(I)'],['Cu','copper',2,null,'copper(II)'],['Pb','lead',2,null,'lead(II)'],['NH₄','ammonium',1,null,null,true]];
const CATS_AR=['الليثيوم','الصوديوم','البوتاسيوم','المغنيسيوم','الكالسيوم','الباريوم','الألمنيوم','الخارصين','الفضة','الحديد','الحديد','النحاس','النحاس','الرصاص','الأمونيوم'];
const CATS_ROM=[null,null,null,null,null,null,null,null,null,'(II)','(III)','(I)','(II)','(II)',null];
const ANS=[['F','fluoride',-1,7],['Cl','chloride',-1,7],['Br','bromide',-1,7],['I','iodide',-1,7],['O','oxide',-2,6],['S','sulfide',-2,6],['N','nitride',-3,5],['P','phosphide',-3,5],
 ['OH','hydroxide',-1,null,true],['NO₃','nitrate',-1,null,true],['NO₂','nitrite',-1,null,true],['HCO₃','hydrogen carbonate',-1,null,true],['ClO₃','chlorate',-1,null,true],['MnO₄','permanganate',-1,null,true],['SO₄','sulfate',-2,null,true],['SO₃','sulfite',-2,null,true],['CO₃','carbonate',-2,null,true],['PO₄','phosphate',-3,null,true]];
const ANS_AR=['فلوريد','كلوريد','بروميد','يوديد','أكسيد','كبريتيد','نيتريد','فوسفيد','هيدروكسيد','نترات','نتريت','كربونات هيدروجينية','كلورات','برمنجنات','كبريتات','كبريتيت','كربونات','فوسفات'];
const ANS_AR_DEF=['الفلوريد','الكلوريد','البروميد','اليوديد','الأكسيد','الكبريتيد','النيتريد','الفوسفيد','الهيدروكسيد','النترات','النتريت','الكربونات الهيدروجينية','الكلورات','البرمنجنات','الكبريتات','الكبريتيت','الكربونات','الفوسفات'];
function catDisplayAr(c,idx){
 const i=idx!=null?idx:CATS.indexOf(c);
 const r=CATS_ROM[i];
 return r?`${CATS_AR[i]}${LRI(r)}`:(c[5]?`أيون ${CATS_AR[i]}`:`أيون ${CATS_AR[i]}`);
}
function compoundNameAr(ci,ai,html=false){
 const r=CATS_ROM[ci];
 const rom=r?(html?BDI(r):LRI(r)):'';
 if(ai===11)return `كربونات ${CATS_AR[ci]}${rom} الهيدروجينية`;
 return `${ANS_AR[ai]} ${CATS_AR[ci]}${rom}`;
}
const SUBN=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join('');
const chg=q=>(Math.abs(q)>1?Math.abs(q):'')+(q>0?'⁺':'⁻');
const supc=q=>(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻');
const gcd=(a,b)=>b?gcd(b,a%b):a;
function compound(ci,ai){const c=CATS[ci],a=ANS[ai],qc=c[2],qa=-a[2],l=qc*qa/gcd(qc,qa),nc=l/qc,na=l/qa;
 const part=(s,n,poly)=>n===1?s:(poly?`(${s})${SUBN(n)}`:s+SUBN(n));
 return {ci,ai,c,a,nc,na,formula:part(c[0],nc,c[5])+part(a[0],na,a[4]),name:(c[4]||c[1])+' '+a[1],nameAr:compoundNameAr(ci,ai,false),nameArHtml:compoundNameAr(ci,ai,true),e:nc*qc}}
const IB={cat:2,an:4,t:0,anim:null,done:false};
$('#iCat').innerHTML=CATS.map((c,i)=>`<option value="${i}">${c[0]}${supc(c[2])}, ${c[4]||c[1]}${c[4]?'':' ion'}</option>`).join('');
$('#iAn').innerHTML=ANS.map((a,i)=>`<option value="${i}">${a[0]}${supc(a[2])}, ${a[1]}</option>`).join('');
$('#iCat').onchange=e=>{IB.cat=+e.target.value;IB.t=0;IB.anim=null;iUI()};$('#iAn').onchange=e=>{IB.an=+e.target.value;IB.t=0;IB.anim=null;iUI()};
$('#iGo').onclick=()=>{IB.t=0;IB.anim=performance.now();IB.done=true};$('#iBack').onclick=()=>{IB.t=0;IB.anim=null;iUI()};
function iUI(){$('#iCat').value=IB.cat;$('#iAn').value=IB.an;const k=compound(IB.cat,IB.an),c=k.c,a=k.a,A=ar();
 $('#iF').textContent=IB.t>=1?k.formula:'?';
 $('#iN').innerHTML=IB.t>=1?(A?k.nameArHtml:escH(k.name)):tr('Move the electrons first.','انقل الإلكترونات أولًا.');
 $('#iE').textContent=IB.t>=1?`${k.e} e⁻`:'–';
 $('#iQ').textContent=IB.t>=1?`${k.nc} × (+${c[2]}) + ${k.na} × (${mns(a[2])}) = 0`:'–';
 const why=A
  ?(c[3]?`يمتلك ${CATS_AR[IB.cat]} ${arElectron(c[3],'acc')} في مستوى التكافؤ: يفقد ${arElectron(c[3],'acc')} ليصل إلى التركيب الإلكتروني للغاز النبيل.`
    :c[5]?`الأمونيوم ${BDI('NH₄⁺')} أيون متعدد الذرات موجب الشحنة: يحمل شحنة مقدارها ${BDI('1+')}.`
    :`${CATS_AR[IB.cat]}${CATS_ROM[IB.cat]?BDI(CATS_ROM[IB.cat]):''}: يكوّن هذا الفلز الانتقالي الأيون ${BDI(c[0]+supc(c[2]))}${c[4]?`؛ ويدل الرقم الروماني في الاسم على الشحنة`:''}.`)
  :(c[3]?`${c[1][0].toUpperCase()+c[1].slice(1)} has ${c[3]} valence electron${c[3]>1?'s':''}: it loses ${c[3]} to reach a noble-gas configuration.`:c[5]?'Ammonium, NH₄⁺, is a polyatomic cation: it already carries a charge of 1+.':`${c[4]||c[1]}: this transition metal forms the ${c[0]}${supc(c[2])} ion${c[4]?'; the Roman numeral in the name gives the charge':''}.`);
 const why2=A
  ?(a[3]?`يمتلك العنصر ${BDI(a[0])} ${arElectron(a[3],'acc')} في مستوى التكافؤ: يكتسب ${arElectron(-a[2],'acc')} لإكمال ثمانيته.`
    :`${BDI(a[0]+supc(a[2]))} (${ANS_AR_DEF[IB.an]}) أيون متعدد الذرات: تحمل المجموعة كلها شحنة مقدارها ${BDI((-a[2])+'−')}${k.na>1?'، لذلك نضعها بين قوسين':''}.`)
  :(a[3]?`${a[0]} has ${a[3]} valence electrons: it gains ${-a[2]} to complete its octet.`:`${a[0]}${supc(a[2])} (${a[1]}) is a polyatomic ion: the whole group of atoms carries the ${-a[2]}− charge${k.na>1?', so it needs brackets':''}.`);
 $('#iMsg').innerHTML=IB.t>=1
  ?(A?`${why} ${why2} النسبة <b>${BDI(`${k.nc} ${c[0]} : ${k.na} ${a[0]}`)}</b> تجعل الشحنة الكلية صفرًا.`:`${why} ${why2} <b>${k.nc} ${c[0]} : ${k.na} ${a[0]}</b> makes the total charge zero.`)
  :`${why} ${why2}`;drawIC()}
let IG=null;
function drawIC(){const c=$('#ic');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const k=compound(IB.cat,IB.an),ca=k.c,an=k.a,t=IB.t,e=t*t*(3-2*t),A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 const n=k.nc+k.na,R=clamp(Math.min(w/(n*3.6),h*.13),18,46),rowY=h*.32,gap=R*3.4,tot=(n-1)*gap,x0=w/2-tot/2,pos=[];
 for(let i=0;i<k.nc;i++)pos.push({x:x0+i*gap,k:'c',i});for(let j=0;j<k.na;j++)pos.push({x:x0+(k.nc+j)*gap,k:'a',j});
 IG={rowY,R,x0,gap};
 const dotsAt=(cx,cy,r,count,start=0)=>{const out=[];for(let d=0;d<count;d++){const side=(d+start)%4,pair=Math.floor((d+start)/4),ang=[-Math.PI/2,0,Math.PI/2,Math.PI][side],off=(pair?6:-6)*(count+start>4||d+start>=4?1:0);out.push([cx+Math.cos(ang)*(r+9)+Math.cos(ang+Math.PI/2)*off,cy+Math.sin(ang)*(r+9)+Math.sin(ang+Math.PI/2)*off])}return out};
 const cDots=ca[2],aGet=-an[2];
 const moves=[];let ai=0,need=aGet;pos.filter(p=>p.k==='c').forEach(p=>{const ds=dotsAt(p.x,rowY,R,cDots);ds.forEach(d=>{const tgt=pos.filter(q=>q.k==='a')[ai];const ad=an[3]?dotsAt(tgt.x,rowY,R,8).slice(an[3])[aGet-need]:[tgt.x+R*.6-(aGet-need)*12+(aGet-1)*6,rowY-R-10];moves.push([d,ad]);need--;if(need===0){ai++;need=aGet}})});
 pos.forEach(p=>{const isC=p.k==='c',s=isC?ca:an,poly=isC?ca[5]:an[4],r=isC?R*(1-.25*e):R*(1+.12*e);
  X.fillStyle=alpha(isC?C.rose:C.solid,.16+.1*e);X.strokeStyle=isC?C.rose:C.solid;X.lineWidth=2.5;if(poly){rrect(X,p.x-r*1.15,rowY-r*.8,r*2.3,r*1.6,10);X.fill();X.stroke()}else{X.beginPath();X.arc(p.x,rowY,r,0,7);X.fill();X.stroke()}
  txtD(X,s[0],p.x,rowY+7,C.ink,Math.max(14,R*.55),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
  if(e>.6){X.globalAlpha=(e-.6)/.4;txtD(X,chg(s[2]),p.x+r*(poly?1.25:1.05),rowY-r*.75,isC?C.rose:C.solid,Math.max(13,R*.42),'left','alphabetic',800,'"IBM Plex Mono",monospace','ltr');if(!poly){X.strokeStyle=C.muted;X.lineWidth=1.5;X.beginPath();X.moveTo(p.x-r-14,rowY-r-8);X.lineTo(p.x-r-18,rowY-r-8);X.lineTo(p.x-r-18,rowY+r+8);X.lineTo(p.x-r-14,rowY+r+8);X.moveTo(p.x+r+14,rowY-r-8);X.lineTo(p.x+r+18,rowY-r-8);X.lineTo(p.x+r+18,rowY+r+8);X.lineTo(p.x+r+14,rowY+r+8);X.stroke()}X.globalAlpha=1}
  if(!isC&&an[3]){X.fillStyle=C.ink;dotsAt(p.x,rowY,R,an[3]).forEach(([x,y])=>{X.beginPath();X.arc(x+(R*.12*e)*Math.sign(x-p.x),y+(R*.12*e)*Math.sign(y-rowY),3.4,0,7);X.fill()})}});
 moves.forEach(([a,b])=>{const x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e-Math.sin(e*Math.PI)*R*.9;X.fillStyle=C.accent;X.beginPath();X.arc(x,y,4,0,7);X.fill()});
 const cap=w<560
  ?(t<1?tr('the metal gives electrons away','يفقد الفلز إلكتروناته'):(A?`${k.e>=3&&k.e<=10?'انتقلت':'انتقل'} ${arElectron(k.e,'nom')}: أيونات مستقرة`:`${k.e} e⁻ moved: noble-gas ions`))
  :(t<1?(ca[3]?tr('electron-dot structures: the metal gives its valence electrons away','التمثيل النقطي: يفقد الفلز إلكترونات التكافؤ'):tr('the metal loses electrons, the nonmetal gains them','يفقد الفلز الإلكترونات ويكتسبها اللافلز')):(A?`${k.e>=3&&k.e<=10?'انتقلت':'انتقل'} ${arElectron(k.e,'nom')}: لكل أيون الآن تركيب الغاز النبيل`:`${k.e} electron${k.e>1?'s':''} moved: every ion now has a noble-gas configuration`));
 txtD(X,cap,w/2,Math.max(13,rowY-R-40),C.muted,w<560?11.5:12.5,'center','alphabetic',600,SF,DF,w-16);
 const u=Math.min((w-80)/(k.e*1.05),70),ty=h*.66,tw=u*k.e,tx=w/2-tw/2,th=Math.min(34,h*.07);
 txtD(X,tr('Charge balance','توازن الشحنات'),A?tx+tw:tx,ty-12,C.ink,13,A?'right':'left','alphabetic',700,SF,DF);
 for(let i=0;i<k.nc;i++){const x=tx+i*ca[2]*u;X.fillStyle=alpha(C.rose,.85);rrect(X,x+1,ty,ca[2]*u-2,th,6);X.fill();txtD(X,`${ca[0]}${supc(ca[2])}`,x+ca[2]*u/2,ty+th/2+5,'#fff',Math.min(15,u*.45+6),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}
 for(let j=0;j<k.na;j++){const x=tx+j*(-an[2])*u;X.fillStyle=alpha(C.solid,.85);rrect(X,x+1,ty+th+6,-an[2]*u-2,th,6);X.fill();txtD(X,`${an[0]}${supc(an[2])}`,x+(-an[2])*u/2,ty+th*1.5+11,'#fff',Math.min(15,u*.45+6),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}
 txtD(X,`+${k.e}`,tx+tw+8,ty+th/2+5,C.rose,14,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,`−${k.e}`,tx+tw+8,ty+th*1.5+11,C.solid,14,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 if(t>=1){const fy=A?Math.min(ty+th*2+46,h-26):ty+th*2+46;txtD(X,k.formula,w/2,fy,C.ink,Math.min(A&&h<340?26:34,w/12),'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');txtD(X,A?k.nameAr:k.name,w/2,A?Math.min(fy+24,h-6):ty+th*2+70,C.muted,A&&h<340?13.5:15,'center','alphabetic',600,SF,DF,w-20)}}

/* =========================================================
   PROPERTIES
   ========================================================= */
const LAT=[['KI',632],['KBr',671],['NaI',682],['NaBr',732],['NaCl',769],['RbF',785],['KF',808],['AgCl',910],['NaF',910],['LiF',1030],['SrCl₂',2142],['MgO',3795]];
const PP={m:'lat',hit:0,anim:null,st:'s'};
$$('[data-pm]').forEach(b=>b.onclick=()=>{PP.m=b.dataset.pm;segPick(b);PP.hit=0;PP.anim=null;pUI()});$$('[data-st]').forEach(b=>b.onclick=()=>{PP.st=b.dataset.st;segPick(b);pUI()});
$('#pAct').onclick=()=>{if(PP.m==='hit'){PP.anim=performance.now();PP.hit=0}};
function pUI(){const A=ar();$('#pAct').hidden=PP.m!=='hit';$('#pCondG').hidden=PP.m!=='cond';
 $('#pH').textContent={lat:tr('Lattice energy','طاقة الشبكة البلورية'),hit:tr('Brittle or malleable?','هش أم قابل للطرق؟'),cond:tr('Does it conduct?','هل يوصل التيار الكهربائي؟')}[PP.m];
 $('#pMsg').innerHTML=PP.m==='lat'
  ?(A?`<b>طاقة الشبكة البلورية</b> هي الطاقة اللازمة لفصل ${BDI('1 mol')} من بلورة أيونية إلى أيوناتها الغازية. وتزداد كلما كانت الأيونات <b>أصغر</b> (أقرب لبعضها) وذات <b>شحنات أكبر</b>. قارن بين ${BDI('NaF, NaCl, NaBr, NaI')} (يزداد حجم الأيون السالب) و${BDI('MgO')} (أيونات ${BDI('2+')} و${BDI('2−')}).`
    :'<b>Lattice energy</b> is the energy needed to pull apart 1 mol of an ionic crystal. It is bigger when the ions are <b>smaller</b> (closer together) and have <b>bigger charges</b>. Compare NaF, NaCl, NaBr, NaI (the anion gets bigger) and MgO (2+ and 2− ions).')
  :PP.m==='hit'
   ?(A?'<b>الشبكة البلورية الأيونية:</b> يؤدي الطرق إلى إزاحة طبقة واحدة فتتقابل الشحنات المتشابهة وتتنافر، فينقسم المركب الأيوني (هش). <b>الفلز:</b> تقع الأيونات الموجبة في بحر الإلكترونات المشتركة؛ تنزلق الطبقات دون أن تنفصل، لذلك ينثني الفلز (قابل للطرق والسحب).'
     :'<b>Ionic crystal:</b> a blow shifts one layer, so like charges line up next to each other; they repel and the crystal splits. <b>Metal:</b> the cations sit in a sea of shared electrons; layers slide but stay held together, so the metal bends (malleable and ductile).')
   :{s:A?`<b>ملح ${BDI('NaCl')} الصلب لا يوصل التيار الكهربائي:</b> الأيونات مقيدة داخل الشبكة البلورية ولا تستطيع الحركة.`:'<b>Solid NaCl does not conduct:</b> the ions are locked in the lattice and cannot move.',
     m:A?`<b>منصهر ${BDI('NaCl')} يوصل التيار الكهربائي:</b> يحرّر الانصهار الأيونات فتنقل الشحنة نحو الأقطاب.`:'<b>Molten NaCl conducts:</b> melting frees the ions, so they carry charge to the electrodes.',
     aq:A?`<b>محلول ${BDI('NaCl')} يوصل التيار الكهربائي:</b> تنفصل الأيونات في الماء وتتحرك بحرية. المركبات الأيونية إلكتروليتات.`:'<b>Dissolved NaCl conducts:</b> in water the ions separate and move freely. Ionic compounds are electrolytes.'}[PP.st];drawPP()}
function drawPP(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const t=performance.now()/700,A=ar(),SF=A?AR_FONT:'"IBM Plex Sans",sans-serif',DF=A?'rtl':'ltr';
 if(PP.m==='lat'){const L=70,R=20,T=24,B=40,pw=w-L-R,ph=h-T-B,bw=pw/LAT.length,sy=v=>T+ph-v/4000*ph;for(let v=0;v<=4000;v+=1000){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(v));X.lineTo(L+pw,sy(v));X.stroke();txtD(X,String(v),L-6,sy(v)+4,C.muted,11,'right')}
  txtD(X,'kJ/mol',6,T-8,C.ink,11.5,'left','alphabetic',600,'"IBM Plex Mono",monospace','ltr');LAT.forEach(([f,v],i)=>{const x=L+bw*i+bw*.15,ww=bw*.7,two=v>1500;X.fillStyle=two?C.rose:C.accent;rrect(X,x,sy(v),ww,sy(0)-sy(v),4);X.fill();txtD(X,String(v),x+ww/2,sy(v)-6,C.ink,w<600?9:11.5,'center','alphabetic',700);txtD(X,f,x+ww/2,T+ph+16+(w<600&&i%2?13:0),C.ink,w<600?10:13,'center','alphabetic',700)});
  txtD(X,A?`أيونات ${LRI('1+')} و${LRI('1−')}`:'1+ and 1− ions',L+8,T+14,C.accent,12,'left','alphabetic',700,SF,DF);
  txtD(X,A?`أيونات ${LRI('2+')} و${LRI('2−')} (أو ${LRI('2+')} و${LRI('1−')})`:'2+ and 2− (or 2+ and 1−) ions',L+8,T+30,C.rose,12,'left','alphabetic',700,SF,DF);return}
 if(PP.m==='hit'){const k=PP.anim?clamp((performance.now()-PP.anim)/1400,0,1):PP.hit,half=w/2;
  [0,1].forEach(side=>{const ox=side*half+half*.12,cw=half*.76,n=6,s=Math.min(cw/n,(h*.58)/n),oy=Math.max(84,h*.22);
   txtD(X,side?tr('Metal (electron sea)','فلز (بحر الإلكترونات)'):tr('Ionic crystal','الشبكة البلورية الأيونية'),ox+cw/2,26,C.ink,w<560?12:15,'center','alphabetic',700,SF,DF,half-14);
   const shift=Math.min(1,k*2)*s,split=side===0?Math.max(0,k-.5)*2*s*.8:0;
   if(side)X.fillStyle=alpha(C.accent,.15),X.fillRect(ox-6,oy-6,n*s+12+shift,n*s+12);
   for(let r=0;r<n;r++)for(let q=0;q<n;q++){const top=r<n/2,x=ox+q*s+s/2+(top?shift:0),y=oy+r*s+s/2-(top?split:0);
    if(side===0){const plus=(r+q)%2===0;X.fillStyle=plus?C.rose:C.solid;X.beginPath();X.arc(x,y,s*.38,0,7);X.fill();txtD(X,plus?'+':'−',x,y+5,'#fff',s*.4,'center','alphabetic',800)}
    else{X.fillStyle=C.brass;X.beginPath();X.arc(x,y,s*.36,0,7);X.fill();txtD(X,'+',x,y+5,'#fff',s*.4,'center','alphabetic',800)}}
   if(side){for(let i=0;i<40;i++){const x=ox+((i*37+t*40)%(n*s+shift)),y=oy+((i*53+Math.sin(t+i)*20)%(n*s));X.fillStyle=C.accent;X.beginPath();X.arc(x,y,2.4,0,7);X.fill()}}
   if(k>=.5&&side===0)txtD(X,tr('like charges meet: repel and split','تتقابل الشحنات المتشابهة: تتنافر وتنكسر'),ox+cw/2,oy+n*s+28,C.bad,w<560?10.5:13,'center','alphabetic',700,SF,DF,half-10);
   if(k>=.5&&side===1)txtD(X,tr('layers slide, metal bends','تنزلق الطبقات وينثني الفلز'),ox+cw/2,oy+n*s+28,C.ok,w<560?10.5:13,'center','alphabetic',700,SF,DF,half-10);
   if(PP.anim&&k<.5){const hx=ox+cw/2-30+(1-k*2)*-60;X.fillStyle=C.muted;X.fillRect(hx-50,oy+n*s/2-34,40,16);X.fillRect(hx-34,oy+n*s/2-18,8,40)}});
  if(PP.anim&&k>=1){PP.hit=1;PP.anim=null}return}
 const bx=w*.25,bw=w*.5,by=h*.3,bh=h*.45,lv=by+bh*.18,st=PP.st,on=st!=='s';X.fillStyle=st==='aq'?alpha(C.fill,.2):st==='m'?alpha(C.hot,.15):C.surface;X.fillRect(bx,st==='s'?by+bh*.5:lv,bw,st==='s'?bh*.5:by+bh-lv);
 X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
 const e1=bx+bw*.25,e2=bx+bw*.75;X.fillStyle=C.muted;X.fillRect(e1-5,by-20,10,bh-10);X.fillRect(e2-5,by-20,10,bh-10);txtD(X,'−',e1,by-26,C.solid,16,'center','alphabetic',800);txtD(X,'+',e2,by-26,C.rose,16,'center','alphabetic',800);
 const bulbY=by-70;X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(e1,by-20);X.lineTo(e1,bulbY);X.lineTo(w/2-12,bulbY);X.moveTo(w/2+12,bulbY);X.lineTo(e2,bulbY);X.lineTo(e2,by-20);X.stroke();
 if(on){const g=X.createRadialGradient(w/2,bulbY-8,2,w/2,bulbY-8,50);g.addColorStop(0,'rgba(255,220,90,.9)');g.addColorStop(1,'rgba(255,220,90,0)');X.fillStyle=g;X.beginPath();X.arc(w/2,bulbY-8,50,0,7);X.fill()}
 X.fillStyle=on?'#FFE27A':C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.arc(w/2,bulbY-10,13,0,7);X.fill();X.stroke();
 for(let i=0;i<36;i++){const plus=i%2===0;let x,y;if(st==='s'){const r=Math.floor(i/9),q=i%9;x=bx+bw*.14+q*(bw*.72/8);y=by+bh*.58+r*(bh*.38/3.5)}else{const drift=(plus?1:-1)*((t*18)%(bw*.5));x=bx+12+(((i*47+drift)%(bw-24))+(bw-24))%(bw-24);y=lv+12+((i*29+Math.sin(t+i)*12)%(by+bh-lv-24)+(by+bh-lv-24))%(by+bh-lv-24)}
  X.fillStyle=plus?C.rose:C.solid;X.beginPath();X.arc(x,y,7,0,7);X.fill();txtD(X,plus?'Na⁺':'Cl⁻',x,y+3,'#fff',7,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}
 const stLbl={s:tr('solid NaCl',`${LRI('NaCl')} صلب`),m:tr('molten NaCl (above 801 °C)',`${LRI('NaCl')} منصهر (فوق ${LRI('801 °C')})`),aq:tr('NaCl dissolved in water',`${LRI('NaCl')} مذاب في الماء`)}[st];
 txtD(X,stLbl,w/2,by+bh+24,C.ink,14,'center','alphabetic',700,SF,DF,w-16)}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[
 {k:'formula',v:{cat:'2',an:'4'},s:'Write the formula of the ionic compound formed from potassium and oxygen.',sAr:'اكتب الصيغة الكيميائية للمركب الأيوني المتكوّن من البوتاسيوم والأكسجين.'},
 {k:'formula',v:{cat:'6',an:'5'},s:'Write the formula of the ionic compound formed from aluminum and sulfur.',sAr:'اكتب الصيغة الكيميائية للمركب الأيوني المتكوّن من الألمنيوم والكبريت.'},
 {k:'formula',v:{cat:'4',an:'17'},s:'Write the formula of the ionic compound formed from calcium ions and phosphate ions.',sAr:'اكتب الصيغة الكيميائية للمركب الأيوني المتكوّن من أيونات الكالسيوم وأيونات الفوسفات.'},
 {k:'name',v:{cat:'10',an:'1'},s:'Name the compound FeCl₃.',sAr:`سمِّ المركب ${BDI('FeCl₃')}.`},
 {k:'name',v:{cat:'14',an:'5'},s:'Name the compound (NH₄)₂S.',sAr:`سمِّ المركب ${BDI('(NH₄)₂S')}.`},
 {k:'name',v:{cat:'1',an:'8'},s:'Name the compound NaOH.',sAr:`سمِّ المركب ${BDI('NaOH')}.`}
];
let exk='formula';const ex={v:{},story:null,eg:null};
function exBuild(){const v=ex.v,A=ar();
 $('#exF').innerHTML=`<label><span>${tr('Cation','الأيون الموجب')}</span><select data-v="cat">${CATS.map((c,i)=>`<option value="${i}"${+v.cat===i?' selected':''}>${A?(LRI(c[0]+supc(c[2]))+(exk==='formula'?'، '+catDisplayAr(c,i):'')):(c[0]+supc(c[2])+(exk==='formula'?', '+(c[4]||c[1]):''))}</option>`).join('')}</select></label><label><span>${tr('Anion','الأيون السالب')}</span><select data-v="an">${ANS.map((a,i)=>`<option value="${i}"${+v.an===i?' selected':''}>${A?(LRI(a[0]+supc(a[2]))+(exk==='formula'?'، '+ANS_AR[i]:'')):(a[0]+supc(a[2])+(exk==='formula'?', '+a[1]:''))}</option>`).join('')}</select></label>`;
 $$('#exF [data-v]').forEach(i=>i.onchange=()=>{ex.v[i.dataset.v]=i.value;ex.story=null;ex.eg=null;exUpdate()});exUpdate()}
function exUpdate(){const k=compound(+ex.v.cat,+ex.v.an),A=ar();
 $('#exMsg').textContent=tr('Ready. Press “Solve it in the lab” to work through it.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 $('#exText').innerHTML=ex.eg?(A?ex.eg.sAr:ex.eg.s):(ex.story||(exk==='formula'
  ?(A?`اكتب الصيغة الكيميائية للمركب المتكوّن من ${catDisplayAr(k.c,k.ci)} وأيونات ${ANS_AR_DEF[k.ai]}.`:`Write the formula of the compound formed from ${k.c[4]||k.c[1]} ${k.c[5]?'ions':''} and ${k.a[1]} ions.`)
  :(A?`سمِّ المركب ${BDI(k.formula)}.`:`Name the compound ${k.formula}.`)));return k}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.eg=d;ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>tourGoAr(exSteps(exUpdate()));
function tourGoAr(steps){if(!window.Tour)return;setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}
function exSteps(k){const c=k.c,a=k.a,ci=+ex.v.cat,ai=+ex.v.an,S=[],A=ar();
 if(exk==='formula'){
  S.push({title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(`<p>${tr('1. Find the charge of each ion. 2. Use the smallest numbers that make the total charge zero.','1. حدّد شحنة كل أيون. 2. استخدم أصغر عددين يجعلان الشحنة الكلية صفرًا.')}</p>`)});
  S.push({el:'#iCat',title:tr('1 · The ions','1 · الأيونان'),html:wrapAr(A
   ?`<p><b>${BDI(c[0]+supc(c[2]))}</b>: ${c[3]?`المجموعة ${BDI(c[3]===3?13:c[3])}، يفقد ${arElectron(c[3],'acc')}`:c[5]?'أيون متعدد الذرات موجب الشحنة':'شحنته معطاة'}.<br><b>${BDI(a[0]+supc(a[2]))}</b>: ${a[3]?`المجموعة ${BDI(a[3]+10)}، يكتسب ${arElectron(-a[2],'acc')}`:'أيون متعدد الذرات'}.</p>`
   :`<p><b>${c[0]}${supc(c[2])}</b>: ${c[3]?`group ${c[3]===3?13:c[3]}, loses ${c[3]} electron${c[3]>1?'s':''}`:c[5]?'a polyatomic cation':'its charge is given'}.<br><b>${a[0]}${supc(a[2])}</b>: ${a[3]?`group ${a[3]+10}, gains ${-a[2]}`:'a polyatomic ion'}.</p>`),
   onShow:()=>{go('ion');IB.cat=ci;IB.an=ai;IB.t=0;IB.anim=null;iUI()}});
  S.push({el:'#iGo',title:tr('2 · Move the electrons','2 · انقل الإلكترونات'),doLabel:tr('Do it for me','نفّذها لي'),
   html:wrapAr(`<p>${tr('Press <b>Move the electrons</b>.','اضغط <b>انقل الإلكترونات</b>.')}</p>`),
   wait:()=>IB.t>=1,doIt:()=>{IB.t=0;IB.anim=performance.now()},done:()=>A?`${k.e>=3&&k.e<=10?'انتقلت':'انتقل'} ${arElectron(k.e,'nom')}.`:`${k.e} electrons moved.`});
  S.push({el:()=>$('#ic'),title:tr('3 · Balance the charges','3 · وازِن الشحنات'),
   html:wrapAr((A?calcRtl(`${BDI(`${k.nc} × (+${c[2]}) = +${k.e}`)}\n${BDI(`${k.na} × (${mns(a[2])}) = −${k.e}`)}\nالمجموع = ${BDI('0')}`):calcLtr(`${k.nc} × (+${c[2]}) = +${k.e}\n${k.na} × (${mns(a[2])}) = −${k.e}\ntotal = 0`))+(k.na>1&&a[4]||k.nc>1&&c[5]?`<p>${tr('Put brackets round a polyatomic ion when you need more than one.','ضع الأيون متعدد الذرات بين قوسين عندما تحتاج إلى أكثر من واحد.')}</p>`:''))});
  S.push({title:tr('Your answer','إجابتك'),html:wrapAr(A?calcRtl(`${BDI(k.formula)}   (${k.nameArHtml})`):calcLtr(`${k.formula}   (${k.name})`))});return S}
 /* exk === 'name' — show Arabic name first, then English name in brackets */
 S.push({title:tr('Solve it in the lab','حلّه في المختبر'),html:wrapAr(`<p>${tr('Name the cation first, then the anion.','في الإنجليزية نكتب اسم الأيون الموجب أولًا ثم السالب؛ وفي العربية نبدأ باسم الأيون السالب ثم الموجب.')}</p>`)});
 S.push({title:tr('1 · The cation','1 · الأيون الموجب'),
  html:wrapAr(c[4]
   ?((A?`<p>يمكن أن يكوّن ${CATS_AR[ci]} أكثر من أيون واحد، لذا نحسب شحنته من الأيونات السالبة ونكتبها برقم روماني (اسم ستوك).</p>`:`<p>${c[1][0].toUpperCase()+c[1].slice(1)} can form more than one ion, so work out its charge from the anions and write it as a Roman numeral (Stock name).</p>`)+(A?calcRtl(`${BDI(`${k.na} × (${mns(a[2])}) = −${k.e}  →  ${k.nc} ${c[0]} = +${k.e}  →  ${c[0]}${supc(c[2])}`)}\nالاسم: ${CATS_AR[ci]}${BDI(CATS_ROM[ci])} (${BDI(c[4])})`):calcLtr(`${k.na} × (${mns(a[2])}) = −${k.e}  →  ${k.nc} ${c[0]} = +${k.e}  →  ${c[0]}${supc(c[2])}\nname: ${c[4]}`)))
   :(A?`<p>${BDI(c[0]+supc(c[2]))}: <b>${CATS_AR[ci]}</b> (${BDI(c[1])})${c[5]?' (أيون متعدد الذرات موجب الشحنة)':' — الفلزات التي تكوّن أيونًا واحدًا فقط تحتفظ باسم العنصر'}.</p>`:`<p>${c[0]}${supc(c[2])}: <b>${c[1]}</b>${c[5]?' (a polyatomic cation)':'. Metals with only one ion keep their element name'}.</p>`)),
  onShow:()=>{go('ion');IB.cat=ci;IB.an=ai;IB.t=1;IB.anim=null;iUI()}});
 S.push({title:tr('2 · The anion','2 · الأيون السالب'),
  html:wrapAr(a[4]
   ?(A?`<p>${BDI(a[0]+supc(a[2]))} هو الأيون متعدد الذرات <b>${ANS_AR_DEF[ai]}</b> (${BDI(a[1])}).${/ate$|ite$/.test(a[1])?` الأيونات الأكسجينية: ${BDI('-ate')} فيه ذرة أكسجين أكثر من ${BDI('-ite')}.`:''}</p>`:`<p>${a[0]}${supc(a[2])} is the polyatomic ion <b>${a[1]}</b>.${/ate$|ite$/.test(a[1])?' Oxyanions: -ate has one more O than -ite.':''}</p>`)
   :(A?`<p>أيون أحادي الذرة: اسم العنصر مع اللاحقة <b>-يد</b> بالعربية (وبالإنجليزية ${BDI('-ide')}): <b>${ANS_AR[ai]}</b> (${BDI(a[1])}).</p>`:`<p>A monatomic anion: the root of the element name + <b>-ide</b>: ${a[1]}.</p>`))});
 S.push({title:tr('Your answer','إجابتك'),html:wrapAr(A?calcRtl(`${BDI(k.formula)}: ${k.nameArHtml} (${BDI(k.name)})`):calcLtr(`${k.formula}: ${k.name}`))});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const CONCEPT_Q=[
 ['Why does solid NaCl not conduct electricity?',['Its ions cannot move','It has no ions','Its electrons are free','It is a metal'],0,'The ions are fixed in the lattice. Melted or dissolved, they can move and carry charge.',
  `لماذا لا يوصل ملح ${LRI('NaCl')} الصلب التيار الكهربائي؟`,['لأن أيوناته لا تستطيع الحركة','لأنه لا يحتوي على أيونات','لأن إلكتروناته حرة','لأنه فلز'],'الأيونات مقيدة في الشبكة البلورية، وعند الانصهار أو الذوبان تصبح حرة الحركة وتنقل الشحنة.'],
 ['Why are metals good conductors?',['Their delocalised electrons move freely','Their ions move through the metal','They contain water','Their nuclei move'],0,'Electron sea model: the valence electrons are shared by all the cations and can move.',
  'لماذا تُعدّ الفلزات موصلة جيدة للكهرباء؟',['لأن إلكتروناتها غير المتموضعة تتحرك بحرية','لأن أيوناتها تتحرك داخل الفلز','لأنها تحتوي على ماء','لأن أنويتها تتحرك'],'نموذج بحر الإلكترونات: إلكترونات التكافؤ مشتركة بين جميع الأيونات الموجبة ويمكنها الحركة.'],
 ['Brass is an alloy of…',['copper and zinc','iron and carbon','copper and tin','lead and tin'],0,'Bronze is copper and tin; steel is iron and carbon.',
  'النحاس الأصفر سبيكة مكوّنة من…',['النحاس والخارصين','الحديد والكربون','النحاس والقصدير','الرصاص والقصدير'],'البرونز سبيكة من النحاس والقصدير، والفولاذ سبيكة من الحديد والكربون.'],
 ['How many electrons does one aluminum atom lose in Al₂O₃?',['3','2','6','1'],0,'Al³⁺: 2 × 3 = 6 electrons go to 3 O atoms, 2 each.',
  `كم إلكترونًا تفقد ذرة ألمنيوم واحدة في ${LRI('Al₂O₃')}؟`,['3','2','6','1'],`${LRI('Al³⁺')}: تنتقل ${LRI('2 × 3 = 6')} إلكترونات إلى 3 ذرات أكسجين، لكل ذرة إلكترونان.`],
 ['Which is the sulfite ion?',['SO₃²⁻','SO₄²⁻','S²⁻','HSO₄⁻'],0,'-ite has one oxygen fewer than -ate: sulfate SO₄²⁻, sulfite SO₃²⁻.',
  'أي مما يلي هو أيون الكبريتيت؟',['SO₃²⁻','SO₄²⁻','S²⁻','HSO₄⁻'],`الكبريتات ${LRI('SO₄²⁻')}، والكبريتيت ${LRI('SO₃²⁻')} (ذرة أكسجين أقل بواحدة).`],
 ['What does the (III) in iron(III) oxide mean?',['Each iron ion has a 3+ charge','There are 3 iron atoms','There are 3 oxygen atoms','Iron is in group 3'],0,'Stock names show the charge of a metal that can form more than one ion: Fe³⁺, so Fe₂O₃.',
  `ماذا يعني الرقم ${LRI('(III)')} في أكسيد الحديد${LRI('(III)')}؟`,[`لكل أيون حديد شحنة ${LRI('3+')}`,'توجد 3 ذرات حديد','توجد 3 ذرات أكسجين','الحديد في المجموعة 3'],`تبيّن أسماء ستوك شحنة الفلز الذي يكوّن أكثر من أيون واحد: ${LRI('Fe³⁺')}، لذا تكون الصيغة ${LRI('Fe₂O₃')}.`],
 ['Why are ionic compounds brittle?',['A shift puts like charges next to each other, and they repel','Their electrons are free to move','They are made of molecules','They have low melting points'],0,'Hit an ionic crystal and the layers split along a plane.',
  'لماذا تكون المركبات الأيونية هشة؟',['لأن الإزاحة تقرّب الشحنات المتشابهة فتتنافر','لأن إلكتروناتها حرة الحركة','لأنها مكوّنة من جزيئات','لأن درجات انصهارها منخفضة'],'عند طرق البلورة الأيونية تنفصل الطبقات على طول مستوى الكسر.']
];
const GEN=[
 ()=>{const ci=rint(0,CATS.length-1),ai=rint(0,ANS.length-1),k=compound(ci,ai),c=k.c,a=k.a,F=(nc,na,br)=>{const p=(sym,n,poly)=>n===1?sym:(poly&&br?`(${sym})${SUBN(n)}`:sym+SUBN(n));return p(c[0],nc,c[5])+p(a[0],na,a[4])};
  const o=[k.formula];[F(-a[2],c[2],true),F(k.na,k.nc,true),F(k.nc,k.na,false),F(1,1,true),F(k.nc*2,k.na,true),F(k.nc,k.na*2,true),F(2,2,true),F(1,2,true),F(2,3,true),F(3,2,true)].forEach(x=>{if(!o.includes(x))o.push(x)});const opts=o.slice(0,4);
  return [`What is the formula of ${k.name}?`,opts,0,`${c[0]}${supc(c[2])} and ${a[0]}${supc(a[2])}: ${k.nc} × ${c[2]} = ${k.na} × ${-a[2]}, so ${k.formula}.`,
   `ما الصيغة الكيميائية لمركب ${k.nameAr}؟`,opts,`${LRI(c[0]+supc(c[2]))} و${LRI(a[0]+supc(a[2]))}: ${LRI(k.nc+' × '+c[2]+' = '+k.na+' × '+(-a[2]))}، إذن الصيغة هي ${LRI(k.formula)}.`]},
 ()=>{const ci=rint(0,CATS.length-1),ai=rint(0,ANS.length-1),k=compound(ci,ai),oEn=[k.name],oAr=[k.nameAr];
  const pairs=[[ci,{9:10,10:9,14:15,15:14}[ai]??(ai+3)%ANS.length],[ci,(ai+1)%ANS.length],[(ci+5)%CATS.length,ai]];
  pairs.forEach(([x,y])=>{const m=compound(x,y);if(!oEn.includes(m.name)){oEn.push(m.name);oAr.push(m.nameAr)}});
  let g=0;while(oEn.length<4&&g++<50){const m=compound(rint(0,CATS.length-1),rint(0,ANS.length-1));if(!oEn.includes(m.name)){oEn.push(m.name);oAr.push(m.nameAr)}}
  return [`What is the name of ${k.formula}?`,oEn.slice(0,4),0,`${k.c[0]}${supc(k.c[2])} is ${k.c[4]||k.c[1]}, ${k.a[0]}${supc(k.a[2])} is ${k.a[1]}.`,
   `ما اسم المركب ${LRI(k.formula)}؟`,oAr.slice(0,4),`${LRI(k.c[0]+supc(k.c[2]))} هو ${catDisplayAr(k.c,ci)}، و${LRI(k.a[0]+supc(k.a[2]))} هو ${ANS_AR_DEF[ai]}.`]},
 ()=>{const q=pick([['Mg',2,'loses',2],['Al',3,'loses',3],['K',1,'loses',1],['O',-2,'gains',2],['N',-3,'gains',3],['Br',-1,'gains',1],['S',-2,'gains',2],['Ca',2,'loses',2]]);
  const opts=[`${q[0]}${supc(q[1])}`,`${q[0]}${supc(-q[1])}`,`${q[0]}${supc(q[1]>0?q[1]+1:q[1]-1)}`,`${q[0]}${supc(q[1]>0?(q[1]===1?3:1):(q[1]===-1?-3:-1))}`];
  return [`What ion does ${q[0]} usually form?`,opts,0,`${q[0]} ${q[2]} ${q[3]} electron${q[3]>1?'s':''} to reach a noble-gas configuration.`,
   `ما الأيون الذي تكوّنه ذرة ${LRI(q[0])} عادةً؟`,opts,`${q[2]==='loses'?'تفقد':'تكتسب'} ذرة ${LRI(q[0])} ${arElectron(q[3],'acc')} لتصل إلى التركيب الإلكتروني للغاز النبيل.`]},
 ()=>{const p=shuffle(LAT.slice()).slice(0,2);const hi=p[0][1]>p[1][1]?p[0]:p[1],lo=hi===p[0]?p[1]:p[0];if(hi[1]===lo[1])return GEN[0]();
  return [`Which has the larger lattice energy: ${p[0][0]} or ${p[1][0]}?`,[hi[0],lo[0],'They are equal','Lattice energy cannot be compared'],0,`${hi[0]}: ${hi[1]} kJ/mol; ${lo[0]}: ${lo[1]} kJ/mol. Smaller ions and bigger charges attract more strongly.`,
   `أيهما له طاقة شبكة بلورية أكبر: ${LRI(p[0][0])} أم ${LRI(p[1][0])}؟`,[hi[0],lo[0],'متساويتان','لا يمكن مقارنة طاقة الشبكة البلورية'],`${LRI(hi[0]+': '+hi[1]+' kJ/mol')}؛ ${LRI(lo[0]+': '+lo[1]+' kJ/mol')}. الأيونات الأصغر والشحنات الأكبر تتجاذب بقوة أكبر.`]},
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
function drawAll(){if(!C.ink)readColors();if(tab==='ion')drawIC();if(tab==='prop')drawPP()}
addEventListener('resize',drawAll);
function loop(t){if(tab==='ion'&&IB.anim){IB.t=Math.min(1,(t-IB.anim)/1600);if(IB.t>=1){IB.anim=null;iUI()}else drawIC()}if(tab==='prop'&&(PP.anim||PP.m==='cond'||PP.m==='hit')&&t-(loop.p||0)>40){loop.p=t;drawPP()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'ionic',wrap:$('#ic').parentElement,stage:$('#ic'),bar:$('#iBar'),max:3,parts:lpData})}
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
readColors();iUI();pUI();setExK('formula');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
