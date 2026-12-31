/* =========================================================
   DATA
   ========================================================= */
const MET=[['aluminum',2.70,'#C9CDD2'],['zinc',7.13,'#A8B0B8'],['iron',7.87,'#8A8F96'],['copper',8.96,'#C77B4A'],['silver',10.5,'#D8DCE0'],['lead',11.3,'#6E737A'],['gold',19.3,'#D9B341']];
const LIQ=[['ethanol',0.789,'#9FD3E8'],['water',1.00,'#5AA8E8'],['glycerol',1.26,'#C9E4F0'],['mercury',13.5,'#B9BEC4']];
const ALL=[...MET,...LIQ];
/* deterministic samples so the class gets the same mystery metals */
const SAMP=[[0,8.6],[3,5.4],[5,7.2],[2,9.8],[1,6.3],[6,2.1],[4,4.4]];
const DM={o:0,step:0,V1:50.0,mass:0,V2:0,seed:1};
let rng=s=>()=>((s=Math.imul(48271,s)%2147483647)&2147483647)/2147483647;let R=rng(7);
function dmSample(){const [mi,v]=SAMP[DM.o],m=MET[mi];DM.mi=mi;DM.vt=v;DM.mass=+(m[1]*v*(1+(R()-.5)*.008)).toFixed(2);DM.V1=+(42+Math.round(R()*120)/10).toFixed(1);DM.V2=+(DM.V1+v+(R()-.5)*.2).toFixed(1);DM.step=0}
const STEPS=['Weigh the metal','Read the water level','Lower the metal in','Read the water level again','Done'];
$('#dObj').innerHTML=SAMP.map((s,i)=>`<option value="${i}">Mystery metal ${'ABCDEFG'[i]}</option>`).join('');
$('#dObj').onchange=e=>{DM.o=+e.target.value;R=rng(7+DM.o);dmSample();dUI()};$('#dNew').onclick=()=>{R=rng(Math.floor(Math.random()*1e6)+1);dmSample();dUI()};
function dmNext(){if(DM.step<4)DM.step++;dUI()}
$('#dNext').onclick=dmNext;
$('#dTbl').innerHTML=MET.map(m=>`<div>${m[0]}: <b>${m[1].toFixed(2)}</b></div>`).join('');
function dRes(){const V=+(DM.V2-DM.V1).toFixed(1),D=DM.mass/V,best=MET.reduce((b,m)=>Math.abs(m[1]-D)<Math.abs(b[1]-D)?m:b,MET[0]);return {V,D,best,err:Math.abs(D-best[1])/best[1]*100}}
function dUI(){const s=DM.step,r=dRes(),nV=sigCount(fx(r.V,1)),nM=sigCount(fx(DM.mass,2)),n=Math.min(nV,nM);$('#dNext').textContent=STEPS[s];$('#dNext').disabled=s>=4;
 $('#dM').textContent=s>=1?fx(DM.mass,2)+' g':'–';$('#dV1').textContent=s>=2?fx(DM.V1,1)+' mL':'–';$('#dV2').textContent=s>=4?fx(DM.V2,1)+' mL':'–';$('#dV').textContent=s>=4?`${fx(DM.V2,1)} − ${fx(DM.V1,1)} = ${fx(r.V,1)} cm³`:'–';
 $('#dD').textContent=s>=4?`${fx(DM.mass,2)} ÷ ${fx(r.V,1)} = ${sf(r.D,n)} g/cm³`:'–';$('#dE').textContent=s>=4?fx(r.err,1)+' %':'–';
 $('#dMsg').innerHTML=['Put the metal on the balance and read the mass.','<b>Mass measured.</b> Now read the water in the cylinder: eye level, bottom of the meniscus, one estimated digit (to 0.1 mL).','<b>Lower the metal in gently</b> (tilt the cylinder so it does not splash or crack the glass).','The water has risen: the metal pushed aside its own volume. Read the level again.',
  `<b>It is ${r.best[0]}</b> (accepted ${r.best[1].toFixed(2)} g/cm³). Percent error = |${sf(r.D,n)} − ${r.best[1].toFixed(2)}| ÷ ${r.best[1].toFixed(2)} × 100 = ${fx(r.err,1)} %. The density has ${n} significant figure${n>1?'s':''}: the volume (${fx(r.V,1)} cm³) has ${nV} and the mass has ${nM}; the answer keeps the fewest.`][s];drawDC()}
