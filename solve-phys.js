/* solve-phys.js — the physics that the "Your exercise" labs share: equations, small tools and signs for the scenes.
   solve-kit.js finds the way through these equations. SI units inside. Load it after solve-kit.js.
   lin(t, ids, r, {id: [f, template, fn, no]}) makes one equation. In the template, {m} is replaced by the number of m. */
(function () {
'use strict';
const quad=(a,b,c)=>{if(Math.abs(a)<1e-14)return Math.abs(b)<1e-14?null:[-c/b];const d=b*b-4*a*c,z=1e-10*(b*b+Math.abs(4*a*c));if(d<-z)return [];const r=Math.sqrt(Math.max(0,d));return [(-b+r)/(2*a),(-b-r)/(2*a)].sort((p,q)=>p-q)};
const fN=v=>SolveKit.fmt(v,3);
/* a tiny rest after a subtraction is rounding, not a speed */
const sqr0=(d,scale)=>d<1e-12*scale?0:Math.sqrt(d);
const pm=v=>v===0?[0]:[v,-v];
function noReach(vi,a,dx,down){const s=vi*vi/(2*Math.abs(a));return down?{en:`The ball only rises ${fN(s)} m, so it never gets to Δy = ${fN(dx)} m.`,ar:`ترتفع الكرة ${fN(s)} m فقط، فلا تصل إلى Δy = ${fN(dx)} m.`}:
 {en:`It stops after ${fN(s)} m and turns back, so it never gets to Δx = ${fN(dx)} m.`,ar:`يتوقف الجسم بعد ${fN(s)} m ثم يعود، فلا يصل إلى Δx = ${fN(dx)} m.`}}
/* constant acceleration. m = names of the variables of one part of a trip */
function accEqs(m,part){const e=(t,v,r,s)=>({t,v,r,s,m,part});return [
 e('v_f = v_i + at',['vf','vi','a','t'],k=>[k.vf,k.vi+k.a*k.t,Math.abs(k.vi)],{
  vf:(k,N)=>({f:'v_i + at',n:`${N('vi')} + ${N('a')} × ${N('t')}`,v:[k.vi+k.a*k.t]}),
  vi:(k,N)=>({f:'v_f − at',n:`${N('vf')} − ${N('a')} × ${N('t')}`,v:[k.vf-k.a*k.t]}),
  a:(k,N)=>k.t?{f:'(v_f − v_i) ÷ t',n:`(${N('vf')} − ${N('vi')}) ÷ ${N('t')}`,v:[(k.vf-k.vi)/k.t]}:null,
  t:(k,N)=>k.a?{f:'(v_f − v_i) ÷ a',n:`(${N('vf')} − ${N('vi')}) ÷ ${N('a')}`,v:[(k.vf-k.vi)/k.a]}:Math.abs(k.vf-k.vi)>1e-9?{v:[],no:{en:'With a = 0 the velocity cannot change.',ar:'عندما يكون a = 0 لا يمكن أن تتغير السرعة.'}}:null}),
 e('Δx = v_i t + ½at²',['dx','vi','a','t'],k=>[k.dx,k.vi*k.t+.5*k.a*k.t*k.t,Math.abs(k.vi*k.t)],{
  dx:(k,N)=>({f:'v_i t + ½at²',n:`${N('vi')} × ${N('t')} + ½ × ${N('a')} × ${N('t')}²`,v:[k.vi*k.t+.5*k.a*k.t*k.t]}),
  vi:(k,N)=>k.t?{f:'(Δx − ½at²) ÷ t',n:`(${N('dx')} − ½ × ${N('a')} × ${N('t')}²) ÷ ${N('t')}`,v:[(k.dx-.5*k.a*k.t*k.t)/k.t]}:null,
  a:(k,N)=>k.t?{f:'2(Δx − v_i t) ÷ t²',n:`2 × (${N('dx')} − ${N('vi')} × ${N('t')}) ÷ ${N('t')}²`,v:[2*(k.dx-k.vi*k.t)/(k.t*k.t)]}:null,
  t:(k,N)=>{if(!k.a)return k.vi?{f:'Δx ÷ v_i',n:`${N('dx')} ÷ ${N('vi')}`,v:[k.dx/k.vi]}:null;
   if(!k.vi)return k.dx/k.a<0?{v:[],no:{en:'From rest it moves the same way as a. Check the signs of Δx and a.',ar:'من السكون يتحرك الجسم باتجاه a. راجع إشارتي Δx و a.'}}:{f:'√(2Δx ÷ a)',n:`√(2 × ${N('dx')} ÷ ${N('a')})`,v:[Math.sqrt(2*k.dx/k.a)]};
   const v=quad(.5*k.a,k.vi,-k.dx);return v.length?{f:'(−v_i ± √(v_i² + 2aΔx)) ÷ a',n:`(−${N('vi')} ± √(${N('vi')}² + 2 × ${N('a')} × ${N('dx')})) ÷ ${N('a')}`,v}:{v,no:noReach(k.vi,k.a,k.dx)}}}),
 e('v_f² = v_i² + 2aΔx',['vf','vi','a','dx'],k=>[k.vf*k.vf,k.vi*k.vi+2*k.a*k.dx,k.vi*k.vi],{
  vf:(k,N)=>{const d=k.vi*k.vi+2*k.a*k.dx;return d<-1e-9*(k.vi*k.vi+1e-9)?{v:[],no:noReach(k.vi,k.a,k.dx)}:{f:'±√(v_i² + 2aΔx)',n:`±√(${N('vi')}² + 2 × ${N('a')} × ${N('dx')})`,v:pm(sqr0(d,k.vi*k.vi))}},
  vi:(k,N)=>{const d=k.vf*k.vf-2*k.a*k.dx;return d<-1e-9*(k.vf*k.vf+1e-9)?{v:[],no:{en:'The final velocity is too small for this distance and acceleration.',ar:'السرعة النهائية أصغر من الممكن لهذه المسافة وهذا التسارع.'}}:{f:'±√(v_f² − 2aΔx)',n:`±√(${N('vf')}² − 2 × ${N('a')} × ${N('dx')})`,v:pm(sqr0(d,k.vf*k.vf))}},
  a:(k,N)=>k.dx?{f:'(v_f² − v_i²) ÷ (2Δx)',n:`(${N('vf')}² − ${N('vi')}²) ÷ (2 × ${N('dx')})`,v:[(k.vf*k.vf-k.vi*k.vi)/(2*k.dx)]}:null,
  dx:(k,N)=>k.a?{f:'(v_f² − v_i²) ÷ (2a)',n:`(${N('vf')}² − ${N('vi')}²) ÷ (2 × ${N('a')})`,v:[(k.vf*k.vf-k.vi*k.vi)/(2*k.a)]}:null}),
 e('Δx = ½(v_i + v_f)t',['dx','vi','vf','t'],k=>[k.dx,.5*(k.vi+k.vf)*k.t,.5*(Math.abs(k.vi)+Math.abs(k.vf))*k.t],{
  dx:(k,N)=>({f:'½(v_i + v_f)t',n:`½ × (${N('vi')} + ${N('vf')}) × ${N('t')}`,v:[.5*(k.vi+k.vf)*k.t]}),
  t:(k,N)=>k.vi+k.vf?{f:'2Δx ÷ (v_i + v_f)',n:`2 × ${N('dx')} ÷ (${N('vi')} + ${N('vf')})`,v:[2*k.dx/(k.vi+k.vf)]}:null,
  vi:(k,N)=>k.t?{f:'2Δx ÷ t − v_f',n:`2 × ${N('dx')} ÷ ${N('t')} − ${N('vf')}`,v:[2*k.dx/k.t-k.vf]}:null,
  vf:(k,N)=>k.t?{f:'2Δx ÷ t − v_i',n:`2 × ${N('dx')} ÷ ${N('t')} − ${N('vi')}`,v:[2*k.dx/k.t-k.vi]}:null})]}
const diffEq=(t,d,f,i,ds,fs,is)=>({t,v:[d,f,i],r:k=>[k[d],k[f]-k[i],Math.abs(k[f])],s:{
 [d]:(k,N)=>({f:`${fs} − ${is}`,n:`${N(f)} − ${N(i)}`,v:[k[f]-k[i]]}),[f]:(k,N)=>({f:`${is} + ${ds}`,n:`${N(i)} + ${N(d)}`,v:[k[i]+k[d]]}),[i]:(k,N)=>({f:`${fs} − ${ds}`,n:`${N(f)} − ${N(d)}`,v:[k[f]-k[d]]})}});
/* one equation from short lines: 0 ÷ 0 means "cannot tell from this one", 5 ÷ 0 means "cannot happen" */
function lin(t,ids,r,S,x){const s={};for(const id in S){const [f,tpl,fn,no]=S[id];s[id]=(k,N)=>{const v=fn(k);if(Number.isNaN(v))return null;return isFinite(v)?{f,n:tpl.replace(/\{(\w+)\}/g,(m,i)=>N(i)),v:[v]}:{v:[],no}}}
 return Object.assign({t,v:ids,r,s},x||{})}
/* out = the sum of the terms [[id, sign, symbol]] */
/* 0.1 + 0.2 − 0.3 is 0 and not 0.00000000000000006 */
const near0=(v,big)=>Math.abs(v)<=1e-12*big?0:v;
function sum(out,os,T){const j=a=>a.map(([w,sg],i)=>(sg<0?(i?' − ':'−'):(i?' + ':''))+w).join(''),S={},size=k=>T.reduce((q,[i])=>q+Math.abs(k[i]),0),num=k=>near0(T.reduce((q,[i,g])=>q+g*k[i],0),size(k));
 S[out]=[j(T.map(([i,g,w])=>[w,g])),j(T.map(([i,g])=>['{'+i+'}',g])),num];
 T.forEach(([id,sg])=>{const o=T.filter(q=>q[0]!==id),mk=(w,b)=>j(sg>0?[[b,1]].concat(o.map(q=>[w(q),-q[1]])):o.map(q=>[w(q),q[1]]).concat([[b,-1]]).sort((p,q)=>q[1]-p[1]));S[id]=[mk(q=>q[2],os),mk(q=>'{'+q[0]+'}','{'+out+'}'),k=>near0(sg*(k[out]-o.reduce((q,[i,g])=>q+g*k[i],0)),Math.abs(k[out])+o.reduce((q,[i])=>q+Math.abs(k[i]),0))]});
 return lin(os+' = '+S[out][0],[out].concat(T.map(q=>q[0])),k=>[k[out],num(k),size(k)],S)}
/* out = a × b */
function prod(out,os,a,as,b,bs,no,sep){return lin(os+' = '+as+(sep||'')+bs,[out,a,b],k=>[k[out],k[a]*k[b]],{[out]:[as+(sep||'')+bs,`{${a}} × {${b}}`,k=>k[a]*k[b]],[a]:[`${os} ÷ ${bs}`,`{${out}} ÷ {${b}}`,k=>k[out]/k[b],no],[b]:[`${os} ÷ ${as}`,`{${out}} ÷ {${a}}`,k=>k[out]/k[a]]})}
/* the same motion equations with another letter for the displacement, such as Δy */
const accEqsAs=(w,m,part)=>accEqs(m,part).map(e=>Object.assign({},e,{t:e.t.replace(/Δx/g,w),s:Object.fromEntries(Object.entries(e.s).map(([i,fn])=>[i,(k,N)=>{const r=fn(k,N);if(!r)return r;const o=Object.assign({},r);if(r.f)o.f=r.f.replace(/Δx/g,w);if(r.no)o.no={en:r.no.en.replace(/Δx/g,w),ar:r.no.ar.replace(/Δx/g,w)};return o}]))}));
/* what cannot happen: rules([k => true when wrong, English, Arabic], …) gives ok() and why() */
const rules=(...R)=>({ok:k=>!R.some(r=>r[0](k)),why:(k,L)=>{const r=R.find(q=>q[0](k));return r?r[L==='ar'?2:1]:''}});
/* "F_net" on a canvas, with small letters below. Returns the width */
function subText(x,s,px,py,size,col,align,bold,font){const f=(z,b)=>`${b||700} ${z}px ${font||'"IBM Plex Mono",ui-monospace,monospace'}`,seg=[];String(s).replace(/_([A-Za-z0-9]+)|([^_]+)/g,(m,lo,hi)=>{seg.push(lo?[lo,1]:[hi,0])});
 x.save();x.textBaseline='alphabetic';let w=0;seg.forEach(q=>{x.font=f(q[1]?size*.72:size,bold);q[2]=x.measureText(q[0]).width;w+=q[2]});let at=align==='center'?px-w/2:align==='right'?px-w:px;x.textAlign='left';if(col)x.fillStyle=col;seg.forEach(q=>{x.font=f(q[1]?size*.72:size,bold);x.fillText(q[0],at,py+(q[1]?size*.24:0));at+=q[2]});x.restore();return w}
const V_=(id,s,en,ar,q,x)=>Object.assign({id,s,n:{en,ar},q},x||{});
const REST={en:'“From rest” means v_i = 0. “Stops” means v_f = 0.',ar:'«من السكون» تعني v_i = 0، و«يتوقف» تعني v_f = 0.'},SIGN={en:'Slowing down: v and a have opposite signs.',ar:'عند التباطؤ تكون إشارتا v و a مختلفتين.'};
const two=(a,b)=>({en:a.en+' '+b.en,ar:a.ar+' '+b.ar});
const twoNote=(S,L,f)=>S.length<2||f==='t'?[]:[L==='ar'?`يحدث هذا مرتين: عند t = ${fN(S[0].k.t)} s وعند t = ${fN(S[1].k.t)} s.`:`This happens twice: at t = ${fN(S[0].k.t)} s and at t = ${fN(S[1].k.t)} s.`];
const nice=(r,n)=>{const p=Math.pow(10,Math.floor(Math.log10(r/n))),q=r/n/p;return (q<1.5?1:q<3.5?2:q<7.5?5:10)*p};
const lab_=v=>Math.abs(v)<1e-9?'0':Math.abs(v)>=1e5||Math.abs(v)<1e-3?SolveKit.fmt(v,3):String(+(+v).toPrecision(6)).replace('-','−');
function postLabel(TH,text,col,h,bg){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');let f=60;const set=()=>x.font='700 '+f+'px "IBM Plex Mono",monospace';set();const w=x.measureText(text).width;if(w>490){f*=490/w;set()}if(bg){const p=Math.min(w,490)+20;x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(256-p/2,10,p,76,14):x.rect(256-p/2,10,p,76);x.fill()}x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,50);
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.scale.set(h*5.33,h,1);return m}
/* ---- angles, in degrees ---- */
const DEG=Math.PI/180,sn=v=>{const r=Math.sin(v*DEG);return Math.abs(r)<1e-14?0:r},cs=v=>{const r=Math.cos(v*DEG);return Math.abs(r)<1e-14?0:r},turn=v=>{const r=((v%360)+360)%360;return 360-r<1e-9?0:r},atan2_=(y,x)=>turn(Math.atan2(y,x)/DEG);
const inv=(f,q)=>Math.abs(q)>1+1e-9?null:Math[f](Math.abs(q)>1-1e-12?Math.sign(q):q)/DEG;
const BIG={en:'One part of a vector cannot be bigger than the whole vector.',ar:'لا يمكن أن تكون مركبة المتجه أكبر من المتجه نفسه.'};
/* one vector and its two parts: X = V cos θ, Y = V sin θ. all: θ goes round the full circle; else 0° to 90° */
function parts(V,vs,A,as,X,xs,Y,ys,all){const ang=(f,k,q)=>{const a=inv(f,q);return a===null?null:!all?[a]:f==='acos'?(a===0||a===180?[a]:[a,360-a]):[turn(a),turn(180-a)].sort((p,q)=>p-q)},
 side=(o,os,fn,fs,af,oth)=>({t:`${os} = ${vs} ${fs} ${as}`,v:[o,V,A],r:k=>[k[o],k[V]*fn(k[A]),Math.abs(k[V])],s:{[o]:(k,N)=>({f:`${vs} ${fs} ${as}`,n:`${N(V)} × ${fs} ${N(A)}°`,v:[k[V]*fn(k[A])]}),
  [V]:(k,N)=>{const d=fn(k[A]);return d?{f:`${os} ÷ ${fs} ${as}`,n:`${N(o)} ÷ ${fs} ${N(A)}°`,v:[k[o]/d]}:Math.abs(k[o])<1e-12?null:{v:[],no:BIG}},
  [A]:(k,N)=>{if(!k[V])return null;const v=ang(af,k,k[o]/k[V]);return v?{f:`${fs}⁻¹(${os} ÷ ${vs})`,n:`${fs}⁻¹(${N(o)} ÷ ${N(V)})`,v}:{v:[],no:BIG}}}}),
 leg=(o,p)=>(k,N)=>{const d=k[V]*k[V]-k[p]*k[p],w=p===X?xs:ys;return d<-1e-9*k[V]*k[V]?{v:[],no:BIG}:{f:`${all?'±':''}√(${vs}² − ${w}²)`,n:`${all?'±':''}√(${N(V)}² − ${N(p)}²)`,v:all?pm(sqr0(d,k[V]*k[V])):[sqr0(d,k[V]*k[V])]}};
 return [side(X,xs,cs,'cos','acos'),side(Y,ys,sn,'sin','asin'),
 {t:`${vs}² = ${xs}² + ${ys}²`,v:[V,X,Y],r:k=>[k[V]*k[V],k[X]*k[X]+k[Y]*k[Y]],s:{[V]:(k,N)=>({f:`√(${xs}² + ${ys}²)`,n:`√(${N(X)}² + ${N(Y)}²)`,v:[Math.hypot(k[X],k[Y])]}),[X]:leg(X,Y),[Y]:leg(Y,X)}},
 {t:`tan ${as} = ${ys} ÷ ${xs}`,v:[A,X,Y],r:k=>[k[Y]*cs(k[A]),k[X]*sn(k[A]),Math.hypot(k[X],k[Y])],s:{
  [A]:(k,N)=>{if(!k[X]&&!k[Y])return null;const a=atan2_(k[Y],k[X]),up=!k[X];if(!all&&(k[X]<0||k[Y]<0))return{v:[],no:BIG};const ex=k[X]<0?' + 180°':k[Y]<0?' + 360°':'';return up?{f:`${a}°`,n:`${a}°`,v:[a]}:{f:`tan⁻¹(${ys} ÷ ${xs})${ex}`,n:`tan⁻¹(${N(Y)} ÷ ${N(X)})${ex}`,v:[a]}},
  [Y]:(k,N)=>cs(k[A])?{f:`${xs} tan ${as}`,n:`${N(X)} × tan ${N(A)}°`,v:[k[X]*sn(k[A])/cs(k[A])]}:null,[X]:(k,N)=>sn(k[A])?{f:`${ys} ÷ tan ${as}`,n:`${N(Y)} ÷ tan ${N(A)}°`,v:[k[Y]*cs(k[A])/sn(k[A])]}:null}}]}
/* the angles from 0° to 90° with a sin θ + b cos θ = c. null: every angle fits */
function trig(a,b,c){const R=Math.hypot(a,b);if(R<1e-12)return Math.abs(c)<1e-12?null:[];const q=inv('asin',c/R);if(q===null)return [];const p=Math.atan2(b,a)/DEG;return [q-p,180-q-p].map(v=>{v=turn(v);return v>359.999999?0:Math.abs(v-90)<1e-7?90:v}).filter((v,i,A)=>v>=0&&v<=90&&(!i||Math.abs(v-A[0])>1e-6)).sort((x,y)=>x-y)}
const NOANG={en:'No angle from 0° to 90° gives this. Check your numbers.',ar:'لا توجد زاوية بين 0° و 90° تعطي هذا. راجع الأعداد.'};
/* "40° north of west" from a direction in degrees */
function compassText(a,L,plain){a=turn(a);const E=plain?['the +x axis','the +y axis','the −x axis','the −y axis']:['east','north','west','south'],A=plain?['محور +x','محور +y','محور −x','محور −y']:['الشرق','الشمال','الغرب','الجنوب'],a_=plain?A:['شرق','شمال','غرب','جنوب'],q=Math.round(a/90)%4,d=a-Math.round(a/90)*90,w=SolveKit.fmt(Math.abs(d),3),s=(q+(d>0?1:3))%4;
 if(Math.abs(d)<.05)return L==='ar'?(plain?'على '+A[q]:'نحو '+A[q]):(plain?'along '+E[q]:'straight '+E[q]);
 if(plain)return L==='ar'?`${w}° من ${A[q]} نحو ${A[s]}`:`${w}° from ${E[q]} towards ${E[s]}`;
 const v=[0,2].includes(q)?q:s,n=[0,2].includes(q)?s:q,h=[0,2].includes(q)?w:SolveKit.fmt(90-Math.abs(d),3);return L==='ar'?`${h}° ${a_[n]} ${A[v]}`:`${h}° ${E[n]} of ${E[v]}`}
/* vectors. o.n = how many, o.q = d, F or v. R is the sum, or E is the vector that balances them. o.names(id, what) changes a name */
const QT={d:['len','km'],F:['force','N'],v:['vel','m/s']};
function vecSetup(o){const n=+(o.n||2),[q,u]=QT[o.q||'d'],bal=o.r==='bal'&&n>1,z=bal?-1:1,Rs=bal?'E':'R',L=['A','B','C','D'].slice(0,n),vars=[],eqs=[],P0={min0:true},MORE={group:'more'},neg=v=>v!==undefined&&v<-1e-9;
 const Q=(id,s,en,ar,x)=>V_(id,s,en,ar,q,{u,...x}),dir=(id,s,en,ar,x)=>V_(id,s,en,ar,'dir',x);
 L.forEach(c=>vars.push(Q(c,c,'Size of '+c,'مقدار '+c,P0),dir('th'+c,'θ_'+c,'Direction of '+c,'اتجاه '+c)));
 if(n>1)vars.push(Q('R',Rs,bal?'Size of the balancing vector E':'Size of the resultant R',bal?'مقدار المتجه الموازن E':'مقدار المحصلة R',P0),dir('thR','θ_'+Rs,bal?'Direction of E':'Direction of R',bal?'اتجاه E':'اتجاه المحصلة R'));
 if(n===2)vars.push(V_('ph','φ','Angle between A and B','الزاوية بين A و B','ang',P0));
 L.concat(n>1?['R']:[]).forEach(c=>{const s=c==='R'?Rs:c,x=n>1?MORE:{};vars.push(Q(c+'x',s+'_x','Part of '+s+' along x (east)','مركبة '+s+' على محور x (الشرق)',x),Q(c+'y',s+'_y','Part of '+s+' along y (north)','مركبة '+s+' على محور y (الشمال)',x));eqs.push(...parts(c,s,'th'+c,'θ_'+s,c+'x',s+'_x',c+'y',s+'_y',true))});
 if(n>1)['x','y'].forEach(a=>eqs.push(sum('R'+a,Rs+'_'+a,L.map(c=>[c+a,z,c+'_'+a]))));
 if(n===2){const ac=(k,N,p,q,r,f,nn)=>{if(!k[p]||!k[q])return null;const v=inv('acos',r);return v===null?{v:[],no:{en:'These three sizes cannot make a triangle.',ar:'لا يمكن أن تكوّن هذه المقادير الثلاثة مثلثًا.'}}:{f,n:nn,v}};
  const other=(p,q,ps,qs)=>(k,N)=>{const c=cs(k.ph)*k[q],d=k.R*k.R-(k[q]*sn(k.ph))**2;if(d<-1e-9*k.R*k.R)return {v:[],no:{en:'These sizes and this angle do not fit together.',ar:'هذه المقادير لا تتفق مع هذه الزاوية.'}};const r=sqr0(d,k.R*k.R);return {f:`−${qs} cos φ ± √(${Rs}² − (${qs} sin φ)²)`,n:`−${N(q)} × cos ${N('ph')}° ± √(${N('R')}² − (${N(q)} × sin ${N('ph')}°)²)`,v:[-c+r,-c-r].filter(v=>v>=-1e-12)}};
   eqs.push({t:`${Rs}² = A² + B² + 2AB cos φ`,v:['R','A','B','ph'],r:k=>[k.R*k.R,k.A*k.A+k.B*k.B+2*k.A*k.B*cs(k.ph),k.A*k.A+k.B*k.B],s:{R:(k,N)=>({f:'√(A² + B² + 2AB cos φ)',n:`√(${N('A')}² + ${N('B')}² + 2 × ${N('A')} × ${N('B')} × cos ${N('ph')}°)`,v:[Math.sqrt(Math.max(0,k.A*k.A+k.B*k.B+2*k.A*k.B*cs(k.ph)))]}),A:other('A','B','A','B'),B:other('B','A','B','A'),
    ph:(k,N)=>{const r=(k.R*k.R-k.A*k.A-k.B*k.B)/(2*k.A*k.B);return ac(k,N,'A','B',r,`cos⁻¹((${Rs}² − A² − B²) ÷ (2AB))`,`cos⁻¹((${N('R')}² − ${N('A')}² − ${N('B')}²) ÷ (2 × ${N('A')} × ${N('B')}))`)&&(()=>{const x=ac(k,N,'A','B',r,`cos⁻¹((${Rs}² − A² − B²) ÷ (2AB))`,`cos⁻¹((${N('R')}² − ${N('A')}² − ${N('B')}²) ÷ (2 × ${N('A')} × ${N('B')}))`);return x.f?{...x,v:[x.v]}:x})()}}},
   {t:'φ = |θ_B − θ_A|',late:1,v:['ph','thA','thB'],r:k=>[cs(k.ph),cs(k.thB-k.thA),1],s:{ph:(k,N)=>{const d=turn(k.thB-k.thA);return {f:Math.abs(k.thB-k.thA)>180?'360° − |θ_B − θ_A|':'|θ_B − θ_A|',n:(Math.abs(k.thB-k.thA)>180?'360° − ':'')+`|${N('thB')}° − ${N('thA')}°|`,v:[d>180?360-d:d]}},thB:(k,N)=>({f:'θ_A ± φ',n:`${N('thA')}° ± ${N('ph')}°`,v:[turn(k.thA+k.ph),turn(k.thA-k.ph)]}),thA:(k,N)=>({f:'θ_B ± φ',n:`${N('thB')}° ± ${N('ph')}°`,v:[turn(k.thB-k.ph),turn(k.thB+k.ph)]})}});
  /* the triangle seen from R */
  [['A','B'],['B','A']].forEach(([p,q])=>{const tp='th'+p;eqs.push({t:`cos(θ_${Rs} − θ_${p}) = ${bal?'−':''}(${p}² + ${Rs}² − ${q}²) ÷ (2${p}${Rs})`,v:[tp,'thR','A','B','R'],r:k=>[k[q]*k[q],k[p]*k[p]+k.R*k.R-2*z*k[p]*k.R*cs(k.thR-k[tp]),k[p]*k[p]+k.R*k.R],s:Object.fromEntries([[tp,'thR','θ_'+Rs],['thR',tp,'θ_'+p]].map(([u_,w_,ws])=>[u_,(k,N)=>{const x=ac(k,N,p,'R',z*(k[p]*k[p]+k.R*k.R-k[q]*k[q])/(2*k[p]*k.R),`${ws} ± cos⁻¹(${bal?'−':''}(${p}² + ${Rs}² − ${q}²) ÷ (2${p}${Rs}))`,`${N(w_)}° ± cos⁻¹(${bal?'−':''}(${N(p)}² + ${N('R')}² − ${N(q)}²) ÷ (2 × ${N(p)} × ${N('R')}))`);if(!x||!x.f)return x;return {...x,v:[turn(k[w_]+x.v),turn(k[w_]-x.v)]}}]))})})}
 /* look along a direction at right angles to one vector: that vector drops out */
 if(n>1){const all=L.concat('R'),nm=c=>c==='R'?Rs:c,w=c=>c==='R'?-z:1;all.forEach(out=>{const T=all.filter(c=>c!==out),S={},jn=(A,f)=>A.map((c,i)=>(w(c)*A.s<0?(i?' − ':'−'):(i?' + ':''))+f(c)).join('');
  T.forEach(p=>{const O=T.filter(c=>c!==p);O.s=-w(p);S[p]=(k,N)=>{const den=sn(k['th'+p]-k['th'+out]);const top=O.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0);if(Math.abs(den)<1e-9)return null;const mb=O.length>1?['(',')']:['',''];return {f:`${mb[0]}${jn(O,c=>`${nm(c)} sin(θ_${nm(c)} − θ_${nm(out)})`)}${mb[1]} ÷ sin(θ_${nm(p)} − θ_${nm(out)})`,n:`${mb[0]}${jn(O,c=>`${N(c)} × sin(${N('th'+c)}° − ${N('th'+out)}°)`)}${mb[1]} ÷ sin(${N('th'+p)}° − ${N('th'+out)}°)`,v:[-w(p)*top/den]}};
   S['th'+p]=(k,N)=>{if(!k[p])return null;const top=O.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0),v=inv('asin',-w(p)*top/k[p]);if(v===null)return {v:[],no:{en:'These sizes and directions do not fit together.',ar:'هذه المقادير لا تتفق مع هذه الاتجاهات.'}};const o_='θ_'+nm(out),q=(f,g)=>O.length>1?`(${jn(O,f)}) ÷ ${g}`:`${jn(O,f)} ÷ ${g}`;return {eq:1,f:`sin(θ_${nm(p)} − ${o_}) = `+q(c=>`${nm(c)} sin(θ_${nm(c)} − ${o_})`,nm(p)),n:`sin(θ_${nm(p)} − ${N('th'+out)}°) = `+q(c=>`${N(c)} × sin(${N('th'+c)}° − ${N('th'+out)}°)`,N(p)),v:[turn(k['th'+out]+v),turn(k['th'+out]+180-v)]}}});
  const l=T.filter(c=>c!=='R');l.s=1;const t=T.includes('R')&&!bal?jn(l,c=>`${c} sin(θ_${c} − θ_${nm(out)})`)+` = R sin(θ_R − θ_${nm(out)})`:(()=>{T.s=1;return jn(T,c=>`${nm(c)} sin(θ_${nm(c)} − θ_${nm(out)})`)+' = 0'})();
  eqs.push({t,v:[...T,...T.map(c=>'th'+c),'th'+out],r:k=>[0,T.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0),T.reduce((s,c)=>s+Math.abs(k[c]),0)],s:S})})}
 return {vars,eqs,own:q,find:n>1?'R':'Ax',cfg:{n,bal,Rs,L,q:o.q||'d'},trivial:n===2?(k,g)=>!L.concat('R').some(c=>g['th'+c]!==undefined||g[c+'x']!==undefined||g[c+'y']!==undefined)&&k.ph>1e-6&&k.ph<179.999&&Math.abs(turn(k.thB-k.thA)-k.ph)>1e-4:undefined,assume:n===2?[{id:'thA',v:0,if:k=>k.ph!==undefined||k.A!==undefined&&k.B!==undefined&&k.R!==undefined,soft:1,why:{en:'We draw A towards the east:',ar:'نرسم A نحو الشرق:'}}]:[],
  ...rules([k=>L.concat('R').some(c=>neg(k[c])),'A size would be negative. Check the directions.','يصبح أحد المقادير سالبًا. راجع الاتجاهات.'])}}

