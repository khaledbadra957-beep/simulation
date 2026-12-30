/* =========================================================
   LANGUAGE (EN / AR)
   ========================================================= */
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch(e){}
const ar=()=>lang==='ar';
const tr=(en,a)=>lang==='ar'?a:en;
const LRI=s=>{const t=String(s);return '\u2066\u200e'+(t.length<24?t.replace(/ /g,'\u00a0'):t)+'\u200e\u2069'};
const BDI=s=>{const t=String(s);return '<bdi dir="ltr"'+(t.length<24?' style="white-space:nowrap"':'')+'>'+t+'</bdi>'};
const calcLtr=t=>`<div class="t-calc" dir="ltr" style="text-align:left">${t}</div>`;
const calcRtl=h=>`<div class="t-calc" dir="rtl" style="text-align:right;font-family:Tahoma,'Noto Sans Arabic',sans-serif;line-height:1.65">${h}</div>`;
const AR_FONT='Tahoma,"Noto Sans Arabic",sans-serif';
const txtD=(x,s,a,b,col,size=12,align='left',base='alphabetic',wt=500,fam='"IBM Plex Mono",monospace',dir='ltr',maxW)=>{
 x.save();x.direction=dir;x.fillStyle=col;x.font=`${wt} ${size}px ${fam}`;x.textAlign=align;x.textBaseline=base;
 if(maxW)x.fillText(s,a,b,maxW);else x.fillText(s,a,b);x.restore();
};
/* a label on a small plate, so moving particles or the piston rod do not run through the words */
const tagD=(x,s,cx,y,col,size,wt,fam,dir,maxW)=>{x.save();x.font=`${wt} ${size}px ${fam}`;x.direction=dir;const w=Math.min(x.measureText(s).width,maxW||1e9)+14;x.fillStyle=C.stage;x.globalAlpha=.94;rrect(x,cx-w/2,y-size-3,w,size+10,6);x.fill();x.restore();txtD(x,s,cx,y,col,size,'center','alphabetic',wt,fam,dir,maxW)};
function arNoun(n,one,two,few,many,hund){
 const a=Math.abs(n),r=a%100;
 if(a===0)return `0 ${hund||many}`;
 if(a===1)return one;
 if(a===2)return two;
 if(r>=3&&r<=10)return `${n} ${few}`;
 if(r>=11&&r<=99)return `${n} ${many}`;
 return `${n} ${hund||many}`;
}
const arPart=n=>arNoun(n,'جسيمًا واحدًا','جسيمين','جسيمات','جسيمًا','جسيم');
const SCREEN_EN={intro:'Intro',sol:'Solubility',coll:'Freezing & boiling',mix:'Mixtures',ex:'Exercise',chal:'Challenge'};
const SCREEN_AR={intro:'مقدمة',sol:'الذائبية',coll:'التجمّد والغليان',mix:'المخاليط',ex:'تمرين',chal:'التحدي'};
const TOUR_EN=[['Add the solid','Add solid until some stays at the bottom: the solution is saturated.'],['The solubility curve','The point shows how much you added. On the curve: saturated. Below: unsaturated.']];
const TOUR_AR=[['أضف المادة الصلبة','أضف المادة الصلبة حتى يبقى جزء منها في القاع: عندها يصبح المحلول مشبعًا.'],['منحنى الذائبية','تُظهر النقطة الكمية التي أضفتها. على المنحنى: مشبع. أسفل المنحنى: غير مشبع.']];

let langBtn=$('#langBtn');
if(!langBtn){
 const tb=$('.topbar'),fsTool=tb&&tb.querySelector('[data-tool="fs"]');
 langBtn=document.createElement('button');
 langBtn.id='langBtn';langBtn.type='button';langBtn.className='tb-btn tb-lang';
 if(tb)tb.insertBefore(langBtn,fsTool||null);
}
langBtn.onclick=()=>{lang=ar()?'en':'ar';try{localStorage.setItem('site-lang',lang)}catch(e){}applyLang()};
window.__setLang=l=>{lang=l==='ar'?'ar':'en';try{localStorage.setItem('site-lang',lang)}catch(e){}applyLang()};
if(window.LAB)LAB.lang=()=>lang;

function setTrailText(el,s){
 if(!el)return;
 for(let i=el.childNodes.length-1;i>=0;i--){
  const n=el.childNodes[i];
  if(n.nodeType===3){if(n.nodeValue!==s)n.nodeValue=s;return}
 }
 el.appendChild(document.createTextNode(s));
}
function fsActive(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function nbNames(){$$('.nb').forEach(n=>{const l=n.__r&&n.__r.id&&$(`label[for="${n.__r.id}"]`);if(l)n.setAttribute('aria-label',l.textContent.trim()+tr(': type a number',': اكتب رقمًا'))})}
function tourGoL(steps){if(!window.Tour)return;setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}

/* =========================================================
   SOLUBILITY
   ========================================================= */
const SALTS=[
 ['KCl','potassium chloride',[28.0,34.2,45.8,56.3],74.55,'كلوريد البوتاسيوم'],
 ['NaCl','sodium chloride',[35.7,35.9,37.1,39.2],58.44,'كلوريد الصوديوم'],
 ['KNO₃','potassium nitrate',[13.3,31.6,110,246],101.10,'نترات البوتاسيوم'],
 ['AgNO₃','silver nitrate',[122,216,440,733],169.87,'نترات الفضة'],
 ['C₁₂H₂₂O₁₁','sucrose (sugar)',[179.2,203.9,287.3,487.2],342.30,'السكروز (السكر)'],
 ['Ca(OH)₂','calcium hydroxide',[0.189,0.173,0.121,0.076],74.09,'هيدروكسيد الكالسيوم']
];
const TX=[0,20,60,100];
function solub(i,T){const y=SALTS[i][2],n=4,x=TX,d=[],m=[];for(let k=0;k<n-1;k++)d.push((y[k+1]-y[k])/(x[k+1]-x[k]));m[0]=d[0];m[n-1]=d[n-2];for(let k=1;k<n-1;k++)m[k]=d[k-1]*d[k]<=0?0:(d[k-1]+d[k])/2;
 for(let k=0;k<n-1;k++){if(d[k]===0){m[k]=m[k+1]=0;continue}const a=m[k]/d[k],b=m[k+1]/d[k],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[k]=t*a*d[k];m[k+1]=t*b*d[k]}}
 T=clamp(T,0,100);let k=T<=20?0:T<=60?1:2;const h=x[k+1]-x[k],t=(T-x[k])/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*y[k]+(t3-2*t2+t)*h*m[k]+(-2*t3+3*t2)*y[k+1]+(t3-t2)*h*m[k+1]}
const S={salt:0,T:20,add:0,D:0,super:false};
const smax=i=>Math.max(...SALTS[i][2]);
function sMix(){const s=solub(S.salt,S.T),U=S.add-S.D;
 if(S.D>s){if(U>1e-6){S.D=s;S.super=false}else S.super=true}
 else{S.D=Math.min(S.add,s);S.super=false}}
function sAdd(g){S.add+=g*(smax(S.salt)<1?0.01:1);if(S.super&&S.add-S.D>1e-9){S.D=solub(S.salt,S.T)}sMix();sUI()}
const gfmt=v=>v<1?fx(v,3):v<100?fx(v,1):fx(v,0);
function fillSaltSelect(){
 const el=$('#sSalt');if(!el)return;
 el.innerHTML=SALTS.map((s,i)=>`<option value="${i}">${ar()?`${LRI(s[0])}، ${s[4]}`:`${s[0]}, ${s[1]}`}</option>`).join('');
 el.value=S.salt;
}
function sUI(){const s=solub(S.salt,S.T),U=Math.max(0,S.add-S.D),sm=smax(S.salt)<1;
 $('#sTo').textContent=S.T+' °C';$('#sA').textContent=gfmt(S.add)+' g';$('#sD').textContent=gfmt(S.D)+' g';$('#sU').textContent=gfmt(U)+' g';$('#sS').textContent=gfmt(s)+' g / 100 g';
 const m=$('#sMsg');
 if(ar()){
  if(S.super){m.className='rule bad';m.innerHTML=`<b>فوق مشبع:</b> ذاب ${BDI(gfmt(S.D)+' g')}، مع أن أقصى ما يذوب عادةً عند ${BDI(S.T+' °C')} هو ${BDI(gfmt(s)+' g')} فقط. وهو غير مستقر. أسقط نواة تبلور.`}
  else if(U>1e-6){m.className='rule ok';m.innerHTML=`<b>مشبع:</b> يُذيب الماء ${BDI(gfmt(s)+' g')}، وهو أقصى ما يمكن عند ${BDI(S.T+' °C')}. ويبقى الفائض (${BDI(gfmt(U)+' g')}) على شكل بلورات. تذوب البلورات وتتبلور بالمعدل نفسه (اتزان ديناميكي).`}
  else if(S.add>0){m.className='rule';m.innerHTML=`<b>غير مشبع:</b> ذاب ${BDI(gfmt(S.add)+' g')}. ويمكنه أن يُذيب ${BDI(gfmt(s-S.add)+' g')} إضافية عند ${BDI(S.T+' °C')}.`}
  else{m.className='rule';m.innerHTML=`أضف ${SALTS[S.salt][4]} بالأزرار الموجودة أسفل الرسم.`}
 }else{
  if(S.super){m.className='rule bad';m.innerHTML=`<b>Supersaturated:</b> ${gfmt(S.D)} g is dissolved but only ${gfmt(s)} g should be at ${S.T} °C. It is unstable. Drop in a seed crystal.`}
  else if(U>1e-6){m.className='rule ok';m.innerHTML=`<b>Saturated:</b> the water holds ${gfmt(s)} g, the most it can at ${S.T} °C. The extra ${gfmt(U)} g stays as crystals. Crystals dissolve and form at the same rate (dynamic equilibrium).`}
  else if(S.add>0){m.className='rule';m.innerHTML=`<b>Unsaturated:</b> ${gfmt(S.add)} g has dissolved. It can hold ${gfmt(s-S.add)} g more at ${S.T} °C.`}
  else{m.className='rule';m.innerHTML=`Add ${SALTS[S.salt][1]} with the buttons below.`}
 }
 $('#sAdd1').textContent=sm?'+0.01 g':'+1 g';$('#sAdd5').textContent=sm?'+0.05 g':'+5 g';$('#sAdd20').textContent=sm?'+0.2 g':'+20 g';$('#sSeed').disabled=!S.super;$('#sPour').disabled=!(U>1e-6);drawSG()}
