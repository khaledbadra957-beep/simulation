/* =========================================================
   NUCLIDES
   ========================================================= */
const SYM=['n','H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn','Sb','Te','I','Xe','Cs','Ba','La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu','Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg','Tl','Pb','Bi','Po','At','Rn','Fr','Ra','Ac','Th','Pa','U','Np','Pu'];
const NAME={1:'hydrogen',2:'helium',5:'boron',6:'carbon',7:'nitrogen',8:'oxygen',9:'fluorine',18:'argon',19:'potassium',20:'calcium',26:'iron',27:'cobalt',28:'nickel',36:'krypton',38:'strontium',39:'yttrium',53:'iodine',54:'xenon',55:'caesium',56:'barium',81:'thallium',82:'lead',83:'bismuth',84:'polonium',86:'radon',88:'radium',90:'thorium',91:'protactinium',92:'uranium',94:'plutonium',4:'beryllium',3:'lithium',10:'neon',11:'sodium',15:'phosphorus',16:'sulfur',17:'chlorine'};
const NUC=[[6,14,'bm'],[6,11,'bp'],[7,13,'bp'],[9,18,'bp'],[4,7,'ec'],[18,37,'ec'],[19,40,'bm'],[27,60,'bm'],[38,90,'bm'],[53,131,'bm'],[55,137,'bm'],[88,226,'a'],[86,222,'a'],[84,218,'a'],[90,234,'bm'],[92,238,'a'],[94,238,'a'],[1,3,'bm'],[15,32,'bm']];
const SER=['a','bm','bm','a','a','a','a','a','bm','bm','a','bm','bm','a'];
const DEC={a:{n:'alpha decay',dZ:-2,dA:-4,p:'⁴₂He'},bm:{n:'beta decay',dZ:1,dA:0,p:'⁰₋₁e'},bp:{n:'positron emission',dZ:-1,dA:0,p:'⁰₊₁e'},ec:{n:'electron capture',dZ:-1,dA:0,p:'⁰₋₁e'}};
const SUPD=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''),SUBD=n=>String(n).replace('-','₋').split('').map(d=>d==='₋'?d:'₀₁₂₃₄₅₆₇₈₉'[+d]).join('');
const iso=(Z,A)=>`${SUPD(A)}${SUBD(Z)}${SYM[Z]||'?'}`;const nameOf=(Z,A)=>`${NAME[Z]||SYM[Z]}-${A}`;
/* band centre: stable N for a given Z (approximation to the real band) */
const bandN=Z=>Z<=20?Z*1.0+(Z>8?0.3:0):Z*(1+0.0087*(Z-20));const bandW=Z=>1+0.045*Z;
function stableMode(Z,A){const N=A-Z,c=bandN(Z);if(Z>83)return 'a';if(N>c+bandW(Z)*.6)return 'bm';if(N<c-bandW(Z)*.6)return Z<=30?'bp':'ec';return null}
const BD={i:0,Z:6,A:14,hist:[],zoom:false,ser:false,anim:null,msg:''};
$('#bNuc').innerHTML=NUC.map(([Z,A],i)=>`<option value="${i}">${nameOf(Z,A)}</option>`).join('');
$('#bNuc').onchange=e=>{BD.i=+e.target.value;[BD.Z,BD.A]=NUC[BD.i];BD.hist=[];BD.eq='';BD.msg='';BD.ser=false;BD.zoom=BD.Z<=30;$('#bZoom').checked=BD.zoom;bdUI()};$('#bZoom').onchange=e=>{BD.zoom=e.target.checked;drawBC()};
function bdDecay(k){const d=DEC[k],nZ=BD.Z+d.dZ,nA=BD.A+d.dA,real=(NUC.find(([Z,A])=>Z===BD.Z&&A===BD.A)||[])[2]||stableMode(BD.Z,BD.A);
 if(nZ<1||nA<nZ){BD.msg='That decay is not possible for this nucleus.';bdUI();return}
 BD.eq=k==='ec'?`${iso(BD.Z,BD.A)} + ⁰₋₁e → ${iso(nZ,nA)}`:`${iso(BD.Z,BD.A)} → ${iso(nZ,nA)} + ${d.p}`;
 const ok=real===k||(real==='ec'&&k==='bp')||(real==='bp'&&k==='ec');BD.msg=(real?(ok?`<b>Yes:</b> ${nameOf(BD.Z,BD.A)} undergoes ${DEC[real].n}.`:`<b>Not quite:</b> ${nameOf(BD.Z,BD.A)} really undergoes ${DEC[real].n}. ${real==='bm'?'It has too many neutrons (above the band).':real==='a'?'It is too heavy (Z > 83).':'It has too few neutrons (below the band).'}`):`${nameOf(BD.Z,BD.A)} is inside the band: it is stable and does not decay.`)+` Mass number: ${BD.A} = ${nA}${d.dA?' + 4':''}. Charge: ${BD.Z} = ${nZ}${d.dZ===-2?' + 2':d.dZ===1?' + (−1)':k==='bp'?' + 1':' (the captured electron cancels a proton)'}.`;
 BD.hist.push([BD.Z,BD.A,nZ,nA,k]);BD.Z=nZ;BD.A=nA;bdUI()}