let DG=null;
function drawDC(){const c=$('#dc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const s=DM.step,m=MET[DM.mi],wide=w>620;
 // balance
 const bx=wide?w*.05:w*.04,bw=wide?w*.24:w*.42,by=h*.58;X.fillStyle=C.line;X.fillRect(bx+bw*.15,by-6,bw*.7,6);X.fillStyle=C.ink;rrect(X,bx,by,bw,72,10);X.fill();X.fillStyle='#CFE8C8';rrect(X,bx+16,by+14,bw-32,38,5);X.fill();
 txt(X,s===1?fx(DM.mass,2)+' g':s===0?'0.00 g':'',bx+bw/2,by+42,'#16351C',Math.min(24,bw*.13),'center','alphabetic',700);txt(X,'balance',bx+bw/2,by+90,C.muted,11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 const lump=(x,y,r)=>{X.fillStyle=m[2];X.strokeStyle=alpha(C.ink,.5);X.lineWidth=1.5;X.beginPath();X.moveTo(x-r,y);X.lineTo(x-r*.8,y-r*.9);X.lineTo(x+r*.3,y-r*1.1);X.lineTo(x+r,y-r*.5);X.lineTo(x+r*.9,y);X.closePath();X.fill();X.stroke()};
 const lr=clamp(Math.cbrt(DM.vt)*8,10,26);if(s<=1)lump(bx+bw/2,by-6,lr);
 // cylinder
 const cx=wide?w*.45:w*.68,cw=wide?54:44,ct=h*.1,cb=h*.9,vmax=100,yv=v=>cb-8-(v/vmax)*(cb-ct-30);DG={bx,bw,by,cx,cw,ct,cb};
 const lev=s>=3?DM.V2:DM.V1;X.fillStyle=alpha(C.fill,.25);X.fillRect(cx-cw/2,yv(lev),cw,cb-8-yv(lev));
 if(s>=3)lump(cx,cb-10,Math.min(lr,cw*.38));if(s===2){lump(cx,ct-12,Math.min(lr,cw*.38))}
 X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(cx-cw/2,ct);X.lineTo(cx-cw/2,cb);X.lineTo(cx+cw/2,cb);X.lineTo(cx+cw/2,ct);X.stroke();X.fillRect(cx-cw,cb,cw*2,6);
 for(let v=0;v<=100;v+=2){const y=yv(v),maj=v%10===0;X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(cx+cw/2,y);X.lineTo(cx+cw/2-(maj?14:7),y);X.stroke();if(maj&&v)txt(X,String(v),cx+cw/2+4,y+4,C.muted,10)}
 txt(X,'mL',cx,ct-4-(s===2?30:0),C.muted,11,'center');
 // zoom of meniscus
 if(wide&&s>=1){const zx=w*.62,zw=w-zx-20,zy=h*.12,zh=h*.7,lv=s>=3?DM.V2:DM.V1,center=Math.round(lv),zs=v=>zy+zh/2-(v-lv)*zh/8;X.save();X.fillStyle=C.surface;rrect(X,zx,zy,zw,zh,12);X.fill();X.clip();
  X.fillStyle=alpha(C.fill,.25);X.beginPath();X.moveTo(zx,zs(lv)-14);X.quadraticCurveTo(zx+zw/2,zs(lv)+16,zx+zw,zs(lv)-14);X.lineTo(zx+zw,zy+zh);X.lineTo(zx,zy+zh);X.closePath();X.fill();
  X.strokeStyle=C.fill;X.lineWidth=2;X.beginPath();X.moveTo(zx,zs(lv)-14);X.quadraticCurveTo(zx+zw/2,zs(lv)+16,zx+zw,zs(lv)-14);X.stroke();
  for(let v=center-5;v<=center+5;v++){const y=zs(v),maj=v%10===0,mid=v%5===0;X.strokeStyle=C.ink;X.lineWidth=maj?2:1;X.beginPath();X.moveTo(zx+zw-14-(maj?40:mid?28:18),y);X.lineTo(zx+zw-14,y);X.stroke();txt(X,String(v),zx+zw-62-(maj?14:0),y+4,C.ink,13,'right','alphabetic',600)}
  X.setLineDash([5,4]);X.strokeStyle=C.bad;X.lineWidth=1.5;X.beginPath();X.moveTo(zx+10,zs(lv)+1);X.lineTo(zx+zw-10,zs(lv)+1);X.stroke();X.setLineDash([]);X.restore();
  txt(X,(s===1)?'close-up: read the bottom of the meniscus':`reading: ${fx(lv,1)} mL (the 0.${String(fx(lv,1)).split('.')[1]} is estimated)`,zx+zw/2,zy+zh+20,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}}
/* ---------- graph ---------- */
const GR={s:3,pts:[]};$('#gS').innerHTML=ALL.map((m,i)=>`<option value="${i}"${i===3?' selected':''}>${m[0]}</option>`).join('');$('#gS').onchange=e=>{GR.s=+e.target.value;grUI()};
function grAdd(){const m=ALL[GR.s],V=+(2+Math.random()*(m[1]>8?12:28)).toFixed(1);GR.pts.push({s:GR.s,V,m:+(m[1]*V*(1+(Math.random()-.5)*.04)).toFixed(2)});grUI()}
$('#gAdd').onclick=grAdd;$('#gClr').onclick=()=>{GR.pts=[];grUI()};
const slope=pts=>{const sxy=pts.reduce((a,p)=>a+p.V*p.m,0),sxx=pts.reduce((a,p)=>a+p.V*p.V,0);return sxx?sxy/sxx:0};
function grUI(){const groups=[...new Set(GR.pts.map(p=>p.s))];$('#gTbl').innerHTML=groups.length?groups.map(i=>{const P=GR.pts.filter(p=>p.s===i);return `<div><span style="color:${ALL[i][2]};font-weight:800">●</span> ${ALL[i][0]}: ${P.length} sample${P.length>1?'s':''}, slope = <b>${sf(slope(P),3)} g/cm³</b> (accepted ${ALL[i][1]})</div>`}).join(''):'No samples yet.';
 $('#gMsg').innerHTML='Each sample of the same substance has a different mass and volume, but mass ÷ volume stays the same. The points fall on a straight line through (0, 0): its <b>slope = rise ÷ run = mass ÷ volume = density</b>.';drawGC()}
function drawGC(){const c=$('#gc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const L=56,Rr=20,T=20,B=36,pw=w-L-Rr,ph=h-T-B,vm=30,mm=Math.max(60,...GR.pts.map(p=>p.m*1.1));const step=(x=>{const e=Math.pow(10,Math.floor(Math.log10(x))),f=x/e;return (f<=1?1:f<=2?2:f<=5?5:10)*e})(mm/5),ymax=Math.ceil(mm/step)*step;
 const sx=v=>L+v/vm*pw,sy=m=>T+ph-m/ymax*ph;for(let v=0;v<=vm;v+=5){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(sx(v),T);X.lineTo(sx(v),T+ph);X.stroke();txt(X,String(v),sx(v),T+ph+15,C.muted,11,'center')}
 for(let m=0;m<=ymax+1e-9;m+=step){X.strokeStyle=C.grid;X.beginPath();X.moveTo(L,sy(m));X.lineTo(L+pw,sy(m));X.stroke();txt(X,String(+m.toFixed(1)),L-6,sy(m)+4,C.muted,11,'right')}
 X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();txt(X,'mass (g)',6,T-6,C.ink,11.5,'left','alphabetic',600);txt(X,'volume (cm³)',L+pw,T+ph+30,C.ink,11.5,'right','alphabetic',600);
 [...new Set(GR.pts.map(p=>p.s))].forEach(i=>{const P=GR.pts.filter(p=>p.s===i),k=slope(P),col=ALL[i][2];X.save();X.beginPath();X.rect(L,T,pw,ph);X.clip();X.strokeStyle=col;X.lineWidth=2.5;X.beginPath();X.moveTo(sx(0),sy(0));X.lineTo(sx(vm),sy(k*vm));X.stroke();X.restore();
  P.forEach(p=>{X.fillStyle=col;X.strokeStyle=C.ink;X.lineWidth=1;X.beginPath();X.arc(sx(p.V),sy(p.m),5.5,0,7);X.fill();X.stroke()});const vl=Math.min(vm*.92,ymax*.92/k);txt(X,`${ALL[i][0]} ${sf(k,3)} g/cm³`,sx(vl)-6,sy(k*vl)-8,C.ink,12,'right','alphabetic',700)})}

/* =========================================================
   EXERCISE
   ========================================================= */
function sigCount(str){let s=String(str).trim().replace(/[−-]/g,'').replace(/,/g,'');const m=s.match(/^([\d.]+)\s*(?:[eE]|[x×]\s*10\^?)/);if(m)s=m[1];if(!/^\d*\.?\d*$/.test(s)||!/\d/.test(s))return NaN;const dot=s.includes('.');let d=s.replace('.','');d=d.replace(/^0+/,'');if(!d)return 1;if(!dot)d=d.replace(/0+$/,'');return d.length||1}
const EXEG=[{k:'dens',v:{find:'m',D:'2.70',V:'12.5',m:''},s:'A piece of aluminum (density 2.70 g/cm³) has a volume of 12.5 cm³. What is its mass?'},{k:'dens',v:{find:'D',m:'147.4',V:'16.5',D:''},s:'A metal block has a mass of 147.4 g and a volume of 16.5 cm³. What is its density? Which metal could it be?'},
 {k:'err',v:{exp:'1.54',acc:'1.59'},s:'A student measures the density of sucrose as 1.54 g/cm³. The accepted value is 1.59 g/cm³. What is the percent error?'},{k:'sig',v:{type:'count',a:'0.004020'},s:'How many significant figures are in 0.004020 g?'},{k:'sig',v:{type:'mul',a:'12.257',b:'1.162',op:'×'},s:'Calculate 12.257 m × 1.162 m and give the answer with the correct number of significant figures.'},
 {k:'conv',v:{type:'T',val:'25',from:'C'},s:'Convert 25 °C to kelvin and to degrees Fahrenheit.'},{k:'conv',v:{type:'mL',val:'250',from:'mL'},s:'Convert 250 mL to litres and to cubic centimetres.'}];
let exk='dens';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const sel=(k,o)=>`<select data-v="${k}">${o.map(([a,b])=>`<option value="${a}"${String(v[k])===String(a)?' selected':''}>${b}</option>`).join('')}</select>`,inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='dens')h=`<label>Find${sel('find',[['D','density'],['m','mass'],['V','volume']])}</label>`+(v.find!=='m'?inp('m','Mass (g)'):'')+(v.find!=='V'?inp('V','Volume (cm³ or mL)'):'')+(v.find!=='D'?inp('D','Density (g/cm³)'):'');
 if(exk==='err')h=inp('exp','Your (experimental) value')+inp('acc','Accepted value');
 if(exk==='sig')h=`<label>Task${sel('type',[['count','count significant figures'],['mul','multiply or divide'],['add','add or subtract']])}</label>`+inp('a',v.type==='count'?'Number':'First number')+(v.type!=='count'?(v.type==='mul'?`<label>Operation${sel('op',[['×','×'],['÷','÷']])}</label>`:`<label>Operation${sel('op',[['+','+'],['−','−']])}</label>`)+inp('b','Second number'):'');
 if(exk==='conv')h=`<label>Convert${sel('type',[['T','temperature'],['mL','volume'],['g','mass']])}</label>`+inp('val','Value')+`<label>From${sel('from',v.type==='T'?[['C','°C'],['K','K'],['F','°F']]:v.type==='mL'?[['mL','mL'],['L','L'],['cm3','cm³']]:[['g','g'],['kg','kg'],['mg','mg']])}</label>`;
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;if(i.tagName==='SELECT'){if(i.dataset.v==='type'){ex.v.from=ex.v.type==='T'?'C':ex.v.type==='mL'?'mL':'g';ex.v.op=ex.v.type==='add'?'+':'×'}exBuild()}else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],P=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='dens'){const m=v.find!=='m'?P('m'):null,V=v.find!=='V'?P('V'):null,D=v.find!=='D'?P('D'):null;if(!bad.length){const X=v.find==='D'?m/V:v.find==='m'?D*V:m/D,dd=v.find==='D'?X:D;const best=MET.reduce((b,q)=>Math.abs(q[1]-dd)<Math.abs(b[1]-dd)?q:b,MET[0]);const n=Math.min(...[v.find!=='m'?sigCount(v.m):99,v.find!=='V'?sigCount(v.V):99,v.find!=='D'?sigCount(v.D):99]);r={X,n,best}}}
 if(exk==='err'){const e=num(v.exp),a=P('acc');if(!isFinite(e))bad.push('exp');if(!bad.length)r={e,a,err:e-a,pc:Math.abs(e-a)/a*100}}
 if(exk==='sig'){if(v.type==='count'){const n=sigCount(v.a);if(!(n>0))bad.push('a');else r={n}}else{const a=num(v.a),b=num(v.b);if(!isFinite(a))bad.push('a');if(!isFinite(b)||(v.op==='÷'&&b===0))bad.push('b');if(!bad.length){const X=v.op==='×'?a*b:v.op==='÷'?a/b:v.op==='+'?a+b:a-b;
   if(v.type==='mul'){const n=Math.min(sigCount(v.a),sigCount(v.b));r={X,n,ans:sf(X,n)}}else{const dp=s=>(String(s).split('.')[1]||'').length,d=Math.min(dp(v.a),dp(v.b));r={X,d,ans:X.toFixed(d)}}}}}
 if(exk==='conv'){const x=num(v.val);if(!isFinite(x))bad.push('val');if(!bad.length){if(v.type==='T'){const C_=v.from==='C'?x:v.from==='K'?x-273:(x-32)/1.8;if(C_<-273.15)bad.push('val');else r={C:C_,K:C_+273,F:1.8*C_+32}}else if(v.type==='mL'){const mL=v.from==='L'?x*1000:x;r={mL,L:mL/1000}}else{const g=v.from==='kg'?x*1000:v.from==='mg'?x/1000:x;r={g,kg:g/1000,mg:g*1000}}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type a number in each red box.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='dens'?{D:`m = ${v.m} g, V = ${v.V} cm³. Find the density.`,m:`D = ${v.D} g/cm³, V = ${v.V} cm³. Find the mass.`,V:`m = ${v.m} g, D = ${v.D} g/cm³. Find the volume.`}[v.find]:exk==='err'?`Experimental value ${v.exp}, accepted value ${v.acc}. Find the percent error.`:exk==='sig'?(v.type==='count'?`How many significant figures are in ${v.a}?`:`Calculate ${v.a} ${v.op} ${v.b} with the right significant figures.`):`Convert ${v.val} ${({C:'°C',K:'K',F:'°F',cm3:'cm³'})[v.from]||v.from}.`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v,S=[],q=x=>mns(+x.toPrecision(6));
 if(exk==='dens'){S.push({title:'Solve it in the lab',html:calc('D = m ÷ V      m = D × V      V = m ÷ D')+'<p>1 cm³ = 1 mL.</p>'});
  S.push({el:'#dD',title:'In the lab',html:'<p>The lab measures a metal the same way: mass on the balance, volume by water displacement.</p>',onShow:()=>{go('meas');while(DM.step<4)dmNext()}});
  S.push({title:'Substitute',html:calc(v.find==='D'?`D = ${v.m} g ÷ ${v.V} cm³ = ${sf(r.X,r.n)} g/cm³`:v.find==='m'?`m = ${v.D} g/cm³ × ${v.V} cm³ = ${sf(r.X,r.n)} g`:`V = ${v.m} g ÷ ${v.D} g/cm³ = ${sf(r.X,r.n)} cm³`)+`<p>The data have at least ${r.n} significant figures, so the answer has ${r.n}.</p>`});
  S.push({title:'Your answer',html:calc(`${v.find==='D'?'D':v.find} = ${sf(r.X,r.n)} ${v.find==='D'?'g/cm³':v.find==='m'?'g':'cm³'}`)+(v.find==='D'?`<p>Closest accepted value: ${r.best[0]} (${r.best[1]} g/cm³).</p>`:'')});return S}
 if(exk==='err')return [{title:'Error and percent error',html:calc('error = experimental − accepted\npercent error = |error| ÷ accepted × 100')},{title:'Substitute',html:calc(`error = ${v.exp} − ${v.acc} = ${mns(+r.err.toFixed(4))}\npercent error = ${sf(Math.abs(r.err),3)} ÷ ${v.acc} × 100 = ${fx(r.pc,2)} %`)},{title:'Your answer',html:calc(`${fx(r.pc,2)} %`)+`<p>${r.pc<2?'Very accurate.':r.pc<5?'Fairly accurate.':'Not very accurate: check the method.'}</p>`}];
 if(exk==='sig'){if(v.type==='count')return [{title:'The rules',html:'<p>1. Non-zero digits count. 2. Zeros between non-zero digits count. 3. Leading zeros never count. 4. Trailing zeros count only if there is a decimal point.</p>'},{title:'Your answer',html:calc(`${v.a}: ${r.n} significant figure${r.n>1?'s':''}`)}];
  if(v.type==='mul')return [{title:'Multiplying and dividing',html:'<p>The answer has the same number of significant figures as the measurement with the <b>fewest</b> significant figures.</p>'+calc(`${v.a}: ${sigCount(v.a)}    ${v.b}: ${sigCount(v.b)}  →  ${r.n}`)},{title:'Calculate and round',html:calc(`${v.a} ${v.op} ${v.b} = ${+r.X.toPrecision(10)}\nrounded to ${r.n}: ${r.ans}`)},{title:'Your answer',html:calc(r.ans)}];
  return [{title:'Adding and subtracting',html:'<p>Round to the <b>fewest decimal places</b> of the numbers you add or subtract.</p>'},{title:'Calculate and round',html:calc(`${v.a} ${v.op} ${v.b} = ${+r.X.toFixed(10)}\nrounded to ${r.d} decimal place${r.d===1?'':'s'}: ${r.ans}`)},{title:'Your answer',html:calc(r.ans)}]}
 if(v.type==='T')return [{title:'Temperature scales',html:calc('K = °C + 273\n°F = 1.8 × °C + 32')},{title:'Convert',html:calc(`°C = ${q(r.C)}\nK = ${q(r.C)} + 273 = ${q(r.K)} K\n°F = 1.8 × ${q(r.C)} + 32 = ${q(r.F)} °F`)},{title:'Your answer',html:calc(`${q(r.C)} °C = ${q(r.K)} K = ${q(r.F)} °F`)}];
 if(v.type==='mL')return [{title:'Conversion factors',html:calc('1 L = 1000 mL\n1 mL = 1 cm³')},{title:'Dimensional analysis',html:calc(v.from==='L'?`${v.val} L × (1000 mL / 1 L) = ${q(r.mL)} mL`:`${v.val} mL × (1 L / 1000 mL) = ${q(r.L)} L`)},{title:'Your answer',html:calc(`${q(r.mL)} mL = ${q(r.L)} L = ${q(r.mL)} cm³`)}];
 return [{title:'Conversion factors',html:calc('1 kg = 1000 g\n1 g = 1000 mg')},{title:'Your answer',html:calc(`${q(r.g)} g = ${q(r.kg)} kg = ${q(r.mg)} mg`)}]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const m=pick(MET),V=pick([2,4,5,8,10,12.5]),M_=m[1]*V;return [`A ${m[0]} sample has a volume of ${V} cm³ (density ${m[1]} g/cm³). What is its mass?`,uniq(M_,[m[1]/V,V/m[1],M_*10],' g'),0,`m = D × V = ${m[1]} × ${V} = ${sf(M_)} g.`]},
 ()=>{const m=pick(MET),V=pick([3,5,6,10]),M_=+(m[1]*V).toFixed(1);return [`A metal has a mass of ${M_} g and a volume of ${V}.0 cm³. Which metal is it?`,[m[0],...MET.filter(x=>x!==m).map(x=>x[0]).sort(()=>Math.random()-.5)].slice(0,4),0,`D = ${M_} ÷ ${V}.0 = ${sf(M_/V)} g/cm³: ${m[0]} (${m[1]}).`]},
 ()=>{const q=pick([['0.0250',3],['105',3],['2.00',3],['1200',2],['0.004020',4],['3.0×10⁴',2],['7.10',3],['100.0',4]]);return [`How many significant figures are in ${q[0]}?`,uniq(q[1],[q[1]+1,q[1]-1||4,q[1]+2],'',x=>String(Math.round(x))),0,'Leading zeros never count; trailing zeros count only with a decimal point; zeros between digits always count.']},
 ()=>{const e=pick([2.62,2.75,7.70,8.80,11.0]),a=pick(MET.filter(x=>Math.abs(x[1]-e)/x[1]<.1)),p=Math.abs(e-a[1])/a[1]*100;return [`You measure ${e} g/cm³ for ${a[0]} (accepted ${a[1]}). What is the percent error?`,uniq(p,[Math.abs(e-a[1]),p*10,100-p],' %',x=>fx(x,1)),0,`|${e} − ${a[1]}| ÷ ${a[1]} × 100 = ${fx(p,1)} %.`]},
 ()=>{const c=rint(-40,120);return [`${c} °C is how many kelvin?`,uniq(c+273,[c-273,273-c,c],' K',x=>String(Math.round(x))),0,`K = °C + 273 = ${c+273} K.`]},
 ()=>pick([
  ['Four darts all land close together but far from the bullseye. They are…',['precise but not accurate','accurate but not precise','accurate and precise','neither'],0,'Close together = precise; far from the target = not accurate.'],
  ['Which SI prefix means 10⁻³?',['milli-','centi-','kilo-','micro-'],0,'kilo- 10³, centi- 10⁻², milli- 10⁻³, micro- 10⁻⁶.'],
  ['On a mass–volume graph, the slope of the line is…',['the density','the mass','the volume','the temperature'],0,'Slope = Δmass ÷ Δvolume = density.'],
  ['Ice floats on water because…',['ice is less dense than water','ice is lighter than water','ice has air in it','water pushes up on all solids'],0,'0.917 g/cm³ < 1.00 g/cm³.'],
  ['A liquid is read in a graduated cylinder marked every 1 mL. Which reading is correct?',['36.4 mL','36 mL','36.42 mL','36.425 mL'],0,'Read all certain digits plus one estimated digit: to 0.1 mL.'],
  ['Which is the SI base unit of mass?',['kilogram','gram','pound','newton'],0,'The kilogram is the SI base unit; the gram is a smaller unit.']])];

/* =========================================================
   START
   ========================================================= */
/* =========================================================
   MYSTERY ROCK (3D story, sim-kit). Scene units: centimetres, bench top at y = 0.
   Dig a rock out of desert sand → weigh it → read the water at eye level →
   drop it in (splash) → read again → density = m ÷ (V2 − V1) → identify it.
   Rock densities are standard reference values (granite 2.70 also appears in Inspire Physics).
   ========================================================= */
const RKT=[['granite','الجرانيت',2.70],['basalt','البازلت',3.0],['pyrite (fool’s gold)','البيريت (ذهب المغفلين)',5.0],['silver','الفضة',10.5],['gold','الذهب',19.3]];
/* OWN NUMBERS: masses and volumes of the four mystery rocks (chosen to match the densities above) */
const RKS=[{t:2,m:30.12,V:6,col:0xd9b648,met:.35,rgh:.32,em:0x221a00},{t:0,m:24.39,V:9,col:0x9c9c9c,met:0,rgh:.9,speck:1},{t:4,m:38.62,V:2,col:0xffc62e,met:.45,rgh:.22,em:0x3a2600},{t:1,m:23.76,V:8,col:0x3a3e42,met:0,rgh:.85},
 /* OWN NUMBERS: the king's crown (a small model) is silver painted gold: 84.21 g, 8 cm³ → 10.53 g/cm³ */
 {t:3,m:84.21,V:8,col:0xf0c040,met:.45,rgh:.3,em:0x4a3300,crown:1}];
const RK_A=Math.PI*1.4*1.4, RK_CX=24, RK_SX=-32, RK_D=5, RK_DIG=8, RK_END=16, RK_HIT=13.6;
const rkY=v=>1+v/RK_A, rkReq=V=>Math.cbrt(3*V/(4*Math.PI))*.93;
const rkE=(a,b,t)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
const rkAr=L=>L==='ar', rkTr=(L,e,a)=>L==='ar'?a:e;
function rkVol(t,P){const R=RKS[P.rock];if(t<RK_HIT)return P.water;const u=t-RK_HIT;return P.water+R.V*rkE(0,.35,u)+.45*Math.sin(13*u)*Math.exp(-2.6*u)}
function rkRock(t,P){const R=RKS[P.rock],r=rkReq(R.V),ys=rkY(P.water),pan=3.75+r,top=22.5;
 if(t<RK_DIG)return [RK_SX,rkDigS(t).rockY,0];t-=RK_D;
 if(t<4.4){const u=rkE(3,4.4,t);return [RK_SX+(0-RK_SX)*u,8.8+(pan-8.8)*u+12*Math.sin(Math.PI*u),0]}
 if(t<6.4)return [0,pan,0];
 if(t<8){const u=rkE(6.4,8,t);return [RK_CX*u,pan+(top-pan)*u+8*Math.sin(Math.PI*u),0]}
 if(t<RK_HIT-RK_D){const u=(t-8)/(RK_HIT-RK_D-8);return [RK_CX,top-(top-ys)*u*u,0]}
 return [RK_CX,ys+(1+r-ys)*rkE(RK_HIT-RK_D,RK_HIT-RK_D+.8,t),0]}
function rkPhase(t){if(t<=RK_DIG)return 'dig';t-=RK_D;return t<6.4?'weigh':t<=8?'read1':t<RK_HIT-RK_D?'drop':t<10.5?'settle':'end'}
function rkRead(v,P){return v+P.eye}
/* ---------- hands-on mode: your hand (camera) or the mouse moves the rock ---------- */
const RKH={on:false,src:null,view:'bench'};
function rkHmNew(P){return {t:0,rock:[RK_SX,3.2,0],vy:0,held:false,dug:false,digT:null,scoops:0,brush:0,scoopY:null,lifted:false,scoopT:null,freeT:null,lastX:null,brushing:0,prevF:false,where:'sand',panT:null,weighed:false,hitT:null,dropT:null,dropY0:0,prev:false,av:-50,hand:[-14,16,14],has:false}}
function rkGround(x){if(x>RK_SX-12&&x<RK_SX+12)return 6;if(Math.abs(x)<6)return 3.5;if(Math.abs(x)<8)return 3;if(Math.abs(x-RK_CX)<4.5)return .8;return 0}
const RK_SH=av=>[av+20,55,38];
function rkHandsStep(dt,P,S,snd){const H=S.hm,I=window.HandInput?HandInput.state:{has:false},R=RKS[P.rock],r=rkReq(R.V);H.t+=dt;const has=!!I.has;H.has=has;
 let T=has?[-46+80*I.x,30-29*I.y,0]:[H.av+24,10,22];H.av+=(Math.max(-72,Math.min(8,T[0]-28))-H.av)*Math.min(1,dt*2.5);
 if(RKH.view==='third'){const Sh=RK_SH(H.av),d=[T[0]-Sh[0],T[1]-Sh[1],T[2]-Sh[2]],L=Math.hypot(d[0],d[1],d[2]),mx=66;if(L>mx)T=[Sh[0]+d[0]*mx/L,Sh[1]+d[1]*mx/L,Sh[2]+d[2]*mx/L]}
 const k=Math.min(1,dt*16);H.hand=H.hand.map((v,i)=>v+(T[i]-v)*k);
 const fist=has&&!!I.fist,down=fist&&!H.prev,up=!fist&&H.prev;H.prev=fist;H.prevF=fist;const hp=H.hand,rp=H.rock,dist=Math.hypot(hp[0]-rp[0],hp[1]-rp[1],(hp[2]-rp[2])*.5);
 if(!H.dug){const near=has&&Math.abs(hp[0]-RK_SX)<10&&Math.abs(hp[2])<12&&hp[1]<17;H.brushing=Math.max(0,H.brushing-dt);
  if(H.scoops<3){if(fist&&near){if(H.scoopY==null)H.scoopY=hp[1];if(!H.lifted&&hp[1]>H.scoopY+5){H.lifted=true;H.scoops++;H.scoopT=H.t;H.rock[1]=3.2+H.scoops;if(snd)snd.blip(260,.06,.04)}}if(!fist){H.scoopY=null;H.lifted=false}}
  else{if(!fist&&near&&H.lastX!=null){const dx=Math.abs(hp[0]-H.lastX);if(dx>.05){H.brush=Math.min(1,H.brush+dx/45);H.brushing=.25}}
   if(H.brush>=1){H.dug=true;H.digT=H.t;H.freeT=H.t;if(snd)snd.blip(1700,.1,.04)}}H.lastX=hp[0];return}
 if(down&&!H.held&&H.where!=='cyl'&&dist<r+6){H.held=true;if(H.where==='pan')H.panT=null;H.where='held'}
 if(H.held){let x=Math.max(-66,Math.min(66,hp[0])),y=hp[1],z=hp[2];if(Math.abs(x-RK_CX)<2.6&&y<20.4+r)y=20.4+r;const gh=rkGround(x);if(y<gh+r)y=gh+r;H.rock=[x,y,z];
  if(up||!has){H.held=false;if(Math.abs(x-RK_CX)<2.6&&Math.abs(z)<3&&y>=19){H.where='cyl';H.dropT=H.t;H.dropY0=y;H.rock=[RK_CX,y,0]}else{H.where='air';H.vy=0}}}
 else if(H.where==='air'){H.vy-=700*dt;let y=rp[1]+H.vy*dt;const gh=rkGround(rp[0]);if(y<=gh+r){y=gh+r;H.vy=0;if(Math.abs(rp[0])<6&&Math.abs(rp[2])<6){H.where='pan';H.panT=H.t;if(snd)snd.blip(700,.04,.03)}else{H.where='bench';if(snd)snd.blip(180,.04,.03)}}H.rock=[rp[0],y,rp[2]]}
 else if(H.where==='cyl'){const u=H.t-H.dropT,ys=rkY(P.water);if(u<.45)H.rock=[RK_CX,H.dropY0-(H.dropY0-ys)*Math.pow(u/.45,2),0];else{if(H.hitT==null){H.hitT=H.dropT+.45;if(snd)snd.blip(240,.12,.05)}H.rock=[RK_CX,ys+(1+r-ys)*rkE(H.hitT,H.hitT+.8,H.t),0]}}
 if(H.panT!=null&&!H.weighed&&H.t>H.panT+1.8){H.weighed=true;if(snd)snd.blip(980,.05,.03)}}

/* ---------- the dig: metal detector → three scoops → brush → sparkle → lift ---------- */
const RK_PILE=[RK_SX+8,6,5];
const rkLerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
function rkDigS(t){const o={stage:'lift',scoops:3,brush:1,det:null,glow:false,trowel:null,clump:null,burst:-1,puff:false,brushX:null,spark:0,rockY:6.2};
 if(t<2.4){o.stage='scan';o.scoops=0;o.brush=0;o.det=RK_SX+(t<1.9?9*Math.sin(t*3.3):0);o.glow=t>=1.9;o.rockY=3.2;return o}
 if(t<5.7){o.stage='scoop';const k=Math.min(2,Math.floor((t-2.4)/1.1)),u=t-2.4-1.1*k;o.scoops=k+rkE(.35,.7,u);o.brush=0;o.rockY=3.2+o.scoops;
  const up=[RK_SX+3,12,4],dn=[RK_SX+1,6.4,1],lift=[RK_SX+3,12.5,3],pile=[RK_PILE[0],11,RK_PILE[2]];
  o.trowel=u<.35?rkLerp(up,dn,rkE(0,.35,u)):u<.7?rkLerp(dn,lift,rkE(.35,.7,u)):rkLerp(lift,pile,rkE(.7,1.0,u));o.dip=u<.35?rkE(0,.35,u):u<.7?1-rkE(.35,.7,u):0;
  if(u>.35&&u<.95)o.clump=u<.9?[o.trowel[0],o.trowel[1]+.9,o.trowel[2]]:rkLerp([pile[0],pile[1]+.9,pile[2]],[RK_PILE[0],7,RK_PILE[2]],(u-.9)/.05);o.burst=u-.35;return o}
 if(t<7.2){o.stage='brush';o.brush=rkE(5.7,7.0,t);o.brushX=RK_SX+2.3*Math.sin(t*14);o.puff=true;o.spark=t>7.0?(t-7.0)/.2:0;return o}
 o.spark=t<7.6?1-(t-7.2)/.4:0;o.rockY=6.2+(8.8-6.2)*rkE(7.2,RK_DIG,t);return o}
function rkDigH(H){const st=H.scoops<3?'scoop':H.brush<1?'brush':'free';return {stage:st,scoops:H.scoops,brush:H.brush,det:null,glow:false,trowel:null,clump:H.lifted&&H.prevF&&!H.dug?[H.hand[0],H.hand[1]-1.5,H.hand[2]]:null,
 burst:H.scoopT==null?-1:H.t-H.scoopT,puff:H.brushing>0,brushX:null,spark:H.freeT==null?0:Math.max(0,1-(H.t-H.freeT)/.6),rockY:3.2+Math.min(3,H.scoops)}}
function rkDigSnd(was,t,snd){if(t>=RK_DIG)return;
 const cross=(a,b)=>{if(a>=1.9||b<0)return false;const xa=9*Math.sin(Math.max(0,a)*3.3),xb=9*Math.sin(Math.min(1.9,b)*3.3);return xa*xb<=0&&a!==b};if(cross(was,t))snd.blip(900+260*t,.04,.03);if(was<1.9&&t>=1.9)snd.blip(1500,.12,.04);
 for(let k=0;k<3;k++){const c=2.4+1.1*k+.35;if(was<c&&t>=c)snd.blip(260,.06,.04)}if(was<7.0&&t>=7.0)snd.blip(1700,.1,.04)}
/* story and hands-on share the drawing: these pick the right source */
function rkP(S,P){return S.hm?S.hm.rock:rkRock(S.t,P)}
function rkHitU(S){return S.hm?(S.hm.hitT==null?-1:S.hm.t-S.hm.hitT):S.t-RK_HIT}
function rkV(S,P){if(!S.hm)return rkVol(S.t,P);const u=rkHitU(S);return u<0?P.water:P.water+RKS[P.rock].V*rkE(0,.35,u)+.45*Math.sin(13*u)*Math.exp(-2.6*u)}
function rkDisp(S,P){const R=RKS[P.rock];if(!S.hm){const t=S.t-RK_D;return t<4.4?0:t<6.2?R.m*rkE(4.4,6.2,t):R.m}const H=S.hm;return H.where==='pan'&&H.panT!=null?R.m*rkE(H.panT,H.panT+1.8,H.t):0}
function rkRes(S,P){const R=RKS[P.rock],hm=S.hm,mK=hm?hm.weighed:S.t>=6.2+RK_D,v1K=hm?true:S.t>=7+RK_D,v2K=hm?(hm.hitT!=null&&hm.t>hm.hitT+1.9):S.t>=10.5+RK_D,V1=rkRead(P.water,P),V2=rkRead(P.water+R.V,P),V=Math.round(V2-V1),d=R.m/V;
 const best=RKT.reduce((b,x)=>Math.abs(Math.log(x[2]/d))<Math.abs(Math.log(b[2]/d))?x:b,RKT[0]);const n=Math.min(sigCount(fx(R.m,2)),sigCount(fx(V,1)));
 return {R,mK,v1K,v2K,V1,V2,V,d,best,n,err:Math.abs(d-best[2])/best[2]*100}}
function rkPanel(x,B,C,hi,title,arf){x.globalAlpha=.94;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.fillStyle=C.ink;x.font='700 '+(B.w<170?10:12)+'px '+(arf?'system-ui':'"IBM Plex Mono",monospace');x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-8:B.x+8,B.y+14);x.textAlign='left'}
function rkBoxes(V){const top=30;if(V.w>=640&&V.h<270){const W=Math.min(228,V.w*.32),h=Math.min(140,V.h-60);return [{x:V.w-W-12,y:top,w:W,h},{x:12,y:8,w:200,h}]}   // a phone held sideways: no room for one under the other
 if(V.w>=640){const W=Math.min(300,V.w*.32),h1=Math.min(250,(V.h-top-20)*.6),h2=Math.min(170,V.h-top-20-h1-8);return [{x:V.w-W-12,y:top,w:W,h:h1},{x:V.w-W-12,y:top+h1+8,w:W,h:h2}]}
 const w=(V.w-30)/2,h=Math.min(130,V.h*.42),y=8;return [{x:12,y,w,h},{x:18+w,y,w,h}]}