$('#sSalt').onchange=e=>{S.salt=+e.target.value;S.add=0;S.D=0;S.super=false;sUI()};
$('#sT').addEventListener('input',e=>{S.T=+e.target.value;sMix();sUI()});
$('#sAdd1').onclick=()=>sAdd(1);$('#sAdd5').onclick=()=>sAdd(5);$('#sAdd20').onclick=()=>sAdd(20);
$('#sSeed').onclick=()=>{const s=solub(S.salt,S.T);S.add+=smax(S.salt)<1?0.002:0.2;S.D=s;S.super=false;S.flash=performance.now();sUI()};
$('#sPour').onclick=()=>{S.add=S.D;sUI()};
$('#sReset').onclick=()=>{S.add=0;S.D=0;S.super=false;sUI()};
let SG=null;const ions=[];for(let i=0;i<90;i++)ions.push([Math.random(),Math.random(),Math.random()*6.3,Math.random()<.5]);
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);
 const bh=Math.min(h-70,320),bw=Math.min(bh*1.05,w*.5),bx=(w-bw)/2-30,by=h-bh-46,lv=by+bh*.22;SG={bx,by,bw,bh};
 const U=Math.max(0,S.add-S.D),f=clamp(S.D/Math.max(1,smax(S.salt)),0,1),sm=smax(S.salt)<1;
 X.fillStyle=alpha(C.fill,.10+.25*f);X.fillRect(bx,lv,bw,by+bh-lv);
 const n=Math.round(clamp(S.D/(sm?0.2:smax(S.salt))*90,0,90)),t=performance.now()/800;
 for(let i=0;i<n;i++){const [u,v,p,pl]=ions[i],x=bx+8+((u*(bw-16)+Math.sin(t+p)*14)%(bw-16)+(bw-16))%(bw-16),y=lv+8+((v*(by+bh-lv-30)+Math.cos(t*.8+p)*10)%(by+bh-lv-30)+(by+bh-lv-30))%(by+bh-lv-30);X.fillStyle=pl?C.accent:C.rose;X.beginPath();X.arc(x,y,3,0,7);X.fill()}
 const nc=Math.round(clamp(U/(sm?0.006:0.6),0,176)),fl=S.flash&&performance.now()-S.flash<900;X.fillStyle=fl?C.brass:C.ink;
 for(let i=0;i<nc;i++){const row=Math.floor(i/22),col=i%22,x=bx+bw/2+(col-10.5)*(bw-20)/22*Math.min(1,.4+row*.15)+((i*37)%7-3),y=by+bh-7-row*6;X.globalAlpha=.75;X.fillRect(x-3,y-3,6,6)}X.globalAlpha=1;
 if(S.super){tagD(X,tr('supersaturated: unstable','فوق مشبع: غير مستقر'),bx+bw/2,lv+24,C.bad,13,700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw-24)}
 X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx-6,by);X.lineTo(bx,by+4);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by+4);X.lineTo(bx+bw+6,by);X.stroke();
 X.strokeStyle=alpha(C.fill,.7);X.lineWidth=2;X.beginPath();X.moveTo(bx,lv);X.lineTo(bx+bw,lv);X.stroke();
 txtD(X,tr('100 g water',`${LRI('100 g')} ماء`),bx+bw-6,lv-6,C.muted,11,'right','alphabetic',500,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr',bw-8);
 X.fillStyle=mix(C.cold,C.hot,S.T/100);rrect(X,bx-14,by+bh+6,bw+28,12,5);X.fill();
 txtD(X,tr('hot plate','سخّان'),bx+bw/2,by+bh+34,C.muted,11,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw+20);
 const tx=bx+bw+50,t0=by,t1=by+bh-6,fr=T=>t1-T/100*(t1-t0-14);X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;rrect(X,tx-5,t0,10,t1-t0,5);X.fill();X.stroke();X.fillStyle=mix(C.cold,C.hot,S.T/100);X.beginPath();X.arc(tx,t1+4,10,0,7);X.fill();X.stroke();X.fillRect(tx-3,fr(S.T),6,t1-fr(S.T)+4);
 for(let T=0;T<=100;T+=20){txtD(X,String(T),tx-12,fr(T)+4,C.muted,10,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 txtD(X,S.T+' °C',tx+16,fr(S.T)+5,C.ink,13,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,SALTS[S.salt][0],bx+bw/2,by-10,C.ink,15,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}
function drawSG(){const c=$('#sg');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const sm=smax(S.salt)<1;
 const ym=sm?0.2:S.salt===3?800:S.salt===4?500:S.salt===2?250:80,L=52,R=110,T=26,B=30,pw=w-L-R,ph=h-T-B,sx=t=>L+t/100*pw,sy=v=>T+ph-v/ym*ph;
 const st=(x=>{const e=Math.pow(10,Math.floor(Math.log10(x))),f=x/e;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e})(ym/5);
 for(let v=0;v<=ym+1e-9;v+=st){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(v));X.lineTo(L+pw,sy(v));X.stroke();txtD(X,sm?fx(v,2):String(+v.toFixed(2)),L-6,sy(v)+4,C.muted,11,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 for(let t=0;t<=100;t+=20){X.strokeStyle=C.grid;X.beginPath();X.moveTo(sx(t),T);X.lineTo(sx(t),T+ph);X.stroke();txtD(X,String(t),sx(t),T+ph+15,C.muted,11,'center','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();
 txtD(X,tr('g per 100 g water',`${LRI('g')} لكل ${LRI('100 g')} ماء`),6,T-12,C.ink,11.5,'left','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr',w-24);
 txtD(X,'T (°C)',L+pw,T+ph+28,C.ink,11.5,'right','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
 X.save();X.beginPath();X.rect(L,T,pw,ph);X.clip();
 SALTS.forEach((s,i)=>{if((smax(i)<1)!==sm)return;const me=i===S.salt;X.strokeStyle=me?C.accent:alpha(C.muted,.5);X.lineWidth=me?3:1.5;X.beginPath();for(let t=0;t<=100;t+=2){const y=sy(solub(i,t));t?X.lineTo(sx(t),y):X.moveTo(sx(t),y)}X.stroke()});
 if(!sm){X.fillStyle=alpha(C.accent,.07);X.beginPath();X.moveTo(sx(0),sy(0));for(let t=0;t<=100;t+=2)X.lineTo(sx(t),sy(solub(S.salt,t)));X.lineTo(sx(100),sy(0));X.closePath();X.fill()}
 X.restore();
 const ly={};/* two names never on one line; the higher curve keeps the higher name */
 {let q=1e9;SALTS.map((s,i)=>[i,solub(i,100)]).filter(([i,v])=>(smax(i)<1)===sm&&v<=ym).sort((a,b)=>a[1]-b[1]).forEach(([i,v])=>ly[i]=q=Math.min(q-13,clamp(sy(v),T+6,T+ph)+4))}
 SALTS.forEach((s,i)=>{if((smax(i)<1)!==sm)return;const v=solub(i,100),me=i===S.salt,yl=ly[i]??clamp(sy(v),T+6,T+ph)+4;if(v<=ym)txtD(X,s[0],L+pw+6,yl,me?C.accent:C.muted,11.5,'left','alphabetic',me?700:500,'"IBM Plex Mono",monospace','ltr');else if(me){let t=0;while(t<100&&solub(i,t)<ym)t+=1;txtD(X,s[0],sx(t)+4,T+12,me?C.accent:C.muted,11.5,'left','alphabetic',me?700:500,'"IBM Plex Mono",monospace','ltr')}});
 X.font='600 11px '+(ar()?AR_FONT:'"IBM Plex Sans",sans-serif');const uw=X.measureText(tr('unsaturated (below the curve)','غير مشبع (أسفل المنحنى)')).width;/* stays left of the names of the curves */
 txtD(X,tr('unsaturated (below the curve)','غير مشبع (أسفل المنحنى)'),Math.min(sx(66),L+pw-uw/2-4),sy(sm?0.03:ym*.08),C.muted,11,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',pw*0.85);
 const x=sx(S.T),y=sy(Math.min(S.add,ym*1.02));X.strokeStyle=S.super?C.bad:C.ink;X.lineWidth=2.5;X.beginPath();X.arc(x,y,7,0,7);X.stroke();if(S.add>S.D+1e-6){X.setLineDash([3,3]);X.beginPath();X.moveTo(x,y);X.lineTo(x,sy(S.D));X.stroke();X.setLineDash([])}
 X.fillStyle=C.accent;X.beginPath();X.arc(x,sy(S.D),4.5,0,7);X.fill()}

/* =========================================================
   FREEZING POINT DEPRESSION / BOILING POINT ELEVATION
   ========================================================= */
const SV=[
 ['water',0,100,1.86,0.512,'الماء'],
 ['benzene',5.5,80.1,5.12,2.53,'البنزين'],
 ['carbon tetrachloride',-23.0,76.7,29.8,5.03,'رابع كلوريد الكربون'],
 ['ethanol',-114.1,78.5,1.99,1.22,'الإيثانول'],
 ['chloroform',-63.5,61.2,4.68,3.63,'الكلوروفورم']
];
const CS=[
 ['sugar (sucrose)',1,'السكر (السكروز)'],
 ['NaCl',2,'NaCl'],
 ['CaCl₂',3,'CaCl₂']
];
const CO={sv:0,cs:0,m:1};
function fillSvSelect(){
 const el=$('#cSv');if(!el)return;
 el.innerHTML=SV.map((s,i)=>`<option value="${i}">${ar()?`${s[5]} (تجمّد ${LRI(mns(s[1])+' °C')}، غليان ${LRI(s[2]+' °C')})`:`${s[0]} (f.p. ${mns(s[1])} °C, b.p. ${s[2]} °C)`}</option>`).join('');
 el.value=CO.sv;
}
$('#cSv').onchange=e=>{CO.sv=+e.target.value;cUI()};$('#cM').addEventListener('input',e=>{CO.m=+e.target.value;cUI()});
$$('[data-cs]').forEach(b=>b.onclick=()=>{CO.cs=+b.dataset.cs;segPick(b);cUI()});
function cUI(){const s=SV[CO.sv],i=CS[CO.cs][1],pm=i*CO.m,dF=s[3]*pm,dB=s[4]*pm;$('#cMo').textContent=fx(CO.m,2)+' m';$('#cPm').textContent=fx(pm,2)+' m';$('#cK').textContent=`${s[3]} / ${s[4]} °C/m`;
 $('#cF').textContent=`${mns(fx(s[1]-dF,2))} °C (−${fx(dF,2)})`;$('#cB').textContent=`${fx(s[2]+dB,2)} °C (+${fx(dB,2)})`;
 if(ar()){
  const unitName=CS[CO.cs][2]==='السكر (السكروز)'?'السكر':BDI(CS[CO.cs][0]);
  $('#cMsg').innerHTML=CO.m===0?'مذيب نقي. أضف بعض المذاب.':`تعطي كل وحدة من ${unitName} <b>${arPart(i)}</b>${i===2?` (${BDI('Na⁺')} و${BDI('Cl⁻')})`:i===3?` (${BDI('Ca²⁺')} و${BDI('2 Cl⁻')})`:' (السكر لا يتأين)'}. تعيق الجسيمات المذابة حركة جسيمات المذيب، لذلك يحتاج إلى برودة أكبر ليتجمّد وحرارة أعلى ليغلي.`;
 }else{
  $('#cMsg').innerHTML=CO.m===0?'Pure solvent. Add some solute.':`Each ${CS[CO.cs][0]} unit gives <b>${i} particle${i>1?'s':''}</b>${i===2?' (Na⁺ and Cl⁻)':i===3?' (Ca²⁺ and 2 Cl⁻)':' (sugar does not form ions)'}. The dissolved particles get in the way of the solvent: it must be colder to freeze and hotter to boil.`;
 }
 drawCC()}
const cp=[];for(let i=0;i<140;i++)cp.push([Math.random(),Math.random(),Math.random()*6.3]);
function drawCC(){const c=$('#cc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const s=SV[CO.sv],i=CS[CO.cs][1],pm=i*CO.m,wide=w>640;
 const bw=wide?Math.min(w*.42,(h-60)*1.1):w-40,low=!wide&&h<272,bh=wide?h-70:low?24:Math.max(30,h-58-104-50-30),bx=20,by=low?22:30,t=performance.now()/900;
 X.fillStyle=C.surface;X.fillRect(bx,by,bw,bh);X.strokeStyle=C.ink;X.lineWidth=3;X.strokeRect(bx,by,bw,bh);
 const nSolv=110,nSol=Math.round(CO.m*7)*i;for(let k=0;k<nSolv;k++){const [u,v,p]=cp[k%140],x=bx+8+((u*(bw-16)+Math.sin(t+p)*8)%(bw-16)+(bw-16))%(bw-16),y=by+8+((v*(bh-16)+Math.cos(t+p)*8)%(bh-16)+(bh-16))%(bh-16);X.fillStyle=alpha(C.fill,.55);X.beginPath();X.arc(x,y,4,0,7);X.fill()}
 for(let k=0;k<nSol;k++){const [u,v,p]=cp[(k*7+3)%140],x=bx+10+((u*(bw-20)*0.97+Math.cos(t*.7+p)*10+k*13)%(bw-20)+(bw-20))%(bw-20),y=by+10+((v*(bh-20)+Math.sin(t*.7+p)*10+k*7)%(bh-20)+(bh-20))%(bh-20);
  const pos=i===1?0:k%i===0?1:2;X.fillStyle=pos===0?C.brass:pos===1?C.rose:C.solid;X.beginPath();X.arc(x,y,i===1?7:5.5,0,7);X.fill()}
 const ccTitle=ar()?`${s[5]} + ${CS[CO.cs][2]==='السكر (السكروز)'?'السكر':LRI(CS[CO.cs][0])}`:`${s[0]} + ${CS[CO.cs][0]}`;
 txtD(X,ccTitle,bx+bw/2,by-(low?8:10),C.ink,13,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw);
 const scale=(x0,y0,ww,lab,T0,T1,col,dir)=>{const d=Math.max(Math.abs(T1-T0),0.01),span=Math.max(3,s[3]*9*1.1),lo=dir<0?T0-span:T0-span*.12,hi=dir<0?T0+span*.12:T0+span,sxx=T=>x0+(T-lo)/(hi-lo)*ww;
  txtD(X,lab,ar()?x0+ww:x0,y0-34,C.ink,15,ar()?'right':'left','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',ww);
  X.strokeStyle=C.muted;X.lineWidth=2;X.beginPath();X.moveTo(x0,y0);X.lineTo(x0+ww,y0);X.stroke();
  X.fillStyle=C.muted;X.beginPath();X.arc(sxx(T0),y0,6,0,7);X.fill();
  txtD(X,tr(`pure ${mns(fx(T0,1))} °C`,`نقي: ${LRI(mns(fx(T0,1))+' °C')}`),sxx(T0),y0+22,C.muted,11.5,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr',ww*0.55);
  X.fillStyle=col;X.beginPath();X.arc(sxx(T1),y0,7,0,7);X.fill();
  txtD(X,`${mns(fx(T1,2))} °C`,sxx(T1),y0-12,col,16,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
  if(d>0.01){X.strokeStyle=col;X.lineWidth=3;X.beginPath();X.moveTo(sxx(T0),y0+34);X.lineTo(sxx(T1),y0+34);X.stroke();txtD(X,`Δ = ${fx(d,2)} °C`,(sxx(T0)+sxx(T1))/2,y0+50,col,12,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}};
 const x0=wide?bx+bw+50:30,ww=wide?w-x0-30:w-60,flat=wide&&h<344,/* a phone held sideways */yb=flat?h-58:wide?by+bh*.62+40:h-(low?52:58),ya=flat?54+(h-228)*.3:wide?by+90:yb-(low?98:104);
 scale(x0,ya,ww,tr('Freezing point','درجة التجمّد'),s[1],s[1]-s[3]*pm,C.solid,-1);
 const spanB=Math.max(3,s[4]*9*1.1);const sb=(x0_,y0,ww_)=>{const T0=s[2],T1=s[2]+s[4]*pm,lo=T0-spanB*.12,hi=T0+spanB,sxx=T=>x0_+(T-lo)/(hi-lo)*ww_;
  txtD(X,tr('Boiling point','درجة الغليان'),ar()?x0_+ww_:x0_,y0-34,C.ink,15,ar()?'right':'left','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',ww_);
  X.strokeStyle=C.muted;X.lineWidth=2;X.beginPath();X.moveTo(x0_,y0);X.lineTo(x0_+ww_,y0);X.stroke();
  X.fillStyle=C.muted;X.beginPath();X.arc(sxx(T0),y0,6,0,7);X.fill();
  txtD(X,tr(`pure ${fx(T0,1)} °C`,`نقي: ${LRI(fx(T0,1)+' °C')}`),sxx(T0),y0+22,C.muted,11.5,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr',ww_*0.55);
  X.fillStyle=C.hot;X.beginPath();X.arc(sxx(T1),y0,7,0,7);X.fill();
  txtD(X,`${fx(T1,2)} °C`,sxx(T1),y0-12,C.hot,16,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
  if(T1-T0>0.01){X.strokeStyle=C.hot;X.lineWidth=3;X.beginPath();X.moveTo(sxx(T0),y0+34);X.lineTo(sxx(T1),y0+34);X.stroke();txtD(X,`Δ = ${fx(T1-T0,2)} °C`,(sxx(T0)+sxx(T1))/2,y0+50,C.hot,12,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}};
 sb(x0,yb,ww);
 if(wide){const ky=flat?h-16:by+bh-6,x0=flat?bx+(ar()?40:0):bx+bw+50;
  X.fillStyle=alpha(C.fill,.55);X.beginPath();X.arc(x0+6,ky,4,0,7);X.fill();
  txtD(X,tr('solvent','مذيب'),x0+16,ky+4,C.muted,11,'left','alphabetic',500,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr');
  if(i===1){X.fillStyle=C.brass;X.beginPath();X.arc(x0+86,ky,6,0,7);X.fill();txtD(X,tr('sugar molecule','جزيء سكر'),x0+96,ky+4,C.muted,11,'left','alphabetic',500,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr')}
  else{X.fillStyle=C.rose;X.beginPath();X.arc(x0+86,ky,5,0,7);X.fill();txtD(X,i===2?'Na⁺':'Ca²⁺',x0+96,ky+4,C.muted,11,'left','alphabetic',500,'"IBM Plex Mono",monospace','ltr');X.fillStyle=C.solid;X.beginPath();X.arc(x0+146,ky,5,0,7);X.fill();txtD(X,'Cl⁻',x0+156,ky+4,C.muted,11,'left','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}}}

/* =========================================================
   MIXTURES: Tyndall effect, settling, filtering
   ========================================================= */
const M={torch:false,settle:0,filt:false,anim:null};
const MX=[
 ['Solution','salt water','ions and small molecules, < 1 nm',0,0,'محلول','ماء مالح','أيونات وجزيئات صغيرة، أصغر من 1 nm'],
 ['Colloid','diluted milk','1–1000 nm',1,0,'غروي','حليب مخفّف','1–1000 nm'],
 ['Suspension','muddy water','> 1000 nm',2,1,'معلّق','ماء عكر','أكبر من 1000 nm']
];
function mUI(){$('#mTorch').textContent=M.torch?tr('Torch off','إطفاء المصباح'):tr('Torch on','تشغيل المصباح');const s=M.settle>.95,f=M.filt;
 if(ar()){
  $('#mMsg').innerHTML=(M.torch?'<b>المصباح يعمل:</b> يظهر الشعاع في الغروي والمعلّق لأن جسيماتهما تشتّت الضوء (تأثير تندال). أما جسيمات المحلول فصغيرة جدًا فلا يظهر الشعاع فيه. ':'شغّل المصباح وراقب الشعاع. ')+(s?'<b>بعد الانتظار:</b> يترسب المعلّق وحده، بينما تبقى جسيمات الغروي منتشرة (الحركة البراونية). ':'')+(f?'<b>الترشيح:</b> تحتجز ورقة الترشيح جسيمات المعلّق، بينما تمرّ جسيمات الغروي والمحلول.':'');
  $('#mTbl').innerHTML=MX.map(m=>`<div><b>${m[5]}</b> (${m[6]}): ${m[7].replace(/1–1000 nm|1000 nm|1 nm/g,x=>BDI(x))}</div>`).join('');
 }else{
  $('#mMsg').innerHTML=(M.torch?'<b>Torch on:</b> the beam shows in the colloid and the suspension because their particles scatter light (the Tyndall effect). The solution’s particles are too small, so the beam is invisible in it. ':'Turn on the torch and look at the beam. ')+(s?'<b>After standing:</b> only the suspension settles; the colloid’s particles stay spread out (Brownian motion). ':'')+(f?'<b>Filtering:</b> the filter paper catches the suspension’s particles. Colloid and solution particles pass through.':'');
  $('#mTbl').innerHTML=MX.map(m=>`<div><b>${m[0]}</b> (${m[1]}): ${m[2]}</div>`).join('');
 }
 drawMC()}
$('#mTorch').onclick=()=>{M.torch=!M.torch;mUI()};$('#mWait').onclick=()=>{M.anim='settle'};$('#mFilt').onclick=()=>{M.filt=true;mUI()};$('#mReset').onclick=()=>{M.settle=0;M.filt=false;M.anim=null;mUI()};
const mp=[];for(let i=0;i<120;i++)mp.push([Math.random(),Math.random(),Math.random()*6.3]);
function drawMC(){const c=$('#mc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const t=performance.now()/700;
 const gap=w*.04,bw=Math.min((w-60-gap*2)/3*.8,170),bh=Math.min(h*.6,300),tot=bw*3+gap*2+70,ox=Math.max(10,(w-tot)/2)+70,by=Math.max(h*.18,50),/* room for the two lines of words above */lv=by+bh*.15;
 const beamY=lv+(by+bh-lv)*.45;
 if(M.torch){X.fillStyle=C.ink;rrect(X,ox-70,beamY-12,48,24,5);X.fill();X.fillStyle=C.brass;X.fillRect(ox-24,beamY-9,6,18)}
 else{X.fillStyle=C.muted;rrect(X,ox-70,beamY-12,48,24,5);X.fill()}
 txtD(X,tr('torch','مصباح'),ox-46,beamY+30,C.muted,11,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',52);
 MX.forEach((m,k)=>{const x=ox+k*(bw+gap),filtered=M.filt&&k===2,set=k===2?M.settle:0;
  X.fillStyle=k===0?alpha(C.fill,.10):k===1?'rgba(235,235,225,.75)':filtered?alpha(C.fill,.10):`rgba(150,110,60,${.55*(1-set*.85)})`;X.fillRect(x,lv,bw,by+bh-lv);
  if(k===1){X.fillStyle=isDark()?'rgba(250,250,240,.25)':'rgba(255,255,255,.4)';X.fillRect(x,lv,bw,by+bh-lv)}
  if(k===2&&!filtered){X.fillStyle='rgb(120,85,45)';X.fillRect(x,by+bh-set*22,bw,set*22);for(let i=0;i<Math.round(60*(1-set));i++){const [u,v,p]=mp[i];X.fillStyle='rgb(110,80,40)';X.beginPath();X.arc(x+4+u*(bw-8)+Math.sin(t+p)*2,lv+4+v*(by+bh-lv-8)*(1-set*.6)+set*(by+bh-lv)*.55,3,0,7);X.fill()}}
  if(k===1){for(let i=0;i<70;i++){const [u,v,p]=mp[i];X.fillStyle=isDark()?'rgba(255,255,255,.65)':'rgba(170,165,150,.8)';X.beginPath();X.arc(x+4+u*(bw-8)+Math.sin(t*1.7+p)*3,lv+4+v*(by+bh-lv-8)+Math.cos(t*1.9+p)*3,1.6,0,7);X.fill()}}
  if(M.torch){const vis=k===0?0:k===1?.55:filtered?0:.45*(1-set*.7);X.fillStyle=`rgba(255,210,80,${vis})`;X.beginPath();X.moveTo(x,beamY-8-k*1.5);X.lineTo(x+bw,beamY-9-k*1.5-2);X.lineTo(x+bw,beamY+9+k*1.5+2);X.lineTo(x,beamY+8+k*1.5);X.closePath();X.fill()}
  X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(x,by);X.lineTo(x,by+bh);X.lineTo(x+bw,by+bh);X.lineTo(x+bw,by);X.stroke();
  txtD(X,ar()?m[5]:m[0],x+bw/2,by-28,C.ink,15,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw+10);
  txtD(X,filtered?tr(m[1]+' (filtered)',m[6]+' (مُرشَّح)'):tr(m[1],m[6]),x+bw/2,by-10,C.muted,12,'center','alphabetic',500,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw+12);
  if(M.filt){txtD(X,k===2?tr('particles caught','تُحتجز الجسيمات'):tr('passes through','يمرّ عبر الورقة'),x+bw/2,by+bh+22,k===2?C.bad:C.ok,12,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw+2)}});
 if(M.torch){X.fillStyle='rgba(255,210,80,.12)';X.fillRect(ox-18,beamY-8,(bw+gap)*3,16)}}

/* =========================================================
   EXERCISE
   ========================================================= */
const SOL=[
 ['NaCl',58.44,'NaCl'],
 ['glucose, C₆H₁₂O₆',180.16,'الجلوكوز، C₆H₁₂O₆'],
 ['sucrose, C₁₂H₂₂O₁₁',342.30,'السكروز، C₁₂H₂₂O₁₁'],
 ['KCl',74.55,'KCl'],
 ['CaCl₂',110.98,'CaCl₂'],
 ['NaOH',40.00,'NaOH'],
 ['KNO₃',101.10,'KNO₃']
];
const EXEG=[
 {k:'conc',v:{type:'pm',sol:'0',ms:'3.6',mv:'100.0'},
  s:'An aquarium holds 3.6 g of NaCl dissolved in 100.0 g of water. What is the percent by mass of NaCl?',
  sAr:`يحتوي حوض أسماك على ${BDI('3.6 g')} من ${BDI('NaCl')} مذابة في ${BDI('100.0 g')} من الماء. ما النسبة المئوية بالكتلة لكلوريد الصوديوم (${BDI('NaCl')})؟`},
 {k:'conc',v:{type:'M',sol:'1',ms:'5.10',mv:'100.5'},
  s:'An IV solution contains 5.10 g of glucose (C₆H₁₂O₆) in 100.5 mL of solution. What is its molarity?',
  sAr:`يحتوي محلول وريدي على ${BDI('5.10 g')} من الجلوكوز (${BDI('C₆H₁₂O₆')}) في ${BDI('100.5 mL')} من المحلول. ما مولاريته؟`},
 {k:'conc',v:{type:'dil',M1:'2.00',M2:'0.300',V2:'0.50'},
  s:'How many litres of 2.00 M CaCl₂ stock solution do you need to make 0.50 L of 0.300 M CaCl₂?',
  sAr:`كم لترًا من محلول ${BDI('CaCl₂')} المركّز (${BDI('2.00 M')}) تحتاج لتحضير ${BDI('0.50 L')} من محلول ${BDI('CaCl₂')} بتركيز ${BDI('0.300 M')}؟`},
 {k:'conc',v:{type:'m',sol:'0',ms:'4.5',mv:'100.0'},
  s:'4.5 g of NaCl is dissolved in 100.0 g of water. What is the molality?',
  sAr:`أُذيبت ${BDI('4.5 g')} من ${BDI('NaCl')} في ${BDI('100.0 g')} من الماء. ما المولالية؟`},
 {k:'henry',v:{S1:'0.85',P1:'4.0',P2:'1.0'},
  s:'A gas has a solubility of 0.85 g/L at 4.0 atm. What is its solubility at 1.0 atm at the same temperature?',
  sAr:`ذائبية غاز تساوي ${BDI('0.85 g/L')} عند ${BDI('4.0 atm')}. ما ذائبيته عند ${BDI('1.0 atm')} عند درجة الحرارة نفسها؟`},
 {k:'coll',v:{sv:'0',cs:'1',m:'0.029'},
  s:'A solution is 0.029 m NaCl in water. Find the boiling point elevation and the freezing point depression.',
  sAr:`محلول تركيزه ${BDI('0.029 m')} من ${BDI('NaCl')} في الماء. أوجد الارتفاع في درجة الغليان والانخفاض في درجة التجمّد.`},
 {k:'solub',v:{salt:'0',T:'60',g:'50'},
  s:'50 g of KCl is stirred into 100 g of water at 60 °C. Does it all dissolve? If not, how much is left?',
  sAr:`حُرّكت ${BDI('50 g')} من ${BDI('KCl')} في ${BDI('100 g')} من الماء عند ${BDI('60 °C')}. هل يذوب جميعه؟ وإذا لم يذب، كم يتبقى منه؟`}
];
let exk='conc';const ex={v:{},story:null,storyAr:null};
function exBuild(){const v=ex.v;let h='';
 const sel=(k,opts)=>`<select data-v="${k}">${opts.map(([val,lab])=>`<option value="${val}"${String(v[k])===String(val)?' selected':''}>${lab}</option>`).join('')}</select>`;
 const inp=(k,l)=>`<label><span>${l}</span><input data-v="${k}" inputmode="decimal" value="${v[k]??''}"></label>`;
 if(exk==='conc'){
  h=`<label>${tr('Find','أوجد')}${sel('type',[['pm',tr('percent by mass','النسبة المئوية بالكتلة')],['M',tr('molarity (M)','المولارية (M)')],['m',tr('molality (m)','المولالية (m)')],['dil',tr('dilution volume V₁','حجم التخفيف V₁')]])}</label>`;
  if(v.type==='dil')h+=inp('M1',ar()?`مولارية المحلول المركّز ${BDI('M₁ (M)')}`:'Stock molarity M₁ (M)')+inp('M2',ar()?`المولارية الجديدة ${BDI('M₂ (M)')}`:'New molarity M₂ (M)')+inp('V2',ar()?`الحجم الجديد ${BDI('V₂ (L)')}`:'New volume V₂ (L)');
  else h+=(v.type==='pm'?'':`<label>${tr('Solute','المذاب')}${sel('sol',SOL.map((s,i)=>[i,ar()?`${s[2].replace(/C₆H₁₂O₆|C₁₂H₂₂O₁₁|NaCl|KCl|CaCl₂|NaOH|KNO₃/g,x=>LRI(x))} (${LRI(s[1]+' g/mol')})`:`${s[0]} (${s[1]} g/mol)`]))}</label>`)+inp('ms',ar()?`كتلة المذاب (${BDI('g')})`:'Mass of solute (g)')+inp('mv',v.type==='M'?(ar()?`حجم المحلول (${BDI('mL')})`:'Volume of solution (mL)'):(ar()?`كتلة الماء (${BDI('g')})`:'Mass of water (g)'));
 }
 if(exk==='henry')h=inp('S1',ar()?`الذائبية ${BDI('S₁ (g/L)')}`:'Solubility S₁ (g/L)')+inp('P1',ar()?`الضغط ${BDI('P₁ (atm)')}`:'Pressure P₁ (atm)')+inp('P2',ar()?`الضغط ${BDI('P₂ (atm)')}`:'Pressure P₂ (atm)');
 if(exk==='coll')h=`<label>${tr('Solvent','المذيب')}${sel('sv',SV.map((s,i)=>[i,ar()?s[5]:s[0]]))}</label><label>${tr('Solute','المذاب')}${sel('cs',CS.map((s,i)=>[i,ar()?`${s[2]==='السكر (السكروز)'?s[2]:LRI(s[0])} (${LRI('i = '+s[1])})`:`${s[0]} (i = ${s[1]})`]))}</label>`+inp('m',ar()?`المولالية (${BDI('m')})`:'Molality (m)');
 if(exk==='solub')h=`<label>${tr('Solute','المذاب')}${sel('salt',SALTS.map((s,i)=>[i,ar()?`${LRI(s[0])}، ${s[4]}`:`${s[0]}, ${s[1]}`]))}</label>`+inp('T',ar()?`درجة الحرارة (${BDI('°C')})`:'Temperature (°C)')+inp('g',ar()?`الكتلة المضافة إلى ${BDI('100 g')} ماء (${BDI('g')})`:'Mass added to 100 g water (g)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;ex.storyAr=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],N=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='conc'){if(v.type==='dil'){const M1=N('M1'),M2=N('M2'),V2=N('V2');if(!bad.length&&M2>=M1)bad.push('M2');if(!bad.length)r={M1,M2,V2,X:M2*V2/M1}}
  else{const ms=N('ms'),mv=N('mv'),Mm=SOL[+v.sol||0][1];if(!bad.length){const n=ms/Mm;r={ms,mv,Mm,n,X:v.type==='pm'?ms/(ms+mv)*100:v.type==='M'?n/(mv/1000):n/(mv/1000)}}}}
 if(exk==='henry'){const S1=N('S1'),P1=N('P1'),P2=N('P2');if(!bad.length)r={X:S1*P2/P1}}
 if(exk==='coll'){const m=N('m');if(!bad.length){const s=SV[+v.sv],i=CS[+v.cs][1];r={s,i,m,pm:i*m,dF:s[3]*i*m,dB:s[4]*i*m}}}
 if(exk==='solub'){const T=num(v.T),g=N('g');if(!(T>=0&&T<=100))bad.push('T');if(!bad.length){const S_=solub(+v.salt,T);r={T,g,S:S_,left:Math.max(0,g-S_)}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').innerHTML=ar()?`اكتب رقمًا موجبًا في كل مربع أحمر (درجة الحرارة بين ${BDI('0–100 °C')}؛ وفي التخفيف يجب أن تكون ${BDI('M₂')} أصغر من ${BDI('M₁')}).`:'Type a positive number in each red box (temperature 0–100 °C; for a dilution M₂ must be smaller than M₁).';$('#exText').innerHTML='';return null}
 $('#exMsg').textContent=tr('Ready. Press “Solve it in the lab” to work through it.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 if(ex.story){$('#exText').innerHTML=ar()?(ex.storyAr||ex.story):ex.story;return r}
 const v=ex.v;
 if(ar()){
  const sn=BDI(SOL[+v.sol||0][2].split('، ')[0]);
  $('#exText').innerHTML=exk==='conc'?(v.type==='dil'?`كم لترًا من محلول مركّز تركيزه ${BDI(v.M1+' M')} يلزم لتحضير ${BDI(v.V2+' L')} من محلول تركيزه ${BDI(v.M2+' M')}؟`:v.type==='pm'?`أُذيبت ${BDI(v.ms+' g')} من المذاب في ${BDI(v.mv+' g')} من الماء. ما النسبة المئوية بالكتلة؟`:v.type==='M'?`أُذيبت ${BDI(v.ms+' g')} من ${sn} لتحضير ${BDI(v.mv+' mL')} من المحلول. ما المولارية؟`:`أُذيبت ${BDI(v.ms+' g')} من ${sn} في ${BDI(v.mv+' g')} من الماء. ما المولالية؟`)
   :exk==='henry'?`ذائبية غاز تساوي ${BDI(v.S1+' g/L')} عند ${BDI(v.P1+' atm')}. ما ذائبيته عند ${BDI(v.P2+' atm')} ودرجة الحرارة نفسها؟`
   :exk==='coll'?`محلول تركيزه ${BDI(v.m+' m')} من ${CS[+v.cs][2]==='السكر (السكروز)'?'السكر':BDI(CS[+v.cs][0])} في ${SV[+v.sv][5]}. أوجد درجتَي التجمّد والغليان الجديدتين.`
   :`أُضيفت ${BDI(v.g+' g')} من ${SALTS[+v.salt][4]} إلى ${BDI('100 g')} من الماء عند ${BDI(v.T+' °C')}. هل يذوب جميعه؟`;
 }else{
  const sn=SOL[+v.sol||0][0];
  $('#exText').innerHTML=exk==='conc'?(v.type==='dil'?`How many litres of ${v.M1} M stock solution make ${v.V2} L of ${v.M2} M solution?`:v.type==='pm'?`${v.ms} g of solute is dissolved in ${v.mv} g of water. What is the percent by mass?`:v.type==='M'?`${v.ms} g of ${sn} is dissolved to make ${v.mv} mL of solution. What is the molarity?`:`${v.ms} g of ${sn} is dissolved in ${v.mv} g of water. What is the molality?`)
   :exk==='henry'?`A gas dissolves ${v.S1} g/L at ${v.P1} atm. What is its solubility at ${v.P2} atm and the same temperature?`
   :exk==='coll'?`A ${v.m} m solution of ${CS[+v.cs][0]} in ${SV[+v.sv][0]}. Find the new freezing and boiling points.`
   :`${v.g} g of ${SALTS[+v.salt][1]} is added to 100 g of water at ${v.T} °C. Does it all dissolve?`;
 }
 return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;ex.storyAr=d.sAr;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent=tr('Fix the red box first.','صحّح المربع الأحمر أولًا.');return}tourGoL(exSteps(r))};
function exSteps(r){const v=ex.v,S=[];
 if(exk==='conc'){
  if(v.type==='dil'){
   S.push({title:tr('Dilution','التخفيف'),html:tr('<p>Adding water does not change the moles of solute, so moles before = moles after:</p>','<p>إضافة الماء لا تغيّر عدد مولات المذاب، إذن عدد المولات قبل التخفيف يساوي عددها بعده:</p>')+calcLtr('M₁V₁ = M₂V₂')});
   S.push({title:tr('Rearrange and substitute','رتّب المعادلة وعوّض'),html:calcLtr(`V₁ = M₂V₂ ÷ M₁\nV₁ = ${v.M2} M × ${v.V2} L ÷ ${v.M1} M\nV₁ = ${sf(r.X,2)} L = ${sf(r.X*1000,2)} mL`)});
   S.push({title:tr('Your answer','إجابتك'),html:calcLtr(`V₁ = ${sf(r.X,2)} L`)+(ar()?`<p>قس ${BDI(sf(r.X*1000,2)+' mL')} من المحلول المركّز في دورق حجمي سعته ${BDI(v.V2+' L')} وأضف الماء حتى العلامة.</p>`:`<p>Measure ${sf(r.X*1000,2)} mL of stock into a ${v.V2} L volumetric flask and add water to the mark.</p>`)});return S;
  }
  if(v.type==='pm'){
   S.push({title:tr('Percent by mass','النسبة المئوية بالكتلة'),
    html:(ar()?calcRtl(`النسبة المئوية بالكتلة = (كتلة المذاب ÷ كتلة المحلول)\u00a0${BDI('× 100')}`)+'<p>كتلة المحلول = كتلة المذاب + كتلة المذيب.</p>'
     :calcLtr('percent by mass = mass of solute ÷ mass of solution × 100')+'<p>The solution is solute + solvent.</p>')});
   S.push({title:tr('Substitute','عوّض'),
    html:ar()?calcRtl(`كتلة المحلول = ${BDI(`${v.ms} g + ${v.mv} g = ${sf(r.ms+r.mv,4)} g`)}<br>النسبة = ${BDI(`${v.ms} ÷ ${sf(r.ms+r.mv,4)} × 100`)}<br>النسبة = ${BDI(`${sf(r.X,2)} %`)}`)
     :calcLtr(`mass of solution = ${v.ms} g + ${v.mv} g = ${sf(r.ms+r.mv,4)} g\npercent = ${v.ms} ÷ ${sf(r.ms+r.mv,4)} × 100\npercent = ${sf(r.X,2)} %`)});
   S.push({title:tr('Your answer','إجابتك'),html:ar()?calcRtl(`${BDI(sf(r.X,2)+' %')} بالكتلة`):calcLtr(`${sf(r.X,2)} % by mass`)});return S;
  }
  const nm=ar()?SOL[+v.sol][2].split('، ')[0]:SOL[+v.sol][0];
  S.push({title:tr('1 · Moles of solute','1 · مولات المذاب'),html:calcLtr(`n = m ÷ M = ${v.ms} g ÷ ${r.Mm} g/mol = ${sf(r.n,3)} mol`)});
  if(v.type==='M')S.push({title:tr('2 · Molarity','2 · المولارية'),html:calcLtr(`V = ${v.mv} mL ÷ 1000 = ${sf(r.mv/1000,4)} L\nM = n ÷ V = ${sf(r.n,3)} mol ÷ ${sf(r.mv/1000,4)} L\nM = ${sf(r.X,3)} mol/L`)+tr('<p>Molarity uses litres of <b>solution</b>.</p>','<p>تستخدم المولارية عدد لترات <b>المحلول</b>.</p>')});
  else S.push({title:tr('2 · Molality','2 · المولالية'),
   html:(ar()?calcRtl(`كتلة الماء = ${BDI(`${v.mv} g ÷ 1000 = ${sf(r.mv/1000,4)} kg`)}<br>${BDI('m')} = ${BDI('n')} ÷ كتلة المذيب (${BDI('kg')}) = ${BDI(`${sf(r.n,3)} ÷ ${sf(r.mv/1000,4)}`)}<br>${BDI(`m = ${sf(r.X,3)} mol/kg`)}`)
    :calcLtr(`mass of water = ${v.mv} g ÷ 1000 = ${sf(r.mv/1000,4)} kg\nm = n ÷ kg of solvent = ${sf(r.n,3)} ÷ ${sf(r.mv/1000,4)}\nm = ${sf(r.X,3)} mol/kg`))
    +tr('<p>Molality uses kilograms of <b>solvent</b>.</p>','<p>تستخدم المولالية عدد كيلوغرامات <b>المذيب</b>.</p>')});
  S.push({title:tr('Your answer','إجابتك'),html:ar()?calcRtl(`${BDI(v.type==='M'?sf(r.X,3)+' M':sf(r.X,2)+' m')} ${BDI(nm)}`):calcLtr(`${v.type==='M'?sf(r.X,3)+' M':sf(r.X,2)+' m'} ${nm}`)});return S;
 }
 if(exk==='henry')return [
  {title:tr('Henry’s law','قانون هنري'),html:tr('<p>At a constant temperature, the solubility of a gas is proportional to the pressure of the gas above the liquid:</p>','<p>عند درجة حرارة ثابتة، تتناسب ذائبية الغاز طرديًا مع ضغط الغاز فوق السائل:</p>')+calcLtr('S₁ ÷ P₁ = S₂ ÷ P₂')},
  {title:tr('Rearrange and substitute','رتّب المعادلة وعوّض'),html:calcLtr(`S₂ = S₁ × P₂ ÷ P₁\nS₂ = ${v.S1} g/L × ${v.P2} atm ÷ ${v.P1} atm\nS₂ = ${sf(r.X,2)} g/L`)},
  {title:tr('Your answer','إجابتك'),html:calcLtr(`S₂ = ${sf(r.X,2)} g/L`)+`<p>${+v.P2<+v.P1?tr('Lower pressure, less gas dissolves: that is why a soda fizzes when you open it.','ضغط أقل يعني ذوبان غاز أقل: لهذا يفور المشروب الغازي عند فتحه.'):tr('Higher pressure pushes more gas into the liquid.','الضغط الأعلى يدفع المزيد من الغاز للذوبان في السائل.')}</p>`}];
 if(exk==='coll'){const fits=r.m<=3;
  S.push({title:tr('Count the particles','احسب عدد الجسيمات'),
   html:ar()?`<p>يعطي ${CS[+v.cs][2]==='السكر (السكروز)'?'السكر':BDI(CS[+v.cs][0])} <b>${arPart(r.i)}</b> (${BDI('i = '+r.i)}) لكل وحدة.</p>`+calcRtl(`مولالية الجسيمات = ${BDI(`i × m = ${r.i} × ${v.m} = ${sf(r.pm,3)} m`)}`)
    :`<p>${CS[+v.cs][0]} gives <b>i = ${r.i}</b> particle${r.i>1?'s':''} per unit.</p>`+calcLtr(`particle molality = i × m = ${r.i} × ${v.m} = ${sf(r.pm,3)} m`)});
  if(fits)S.push({el:'#cc',title:tr('In the lab','في المختبر'),
   html:ar()?`<p>يُظهر المختبر ${r.s[5]} مع ${BDI(v.m+' m')} من ${CS[+v.cs][2]==='السكر (السكروز)'?'السكر':BDI(CS[+v.cs][0])}.</p>`:`<p>The lab shows ${r.s[0]} with ${v.m} m ${CS[+v.cs][0]}.</p>`,
   onShow:()=>{go('coll');CO.sv=+v.sv;CO.cs=+v.cs;CO.m=r.m;$('#cSv').value=CO.sv;$('#cM').value=CO.m;segPick($(`[data-cs="${CO.cs}"]`));cUI()}});
  S.push({title:tr('Boiling point elevation','الارتفاع في درجة الغليان'),
   html:ar()?calcRtl(`${BDI(`ΔT(b) = K(b) × i·m = ${r.s[4]} × ${sf(r.pm,3)}`)}<br>${BDI(`ΔT(b) = ${sf(r.dB,2)} °C`)}<br>درجة الغليان الجديدة = ${BDI(`${r.s[2]} + ${sf(r.dB,2)} = ${fx(r.s[2]+r.dB,2)} °C`)}`)
    :calcLtr(`ΔT(b) = K(b) × i·m = ${r.s[4]} × ${sf(r.pm,3)}\nΔT(b) = ${sf(r.dB,2)} °C\nnew boiling point = ${r.s[2]} + ${sf(r.dB,2)} = ${fx(r.s[2]+r.dB,2)} °C`)});
  S.push({title:tr('Freezing point depression','الانخفاض في درجة التجمّد'),
   html:ar()?calcRtl(`${BDI(`ΔT(f) = K(f) × i·m = ${r.s[3]} × ${sf(r.pm,3)}`)}<br>${BDI(`ΔT(f) = ${sf(r.dF,2)} °C`)}<br>درجة التجمّد الجديدة = ${BDI(`${mns(r.s[1])} − ${sf(r.dF,2)} = ${mns(fx(r.s[1]-r.dF,2))} °C`)}`)
    :calcLtr(`ΔT(f) = K(f) × i·m = ${r.s[3]} × ${sf(r.pm,3)}\nΔT(f) = ${sf(r.dF,2)} °C\nnew freezing point = ${mns(r.s[1])} − ${sf(r.dF,2)} = ${mns(fx(r.s[1]-r.dF,2))} °C`)});
  S.push({title:tr('Your answer','إجابتك'),html:calcLtr(`ΔT(b) = ${sf(r.dB,2)} °C    ΔT(f) = ${sf(r.dF,2)} °C`)});return S;
 }
 const sname=ar()?SALTS[+v.salt][4]:SALTS[+v.salt][1];
 S.push({title:tr('Read the solubility curve','اقرأ منحنى الذائبية'),
  html:ar()?`<p>عند ${BDI(v.T+' °C')}، يمكن أن يُذيب ${BDI('100 g')} من الماء <b>${BDI(gfmt(r.S)+' g')}</b> من ${sname}.</p>`
   :`<p>At ${v.T} °C, 100 g of water can hold <b>${gfmt(r.S)} g</b> of ${sname}.</p>`});
 S.push({el:'#sAdd5',title:tr('Do it in the lab','نفّذه في المختبر'),
  html:ar()?`<p>يضع المختبر ${BDI(v.g+' g')} من ${sname} في ${BDI('100 g')} من الماء عند ${BDI(v.T+' °C')}.</p>`
   :`<p>The lab puts ${v.g} g of ${sname} into 100 g of water at ${v.T} °C.</p>`,
  onShow:()=>{go('sol');S_set(+v.salt,r.T,r.g)}});
 S.push({title:tr('Your answer','إجابتك'),
  html:ar()?calcRtl(r.left>0?`${BDI(`${v.g} g − ${gfmt(r.S)} g = ${gfmt(r.left)} g`)} تبقى دون ذوبان<br>المحلول مشبع.`:`${BDI(`${v.g} g < ${gfmt(r.S)} g`)}: يذوب جميعه<br>المحلول غير مشبع (يتسع لـ ${BDI(gfmt(r.S-r.g)+' g')} إضافية).`)
   :calcLtr(r.left>0?`${v.g} g − ${gfmt(r.S)} g = ${gfmt(r.left)} g stays undissolved\nThe solution is saturated.`:`${v.g} g < ${gfmt(r.S)} g: it all dissolves\nThe solution is unsaturated (room for ${gfmt(r.S-r.g)} g more).`)});return S}
function S_set(i,T,g){S.salt=i;$('#sSalt').value=i;S.T=Math.round(T);$('#sT').value=S.T;S.add=g;S.D=0;S.super=false;sMix();sUI()}

/* =========================================================
   CHALLENGE
   ========================================================= */
const uniqVals=(right,wr,unit,f=sf)=>{const s=[right,...wr].map(x=>f(x)+unit),o=[];s.forEach(x=>{if(!o.includes(x))o.push(x)});let k=1;while(o.length<4){const x=f(right*(1+.37*k++))+unit;if(!o.includes(x))o.push(x)}return o.slice(0,4)};
const CONCEPT=[
 [['Which mixture shows the Tyndall effect?','أي خليط يُظهر تأثير تندال؟'],
  [['Milk diluted with water','Salt water','Sugar water','Air'],['حليب مخفّف بالماء','ماء مالح','ماء وسكر','هواء']],
  ['Milk is a colloid: its particles are big enough to scatter light.','الحليب غروي: جسيماته كبيرة بما يكفي لتشتيت الضوء.']],
 [['What happens to the solubility of a gas in water when the water is heated?','ماذا يحدث لذائبية غاز في الماء عند تسخين الماء؟'],
  [['It decreases','It increases','It stays the same','It doubles every 10 °C'],['تقلّ','تزداد','تبقى ثابتة',`تتضاعف كل ${LRI('10 °C')}`]],
  ['Gas particles have more kinetic energy and escape the liquid.','تمتلك جسيمات الغاز طاقة حركية أكبر فتفلت من السائل.']],
 [['Which does NOT make a solid dissolve faster?','أي مما يلي لا يُسرّع ذوبان مادة صلبة؟'],
  [['Using a bigger piece','Stirring','Heating','Crushing it into powder'],['استخدام قطعة أكبر','التحريك','التسخين','طحنها إلى مسحوق']],
  ['A bigger piece has less surface area per gram, so it dissolves more slowly.','القطعة الأكبر لها مساحة سطح أقل لكل غرام، لذا تذوب ببطء أكبر.']],
 [['“Like dissolves like” means…','عبارة «المتشابه يذيب المتشابه» تعني أن…'],
  [['polar solvents dissolve polar and ionic solutes','all solids dissolve in water','oil dissolves in water','heavy solutes dissolve in heavy solvents'],['المذيبات القطبية تُذيب المذابات القطبية والأيونية','جميع المواد الصلبة تذوب في الماء','الزيت يذوب في الماء','المذابات الثقيلة تذوب في المذيبات الثقيلة']],
  ['Water (polar) dissolves NaCl and sugar; oil (non-polar) dissolves in hexane.',`الماء (قطبي) يُذيب ${LRI('NaCl')} والسكر؛ والزيت (غير قطبي) يذوب في الهكسان.`]],
 [['A seed crystal is added to a solution and a lot of crystals form at once. The solution was…','أُضيفت بلورة صغيرة (نواة تبلور) إلى محلول فتكوّنت بلورات كثيرة دفعة واحدة. كان المحلول…'],
  [['supersaturated','unsaturated','saturated','a suspension'],['فوق مشبع','غير مشبع','مشبع','معلّق']],
  ['Only a supersaturated solution holds extra solute that can come out on the seed.','المحلول فوق المشبع وحده يحتوي على مذاب زائد يمكن أن يتبلور على نواة التبلور.']],
 [['Which solution has the lowest freezing point?','أي محلول له أدنى درجة تجمّد؟'],
  [['1 m CaCl₂','1 m NaCl','1 m sugar','pure water'],[LRI('1 m CaCl₂'),LRI('1 m NaCl'),`${LRI('1 m')} سكر`,'ماء نقي']],
  ['CaCl₂ gives 3 particles per unit: the biggest particle molality.',`يعطي ${LRI('CaCl₂')} ثلاثة جسيمات لكل وحدة صيغة: أعلى مولالية للجسيمات.`]],
 [['Molality is moles of solute per…','المولالية هي عدد مولات المذاب لكل…'],
  [['kilogram of solvent','litre of solution','litre of solvent','kilogram of solution'],['كيلوغرام من المذيب','لتر من المحلول','لتر من المذيب','كيلوغرام من المحلول']],
  ['Molality (m) uses the mass of the solvent; molarity (M) uses the volume of the solution.',`تستخدم المولالية (${LRI('m')}) كتلة المذيب، وتستخدم المولارية (${LRI('M')}) حجم المحلول.`]],
 [['Which is a suspension?','أي مما يلي يُعد معلّقًا؟'],
  [['Muddy water','Fog','Vinegar','Brass'],['ماء عكر','ضباب','خلّ','نحاس أصفر']],
  ['Mud particles are large enough to settle and be filtered. Fog is a colloid; vinegar and brass are solutions.','جسيمات الطين كبيرة بما يكفي لتترسب وتُرشَّح. الضباب غروي؛ والخل والنحاس الأصفر محلولان.']],
 [['Why is salt spread on icy roads?','لماذا يُنثر الملح على الطرق المتجمدة؟'],
  [['It lowers the freezing point of water','It raises the boiling point of ice','It is heavier than ice','It reacts with ice to make heat'],['يخفض درجة تجمّد الماء','يرفع درجة غليان الجليد','أثقل من الجليد','يتفاعل مع الجليد لإنتاج حرارة']],
  ['Dissolved ions lower the freezing point, so the ice melts at temperatures below 0 °C.',`الأيونات المذابة تخفض درجة التجمّد، فينصهر الجليد عند درجات حرارة أقل من ${LRI('0 °C')}.`]]
];
const GEN=[
 ()=>{const ms=rint(2,20),mw=pick([50,80,100,150,200]),p=ms/(ms+mw)*100,opts=uniqVals(p,[ms/mw*100,mw/(ms+mw)*100,ms/(ms+mw)],' %');
  return {q:[`${ms}.0 g of sugar is dissolved in ${mw}.0 g of water. What is the percent by mass of sugar?`,`أُذيبت ${LRI(ms+'.0 g')} من السكر في ${LRI(mw+'.0 g')} من الماء. ما النسبة المئوية بالكتلة للسكر؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`${ms} ÷ (${ms} + ${mw}) × 100 = ${sf(p)} %. The mass of the solution includes the solute.`,`${LRI(`${ms} ÷ (${ms} + ${mw}) × 100 = ${sf(p)} %`)}. تشمل كتلة المحلول كتلة المذاب.`]}},
 ()=>{const s=pick(SOL.slice(0,6)),n=pick([0.1,0.2,0.25,0.5]),V=pick([250,500,1000]),m=n*s[1],M=n/(V/1000),opts=uniqVals(M,[n/V,m/(V/1000),n*(V/1000)],' M');
  const enNm=s[0].split(',')[0],arNm=s[2].split('، ')[0];
  return {q:[`${sf(m)} g of ${enNm} (${s[1]} g/mol) is dissolved to make ${V} mL of solution. What is the molarity?`,`أُذيبت ${LRI(sf(m)+' g')} من ${arNm==='الجلوكوز'||arNm==='السكروز'?arNm:LRI(arNm)} (${LRI(s[1]+' g/mol')}) لتحضير ${LRI(V+' mL')} من المحلول. ما المولارية؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`n = ${sf(m)} ÷ ${s[1]} = ${n} mol; M = ${n} ÷ ${V/1000} L = ${sf(M)} M.`,`${LRI(`n = ${sf(m)} ÷ ${s[1]} = ${n} mol`)}؛ ${LRI(`M = ${n} ÷ ${V/1000} L = ${sf(M)} M`)}.`]}},
 ()=>{const M1=pick([1,2,3,6]),M2=pick([0.1,0.2,0.25,0.5]),V2=pick([0.25,0.5,1]),V1=M2*V2/M1,opts=uniqVals(V1,[M1*V2/M2,M1*M2*V2,V2-V1],' L');
  return {q:[`What volume of ${M1}.0 M stock is needed to make ${V2} L of ${M2} M solution?`,`ما حجم المحلول المركّز (${LRI(M1+'.0 M')}) اللازم لتحضير ${LRI(V2+' L')} من محلول تركيزه ${LRI(M2+' M')}؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`M₁V₁ = M₂V₂ → V₁ = ${M2} × ${V2} ÷ ${M1} = ${sf(V1)} L.`,`${LRI(`M₁V₁ = M₂V₂ → V₁ = ${M2} × ${V2} ÷ ${M1} = ${sf(V1)} L`)}.`]}},
 ()=>{const S1=pick([0.5,0.85,1.2,2.0]),P1=pick([1,2,4]),P2=pick([2,3,5,0.5].filter(x=>x!==P1)),S2=S1*P2/P1,opts=uniqVals(S2,[S1*P1/P2,S1,S1+P2-P1],' g/L');
  return {q:[`A gas dissolves ${S1} g/L at ${P1} atm. What is its solubility at ${P2} atm (same temperature)?`,`يذوب غاز بمقدار ${LRI(S1+' g/L')} عند ${LRI(P1+' atm')}. ما ذائبيته عند ${LRI(P2+' atm')} (عند درجة الحرارة نفسها)؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Henry’s law: S₂ = S₁P₂/P₁ = ${sf(S2)} g/L.`,`قانون هنري: ${LRI(`S₂ = S₁P₂/P₁ = ${sf(S2)} g/L`)}.`]}},
 ()=>{const k=pick([0,1,2]),m=pick([0.5,1,1.5,2]),i=CS[k][1],d=1.86*i*m,opts=uniqVals(-d,[-1.86*m*(i===1?2:1),-0.512*i*m,d],' °C',x=>mns(fx(x,2)));
  return {q:[`What is the freezing point of a ${m} m solution of ${CS[k][0]} in water? (K(f) = 1.86 °C/m)`,`ما درجة تجمّد محلول ${LRI(m+' m')} من ${CS[k][2]==='السكر (السكروز)'?'السكر':LRI(CS[k][0])} في الماء؟ (${LRI('K(f) = 1.86 °C/m')})`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`ΔT(f) = i·K(f)·m = ${i} × 1.86 × ${m} = ${fx(d,2)} °C, so it freezes at ${mns(fx(-d,2))} °C.`,`${LRI(`ΔT(f) = i·K(f)·m = ${i} × 1.86 × ${m} = ${fx(d,2)} °C`)}، لذا يتجمّد عند ${LRI(mns(fx(-d,2))+' °C')}.`]}},
 ()=>{const i=pick([0,1,2,3]),T=pick([20,60]),s=solub(i,T),g=Math.round(s*pick([.5,1.4])),left=g-s;
  const oEn=left>0?['saturated, with crystals left over','unsaturated','supersaturated','a colloid']:['unsaturated','saturated, with crystals left over','supersaturated','a suspension'];
  const oAr=left>0?['مشبع، مع بقاء بلورات غير ذائبة','غير مشبع','فوق مشبع','غروي']:['غير مشبع','مشبع، مع بقاء بلورات غير ذائبة','فوق مشبع','معلّق'];
  return {q:[`${g} g of ${SALTS[i][0]} is added to 100 g of water at ${T} °C (solubility ${gfmt(s)} g/100 g). The solution is…`,`أُضيفت ${LRI(g+' g')} من ${LRI(SALTS[i][0])} إلى ${LRI('100 g')} من الماء عند ${LRI(T+' °C')} (الذائبية ${LRI(gfmt(s)+' g/100 g')}). يكون المحلول…`],
   opts:[oEn,oAr],ans:0,num:false,
   exp:[left>0?`Only ${gfmt(s)} g dissolves; ${gfmt(left)} g stays as crystals.`:`${g} g is less than ${gfmt(s)} g, so it all dissolves and more could.`,
    left>0?`يذوب ${LRI(gfmt(s)+' g')} فقط، وتبقى ${LRI(gfmt(left)+' g')} على شكل بلورات.`:`${LRI(g+' g')} أقل من ${LRI(gfmt(s)+' g')}، فيذوب جميعه ويمكن إذابة المزيد.`]}},
 ()=>{const it=pick(CONCEPT);return {q:it[0],opts:it[1],ans:0,num:false,exp:it[2]}}
];
let curQ=null;
function renderQ(){
 if(!curQ)return;
 const A=ar(),q=curQ.q,opts=curQ.order.map(k=>({t:q.opts[A?1:0][k],k}));
 $('#qText').textContent=q.q[A?1:0];
 $('#score').textContent=A?`النتيجة ${LRI(score+' / '+tries)}`:`Score ${score} / ${tries}`;
 const box=$('#qOpts');box.innerHTML='';
 opts.forEach(o=>{
  const b=document.createElement('button');b.type='button';b.textContent=o.t;
  if(q.num){b.dir='ltr';b.style.unicodeBidi='isolate'}
  if(curQ.chosen!=null){
   if(o.k===curQ.chosen)b.classList.add(curQ.chosen===q.ans?'right':'wrong');
   else if(curQ.chosen!==q.ans&&o.k===q.ans)b.classList.add('right');
  }
  b.onclick=()=>{
   if(answered)return;answered=true;curQ.chosen=o.k;tries++;
   const ok=o.k===q.ans;if(ok)score++;renderQ();
  };
  box.appendChild(b);
 });
 const st=$('#qStatus');
 if(curQ.chosen!=null){
  const ok=curQ.chosen===q.ans;st.hidden=false;st.className='status '+(ok?'ok':'bad');
  st.textContent=(ok?tr('Correct. ','صحيح. '):tr('Not quite. ','ليس تمامًا. '))+q.exp[A?1:0];
 }else st.hidden=true;
}
function nextQ(){let g_;do{g_=rint(0,GEN.length-1)}while(g_===lastG&&GEN.length>1);lastG=g_;const q=GEN[g_]();answered=false;
 curQ={q,order:shuffle(q.opts[0].map((_,k)=>k)),chosen:null};renderQ()}
$('#qNext').onclick=nextQ;

/* =========================================================
   CHROME & LANGUAGE SYNC
   ========================================================= */
function syncChrome(){
 const A=ar();
 root.lang=lang;root.dir=A?'rtl':'ltr';
 document.title=tr('Solutions','المحاليل');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('Solutions','المحاليل');
 const tag=$('.tb-tag');if(tag)tag.textContent=tr('Chemistry · G11','الكيمياء · الصف 11');
 const back=$('.tb-back');if(back)back.setAttribute('aria-label',tr('All simulations','جميع المختبرات'));
 if(langBtn){
  langBtn.textContent=A?'English':'عربي';
  langBtn.setAttribute('lang',A?'en':'ar');
  langBtn.setAttribute('aria-label',A?'التبديل إلى الإنجليزية':'Switch language to Arabic');
 }
 const tourB=$('[data-tool="tour"]');
 if(tourB){const sp=tourB.querySelector('span');if(sp)sp.textContent=tr('Tour','جولة');tourB.setAttribute('aria-label',tr('Take a tour of this lab','جولة في هذا المختبر'))}
 const fsB=$('[data-tool="fs"]');
 if(fsB){const on=fsActive();const sp=fsB.querySelector('span');if(sp)sp.textContent=on?tr('Exit','خروج'):tr('Full screen','ملء الشاشة');fsB.setAttribute('aria-label',on?tr('Exit full screen','الخروج من ملء الشاشة'):tr('Full screen','ملء الشاشة'))}
 const thB=$('[data-tool="theme"]');
 if(thB){const dk=isDark();const sp=thB.querySelector('span');if(sp)sp.textContent=dk?tr('Light','فاتح'):tr('Dark','داكن');thB.setAttribute('aria-label',dk?tr('Light mode','الوضع الفاتح'):tr('Dark mode','الوضع الداكن'))}
 const names=A?SCREEN_AR:SCREEN_EN;
 if(window.LAB&&LAB.screens)LAB.screens.forEach(s=>{if(names[s.id])s.name=names[s.id]});
 if(window.LAB&&LAB.tour)LAB.tour.forEach((s,i)=>{const p=(A?TOUR_AR:TOUR_EN)[i];if(p){s.title=p[0];s.text=p[1]}});
 $$('.tabs [data-tab]').forEach(b=>{const id=b.dataset.tab;if(names[id])b.textContent=names[id]});
 const nav=$('.lg-nav');
 if(nav){
  nav.setAttribute('aria-label',tr('Screens','الشاشات'));
  const home=nav.querySelector('.home');
  if(home){home.setAttribute('aria-label',tr('Home screen','الشاشة الرئيسية'));setTrailText(home,tr('Home','الرئيسية'))}
  nav.querySelectorAll('.ph:not(.home)').forEach(b=>{const id=b.dataset.ph;if(sName(id))setTrailText(b,sName(id))});
  const rst=nav.querySelector('.btn-reset');if(rst){const t=tr('Reset','إعادة الضبط');rst.title=t;rst.setAttribute('aria-label',t)}
  const gtxt=nav.querySelector('.lg-btn .gtxt');if(gtxt)gtxt.textContent=tr('Guide','الدليل');
 }
 function sName(id){return names[id]}
 $$('.lg-help').forEach(b=>b.setAttribute('aria-label',A?'مساعدة: كيف تستخدم هذه الشاشة':'Help: how to use this screen. مساعدة'));
 const hm=$('.lg-home');
 if(hm){
  hm.setAttribute('dir',A?'rtl':'ltr');hm.setAttribute('lang',A?'ar':'en');
  hm.setAttribute('aria-label',tr('Solutions: choose a screen','المحاليل: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G11','الكيمياء · الصف 11');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('Solutions','المحاليل');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&names[c.dataset.ph])b.textContent=names[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Solubility */
 const sc=$('#sc');if(sc)sc.setAttribute('aria-label',tr('A beaker with 100 g of water on a hot plate. Undissolved crystals sit at the bottom.','كأس به 100 g من الماء فوق سخّان. تستقر البلورات غير الذائبة في القاع.'));
 const sg=$('#sg');if(sg)sg.setAttribute('aria-label',tr('Solubility curves: grams of solute per 100 g of water against temperature','منحنيات الذائبية: غرامات المذاب لكل 100 g من الماء مقابل درجة الحرارة'));
 const sSeed=$('#sSeed');if(sSeed)sSeed.textContent=tr('Drop a seed crystal','أسقط نواة تبلور');
 const sPour=$('#sPour');if(sPour)sPour.textContent=tr('Pour off the crystals','صفِّ البلورات');
 const sReset=$('#sReset');if(sReset)sReset.textContent=tr('Empty','تفريغ');
 const sGrp=$('#sSalt')?.closest('.group');if(sGrp){const h=sGrp.querySelector('h2');if(h)h.innerHTML=A?`إذابة مادة صلبة في ${BDI('100 g')} من الماء`:'Dissolve a solid in 100 g of water'}
 const lSalt=$('label[for="sSalt"]');if(lSalt)lSalt.textContent=tr('Solute','المذاب');
 const lST=$('label[for="sT"]');if(lST)lST.textContent=tr('Temperature','درجة الحرارة');
 const sRH=$('#sA')?.closest('.group')?.querySelector('h2');if(sRH)sRH.textContent=tr('Readings','القراءات');
 if($('#sA')?.previousElementSibling)$('#sA').previousElementSibling.textContent=tr('Added','المضاف');
 if($('#sD')?.previousElementSibling)$('#sD').previousElementSibling.textContent=tr('Dissolved','الذائب');
 if($('#sU')?.previousElementSibling)$('#sU').previousElementSibling.textContent=tr('Undissolved','غير الذائب');
 if($('#sS')?.previousElementSibling)$('#sS').previousElementSibling.textContent=tr('Solubility at this T','الذائبية عند هذه الدرجة');
 /* Screen 2: Colligative */
 const cc=$('#cc');if(cc)cc.setAttribute('aria-label',tr('Solvent particles with dissolved solute particles, and two scales showing the freezing point and boiling point moving','جسيمات المذيب مع جسيمات المذاب، ومقياسان يُظهران تغيّر درجتَي التجمّد والغليان'));
 const cSol=$('#cSol');if(cSol)cSol.setAttribute('aria-label',tr('Solute','المذاب'));
 const cs0=$('[data-cs="0"]'),cs1=$('[data-cs="1"]'),cs2=$('[data-cs="2"]');
 if(cs0)cs0.innerHTML=A?`السكر (${BDI('i = 1')})`:'Sugar (i = 1)';
 if(cs1)cs1.innerHTML=A?BDI('NaCl (i = 2)'):'NaCl (i = 2)';
 if(cs2)cs2.innerHTML=A?BDI('CaCl₂ (i = 3)'):'CaCl₂ (i = 3)';
 const cGrp=$('#cSv')?.closest('.group');if(cGrp){const h=cGrp.querySelector('h2');if(h)h.textContent=tr('Colligative properties','الخواص الجامعة للمحاليل')}
 const lSv=$('label[for="cSv"]');if(lSv)lSv.textContent=tr('Solvent','المذيب');
 const lCM=$('label[for="cM"]');if(lCM)lCM.textContent=tr('Molality of solute','مولالية المذاب');
 const cRH=$('#cPm')?.closest('.group')?.querySelector('h2');if(cRH)cRH.textContent=tr('Results','النتائج');
 if($('#cPm')?.previousElementSibling)$('#cPm').previousElementSibling.innerHTML=A?`مولالية الجسيمات ${BDI('i·m')}`:'Particle molality i·m';
 if($('#cK')?.previousElementSibling)$('#cK').previousElementSibling.innerHTML=BDI('K<sub>f</sub> / K<sub>b</sub>');
 if($('#cF')?.previousElementSibling)$('#cF').previousElementSibling.textContent=tr('Freezing point','درجة التجمّد');
 if($('#cB')?.previousElementSibling)$('#cB').previousElementSibling.textContent=tr('Boiling point','درجة الغليان');
 /* Screen 3: Mixtures */
 const mc=$('#mc');if(mc)mc.setAttribute('aria-label',tr('Three beakers: a solution, a colloid and a suspension, with a torch beam passing through them','ثلاثة كؤوس: محلول وغروي ومعلّق، يمرّ عبرها شعاع مصباح'));
 const mWait=$('#mWait');if(mWait)mWait.textContent=tr('Wait (let them stand)','انتظر (اتركها ساكنة)');
 const mFilt=$('#mFilt');if(mFilt)mFilt.textContent=tr('Filter them','رشّحها');
 const mReset=$('#mReset');if(mReset)mReset.textContent=tr('Shake again','رجّها مجددًا');
 const mGrp=$('#mMsg')?.closest('.group');
 if(mGrp){
  const h=mGrp.querySelector('h2');if(h)h.textContent=tr('Solution, colloid or suspension?','محلول أم غروي أم معلّق؟');
  const nt=mGrp.querySelector('.note');if(nt)nt.textContent=tr('The difference is the size of the particles that are spread through the water.','الفرق هو حجم الجسيمات المنتشرة في الماء.');
 }
 const mTblH=$('#mTbl')?.closest('.group')?.querySelector('h2');if(mTblH)mTblH.textContent=tr('Particle size','حجم الجسيمات');
 /* Screen 4: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Kind of exercise','نوع التمرين');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exMap={conc:['Concentration','التركيز'],solub:['Solubility curve','منحنى الذائبية'],henry:["Henry's law",'قانون هنري'],coll:['Freezing & boiling','التجمّد والغليان']};
 Object.entries(exMap).forEach(([k,[en,a]])=>{const b=$(`[data-exk="${k}"]`);if(b)b.textContent=A?a:en});
 /* Screen 5: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.innerHTML=A?`بيانات الذائبية من كيمياء Inspire، الوحدة 13، الجدول 4 (قيم ${BDI('KNO₃')} القياسية). قيم ${BDI('K<sub>f</sub>')} و${BDI('K<sub>b</sub>')} من الجدولين 5 و6.`:`Solubility data from Inspire Chemistry Module 13 Table 4 (KNO₃ standard values). Kf and Kb from Tables 5 and 6.`;
 nbNames();
}
function applyLang(){
 syncChrome();
 fillSaltSelect();
 fillSvSelect();
 sUI();cUI();mUI();
 const prevBad=$$('#exF [aria-invalid]').map(el=>el.dataset.v);
 exBuild();
 $$('#exF [data-v]').forEach(el=>el.toggleAttribute('aria-invalid',prevBad.includes(el.dataset.v)));
 renderQ();
 window.__lp?.lang();
 window.dispatchEvent(new Event('lablang'));
 nbNames();
 drawAll();
}

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='sol'){drawSC();drawSG()}if(tab==='coll')drawCC();if(tab==='mix')drawMC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(t-(loop.p||0)>40){loop.p=t;
 if(tab==='sol')drawSC();if(tab==='coll')drawCC();if(tab==='mix'){if(M.anim==='settle'){M.settle=Math.min(1,M.settle+dt*0.6);if(M.settle>=1){M.anim=null;mUI()}}drawMC()}}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'solutions',tr,wrap:$('#sc').parentElement,stage:$('#sc'),bar:$('#sBar'),max:3,parts:()=>{const G=SG;if(!G)return [];return [
 {id:'ions',name:tr('Dissolved particles','الجسيمات المذابة'),what:tr('The solute broken into ions (or molecules) and spread through the water. You cannot see them in a real solution.','المذاب متفكك إلى أيونات (أو جزيئات) ومنتشر في الماء. لا يمكنك رؤيتها في المحلول الحقيقي.'),hint:tr('The coloured dots in the water.','النقاط الملوّنة داخل الماء.'),q:tr('Where is the dissolved solute?','أين المذاب الذائب؟'),x:G.bx+G.bw/2,y:G.by+G.bh*.5,boxes:[[G.bx,G.by+G.bh*.22,G.bx+G.bw,G.by+G.bh-16]]},
 {id:'crys',name:tr('Undissolved crystals','البلورات غير الذائبة'),what:tr('Solid that cannot dissolve because the solution is saturated.','مادة صلبة لا يمكنها الذوبان لأن المحلول مشبع.'),hint:tr('At the bottom of the beaker.','في قاع الكأس.'),q:tr('Where is the extra solid?','أين المادة الصلبة الفائضة؟'),x:G.bx+G.bw/2,y:G.by+G.bh-8,boxes:[[G.bx,G.by+G.bh-24,G.bx+G.bw,G.by+G.bh]]},
 {id:'hot',name:tr('Hot plate','السخّان'),what:tr('Changes the temperature. Most solids dissolve better when hot.','يغيّر درجة الحرارة. معظم المواد الصلبة تذوب أكثر عند التسخين.'),hint:tr('Under the beaker.','أسفل الكأس.'),q:tr('What changes the temperature?','ما الذي يغيّر درجة الحرارة؟'),x:G.bx+G.bw/2,y:G.by+G.bh+12,boxes:[[G.bx-14,G.by+G.bh+4,G.bx+G.bw+14,G.by+G.bh+20]]}]}})}
let obsLock=false;
const bodyObs=new MutationObserver(muts=>{
 if(obsLock)return;
 for(const m of muts){
  for(const n of m.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.matches?.('.lg-nav,.lg-home,.lg-help,.topbar,.nb')||n.querySelector?.('.lg-nav,.lg-home,.lg-help,.nb')){
    obsLock=true;bodyObs.disconnect();
    try{syncChrome()}finally{bodyObs.takeRecords();bodyObs.observe(document.body,{childList:true,subtree:true});obsLock=false}
    return;
   }
  }
 }
});
bodyObs.observe(document.body,{childList:true,subtree:true});
new MutationObserver(()=>setTimeout(syncChrome,0)).observe(root,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('fullscreenchange',()=>setTimeout(syncChrome,10));
document.addEventListener('webkitfullscreenchange',()=>setTimeout(syncChrome,10));
document.addEventListener('DOMContentLoaded',()=>setTimeout(syncChrome,0));
readColors();fillSaltSelect();fillSvSelect();sUI();cUI();mUI();setExK('conc');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