$$('[data-dec]').forEach(b=>b.onclick=()=>{BD.ser=false;bdDecay(b.dataset.dec)});
function bdSeries(instant){BD.Z=92;BD.A=238;BD.hist=[];BD.zoom=false;$('#bZoom').checked=false;BD.i=15;$('#bNuc').value=15;BD.ser=true;BD.sk=0;if(instant){SER.forEach(k=>bdDecay(k));BD.ser=false;BD.eq='';BD.msg=`<b>Uranium-238 series:</b> 8 alpha and 6 beta decays turn U-238 into stable lead-206.`;bdUI()}else{BD.anim=performance.now();bdUI()}}
$('#bSer').onclick=()=>bdSeries(false);
function bdUI(){const N=BD.A-BD.Z,c=bandN(BD.Z),m=stableMode(BD.Z,BD.A);$('#bZ').textContent=BD.Z;$('#bN').textContent=N;$('#bR').textContent=fx(N/BD.Z,2)+' : 1';$('#bPos').textContent=BD.Z>83?'too heavy (Z > 83)':m==='bm'?'above the band':m?'below the band':'in the band (stable)';
 $('#bEq').textContent=BD.eq||`${iso(BD.Z,BD.A)} (${nameOf(BD.Z,BD.A)})`;$('#bMsg').innerHTML=BD.msg||`Choose a decay. ${m==='bm'?'Too many neutrons: which decay turns a neutron into a proton?':m==='a'?'Too heavy: which decay removes 2 protons and 2 neutrons?':m?'Too few neutrons: which decay turns a proton into a neutron?':'This nucleus is stable.'}`;drawBC()}
