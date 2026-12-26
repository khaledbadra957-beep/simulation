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
const mns=v=>String(v).replace(/-/g,'−');
/* a label on a small plate, so moving particles or the piston rod do not run through the words */
const tagD=(x,s,cx,y,col,size,wt,fam,dir,maxW)=>{x.save();x.font=`${wt} ${size}px ${fam}`;x.direction=dir;const w=Math.min(x.measureText(s).width,maxW||1e9)+14;x.fillStyle=C.stage;x.globalAlpha=.94;rrect(x,cx-w/2,y-size-3,w,size+10,6);x.fill();x.restore();txtD(x,s,cx,y,col,size,'center','alphabetic',wt,fam,dir,maxW)};
const SCREEN_EN={intro:'Intro',lab:'Gas laws',graham:'Graham',ex:'Exercise',chal:'Challenge'};
const SCREEN_AR={intro:'مقدمة',lab:'قوانين الغازات',graham:'غراهام',ex:'تمرين',chal:'التحدي'};
const TAB_EN={law:'Gas laws',graham:"Graham's law",ex:'Exercise',chal:'Challenge'};
const TAB_AR={law:'قوانين الغازات',graham:'قانون غراهام',ex:'تمرين',chal:'التحدي'};
const TOUR_EN=[['Choose a law','Each law keeps two things the same. Locked sliders show what stays constant.'],['Record points','Change one thing, record a point, and the graph builds up the law.']];
const TOUR_AR=[['اختر قانونًا','يبقي كل قانون كميتين ثابتتين. تُظهر المنزلقات المقفلة ما يبقى ثابتًا.'],['سجّل النقاط','غيّر قيمة واحدة وسجّل نقطة، وسيرسم التمثيل البياني القانون تدريجيًا.']];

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

/* =========================================================
   GAS LAWS: the model
   ========================================================= */
const R=8.314,VMAX=5,VMIN=0.5,VSHOW=5.5,TMIN=100,TMAX=600,NMIN=0.05,NMAX=0.5,K0=273;
const VDW={a:137,b:0.0387};
const g={law:'boyle',V:2.5,T:300,n:0.10,P0:99.8,real:false,pts:[],inv:false,kel:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const Pid=()=>g.n*R*g.T/g.V;
const Preal=()=>g.n*R*g.T/(g.V-g.n*VDW.b)-VDW.a*g.n*g.n/(g.V*g.V);
const Pnow=()=>g.law==='charles'?g.P0:Pid();
const kpa=p=>p>=1000?Math.round(p).toLocaleString('en-US'):fx(p,1);
const sf=(v,n=3)=>{if(!isFinite(v))return '–';const a=Math.abs(v);if(a>=1000)return Math.round(v).toLocaleString('en-US');if(a<1e-3&&a>0)return sci(v,n-1);return v.toPrecision(n)};
const LAWS={
 boyle:{h:"Boyle's law",hAr:'قانون بويل',short:'Boyle',shortAr:'بويل',eq:'P₁V₁ = P₂V₂',
  txt:'Temperature and amount of gas stay the same. Halve the volume and the pressure doubles: pressure and volume are inversely proportional.',
  txtAr:'تبقى درجة الحرارة وكمية الغاز ثابتتين. قلّص الحجم إلى النصف فيتضاعف الضغط: الضغط والحجم يتناسبان عكسيًا.',
  lock:['T','n'],k:'P × V',kv:()=>Pnow()*g.V,ku:'kPa·L',
  note:'Drag the piston or move the volume slider.',noteAr:'اسحب المكبس أو حرّك منزلق الحجم.',
  gt:'Pressure against volume',gtAr:'الضغط مقابل الحجم'},
 charles:{h:"Charles's law",hAr:'قانون شارل',short:'Charles',shortAr:'شارل',eq:'V₁ ÷ T₁ = V₂ ÷ T₂',
  txt:'Pressure and amount stay the same (the same weight sits on the piston). Heat the gas and it expands: volume is directly proportional to the kelvin temperature.',
  txtAr:'يبقى الضغط وكمية الغاز ثابتين (الوزن نفسه فوق المكبس). سخّن الغاز فيتمدد: الحجم يتناسب طرديًا مع درجة الحرارة بالكلفن.',
  lock:['V','n'],k:'V ÷ T',kv:()=>g.V/g.T,ku:'L/K',
  note:'Change the temperature. The piston moves by itself.',noteAr:'غيّر درجة الحرارة. يتحرك المكبس تلقائيًا.',
  gt:'Volume against temperature',gtAr:'الحجم مقابل درجة الحرارة'},
 gay:{h:"Gay-Lussac's law",hAr:'قانون جاي-لوساك',short:'Gay-Lussac',shortAr:'جاي-لوساك',eq:'P₁ ÷ T₁ = P₂ ÷ T₂',
  txt:'Volume and amount stay the same (pins hold the piston). Heat the gas and the pressure rises: pressure is directly proportional to the kelvin temperature.',
  txtAr:'يبقى الحجم وكمية الغاز ثابتين (دبابيس تثبّت المكبس). سخّن الغاز فيرتفع الضغط: الضغط يتناسب طرديًا مع درجة الحرارة بالكلفن.',
  lock:['V','n'],k:'P ÷ T',kv:()=>Pnow()/g.T,ku:'kPa/K',
  note:'Change the temperature.',noteAr:'غيّر درجة الحرارة.',
  gt:'Pressure against temperature',gtAr:'الضغط مقابل درجة الحرارة'},
 comb:{h:'Combined gas law',hAr:'القانون المشترك للغازات',short:'Combined',shortAr:'المشترك',eq:'P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂',
  txt:'Only the amount of gas stays the same. Change the volume and the temperature together: PV ÷ T does not change.',
  txtAr:'تبقى كمية الغاز وحدها ثابتة. غيّر الحجم ودرجة الحرارة معًا: قيمة PV ÷ T لا تتغير.',
  lock:['n'],k:'PV ÷ T',kv:()=>Pnow()*g.V/g.T,ku:'kPa·L/K',
  note:'Change the volume and the temperature.',noteAr:'غيّر الحجم ودرجة الحرارة.',
  gt:'PV against T: a straight line, slope nR',gtAr:'PV مقابل T: خط مستقيم ميله nR'},
 ideal:{h:'Ideal gas law',hAr:'قانون الغاز المثالي',short:'Ideal PV = nRT',shortAr:'المثالي PV = nRT',eq:'PV = nRT',
  txt:'Change anything, even the amount of gas. PV ÷ nT always comes out as R = 8.314 L·kPa/(mol·K).',
  txtAr:'غيّر أي متغير، حتى كمية الغاز. تكون قيمة PV ÷ nT دائمًا مساويةً لـ R = 8.314 L·kPa/(mol·K).',
  lock:[],k:'PV ÷ nT',kv:()=>Pnow()*g.V/(g.n*g.T),ku:'= R',
  note:'Change the volume, the temperature or the amount.',noteAr:'غيّر الحجم أو درجة الحرارة أو الكمية.',
  gt:'PV against nT: the slope is R',gtAr:'PV مقابل nT: الميل يساوي R'}};
const locked=k=>LAWS[g.law].lock.includes(k);
function fitCharles(){g.V=g.n*R*g.T/g.P0;if(g.V>VMAX){g.V=VMAX;g.T=g.P0*VMAX/(g.n*R)}if(g.V<VMIN){g.V=VMIN;g.T=g.P0*VMIN/(g.n*R)}}
function renderLawText(){
 const L=LAWS[g.law];
 $('#lawH').textContent=ar()?L.hAr:L.h;
 $('#lawEq').textContent=L.eq;
 if(ar()){
  $('#lawTxt').innerHTML=g.law==='comb'?`تبقى كمية الغاز وحدها ثابتة. غيّر الحجم ودرجة الحرارة معًا: قيمة ${BDI('PV ÷ T')} لا تتغير.`
   :g.law==='ideal'?`غيّر أي متغير، حتى كمية الغاز. تكون قيمة ${BDI('PV ÷ nT')} دائمًا مساويةً لـ ${BDI('R = 8.314 L·kPa/(mol·K)')}.`
   :L.txtAr;
 }else $('#lawTxt').textContent=L.txt;
 $('#ctlNote').textContent=ar()?L.noteAr:L.note;
 $('#rKl').textContent=L.k;
}
function setLaw(l){g.law=l;g.pts=[];segPick($(`[data-law="${l}"]`));
 if(l==='charles'){g.P0=Pid();fitCharles()}
 renderLawText();
 [['V','#fV','#sV'],['T','#fT','#sT'],['n','#fN','#sN']].forEach(([k,f,s])=>{$(f).classList.toggle('locked',locked(k));$(s).disabled=locked(k)});
 $('#invL').hidden=l!=='boyle';$('#kelL').hidden=!(l==='charles'||l==='gay');table();sync()}
function setV(v){if(locked('V'))return;g.V=clamp(v,VMIN,VMAX);sync()}
function setT(t){if(locked('T'))return;g.T=clamp(t,TMIN,TMAX);if(g.law==='charles')fitCharles();sync()}
function setN(n){if(locked('n'))return;g.n=clamp(n,NMIN,NMAX);sync()}
function sync(){const L=LAWS[g.law],p=Pnow();
 $('#sV').value=g.V;$('#sT').value=g.T;$('#sN').value=g.n;
 const lb=k=>locked(k)?`<span class="lock">${g.law==='charles'&&k==='V'?tr('follows T','يتبع T'):tr('fixed','ثابت')}</span>`:'';
 $('#oV').innerHTML=(ar()?BDI(fx(g.V,2)+' L'):fx(g.V,2)+' L')+lb('V');
 $('#oT').innerHTML=(ar()?BDI(`${Math.round(g.T)} K = ${String(Math.round(g.T-K0)).replace('-','−')} °C`):`${Math.round(g.T)} K = ${String(Math.round(g.T-K0)).replace('-','−')} °C`)+lb('T');
 $('#oN').innerHTML=(ar()?BDI(fx(g.n,2)+' mol'):fx(g.n,2)+' mol')+lb('n');
 $('#rP').innerHTML=`${kpa(p)} kPa<small style="display:block;font-size:.8em;color:var(--muted)">= ${fx(p/101.3,p<101.3?3:2)} atm</small>`;
 $('#rV').textContent=fx(g.V,2)+' L';$('#rT').textContent=`${Math.round(g.T)} K`;$('#rN').textContent=fx(g.n,3)+' mol';
 const kv=L.kv();$('#rK').textContent=(g.law==='ideal'?fx(kv,3):sf(kv))+' '+L.ku;
 if(hitRate>0)$('#rHit').innerHTML=ar()?`${BDI(Math.round(hitRate))} في الثانية`:Math.round(hitRate)+' per second';
 const rt=$('#realTxt');rt.hidden=!g.real;
 if(g.real){const q=Preal(),d=(q-Pid())/Pid()*100;rt.className='rule'+(Math.abs(d)>=3?' bad':' ok');
  if(ar()){
   rt.innerHTML=Math.abs(d)<1?`<b>النيتروجين: ${BDI(kpa(q)+' kPa')}</b>، قريب جدًا من الغاز المثالي (${BDI((d>=0?'+':'−')+fx(Math.abs(d),1)+'%')}). عند الضغط المنخفض ودرجة الحرارة المرتفعة يتصرف الغاز الحقيقي مثل الغاز المثالي.`
   :`<b>النيتروجين: ${BDI(kpa(q)+' kPa')}، ${d<0?'أقل':'أعلى'} بنسبة ${BDI(fx(Math.abs(d),1)+'%')}.</b> ${d<0?'تتجاذب الجزيئات فيما بينها، فتصطدم بالجدران بقوة أقل.':'تشغل الجزيئات حيّزًا بنفسها، فتقل المساحة المتاحة لحركتها.'} يظهر أكبر فرق للغازات الحقيقية عند الضغط المرتفع ودرجة الحرارة المنخفضة.`;
  }else{
   rt.innerHTML=Math.abs(d)<1?`<b>Nitrogen: ${kpa(q)} kPa</b>, almost the same as the ideal gas (${d>=0?'+':'−'}${fx(Math.abs(d),1)}%). At low pressure and high temperature a real gas behaves like an ideal gas.`
   :`<b>Nitrogen: ${kpa(q)} kPa, ${fx(Math.abs(d),1)}% ${d<0?'lower':'higher'}.</b> ${d<0?'The molecules attract each other, so they hit the walls less hard.':'The molecules take up space themselves, so they have less room to move.'} Real gases differ most at high pressure and low temperature.`;
  }
 }
 drawGraph()}
$$('[data-law]').forEach(b=>b.onclick=()=>setLaw(b.dataset.law));
$('#sV').addEventListener('input',e=>setV(+e.target.value));
$('#sT').addEventListener('input',e=>setT(+e.target.value));
$('#sN').addEventListener('input',e=>setN(+e.target.value));
$('#cReal').onchange=e=>{g.real=e.target.checked;sync()};
$('#cInv').onchange=e=>{g.inv=e.target.checked;drawGraph()};
$('#cKel').onchange=e=>{g.kel=e.target.checked;drawGraph()};
function record(){g.pts.push({P:Pnow(),V:g.V,T:g.T,n:g.n});if(g.pts.length>12)g.pts.shift();table();drawGraph()}
$('#recBtn').onclick=record;$('#clrBtn').onclick=()=>{g.pts=[];table();drawGraph()};
function table(){const t=$('#ptTbl'),L=LAWS[g.law],cols={boyle:['P','V'],charles:['V','T'],gay:['P','T'],comb:['P','V','T'],ideal:['P','V','n','T']}[g.law];
 const H={P:'P (kPa)',V:'V (L)',T:'T (K)',n:'n (mol)'},F={P:p=>kpa(p.P),V:p=>fx(p.V,2),T:p=>Math.round(p.T),n:p=>fx(p.n,2)};
 const kv=p=>({boyle:p.P*p.V,charles:p.V/p.T,gay:p.P/p.T,comb:p.P*p.V/p.T,ideal:p.P*p.V/(p.n*p.T)})[g.law];
 if(!g.pts.length){t.innerHTML='';$('#ptNote').textContent=tr('Press “Record this point” after each change.','اضغط «سجّل هذه النقطة» بعد كل تغيير.');return}
 t.innerHTML='<tr><th>#</th>'+cols.map(c=>`<th>${H[c]}</th>`).join('')+`<th>${L.k}</th></tr>`+g.pts.slice(-6).map((p,i)=>`<tr><td>${g.pts.length-Math.min(6,g.pts.length)+i+1}</td>`+cols.map(c=>`<td>${F[c](p)}</td>`).join('')+`<td>${g.law==='ideal'?fx(kv(p),3):sf(kv(p))}</td></tr>`).join('');
 $('#ptNote').textContent=g.pts.length<2?tr('Change something and record another point.','غيّر قيمةً ما وسجّل نقطة أخرى.'):g.law==='ideal'?tr('The last column is 8.314 every time: that number is R.','العمود الأخير يساوي 8.314 في كل مرة: هذا العدد هو R.'):tr('The last column stays the same. That is the law.','يبقى العمود الأخير ثابتًا. هذا هو القانون.')}

/* ---------- particles ---------- */
let parts=[],lastT=g.T,hitN=0,hitRate=0,hitClock=0,GEO=null;
const spd=()=>0.55*Math.sqrt(g.T/300);
function newPart(){const a=Math.random()*Math.PI*2,s=spd()*(0.55+Math.random()*0.9);return {x:Math.random()*(GEO?GEO.asp:0.6),y:Math.random()*g.V/VSHOW,vx:Math.cos(a)*s,vy:Math.sin(a)*s}}
function stepParts(dt){if(!GEO)return;const N=Math.round(g.n*360);while(parts.length<N)parts.push(newPart());if(parts.length>N)parts.length=N;
 if(g.T!==lastT){const f=Math.sqrt(g.T/lastT);parts.forEach(p=>{p.vx*=f;p.vy*=f});lastT=g.T}
 const r=GEO.pr/GEO.Hmax,top=g.V/VSHOW,A=GEO.asp;
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.x<r){p.x=r;p.vx=Math.abs(p.vx)}else if(p.x>A-r){p.x=A-r;p.vx=-Math.abs(p.vx)}
  if(p.y<r){p.y=r;p.vy=Math.abs(p.vy)}else if(p.y>top-r){if(p.vy>0)hitN++;p.y=top-r;p.vy=-Math.abs(p.vy)}}
 hitClock+=dt;if(hitClock>=1){hitRate=hitN/hitClock;hitN=0;hitClock=0;$('#rHit').innerHTML=ar()?`${BDI(Math.round(hitRate))} في الثانية`:Math.round(hitRate)+' per second'}}