/* ---- formulas made of factors: out = C × a^p × b^q …, solved for any of its letters.
   mono('F','F',[['m1','m_1',1],['r','r',-2],['th','θ',1,'sin']],{c:number, cs:'G', cn:'6.67 × 10⁻¹¹', root:true for out = C √(…), in:[number,'G','6.67…',power] for a constant under the root, t:'title', no}) */
const NEGROOT={en:'These numbers do not fit together. Check them and their signs.',ar:'هذه الأعداد لا تتوافق معًا. راجعها وراجع إشاراتها.'},POWS={1:'',2:'²',3:'³'};
const TRG={sin:[sn,'asin'],cos:[cs,'acos'],tan:[v=>{const c=cs(v);return c?sn(v)/c:Infinity},'atan']};
function mono(out,os,T,x){x=x||{};const c=x.c===undefined?1:x.c,ct=x.cs||x.cn||'',cn=x.cn||x.cs||'',val=(t,k)=>t[3]?TRG[t[3]][0](k[t[0]]):k[t[0]],nm=t=>(t[3]?t[3]+' ':'')+t[1],nn=(t,N)=>t[3]?t[3]+' '+N(t[0])+'°':N(t[0]),wrap=(s,p,tr)=>p===1?s:tr?s.replace(/^(sin|cos|tan) /,'$1'+POWS[p]+' '):s+POWS[p];
 const paren=(a,sep)=>a.length>1?'('+a.join(sep)+')':a[0],show=(up,dn,sep)=>(up.length?up.join(sep):'1')+(dn.length?' ÷ '+paren(dn,sep):'');
 const parts_=(F,i,N)=>{const up=[],dn=[];F.forEach(f=>{const s=i?f.n(N):f.s;(f.p>0?up:dn).push(wrap(s,Math.abs(f.p),f.tr))});return show(up,dn,i?' × ':' ')};
 const fT=T.map(t=>({s:nm(t),n:N=>nn(t,N),p:t[2],tr:!!t[3],v:k=>val(t,k)})),IN=x.in?[{s:x.in[1],n:()=>x.in[2],p:x.in[3]||1,v:()=>x.in[0]}]:[],fA=IN.concat(fT),cF=ct?[{s:ct,n:()=>cn,p:1,v:()=>c}]:[],prodv=(F,k)=>F.reduce((a,f)=>a*Math.pow(f.v(k),f.p),1);
 const S={};S[out]=(k,N)=>{const q=prodv(fA,k);if(Number.isNaN(q))return null;const v=c*(x.root?Math.sqrt(q):q);if(!isFinite(v))return {v:[],no:x.no||NEGROOT};const w=(F,i)=>parts_(F,i,N);return {f:x.root?(ct?ct+' × ':'')+'√('+w(fA)+')':w(cF.concat(fT)),n:x.root?(ct?cn+' × ':'')+'√('+w(fA,1)+')':w(cF.concat(fT),1),v:[v]}};
 T.forEach((t,j)=>{if(x.skip&&x.skip.includes(t[0]))return;const sg=t[2]>0?1:-1,p=Math.abs(t[2]);let F=[];
  if(x.root)F.push({s:ct?`(${os} ÷ ${ct})`:os,n:N=>ct?`(${N(out)} ÷ ${/^[\d.]+$/.test(cn)?cn:'('+cn+')'})`:N(out),p:2,v:k=>k[out]/c});else{F.push({s:os,n:N=>N(out),p:1,v:k=>k[out]});cF.forEach(f=>F.push(Object.assign({},f,{p:-1})))}
  IN.forEach(f=>F.push(Object.assign({},f,{p:-f.p})));fT.forEach((f,i)=>{if(i!==j)F.push(Object.assign({},f,{p:-f.p}))});F=F.map(f=>Object.assign({},f,{p:f.p*sg}));
  S[t[0]]=(k,N)=>{let q=prodv(F,k);if(Number.isNaN(q))return null;if(!isFinite(q))return {v:[],no:x.no||NEGROOT};const b=[parts_(F,0,N),parts_(F,1,N)],r=p===1?b:b.map(s=>(p===2?'√':'∛')+'('+s+')');if(p===2){if(q<0)return {v:[],no:x.no||NEGROOT};q=Math.sqrt(q)}else if(p===3)q=Math.cbrt(q);
   if(t[3]){const a=t[3]==='tan'?Math.atan(q)/DEG:inv(TRG[t[3]][1],q);return a===null?{v:[],no:x.no||BIG}:{f:`${t[3]}⁻¹(${r[0]})`,n:`${t[3]}⁻¹(${r[1]})`,v:[a]}}return {f:r[0],n:r[1],v:[q]}}});
 return Object.assign({t:x.t||`${os} = ${x.root?(ct?ct+' × ':'')+'√('+parts_(fA,0)+')':parts_(cF.concat(fT),0)}`,v:[out].concat(T.map(t=>t[0])),r:k=>[k[out],c*(x.root?Math.sqrt(Math.abs(prodv(fA,k))):prodv(fT,k))],s:S},x.part?{part:x.part}:{},x.late?{late:true}:{})}