let BG=null;
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const zm=BD.zoom,Zx=zm?32:96,Nx=zm?40:150,L=50,R=16,T=28,B=36,pw=w-L-R,ph=h-T-B,sx=z=>L+z/Zx*pw,sy=n=>T+ph-n/Nx*ph;BG={sx,sy};
 const st=zm?5:10;for(let z=0;z<=Zx;z+=st){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(sx(z),T);X.lineTo(sx(z),T+ph);X.stroke();txt(X,String(z),sx(z),T+ph+15,C.muted,11,'center')}
 for(let n=0;n<=Nx;n+=st*(zm?1:2)){X.strokeStyle=C.grid;X.beginPath();X.moveTo(L,sy(n));X.lineTo(L+pw,sy(n));X.stroke();txt(X,String(n),L-6,sy(n)+4,C.muted,11,'right')}
 X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();txt(X,'neutrons N',6,T-14,C.ink,11.5,'left','alphabetic',600);txt(X,'protons Z',L+pw,w<460?T+ph-7:T+ph+30,C.ink,11.5,'right','alphabetic',600);
 X.save();X.beginPath();X.rect(L,T,pw,ph);X.clip();X.fillStyle=alpha(C.ok,.25);X.beginPath();for(let z=1;z<=83;z+=.5)X.lineTo(sx(z),sy(bandN(z)+bandW(z)));for(let z=83;z>=1;z-=.5)X.lineTo(sx(z),sy(Math.max(0,bandN(z)-bandW(z))));X.closePath();X.fill();
 X.setLineDash([5,4]);X.strokeStyle=C.muted;X.beginPath();X.moveTo(sx(0),sy(0));X.lineTo(sx(Math.min(Zx,Nx)),sy(Math.min(Zx,Nx)));X.stroke();X.setLineDash([]);
 X.strokeStyle=C.accent;X.lineWidth=2.5;BD.hist.forEach(([z1,a1,z2,a2,k])=>{X.strokeStyle=k==='a'?C.rose:k==='bm'?C.solid:C.brass;X.beginPath();X.moveTo(sx(z1),sy(a1-z1));X.lineTo(sx(z2),sy(a2-z2));X.stroke();X.fillStyle=X.strokeStyle;X.beginPath();X.arc(sx(z2),sy(a2-z2),3.5,0,7);X.fill()});X.restore();
 const bz=X.canvas.__k>1&&Math.abs(BD.Z-(zm?20:60))<(zm?6:16)?(zm?12:35):zm?20:60;txt(X,'band of stability',sx(bz),sy(bandN(bz)+bandW(bz))-6-(bz<20?10:0),C.ok,12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'N = Z',sx(Math.min(Zx,Nx)*.85),sy(Math.min(Zx,Nx)*.85)+16,C.muted,11,'left');
 const x=sx(BD.Z),y=sy(BD.A-BD.Z);if(x<=L+pw&&y>=T){X.fillStyle=C.accent;X.strokeStyle=C.stage;X.lineWidth=2;X.beginPath();X.arc(x,y,7,0,7);X.fill();X.stroke();txt(X,`${SYM[BD.Z]}-${BD.A}`,x+10,y-8,C.ink,13,'left','alphabetic',800)}
 txt(X,w<460?'α ↙ 2 left, 2 down · β⁻ ↘ 1 right, 1 down · β⁺/EC ↖ 1 left, 1 up':'α: ↙ 2 left, 2 down   β⁻: ↘ 1 right, 1 down   β⁺/EC: ↖ 1 left, 1 up',w/2,h-4,C.muted,w<460?10:11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   HALF-LIFE
   ========================================================= */
const ISOS=[['strontium-90',29,'y'],['krypton-85',11,'y'],['carbon-14',5730,'y'],['iodine-131',8.0,'d'],['cobalt-60',5.27,'y'],['radium-226',1600,'y']];
const HL={s:0,t:0,run:false,m0:10,alive:[],hist:[],iso(){return {n:ISOS[this.s][0],h:ISOS[this.s][1],u:ISOS[this.s][2]}}};
$('#hIso').innerHTML=ISOS.map((x,i)=>`<option value="${i}">${x[0]} (t½ = ${x[1]} ${x[2]==='y'?'years':'days'})</option>`).join('');
$('#hIso').onchange=e=>{HL.s=+e.target.value;hlReset()};$('#hM').addEventListener('input',e=>{HL.m0=+e.target.value;hlUI()});$('#hGo').onclick=()=>{HL.run=!HL.run;hlUI()};$('#hReset').onclick=hlReset;
function hlReset(){HL.t=0;HL.run=false;HL.alive=Array(400).fill(true);HL.hist=[[0,400]];hlUI()}
function hlSim(jump){if(jump){const n=HL.t/HL.iso().h,p=Math.pow(.5,n);HL.alive=HL.alive.map(()=>Math.random()<p);HL.hist=[];for(let k=0;k<=20;k++){const t=HL.t*k/20;HL.hist.push([t,400*Math.pow(.5,t/HL.iso().h)])}HL.hist[HL.hist.length-1][1]=HL.alive.filter(Boolean).length}}
function hlUI(){const I=HL.iso(),n=HL.t/I.h,f=Math.pow(.5,n),cnt=HL.alive.filter(Boolean).length;$('#hMo').textContent=fx(HL.m0,1)+' g';$('#hT').textContent=`${sf(HL.t,3)} ${I.u==='y'?'years':'days'}`;$('#hN').textContent=fx(n,2);$('#hF').textContent=fx(f,3);$('#hML').textContent=sf(HL.m0*f,3)+' g';$('#hC').textContent=cnt;$('#hGo').textContent=HL.run?'Pause':HL.t>0?'Carry on':'Start';drawHC()}
function drawHC(){const c=$('#hc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const I=HL.iso(),low=h<300,wide=w>620||low,gs=low?Math.min(h-60,w*.38):wide?Math.min(h-60,w*.4):Math.min(w-40,h*.45),cell=gs/20,gx=low?12:wide?24:(w-gs)/2,gy=low?40:30;   // low: a phone. The curve stands beside the atoms, below them there is no room
 HL.alive.forEach((a,i)=>{const x=gx+(i%20)*cell+cell/2,y=gy+Math.floor(i/20)*cell+cell/2;X.fillStyle=a?C.rose:alpha(C.muted,.35);X.beginPath();X.arc(x,y,cell*.36,0,7);X.fill()});
 /* the legend: each dot has the colour of its nuclei */
 X.font='600 11.5px "IBM Plex Sans",sans-serif';const ln=[[`${I.n} (parent)`,C.rose],['decayed (daughter)',alpha(C.muted,.55)]].map(q=>[...q,X.measureText(q[0]).width+14]),ly=low?18:gy-10;let lx=gx;
 ln.forEach(([s,col,lw])=>{X.fillStyle=col;X.beginPath();X.arc(lx+4,ly-4,4,0,7);X.fill();txt(X,s,lx+12,ly,C.muted,11.5,'left','alphabetic',600,'"IBM Plex Sans",sans-serif');lx+=lw+14});
 const L=low?gx+gs+50:wide?gx+gs+70:56,T2=low?40:wide?30:gy+gs+30,pw=w-L-(low?12:20),ph=low?h-86:wide?h-80:h-T2-40;if(ph<60)return;const nmax=5,sx=t=>L+t/(I.h*nmax)*pw,sy=v=>T2+ph-v/400*ph;
 for(let k=0;k<=nmax;k++){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(sx(k*I.h),T2);X.lineTo(sx(k*I.h),T2+ph);X.stroke();txt(X,k&&!low?`${k} t½`:String(k),sx(k*I.h),T2+ph+15,C.muted,11,'center')}if(low)txt(X,'time (half-lives, t½)',L+pw,T2+ph+32,C.muted,11,'right');
 [400,200,100,50].forEach(v=>{X.strokeStyle=C.grid;X.beginPath();X.moveTo(L,sy(v));X.lineTo(L+pw,sy(v));X.stroke();txt(X,v===400?'100 %':v===200?'50 %':v===100?'25 %':'12.5 %',L-6,sy(v)+4,C.muted,11,'right')});
 X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T2);X.lineTo(L,T2+ph);X.lineTo(L+pw,T2+ph);X.stroke();
 X.setLineDash([5,4]);X.strokeStyle=C.muted;X.lineWidth=1.5;X.beginPath();for(let k=0;k<=100;k++){const t=I.h*nmax*k/100;k?X.lineTo(sx(t),sy(400*Math.pow(.5,t/I.h))):X.moveTo(sx(t),sy(400))}X.stroke();X.setLineDash([]);
 X.strokeStyle=C.rose;X.lineWidth=2.5;X.beginPath();HL.hist.forEach(([t,v],k)=>k?X.lineTo(sx(Math.min(t,I.h*nmax)),sy(v)):X.moveTo(sx(t),sy(v)));X.stroke();
 txt(X,'nuclei left',L,T2-8,C.ink,11.5,'left','alphabetic',600);txt(X,'N = N₀ (½)ⁿ',L+pw,T2+12,C.muted,13,'right','alphabetic',700)}

/* =========================================================
   FISSION
   ========================================================= */
const FS={nuc:[],neu:[],frag:[],fis:0,rod:0,fuel:150,log:[]};
$('#fRod').addEventListener('input',e=>{FS.rod=+e.target.value;fsUI()});$('#fFuel').addEventListener('input',e=>{FS.fuel=+e.target.value;fsReset()});
$('#fGo').onclick=()=>{const G=FS.G;if(!G)return;const x=G.x0+4,y=G.y0+G.hh/2,live=FS.nuc.filter(u=>!u.gone);let tg=live.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];const dx=tg?tg.x-x:1,dy=tg?tg.y-y:0,l=Math.hypot(dx,dy)||1;FS.neu.push({x,y,vx:dx/l*260,vy:dy/l*260})};$('#fReset').onclick=fsReset;
function fsReset(){FS.nuc=[];FS.neu=[];FS.frag=[];FS.fis=0;FS.log=[];FS.need=true;fsUI()}
function fsLayout(w,h){const x0=20,y0=20,ww=w-40,hh=h-40;FS.G={x0,y0,ww,hh};FS.nuc=[];for(let i=0;i<FS.fuel;i++)FS.nuc.push({x:x0+30+Math.random()*(ww-50),y:y0+10+Math.random()*(hh-20)});FS.need=false}
function fsUI(){$('#fRodo').textContent=FS.rod+' %';$('#fFuelo').textContent=FS.fuel+' nuclei';$('#fF').textContent=FS.fis;$('#fN').textContent=FS.neu.length;$('#fE').textContent=`${FS.fis*200} MeV`;
 const recent=FS.log.filter(t=>performance.now()-t<1500).length,st=FS.fis===0?'–':FS.neu.length===0?(FS.fis<4?'subcritical: the reaction died out':'stopped'):recent>18?'supercritical: growing fast':recent>4?'critical: steady':'subcritical';$('#fS').textContent=st;
 $('#fMsg').innerHTML='Each fission releases about 200 MeV and 2–3 neutrons. If on average more than one of them causes another fission, the chain reaction grows (supercritical); exactly one: steady (critical, like a power station); less than one: it dies out (subcritical). <b>Control rods</b> absorb neutrons. With too little fuel, neutrons escape before they hit a nucleus: below the critical mass.'}