const hex=s=>{s=(s||'#888').replace('#','');if(s.length===3)s=s.split('').map(c=>c+c).join('');const n=parseInt(s,16);return [n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(t,0,1))).join(',')})`};
function rrect(X,x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}

/* ---------- the cylinder, gauge and thermometer ---------- */
function drawCyl(){const c=$('#cyl'),{x:X,w,h}=fit(c);X.clearRect(0,0,w,h);
 const wide=w>=520,cw=Math.min(w*(wide?0.40:0.45),h*0.74,380);let x0=Math.max(14,w*0.06);
 const base=h-46,topLim=30,Hmax=base-topLim-18,wall=6,pistH=Math.max(10,Math.min(16,h*0.03));
 let xi=x0+wall,wi=cw-2*wall,yTop=base-g.V/VSHOW*Hmax,pr=Math.max(2.5,Math.min(4.6,wi/68)),tc=mix(C.cold,C.hot,(g.T-TMIN)/(TMAX-TMIN));
 let ix=x0+cw+(wide?50:34),iw=w-ix-8,gr=clamp(Math.min((iw-40)*0.42,h*0.24),24,96),gx=ix+gr+4,gy=topLim+gr+10,tx=Math.min(ix+iw-14,gx+gr+(wide?62:30)),ty0=topLim+4,ty1=base-8;
 const dx=Math.max(0,(w-(tx+30)-x0)/2);x0+=dx;xi+=dx;ix+=dx;gx+=dx;tx+=dx;
 GEO={x0,cw,base,Hmax,pistH,pistY:yTop-pistH/2,asp:wi/Hmax,pr,xi,wi,yTop,gx,gy,gr,tx,ty0,ty1};
 // glass and gas
 X.fillStyle=C.surface;X.fillRect(xi,topLim,wi,base-topLim);
 X.globalAlpha=.12;X.fillStyle=C.fill;X.fillRect(xi,yTop,wi,base-yTop);X.globalAlpha=1;
 X.fillStyle=tc;for(const p of parts){const px=xi+p.x*Hmax,py=base-p.y*Hmax;X.beginPath();X.arc(px,py,pr,0,7);X.fill()}
 // volume scale
 for(let v=0.5;v<=5.001;v+=0.5){const y=base-v/VSHOW*Hmax,maj=Math.abs(v-Math.round(v))<.01,xr=x0+cw;X.strokeStyle=C.muted;X.lineWidth=1.2;X.beginPath();X.moveTo(xr,y);X.lineTo(xr+(maj?10:5),y);X.stroke();if(maj)txtD(X,v+' L',xr+13,y+4,C.muted,11,'left','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 // walls
 X.strokeStyle=C.ink;X.lineWidth=wall;X.lineCap='round';X.beginPath();X.moveTo(x0+wall/2,topLim);X.lineTo(x0+wall/2,base+wall/2);X.lineTo(x0+cw-wall/2,base+wall/2);X.lineTo(x0+cw-wall/2,topLim);X.stroke();X.lineCap='butt';
 // piston and rod
 const cx=xi+wi/2;X.fillStyle=C.muted;X.fillRect(cx-4,0,8,yTop-pistH);
 X.fillStyle=C.line;X.strokeStyle=C.ink;X.lineWidth=1.5;rrect(X,xi+1,yTop-pistH,wi-2,pistH,3);X.fill();X.stroke();
 if(g.law==='charles'){const bw=wi*0.56,bh=Math.min(20,pistH*1.5);X.fillStyle=C.brass;rrect(X,cx-bw/2,yTop-pistH-bh-1,bw,bh,3);X.fill();txtD(X,tr('same weight','الوزن نفسه'),cx,yTop-pistH-bh/2+3,C.stage,11,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',bw-6)}
 if(g.law==='gay'){X.fillStyle=C.bad;const py=yTop-pistH-7;X.fillRect(x0-8,py,wall+16,5);X.fillRect(x0+cw-wall-8,py,wall+16,5);tagD(X,tr('pins: V fixed',`دبابيس: ${LRI('V')} ثابت`),cx,py-9,C.bad,12,600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',wi-14)}
 if(!locked('V')){const ky=Math.max(12,yTop-pistH-20);X.fillStyle=C.accent;rrect(X,cx-15,ky-11,30,22,6);X.fill();X.strokeStyle=C.stage;X.lineWidth=2;X.beginPath();X.moveTo(cx,ky-6);X.lineTo(cx,ky+6);X.moveTo(cx-4,ky-2);X.lineTo(cx,ky-6);X.lineTo(cx+4,ky-2);X.moveTo(cx-4,ky+2);X.lineTo(cx,ky+6);X.lineTo(cx+4,ky+2);X.stroke()}
 // heater / cooler
 X.fillStyle=tc;rrect(X,x0-2,base+10,cw+4,14,5);X.fill();
 txtD(X,g.T>=320?tr('heater on','السخّان يعمل'):g.T<=280?tr('cooling','تبريد'):tr('room temperature','درجة حرارة الغرفة'),x0+cw/2,base+38,C.muted,11,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',cw+20);
 if(g.T>=320){X.strokeStyle=tc;X.lineWidth=2;const k=Math.min(5,Math.round((g.T-300)/60)+1),ph=performance.now()/300;for(let i=0;i<k;i++){const fx_=x0+cw*(i+1)/(k+1);X.beginPath();for(let s=0;s<=6;s++){const yy=base+8-s*2.2,xx=fx_+Math.sin(ph+s+i)*2;s?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.globalAlpha=.7;X.stroke();X.globalAlpha=1}}
 // pipe to the gauge
 const pa=gx-gr*.71,pb=gy+gr*.71;X.strokeStyle=C.muted;X.lineWidth=4;X.beginPath();X.moveTo(x0+cw,base-12);X.lineTo(pa,base-12);X.lineTo(pa,pb);X.stroke();
 // gauge
 const p=Pnow(),sc=[100,200,500,1000,2000,5000].find(s=>s>=p*1.04)||5000,a0=.75*Math.PI,sw=1.5*Math.PI;
 X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.arc(gx,gy,gr,0,7);X.fill();X.stroke();
 for(let i=0;i<=10;i++){const a=a0+sw*i/10,maj=i%2===0;X.strokeStyle=C.ink;X.lineWidth=maj?2:1;X.beginPath();X.moveTo(gx+Math.cos(a)*gr*.86,gy+Math.sin(a)*gr*.86);X.lineTo(gx+Math.cos(a)*gr*(maj?.7:.78),gy+Math.sin(a)*gr*(maj?.7:.78));X.stroke();
  if(maj&&gr>44)txtD(X,String(sc*i/10),gx+Math.cos(a)*gr*.55,gy+Math.sin(a)*gr*.55+4,C.muted,Math.max(9,Math.min(13,gr*.14)),'center','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 const na=a0+sw*Math.min(p/sc,1.03);X.strokeStyle=C.bad;X.lineWidth=2.5;X.beginPath();X.moveTo(gx,gy);X.lineTo(gx+Math.cos(na)*gr*.8,gy+Math.sin(na)*gr*.8);X.stroke();X.fillStyle=C.ink;X.beginPath();X.arc(gx,gy,3.5,0,7);X.fill();
 txtD(X,'kPa',gx,gy+gr*.62,C.muted,Math.max(10,gr*.15),'center','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
 txtD(X,kpa(p)+' kPa',wide?gx+gr*.15:gx+6,gy+gr+22,C.ink,wide?Math.max(13,Math.min(20,gr*.22)):12,'center','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,tr('Pressure gauge','مقياس الضغط'),gx,gy-gr-9,C.muted,11,'center','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',Math.max(84,gr*2.2));
 // thermometer
 const tw=10,fr=t=>ty1-(t/650)*(ty1-ty0-14);X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;rrect(X,tx-tw/2,ty0,tw,ty1-ty0,5);X.fill();X.stroke();
 X.beginPath();X.arc(tx,ty1+4,10,0,7);X.fillStyle=tc;X.fill();X.stroke();X.fillRect(tx-3,fr(g.T),6,ty1-fr(g.T)+4);
 for(let t=100;t<=600;t+=100){const y=fr(t);X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(tx-tw/2-4,y);X.lineTo(tx-tw/2,y);X.stroke();if(wide||t%200===100)txtD(X,String(t),tx-tw/2-6,y+4,C.muted,wide?10:9,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 txtD(X,'K',tx,ty0-5,C.muted,11,'center','alphabetic',600,'"IBM Plex Mono",monospace','ltr')}
const cv=$('#cyl');let drag=false;
const onPist=(x,y)=>GEO&&!locked('V')&&x>GEO.x0-10&&x<GEO.x0+GEO.cw+10&&y>GEO.pistY-34&&y<GEO.pistY+18;
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();if(onPist(e.clientX-r.left,e.clientY-r.top)){drag=true;cv.setPointerCapture(e.pointerId);e.preventDefault()}});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(drag){setV((GEO.base-(y+GEO.pistH/2))/GEO.Hmax*VSHOW)}else cv.style.cursor=onPist(x,y)?'ns-resize':''});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>drag=false));

/* ---------- the graph ---------- */
const niceUp=v=>{const st=nice(v/5);return Math.ceil(v/st-1e-9)*st};
const nice=x=>{const e=Math.pow(10,Math.floor(Math.log10(x))),f=x/e;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e};
const fmtT=v=>Math.abs(v)>=100||v===0?String(Math.round(v)):String(+v.toFixed(2));
function axes(X,w,h,xa,ya){const L=54,Rr=14,T=22,B=32,pw=w-L-Rr,ph=h-T-B;
 const sx=v=>L+(v-xa.min)/(xa.max-xa.min)*pw,sy=v=>T+ph-(v-ya.min)/(ya.max-ya.min)*ph;
 const ticks=a=>{const st=nice((a.max-a.min)/5),out=[];for(let v=Math.ceil(a.min/st)*st;v<=a.max+1e-9;v+=st)out.push(+v.toFixed(6));return out};
 X.lineWidth=1;ticks(xa).forEach(v=>{X.strokeStyle=C.grid;X.beginPath();X.moveTo(sx(v),T);X.lineTo(sx(v),T+ph);X.stroke();txtD(X,fmtT(v),sx(v),T+ph+15,C.muted,11,'center','alphabetic',500,'"IBM Plex Mono",monospace','ltr')});
 ticks(ya).forEach(v=>{X.strokeStyle=C.grid;X.beginPath();X.moveTo(L,sy(v));X.lineTo(L+pw,sy(v));X.stroke();txtD(X,fmtT(v),L-6,sy(v)+4,C.muted,11,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr')});
 X.strokeStyle=C.ink;X.lineWidth=1.5;const x0=xa.min<0&&xa.max>0?sx(0):L;X.beginPath();X.moveTo(x0,T);X.lineTo(x0,T+ph);X.moveTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();
 txtD(X,xa.label,L+pw,T+ph+29,C.ink,11.5,'right','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
 txtD(X,ya.label,L-48,T-8,C.ink,11.5,'left','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
 return {sx,sy,L,T,pw,ph}}
function line(X,A,f,a,b,col,wd=2,dash=null,n=120){X.save();X.beginPath();X.rect(A.L,A.T,A.pw,A.ph);X.clip();X.strokeStyle=col;X.lineWidth=wd;if(dash)X.setLineDash(dash);X.beginPath();for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,[px,py]=f(u);i?X.lineTo(A.sx(px),A.sy(py)):X.moveTo(A.sx(px),A.sy(py))}X.stroke();X.restore()}
function dot(X,A,px,py,col,ring){const x=A.sx(px),y=A.sy(py);if(x<A.L-2||x>A.L+A.pw+2||y<A.T-2||y>A.T+A.ph+2)return;X.beginPath();X.arc(x,y,ring?7:4.5,0,7);if(ring){X.strokeStyle=col;X.lineWidth=2.5;X.stroke()}else{X.fillStyle=col;X.fill()}}
function drawGraph(){const c=$('#gr');if(!c||!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);
 const nRT=g.n*R*g.T,nR=g.n*R,pts=g.pts,law=g.law,Tx=t=>g.kel?t:t-K0,txa={min:g.kel?0:-300,max:g.kel?650:400,label:g.kel?'T (K)':'T (°C)'};let A,cur;
 const gtTitle=ar()?LAWS[law].gtAr:LAWS[law].gt;
 txtD(X,ar()?gtTitle.replace(/PV|nR|nT|T|R/g,m=>LRI(m)):gtTitle,w-14,14,C.muted,11.5,'right','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',w-110);
 if(law==='boyle'){
  if(g.inv){A=axes(X,w,h,{min:0,max:2.2,label:'1/V (1/L)'},{min:0,max:niceUp(nRT*2.1),label:'P (kPa)'});line(X,A,u=>[u,nRT*u],0,2.2,C.accent,2);
   if(g.real)line(X,A,u=>{const V=1/u;return [u,g.n*R*g.T/(V-g.n*VDW.b)-VDW.a*g.n*g.n/(V*V)]},0.2,2,C.rose,2,[6,4]);
   pts.forEach(p=>dot(X,A,1/p.V,p.P,C.ink));cur=[1/g.V,Pid()]}
  else{A=axes(X,w,h,{min:0,max:5.5,label:'V (L)'},{min:0,max:niceUp(nRT/0.5*1.02),label:'P (kPa)'});line(X,A,V=>[V,nRT/V],0.42,5.5,C.accent,2);
   if(g.real)line(X,A,V=>[V,g.n*R*g.T/(V-g.n*VDW.b)-VDW.a*g.n*g.n/(V*V)],0.45,5.5,C.rose,2,[6,4]);
   pts.forEach(p=>dot(X,A,p.V,p.P,C.ink));cur=[g.V,Pid()]}}
 else if(law==='charles'){A=axes(X,w,h,txa,{min:0,max:5.5,label:'V (L)'});const k=nR/g.P0;
  line(X,A,t=>[Tx(t),k*t],0,TMIN,C.muted,1.6,[5,5]);line(X,A,t=>[Tx(t),k*t],TMIN,650,C.accent,2);
  const zx=A.sx(Tx(0));X.fillStyle=C.bad;X.beginPath();X.arc(zx,A.sy(0),4,0,7);X.fill();txtD(X,g.kel?'0 K':'−273 °C',zx-10,A.sy(0)-24,C.bad,11,'left','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
  pts.forEach(p=>dot(X,A,Tx(p.T),p.V,C.ink));cur=[Tx(g.T),g.V]}
 else if(law==='gay'){const ym=niceUp(nR*650/g.V);A=axes(X,w,h,txa,{min:0,max:ym,label:'P (kPa)'});
  line(X,A,t=>[Tx(t),nR*t/g.V],0,TMIN,C.muted,1.6,[5,5]);line(X,A,t=>[Tx(t),nR*t/g.V],TMIN,650,C.accent,2);
  const zx=A.sx(Tx(0));X.fillStyle=C.bad;X.beginPath();X.arc(zx,A.sy(0),4,0,7);X.fill();txtD(X,g.kel?'0 K':'−273 °C',zx-10,A.sy(0)-24,C.bad,11,'left','alphabetic',600,'"IBM Plex Mono",monospace','ltr');
  pts.forEach(p=>dot(X,A,Tx(p.T),p.P,C.ink));cur=[Tx(g.T),Pid()]}
 else if(law==='comb'){A=axes(X,w,h,{min:0,max:650,label:'T (K)'},{min:0,max:niceUp(nR*650),label:'PV (kPa·L)'});line(X,A,t=>[t,nR*t],0,650,C.accent,2);
  pts.forEach(p=>dot(X,A,p.T,p.P*p.V,C.ink));cur=[g.T,Pid()*g.V]}
 else{const xm=300;A=axes(X,w,h,{min:0,max:xm,label:'nT (mol·K)'},{min:0,max:niceUp(R*xm),label:'PV (kPa·L)'});line(X,A,u=>[u,R*u],0,xm,C.accent,2);
  txtD(X,tr('slope = R = 8.314',`الميل = ${LRI('R = 8.314')}`),A.sx(xm*.52),A.sy(R*xm*.62),C.accent,12,'right','alphabetic',600,ar()?AR_FONT:'"IBM Plex Mono",monospace',ar()?'rtl':'ltr');
  pts.forEach(p=>dot(X,A,p.n*p.T,p.P*p.V,C.ink));cur=[g.n*g.T,Pid()*g.V]}
 dot(X,A,cur[0],cur[1],C.accent,true)}

/* =========================================================
   GRAHAM'S LAW
   ========================================================= */
const GASES=[
 ['H₂','hydrogen',2.02,'الهيدروجين'],
 ['He','helium',4.00,'الهيليوم'],
 ['CH₄','methane',16.04,'الميثان'],
 ['NH₃','ammonia',17.03,'الأمونيا'],
 ['N₂','nitrogen',28.02,'النيتروجين'],
 ['O₂','oxygen',32.00,'الأكسجين'],
 ['HCl','hydrogen chloride',36.46,'كلوريد الهيدروجين'],
 ['Ar','argon',39.95,'الأرغون'],
 ['CO₂','carbon dioxide',44.01,'ثاني أكسيد الكربون']
];
const gh={a:3,b:6,run:false,t:0,done:false,seed:[]};for(let i=0;i<70;i++)gh.seed.push([Math.random(),Math.random(),Math.random()*6.3]);
function fillGasSelects(){
 ['#gA','#gB'].forEach((s,j)=>{
  const el=$(s);
  el.innerHTML=GASES.map((q,i)=>`<option value="${i}">${ar()?`${LRI(q[0])}، ${q[3]} (${LRI(fx(q[2],2)+' g/mol')})`:`${q[0]}, ${q[1]} (${fx(q[2],2)} g/mol)`}</option>`).join('');
  el.value=j?gh.b:gh.a;
 });
}
['#gA','#gB'].forEach((s,j)=>{$(s).onchange=()=>{gh[j?'b':'a']=+$(s).value;gReset()}});
const gk=20/(1/Math.sqrt(17.03)+1/Math.sqrt(36.46)),gv=i=>gk/Math.sqrt(GASES[i][2]);
const gD=()=>{const va=gv(gh.a),vb=gv(gh.b),tm=100/(va+vb),t=Math.min(gh.t,tm);return [va*t,vb*t,t>=tm]};
function gReset(){gh.run=false;gh.t=0;gh.done=false;gUI();drawTube()}
function gGo(){if(gh.done||gh.t>0)gh.t=0;gh.done=false;gh.run=true;gUI()}
$('#gGo').onclick=gGo;$('#gReset').onclick=gReset;
const isNH4Cl=()=>(gh.a===3&&gh.b===6)||(gh.a===6&&gh.b===3);
function gUI(){const A=GASES[gh.a],B=GASES[gh.b],r=Math.sqrt(B[2]/A[2]),[da,db]=gD();
 $('#gR').textContent=fx(r,2);$('#gDA').textContent=gh.t?fx(da,1)+' cm':'–';$('#gDB').textContent=gh.t?fx(db,1)+' cm':'–';$('#gDR').textContent=gh.t?fx(da/db,2):'–';
 const m=$('#gMsg');m.className='rule'+(gh.done?' ok':'');
 if(ar()){
  m.innerHTML=gh.done?`<b>قطع ${BDI(A[0])} مسافة ${BDI(fx(da,1)+' cm')} وقطع ${BDI(B[0])} مسافة ${BDI(fx(db,1)+' cm')}.</b> النسبة ${BDI(fx(da/db,2))}، وهي نفسها ${BDI(`√(${fx(B[2],2)} ÷ ${fx(A[2],2)}) = ${fx(r,2)}`)}. ${gh.a===gh.b?'الغاز نفسه والسرعة نفسها: يلتقيان في المنتصف.':`الغاز الأخف (${BDI(A[2]<B[2]?A[0]:B[0])}) يتحرك أسرع.`}${isNH4Cl()?` وعند التقائهما تتكوّن حلقة بيضاء من كلوريد الأمونيوم الصلب: ${BDI('NH₃ + HCl → NH₄Cl')}.`:''}`
  :gh.run?'ينتشر الغازان على طول الأنبوب…':'اختر غازين، ثم افتح طرفي الأنبوب.';
 }else{
  m.innerHTML=gh.done?`<b>${A[0]} travelled ${fx(da,1)} cm and ${B[0]} ${fx(db,1)} cm.</b> Ratio ${fx(da/db,2)}, the same as √(${fx(B[2],2)} ÷ ${fx(A[2],2)}) = ${fx(r,2)}. ${gh.a===gh.b?'Same gas, same speed: they meet in the middle.':`The lighter gas (${A[2]<B[2]?A[0]:B[0]}) moves faster.`}${isNH4Cl()?' Where they meet, a white ring of solid ammonium chloride forms: NH₃ + HCl → NH₄Cl.':''}`
  :gh.run?'The gases spread along the tube…':'Choose two gases, then open both ends of the tube.';
 }
 $('#gGo').textContent=gh.done?tr('Run again','أعد التجربة'):tr('Open both ends','افتح الطرفين')}
function drawTube(){const c=$('#tube');if(!c||!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);
 const L=Math.max(34,w*0.07),Rr=w-L,len=Rr-L,cy=h>420?h*0.36:h*0.42,th=clamp(h*0.15,36,96),A=GASES[gh.a],B=GASES[gh.b],[da,db,met]=gD(),pxA=L+da/100*len,pxB=Rr-db/100*len;
 X.fillStyle=C.surface;rrect(X,L,cy-th/2,len,th,th/2);X.fill();
 const ca=C.accent,cb=C.rose,t=performance.now()/600;
 X.save();rrect(X,L,cy-th/2,len,th,th/2);X.clip();
 const ga=X.createLinearGradient(L,0,Math.max(L+1,pxA),0);ga.addColorStop(0,ca);ga.addColorStop(1,'rgba(0,0,0,0)');X.globalAlpha=.22;X.fillStyle=ga;X.fillRect(L,cy-th/2,pxA-L,th);
 const gb=X.createLinearGradient(Rr,0,Math.min(Rr-1,pxB),0);gb.addColorStop(0,cb);gb.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=gb;X.fillRect(pxB,cy-th/2,Rr-pxB,th);X.globalAlpha=1;
 gh.seed.forEach(([u,v,ph],i)=>{const k=Math.pow(u,.7),yy=cy+(v-.5)*(th-10)+Math.sin(t+ph)*2;if(i%2===0){if(da>0){X.fillStyle=ca;X.beginPath();X.arc(L+(pxA-L)*k+Math.cos(t+ph)*2,yy,3,0,7);X.fill()}}else if(db>0){X.fillStyle=cb;X.beginPath();X.arc(Rr-(Rr-pxB)*k+Math.cos(t+ph)*2,yy,3,0,7);X.fill()}});
 X.restore();
 if(met){const mx=pxA;if(isNH4Cl()){X.save();X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=8;X.fillStyle='#FAFAF7';rrect(X,mx-8,cy-th/2-2,16,th+4,6);X.fill();X.restore();X.strokeStyle=C.ink;X.lineWidth=1.5;X.stroke();
  txtD(X,tr('white ring: NH₄Cl',`حلقة بيضاء: ${LRI('NH₄Cl')}`),clamp(mx,L+70,Rr-70),cy-th/2-12,C.ink,12,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',140)}
  else{X.strokeStyle=C.brass;X.lineWidth=3;X.beginPath();X.moveTo(mx,cy-th/2-4);X.lineTo(mx,cy+th/2+4);X.stroke();
  txtD(X,tr('the fronts meet','تلتقي الجبهتان'),clamp(mx,L+60,Rr-60),cy-th/2-12,C.brass,12,'center','alphabetic',700,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',120)}}
 X.strokeStyle=C.ink;X.lineWidth=2;rrect(X,L,cy-th/2,len,th,th/2);X.stroke();
 X.fillStyle=C.line;X.fillRect(L-10,cy-th/2+4,14,th-8);X.fillRect(Rr-4,cy-th/2+4,14,th-8);
 const ly=cy-th/2-36,fs=w<500?12:13;
 txtD(X,`${A[0]}  (${fx(A[2],2)} g/mol)`,L,ly,ca,fs,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 txtD(X,`${B[0]}  (${fx(B[2],2)} g/mol)`,Rr,ly,cb,fs,'right','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
 const ry=cy+th/2+26;X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(L,ry);X.lineTo(Rr,ry);X.stroke();
 for(let k=0;k<=100;k+=10){const x=L+k/100*len;X.beginPath();X.moveTo(x,ry);X.lineTo(x,ry+(k%50?5:9));X.stroke();if(k%(w<500?20:10)===0)txtD(X,String(k),x,ry+20,C.muted,11,'center','alphabetic',500,'"IBM Plex Mono",monospace','ltr')}
 txtD(X,'cm',Rr,ry+34,C.muted,11,'right','alphabetic',500,'"IBM Plex Mono",monospace','ltr');
 if(gh.t>0){const ay=ry+46;X.strokeStyle=ca;X.lineWidth=3;X.beginPath();X.moveTo(L,ay);X.lineTo(pxA,ay);X.stroke();txtD(X,fx(da,1)+' cm',L+4,ay+16,ca,12,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr');
  X.strokeStyle=cb;X.beginPath();X.moveTo(Rr,ay);X.lineTo(pxB,ay);X.stroke();txtD(X,fx(db,1)+' cm',Rr-4,ay+16,cb,12,'right','alphabetic',700,'"IBM Plex Mono",monospace','ltr')}
 const by=ry+96;if(h-by>78){const sp=M=>Math.sqrt(3*R*298/(M/1000)),bw=len*0.8;
  txtD(X,tr('Typical particle speed at 25 °C (the lighter gas is faster)',`السرعة النموذجية للجسيمات عند ${LRI('25 °C')} (الغاز الأخف أسرع)`),ar()?Rr:L,by,C.muted,12,ar()?'right':'left','alphabetic',600,ar()?AR_FONT:'"IBM Plex Sans",sans-serif',ar()?'rtl':'ltr',len);
  [[A,ca],[B,cb]].forEach(([q,col],k)=>{const v=sp(q[2]),y=by+14+k*26;X.fillStyle=col;X.globalAlpha=.85;rrect(X,L,y,Math.max(4,bw*v/2000),16,4);X.fill();X.globalAlpha=1;txtD(X,`${q[0]}  ${Math.round(v)} m/s`,L+bw*v/2000+8,y+13,col,12,'left','alphabetic',700,'"IBM Plex Mono",monospace','ltr')})}}

/* =========================================================
   EXERCISE
   ========================================================= */
const UN={P:[['kPa',1],['atm',101.3],['mmHg',101.3/760]],V:[['L',1],['mL',.001]],T:[['K',0],['°C',K0]]};
const RU={kPa:['8.314','L·kPa/(mol·K)',8.314],atm:['0.0821','L·atm/(mol·K)',0.0821],mmHg:['62.4','L·mmHg/(mol·K)',62.4]};
const EXK={
 boyle:{vars:['P1','V1','P2','V2'],keep:'The temperature and the amount of gas stay the same.',keepAr:'تبقى درجة الحرارة وكمية الغاز ثابتتين.',law:'boyle'},
 charles:{vars:['V1','T1','V2','T2'],keep:'The pressure and the amount of gas stay the same.',keepAr:'يبقى الضغط وكمية الغاز ثابتين.',law:'charles'},
 gay:{vars:['P1','T1','P2','T2'],keep:'The volume and the amount of gas stay the same.',keepAr:'يبقى الحجم وكمية الغاز ثابتين.',law:'gay'},
 comb:{vars:['P1','V1','T1','P2','V2','T2'],keep:'The amount of gas stays the same.',keepAr:'تبقى كمية الغاز ثابتة.',law:'comb'},
 ideal:{vars:['P','V','n','T'],keep:'',keepAr:'',law:'ideal'},
 graham:{vars:['MA','MB'],keep:'',keepAr:'',law:null}};
const EXEG=[
 {k:'boyle',find:'V2',u:{P:'atm',V:'L'},v:{P1:'2.25',V1:'0.75',P2:'1.03'},
  s:'A diver blows a 0.75 L air bubble deep under water, where the pressure is 2.25 atm. The bubble rises to the surface, where the pressure is 1.03 atm, and the temperature stays the same. What is the volume of the bubble at the surface?',
  sAr:`ينفخ غوّاص فقاعة هواء حجمها ${BDI('0.75 L')} على عمق كبير تحت الماء حيث يبلغ الضغط ${BDI('2.25 atm')}. تصعد الفقاعة إلى السطح حيث الضغط ${BDI('1.03 atm')} مع بقاء درجة الحرارة ثابتة. ما حجم الفقاعة عند السطح؟`},
 {k:'charles',find:'V2',u:{V:'L',T:'°C'},v:{V1:'2.32',T1:'40.0',T2:'75.0'},
  s:'A helium balloon has a volume of 2.32 L at 40.0 °C. What is its volume at 75.0 °C if the pressure stays the same?',
  sAr:`يبلغ حجم بالون هيليوم ${BDI('2.32 L')} عند ${BDI('40.0 °C')}. ما حجمه عند ${BDI('75.0 °C')} إذا بقي الضغط ثابتًا؟`},
 {k:'gay',find:'P2',u:{P:'atm',T:'°C'},v:{P1:'5.00',T1:'25',T2:'-10'},
  s:'A gas canister is at 5.00 atm and 25 °C. It is cooled to −10 °C and its volume does not change. What is the new pressure?',
  sAr:`تحتوي أسطوانة غاز على غاز عند ${BDI('5.00 atm')} و${BDI('25 °C')}. بُرّدت إلى ${BDI('−10 °C')} دون تغيير حجمها. ما الضغط الجديد؟`},
 {k:'comb',find:'V2',u:{P:'kPa',V:'L',T:'°C'},v:{P1:'110',V1:'2.00',T1:'30.0',P2:'440',T2:'80.0'},
  s:'A gas at 110 kPa and 30.0 °C fills a 2.00 L container. The pressure rises to 440 kPa and the temperature to 80.0 °C. What is the new volume?',
  sAr:`يملأ غاز عند ${BDI('110 kPa')} و${BDI('30.0 °C')} وعاءً حجمه ${BDI('2.00 L')}. ارتفع الضغط إلى ${BDI('440 kPa')} ودرجة الحرارة إلى ${BDI('80.0 °C')}. ما الحجم الجديد؟`},
 {k:'ideal',find:'n',u:{P:'atm',V:'L',T:'K'},v:{P:'1.50',V:'3.0',T:'300'},
  s:'How many moles of ammonia gas are in a 3.0 L container at 300 K and 1.50 atm?',
  sAr:`كم مولًا من غاز الأمونيا يوجد في وعاء حجمه ${BDI('3.0 L')} عند ${BDI('300 K')} و${BDI('1.50 atm')}؟`},
 {k:'graham',find:'r',u:{},v:{MA:'17.0',MB:'36.5'},
  s:'Ammonia (NH₃, 17.0 g/mol) and hydrogen chloride (HCl, 36.5 g/mol) are released at the two ends of a tube. What is the ratio of their rates of diffusion?',
  sAr:`أُطلق غازا الأمونيا (${BDI('NH₃, 17.0 g/mol')}) وكلوريد الهيدروجين (${BDI('HCl, 36.5 g/mol')}) من طرفي أنبوب. ما النسبة بين معدلَي انتشارهما؟`}];
let exk='boyle';const ex={find:'V2',u:{P:'atm',V:'L',T:'°C'},v:{},story:null,storyAr:null};
const SUBD={1:'₁',2:'₂'},qOf=v=>v[0]==='M'?'M':v[0],iOf=v=>v.length>1&&v[0]!=='M'?v.slice(1):'';
const symb=v=>v==='MA'?'M<sub>A</sub>':v==='MB'?'M<sub>B</sub>':v[0]+(SUBD[iOf(v)]||'');
const symT=v=>v==='MA'?'M(A)':v==='MB'?'M(B)':v[0]+(SUBD[iOf(v)]||'');
const LBL={P:'Pressure',V:'Volume',T:'Temperature',n:'Amount',M:'Molar mass'};
const LBL_AR={P:'الضغط',V:'الحجم',T:'درجة الحرارة',n:'الكمية',M:'الكتلة المولية'};
function exBuild(){const K=EXK[exk],qs=[...new Set(K.vars.map(qOf))].filter(q=>UN[q]);
 let h='';if(exk!=='graham')h+=`<label>${tr('Find','أوجد')}<select id="exFind">${K.vars.map(v=>`<option value="${v}"${v===ex.find?' selected':''}>${symT(v)}</option>`).join('')}</select></label>`;
 qs.forEach(q=>{h+=`<label>${ar()?`وحدة ${LBL_AR[q]}`:`${LBL[q]} unit`}<select data-un="${q}">${UN[q].map(([u])=>`<option${u===ex.u[q]?' selected':''}>${u}</option>`).join('')}</select></label>`});
 K.vars.forEach(v=>{const q=qOf(v),u=q==='n'?'mol':q==='M'?'g/mol':ex.u[q],me=v===ex.find;
  const lbl=ar()?(v==='MA'?`<span>الكتلة المولية للغاز ${BDI('A')} (${BDI(u)})</span>`:v==='MB'?`<span>الكتلة المولية للغاز ${BDI('B')} (${BDI(u)})</span>`:`<span>${LBL_AR[q]} ${BDI(symb(v))} (${BDI(u)})</span>`):(v==='MA'?`Molar mass of gas A (${u})`:v==='MB'?`Molar mass of gas B (${u})`:`${LBL[q]} ${symb(v)} (${u})`);
  h+=`<label>${lbl}<input data-exv="${v}" inputmode="decimal" autocomplete="off" ${me?'disabled placeholder="?" value=""':`value="${ex.v[v]??''}"`}></label>`});
 $('#exF').innerHTML=h;
 $('#exFind')&&($('#exFind').onchange=e=>{ex.v[ex.find]=ex.v[ex.find]||'';ex.find=e.target.value;ex.story=null;ex.storyAr=null;exBuild()});
 $$('[data-un]').forEach(s=>s.onchange=()=>{ex.u[s.dataset.un]=s.value;ex.story=null;ex.storyAr=null;exBuild()});
 $$('[data-exv]').forEach(i=>i.addEventListener('input',()=>{ex.v[i.dataset.exv]=i.value;ex.story=null;ex.storyAr=null;exUpdate()}));exUpdate()}
function exSolve(){const K=EXK[exk],val={},bad=[];
 K.vars.forEach(v=>{if(v===ex.find)return;const x=num(ex.v[v]),q=qOf(v);let ok=isFinite(x);if(q==='T'){ok=ok&&(x+(ex.u.T==='°C'?K0:0))>0}else ok=ok&&x>0;if(!ok)bad.push(v);else val[v]=q==='T'?x+(ex.u.T==='°C'?K0:0):x});
 $$('[data-exv]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.exv)));if(bad.length)return null;
 const f=ex.find,q=qOf(f),s=iOf(f);let X;
 if(exk==='graham'){X=Math.sqrt(val.MB/val.MA);return {val,X,f,q:'r'}}
 if(exk==='ideal'){const Ru=RU[ex.u.P][2],V=val.V!=null?val.V*(ex.u.V==='mL'?.001:1):null;const v2={...val};if(V!=null)v2.V=V;
  X=f==='n'?v2.P*v2.V/(Ru*v2.T):f==='P'?v2.n*Ru*v2.T/v2.V:f==='V'?v2.n*Ru*v2.T/v2.P:v2.P*v2.V/(v2.n*Ru);if(f==='V'&&ex.u.V==='mL')X*=1000;return {val:v2,X,f,q}}
 const o=s==='1'?'2':'1',has=c=>K.vars.includes(c+'1'),gv_=(c,i)=>has(c)?val[c+i]:1;
 const Ko=gv_('P',o)*gv_('V',o)/gv_('T',o);
 X=q==='P'?Ko*gv_('T',s)/gv_('V',s):q==='V'?Ko*gv_('T',s)/gv_('P',s):gv_('P',s)*gv_('V',s)/Ko;
 return {val,X,f,q,s,o}}
const uText=(q)=>q==='T'?'K':q==='n'?'mol':q==='M'?'g/mol':ex.u[q];
function ansText(r){if(r.q==='r')return fx(r.X,2);if(r.q==='T')return `${sf(r.X)} K`+(ex.u.T==='°C'?` = ${fx(r.X-K0,r.X-K0>=100||r.X-K0<=-100?0:1)} °C`:'');return `${sf(r.X)} ${r.q==='V'&&exk==='ideal'?ex.u.V:uText(r.q)}`}
function exUpdate(){const m=$('#exMsg'),t=$('#exText'),r=exSolve();if(!r){m.innerHTML=ar()?`اكتب رقمًا موجبًا في كل مربع أحمر. يجب أن تكون درجات الحرارة أعلى من ${BDI('−273 °C (0 K)')}.`:'Type a positive number in each red box. Temperatures must be above −273 °C (0 K).';t.innerHTML='';return null}
 m.textContent=tr('Ready. Press “Solve it in the lab” to work through it step by step.','جاهز. اضغط «حلّه في المختبر» للحل خطوة بخطوة.');
 if(ex.story){t.innerHTML=ar()?(ex.storyAr||ex.story):ex.story;return r}
 const K=EXK[exk];
 if(ar()){
  const kn=K.vars.filter(v=>v!==ex.find).map(v=>BDI(`${symb(v)} = ${ex.v[v]} ${qOf(v)==='n'?'mol':qOf(v)==='M'?'g/mol':ex.u[qOf(v)]}`)).join('، ');
  t.innerHTML=exk==='graham'?`الكتلة المولية للغاز ${BDI('A')} هي ${BDI(`M<sub>A</sub> = ${ex.v.MA} g/mol`)} وللغاز ${BDI('B')} هي ${BDI(`M<sub>B</sub> = ${ex.v.MB} g/mol`)}. بكم مرة ينتشر الغاز ${BDI('A')} أسرع من الغاز ${BDI('B')}؟`:`${exk==='ideal'?'غاز':'عينة غاز'}: ${kn}. ${K.keepAr} أوجد <b>${BDI(symb(ex.find))}</b>.`;
 }else{
  const kn=K.vars.filter(v=>v!==ex.find).map(v=>`${symb(v)} = ${ex.v[v]} ${qOf(v)==='n'?'mol':qOf(v)==='M'?'g/mol':ex.u[qOf(v)]}`).join(', ');
  t.innerHTML=exk==='graham'?`Gas A has M<sub>A</sub> = ${ex.v.MA} g/mol and gas B has M<sub>B</sub> = ${ex.v.MB} g/mol. How many times faster does gas A diffuse than gas B?`:`${exk==='ideal'?'A gas':'A sample of gas'}: ${kn}. ${K.keep} Find <b>${symb(ex.find)}</b>.`;
 }
 return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.find=d.find;ex.u={P:'kPa',V:'L',T:'K',...d.u};ex.v={...d.v};ex.story=d.s;ex.storyAr=d.sAr;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));
let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
const calc=t=>calcLtr(t);
/* formula tokens: [q,i] symbols, strings are operators */
function forms(r){const s=r.s,o=r.o,q=r.q;
 if(exk==='boyle')return q==='V'?[['P',o],['V',o],'÷',['P',s]]:[['P',o],['V',o],'÷',['V',s]];
 if(exk==='charles')return q==='V'?[['V',o],'×',['T',s],'÷',['T',o]]:[['T',o],'×',['V',s],'÷',['V',o]];
 if(exk==='gay')return q==='P'?[['P',o],'×',['T',s],'÷',['T',o]]:[['T',o],'×',['P',s],'÷',['P',o]];
 return q==='V'?[['P',o],['V',o],['T',s],'÷','(',['T',o],['P',s],')']:q==='P'?[['P',o],['V',o],['T',s],'÷','(',['T',o],['V',s],')']:[['T',o],['P',s],['V',s],'÷','(',['P',o],['V',o],')']}
function tokStr(tk,r,numeric){let out='',prev=false;tk.forEach(t=>{if(typeof t==='string'){out+=t==='('?' (':t===')'?')':` ${t} `;prev=t===')';return}
 const [q,i]=t,v=q+i,val=q==='T'?sf(r.val[v],3)+' K':`${ex.v[v]} ${ex.u[q]}`;out+=(prev?(numeric?' × ':''):'')+(numeric?val:q+SUBD[i]);prev=true});return out.replace(/\s+/g,' ').replace('( ','(').trim()}
function unitLines(r){const L=[];if(exk==='graham')return L;const K=EXK[exk];
 if(ex.u.T==='°C')K.vars.filter(v=>qOf(v)==='T'&&v!==ex.find).forEach(v=>L.push(`${symT(v)} = ${String(ex.v[v]).replace('-','−')} + 273 = ${sf(r.val[v],3)} K`));
 if(exk==='ideal'&&ex.u.V==='mL'&&ex.find!=='V')L.push(`V = ${ex.v.V} mL ÷ 1000 = ${sf(r.val.V,3)} L`);return L}
/* how the lab can show the same change */
function labPlan(r){const v=r.val,Pk=x=>x*UN.P.find(u=>u[0]===ex.u.P)[1],Vl=x=>x*(ex.u.V==='mL'?.001:1);
 const full={...v};full[r.f]=r.X;const inV=x=>x>=VMIN&&x<=VMAX,inT=x=>x>=TMIN&&x<=TMAX,inN=x=>x>=NMIN&&x<=NMAX;
 if(exk==='ideal'){const P=Pk(full.P),V=r.f==='V'?Vl(r.X):full.V,T=full.T,n=full.n;return inV(V)&&inT(T)&&inN(n)?{law:'ideal',s1:{V,T,n},exact:true,P}:null}
 const T1=full.T1,T2=full.T2,V1=full.V1!=null?Vl(full.V1):null,V2=full.V2!=null?Vl(full.V2):null,P1=full.P1!=null?Pk(full.P1):null;
 let tA,tB,vA,vB,ex_=true;
 if(T1!=null){if(inT(T1)&&inT(T2)){tA=T1;tB=T2}else{const k=T2/T1;if(k<1/6||k>6)return null;tA=Math.sqrt(TMIN*TMAX/k);tB=tA*k;ex_=false}}
 if(V1!=null){if(inV(V1)&&inV(V2)){vA=V1;vB=V2}else{const k=V2/V1;if(k<.1||k>10)return null;vA=Math.sqrt(VMIN*VMAX/k);vB=vA*k;ex_=false}}
 if(exk==='boyle'){let T=300,n=P1*vA/(R*T),m=ex_;if(!inN(n)){n=clamp(n,NMIN,NMAX);T=P1*vA/(n*R)}if(!inT(T)||!ex_){T=300;n=0.1;m=false}return {law:'boyle',s1:{V:vA,T,n},s2:{V:vB},exact:m}}
 if(exk==='charles'){let vs=vA;if(!ex_||vs==null)vs=Math.sqrt(VMIN*VMAX*tA/tB);return {law:'charles',s1:{T:tA,n:0.1,P0:0.1*R*tA/vs},s2:{T:tB},exact:ex_}}
 if(exk==='gay'){let n=0.1,V=2.5,m=false;if(ex_)for(const nn of [0.1,0.2,0.05,0.3,0.4,0.5]){const VV=nn*R*tA/P1;if(inV(VV)){n=nn;V=VV;m=true;break}}return {law:'gay',s1:{V,T:tA,n},s2:{T:tB},exact:m}}
 let n=P1*vA/(R*tA),m=ex_&&inN(n);if(!m)n=0.1;return {law:'comb',s1:{V:vA,T:tA,n},s2:{V:vB,T:tB},exact:m}}
function labTo(law,s){go('lab');if(g.law!==law)setLaw(law);if(law==='charles'){g.n=s.n??g.n;g.P0=s.P0??g.P0;g.T=s.T??g.T;fitCharles()}else{if(s.n!=null)g.n=s.n;if(s.V!=null)g.V=s.V;if(s.T!=null)g.T=s.T}sync()}
function solveInLab(){if(!window.Tour)return;const r=exUpdate();if(!r){$('#exMsg').textContent=tr('Fix the red box first.','صحّح المربع الأحمر أولًا.');return}
 const steps=exk==='graham'?grSteps(r):exk==='ideal'?idSteps(r):lawSteps(r);
 setTimeout(()=>Tour.start(steps,{label:tr('Exercise','تمرين'),skipText:tr('Stop','إيقاف'),backText:tr('Back','السابق'),nextText:tr('Next','التالي'),doneText:tr('Finish','إنهاء'),lazy:true}),80)}
$('#exSolve').onclick=solveInLab;
function lawSteps(r){const K=EXK[exk],L=LAWS[K.law],plan=r.s==='1'?null:labPlan(r),U=unitLines(r),tk=forms(r),S=[];
 const known=K.vars.filter(v=>v!==r.f).map(v=>ar()?BDI(symT(v)):symT(v)).join(ar()?'، ':', ');
 S.push({title:tr('Solve it in the lab','حلّه في المختبر'),
  html:ar()?`<p>هذا <b>${L.hAr}</b>. ${K.keepAr}</p>`+calc(L.eq)+`<p>نعرف ${known} ونريد <b>${BDI(symT(r.f))}</b>.</p>`
   :`<p>This is <b>${L.h.replace("'","’")}</b>. ${K.keep}</p>`+calc(L.eq)+`<p>We know ${known} and want <b>${symT(r.f)}</b>.</p>`});
 if(U.length||K.vars.some(v=>qOf(v)==='T'))S.push({title:tr('1 · Temperatures in kelvin','1 · درجات الحرارة بالكلفن'),
  html:(U.length?calc(U.join('\n')):`<p>${tr('The temperatures are already in kelvin.','درجات الحرارة بالكلفن بالفعل.')}</p>`)+`<p>${tr('Gas laws only work with kelvin: at 0 K the particles would stop moving. Add 273 to a Celsius temperature.',`تعمل قوانين الغازات بدرجة الحرارة المطلقة (كلفن) فقط: عند ${BDI('0 K')} تتوقف الجسيمات عن الحركة. أضف ${BDI('273')} إلى الدرجة المئوية.`)}</p>`});
 if(plan){const D=plan.s1,E=plan.s2;
  S.push({el:'#lawSeg',title:tr('In the lab: '+L.h,'في المختبر: '+L.hAr),
   html:ar()?`<p>المختبر مضبوط على <b>${L.shortAr}</b> وفيه الغاز عند الحالة الأولى (الحالة 1).</p>`+(plan.exact?'':'<p>يستخدم المختبر أرقامًا تناسب تدريجاته، لكن <b>نسبة</b> التغيّر هي نفسها في تمرينك.</p>')
    :`<p>The lab is on <b>${{boyle:'Boyle',charles:'Charles',gay:'Gay-Lussac',comb:'Combined'}[K.law]}</b> and holds the starting gas (state 1).</p>`+(plan.exact?'':'<p>The lab uses numbers that fit on its scales, but the <b>ratio</b> of the change is the same as in your exercise.</p>'),
   onShow:()=>labTo(K.law,D)});
  S.push({el:'#recBtn',title:tr('Record state 1','سجّل الحالة 1'),
   html:tr('<p>Press <b>Record this point</b>.</p>','<p>اضغط <b>سجّل هذه النقطة</b>.</p>'),
   wait:()=>g.pts.length>=1,doIt:record,doLabel:tr('Do it for me','نفّذها لي'),
   done:()=>ar()?`الحالة 1: ${LRI(`P = ${kpa(Pnow())} kPa`)}، ${LRI(`V = ${fx(g.V,2)} L`)}، ${LRI(`T = ${Math.round(g.T)} K`)}.`:`State 1: P = ${kpa(Pnow())} kPa, V = ${fx(g.V,2)} L, T = ${Math.round(g.T)} K.`,auto:900});
  const want=()=>(E.V==null||Math.abs(g.V-E.V)<0.035)&&(E.T==null||Math.abs(g.T-E.T)<3.5);
  const snap=()=>{if(g.law==='charles'){g.T=E.T;fitCharles()}else{if(E.V!=null)g.V=E.V;if(E.T!=null)g.T=E.T}sync()};
  const cu=(K.law==='boyle'&&r.q==='V')||((K.law==='charles'||K.law==='gay')&&r.q==='T')||(K.law==='comb'&&(r.q==='V'||r.q==='T'));
  const Tt=E.T??D.T,Vt=K.law==='charles'?D.n*R*E.T/D.P0:(E.V??D.V),Pt=K.law==='charles'?D.P0:D.n*R*Tt/Vt,giv=K.law==='charles'?'V2':'P2';
  const what=ar()?[E.V!=null?`الحجم إلى <b>${BDI(fx(E.V,2)+' L')}</b>`:'',E.T!=null?`درجة الحرارة إلى <b>${BDI(Math.round(E.T)+' K')}</b>`:''].filter(Boolean).join(' و')
   :[E.V!=null?`volume to <b>${fx(E.V,2)} L</b>`:'',E.T!=null?`temperature to <b>${Math.round(E.T)} K</b>`:''].filter(Boolean).join(' and the ');
  const hm=ar()?(cu?(K.law==='comb'&&r.q==='V'?`<p>اضبط درجة الحرارة على <b>${BDI(Math.round(E.T)+' K')}</b>.</p>`:K.law==='comb'&&r.q==='T'?`<p>اضبط الحجم على <b>${BDI(fx(E.V,2)+' L')}</b>.</p>`:'')+`<p>${K.law==='comb'?'ثم حرّك':'حرّك'} ${r.q==='V'?'المكبس':'درجة الحرارة'} حتى يُظهر ${K.law==='charles'?`المختبر الحجم <b>${BDI(fx(Vt,2)+' L')}</b>`:`المقياس <b>${BDI(kpa(Pt)+' kPa')}</b>`}${plan.exact?` (أي ${BDI(`${symT(giv)} = ${ex.v[giv]} ${K.law==='charles'?ex.u.V:ex.u.P}`)})`:''}.</p>`:`<p>اضبط ${what}. راقب ${K.law==='charles'?'المكبس':'المقياس'}.</p>`)
   :(cu?(K.law==='comb'&&r.q==='V'?`<p>Set the temperature to <b>${Math.round(E.T)} K</b>.</p>`:K.law==='comb'&&r.q==='T'?`<p>Set the volume to <b>${fx(E.V,2)} L</b>.</p>`:'')+`<p>${K.law==='comb'?'Then m':'M'}ove ${r.q==='V'?'the piston':'the temperature'} until the ${K.law==='charles'?`volume reads <b>${fx(Vt,2)} L</b>`:`gauge reads <b>${kpa(Pt)} kPa</b>`}${plan.exact?` (that is ${symT(giv)} = ${ex.v[giv]} ${K.law==='charles'?ex.u.V:ex.u.P})`:''}.</p>`:`<p>Move the ${what}. Watch the ${K.law==='charles'?'piston':'gauge'}.</p>`);
  S.push({el:()=>$(K.law==='comb'?'#ctlCard':cu?(r.q==='V'?'#fV':'#fT'):(E.V!=null?'#fV':'#fT')),title:tr('Make the change','نفّذ التغيير'),html:hm,wait:want,doIt:snap,doLabel:tr('Do it for me','نفّذها لي'),
   done:()=>{snap();return ar()?`الآن ${LRI(`P = ${kpa(Pnow())} kPa`)}، ${LRI(`V = ${fx(g.V,2)} L`)}، ${LRI(`T = ${Math.round(g.T)} K`)}.`:`Now P = ${kpa(Pnow())} kPa, V = ${fx(g.V,2)} L, T = ${Math.round(g.T)} K.`}});
  S.push({el:'#recBtn',title:tr('Record state 2','سجّل الحالة 2'),html:tr('<p>Record the new point.</p>','<p>سجّل النقطة الجديدة.</p>'),
   wait:()=>g.pts.length>=2,doIt:record,doLabel:tr('Do it for me','نفّذها لي'),
   done:tr('Look at the last column of the table: it did not change.','انظر إلى العمود الأخير في الجدول: لم يتغير.'),auto:900});
  const qn=r.q;
  S.push({el:()=>$('#ptTbl').closest('.group'),title:tr('What the lab shows','ماذا يُظهر المختبر'),html:'',onShow:function(){this.html=(()=>{const p1=g.pts[g.pts.length-2],p2=g.pts[g.pts.length-1];if(!p1||!p2)return tr('<p>Record both points first.</p>','<p>سجّل النقطتين أولًا.</p>');
   const k={P:p2.P/p1.P,V:p2.V/p1.V,T:p2.T/p1.T}[qn],kx=r.s==='2'?r.X/r.val[r.q+'1']:r.val[r.q+'2']/r.X;
   if(ar())return `<p>تغيّر ${qn==='P'?'الضغط':qn==='V'?'الحجم':'درجة الحرارة'} بمعامل مقداره <b>${BDI(fx(k,3))}</b> في المختبر.</p>`+(plan.exact?`<p>يُعطي المختبر ${BDI(qn==='P'?kpa(p2.P)+' kPa = '+fx(p2.P/101.3,3)+' atm':qn==='V'?fx(p2.V,2)+' L':Math.round(p2.T)+' K')}: وهو حل تمرينك.</p>`:`<p>في تمرينك المعامل نفسه: ${BDI(fx(kx,3))}.</p>`);
   return `<p>${qn==='P'?'Pressure':qn==='V'?'Volume':'Temperature'} changed by a factor of <b>${fx(k,3)}</b> in the lab.</p>`+(plan.exact?`<p>The lab gives ${qn==='P'?kpa(p2.P)+' kPa = '+fx(p2.P/101.3,3)+' atm':qn==='V'?fx(p2.V,2)+' L':Math.round(p2.T)+' K'}: the answer to your exercise.</p>`:`<p>Your exercise has the same factor, ${fx(kx,3)}.</p>`)})()}});
 }
 S.push({title:tr((S.length>2?'':'2 · ')+'Rearrange and substitute',(S.length>2?'':'2 · ')+'رتّب المعادلة وعوّض'),
  html:calc(`${symT(r.f)} = ${tokStr(tk,r,false)}\n${symT(r.f)} = ${tokStr(tk,r,true)}\n${symT(r.f)} = ${ansText(r)}`)+(r.q==='T'?'':`<p>${tr('The units of the other quantity cancel, so the answer comes out in the same unit you used.','تُختصر وحدات الكمية الأخرى، فتظهر الإجابة بالوحدة نفسها التي استخدمتها.')}</p>`)});
 S.push({title:tr('Your answer','إجابتك'),
  html:calc(`${symT(r.f)} = ${ansText(r)}`)+(ar()?`<p>تحقّق من منطقية الإجابة: ${checkWords(r)}</p><p>قرّب النتيجة إلى عدد الأرقام المعنوية في المعطيات.</p>`:`<p>Check it makes sense: ${checkWords(r)}</p><p>Round to the number of significant figures in the data.</p>`)});return S}
function checkWords(r){const v=r.val,q=r.q,s=r.s,o=r.o;
 if(ar()){
  if(exk==='boyle')return q==='V'?(v['P'+s]>v['P'+o]?'ارتفع الضغط فانخفض الحجم.':'انخفض الضغط فازداد الحجم.'):(v['V'+s]>v['V'+o]?'ازداد الحجم فانخفض الضغط.':'انخفض الحجم فارتفع الضغط.');
  if(exk==='charles')return q==='V'?(v['T'+s]>v['T'+o]?'غاز أسخن، حجم أكبر.':'غاز أبرد، حجم أصغر.'):(v['V'+s]>v['V'+o]?'حجم أكبر يحتاج إلى درجة حرارة أعلى.':'حجم أصغر يعني درجة حرارة أقل.');
  if(exk==='gay')return q==='P'?(v['T'+s]>v['T'+o]?'غاز أسخن، ضغط أعلى.':'غاز أبرد، ضغط أقل.'):'يتغير الضغط ودرجة الحرارة بالكلفن بالمعامل نفسه.';
  return `تبقى قيمة ${BDI('PV ÷ T')} نفسها قبل التغيير وبعده.`;
 }
 if(exk==='boyle')return q==='V'?(v['P'+s]>v['P'+o]?'the pressure went up, so the volume went down.':'the pressure went down, so the volume went up.'):(v['V'+s]>v['V'+o]?'the volume went up, so the pressure went down.':'the volume went down, so the pressure went up.');
 if(exk==='charles')return q==='V'?(v['T'+s]>v['T'+o]?'hotter gas, bigger volume.':'colder gas, smaller volume.'):(v['V'+s]>v['V'+o]?'bigger volume needs a higher temperature.':'smaller volume means a lower temperature.');
 if(exk==='gay')return q==='P'?(v['T'+s]>v['T'+o]?'hotter gas, higher pressure.':'colder gas, lower pressure.'):'pressure and kelvin temperature change by the same factor.';
 return 'PV ÷ T is the same before and after.'}
function idSteps(r){const Ru=RU[ex.u.P],plan=labPlan(r),U=unitLines(r),f=r.f,v=r.val;
 const sym={P:`${ex.v.P} ${ex.u.P}`,V:`${sf(v.V,3)} L`,n:`${ex.v.n} mol`,T:`${sf(v.T,3)} K`},rr=`${Ru[0]} ${Ru[1]}`;
 const F={n:['n = PV ÷ RT',`n = ${sym.P} × ${sym.V} ÷ (${rr} × ${sym.T})`],P:['P = nRT ÷ V',`P = ${sym.n} × ${rr} × ${sym.T} ÷ ${sym.V}`],V:['V = nRT ÷ P',`V = ${sym.n} × ${rr} × ${sym.T} ÷ ${sym.P}`],T:['T = PV ÷ nR',`T = ${sym.P} × ${sym.V} ÷ (${sym.n} × ${rr})`]}[f];
 const S=[{title:tr('Solve it in the lab','حلّه في المختبر'),
  html:ar()?`<p>يربط قانون الغاز المثالي بين الضغط والحجم والكمية ودرجة الحرارة:</p>`+calc('PV = nRT')+`<p>اختر ${BDI('R')} لتناسب وحدة الضغط (${BDI(ex.u.P)}): <b>${BDI('R = '+rr)}</b>.</p>`
   :'<p>The ideal gas law links pressure, volume, amount and temperature:</p>'+calc('PV = nRT')+`<p>Pick R to match the pressure unit (${ex.u.P}): <b>R = ${rr}</b>.</p>`}];
 if(U.length)S.push({title:tr('1 · Units','1 · الوحدات'),html:calc(U.join('\n'))+`<p>${tr('V must be in litres and T in kelvin.',`يجب أن يكون ${BDI('V')} باللتر و${BDI('T')} بالكلفن.`)}</p>`});
 if(plan)S.push({el:()=>$('#rP').closest('.group'),title:tr('In the lab','في المختبر'),
  html:ar()?`<p>المختبر مضبوط على ${BDI(`V = ${fx(plan.s1.V,2)} L`)} و${BDI(`T = ${Math.round(plan.s1.T)} K`)} و${BDI(`n = ${fx(plan.s1.n,3)} mol`)}.</p><p>يُظهر مقياس الضغط <b>${BDI(`${kpa(plan.P)} kPa = ${fx(plan.P/101.3,3)} atm`)}</b>: وهو الغاز نفسه في تمرينك.</p>`
   :`<p>The lab is set to V = ${fx(plan.s1.V,2)} L, T = ${Math.round(plan.s1.T)} K and n = ${fx(plan.s1.n,3)} mol.</p><p>Its pressure gauge reads <b>${kpa(plan.P)} kPa = ${fx(plan.P/101.3,3)} atm</b>: the same gas as in your exercise.</p>`,
  onShow:()=>labTo('ideal',plan.s1)});
 else S.push({title:tr('Too big for the lab','خارج نطاق المختبر'),
  html:ar()?`<p>هذه الأعداد خارج حدود أسطوانة المختبر (${BDI('0.5–5 L, 100–600 K, 0.05–0.5 mol')})، لذا نحلّها على الورق فقط.</p>`
   :'<p>These numbers are outside the lab’s cylinder (0.5–5 L, 100–600 K, 0.05–0.5 mol), so we solve it on paper only.</p>'});
 S.push({title:tr('Rearrange and substitute','رتّب المعادلة وعوّض'),html:calc(`${F[0]}\n${F[1]}\n${f} = ${ansText(r)}`)});
 S.push({title:tr('Your answer','إجابتك'),html:calc(`${f} = ${ansText(r)}`)+`<p>${tr('Round to the number of significant figures in the data.','قرّب النتيجة إلى عدد الأرقام المعنوية في المعطيات.')}</p>`});return S}
function grSteps(r){const ia=GASES.findIndex(q=>Math.abs(q[2]-r.val.MA)<.06),ib=GASES.findIndex(q=>Math.abs(q[2]-r.val.MB)<.06),S=[];
 S.push({title:tr('Solve it in the lab','حلّه في المختبر'),
  html:ar()?`<p>قانون غراهام: عند درجة الحرارة نفسها، تتحرك الجسيمات الأخف أسرع.</p>`+calcRtl(`معدل A ÷ معدل B = ${BDI('√(M<sub>B</sub> ÷ M<sub>A</sub>)')}`)
   :'<p>Graham’s law: at the same temperature, lighter particles move faster.</p>'+calc('Rate A ÷ Rate B = √(M_B ÷ M_A)')});
 if(ia>=0&&ib>=0){
  S.push({el:'#gA',title:tr('Choose the gases','اختر الغازين'),
   html:ar()?`<p>الغاز ${BDI('A')} هو ${BDI(GASES[ia][0])}، والغاز ${BDI('B')} هو ${BDI(GASES[ib][0])}.</p>`
    :`<p>Gas A is ${GASES[ia][0]}, gas B is ${GASES[ib][0]}.</p>`,
   onShow:()=>{go('graham');gh.a=ia;gh.b=ib;$('#gA').value=ia;$('#gB').value=ib;gReset()}});
  S.push({el:'#gGo',title:tr('Race them','سابقهما'),
   html:tr('<p>Press <b>Open both ends</b> and watch the two gases spread.</p>','<p>اضغط <b>افتح الطرفين</b> وراقب انتشار الغازين.</p>'),
   wait:()=>gh.done,doIt:()=>{if(!gh.run)gGo()},doLabel:tr('Do it for me','نفّذها لي'),
   done:()=>{const [a,b]=gD();return ar()?`${LRI(`A: ${fx(a,1)} cm`)}، ${LRI(`B: ${fx(b,1)} cm`)}. النسبة ${LRI(fx(a/b,2))}.`:`A: ${fx(a,1)} cm, B: ${fx(b,1)} cm. Ratio ${fx(a/b,2)}.`}});
 }
 const lr=ia>=0&&ib>=0?Math.sqrt(GASES[ib][2]/GASES[ia][2]):null;
 S.push({title:tr('Substitute','عوّض'),
  html:(ar()?calcRtl(`معدل A ÷ معدل B = ${BDI(`√(${ex.v.MB} ÷ ${ex.v.MA})`)}<br>= ${BDI(`√${fx(r.val.MB/r.val.MA,3)}`)}<br>= ${BDI(fx(r.X,2))}`)
   :calc(`Rate A ÷ Rate B = √(${ex.v.MB} ÷ ${ex.v.MA})\n               = √${fx(r.val.MB/r.val.MA,3)}\n               = ${fx(r.X,2)}`))
   +(lr&&fx(lr,2)!==fx(r.X,2)?(ar()?`<p>استخدم المختبر ${BDI(fx(GASES[ia][2],2))} و${BDI(fx(GASES[ib][2],2)+' g/mol')} وحصل على ${BDI(fx(lr,2))}. الفرق البسيط ناتج عن تقريب الكتل المولية.</p>`
    :`<p>The lab used ${fx(GASES[ia][2],2)} and ${fx(GASES[ib][2],2)} g/mol and got ${fx(lr,2)}. The small difference comes from rounding the molar masses.</p>`):'')});
 S.push({title:tr('Your answer','إجابتك'),
  html:(ar()?calcRtl(`معدل A ÷ معدل B = ${BDI(fx(r.X,2))}`)+`<p>معدل انتشار الغاز ${BDI('A')} يساوي معدل انتشار الغاز ${BDI('B')} مضروبًا في ${BDI(fx(r.X,2))}${r.X>=1?'':' (أي أنه أبطأ)'}.</p>`
   :calc(`Rate A ÷ Rate B = ${fx(r.X,2)}`)+`<p>Gas A diffuses ${fx(r.X,2)} times ${r.X>=1?'faster':'as fast'} than gas B${r.X>=1?'':' (it is slower)'}.</p>`)});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const uniqVals=(right,wr,unit,f=sf)=>{const s=[right,...wr].map(x=>f(x)+unit),o=[];s.forEach(x=>{if(!o.includes(x))o.push(x)});let k=1;while(o.length<4){const x=f(right*(1+.37*k++))+unit;if(!o.includes(x))o.push(x)}return o.slice(0,4)};
const CONCEPT=[
 [['At constant temperature, the volume of a gas is halved. What happens to its pressure?','عند ثبات درجة الحرارة، قلّ حجم غاز إلى النصف. ماذا يحدث لضغطه؟'],
  [['It doubles','It halves','It stays the same','It becomes four times bigger'],['يصبح ضعف ما كان','يصبح نصف ما كان','يبقى ثابتًا','يصبح أربعة أضعاف ما كان']],
  ['Boyle’s law: P × V stays the same, so half the volume means twice the pressure.',`قانون بويل: تبقى قيمة ${LRI('P × V')} ثابتة، لذا نصف الحجم يعني ضعف الضغط.`]],
 [['Why must temperatures be in kelvin in gas law calculations?','لماذا يجب استخدام الكلفن لدرجة الحرارة في حسابات قوانين الغازات؟'],
  [['Volume and pressure are proportional to the kelvin temperature','Kelvin numbers are bigger','Celsius cannot be used for gases','The kelvin scale has no negative numbers in water'],['يتناسب الحجم والضغط طرديًا مع درجة الحرارة بالكلفن','أرقام الكلفن أكبر','لا يمكن استخدام الدرجة المئوية للغازات','ليس في مقياس الكلفن أرقام سالبة للماء']],
  ['At 0 K a gas would have no volume and no pressure. Only the kelvin scale starts there.',`عند ${LRI('0 K')} ينعدم حجم الغاز وضغطه نظريًا. ومقياس الكلفن وحده يبدأ من هذه النقطة.`]],
 [['On a Charles’s law graph of V against T (°C), the line meets V = 0 at…',`في منحنى قانون شارل (${LRI('V')} مقابل ${LRI('T (°C)')})، يقطع الخط المحور ${LRI('V = 0')} عند…`],
  [['−273 °C','0 °C','100 °C','−100 °C'],['−273 °C','0 °C','100 °C','−100 °C']],
  ['Extending the line gives −273 °C: absolute zero, 0 K.',`مدّ الخط يُعطي ${LRI('−273 °C')}: الصفر المطلق (${LRI('0 K')}).`]],
 [['Real gases behave least like ideal gases at…','تكون الغازات الحقيقية أبعد ما يمكن عن سلوك الغاز المثالي عند…'],
  [['High pressure and low temperature','Low pressure and high temperature','Room conditions','Any pressure if the gas is light'],['ضغط مرتفع ودرجة حرارة منخفضة','ضغط منخفض ودرجة حرارة مرتفعة','ظروف الغرفة','أي ضغط إذا كان الغاز خفيفًا']],
  ['Particles are close together and slow, so their own volume and the attractions between them matter.',`تكون الجسيمات متقاربة وبطيئة، فيؤثر حجمها وقوى التجاذب بينها في السلوك.`]],
 [['Avogadro’s principle: equal volumes of gases at the same temperature and pressure contain…','مبدأ أفوجادرو: تحتوي الحجوم المتساوية من الغازات عند درجة الحرارة والضغط نفسيهما على…'],
  [['Equal numbers of particles','Equal masses','Equal densities','Equal numbers of atoms in each molecule'],['أعداد متساوية من الجسيمات','كتل متساوية','كثافات متساوية','أعداد متساوية من الذرات في كل جزيء']],
  ['The volume depends on the number of particles, not on what they are.',`يعتمد الحجم على عدد الجسيمات، لا على نوعها.`]],
 [['What is the volume of 1 mol of any gas at STP (0 °C and 1 atm)?',`ما حجم مول واحد من أي غاز عند الظروف القياسية ${LRI('STP (0 °C, 1 atm)')}؟`],
  [['22.4 L','1.00 L','24.0 L','8.31 L'],['22.4 L','1.00 L','24.0 L','8.31 L']],
  ['The molar volume at STP is 22.4 L.',`الحجم المولي عند الظروف القياسية (${LRI('STP')}) هو ${LRI('22.4 L')}.`]],
 [['What causes the pressure of a gas?','ما الذي يسبّب ضغط الغاز؟'],
  [['Particles hitting the walls of the container','Particles attracting each other','The weight of the particles','Particles stopping at the walls'],['تصادم الجسيمات مع جدران الوعاء','تجاذب الجسيمات فيما بينها','وزن الجسيمات','توقف الجسيمات عند الجدران']],
  ['Pressure is force per area from collisions with the walls.',`الضغط هو القوة لكل وحدة مساحة الناتجة عن التصادمات مع الجدران.`]],
 [['Which gas diffuses fastest at the same temperature?','أي غاز ينتشر أسرع عند درجة الحرارة نفسها؟'],
  [['H₂','He','N₂','CO₂'],['H₂','He','N₂','CO₂']],
  ['H₂ has the smallest molar mass (2.02 g/mol), so its particles are fastest.',`يمتلك ${LRI('H₂')} أصغر كتلة مولية (${LRI('2.02 g/mol')})، لذا جسيماته هي الأسرع.`]],
 [['Gas in a rigid container is heated. Why does the pressure rise?','سُخّن غاز داخل وعاء صلب ثابت الحجم. لماذا يرتفع الضغط؟'],
  [['The particles move faster and hit the walls harder and more often','The particles get bigger','More particles are made','The container gets smaller'],['تتحرك الجسيمات أسرع وتصطدم بالجدران بقوة أكبر وعدد مرات أكثر','تصبح الجسيمات أكبر حجمًا','تتكوّن جسيمات جديدة','يصغر حجم الوعاء']],
  ['Higher temperature means more kinetic energy, so more force on the walls.',`ارتفاع درجة الحرارة يعني طاقة حركية أكبر، وبالتالي قوة أكبر على الجدران.`]],
 [[`In PV = nRT with P in kPa and V in L, which value of R do you use?`,`في ${LRI('PV = nRT')} عندما يكون ${LRI('P')} بوحدة ${LRI('kPa')} و${LRI('V')} بوحدة ${LRI('L')}، أي قيمة لـ ${LRI('R')} تستخدم؟`],
  [['8.314 L·kPa/(mol·K)','0.0821 L·atm/(mol·K)','62.4 L·mmHg/(mol·K)','1.00'],['8.314 L·kPa/(mol·K)','0.0821 L·atm/(mol·K)','62.4 L·mmHg/(mol·K)','1.00']],
  ['Match R to the pressure unit: kPa → 8.314.',`طابق ${LRI('R')} مع وحدة الضغط: ${LRI('kPa → 8.314')}.`]],
 [['The combined gas law holds which quantity constant?','أي كمية يبقيها القانون المشترك للغازات ثابتة؟'],
  [['The amount of gas','The temperature','The pressure','The volume'],['كمية الغاز','درجة الحرارة','الضغط','الحجم']],
  ['P₁V₁/T₁ = P₂V₂/T₂ for a fixed amount of gas.',`${LRI('P₁V₁/T₁ = P₂V₂/T₂')} لكمية ثابتة من الغاز.`]]
];
const GEN=[
 ()=>{const P1=rint(8,30)*10,V1=rint(10,50)/10,P2=P1*pick([2,3,.5,1.5,.75]),V2=P1*V1/P2,opts=uniqVals(V2,[V1*P2/P1,P1*P2/V1/100,V1],' L');
  return {q:[`A gas has a volume of ${fx(V1,1)} L at ${P1} kPa. The pressure changes to ${sf(P2)} kPa at the same temperature. What is the new volume?`,`يشغل غاز حجمًا قدره ${LRI(fx(V1,1)+' L')} عند ${LRI(P1+' kPa')}. تغيّر الضغط إلى ${LRI(sf(P2)+' kPa')} عند درجة الحرارة نفسها. ما الحجم الجديد؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Boyle’s law: V₂ = P₁V₁ ÷ P₂ = ${P1} × ${fx(V1,1)} ÷ ${sf(P2)} = ${sf(V2)} L. Higher pressure, smaller volume.`,`قانون بويل: ${LRI(`V₂ = P₁V₁ ÷ P₂ = ${P1} × ${fx(V1,1)} ÷ ${sf(P2)} = ${sf(V2)} L`)}. ضغط أعلى يعني حجمًا أصغر.`]}},
 ()=>{const V1=rint(15,40)/10,t1=rint(1,4)*10,t2=rint(6,12)*10,V2=V1*(t2+K0)/(t1+K0),opts=uniqVals(V2,[V1*t2/t1,V1*(t1+K0)/(t2+K0),V1],' L');
  return {q:[`A balloon holds ${fx(V1,1)} L at ${t1} °C. It is heated to ${t2} °C at constant pressure. What is its new volume?`,`يحتوي بالون على ${LRI(fx(V1,1)+' L')} عند ${LRI(t1+' °C')}. سُخّن إلى ${LRI(t2+' °C')} عند ضغط ثابت. ما حجمه الجديد؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Charles’s law with kelvin: V₂ = ${fx(V1,1)} × ${t2+K0} ÷ ${t1+K0} = ${sf(V2)} L. Using °C directly gives a wrong answer.`,`قانون شارل بالكلفن: ${LRI(`V₂ = ${fx(V1,1)} × ${t2+K0} ÷ ${t1+K0} = ${sf(V2)} L`)}. استخدام ${LRI('°C')} مباشرة يُعطي إجابة خاطئة.`]}},
 ()=>{const P1=rint(10,30)*10,T1=rint(27,32)*10,T2=T1+rint(5,15)*10,P2=P1*T2/T1,opts=uniqVals(P2,[P1*T1/T2,P1+(T2-T1),P1],' kPa');
  return {q:[`A sealed can (fixed volume) holds gas at ${P1} kPa and ${T1} K. It is heated to ${T2} K. What is the new pressure?`,`تحتوي علبة مغلقة (حجم ثابت) على غاز عند ${LRI(P1+' kPa')} و${LRI(T1+' K')}. سُخّنت إلى ${LRI(T2+' K')}. ما الضغط الجديد؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Gay-Lussac’s law: P₂ = P₁T₂ ÷ T₁ = ${P1} × ${T2} ÷ ${T1} = ${sf(P2)} kPa.`,`قانون جاي-لوساك: ${LRI(`P₂ = P₁T₂ ÷ T₁ = ${P1} × ${T2} ÷ ${T1} = ${sf(P2)} kPa`)}.`]}},
 ()=>{const P=rint(90,250),V=rint(10,60)/10,T=rint(27,40)*10,n=P*V/(R*T),opts=uniqVals(n,[P*V/(R*(T-K0)),P*V/(0.0821*T),P*V*R/T],' mol');
  return {q:[`How many moles of gas are in ${fx(V,1)} L at ${P} kPa and ${T} K? (R = 8.314 L·kPa/(mol·K))`,`كم مولًا من الغاز يوجد في ${LRI(fx(V,1)+' L')} عند ${LRI(P+' kPa')} و${LRI(T+' K')}؟ (${LRI('R = 8.314 L·kPa/(mol·K)')})`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`n = PV ÷ RT = ${P} × ${fx(V,1)} ÷ (8.314 × ${T}) = ${sf(n)} mol.`,`${LRI(`n = PV ÷ RT = ${P} × ${fx(V,1)} ÷ (8.314 × ${T}) = ${sf(n)} mol`)}.`]}},
 ()=>{let a,b;do{a=rint(0,GASES.length-1);b=rint(0,GASES.length-1)}while(a===b);if(GASES[a][2]>GASES[b][2])[a,b]=[b,a];const A=GASES[a],B=GASES[b],r=Math.sqrt(B[2]/A[2]),opts=uniqVals(r,[B[2]/A[2],Math.sqrt(A[2]/B[2]),A[2]/B[2]],'',x=>fx(x,2));
  return {q:[`How many times faster does ${A[0]} (${fx(A[2],2)} g/mol) diffuse than ${B[0]} (${fx(B[2],2)} g/mol)?`,`بكم مرة ينتشر ${LRI(A[0])} (${LRI(fx(A[2],2)+' g/mol')}) أسرع من ${LRI(B[0])} (${LRI(fx(B[2],2)+' g/mol')})؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Graham’s law: √(${fx(B[2],2)} ÷ ${fx(A[2],2)}) = ${fx(r,2)}. The lighter gas is faster.`,`قانون غراهام: ${LRI(`√(${fx(B[2],2)} ÷ ${fx(A[2],2)}) = ${fx(r,2)}`)}. الغاز الأخف أسرع.`]}},
 ()=>{const a=rint(20,60),b=rint(10,50),c=rint(5,30),t=a+b+c;
  if(Math.random()<.5){const opts=uniqVals(t,[t/3,a*b*c/100,Math.max(a,b,c)],' kPa');
   return {q:[`A mixture contains N₂ at ${a} kPa, O₂ at ${b} kPa and CO₂ at ${c} kPa. What is the total pressure?`,`يحتوي خليط على ${LRI('N₂')} عند ${LRI(a+' kPa')} و${LRI('O₂')} عند ${LRI(b+' kPa')} و${LRI('CO₂')} عند ${LRI(c+' kPa')}. ما الضغط الكلي؟`],
    opts:[opts,opts],ans:0,num:true,
    exp:[`Dalton’s law: the total pressure is the sum of the partial pressures, ${a} + ${b} + ${c} = ${t} kPa.`,`قانون دالتون: الضغط الكلي هو مجموع الضغوط الجزئية، ${LRI(`${a} + ${b} + ${c} = ${t} kPa`)}.`]}}
  const opts=uniqVals(c,[t,a+b,t/3],' kPa');
  return {q:[`The total pressure of a mixture of He, Ne and Ar is ${t} kPa. He is ${a} kPa and Ne is ${b} kPa. What is the partial pressure of Ar?`,`الضغط الكلي لخليط من ${LRI('He, Ne, Ar')} هو ${LRI(t+' kPa')}. ضغط ${LRI('He')} هو ${LRI(a+' kPa')} وضغط ${LRI('Ne')} هو ${LRI(b+' kPa')}. ما الضغط الجزئي للغاز ${LRI('Ar')}؟`],
   opts:[opts,opts],ans:0,num:true,
   exp:[`Dalton’s law: P(Ar) = ${t} − ${a} − ${b} = ${c} kPa.`,`قانون دالتون: ${LRI(`P(Ar) = ${t} − ${a} − ${b} = ${c} kPa`)}.`]}},
 ()=>{const k=pick([0,1,2]);
  if(k===0){const a=rint(15,40)/10,opts=uniqVals(a*101.3,[a*760,a/101.3,a*100/7.6],' kPa');
   return {q:[`${fx(a,1)} atm is how many kPa?`,`كم يساوي ${LRI(fx(a,1)+' atm')} بوحدة ${LRI('kPa')}؟`],opts:[opts,opts],ans:0,num:true,
    exp:[`1 atm = 101.3 kPa, so ${fx(a,1)} × 101.3 = ${sf(a*101.3)} kPa.`,`${LRI('1 atm = 101.3 kPa')}، إذن ${LRI(`${fx(a,1)} × 101.3 = ${sf(a*101.3)} kPa`)}.`]}}
  if(k===1){const m=rint(60,90)*10,opts=uniqVals(m/760,[m/101.3,m*760/1e5,m/100],' atm');
   return {q:[`${m} mmHg is how many atm?`,`كم يساوي ${LRI(m+' mmHg')} بوحدة ${LRI('atm')}؟`],opts:[opts,opts],ans:0,num:true,
    exp:[`1 atm = 760 mmHg, so ${m} ÷ 760 = ${sf(m/760)} atm.`,`${LRI('1 atm = 760 mmHg')}، إذن ${LRI(`${m} ÷ 760 = ${sf(m/760)} atm`)}.`]}}
  const c=rint(-50,120),opts=uniqVals(c+K0,[c-K0,K0-c,c],' K',x=>String(Math.round(x)));
  return {q:[`${c} °C is how many kelvin?`,`كم تساوي ${LRI(mns(c)+' °C')} بالكلفن؟`],opts:[opts,opts],ans:0,num:true,
   exp:[`T(K) = T(°C) + 273 = ${c+K0} K.`,`${LRI(`T(K) = T(°C) + 273 = ${c+K0} K`)}.`]}},
 ()=>{const it=pick(CONCEPT);return {q:it[0],opts:it[1],ans:0,num:false,exp:it[2]}}
];
let score=0,tries=0,answered=false,lastG=-1,curQ=null;
function renderQ(){
 if(!curQ)return;
 const A=ar(),q=curQ.q,opts=curQ.order.map(k=>({t:q.opts[A?1:0][k],k}));
 $('#qText').textContent=q.q[A?1:0];
 $('#score').textContent=A?`النتيجة ${LRI(score+' / '+tries)}`:`Score ${score} / ${tries}`;
 const box=$('#qOpts');box.innerHTML='';
 opts.forEach(o=>{
  const b=document.createElement('button');b.type='button';b.textContent=o.t;
  if(q.num||(A&&/^[A-Za-z0-9₀₁₂₃₄₅₆₇₈₉+\-−.·\/() °]+$/.test(o.t))){b.dir='ltr';b.style.unicodeBidi='isolate'}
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
function nextQ(){let g_;do{g_=rint(0,GEN.length-1)}while(g_===lastG);lastG=g_;const q=GEN[g_]();answered=false;
 curQ={q,order:shuffle(q.opts[0].map((_,k)=>k)),chosen:null};renderQ()}
$('#qNext').onclick=nextQ;

/* =========================================================
   CHROME & LANGUAGE SYNC
   ========================================================= */
function syncChrome(){
 const A=ar();
 root.lang=lang;root.dir=A?'rtl':'ltr';
 document.title=tr('Gas Laws','قوانين الغازات');
 const h1=$('.topbar h1');if(h1)h1.textContent=tr('Gas Laws','قوانين الغازات');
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
 const sNames=A?SCREEN_AR:SCREEN_EN,tNames=A?TAB_AR:TAB_EN;
 if(window.LAB&&LAB.screens)LAB.screens.forEach(s=>{if(sNames[s.id])s.name=sNames[s.id]});
 if(window.LAB&&LAB.tour)LAB.tour.forEach((s,i)=>{const p=(A?TOUR_AR:TOUR_EN)[i];if(p){s.title=p[0];s.text=p[1]}});
 $$('.tabs [data-tab]').forEach(b=>{const id=b.dataset.tab;if(tNames[id])b.textContent=tNames[id]});
 const nav=$('.lg-nav');
 if(nav){
  nav.setAttribute('aria-label',tr('Screens','الشاشات'));
  const home=nav.querySelector('.home');
  if(home){home.setAttribute('aria-label',tr('Home screen','الشاشة الرئيسية'));setTrailText(home,tr('Home','الرئيسية'))}
  nav.querySelectorAll('.ph:not(.home)').forEach(b=>{const id=b.dataset.ph;if(sNames[id])setTrailText(b,sNames[id])});
  const rst=nav.querySelector('.btn-reset');if(rst){const t=tr('Reset','إعادة الضبط');rst.title=t;rst.setAttribute('aria-label',t)}
  const gtxt=nav.querySelector('.lg-btn .gtxt');if(gtxt)gtxt.textContent=tr('Guide','الدليل');
 }
 $$('.lg-help').forEach(b=>b.setAttribute('aria-label',A?'مساعدة: كيف تستخدم هذه الشاشة':'Help: how to use this screen. مساعدة'));
 const hm=$('.lg-home');
 if(hm){
  hm.setAttribute('dir',A?'rtl':'ltr');hm.setAttribute('lang',A?'ar':'en');
  hm.setAttribute('aria-label',tr('Gas Laws: choose a screen','قوانين الغازات: اختر شاشة'));
  const tg=hm.querySelector('.tg');if(tg)tg.textContent=tr('Chemistry · G11','الكيمياء · الصف 11');
  const hh=hm.querySelector('h1');if(hh)hh.textContent=tr('Gas Laws','قوانين الغازات');
  hm.querySelectorAll('.card[data-ph]').forEach(c=>{const b=c.querySelector('b');if(b&&sNames[c.dataset.ph])b.textContent=sNames[c.dataset.ph]});
  const bk=hm.querySelector('.back');if(bk)bk.textContent=A?'→ جميع المختبرات':'← All simulations';
 }
 /* Screen 1: Gas laws */
 const cyl=$('#cyl');if(cyl)cyl.setAttribute('aria-label',tr('A cylinder of gas with a piston, a pressure gauge and a thermometer. The particles move faster when the gas is hotter.','أسطوانة غاز بها مكبس ومقياس ضغط وميزان حرارة. تتحرك الجسيمات أسرع عندما يسخن الغاز.'));
 const gr=$('#gr');if(gr)gr.setAttribute('aria-label',tr('Graph of the gas law you chose, with your recorded points','تمثيل بياني لقانون الغاز الذي اخترته مع النقاط التي سجلتها'));
 const lawSeg=$('#lawSeg');if(lawSeg)lawSeg.setAttribute('aria-label',tr('Gas law','قانون الغاز'));
 $$('[data-law]').forEach(b=>{const L=LAWS[b.dataset.law];if(L)b.innerHTML=A?(b.dataset.law==='ideal'?`المثالي ${BDI('PV = nRT')}`:L.shortAr):L.short});
 const recBtn=$('#recBtn');if(recBtn)recBtn.textContent=tr('Record this point','سجّل هذه النقطة');
 const clrBtn=$('#clrBtn');if(clrBtn)clrBtn.textContent=tr('Clear','مسح');
 const ctlH=$('#ctlCard h2');if(ctlH)ctlH.textContent=tr('Change','تغيير');
 const lV=$('label[for="sV"]');if(lV)lV.innerHTML=A?`الحجم ${BDI('V')}`:'Volume V';
 const lT=$('label[for="sT"]');if(lT)lT.innerHTML=A?`درجة الحرارة ${BDI('T')}`:'Temperature T';
 const lN=$('label[for="sN"]');if(lN)lN.innerHTML=A?`الكمية ${BDI('n')}`:'Amount n';
 const rdH=$('#rP')?.closest('.group')?.querySelector('h2');if(rdH)rdH.textContent=tr('Readings','القراءات');
 if($('#rP')?.previousElementSibling)$('#rP').previousElementSibling.innerHTML=A?`الضغط ${BDI('P')}`:'Pressure P';
 if($('#rV')?.previousElementSibling)$('#rV').previousElementSibling.innerHTML=A?`الحجم ${BDI('V')}`:'Volume V';
 if($('#rT')?.previousElementSibling)$('#rT').previousElementSibling.innerHTML=A?`درجة الحرارة ${BDI('T')}`:'Temperature T';
 if($('#rN')?.previousElementSibling)$('#rN').previousElementSibling.innerHTML=A?`الكمية ${BDI('n')}`:'Amount n';
 if($('#rHit')?.previousElementSibling)$('#rHit').previousElementSibling.textContent=tr('Hits on the piston','التصادمات مع المكبس');
 const cReal=$('#cReal');if(cReal?.parentElement)setTrailText(cReal.parentElement,tr(' Compare with a real gas (nitrogen)',' قارن مع غاز حقيقي (النيتروجين)'));
 const ptH=$('#ptTbl')?.closest('.group')?.querySelector('h2');if(ptH)ptH.textContent=tr('Your points','نقاطك');
 const cInv=$('#cInv');if(cInv?.parentElement)setTrailText(cInv.parentElement,A?' ارسم P مقابل 1/V (خط مستقيم)':' Plot P against 1/V (a straight line)');
 const cKel=$('#cKel');if(cKel?.parentElement)setTrailText(cKel.parentElement,tr(' Use kelvin on the graph',' استخدم الكلفن على الرسم'));
 /* Screen 2: Graham */
 const tube=$('#tube');if(tube)tube.setAttribute('aria-label',tr('A long glass tube. One gas enters from each end; the lighter gas travels faster.','أنبوب زجاجي طويل يدخل منه غاز من كل طرف؛ يتحرك الغاز الأخف أسرع.'));
 const gResetB=$('#gReset');if(gResetB)gResetB.textContent=tr('Reset','إعادة ضبط');
 const gGrp=$('#gA')?.closest('.group');
 if(gGrp){
  const gh2=gGrp.querySelector('h2');if(gh2)gh2.textContent=tr("Graham's law of effusion",'قانون غراهام للتدفق');
  const geq=gGrp.querySelector('.eqn');if(geq)geq.innerHTML=A?`معدل A ÷ معدل B = ${BDI('√(M<sub>B</sub> ÷ M<sub>A</sub>)')}`:'Rate A ÷ Rate B = √(M<sub>B</sub> ÷ M<sub>A</sub>)';
  const gnt=gGrp.querySelector('.note');if(gnt)gnt.textContent=tr('Lighter particles move faster at the same temperature, so a light gas spreads (diffuses) and escapes through a small hole (effuses) faster.','تتحرك الجسيمات الأخف أسرع عند درجة الحرارة نفسها، لذلك ينتشر الغاز الأخف ويتدفق عبر ثقب صغير أسرع.');
 }
 const lgA=$('label[for="gA"]');if(lgA)lgA.innerHTML=A?`الغاز ${BDI('A')} (الطرف الأيسر)`:'Gas A (left end)';
 const lgB=$('label[for="gB"]');if(lgB)lgB.innerHTML=A?`الغاز ${BDI('B')} (الطرف الأيمن)`:'Gas B (right end)';
 const gResH=$('#gR')?.closest('.group')?.querySelector('h2');if(gResH)gResH.textContent=tr('Results','النتائج');
 if($('#gR')?.previousElementSibling)$('#gR').previousElementSibling.innerHTML=A?`معدل ${BDI('A')} ÷ معدل ${BDI('B')}`:'Rate A ÷ Rate B';
 if($('#gDA')?.previousElementSibling)$('#gDA').previousElementSibling.innerHTML=A?`المسافة التي قطعها ${BDI('A')}`:'Distance A travelled';
 if($('#gDB')?.previousElementSibling)$('#gDB').previousElementSibling.innerHTML=A?`المسافة التي قطعها ${BDI('B')}`:'Distance B travelled';
 if($('#gDR')?.previousElementSibling)$('#gDR').previousElementSibling.innerHTML=A?`مسافة ${BDI('A')} ÷ مسافة ${BDI('B')}`:'Distance A ÷ distance B';
 /* Screen 3: Exercise */
 const exH=$('#p-ex .benchhead h2');if(exH)exH.textContent=tr('Exercise','تمرين');
 const exEg=$('#exEg');if(exEg)exEg.textContent=tr('Example','مثال');
 const exSv=$('#exSolve');if(exSv)setTrailText(exSv,tr('Solve it in the lab','حلّه في المختبر'));
 const exFl=$('#p-ex .flabel');if(exFl)exFl.textContent=tr('Which law?','أي قانون؟');
 const exSeg=$('#exKSeg');if(exSeg)exSeg.setAttribute('aria-label',tr('Kind of exercise','نوع التمرين'));
 const exMap={boyle:['Boyle','بويل'],charles:['Charles','شارل'],gay:['Gay-Lussac','جاي-لوساك'],comb:['Combined','المشترك'],ideal:['Ideal gas','الغاز المثالي'],graham:['Graham','غراهام']};
 Object.entries(exMap).forEach(([k,[en,a]])=>{const b=$(`[data-exk="${k}"]`);if(b)b.textContent=A?a:en});
 /* Screen 4: Challenge */
 const chH=$('#p-chal .benchhead h2');if(chH)chH.textContent=tr('Challenge','التحدي');
 const qNx=$('#qNext');if(qNx)qNx.textContent=tr('Next question','السؤال التالي');
 const vh=$('p.vh');if(vh)vh.innerHTML=A?`النموذج: غاز مثالي، ${BDI('P = nRT/V')} مع ${BDI('R = 8.314 L·kPa/(mol·K)')}. غاز حقيقي: فان دير فالس للنيتروجين، ${BDI('a = 137 kPa·L²/mol²')}، ${BDI('b = 0.0387 L/mol')}.`:`Model: ideal gas, P = nRT/V with R = 8.314 L·kPa/(mol·K). Real gas: van der Waals for nitrogen, a = 137 kPa·L²/mol², b = 0.0387 L/mol. Inspire Chemistry Module 12 (and Module 11 Lesson 1 for Graham's law).`;
 nbNames();
}
function applyLang(){
 syncChrome();
 renderLawText();
 fillGasSelects();
 sync();
 table();
 gUI();
 const prevBad=$$('#exF [aria-invalid]').map(el=>el.dataset.exv);
 exBuild();
 $$('#exF [data-exv]').forEach(el=>el.toggleAttribute('aria-invalid',prevBad.includes(el.dataset.exv)));
 renderQ();
 window.__lp?.lang();
 window.dispatchEvent(new Event('lablang'));
 nbNames();
 drawAll();
}

