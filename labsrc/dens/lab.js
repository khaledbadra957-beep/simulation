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
function drawAll(){if(!C.ink)readColors();if(tab==='meas')drawDC();if(tab==='graph')drawGC()}
addEventListener('resize',drawAll);
if(window.LabParts){window.__lp=LabParts.attach({key:'density',wrap:$('#dc').parentElement,stage:$('#dc'),bar:$('#dBar'),max:2,parts:()=>{const G=DG;if(!G)return [];return [
 {id:'bal',name:'Balance',what:'Measures mass to 0.01 g.',hint:'The box with the display.',q:'What measures the mass?',x:G.bx+G.bw/2,y:G.by+30,boxes:[[G.bx,G.by-10,G.bx+G.bw,G.by+72]]},
 {id:'cyl',name:'Graduated cylinder',what:'Measures volume. Read the bottom of the meniscus at eye level, to 0.1 mL.',hint:'The tall tube with water.',q:'What measures the volume?',x:G.cx,y:(G.ct+G.cb)/2,boxes:[[G.cx-G.cw/2-4,G.ct,G.cx+G.cw/2+30,G.cb]]}]}})}
readColors();R=rng(7);dmSample();dUI();grUI();setExK('dens');nextQ();themeLabel();