/* magnifier: the scale near the water, the meniscus, the eye and the line of sight */
function rkMag(x,B,C,S,P,L,hi){const A=rkAr(L),sm=B.w<170;rkPanel(x,B,C,hi,A?'عدسة مكبّرة':'Magnifier',A);
 const v=rkV(S,P),gx=B.x+(sm?10:44),gw=B.w-(sm?20:60),gy=B.y+22,gh=B.h-(sm?40:48),span=sm?6:8,Y=q=>gy+gh/2-(q-v)*gh/span,wl=gx+gw*.18,wr=gx+gw*.82;
 x.save();x.beginPath();x.rect(gx,gy,gw,gh);x.clip();
 x.fillStyle=alpha2(C.fill||'#0A6A88',.22);x.beginPath();x.moveTo(wl,Y(v)-gh*.07);x.quadraticCurveTo((wl+wr)/2,Y(v)+gh*.07,wr,Y(v)-gh*.07);x.lineTo(wr,gy+gh);x.lineTo(wl,gy+gh);x.closePath();x.fill();
 x.strokeStyle=C.fill||'#0A6A88';x.lineWidth=2;x.beginPath();x.moveTo(wl,Y(v)-gh*.07);x.quadraticCurveTo((wl+wr)/2,Y(v)+gh*.07,wr,Y(v)-gh*.07);x.stroke();
 x.strokeStyle=alpha2(C.ink,.6);x.lineWidth=1.5;x.beginPath();x.moveTo(wl,gy);x.lineTo(wl,gy+gh);x.moveTo(wr,gy);x.lineTo(wr,gy+gh);x.stroke();
 x.fillStyle=C.ink;x.font='600 '+(sm?9:11)+'px "IBM Plex Mono",monospace';x.textAlign='left';
 for(let q=Math.floor(v-span/2);q<=v+span/2+1;q++){const y=Y(q),maj=q%5===0;x.strokeStyle=C.ink;x.lineWidth=maj?1.6:1;x.beginPath();x.moveTo(wl,y);x.lineTo(wl+(maj?gw*.22:gw*.12),y);x.stroke();if(maj&&!sm)x.fillText(q+'',wl+gw*.24,y+4)}
 const rd=rkRead(Math.round(v),P),ey=Y(v)-P.eye*gh*.42,ex=gx+4;x.setLineDash([5,4]);x.strokeStyle=P.eye?(C.hot||'#D9534F'):(C.ok||'#1E8A55');x.lineWidth=2;x.beginPath();x.moveTo(ex,ey);x.lineTo(wr,ey+(Y(v)-ey)*(wr-ex)/((wl+wr)/2-ex));x.stroke();x.setLineDash([]);
 x.fillStyle=C.ink;x.beginPath();x.ellipse(ex+6,ey,6,4,0,0,6.3);x.fill();x.fillStyle=C.surface||'#fff';x.beginPath();x.arc(ex+7,ey,1.8,0,6.3);x.fill();x.restore();
 x.font='700 '+(sm?10:13)+'px "IBM Plex Mono",monospace';x.fillStyle=P.eye?(C.hot||'#D9534F'):(C.ok||'#1E8A55');x.textAlign='center';
 x.fillText((A?'القراءة: ':'Reading: ')+fx(rd,0)+' mL'+(P.eye?' ✗':' ✓'),B.x+B.w/2,B.y+B.h-(sm?6:10));x.textAlign='left'}
