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
function sum(out,os,T){const j=a=>a.map(([w,sg],i)=>(sg<0?(i?' − ':'−'):(i?' + ':''))+w).join(''),S={},num=k=>T.reduce((q,[i,g])=>q+g*k[i],0);
 S[out]=[j(T.map(([i,g,w])=>[w,g])),j(T.map(([i,g])=>['{'+i+'}',g])),num];
 T.forEach(([id,sg])=>{const o=T.filter(q=>q[0]!==id),mk=(w,b)=>j(sg>0?[[b,1]].concat(o.map(q=>[w(q),-q[1]])):o.map(q=>[w(q),q[1]]).concat([[b,-1]]).sort((p,q)=>q[1]-p[1]));S[id]=[mk(q=>q[2],os),mk(q=>'{'+q[0]+'}','{'+out+'}'),k=>sg*(k[out]-o.reduce((q,[i,g])=>q+g*k[i],0))]});
 return lin(os+' = '+S[out][0],[out].concat(T.map(q=>q[0])),k=>[k[out],num(k),T.reduce((q,[i])=>q+Math.abs(k[i]),0)],S)}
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
window.SolvePhys={sn,cs,turn,atan2_,inv,parts,trig,NOANG,compassText,quad,pm,sqr0,noReach,accEqs,accEqsAs,diffEq,lin,sum,prod,rules,V_,two,REST,SIGN,twoNote,nice,lab_,postLabel,subText};
})();
