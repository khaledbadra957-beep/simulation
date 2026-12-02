/* =========================================================
   RUTHERFORD GOLD FOIL
   ========================================================= */
const RU={model:'n',on:false,ps:[],trails:[],n:0,c:[0,0,0],acc:0,G:null};
$$('[data-rm]').forEach(b=>b.onclick=()=>{RU.model=b.dataset.rm;segPick(b);RU.ps=[];RU.trails=[];RU.n=0;RU.c=[0,0,0];rUI()});
$('#rGo').onclick=()=>{RU.on=!RU.on;rUI()};$('#rClr').onclick=()=>{RU.n=0;RU.c=[0,0,0];RU.trails=[];rUI()};
function rUI(){$('#rGo').textContent=RU.on?'Stop':'Fire alpha particles';$('#rN').textContent=RU.n;$('#rA').textContent=RU.c[0];$('#rB').textContent=RU.c[1];$('#rC').textContent=RU.c[2];
 $('#rMsg').innerHTML=RU.model==='n'?'<b>Nuclear model:</b> each gold atom has a tiny, dense, positive nucleus. Most alpha particles (2+) pass through the empty space. Only those that come very close to a nucleus are pushed off course, and a very few bounce back, just as Rutherford saw.':'<b>Plum-pudding model (Thomson):</b> positive charge spread thinly through the atom with electrons in it. The weak, spread-out charge cannot turn an alpha particle round, so they all go almost straight through. This does not match the experiment.'}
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
 X.fillStyle=C.ink;rrect(X,4,h/2-24,40,48,6);X.fill();txt(X,'α',24,h/2+6,C.stage,18,'center','alphabetic',700);
 txt(X,RU.model==='n'?'gold atoms (dots = nuclei, much smaller in reality)':'gold atoms as “plum pudding”',w/2+40,16,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   BUILD AN ATOM
   ========================================================= */
const EL=['','H hydrogen','He helium','Li lithium','Be beryllium','B boron','C carbon','N nitrogen','O oxygen','F fluorine','Ne neon','Na sodium','Mg magnesium','Al aluminum','Si silicon','P phosphorus','S sulfur','Cl chlorine','Ar argon','K potassium','Ca calcium'];
const STABLE={1:[1,2],2:[3,4],3:[6,7],4:[9],5:[10,11],6:[12,13],7:[14,15],8:[16,17,18],9:[19],10:[20,21,22],11:[23],12:[24,25,26],13:[27],14:[28,29,30],15:[31],16:[32,33,34,36],17:[35,37],18:[36,38,40],19:[39,41],20:[40,42,43,44,46,48]};
const BA={p:6,n:6,e:6};
$$('[data-ba]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.ba.split(',');BA[k]=clamp(BA[k]+(+d),k==='p'?1:0,k==='p'?20:k==='n'?30:24);baUI()});
const supc=q=>q===0?'':(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻');
function baUI(){const [sym,name]=EL[BA.p].split(' '),A=BA.p+BA.n,q=BA.p-BA.e,st=(STABLE[BA.p]||[]).includes(A);
 $('#bName').textContent=`${name}-${A}${q?' ion':''}`;$('#bNot').innerHTML=`<sup>${A}</sup><sub style="margin-left:-.6em">${BA.p}</sub>${sym}${q?`<sup>${supc(q)}</sup>`:''}`;
 $('#bP').textContent=BA.p;$('#bN').textContent=BA.n;$('#bE').textContent=BA.e;$('#bA').textContent=`${BA.p} + ${BA.n} = ${A}`;$('#bQ').textContent=q===0?'0 (neutral atom)':(q>0?'+':'−')+Math.abs(q);$('#bS').textContent=st?'yes':'no (radioactive)';
 const iso=(STABLE[BA.p]||[]).map(a=>`${name}-${a}`).join(', ');
 $('#bMsg').innerHTML=`The <b>${BA.p} protons</b> make it ${name} (Z = ${BA.p}). ${q===0?'Protons = electrons, so it is neutral.':q>0?`It has lost ${q} electron${q>1?'s':''}: a positive ion (cation).`:`It has gained ${-q} electron${-q>1?'s':''}: a negative ion (anion).`} Stable isotopes of ${name}: ${iso}. ${st?'':'This one has too many or too few neutrons, so its nucleus is unstable.'}`;drawBC()}
let BG=null;
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const cx=w/2,cy=h/2,t=performance.now()/1500,shells=[2,8,8,8],Rmax=Math.min(w,h)*.44;BG={cx,cy,Rmax};
 let left=BA.e;shells.forEach((cap,i)=>{const r=Rmax*(.35+i*.21);X.strokeStyle=alpha(C.muted,.4);X.lineWidth=1.2;X.beginPath();X.arc(cx,cy,r,0,7);X.stroke();const n=Math.min(cap,left);left-=n;for(let k=0;k<n;k++){const a=t*(1-i*.15)+k*Math.PI*2/n;X.fillStyle=C.solid;X.beginPath();X.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,5,0,7);X.fill()}});
 const N=BA.p+BA.n,rr=Math.max(5,Math.min(9,Rmax*.035)),list=[];for(let i=0;i<N;i++)list.push(i%2===0&&list.filter(x=>x==='p').length<BA.p||list.filter(x=>x==='n').length>=BA.n?'p':'n');
 list.forEach((k,i)=>{const a=i*2.39996,r=rr*1.05*Math.sqrt(i+.5),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;X.fillStyle=k==='p'?C.rose:C.muted;X.beginPath();X.arc(x,y,rr,0,7);X.fill();X.strokeStyle=alpha(C.ink,.4);X.lineWidth=1;X.stroke();if(rr>6)txt(X,k==='p'?'+':'',x,y+4,'#fff',rr*1.1,'center','alphabetic',800)});
 txt(X,'● proton   ● neutron   ● electron',w/2,h-10,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   AVERAGE ATOMIC MASS
   ========================================================= */
const ISO=[['chlorine','Cl',[[34.969,75.78],[36.966,24.22]]],['copper','Cu',[[62.930,69.2],[64.928,30.8]]],['lithium','Li',[[6.015,7.59],[7.016,92.41]]],['bromine','Br',[[78.918,50.69],[80.916,49.31]]],['boron','B',[[10.013,19.9],[11.009,80.1]]],['magnesium','Mg',[[23.985,78.99],[24.986,10.00],[25.983,11.01]]],['neon','Ne',[[19.992,90.48],[20.994,0.27],[21.991,9.25]]]];
const AV={e:0,real:true,ab:50};
$('#aEl').innerHTML=ISO.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('');$('#aEl').onchange=e=>{AV.e=+e.target.value;AV.ab=ISO[AV.e][2][0][1];aUI()};
$('#aSl').addEventListener('input',e=>{AV.ab=+e.target.value;AV.real=false;$('#aReal').checked=false;aUI()});$('#aReal').onchange=e=>{AV.real=e.target.checked;if(AV.real)AV.ab=ISO[AV.e][2][0][1];aUI()};
function avIso(){const d=ISO[AV.e];if(AV.real||d[2].length>2)return d[2];return [[d[2][0][0],AV.ab],[d[2][1][0],100-AV.ab]]}
function aUI(){const d=ISO[AV.e],I=avIso(),M=I.reduce((s,[m,a])=>s+m*a/100,0);$('#aSlF').hidden=d[2].length>2;$('#aSl').value=I[0][1];$('#aSlo').textContent=fx(I[0][1],1)+' %';
 $('#aCalc').innerHTML=I.map(([m,a])=>`${fx(m,3)} amu × ${fx(a/100,4)} = ${fx(m*a/100,3)}`).join('<br>')+`<br><b>atomic mass = ${fx(M,3)} amu</b>${AV.real?` (periodic table: ${fx(M,2)})`:''}<br><span style="color:var(--muted)">The average is closer to the mass of the more abundant isotope.</span>`;drawAC()}
function drawAC(){const c=$('#ac');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const d=ISO[AV.e],I=avIso(),M=I.reduce((s,[m,a])=>s+m*a/100,0),m0=Math.floor(I[0][0])-1,m1=Math.ceil(I[I.length-1][0])+1;
 const L=56,R=20,T=30,B=40,pw=w-L-R,ph=h-T-B,sx=m=>L+(m-m0)/(m1-m0)*pw,sy=a=>T+ph-a/100*ph;
 for(let a=0;a<=100;a+=20){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(a));X.lineTo(L+pw,sy(a));X.stroke();txt(X,a+' %',L-6,sy(a)+4,C.muted,11,'right')}
 for(let m=m0;m<=m1;m++)txt(X,String(m),sx(m),T+ph+16,C.muted,11,'center');X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();
 txt(X,'abundance',6,T-12,C.ink,11.5,'left','alphabetic',600);txt(X,'mass (amu)',L+pw,T+ph+32,C.ink,11.5,'right','alphabetic',600);
 I.forEach(([m,a])=>{const x=sx(m);X.fillStyle=C.accent;X.fillRect(x-9,sy(a),18,sy(0)-sy(a));txt(X,`${d[1]}-${Math.round(m)}`,x,sy(a)-22,C.ink,13,'center','alphabetic',700);txt(X,fx(a,a<1?2:1)+' %',x,sy(a)-7,C.muted,12,'center')});
 X.setLineDash([6,4]);X.strokeStyle=C.bad;X.lineWidth=2;X.beginPath();X.moveTo(sx(M),T);X.lineTo(sx(M),T+ph);X.stroke();X.setLineDash([]);txt(X,`average ${fx(M,2)} amu`,sx(M)+6,T+12,C.bad,12.5,'left','alphabetic',700)}

/* =========================================================
   EXERCISE
   ========================================================= */
const ZS={H:1,He:2,Li:3,Be:4,B:5,C:6,N:7,O:8,F:9,Ne:10,Na:11,Mg:12,Al:13,Si:14,P:15,S:16,Cl:17,Ar:18,K:19,Ca:20,Fe:26,Cu:29,Zn:30,Br:35,Ag:47,I:53,Au:79,Hg:80,Pb:82,U:92};
const EXEG=[{k:'pne',v:{sym:'Ne',A:'22',q:'0'},s:'How many protons, neutrons and electrons are in neon-22?'},{k:'pne',v:{sym:'Ca',A:'46',q:'0'},s:'How many protons, neutrons and electrons are in calcium-46?'},{k:'pne',v:{sym:'Hg',A:'204',q:'0'},s:'How many protons, neutrons and electrons are in mercury-204?'},{k:'pne',v:{sym:'Na',A:'23',q:'1'},s:'How many protons, neutrons and electrons are in the sodium ion ²³Na⁺?'},
 {k:'avg',v:{m1:'6.015',a1:'7.59',m2:'7.016',a2:'92.41',m3:'',a3:''},s:'Lithium is 7.59 % lithium-6 (6.015 amu) and 92.41 % lithium-7 (7.016 amu). Calculate the atomic mass of lithium.'},{k:'avg',v:{m1:'62.930',a1:'69.2',m2:'64.928',a2:'30.8',m3:'',a3:''},s:'Copper is 69.2 % copper-63 (62.930 amu) and 30.8 % copper-65 (64.928 amu). Calculate the atomic mass of copper.'}];
let exk='pne';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const inp=(k,l,dec=true)=>`<label>${l}<input data-v="${k}" ${dec?'inputmode="decimal"':''} autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='pne')h=`<label>Element<select data-v="sym">${Object.keys(ZS).map(s=>`<option${v.sym===s?' selected':''}>${s}</option>`).join('')}</select></label>`+inp('A','Mass number A')+inp('q','Charge (0, 1, -2 …)');
 else h=inp('m1','Isotope 1 mass (amu)')+inp('a1','Isotope 1 abundance (%)')+inp('m2','Isotope 2 mass (amu)')+inp('a2','Isotope 2 abundance (%)')+inp('m3','Isotope 3 mass (optional)')+inp('a3','Isotope 3 abundance (%)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[];let r=null;
 if(exk==='pne'){const Z=ZS[v.sym],A=num(v.A),q=num(v.q||0);if(!(A>=Z&&Number.isInteger(A)))bad.push('A');if(!Number.isInteger(q)||q>Z||q<-4)bad.push('q');if(!bad.length)r={Z,A,q,n:A-Z,e:Z-q}}
 else{const I=[];[1,2,3].forEach(i=>{const m=num(v['m'+i]),a=num(v['a'+i]);if(String(v['m'+i]||'').trim()===''&&i===3)return;if(!(m>0))bad.push('m'+i);if(!(a>=0&&a<=100))bad.push('a'+i);I.push([m,a])});const sum=I.reduce((s,x)=>s+x[1],0);if(!bad.length&&Math.abs(sum-100)>0.6)bad.push('a2');if(!bad.length)r={I,M:I.reduce((s,[m,a])=>s+m*a/100,0),sum}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent=exk==='pne'?'The mass number must be a whole number at least as big as Z; the charge a small whole number.':'Type each mass and abundance; the abundances must add up to 100 %.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;$('#exText').innerHTML=exk==='pne'?`Find the protons, neutrons and electrons in ${v.sym}-${v.A}${+v.q?` with charge ${+v.q>0?'+':''}${v.q}`:''}.`:'Find the average atomic mass.';return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v;
 if(exk==='pne'){const S=[{title:'Solve it in the lab',html:calc('protons = atomic number Z\nneutrons = mass number A − Z\nelectrons = Z − charge')},{title:'1 · Protons',html:`<p>${v.sym} has atomic number <b>${r.Z}</b> (periodic table), so ${r.Z} protons.</p>`},{title:'2 · Neutrons',html:calc(`neutrons = ${r.A} − ${r.Z} = ${r.n}`)},{title:'3 · Electrons',html:calc(`electrons = ${r.Z} − (${r.q}) = ${r.e}`)+(r.q?`<p>A ${r.q>0?'positive':'negative'} ion has ${r.q>0?'lost':'gained'} electrons.</p>`:'<p>A neutral atom has as many electrons as protons.</p>')}];
  if(r.Z<=20&&r.n<=30)S.push({el:'#bc',title:'Build it in the lab',html:'<p>The lab builds the same atom.</p>',onShow:()=>{go('build');BA.p=r.Z;BA.n=r.n;BA.e=r.e;baUI()}});
  S.push({title:'Your answer',html:calc(`${r.Z} protons, ${r.n} neutrons, ${r.e} electrons`)});return S}
 const ei=ISO.findIndex(d=>d[2].length===r.I.length&&d[2].every(([m],i)=>Math.abs(m-r.I[i][0])<0.01));const S=[{title:'Solve it in the lab',html:'<p>Atomic mass is a <b>weighted average</b>: multiply each isotope’s mass by its abundance (as a decimal) and add.</p>'}];
 S.push({title:'Multiply',html:calc(r.I.map(([m,a],i)=>`${ex.v['m'+(i+1)]} amu × ${fx(a/100,4)} = ${fx(m*a/100,3)} amu`).join('\n'))});S.push({title:'Add',html:calc(`atomic mass = ${r.I.map(([m,a])=>fx(m*a/100,3)).join(' + ')}\natomic mass = ${fx(r.M,3)} amu`)});
 if(ei>=0)S.push({el:'#ac',title:'The mass spectrum',html:'<p>The lab shows the same isotopes as a mass spectrum. The red line is the average.</p>',onShow:()=>{go('avg');AV.e=ei;$('#aEl').value=ei;AV.real=true;$('#aReal').checked=true;aUI()}});
 S.push({title:'Your answer',html:calc(`${fx(r.M,3)} amu`)});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const s=pick(Object.keys(ZS)),Z=ZS[s],A=Z+Math.round(Z*(1+Math.random()*.4))+(Z<3?1:0);return [`How many neutrons are in ${s}-${A}?`,uniq(A-Z,[A,Z,A+Z],'',x=>String(Math.round(x))),0,`neutrons = A − Z = ${A} − ${Z} = ${A-Z}.`]},
 ()=>{const q=pick([['Mg',2],['Al',3],['O',-2],['Cl',-1],['Na',1],['S',-2],['Ca',2]]),Z=ZS[q[0]];return [`How many electrons are in the ion ${q[0]}${supc(q[1])}?`,uniq(Z-q[1],[Z,Z+q[1],Z*2],'',x=>String(Math.round(x))),0,`${q[0]} has ${Z} protons; electrons = ${Z} − (${q[1]}) = ${Z-q[1]}.`]},
 ()=>{const d=pick(ISO.slice(0,5)),M=d[2].reduce((s,[m,a])=>s+m*a/100,0);return [`What is the average atomic mass of ${d[0]}? (${d[2].map(([m,a])=>`${m} amu, ${a} %`).join('; ')})`,uniq(M,[(d[2][0][0]+d[2][1][0])/2,d[2][0][0],d[2][1][0]],' amu',x=>fx(x,2)),0,`Weighted average: ${d[2].map(([m,a])=>`${m} × ${a/100}`).join(' + ')} = ${fx(M,2)} amu.`]},
 ()=>pick([
  ['In the gold-foil experiment, most alpha particles…',['passed straight through','bounced straight back','stuck to the foil','turned into electrons'],0,'Most of the atom is empty space.'],
  ['Who discovered the electron with the cathode-ray tube?',['J. J. Thomson','Ernest Rutherford','John Dalton','James Chadwick'],0,'Thomson measured the charge-to-mass ratio of the cathode-ray particles.'],
  ['Who discovered the neutron (1932)?',['James Chadwick','Robert Millikan','J. J. Thomson','Democritus'],0,'Chadwick showed the nucleus also has neutral particles.'],
  ['Millikan’s oil-drop experiment measured…',['the charge of the electron','the mass of the proton','the size of the nucleus','the speed of light'],0,'With the charge-to-mass ratio, this gave the mass of the electron.'],
  ['Isotopes of an element have the same number of…',['protons','neutrons','nucleons','mass number'],0,'Same Z, different numbers of neutrons.'],
  ['Which particle has the smallest mass?',['electron','proton','neutron','alpha particle'],0,'About 1/1840 of the proton’s mass.'],
  ['Which part of Dalton’s atomic theory was later shown to be wrong?',['Atoms cannot be divided','Atoms of different elements differ','Atoms combine in whole-number ratios','Chemical reactions rearrange atoms'],0,'Atoms contain smaller particles: electrons, protons and neutrons.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='ruth')drawRC();if(tab==='build')drawBC();if(tab==='avg')drawAC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='ruth'){if(RU.on)ruStep(dt);else if(RU.ps.length){ruStep(dt);RU.acc=-1}drawRC();if(t-(loop.u||0)>250){loop.u=t;rUI()}}if(tab==='build'&&t-(loop.b||0)>40){loop.b=t;drawBC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'atom',wrap:$('#rc').parentElement,stage:$('#rc'),bar:$('#rBar'),max:2,parts:()=>{const c=$('#rc').getBoundingClientRect();return [
 {id:'src',name:'Alpha source',what:'A radioactive source shoots fast alpha particles (helium nuclei, 2+).',hint:'The box on the left.',q:'Where do the alpha particles come from?',x:24,y:c.height/2,boxes:[[2,c.height/2-28,48,c.height/2+28]]},
 {id:'foil',name:'Gold foil (zoomed in)',what:'A very thin sheet of gold. Each dot is a gold nucleus; the atom around it is mostly empty space.',hint:'The shaded area with dots.',q:'Where are the gold nuclei?',x:c.width*.55,y:c.height*.5,boxes:[[120,0,c.width-20,c.height]]}]}})}
readColors();rUI();baUI();aUI();setExK('pne');nextQ();themeLabel();requestAnimationFrame(loop);