/* the density table with your result */
function rkTable(x,B,C,S,P,L,hi){const A=rkAr(L),q=rkRes(S,P),sm=B.w<170;rkPanel(x,B,C,hi,A?'جدول الكثافة (g/cm³)':'Densities (g/cm³)',A);
 const done=q.v2K&&q.mK,rows=RKT.length,nar=B.w<200,top=B.y+(sm?20:24),rh=(B.h-(sm?20:24)-(sm?18:28))/rows,fs=sm?9:nar?10:12;x.font='600 '+fs+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');
 RKT.forEach((r,i)=>{const y=top+i*rh,me=done&&r===q.best;if(me){x.fillStyle=alpha2(C.ok||'#1E8A55',.18);x.fillRect(B.x+4,y,B.w-8,rh-2)}x.fillStyle=me?(C.ok||'#1E8A55'):C.ink;
  x.textAlign=A?'right':'left';x.fillText((A?r[1]:r[0]).replace(nar?/ \(.*\)/:/$^/,''),A?B.x+B.w-10:B.x+10,y+rh*.66);x.textAlign=A?'left':'right';x.font='700 '+fs+'px "IBM Plex Mono",monospace';x.fillText(r[2].toFixed(r[2]<10?2:1).replace(/^5\.00$/,'5.0').replace(/^3\.00$/,'3.0'),A?B.x+10:B.x+B.w-10,y+rh*.66);x.font='600 '+fs+'px '+(A?'system-ui':'"IBM Plex Mono",monospace')});
 x.textAlign='center';x.font='700 '+(sm?10:13)+'px "IBM Plex Mono",monospace';x.fillStyle=done?(C.brass||C.ink):C.muted;
 x.fillText(done?(rkCr(P)?(A?'تاجك: ':'Your crown: '):(A?'صخرتك: ':'Your rock: '))+fx(q.d,2)+' g/cm³':(A?'قِس الكتلة والحجم أولًا':'Measure m and V first'),B.x+B.w/2,B.y+B.h-(sm?5:9));x.textAlign='left'}
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function rkLabel(TH,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);return m}
function rkSet(m,text,col,bg,font){const k=text+col+bg;if(m.userData.k===k)return;m.userData.k=k;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);if(bg){x.fillStyle=bg;x.fillRect(0,0,256,96)}
 x.font=font||'700 54px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';if(!bg){x.lineWidth=10;x.strokeStyle='rgba(255,255,255,.9)';x.lineJoin='round';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function rkHash(i){const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)}

/* the crown: a band with five points and red gems, about 2.5 cm across so it fits the cylinder */
function rkCrown(TH,R){const g=new TH.Group(),mat=new TH.MeshStandardMaterial({color:R.col,metalness:R.met,roughness:R.rgh,emissive:R.em,side:TH.DoubleSide}),gem=new TH.MeshStandardMaterial({color:0xc0182a,roughness:.25,metalness:.1,emissive:0x300006});
 const band=new TH.Mesh(new TH.CylinderGeometry(1.2,1.12,1.0,32,1,true),mat);band.position.y=-.55;g.add(band);
 const inner=new TH.Mesh(new TH.CylinderGeometry(1.02,.96,1.0,32,1,true),mat);inner.position.y=-.55;g.add(inner);
 [-1.05,-.05].forEach(y=>{const r=new TH.Mesh(new TH.TorusGeometry(1.14,.1,8,32),mat);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)});
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2,c=Math.cos(a),s=Math.sin(a),sp=new TH.Mesh(new TH.ConeGeometry(.32,1.0,4),mat);sp.position.set(1.1*c,.42,1.1*s);sp.rotation.y=-a;g.add(sp);
  const b=new TH.Mesh(new TH.SphereGeometry(.12,10,8),mat);b.position.set(1.1*c,.95,1.1*s);g.add(b);
  const j=new TH.Mesh(new TH.SphereGeometry(.15,10,8),gem);j.position.set(1.2*c,-.55,1.2*s);g.add(j)}
 g.userData.mat=mat;return g}