/* a quantity that cannot be negative, unless min0:false; and one kind of exercise from short parts.
   mk checks by itself that no such quantity comes out negative */
const Vp=(id,s,en,ar,q,x)=>V_(id,s,en,ar,q,Object.assign({min0:1},x||{}));
function mk(K){const chk=(vars,R)=>{const P=vars.filter(v=>v.min0);return rules([k=>P.some(v=>k[v.id]<-1e-9*Math.max(1e-30,Math.abs(k[v.id]))&&k[v.id]<-1e-40),'',''],...(R||[]))},say=(vars,r)=>({ok:r.ok,why:(k,L)=>{const v=vars.find(q=>q.min0&&k[q.id]<-1e-40);return v?(L==='ar'?`تصبح هذه الكمية سالبة: ${v.n.ar} (\u2066${v.s.replace(/_/g,'')}\u2069). راجع أعدادك.`:`${v.n.en} (${v.s.replace(/_/g,'')}) would be negative. Check your numbers.`):r.why(k,L)}});
 const o=Object.assign({fine:true,like:true,vars:[],eqs:[]},K);if(K.setup)o.setup=c=>{const s=K.setup(c||{});return Object.assign(s,say(s.vars,chk(s.vars,(s.rules||[]).concat(K.rules||[]))))};else Object.assign(o,say(o.vars,chk(o.vars,K.rules)));return o}
/* the same turning equations as for straight motion, with ω, α and θ */
const spinEqs=()=>accEqs({vf:'wf',vi:'wi',a:'al',t:'t',dx:'th'}).map(e=>{const g=s=>s.replace(/a/g,'α').replace(/v_/g,'ω_').replace(/Δx/g,'θ');return Object.assign({},e,{t:g(e.t),s:Object.fromEntries(Object.entries(e.s).map(([i,fn])=>[i,(k,N)=>{const r=fn(k,N);if(!r)return r;return r.f?Object.assign({},r,{f:g(r.f)}):{v:r.v,no:NEGROOT}}]))})});
window.SolvePhys={mono,mk,Vp,spinEqs,NEGROOT,vectors:vecSetup,sn,cs,turn,atan2_,inv,parts,trig,NOANG,compassText,quad,pm,sqr0,noReach,accEqs,accEqsAs,diffEq,lin,sum,prod,rules,V_,two,REST,SIGN,twoNote,nice,lab_,postLabel,subText};
})();