let FG=null;
function fsStep(dt){const G=FS.G;if(!G)return;const rods=[0.2,0.35,0.5,0.65,0.8].map(f=>G.x0+G.ww*f),rodLen=G.hh*FS.rod/100;
 FS.neu.forEach(n=>{n.x+=n.vx*dt;n.y+=n.vy*dt;for(const rx of rods)if(Math.abs(n.x-rx)<8&&n.y<G.y0+rodLen){n.dead=true}
  for(const u of FS.nuc){if(!u.gone&&Math.hypot(n.x-u.x,n.y-u.y)<15){u.gone=true;n.dead=true;FS.fis++;FS.log.push(performance.now());const k=3;for(let j=0;j<k;j++){const a=Math.random()*6.3;FS.neu.push({x:u.x,y:u.y,vx:Math.cos(a)*240,vy:Math.sin(a)*240})}FS.frag.push({x:u.x,y:u.y,t:0,a:Math.random()*6.3});break}}
  if(n.x<G.x0||n.x>G.x0+G.ww||n.y<G.y0||n.y>G.y0+G.hh)n.dead=true});
 FS.neu=FS.neu.filter(n=>!n.dead).slice(0,400);FS.frag.forEach(f=>f.t+=dt);FS.frag=FS.frag.filter(f=>f.t<1.2)}