const rkCr=P=>!!RKS[P.rock].crown;
const RKM={
 init(P){const s={t:0,stop:RK_END,done:false};if(RKH.on)s.hm=rkHmNew(P);return s},
 onParam(id,v,S,P){if(id==='eye'||id==='slow')return;if(S.hm){S.hm=rkHmNew(P);return}S.t=0;S.stop=RK_END;S.done=false},
 ownsPointer(S,P){return RKH.on&&RKH.src==='mouse'},
 act(n,S,P){if(RKH.on)rkHandsOff(true);S.hm=null;const D=RK_D,m={dig:[0,RK_DIG],weigh:[RK_DIG,6.4+D],read1:[6.4+D,8+D],drop:[8+D,RK_END],end:[RK_END,RK_END],weighdrop:[RK_DIG,RK_END],readdrop:[6.4+D,RK_END],all:[0,RK_END]}[n]||[0,RK_END];S.t=m[0];S.stop=m[1];S.done=S.t>=S.stop},
 step(dt,P,S,snd){if(S.hm){rkHandsStep(dt,P,S,snd);return}if(S.done)return;const was=S.t;S.t=Math.min(S.stop,S.t+dt*P.slow);
  if(snd){const D=RK_D;if(was<4.4+D&&S.t>=4.4+D)snd.blip(700,.04,.03);if(was<RK_HIT&&S.t>=RK_HIT)snd.blip(240,.12,.05);if(was<6.2+D&&S.t>=6.2+D)snd.blip(980,.05,.03);rkDigSnd(was,S.t,snd)}
  if(S.t>=S.stop)S.done=true},
 readout(S,P,L){const A=rkAr(L),q=rkRes(S,P),bad=P.eye?' ✗':'';
  return [[A?'الكتلة m':'Mass m',q.mK?fx(q.R.m,2)+' g':'–'],[A?'الماء قبل V₁':'Water before V₁',q.v1K?fx(q.V1,0)+' mL'+bad:'–'],[A?'الماء بعد V₂':'Water after V₂',q.v2K?fx(q.V2,0)+' mL'+bad:'–'],
   [A?(rkCr(P)?'حجم التاج V₂ − V₁':'حجم الصخرة V₂ − V₁'):(rkCr(P)?'Crown volume V₂ − V₁':'Rock volume V₂ − V₁'),q.v1K&&q.v2K?fx(q.V,0)+' cm³':'–'],[A?'الكثافة d = m ÷ V':'Density d = m ÷ V',q.mK&&q.v2K?fx(q.d,2)+' g/cm³':'–'],
   [A?'الأقرب':'Closest match',q.mK&&q.v2K?(A?q.best[1]:q.best[0]):'–'],[A?'نسبة الخطأ':'Percent error',q.mK&&q.v2K?fx(q.err,1)+' %':'–']]},
 badge(S,P,L){const q=rkRes(S,P),ph=rkPhase(S.t);
  if(S.hm){const H=S.hm,mouse=RKH.src==='mouse',m=fx(q.R.m,2)+' g';
   if(!H.has&&!H.held)return mouse?(H.dug?rkTr(L,'Press on the rock to grab it','اضغط على الصخرة لتمسكها'):rkTr(L,'Move the mouse over the sand box','حرّك الفأرة فوق صندوق الرمل')):rkTr(L,'Show your open hand to the camera','أظهر يدك مفتوحة أمام الكاميرا');
   if(!H.dug&&H.scoops<3)return (mouse?rkTr(L,'Dig: press in the sand and drag up','احفر: اضغط في الرمل واسحب للأعلى'):rkTr(L,'Dig: make a fist in the sand and lift it','احفر: اقبض يدك في الرمل وارفعها'))+' ('+(H.scoops+1)+' / 3)';
   if(!H.dug)return (mouse?rkTr(L,'Brush: move side to side over the rock','الفرشاة: حرّك يمينًا ويسارًا فوق الصخرة'):rkTr(L,'Brush: open hand, side to side over the rock','الفرشاة: يد مفتوحة، يمينًا ويسارًا فوق الصخرة'))+' '+Math.round(H.brush*100)+' %';
   if(H.where==='sand'&&!H.held)return mouse?rkTr(L,'There it is! Press on the rock to pick it up','ها هي! اضغط على الصخرة لترفعها'):rkTr(L,'There it is! Close your hand on the rock','ها هي! اقبض يدك على الصخرة');
   if(H.where==='cyl'&&!H.weighed)return rkTr(L,'Weigh it first! Press Restart','زِنها أولًا! اضغط إعادة');
   if(H.where==='cyl')return H.hitT==null||H.t<H.hitT+1.9?rkTr(L,'Splash! The water rises','رشّة! يرتفع الماء'):'d = '+m.replace(' g','')+' ÷ '+fx(q.V,0)+' = '+fx(q.d,2)+' g/cm³ → '+(rkAr(L)?q.best[1]:q.best[0]).replace(/ \(.*\)/,'');
   if(!H.weighed)return H.where==='pan'?rkTr(L,'Weighing… ','جارٍ الوزن… ')+fx(rkDisp(S,P),2)+' g':(mouse?rkTr(L,'Carry it to the balance and let go','انقلها إلى الميزان واتركها'):rkTr(L,'Carry it to the balance and open your hand','انقلها إلى الميزان وافتح يدك'));
   return H.held?(mouse?rkTr(L,'Let go above the cylinder','اتركها فوق المخبار'):rkTr(L,'Open your hand above the cylinder','افتح يدك فوق المخبار')):rkTr(L,'Mass = ','الكتلة = ')+m+rkTr(L,'. Now drop it into the cylinder','. الآن أسقطها في المخبار')}
  if(ph==='dig'){const g=rkDigS(S.t);return g.stage==='scan'?rkTr(L,'Metal detector: beep… beep… BEEP! Something is here','جهاز كشف المعادن: بيب… بيب… بيب! يوجد شيء هنا'):g.stage==='scoop'?rkTr(L,'Dig carefully: scoop ','احفر بحذر: الغرفة ')+Math.min(3,Math.floor(g.scoops)+1)+rkTr(L,' of 3',' من 3'):g.stage==='brush'?rkTr(L,'Brush away the sand…','أزل الرمل بالفرشاة…'):rkTr(L,'There it is! Something shiny!','ها هي! شيء لامع!')}
  if(ph==='weigh')return S.t<4.4+RK_D?rkTr(L,'Carry it to the balance','انقلها إلى الميزان'):rkTr(L,'Balance: ','الميزان: ')+fx(q.R.m,2)+' g';
  if(ph==='read1')return P.eye?rkTr(L,'Parallax error: move your eye to the water level','خطأ اختلاف المنظر: اجعل عينك بمستوى الماء'):rkTr(L,'Read the bottom of the meniscus at eye level','اقرأ أسفل السطح المقعر بمستوى العين');
  if(ph==='drop'||ph==='settle')return rkTr(L,'Splash! The water rises','رشّة! يرتفع الماء');
  return 'd = '+fx(q.R.m,2)+' ÷ '+fx(q.V,0)+' = '+fx(q.d,2)+' g/cm³ → '+(rkAr(L)?q.best[1]:q.best[0]).replace(/ \(.*\)/,'')},
 hud(x,V,C,S,P,L,hi){const B=rkBoxes(V);rkMag(x,B[0],C,S,P,L,hi==='mag');rkTable(x,B[1],C,S,P,L,hi==='table')},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(300,V.w*.32)-24:V.w,top=wide?40:44+Math.min(130,V.h*.34),bot=V.h-26,sc=Math.min((bot-top)/26,R/84),X=v=>R*.5+(v+8)*sc,Y=v=>bot-v*sc;
  x.fillStyle=alpha2(C.ink,.12);x.fillRect(0,bot,V.w,V.h-bot);
  x.fillStyle='#d8c39a';x.fillRect(X(RK_SX-12),Y(6),24*sc,6*sc);x.fillStyle=hi==='balance'?C.brass:C.ink;x.fillRect(X(-8),Y(3),16*sc,3*sc);x.fillRect(X(-6),Y(3.6),12*sc,.6*sc);
  const lv=rkV(S,P);x.fillStyle=alpha2(C.fill||'#0A6A88',.35);x.fillRect(X(RK_CX-1.5),Y(rkY(lv)),3*sc,(rkY(lv)-1)*sc);x.strokeStyle=hi==='cyl'?C.brass:C.ink;x.lineWidth=2;x.strokeRect(X(RK_CX-1.6),Y(20),3.2*sc,19*sc);
  const p=rkP(S,P),r=rkReq(RKS[P.rock].V);x.fillStyle='#'+RKS[P.rock].col.toString(16).padStart(6,'0');x.beginPath();x.arc(X(p[0]),Y(p[1]),r*sc,0,6.3);x.fill();
  x.fillStyle=C.ink;x.font='700 13px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText(fx(rkDisp(S,P),2)+' g',X(0),Y(5.2))},
 three:null};