/* =========================================================
   DRAW, ANIMATE, PARTS, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='law'){drawCyl();drawGraph()}if(tab==='graham'){drawTube();gUI()}}
addEventListener('resize',drawAll);
let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;
 if(tab==='law'){stepParts(dt);drawCyl()}
 if(tab==='graham'){if(gh.run){gh.t+=dt;const [,,met]=gD();if(met){gh.run=false;gh.done=true}gUI()}drawTube()}
 requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'gaslaws',tr,wrap:$('#cyl').parentElement,stage:$('#cyl'),bar:$('#lawBar'),max:5,parts:()=>{const G=GEO;if(!G)return [];return [
 {id:'piston',name:tr('Piston','المكبس'),what:tr('A movable lid. Push it down and the gas has less volume; the particles hit it more often, so the pressure rises.','غطاء متحرك. عند دفعه إلى الأسفل يقل حجم الغاز، فتصطدم به الجسيمات عدد مرات أكثر ويرتفع الضغط.'),hint:tr('The grey bar on top of the gas.','الشريط الرمادي أعلى الغاز.'),q:tr('What changes the volume of the gas?','ما الذي يغيّر حجم الغاز؟'),x:G.xi+G.wi*.15,y:G.pistY,boxes:[[G.xi,G.yTop-G.pistH-2,G.xi+G.wi,G.yTop+2]]},
 {id:'gas',name:tr('Gas particles','جسيمات الغاز'),what:tr('Tiny particles far apart, moving fast in straight lines until they hit each other or a wall (kinetic-molecular theory). Hotter means faster.','جسيمات صغيرة متباعدة تتحرك بسرعة في خطوط مستقيمة حتى تتصادم فيما بينها أو مع الجدار (نظرية الحركة الجزيئية). كلما ارتفعت درجة الحرارة زادت سرعتها.'),hint:tr('The moving dots.','النقاط المتحركة.'),q:tr('Where are the gas particles?','أين جسيمات الغاز؟'),x:G.xi+G.wi*.5,y:(G.yTop+G.base)/2,boxes:[[G.xi,G.yTop,G.xi+G.wi,G.base]]},
 {id:'gauge',name:tr('Pressure gauge','مقياس الضغط'),what:tr('Measures the pressure: the force of the particles hitting the walls, per area. Here in kilopascals (101.3 kPa = 1 atm = 760 mmHg).',`يقيس الضغط: قوة تصادم الجسيمات بالجدران لكل وحدة مساحة. هنا بالكيلوباسكال (${LRI('101.3 kPa = 1 atm = 760 mmHg')}).`),hint:tr('The round dial.','القرص الدائري.'),q:tr('What measures the pressure?','ما الذي يقيس الضغط؟'),x:G.gx,y:G.gy-G.gr*.4,boxes:[[G.gx-G.gr,G.gy-G.gr,G.gx+G.gr,G.gy+G.gr]]},
 {id:'thermo',name:tr('Thermometer (kelvin)','ميزان الحرارة (كلفن)'),what:tr('Shows the temperature in kelvin. 0 K = −273 °C is absolute zero, where particles would stop moving.',`يُظهر درجة الحرارة بالكلفن. الصفر المطلق (${LRI('0 K = −273 °C')}) هو الدرجة التي تتوقف عندها الجسيمات عن الحركة نظريًا.`),hint:tr('The tall tube on the right.','الأنبوب الطويل على اليمين.'),q:tr('Which scale do gas laws use for temperature?','أي مقياس تستخدمه قوانين الغازات لدرجة الحرارة؟'),x:G.tx,y:(G.ty0+G.ty1)/2,boxes:[[G.tx-14,G.ty0,G.tx+14,G.ty1+14]]},
 {id:'heater',name:tr('Heater','السخّان'),what:tr('Heating gives the particles more kinetic energy: they move faster and hit the walls harder.','التسخين يمنح الجسيمات طاقة حركية أكبر، فتتحرك أسرع وتصطدم بالجدران بقوة أكبر.'),hint:tr('The coloured bar under the cylinder.','الشريط الملوّن أسفل الأسطوانة.'),q:tr('What makes the particles move faster?','ما الذي يجعل الجسيمات تتحرك أسرع؟'),x:G.x0+G.cw*.5,y:G.base+17,boxes:[[G.x0-2,G.base+8,G.x0+G.cw+2,G.base+26]]}]}})}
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
readColors();setLaw('boyle');setExK('boyle');nextQ();applyLang();themeLabel();requestAnimationFrame(loop);
