/* solve-chem.js — the chemistry that the solver topics in labsrc/solver/ share: atomic masses, formulas typed as text, balanced equations.
   Load it after solve-kit.js and solve-phys.js. Atomic masses have 2 decimals, the same as in the Mole lab.
   ChemKit.formula('Ca(OH)2') -> {mass, n:{Ca:1,O:2,H:2}, charge, pretty:'Ca(OH)₂', sum:'40.08 + 2 × 16.00 + 2 × 1.01 = 74.10 g/mol'} or null. It also knows common names: water, الماء.
   ChemKit.equation('H2 + O2 -> H2O') -> {L:[{f, c, st}], R:[…], text, balanced:'was'|'made'} or {bad:{en, ar}}. */
(function (root) {
'use strict';
const AM={H:1.008,He:4.003,Li:6.94,Be:9.01,B:10.81,C:12.01,N:14.01,O:16.00,F:19.00,Ne:20.18,Na:22.99,Mg:24.31,Al:26.98,Si:28.09,P:30.97,S:32.07,Cl:35.45,Ar:39.95,K:39.10,Ca:40.08,Sc:44.96,Ti:47.87,V:50.94,Cr:52.00,Mn:54.94,Fe:55.85,Co:58.93,Ni:58.69,Cu:63.55,Zn:65.38,Ga:69.72,Ge:72.63,As:74.92,Se:78.97,Br:79.90,Kr:83.80,
 Rb:85.47,Sr:87.62,Y:88.91,Zr:91.22,Nb:92.91,Mo:95.95,Tc:98,Ru:101.07,Rh:102.91,Pd:106.42,Ag:107.87,Cd:112.41,In:114.82,Sn:118.71,Sb:121.76,Te:127.60,I:126.90,Xe:131.29,Cs:132.91,Ba:137.33,La:138.91,Ce:140.12,Pr:140.91,Nd:144.24,Pm:145,Sm:150.36,Eu:151.96,Gd:157.25,Tb:158.93,Dy:162.50,Ho:164.93,Er:167.26,Tm:168.93,Yb:173.05,Lu:174.97,
 Hf:178.49,Ta:180.95,W:183.84,Re:186.21,Os:190.23,Ir:192.22,Pt:195.08,Au:196.97,Hg:200.59,Tl:204.38,Pb:207.2,Bi:208.98,Po:209,At:210,Rn:222,Fr:223,Ra:226,Ac:227,Th:232.04,Pa:231.04,U:238.03,Np:237,Pu:244,Am:243,Cm:247,Bk:247,Cf:251,Es:252,Fm:257,Md:258,No:259,Lr:262};
/* names that school exercises use: [formula, English names, Arabic names] */
const NAMES=[['H2O','water|steam|ice|water vapou?r','ماء|بخار الماء|جليد|ثلج'],['CO2','carbon dioxide','ثاني اكسيد الكربون'],['CO','carbon monoxide','اول اكسيد الكربون'],['O2','oxygen(?: gas)?','اكسجين|غاز الاكسجين'],['H2','hydrogen(?: gas)?','هيدروجين|غاز الهيدروجين'],['N2','nitrogen(?: gas)?','نيتروجين|غاز النيتروجين'],['Cl2','chlorine(?: gas)?','كلور|غاز الكلور'],['O3','ozone','اوزون'],['He','helium(?: gas)?','هيليوم|غاز الهيليوم'],['Ne','neon','نيون'],['Ar','argon','ارجون|ارغون'],
 ['NaCl','sodium chloride|table salt','كلوريد الصوديوم|ملح الطعام'],['KCl','potassium chloride','كلوريد البوتاسيوم'],['CaCl2','calcium chloride','كلوريد الكالسيوم'],['MgCl2','magnesium chloride','كلوريد الماغنسيوم|كلوريد المغنيسيوم'],['AlCl3','aluminum chloride|aluminium chloride','كلوريد الالومنيوم'],['AgCl','silver chloride','كلوريد الفضه'],['HCl','hydrochloric acid|hydrogen chloride','حمض الهيدروكلوريك|كلوريد الهيدروجين'],
 ['H2SO4','sulfuric acid|sulphuric acid','حمض الكبريتيك'],['HNO3','nitric acid','حمض النيتريك'],['H3PO4','phosphoric acid','حمض الفوسفوريك'],['CH3COOH','acetic acid|ethanoic acid','حمض الاسيتيك|حمض الخليك|حمض الايثانويك'],['NaOH','sodium hydroxide','هيدروكسيد الصوديوم'],['KOH','potassium hydroxide','هيدروكسيد البوتاسيوم'],['Ca(OH)2','calcium hydroxide','هيدروكسيد الكالسيوم'],['Mg(OH)2','magnesium hydroxide','هيدروكسيد الماغنسيوم|هيدروكسيد المغنيسيوم'],['Al(OH)3','aluminum hydroxide|aluminium hydroxide','هيدروكسيد الالومنيوم'],['Ba(OH)2','barium hydroxide','هيدروكسيد الباريوم'],
 ['NH3','ammonia','امونيا|نشادر'],['CH4','methane','ميثان'],['C2H6','ethane','ايثان'],['C3H8','propane','بروبان'],['C4H10','butane','بيوتان'],['C8H18','octane','اوكتان'],['C2H4','ethene|ethylene','ايثين|ايثيلين'],['C2H2','acetylene|ethyne','استيلين|ايثاين'],['C6H6','benzene','بنزين عطري'],['CH3OH','methanol','ميثانول'],['C2H5OH','ethanol|ethyl alcohol','ايثانول|كحول ايثيلي'],['C6H12O6','glucose','جلوكوز|غلوكوز'],['C12H22O11','sucrose|table sugar','سكروز|سكر المائده'],['C9H8O4','aspirin','اسبرين'],['CO(NH2)2','urea','يوريا'],
 ['CaCO3','calcium carbonate|limestone','كربونات الكالسيوم|حجر الجير'],['Na2CO3','sodium carbonate','كربونات الصوديوم'],['NaHCO3','sodium bicarbonate|sodium hydrogen carbonate|baking soda','بيكربونات الصوديوم|كربونات الصوديوم الهيدروجينيه'],['CuSO4','copper\\(?(?: ?II\\))? sulfate|copper sulfate','كبريتات النحاس'],['MgSO4','magnesium sulfate','كبريتات الماغنسيوم|كبريتات المغنيسيوم'],['Na2SO4','sodium sulfate','كبريتات الصوديوم'],['BaSO4','barium sulfate','كبريتات الباريوم'],['AgNO3','silver nitrate','نترات الفضه'],['KNO3','potassium nitrate','نترات البوتاسيوم'],['NaNO3','sodium nitrate','نترات الصوديوم'],['NH4NO3','ammonium nitrate','نترات الامونيوم'],['KClO3','potassium chlorate','كلورات البوتاسيوم'],['KMnO4','potassium permanganate','برمنجنات البوتاسيوم'],
 ['CaO','calcium oxide|quicklime','اكسيد الكالسيوم'],['MgO','magnesium oxide','اكسيد الماغنسيوم|اكسيد المغنيسيوم'],['Al2O3','aluminum oxide|aluminium oxide','اكسيد الالومنيوم'],['Fe2O3','iron\\(?(?: ?III\\)) oxide','اكسيد الحديد \\(?III\\)?'],['CuO','copper\\(?(?: ?II\\)) oxide','اكسيد النحاس \\(?II\\)?'],['ZnO','zinc oxide','اكسيد الخارصين|اكسيد الزنك'],['SO2','sulfur dioxide','ثاني اكسيد الكبريت'],['SO3','sulfur trioxide','ثالث اكسيد الكبريت'],['NO','nitrogen monoxide|nitric oxide','اول اكسيد النيتروجين'],['NO2','nitrogen dioxide','ثاني اكسيد النيتروجين'],['H2S','hydrogen sulfide','كبريتيد الهيدروجين'],['H2O2','hydrogen peroxide','فوق اكسيد الهيدروجين|بيروكسيد الهيدروجين'],
 ['Na','sodium','صوديوم'],['K','potassium','بوتاسيوم'],['Mg','magnesium','ماغنسيوم|مغنيسيوم'],['Ca','calcium','كالسيوم'],['Al','aluminum|aluminium','الومنيوم'],['Fe','iron','حديد'],['Cu','copper','نحاس'],['Zn','zinc','خارصين|زنك'],['Ag','silver','فضه'],['Au','gold','ذهب'],['Pb','lead','رصاص'],['Hg','mercury','زئبق'],['Ni','nickel','نيكل'],['Cr','chromium','كروم'],['Sn','tin','قصدير'],['Ti','titanium','تيتانيوم'],['W','tungsten','تنجستن'],['C','carbon|graphite|diamond','كربون|جرافيت|الماس'],['S','sulfur|sulphur','كبريت'],['Si','silicon','سيليكون'],['P','phosphorus','فوسفور'],['Ba','barium','باريوم'],['Li','lithium','ليثيوم'],['I2','iodine','يود'],['Br2','bromine','بروم']];
const uni=s=>String(s).replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim().toLowerCase();
const SUB='₀₁₂₃₄₅₆₇₈₉',SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹',flat=s=>String(s).replace(/[₀-₉]/g,c=>SUB.indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>SUPD.indexOf(c)).replace(/⁺/g,'+').replace(/[⁻−–]/g,'-').replace(/[•∙⋅*]/g,'·');
const sub=n=>String(n).replace(/\d/g,d=>SUB[d]),two=v=>v.toFixed(2);
/* 'CuSO4·5H2O' -> {Cu:1, S:1, O:9, H:10}; null when it is not a formula */
function count(s){let i=0;const num=()=>{const m=/^\d+/.exec(s.slice(i));if(!m)return 1;i+=m[0].length;return +m[0]};
 function group(end){const o={};let any=false;while(i<s.length){const c=s[i];if(c==='('||c==='['){i++;const g=group(c==='('?')':']');if(!g)return null;const k=num();for(const e in g)o[e]=(o[e]||0)+g[e]*k;any=true;continue}
  if(c===')'||c===']'){if(c!==end||!any)return null;i++;return o}const m=/^[A-Z][a-z]?/.exec(s.slice(i));if(!m)return null;let e=m[0];if(!AM[e]){e=e[0];if(!AM[e]||m[0].length>1)return null}i+=e.length;const k=num();if(k<1)return null;o[e]=(o[e]||0)+k;any=true}
  return end?null:any?o:null}
 return group('')}
const cache={};
function formula(text){const t=String(text).trim();if(cache[t]!==undefined)return cache[t];let s=flat(t).replace(/\s*\((?:s|l|g|aq)\)\s*$/i,'').replace(/\s+/g,' ').trim(),r=null;
 const nm=uni(s).replace(/^(?:the |ال)/,''),hit=NAMES.find(n=>new RegExp('^(?:'+n[1]+'|'+n[2]+')$','i').test(nm)||new RegExp('^(?:'+n[2]+')$').test(nm.replace(/(^| )ال/g,'$1')));if(hit)s=hit[0];
 let ch=0;const q=/^([A-Z][a-z]?)(\d)([+-])$/.exec(s),cm=/(?:\^\(?(\d*)([+-])\)?|([+-]))$/.exec(s);if(q){ch=(q[3]==='-'?-1:1)*(+q[2]);s=q[1]}   // Fe3+ is one ion with charge 3+, but NO3- is three oxygens and charge 1−
 else if(cm){ch=(cm[2]||cm[3])==='-'?-(+cm[1]||1):+cm[1]||1;s=s.slice(0,cm.index)}
 s=s.replace(/\s/g,'');const parts=s.replace(/\.(?=\d*[A-Z(])/g,'·').split('·'),n={};let ok=!!s;
 parts.forEach((p,i)=>{const m=/^(\d*)(.+)$/.exec(p);if(!m||!i&&m[1]){ok=false;return}const c=count(m[2]);if(!c){ok=false;return}for(const e in c)n[e]=(n[e]||0)+c[e]*(+m[1]||1)});
 if(ok){const E=Object.keys(n),mass=E.reduce((a,e)=>a+n[e]*AM[e],0),pretty=parts.map(p=>p.replace(/([A-Za-z)\]])(\d+)/g,(a,x,d)=>x+sub(d))).join('·')+(ch?(Math.abs(ch)>1?String(Math.abs(ch)).replace(/\d/g,d=>SUPD[d]):'')+(ch>0?'⁺':'⁻'):'');
  r={mass,n,charge:ch,pretty,text:parts.join('·'),name:hit?t:null,sum:(E.length>1||n[E[0]]>1?E.map(e=>(n[e]>1?n[e]+' × ':'')+two(AM[e])).join(' + ')+' = ':'')+SolveKit.num(mass)+' g/mol'}}
 return cache[t]=r}

/* ---- equations ---- */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
/* whole numbers c with M·c = 0, or null when there is no answer or more than one */
function solveNull(M,n){M=M.map(r=>r.slice());const piv=[];let row=0;for(let c=0;c<n&&row<M.length;c++){let p=row;while(p<M.length&&!M[p][c])p++;if(p===M.length)continue;[M[row],M[p]]=[M[p],M[row]];for(let i=0;i<M.length;i++){if(i===row||!M[i][c])continue;const a=M[row][c],b=M[i][c];M[i]=M[i].map((v,j)=>v*a-M[row][j]*b);const g=M[i].reduce((x,v)=>gcd(x,v),0);if(g>1)M[i]=M[i].map(v=>v/g)}piv.push(c);row++}
 if(n-piv.length!==1)return null;const free=[...Array(n).keys()].find(c=>!piv.includes(c));let L=1;piv.forEach((c,i)=>{const d=Math.abs(M[i][c]/gcd(M[i][c],M[i][free]||0)||1);L=L*d/gcd(L,d)});const x=Array(n).fill(0);x[free]=L;piv.forEach((c,i)=>{x[c]=-M[i][free]*L/M[i][c]});if(x.every(v=>v<0))x.forEach((v,i)=>{x[i]=-v});const g=x.reduce((a,v)=>gcd(a,v),0);return x.every(v=>v>0&&Number.isInteger(v))?x.map(v=>v/g):null}
const BADQ={en:'Write the reaction like this: H2 + O2 -> H2O',ar:'اكتب التفاعل هكذا: H2 + O2 -> H2O'};
function equation(text){const t=flat(text).replace(/(?:<?=+>|<-+>|-+>|→|⟶|⇌|↔|⇄|=)/g,'→').replace(/[↑↓]/g,'').trim(),sd=t.split('→');if(sd.length!==2||!sd[0].trim()||!sd[1].trim())return {bad:BADQ};
 let bad=null;const side=s=>s.trim().split(/\s+\+\s+|\+(?=\s*\d*\s*[A-Z(])/).map(p=>{const m=/^\s*(\d+(?:\.\d+)?(?:\/\d+)?)?\s*(.+?)\s*(\((?:s|l|g|aq)\))?\s*$/i.exec(p),f=m&&formula(m[2]);if(!f){bad=bad||p.trim();return null}const c=m[1]?m[1].split('/').map(Number).reduce((a,b)=>a/b):1;return {f,c,typed:!!m[1],st:(m[3]||'').toLowerCase()}}),L=side(sd[0]),R=side(sd[1]);
 if(bad!==null)return {bad:{en:`I cannot read “${bad}”. Write formulas with capital letters, such as NaCl.`,ar:`لا أستطيع قراءة «${bad}». اكتب الصيغ بالأحرف الكبيرة مثل NaCl.`}};
 const A=L.concat(R);if(A.length>7||new Set(A.map(x=>x.f.pretty+x.st)).size<A.length)return {bad:{en:'Write each substance once, and no more than 7 substances.',ar:'اكتب كل مادة مرة واحدة، وبحد أقصى 7 مواد.'}};
 const E=[...new Set(A.flatMap(x=>Object.keys(x.f.n)))],rows=E.map(e=>A.map((x,i)=>(i<L.length?1:-1)*(x.f.n[e]||0)));if(A.some(x=>x.f.charge))rows.push(A.map((x,i)=>(i<L.length?1:-1)*x.f.charge));
 const fine=rows.every(r=>Math.abs(r.reduce((a,v,i)=>a+v*A[i].c,0))<1e-9);let how='was';
 if(!fine){const c=solveNull(rows,A.length);if(!c)return {bad:{en:'I cannot balance this reaction. Check each formula.',ar:'لا أستطيع وزن هذا التفاعل. راجع كل صيغة.'}};A.forEach((x,i)=>{x.c=c[i]});how='made'}
 const wr=a=>a.map(x=>(x.c===1?'':SolveKit.num(x.c)+' ')+x.f.pretty+x.st).join(' + ');return {L,R,all:A,text:wr(L)+' → '+wr(R),balanced:how}}

/* percentages or masses of the elements -> the simplest whole-number formula */
function empirical(els,x){const mol=els.map((e,i)=>x[i]/AM[e]),lo=Math.min(...mol);if(!(lo>0))return null;const r=mol.map(v=>v/lo);for(let k=1;k<=8;k++){const w=r.map(v=>Math.round(v*k));if(r.every((v,i)=>Math.abs(v*k-w[i])<=.06*Math.sqrt(k)+.02*v*k&&w[i]>0)){const text=els.map((e,i)=>e+(w[i]>1?w[i]:'')).join('');return {mol,r,k,w,text,mass:els.reduce((a,e,i)=>a+w[i]*AM[e],0)}}}return null}
const write=(els,w)=>els.map((e,i)=>e+(w[i]>1?sub(w[i]):'')).join('');
/* ---- pieces that several topics use ---- */
const num=v=>SolveKit.num(v),P=root.SolvePhys,L_=s=>'\u2066'+s+'\u2069';
const NA=6.02e23,VM=22.4,F_=96485;
/* the gas constant in the pressure unit of the question */
const RG={atm:.0821,kPa:8.314,mmHg:62.4,bar:.08314,Pa:8314,psi:1.206};
/* write one more line under the formula of each step */
const mid=(e,m)=>Object.assign({},e,{s:Object.fromEntries(Object.entries(e.s).map(([i,fn])=>[i,(k,N)=>{const r=fn(k,N);return r&&r.f?Object.assign({mid:typeof m==='function'?m(k):m},r):r}]))});
/* n = m ÷ M for a substance whose formula is known */
const molEq=(n,m,f,lab,part)=>{const M=num(f.mass);return Object.assign(mid(P.lin(`n${lab} = m${lab} ÷ M`,[n,m],k=>[k[n]*f.mass,k[m]],{[n]:[`m${lab} ÷ M`,`{${m}} ÷ ${M}`,k=>k[m]/f.mass],[m]:[`n${lab} × M`,`{${n}} × ${M}`,k=>k[n]*f.mass]}),`M(${f.pretty}) = ${f.sum}`),{part})};
/* log-friendly numbers of a power product: K = Π cᵢ^pᵢ */
const powProd=(k,T)=>T.reduce((a,[i,p])=>a*Math.pow(k[i],p),1);
/* the text of a reaction -> the substances with their numbers; a text that cannot be read keeps the example's substances and stops with the reason */
function rx(text,def){let E=equation(text===undefined?def:text),stop=null;if(E.bad){stop=E.bad;E=equation(def)}
 const S=E.all.map((x,i)=>({i:i+1,f:x.f,c:x.c,st:x.st,side:i<E.L.length?-1:1,name:x.f.pretty+(E.all.some(y=>y!==x&&y.f.pretty===x.f.pretty)?x.st:'')}));
 return {E,S,stop,tip:stop||(E.balanced==='made'?{en:`I balanced it: ${E.text}`,ar:`وزنتُ المعادلة: ${L_(E.text)}`}:{en:`Balanced: ${E.text}`,ar:`المعادلة موزونة: ${L_(E.text)}`})}}
const eqOpt=(def,x)=>Object.assign({id:'eq',name:{en:'Reaction',ar:'التفاعل'},text:true,def,ph:'H2 + O2 -> H2O'},x||{});
/* a one-formula box */
function one(text,def){const f=formula(text===undefined?def:text);return f&&f.mass?{f,stop:null}:{f:formula(def),stop:{en:`I cannot read this formula. Write it like Ca(OH)2 or CuSO4·5H2O.`,ar:`لا أستطيع قراءة هذه الصيغة. اكتبها مثل ${L_('Ca(OH)2')} أو ${L_('CuSO4·5H2O')}.`}}}
/* the amounts of every substance in a reaction */
const Vv=(id,s,en,ar,q,x)=>P.V_(id,s,en,ar,q,Object.assign({min0:1},x||{}));
const ratio=(a,b)=>P.lin(`n(${a.name}) ÷ ${num(a.c)} = n(${b.name}) ÷ ${num(b.c)}`,['n'+a.i,'n'+b.i],k=>[k['n'+a.i]*b.c,k['n'+b.i]*a.c],{['n'+a.i]:[`n(${b.name}) × ${num(a.c)} ÷ ${num(b.c)}`,`{n${b.i}} × ${num(a.c)} ÷ ${num(b.c)}`,k=>k['n'+b.i]*a.c/b.c],['n'+b.i]:[`n(${a.name}) × ${num(b.c)} ÷ ${num(a.c)}`,`{n${a.i}} × ${num(b.c)} ÷ ${num(a.c)}`,k=>k['n'+a.i]*b.c/a.c]});
const pairs=S=>S.flatMap((a,i)=>S.slice(i+1).map(b=>ratio(a,b)));
/* bisection for a function that only grows */
function root_(fn,lo,hi){let a=lo,b=hi;for(let i=0;i<200;i++){const m=(a+b)/2;if(fn(m)>0)b=m;else a=m}return (a+b)/2}
root.ChemKit={AM,NAMES,formula,equation,empirical,write,sub,uni,flat,two,num,iso:L_,NA,VM,F:F_,RG,mid,molEq,powProd,rx,eqOpt,one,Vv,ratio,pairs,root:root_,ELEMENTS:Object.keys(AM)};
if(typeof module!=='undefined'&&module.exports)module.exports=root.ChemKit;
})(typeof window!=='undefined'?window:globalThis);