const GK={};
RKM.three={fov:m=>m==='ride'?32:40,
 build(TH,sc,S,C){sc.add(new TH.HemisphereLight(0xffffff,0x887766,.85));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(30,80,60);sc.add(dl);
  GK.bench=new TH.Mesh(new TH.BoxGeometry(140,4,60),new TH.MeshStandardMaterial({color:0xb08455,roughness:.8}));GK.bench.position.y=-2;sc.add(GK.bench);
  const wood=new TH.MeshStandardMaterial({color:0x8a5a2b,roughness:.9}),sand=new TH.MeshStandardMaterial({color:0xd8c39a,roughness:1});
  [[0,-9.6,26,7,.8],[0,9.6,26,7,.8],[-12.6,0,.8,7,20],[12.6,0,.8,7,20]].forEach(([a,b,w,h,d])=>{const m=new TH.Mesh(new TH.BoxGeometry(w,h,d),wood);m.position.set(RK_SX+a,h/2,b);sc.add(m)});
  const bed=new TH.Mesh(new TH.BoxGeometry(24.4,6,18.4),sand);bed.position.set(RK_SX,3,0);sc.add(bed);
  GK.mound=new TH.Mesh(new TH.SphereGeometry(1,24,12),sand);GK.mound.scale.set(8,2.6,6);GK.mound.position.set(RK_SX,6,0);sc.add(GK.mound);
  GK.grains=new TH.InstancedMesh(new TH.SphereGeometry(.32,6,4),sand,60);sc.add(GK.grains);
  const tr=new TH.Group(),bl=new TH.Mesh(new TH.BoxGeometry(3.4,.25,4.6),new TH.MeshStandardMaterial({color:0xaab2b8,metalness:.7,roughness:.35}));bl.position.z=2.3;tr.add(bl);
  const hd=new TH.Mesh(new TH.CylinderGeometry(.5,.5,6,12),new TH.MeshStandardMaterial({color:0x2f6fd0}));hd.rotation.x=Math.PI/2;hd.position.z=-2.6;tr.add(hd);GK.trowel=tr;sc.add(tr);
  const bal=new TH.Mesh(new TH.BoxGeometry(16,3,14),new TH.MeshStandardMaterial({color:0x2b3238,roughness:.5}));bal.position.set(0,1.5,0);sc.add(bal);
  GK.pan=new TH.Mesh(new TH.CylinderGeometry(6,6,.5,32),new TH.MeshStandardMaterial({color:0xc8ced3,metalness:.8,roughness:.3}));GK.pan.position.set(0,3.25,0);sc.add(GK.pan);
  /* Sculta balance: rounded body, display panel, keys, feet and a steel dish pan. */
  {const bench=GK.bench,oldPan=GK.pan;ModelKit.mount(TH,'balance',()=>!!bench.parent,parts=>{bal.visible=oldPan.visible=false;sc.add(parts.body,parts.console,parts.lcd,parts.keys,parts.feet,parts.ring,parts.pan);if(GK.pan===oldPan)GK.pan=parts.pan})}
  GK.disp=rkLabel(TH,1.9);GK.disp.position.set(0,1.7,8.6);sc.add(GK.disp);
  const base=new TH.Mesh(new TH.CylinderGeometry(4.2,4.6,.8,6),new TH.MeshStandardMaterial({color:0x5aa8e8,roughness:.6}));base.position.set(RK_CX,.4,0);sc.add(base);
  GK.tube=new TH.Mesh(new TH.CylinderGeometry(1.62,1.62,19.4,40,1,true),new TH.MeshStandardMaterial({color:0xe6f6fc,transparent:true,opacity:.22,side:TH.DoubleSide,depthWrite:false,roughness:.1}));GK.tube.position.set(RK_CX,.8+9.7,0);sc.add(GK.tube);
  const lip=new TH.Mesh(new TH.TorusGeometry(1.66,.12,8,40),new TH.MeshStandardMaterial({color:0xe6f6fc,transparent:true,opacity:.5}));lip.rotation.x=Math.PI/2;lip.position.set(RK_CX,20.2,0);sc.add(lip);
  const tk=new TH.InstancedMesh(new TH.BoxGeometry(1,.05,.05),new TH.MeshBasicMaterial({color:0x13232b}),101),m4=new TH.Matrix4(),q=new TH.Quaternion(),one=new TH.Vector3(1,1,1);
  for(let v=0;v<=100;v++){const L=v%10===0?1.3:v%5===0?.85:.45,y=rkY(v);m4.compose(new TH.Vector3(RK_CX-1.25+L/2,y,1.64),q,new TH.Vector3(L,1,1));tk.setMatrixAt(v,m4)}sc.add(tk);
  for(let v=10;v<=100;v+=10){const s=rkLabel(TH,.62);rkSet(s,v+'','#13232b');s.position.set(RK_CX+.75,rkY(v),1.75);sc.add(s)}
  const ml=rkLabel(TH,.55);rkSet(ml,'mL','#13232b');ml.position.set(RK_CX+.75,rkY(100)+1.1,1.75);sc.add(ml);
  GK.water=new TH.Mesh(new TH.CylinderGeometry(1.5,1.5,1,40),new TH.MeshStandardMaterial({color:0x3f9fe0,transparent:true,opacity:.5,roughness:.15,depthWrite:false}));sc.add(GK.water);
  const pts=[];for(let i=0;i<=12;i++){const r=1.5*i/12;pts.push(new TH.Vector2(r,.32*Math.pow(i/12,3)))}
  GK.men=new TH.Mesh(new TH.LatheGeometry(pts,40),new TH.MeshStandardMaterial({color:0x8fd0f5,transparent:true,opacity:.75,side:TH.DoubleSide,depthWrite:false}));sc.add(GK.men);
  GK.drops=new TH.InstancedMesh(new TH.SphereGeometry(.17,8,6),new TH.MeshStandardMaterial({color:0x7cc4f2,transparent:true,opacity:.85}),28);sc.add(GK.drops);
  GK.rings=[0,1,2].map(()=>{const r=new TH.Mesh(new TH.TorusGeometry(1,.035,6,40),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));r.rotation.x=Math.PI/2;sc.add(r);return r});
  GK.rockId=-1;GK.rock=null;
  const det=new TH.Group(),ring=new TH.Mesh(new TH.TorusGeometry(2.6,.35,10,32),new TH.MeshStandardMaterial({color:0x2b3238,emissive:0x000000}));ring.rotation.x=Math.PI/2;det.add(ring);
  const stick=new TH.Mesh(new TH.CylinderGeometry(.25,.25,14,8),new TH.MeshStandardMaterial({color:0x8a949a}));stick.position.set(3.5,6.4,3);stick.rotation.z=-.5;det.add(stick);GK.det=det;GK.detRing=ring;sc.add(det);
  GK.clump=new TH.Mesh(new TH.SphereGeometry(1.5,12,8),sand);sc.add(GK.clump);GK.pile=new TH.Mesh(new TH.ConeGeometry(4,3,18),sand);GK.pile.position.set(RK_PILE[0],6,RK_PILE[2]);sc.add(GK.pile);
  const br=new TH.Group(),bh=new TH.Mesh(new TH.CylinderGeometry(.35,.35,7,8),new TH.MeshStandardMaterial({color:0xb5651d}));bh.position.y=4;br.add(bh);const bb=new TH.Mesh(new TH.BoxGeometry(2.8,1.2,.9),new TH.MeshStandardMaterial({color:0x2b2118}));br.add(bb);GK.brush=br;sc.add(br);
  GK.dust=new TH.Mesh(new TH.SphereGeometry(1,16,12),new TH.MeshStandardMaterial({color:0xcdb488,roughness:1,transparent:true}));sc.add(GK.dust);
  const sc2=document.createElement('canvas');sc2.width=sc2.height=128;const g2=sc2.getContext('2d'),gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.25,'rgba(255,230,140,.8)');gr.addColorStop(1,'rgba(255,220,120,0)');g2.fillStyle=gr;g2.fillRect(0,0,128,128);
  g2.strokeStyle='rgba(255,255,240,.95)';g2.lineWidth=5;g2.beginPath();g2.moveTo(64,4);g2.lineTo(64,124);g2.moveTo(4,64);g2.lineTo(124,64);g2.stroke();GK.spark=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(sc2),transparent:true,depthWrite:false,blending:TH.AdditiveBlending}));sc.add(GK.spark);
  const fl=new TH.Mesh(new TH.PlaneGeometry(400,300),new TH.MeshStandardMaterial({color:0xc9ccc8,roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-75;sc.add(fl);GK.fl=fl;
  [[-66,-26],[66,-26],[-66,26],[66,26]].forEach(([a,b])=>{const l=new TH.Mesh(new TH.BoxGeometry(4,71,4),new TH.MeshStandardMaterial({color:0x7a5a3a}));l.position.set(a,-39.5,b);sc.add(l)});
  const av=new TH.Group(),robe=new TH.MeshStandardMaterial({color:0xf3f3ee,roughness:.85}),skin=new TH.MeshStandardMaterial({color:0xc69c6d,roughness:.7});
  const body=new TH.Mesh(new TH.BoxGeometry(36,125,22),robe);body.position.y=-9.5;av.add(body);const head=new TH.Mesh(new TH.SphereGeometry(11,20,16),skin);head.position.y=69;av.add(head);
  const hair=new TH.Mesh(new TH.SphereGeometry(11.4,20,10,0,Math.PI*2,0,Math.PI*.5),new TH.MeshStandardMaterial({color:0x1f1a17}));hair.position.y=70;av.add(hair);
  const lu=new TH.Mesh(new TH.CylinderGeometry(4.5,4,44,12),robe);lu.position.set(-21,32,0);lu.rotation.z=-.06;av.add(lu);const lh=new TH.Mesh(new TH.SphereGeometry(4.4,12,10),skin);lh.position.set(-22.5,7,0);av.add(lh);
  GK.av=av;sc.add(av);GK.ua=new TH.Mesh(new TH.CylinderGeometry(4.6,4.2,1,12),robe);GK.fa=new TH.Mesh(new TH.CylinderGeometry(4.2,3.6,1,12),robe);GK.hand=new TH.Mesh(new TH.SphereGeometry(4.6,14,12),skin);[GK.ua,GK.fa,GK.hand].forEach(m=>sc.add(m));
  GK.glove=new TH.Mesh(new TH.SphereGeometry(2.6,18,14),new TH.MeshStandardMaterial({color:0xe9b98a,transparent:true,opacity:.9,roughness:.6}));sc.add(GK.glove);
  GK.shadow=new TH.Mesh(new TH.CircleGeometry(2.8,24),new TH.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}));GK.shadow.rotation.x=-Math.PI/2;sc.add(GK.shadow)},
 update(TH,S,P,C,hi,cm,simple){const sc=GK.bench.parent,t=S.t,R=RKS[P.rock];
  GK.bench.material.color.set(C.dark?'#6b5038':'#b08455');
  if(GK.rockId!==P.rock&&R.crown){if(GK.rock)sc.remove(GK.rock);GK.rock=rkCrown(TH,R);sc.add(GK.rock);GK.rockId=P.rock}
  if(GK.rockId!==P.rock){if(GK.rock)sc.remove(GK.rock);const g=new TH.IcosahedronGeometry(1,2),pa=g.attributes.position,cols=[];
   for(let i=0;i<pa.count;i++){const v=new TH.Vector3().fromBufferAttribute(pa,i),k=Math.round((v.x*7+v.y*13+v.z*29)*100),f=1+(rkHash(k)-.5)*.22;v.multiplyScalar(f);pa.setXYZ(i,v.x,v.y*.82,v.z);
    if(R.speck){const s=rkHash(k+7);const c=s<.25?[.18,.18,.2]:s>.8?[.92,.9,.86]:[.62,.6,.6];cols.push(...c)}}
   if(R.speck)g.setAttribute('color',new TH.Float32BufferAttribute(cols,3));g.computeVertexNormals();
   GK.rock=new TH.Mesh(g,new TH.MeshStandardMaterial({color:R.speck?0xffffff:R.col,metalness:R.met,roughness:R.rgh,vertexColors:!!R.speck,flatShading:true,emissive:R.em||0}));const r=rkReq(R.V);GK.rock.scale.set(r,r,r);sc.add(GK.rock);GK.rockId=P.rock}
  const H=S.hm,p=rkP(S,P);GK.rock.position.set(p[0],p[1],p[2]);const spin=H?(H.held||H.where==='air'?H.t*2:0):(t>RK_DIG&&t<RK_HIT+.8?(t-RK_DIG)*1.6:0);GK.rock.rotation.set(R.crown?0:spin*.5,spin*(R.crown?.4:1),0);
  (GK.rock.material||GK.rock.userData.mat).emissive.setHex(hi==='sand'&&(H?!H.dug:t<RK_DIG)?0x443300:(R.em||0));
  const D=H?rkDigH(H):rkDigS(Math.min(t,RK_DIG));GK.mound.scale.y=2.6-.55*D.scoops;GK.pile.scale.setScalar(Math.max(.01,D.scoops/3));GK.mound.material.color.set(hi==='sand'?'#e6cf9f':'#d8c39a');
  GK.grains.count=simple?24:60;
  const m4=new TH.Matrix4();for(let i=0;i<GK.grains.count;i++){const u=D.burst-(i%12)*.02;let x=RK_SX,y=-20,z=0;
   if(u>0&&u<.9){const vx=(rkHash(i)-.5)*22,vz=(rkHash(i+50)-.5)*18,vy=14+rkHash(i+99)*14,yy=6.4+vy*u-60*u*u;x=RK_SX+1+vx*Math.min(u,.7);z=vz*Math.min(u,.7);y=Math.max(6.2,yy)}
   else if(D.puff&&i<24){const ph=(i*.37+(H?H.t:t)*1.7)%1;x=RK_SX+(rkHash(i+7)-.5)*5;z=(rkHash(i+31)-.5)*4;y=D.rockY+.8+ph*3.5}
   m4.makeTranslation(x,y,z);GK.grains.setMatrixAt(i,m4)}GK.grains.instanceMatrix.needsUpdate=true;
  GK.trowel.visible=!H;if(D.trowel){GK.trowel.position.set(D.trowel[0],D.trowel[1],D.trowel[2]);GK.trowel.rotation.set(-.9+.7*(D.dip||0),-.6,0)}else{GK.trowel.position.set(RK_SX+10,6.8,7);GK.trowel.rotation.set(-.3,0,0)}
  GK.det.visible=D.det!=null;if(D.det!=null){GK.det.position.set(D.det,8.6,0);GK.detRing.material.emissive.setHex(D.glow?0x2bd46a:Math.abs(D.det-RK_SX)<1.6?0x1e6a3a:0)}
  GK.clump.visible=!!D.clump;if(D.clump)GK.clump.position.set(D.clump[0],D.clump[1],D.clump[2]);GK.brush.visible=D.brushX!=null;if(D.brushX!=null){GK.brush.position.set(D.brushX,D.rockY+1.4,0);GK.brush.rotation.z=.25*Math.sin(t*14)}
  const rr=rkReq(R.V),dp=GK.rock.position;GK.dust.visible=D.brush<1;GK.dust.position.copy(dp);GK.dust.scale.setScalar(rr*1.18);GK.dust.material.opacity=Math.max(0,1-D.brush)*.95;
  GK.spark.visible=D.spark>0;if(D.spark>0){GK.spark.position.set(dp.x,dp.y+.4,dp.z+.6);const k=3+7*D.spark;GK.spark.scale.set(k,k,1);GK.spark.material.opacity=Math.min(1,D.spark*1.5)}
  const disp=rkDisp(S,P);rkSet(GK.disp,fx(disp,2)+' g','#c8f7c5',hi==='balance'?'#3a4a20':'#10261a');GK.pan.material.emissive&&GK.pan.material.emissive.setHex(hi==='balance'?0x332200:0);
  const v=rkV(S,P),h=Math.max(.05,rkY(v)-1);GK.water.scale.y=h;GK.water.position.set(RK_CX,1+h/2,0);GK.men.position.set(RK_CX,1+h-.06,0);GK.tube.material.opacity=hi==='cyl'?.4:.22;
  GK.drops.count=simple?12:28;
  const u=rkHitU(S);for(let i=0;i<GK.drops.count;i++){let x=RK_CX,y=-20,z=0;if(u>0&&u<1.4){const a=rkHash(i+3)*6.283,sp=4+rkHash(i+9)*7,vy=28+rkHash(i+17)*30,yy=rkY(P.water)+vy*u-300*u*u;
    x=RK_CX+Math.cos(a)*Math.min(1.4,sp*u*.4);z=Math.sin(a)*Math.min(1.4,sp*u*.4);y=yy>rkY(v)?yy:-20}m4.makeTranslation(x,y,z);GK.drops.setMatrixAt(i,m4)}GK.drops.instanceMatrix.needsUpdate=true;
  GK.rings.forEach((r,i)=>{const w=u-i*.18;if(w>0&&w<1.1){r.visible=true;const s=.2+1.25*Math.min(1,w/0.9);r.scale.set(s,s,1);r.position.set(RK_CX,rkY(v)+.02,0);r.material.opacity=.8*(1-w/1.1)}else r.visible=false});
  GK.fl.material.color.set(C.dark?'#3a3d40':'#c9ccc8');const third=!!H&&RKH.view==='third',I=window.HandInput?HandInput.state:{};
  [GK.av,GK.ua,GK.fa,GK.hand].forEach(m=>m.visible=third);GK.glove.visible=!!H&&!third&&!!I.has;GK.shadow.visible=!!H&&(third||!!I.has);
  if(H){const hp=H.hand;GK.shadow.position.set(hp[0],rkGround(hp[0])+.06,hp[2]);const fz=I.has&&I.fist;GK.glove.position.set(hp[0],hp[1],hp[2]);GK.glove.scale.setScalar(fz?.72:1);
   if(third){GK.av.position.set(H.av,0,38);const V=TH.Vector3,Sh=new V(...RK_SH(H.av)),Tg=new V(hp[0],hp[1],hp[2]),L1=34,L2=34,dv=new V().subVectors(Tg,Sh),dd=Math.min(dv.length(),L1+L2-.01),dir=dv.normalize();
    const ca=(L1*L1+dd*dd-L2*L2)/(2*L1*dd),sa=Math.sqrt(Math.max(0,1-ca*ca)),pole=new V(.6,-1,.3);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    const E=Sh.clone().addScaledVector(dir,L1*ca).addScaledVector(pole,L1*sa),Hd=Sh.clone().addScaledVector(dir,dd);
    const seg=(m,a,b)=>{const d=new V().subVectors(b,a),Ln=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,Ln,1);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())};
    seg(GK.ua,Sh,E);seg(GK.fa,E,Hd);GK.hand.position.copy(Hd);GK.hand.scale.setScalar(fz?.8:1);GK.hand.material.color.set(fz?'#a97f55':'#c69c6d')}}},
 observer(S,P){if(S.hm)return RKH.view==='third'?(!S.hm.dug?{pos:[RK_SX+22,74,36],look:[RK_SX-1,5,0]}:{pos:[S.hm.av+44,150,132],look:[S.hm.av+26,2,-2]}):{pos:[-6,38,84],look:[-6,7,0]};const ph=rkPhase(S.t),cx=ph==='dig'?RK_SX:ph==='weigh'?0:RK_CX;return {pos:[cx+10,30,52],look:[cx,7,0]}},
 zoom(S,P){if(S.hm){const p=S.hm.rock;return {pos:[p[0]+8,p[1]+12,26],look:[p[0],p[1],0]}}const ph=rkPhase(S.t);if(ph==='dig')return {pos:[RK_SX+6,21,30],look:[RK_SX+2,6,0]};if(ph==='weigh')return {pos:[6,17,34],look:[0,3,3]};const y=rkY(rkV(S,P));return {pos:[RK_CX+7,y+6,17],look:[RK_CX,y-1,0]}},
 ride(S,P){const ph=rkPhase(S.t);if(!S.hm&&(ph==='dig'||ph==='weigh'))return {pos:[0,6,30],look:[0,2.5,6]};const y=rkY(rkV(S,P));return {pos:[RK_CX,y+P.eye*5.5,24],look:[RK_CX,y,0]}}};