function drawFC(){const c=$('#fc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);if(FS.need||!FS.G||FS.G.ww!==w-40)fsLayout(w,h);X.clearRect(0,0,w,h);const G=FS.G;
 X.strokeStyle=C.line;X.lineWidth=2;X.strokeRect(G.x0,G.y0,G.ww,G.hh);
 [0.2,0.35,0.5,0.65,0.8].forEach(f=>{const x=G.x0+G.ww*f;X.fillStyle=C.muted;X.fillRect(x-7,G.y0,14,G.hh*FS.rod/100)});
 FS.nuc.forEach(u=>{if(u.gone)return;X.fillStyle=C.brass;X.beginPath();X.arc(u.x,u.y,6,0,7);X.fill()});
 FS.frag.forEach(f=>{const d=f.t*60;X.fillStyle=alpha(C.rose,1-f.t/1.2);X.beginPath();X.arc(f.x+Math.cos(f.a)*d,f.y+Math.sin(f.a)*d,4,0,7);X.fill();X.beginPath();X.arc(f.x-Math.cos(f.a)*d,f.y-Math.sin(f.a)*d,3.5,0,7);X.fill();X.fillStyle=`rgba(255,200,80,${.5*(1-f.t/1.2)})`;X.beginPath();X.arc(f.x,f.y,10+f.t*20,0,7);X.fill()});
 FS.neu.forEach(n=>{X.fillStyle=C.solid;X.beginPath();X.arc(n.x,n.y,2.8,0,7);X.fill()});
 txt(X,'● U-235   ● neutron   ● fission fragments   ▮ control rod',w/2,h-6,C.muted,11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'eq',v:{Z:'94',A:'238',d:'a'},s:'Write the balanced equation for the alpha decay of plutonium-238.'},{k:'eq',v:{Z:'6',A:'14',d:'bm'},s:'Write the balanced equation for the beta decay of carbon-14.'},{k:'half',v:{m0:'2.000',h:'11',t:'33'},s:'Krypton-85 has a half-life of 11 years. How much of a 2.000 mg sample is left after 33 years?'},{k:'half',v:{m0:'10.0',h:'29',t:'116'},s:'Strontium-90 has a half-life of 29 years. How much of 10.0 g is left after 116 years?'},
 {k:'trans',v:{z1:'8',a1:'16',z2:'1',a2:'1',z3:'7',a3:'13'},s:'Complete the equation: oxygen-16 + proton → nitrogen-13 + ?'},{k:'trans',v:{z1:'2',a1:'4',z2:'7',a2:'14',z3:'8',a3:'17'},s:'Rutherford’s transmutation: alpha particle + nitrogen-14 → oxygen-17 + ?'}];
let exk='eq';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='eq')h=inp('Z','Atomic number Z')+inp('A','Mass number A')+`<label>Decay<select data-v="d">${Object.entries(DEC).map(([k,d])=>`<option value="${k}"${v.d===k?' selected':''}>${d.n}</option>`).join('')}</select></label>`;
 if(exk==='half')h=inp('m0','Starting amount')+inp('h','Half-life')+inp('t','Time passed (same unit)');
 if(exk==='trans')h=inp('z1','Reactant 1: Z')+inp('a1','Reactant 1: A')+inp('z2','Reactant 2: Z')+inp('a2','Reactant 2: A')+inp('z3','Known product: Z')+inp('a3','Known product: A');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()}));exUpdate()}