const RK_SPEC={id:'rock',lang:'en',cam:'observer',title:{en:'The mystery rock',ar:'الصخرة الغامضة'},
 ui:{en:{ride:'Your eye'},ar:{ride:'عينك'}},
 alt:{en:'A box of desert sand, a balance and a graduated cylinder with water on a lab bench. A rock is dug up, weighed and dropped into the water.',ar:'صندوق رمل صحراوي وميزان ومخبار مدرّج فيه ماء على طاولة المختبر. تُستخرج صخرة وتوزن ثم تُسقط في الماء.'},
 params:[{id:'rock',hero:true,label:{en:'Mystery rock',ar:'الصخرة الغامضة'},min:0,max:4,step:1,value:0,fmt:(v,L)=>v==4?(L==='ar'?'تاج الملك':'King’s crown'):(L==='ar'?'الصخرة ':'Rock ')+'ABCD'[v]},
  {id:'water',label:{en:'Water at the start',ar:'الماء في البداية'},min:40,max:60,step:1,value:48,fmt:v=>(+v).toFixed(0)+' mL'},
  {id:'eye',label:{en:'Your eye',ar:'عينك'},min:-1,max:1,step:1,value:0,fmt:(v,L)=>v>0?(L==='ar'?'أعلى من الماء':'above the water'):v<0?(L==='ar'?'أسفل من الماء':'below the water'):(L==='ar'?'بمستوى الماء':'at water level')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:1,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}],
 elements:[{id:'sand',label:{en:'Desert sand',ar:'رمل الصحراء'},note:{en:'The mystery rock is buried here. Dig it out first.',ar:'الصخرة الغامضة مدفونة هنا. استخرجها أولًا.'}},
  {id:'balance',label:{en:'Balance',ar:'الميزان'},note:{en:'Measures mass to 0.01 g.',ar:'يقيس الكتلة لأقرب 0.01 g.'}},
  {id:'cyl',label:{en:'Graduated cylinder',ar:'المخبار المدرّج'},note:{en:'Measures volume. Each small line is 1 mL. Read the line nearest to the bottom of the meniscus.',ar:'يقيس الحجم. كل خط صغير 1 mL. اقرأ الخط الأقرب إلى أسفل السطح المقعر.'}},
  {id:'mag',label:{en:'Magnifier',ar:'العدسة المكبّرة'},note:{en:'Read the bottom of the curved water surface (the meniscus) with your eye at the same level.',ar:'اقرأ أسفل سطح الماء المقعر (الهلالي) وعينك في المستوى نفسه.'}},
  {id:'table',label:{en:'Density table',ar:'جدول الكثافة'},note:{en:'Compare your density with these values to identify the rock.',ar:'قارن كثافتك بهذه القيم لتتعرف على الصخرة.'}}],
 beats:[
  {label:{en:'Dig up a mystery rock',ar:'استخرج صخرة غامضة'},cam:'zoom',reset:true,set:{rock:0,water:48,eye:0,slow:1},act:'dig',play:true,focus:'sand',
   caption:{en:'Your teacher buried some rocks in a box of desert sand. The metal detector beeps faster and faster… something is here! Dig three careful scoops, brush away the sand, and… it is shiny and gold-coloured. Is it real gold? Its density will tell us.',ar:'دفن معلمك بعض الصخور في صندوق من رمل الصحراء. يزداد صفير جهاز كشف المعادن… يوجد شيء هنا! احفر ثلاث غرفات بحذر، ثم أزل الرمل بالفرشاة… إنها لامعة وذهبية اللون. هل هي ذهب حقيقي؟ كثافتها ستخبرنا.'}},
  {label:{en:'Weigh it',ar:'زِنها'},cam:'zoom',set:{rock:0,water:48,eye:0,slow:1},act:'weigh',play:true,focus:'balance',
   caption:{en:'Put the rock on the balance. Mass m = 30.12 g.',ar:'ضع الصخرة على الميزان. الكتلة m = 30.12 g.'}},
  {label:{en:'Read the water at eye level',ar:'اقرأ الماء بمستوى العين'},cam:'ride',set:{rock:0,water:48,eye:0,slow:1},act:'read1',play:true,focus:'mag',
   caption:{en:'Bend down until your eye is level with the water. Read the line at the bottom of the curved surface (the meniscus): V₁ = 48 mL.',ar:'انحنِ حتى تصبح عينك بمستوى الماء. اقرأ الخط عند أسفل السطح المقعر (الهلالي): V₁ = 48 mL.'}},
  {label:{en:'Eye too high?',ar:'العين أعلى من اللازم؟'},cam:'ride',set:{rock:0,water:48,eye:1,slow:1},act:'read1',play:true,focus:'mag',
   caption:{en:'Look from above and the reading seems too high: 49 mL instead of 48 mL. This is parallax error. From below it seems too low. Always read at eye level.',ar:'إذا نظرت من الأعلى تبدو القراءة أكبر: 49 mL بدلًا من 48 mL. هذا خطأ اختلاف المنظر. ومن الأسفل تبدو أصغر. اقرأ دائمًا بمستوى العين.'}},
  {label:{en:'Drop it in',ar:'أسقطها في الماء'},cam:'zoom',set:{rock:0,water:48,eye:0,slow:.5},act:'drop',play:true,focus:'cyl',
   caption:{en:'Splash! The rock sinks and pushes water out of its way, so the water rises by the rock\u2019s own volume. (In a real lab, tilt the cylinder and let the rock slide in gently so the glass does not break.)',ar:'رشّة! تغوص الصخرة وتزيح الماء من طريقها، فيرتفع الماء بمقدار حجم الصخرة نفسها. (في المختبر الحقيقي أمِل المخبار ودع الصخرة تنزلق ببطء حتى لا ينكسر الزجاج.)'}},
  {label:{en:'Read it again',ar:'اقرأ مرة أخرى'},cam:'ride',set:{rock:0,water:48,eye:0,slow:1},act:'end',play:true,focus:'mag',
   caption:{en:'Eye level again: V₂ = 54 mL. Rock volume V = V₂ − V₁ = 54 − 48 = 6 mL = 6 cm³ (1 mL = 1 cm³).',ar:'بمستوى العين مرة أخرى: V₂ = 54 mL. حجم الصخرة V = V₂ − V₁ = 54 − 48 = 6 mL = 6 cm³ (1 mL = 1 cm³).'}},
  {label:{en:'Is it gold?',ar:'هل هي ذهب؟'},cam:'observer',set:{rock:0,water:48,eye:0,slow:1},act:'end',play:true,focus:'table',
   caption:{en:'d = m ÷ V = 30.12 ÷ 6 = 5.02 g/cm³. Gold is 19.3 g/cm³. The closest is pyrite, 5.0 g/cm³: "fool\u2019s gold"! Percent error = |5.02 − 5.0| ÷ 5.0 × 100 = 0.4 %.',ar:'d = m ÷ V = 30.12 ÷ 6 = 5.02 g/cm³. كثافة الذهب 19.3 g/cm³. الأقرب هو البيريت 5.0 g/cm³: "ذهب المغفلين"! نسبة الخطأ = |5.02 − 5.0| ÷ 5.0 × 100 = 0.4 %.'}},
  {label:{en:'A real gold nugget',ar:'قطعة ذهب حقيقية'},cam:'observer',reset:true,set:{rock:2,water:48,eye:0,slow:1},act:'weighdrop',play:true,focus:'table',
   caption:{en:'Rock C is small but heavy: 38.62 g. It raises the water only 2 mL. d = 38.62 ÷ 2 = 19.31 g/cm³. This one really is gold!',ar:'الصخرة C صغيرة لكنها ثقيلة: 38.62 g، وترفع الماء 2 mL فقط. d = 38.62 ÷ 2 = 19.31 g/cm³. هذه ذهب حقيقي!'}},
  {label:{en:'The king’s crown',ar:'تاج الملك'},cam:'zoom',reset:true,set:{rock:4,water:48,eye:0,slow:1},act:'weigh',play:true,focus:'balance',
   caption:{en:'Long ago, King Hiero gave a goldsmith pure gold to make a crown. The new crown shone, but the king wondered: did the goldsmith keep some gold and mix in cheaper silver? He asked Archimedes to find out without damaging the crown. Here is a small model of it. First, its mass: m = 84.21 g.',ar:'قديمًا أعطى الملك هييرون صائغًا ذهبًا خالصًا ليصنع له تاجًا. لمع التاج الجديد، لكن الملك تساءل: هل احتفظ الصائغ ببعض الذهب وخلط بدلًا منه فضة أرخص؟ فطلب من أرخميدس أن يكشف الحقيقة دون أن يُتلف التاج. هذا نموذج صغير له. أولًا كتلته: m = 84.21 g.'}},
  {label:{en:'Sink the crown',ar:'أغمر التاج'},cam:'zoom',set:{rock:4,water:48,eye:0,slow:.5},act:'readdrop',play:true,focus:'cyl',
   caption:{en:'Archimedes noticed that the water rose when he got into his bath (the "Eureka!" story): an object pushes away its own volume of water. Before: V₁ = 48 mL. After: V₂ = 56 mL. Crown volume V = 56 − 48 = 8 cm³.',ar:'لاحظ أرخميدس أن الماء ارتفع عندما نزل في حوض الاستحمام (قصة "وجدتها!"): الجسم يزيح حجمًا من الماء يساوي حجمه. قبل: V₁ = 48 mL. بعد: V₂ = 56 mL. حجم التاج V = 56 − 48 = 8 cm³.'}},
  {label:{en:'Gold or not?',ar:'ذهب أم لا؟'},cam:'observer',set:{rock:4,water:48,eye:0,slow:1},act:'end',play:true,focus:'table',
   caption:{en:'d = m ÷ V = 84.21 ÷ 8 = 10.53 g/cm³. Pure gold is 19.3 g/cm³, so this is not gold! It matches silver, 10.5 g/cm³, painted gold. A pure gold crown of 84.21 g would have raised the water only about 4 mL (84.21 ÷ 19.3 ≈ 4.4). The goldsmith cheated!',ar:'d = m ÷ V = 84.21 ÷ 8 = 10.53 g/cm³. كثافة الذهب الخالص 19.3 g/cm³، إذن هذا ليس ذهبًا! إنه يطابق الفضة 10.5 g/cm³ مطليّة بلون ذهبي. لو كان التاج ذهبًا خالصًا كتلته 84.21 g لرفع الماء نحو 4 mL فقط (84.21 ÷ 19.3 ≈ 4.4). لقد غشّ الصائغ!'}}],
 module:RKM};

/* ---------- hands-on bar: camera, mouse, view, back to the story ---------- */
function rkHandsOn(src){const K=window.__rk;if(!K)return;RKH.on=true;RKH.src=src;K.state.hm=rkHmNew(K.P);K.play(true);K.setCam('observer');rkBarSync()}
function rkHandsOff(keepBeat){RKH.on=false;RKH.src=null;if(window.HandInput&&HandInput.running)HandInput.stop();const K=window.__rk;if(K&&K.state.hm)K.state.hm=null;rkStat('');rkBarSync();if(!keepBeat&&K)K.goBeat(0)}
function rkStat(t,cls){const e=document.querySelector('.rk-hstat');if(e){e.textContent=t;e.className='rk-hstat'+(cls?' '+cls:'')}}
function rkBarSync(){const b=document.querySelector('.rk-hands');if(!b)return;b.querySelectorAll('[data-h]').forEach(x=>{const h=x.dataset.h;x.setAttribute('aria-pressed',String(h==='cam'?RKH.on&&RKH.src==='cam':h==='mouse'?RKH.on&&RKH.src==='mouse':h==='view'?RKH.view==='third':false));if(h==='view'||h==='story')x.hidden=!RKH.on});
 const v=b.querySelector('[data-h="view"]');if(v)v.textContent=RKH.view==='third'?'Third person · منظور ثالث':'Bench view · منظر الطاولة';const pv=document.querySelector('.rk-cam');if(pv)pv.hidden=!(RKH.on&&RKH.src==='cam')}
async function rkStartCam(){rkStat('Asking for the camera… · جارٍ طلب الكاميرا…');try{rkHandsOn('cam');rkStat('Loading the hand tracker (the first time takes a few seconds)… · جارٍ تحميل متتبع اليد…');await HandInput.start();
  rkStat('Camera on. Close your hand to grab, open it to let go. The picture stays on this device. · الكاميرا تعمل: اقبض يدك لتمسك وافتحها لتترك. الصورة لا تغادر جهازك.','ok');rkPreview()}
 catch(e){const denied=e&&(e.name==='NotAllowedError'||e.name==='SecurityError');RKH.src='mouse';rkBarSync();rkStat((denied?'Camera blocked. ':'Could not start the camera. ')+'Use the mouse instead: press on the rock, drag it, let go. · استخدم الفأرة بدلًا من ذلك.','bad')}}
function rkPreview(){const c=document.querySelector('.rk-cam');if(!c)return;const g=c.getContext('2d');(function f(){if(!(window.HandInput&&HandInput.running)){g.clearRect(0,0,c.width,c.height);return}requestAnimationFrame(f);const v=HandInput.video,I=HandInput.state;if(!v||!v.videoWidth)return;
  const height=Math.round(192*v.videoHeight/v.videoWidth);if(c.width!==192)c.width=192;if(c.height!==height)c.height=height;g.save();g.translate(c.width,0);g.scale(-1,1);g.drawImage(v,0,0,c.width,c.height);g.restore();
  if(I.lms){g.fillStyle=I.fist?'#FFB000':'#3fe08a';I.lms.forEach(q=>{g.beginPath();g.arc((1-q.x)*c.width,q.y*c.height,2.2,0,6.3);g.fill()})}})()}
function rkUI(){const K=window.__rk,host=$('#p-rock');if(!K||!host||host.querySelector('.rk-hands'))return;
 const bar=document.createElement('div');bar.className='rk-hands';bar.setAttribute('role','group');bar.setAttribute('aria-label','Hands-on');
 bar.innerHTML='<button type="button" class="btn" data-h="cam">Use my hand · بيدي</button><button type="button" class="btn" data-h="mouse">Use the mouse · بالفأرة</button><button type="button" class="btn" data-h="view" hidden>Third person</button><button type="button" class="btn" data-h="story" hidden>↺ Story · القصة</button><span class="rk-hstat" aria-live="polite"></span>';
 const tp=host.querySelector('.sk-wrap .transport');(tp||host).insertAdjacentElement(tp?'afterend':'afterbegin',bar);
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const h=b.dataset.h;
  if(h==='cam'){if(RKH.on&&RKH.src==='cam')return;ask.hidden=false;ask.querySelector('[data-a=go]').focus()}else if(h==='mouse'){if(window.HandInput&&HandInput.running)HandInput.stop();rkHandsOn('mouse');rkStat('Mouse: press on the rock, drag it, and let go. · الفأرة: اضغط على الصخرة واسحبها ثم اتركها.','ok')}
  else if(h==='view'){RKH.view=RKH.view==='third'?'bench':'third';rkBarSync()}else if(h==='story')rkHandsOff(false)});
 const scn=K.el,pv=document.createElement('canvas');pv.className='rk-cam';pv.hidden=true;pv.setAttribute('aria-label','Your camera, mirrored');scn.appendChild(pv);
 const coach=document.createElement('div');coach.className='rk-coach';coach.hidden=true;coach.setAttribute('aria-live','polite');scn.appendChild(coach);
 const ask=document.createElement('div');ask.className='rk-ask';ask.hidden=true;ask.innerHTML='<div role="dialog" aria-label="Use your hand"><h3>Use your hand · استخدم يدك</h3><p>The camera follows your hand, so you can dig, pick up and drop the rock with your real hand. The picture stays on this device. <span lang="ar" dir="rtl">تتابع الكاميرا يدك لتحفر وتلتقط الصخرة وتُسقطها بيدك. الصورة لا تغادر جهازك.</span></p><ol><li>Sit about one arm away from the camera.</li><li>Hold up one hand. Green dots will appear on it.</li><li>✊ Fist = hold. 🖐 Open hand = let go.</li></ol><div class="row"><button type="button" class="btn primary" data-a="go">Start the camera · شغّل الكاميرا</button><button type="button" class="btn" data-a="no">Cancel · إلغاء</button></div></div>';scn.appendChild(ask);
 ['pointerdown','pointerup','pointermove'].forEach(k=>ask.addEventListener(k,e=>e.stopPropagation()));
 ask.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;ask.hidden=true;if(a.dataset.a==='go')rkStartCam()});
 /* copy the current step into the big card */
 (function tick(){requestAnimationFrame(tick);const on=RKH.on;if(coach.hidden===on)coach.hidden=!on;if(!on)return;const b=host.querySelector('.sk-badge'),t=b?b.textContent:'';if(coach.dataset.t!==t){coach.dataset.t=t;
   const hint=RKH.src==='cam'?(/fist|grab|pick/i.test(t)?'✊ close your hand · اقبض يدك':/brush|side/i.test(t)?'🖐 open hand, wave left and right · افتح يدك وحرّكها يمينًا ويسارًا':/let go|open/i.test(t)?'🖐 open your hand to let go · افتح يدك لتترك':''):'';
   coach.innerHTML='';coach.append(document.createTextNode(t));if(hint){const sm=document.createElement('small');sm.textContent=hint;coach.append(sm)}}})();
 let down=false;const toWorld=e=>{const r=scn.getBoundingClientRect(),cam=K.camera,T3=window.THREE;if(cam&&T3){const ndc=new T3.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),rc=new T3.Raycaster();rc.setFromCamera(ndc,cam);const o=rc.ray.origin,d=rc.ray.direction;
   if(Math.abs(d.z)>1e-6){const k=-o.z/d.z,x=o.x+d.x*k,y=o.y+d.y*k;return [(x+46)/80,(30-y)/29]}}return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 scn.addEventListener('pointerdown',e=>{if(!(RKH.on&&RKH.src==='mouse'))return;down=true;try{scn.setPointerCapture(e.pointerId)}catch(x){}const w=toWorld(e);HandInput.pointer(w[0],w[1],false);HandInput.pointer(w[0],w[1],true);e.preventDefault()});
 scn.addEventListener('pointermove',e=>{if(!(RKH.on&&RKH.src==='mouse'))return;const w=toWorld(e);HandInput.pointer(w[0],w[1],down)});
 ['pointerup','pointercancel'].forEach(k=>scn.addEventListener(k,e=>{if(!(RKH.on&&RKH.src==='mouse'))return;down=false;const w=toWorld(e);HandInput.pointer(w[0],w[1],false)}));
 rkBarSync()}

function drawAll(){if(!C.ink)readColors();if(tab==='rock'){if(!window.__rk)window.__rk=SimKit.mount($('#p-rock'),RK_SPEC);window.__rk.setActive(true);rkUI()}else if(window.__rk){window.__rk.setActive(false);if(RKH.on)rkHandsOff(true)}if(tab==='meas')drawDC();if(tab==='graph')drawGC()}
addEventListener('resize',drawAll);
if(window.LabParts){window.__lp=LabParts.attach({key:'density',wrap:$('#dc').parentElement,stage:$('#dc'),bar:$('#dBar'),max:2,parts:()=>{const G=DG;if(!G)return [];return [
 {id:'bal',name:'Balance',what:'Measures mass to 0.01 g.',hint:'The box with the display.',q:'What measures the mass?',x:G.bx+G.bw/2,y:G.by+30,boxes:[[G.bx,G.by-10,G.bx+G.bw,G.by+72]]},
 {id:'cyl',name:'Graduated cylinder',what:'Measures volume. Read the bottom of the meniscus at eye level, to 0.1 mL.',hint:'The tall tube with water.',q:'What measures the volume?',x:G.cx,y:(G.ct+G.cb)/2,boxes:[[G.cx-G.cw/2-4,G.ct,G.cx+G.cw/2+30,G.cb]]}]}})}
readColors();R=rng(7);dmSample();dUI();grUI();setExK('dens');nextQ();themeLabel();

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={rock:{rock:(s,P)=>[RK_SX,8.5,0],water:()=>GK.tube}};