const partName=(Z,A)=>Z===0&&A===1?'a neutron, ¹₀n':Z===1&&A===1?'a proton, ¹₁H':Z===2&&A===4?'an alpha particle, ⁴₂He':Z===-1&&A===0?'a beta particle, ⁰₋₁e':Z===1&&A===0?'a positron, ⁰₊₁e':Z>=1&&A>=Z?`${nameOf(Z,A)}, ${iso(Z,A)}`:'(not a real particle)';
function exSolve(){const v=ex.v,bad=[],I=k=>{const x=num(v[k]);if(!Number.isInteger(x))bad.push(k);return x};let r=null;
 if(exk==='eq'){const Z=I('Z'),A=I('A');if(!bad.length&&(Z<1||Z>94))bad.push('Z');if(!bad.length&&A<Z)bad.push('A');if(!bad.length){const d=DEC[v.d];r={Z,A,d,nZ:Z+d.dZ,nA:A+d.dA}}}
 if(exk==='half'){const m0=num(v.m0),h=num(v.h),t=num(v.t);if(!(m0>0))bad.push('m0');if(!(h>0))bad.push('h');if(!(t>=0))bad.push('t');if(!bad.length){const n=t/h;r={m0,h,t,n,m:m0*Math.pow(.5,n)}}}
 if(exk==='trans'){const z1=I('z1'),a1=I('a1'),z2=I('z2'),a2=I('a2'),z3=I('z3'),a3=I('a3');if(!bad.length){const Z=z1+z2-z3,A=a1+a2-a3;r={Z,A,z1,a1,z2,a2,z3,a3}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type whole numbers for Z and A (Z from 1 to 94), or positive amounts.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='eq'?`Write the equation for the ${r.d.n} of ${nameOf(r.Z,r.A)}.`:exk==='half'?`${v.m0} of a radioisotope with t½ = ${v.h}. How much is left after ${v.t}?`:`${iso(r.z1,r.a1)} + ${iso(r.z2,r.a2)} → ${iso(r.z3,r.a3)} + ?`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v;
 if(exk==='eq'){const kk=v.d,eq=kk==='ec'?`${iso(r.Z,r.A)} + ⁰₋₁e → ${iso(r.nZ,r.nA)}`:`${iso(r.Z,r.A)} → ${iso(r.nZ,r.nA)} + ${r.d.p}`;return [{title:'Solve it in the lab',html:'<p>In a nuclear equation the mass numbers (top) and the atomic numbers (bottom) add up to the same on both sides.</p>'+calc(`${r.d.n}: particle ${r.d.p}`)},
  {el:'#bc',title:'On the chart',html:`<p>${nameOf(r.Z,r.A)} on the band-of-stability chart.</p>`,onShow:()=>{go('band');BD.Z=r.Z;BD.A=r.A;BD.hist=[];BD.eq='';BD.msg='';BD.zoom=r.Z<=30;$('#bZoom').checked=BD.zoom;bdUI()},wait:()=>BD.hist.length>0,doIt:()=>bdDecay(kk),doLabel:'Decay it',done:'The arrow shows the change.'},
  {title:'Balance',html:calc(`mass number: ${r.A} = ${r.nA}${r.d.dA?' + 4':''}\natomic number: ${r.Z} = ${r.nZ}${kk==='a'?' + 2':kk==='bm'?' + (−1)':kk==='bp'?' + 1':' (−1 + 1)'}\nnew element: Z = ${r.nZ} → ${SYM[r.nZ]}`)},
  {title:'Your answer',html:calc(eq)}]}
 if(exk==='half'){const sg=Math.max(2,String(v.m0).replace('.','').replace(/^0+/,'').length),S=[{title:'Solve it in the lab',html:calc('n = time ÷ half-life\namount left = starting amount × (½)ⁿ')},{title:'Number of half-lives',html:calc(`n = ${v.t} ÷ ${v.h} = ${sf(r.n,3)}`)},{title:'Amount left',html:calc(`${v.m0} × (½)^${sf(r.n,3)} = ${v.m0} × ${sf(Math.pow(.5,r.n),4)}\n= ${sf(r.m,sg)}`)}];
  const ii=ISOS.findIndex(x=>Math.abs(x[1]-r.h)<1e-6);if(ii>=0)S.push({el:'#hc',title:'In the lab',html:`<p>The lab runs ${ISOS[ii][0]} for ${v.t} ${ISOS[ii][2]==='y'?'years':'days'}.</p>`,onShow:()=>{go('half');HL.s=ii;$('#hIso').value=ii;hlReset();HL.t=r.t;hlSim(true);hlUI()}});
  S.push({title:'Your answer',html:calc(`${sf(r.m,sg)} left (same unit as the start)`)});return S}
 return [{title:'Conservation',html:'<p>Mass numbers and atomic numbers are conserved.</p>'+calc(`A: ${r.a1} + ${r.a2} = ${r.a3} + A  →  A = ${r.A}\nZ: ${r.z1} + ${r.z2} = ${r.z3} + Z  →  Z = ${r.Z}`)},{title:'Your answer',html:calc(`missing: ${partName(r.Z,r.A)}`)}]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const n=pick(NUC.filter(x=>x[2]==='a'||x[2]==='bm')),d=DEC[n[2]],z=n[0]+d.dZ,a=n[1]+d.dA;return [`What forms when ${nameOf(n[0],n[1])} undergoes ${d.n}?`,[`${SYM[z]}-${a}`,`${SYM[n[0]-d.dZ]||'?'}-${n[1]-d.dA}`,`${SYM[z]}-${n[1]}`,`${SYM[n[0]]}-${a}`].filter((x,i,arr)=>arr.indexOf(x)===i).concat([`${SYM[z+1]}-${a}`]).slice(0,4),0,`${d.n}: Z ${d.dZ>0?'+':''}${d.dZ}, A ${d.dA?d.dA:'unchanged'} → ${nameOf(z,a)}.`]},
 ()=>{const n=pick(NUC),m=n[2];return [`${nameOf(n[0],n[1])} decays by…`,[DEC[m].n,...Object.values(DEC).map(d=>d.n).filter(x=>x!==DEC[m].n)],0,m==='bm'?'Too many neutrons: beta decay.':m==='a'?'Heavy nucleus: alpha decay.':'Too few neutrons: positron emission or electron capture.']},
 ()=>{const m0=pick([8,10,16,20,40]),n=pick([1,2,3,4]);return [`A ${m0} g sample goes through ${n} half-lives. How much is left?`,uniq(m0*Math.pow(.5,n),[m0/(2*n),m0*Math.pow(.5,n+1),m0-m0/2*n],' g'),0,`${m0} × (½)^${n} = ${sf(m0*Math.pow(.5,n))} g.`]},
 ()=>pick([
  ['Which radiation is stopped by a sheet of paper?',['alpha','beta','gamma','X-rays'],0,'Alpha particles are large and doubly charged.'],
  ['Which radiation has no charge and no mass?',['gamma','alpha','beta','positron'],0,'Gamma rays are high-energy electromagnetic waves.'],
  ['In an electric field, which radiation is deflected most?',['beta','alpha','gamma','neutrons'],0,'Beta particles are very light, so they bend most (towards the + plate).'],
  ['What holds the nucleus together?',['the strong nuclear force','electrostatic attraction between protons','gravity','the electron cloud'],0,'It acts between nucleons over very short distances and beats the repulsion of the protons.'],
  ['Fusion in the Sun joins…',['hydrogen nuclei into helium','uranium nuclei into lead','helium into hydrogen','carbon into oxygen'],0,'Very high temperatures (about 15 million K) are needed.'],
  ['Control rods in a reactor…',['absorb neutrons','produce neutrons','cool the reactor','contain the fuel'],0,'Fewer neutrons means fewer fissions.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='band')drawBC();if(tab==='half')drawHC();if(tab==='fis')drawFC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;
 if(tab==='band'&&BD.ser&&BD.anim&&t-BD.anim>700){BD.anim=t;bdDecay(SER[BD.sk++]);if(BD.sk>=SER.length){BD.ser=false;BD.msg+=' <b>Series complete:</b> lead-206 is stable.';bdUI()}}
 if(tab==='half'&&HL.run){const I=HL.iso(),dtt=I.h*dt/2.5,p=1-Math.pow(.5,dtt/I.h);HL.t+=dtt;HL.alive=HL.alive.map(a=>a&&Math.random()>p);HL.hist.push([HL.t,HL.alive.filter(Boolean).length]);if(HL.t>=I.h*5)HL.run=false;if(t-(loop.h||0)>120){loop.h=t;hlUI()}else drawHC()}
 if(tab==='fis'){fsStep(dt);drawFC();if(t-(loop.f||0)>300){loop.f=t;fsUI()}}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'nuclear',wrap:$('#bc').parentElement,stage:$('#bc'),bar:$('#bBar'),max:2,parts:()=>{const G=BG;if(!G)return [];return [
 {id:'band',name:'Band of stability',what:'Stable nuclei lie in this green band. Light nuclei have N ≈ Z; heavy ones need more neutrons (up to about 1.5 : 1).',hint:'The green strip.',q:'Where are the stable nuclei?',x:G.sx(BD.zoom?15:50),y:G.sy(bandN(BD.zoom?15:50)),boxes:[[G.sx(BD.zoom?8:30),G.sy(bandN(BD.zoom?25:70)),G.sx(BD.zoom?25:70),G.sy(bandN(BD.zoom?8:30))]]},
 {id:'dot',name:'Your nucleus',what:'Its proton and neutron numbers. Each decay moves it on the chart.',hint:'The blue dot.',q:'Where is the chosen nucleus?',x:G.sx(BD.Z),y:G.sy(BD.A-BD.Z),boxes:[[G.sx(BD.Z)-12,G.sy(BD.A-BD.Z)-12,G.sx(BD.Z)+12,G.sy(BD.A-BD.Z)+12]]}]}})}
readColors();BD.zoom=true;$('#bZoom').checked=true;bdUI();hlReset();fsUI();setExK('eq');nextQ();themeLabel();requestAnimationFrame(loop);
