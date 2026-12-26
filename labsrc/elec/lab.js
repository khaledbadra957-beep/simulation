/* =========================================================
   VOLTAIC OR ELECTROLYTIC
   ========================================================= */
const E0=1.10,F=96485;
const CL={V:0,run:true,t:0,zn:20.00,cu:20.00};
$('#cV').addEventListener('input',e=>{CL.V=+e.target.value;clUI()});$('#cRun').onclick=()=>{CL.run=!CL.run;clUI()};$('#cReset').onclick=()=>{CL.zn=20;CL.cu=20;clUI()};
function clUI(){$('#cV').value=CL.V;const net=E0-CL.V,mode=Math.abs(net)<0.01?'off':net>0?'v':'e';$('#cVo').textContent=fx(CL.V,2)+' V';$('#cNet').textContent=(net>=0?'+':'−')+fx(Math.abs(net),2)+' V';$('#cZn').textContent=fx(CL.zn,3)+' g';$('#cCu').textContent=fx(CL.cu,3)+' g';$('#cRun').textContent=CL.run?'Pause':'Run';
 $('#cMsg').innerHTML=mode==='off'?'<b>Balanced:</b> the supply pushes exactly as hard as the cell. No current flows.':mode==='v'?`<b>Voltaic cell:</b> the cell wins${CL.V>0?' (the supply only slows it)':''}. Zn is oxidized at the <b>anode</b> (Zn → Zn²⁺ + 2e⁻) and Cu²⁺ is reduced at the <b>cathode</b> (Cu²⁺ + 2e⁻ → Cu). Electrons flow from Zn to Cu through the wire. Spontaneous.`:`<b>Electrolytic cell:</b> the supply (${fx(CL.V,2)} V) is bigger than 1.10 V and forces the reaction backwards. Now Cu is oxidized at the <b>anode</b> (Cu → Cu²⁺ + 2e⁻) and Zn²⁺ is reduced at the <b>cathode</b> (Zn²⁺ + 2e⁻ → Zn). Electrical energy drives a non-spontaneous reaction.`;drawCC()}
let CG=null;
function drawCC(){const c=$('#cc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const net=E0-CL.V,mode=Math.abs(net)<0.01?'off':net>0?'v':'e',t=performance.now()/1000;
 const lo=h<280,up=lo?48:70;   // lo: a low picture (phone). The electrodes are shorter and the names of the electrodes stand next to the wire, not on it
 const bw=Math.min(w*.26,220),bh=lo?h*.28:Math.min(h*.42,200),by=lo?h*.5:h*.42,b1=w*.5-bw-50,b2=w*.5+50;CG={b1,b2,bw,by,bh,up,wy:lo?by-up-28:Math.max(26,by-150)};
 [[b1,'Zn²⁺ (ZnSO₄)','#D9E4EE'],[b2,'Cu²⁺ (CuSO₄)','#5AA0E0']].forEach(([x,lab,col],i)=>{X.fillStyle=alpha(i?C.fill:C.muted,i?.35:.15);X.fillRect(x,by+bh*.2,bw,bh*.8);X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(x,by);X.lineTo(x,by+bh);X.lineTo(x+bw,by+bh);X.lineTo(x+bw,by);X.stroke();txt(X,lab,x+bw/2,by+bh+(lo?16:20),C.muted,12,'center','alphabetic',600)});
 // salt bridge
 X.strokeStyle=C.muted;X.lineWidth=14;X.lineCap='round';X.beginPath();X.moveTo(b1+bw*.8,by+bh*.5);X.lineTo(b1+bw*.8,by-20);X.lineTo(b2+bw*.2,by-20);X.lineTo(b2+bw*.2,by+bh*.5);X.stroke();X.lineCap='butt';X.strokeStyle=alpha(C.surface,.8);X.lineWidth=8;X.beginPath();X.moveTo(b1+bw*.8,by+bh*.5);X.lineTo(b1+bw*.8,by-20);X.lineTo(b2+bw*.2,by-20);X.lineTo(b2+bw*.2,by+bh*.5);X.stroke();txt(X,'salt bridge',w/2,lo?by-2:by-30,C.muted,11,'center');
 // electrodes
 const ex1=b1+bw*.3,ex2=b2+bw*.7,ew=Math.max(10,14*CL.zn/20),ew2=Math.max(10,14*CL.cu/20);X.fillStyle='#9AA3AD';X.fillRect(ex1-ew/2,by-up,ew,bh*.85+up);X.fillStyle='#C77B4A';X.fillRect(ex2-ew2/2,by-up,ew2,bh*.85+up);txt(X,'Zn',ex1,by+bh*.95,C.ink,13,'center','alphabetic',700);txt(X,'Cu',ex2,by+bh*.95,C.ink,13,'center','alphabetic',700);
 const an1=mode==='e'?'cathode (−)':'anode (−)',an2=mode==='e'?'anode (+)':'cathode (+)';if(mode!=='off'){txt(X,an1,ex1+11,lo?by-up-14:by-80,mode==='e'?C.solid:C.rose,12,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,an2,ex2-11,lo?by-up-14:by-80,mode==='e'?C.rose:C.solid,12,'right','alphabetic',700,'"IBM Plex Sans",sans-serif')}
 // wire and supply
 const wy=CG.wy,sh=lo?15:22,bx=lo?35:40;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(ex1,by-up);X.lineTo(ex1,wy);X.lineTo(w/2-bx,wy);X.moveTo(w/2+bx,wy);X.lineTo(ex2,wy);X.lineTo(ex2,by-up);X.stroke();
 X.fillStyle=C.surface;X.strokeStyle=C.ink;rrect(X,w/2-bx,wy-sh,2*bx,2*sh,6);X.fill();X.stroke();txt(X,fx(CL.V,2)+' V',w/2,wy+5,C.ink,15,'center','alphabetic',700);txt(X,'power supply',w/2,wy-sh-(lo?4:6),C.muted,11,'center');
 if(mode!=='off'){const dir=mode==='v'?1:-1,len=(ex2-ex1)+2*(by-up-wy),sp=Math.min(1,Math.abs(net))*0.25;for(let i=0;i<8;i++){let s=((i/8+t*sp*dir)%1+1)%1,d=s*len,px,py;const l1=by-up-wy;if(d<l1){px=ex1;py=by-up-d}else if(d<l1+(ex2-ex1)){px=ex1+(d-l1);py=wy}else{px=ex2;py=wy+(d-l1-(ex2-ex1))}if(Math.abs(px-w/2)<44&&Math.abs(py-wy)<24)continue;X.fillStyle=C.accent;X.beginPath();X.arc(px,py,4,0,7);X.fill()}
  txt(X,mode==='v'?'e⁻ → (Zn to Cu)':'← e⁻ (forced from Cu to Zn)',w/2,lo?by-up+9:wy+40,C.accent,12,'center','alphabetic',700);
  for(let i=0;i<4;i++){const s=((i/4+t*.15)%1);X.fillStyle=C.rose;X.beginPath();X.arc(b1+bw*.8+(b2+bw*.2-b1-bw*.8)*(mode==='v'?1-s:s),by-20,3,0,7);X.fill();X.fillStyle=C.solid;X.beginPath();X.arc(b1+bw*.8+(b2+bw*.2-b1-bw*.8)*(mode==='v'?s:1-s),by-16,3,0,7);X.fill()}}
 txt(X,mode==='v'?'VOLTAIC: spontaneous':mode==='e'?'ELECTROLYTIC: driven by the supply':'no current',w/2,h-(lo?7:12),mode==='v'?C.ok:mode==='e'?C.bad:C.muted,14,'center','alphabetic',800,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   ELECTROLYSIS SET-UPS
   ========================================================= */
/* name, cathode product, anode product, cathode half, anode half, kind, metal molar mass/n for cathode deposit */
const SET=[
 {n:'Molten NaCl (Downs cell)',c:'Na (liquid metal)',a:'Cl₂ gas',ch:'Na⁺ + e⁻ → Na',ah:'2Cl⁻ → Cl₂ + 2e⁻',m:'No water, so Na⁺ must be reduced: sodium metal forms (the cell runs above 801 °C).',cm:[22.99,1],ag:[1,2],liq:'#E8D9B0',ck:'metal',ak:'gas'},
 {n:'Brine, NaCl(aq)',c:'H₂ gas',a:'Cl₂ gas',ch:'2H₂O + 2e⁻ → H₂ + 2OH⁻',ah:'2Cl⁻ → Cl₂ + 2e⁻',m:'Water is reduced more easily than Na⁺ (E° −0.83 V against −2.71 V), so hydrogen forms and NaOH is left in the solution.',cg:[1,2],ag:[1,2],liq:'#D9E8F0',ck:'gas',ak:'gas'},
 {n:'Water with a little H₂SO₄',c:'H₂ gas',a:'O₂ gas',ch:'4H⁺ + 4e⁻ → 2H₂',ah:'2H₂O → O₂ + 4H⁺ + 4e⁻',m:'Water splits into hydrogen and oxygen. For every 4 electrons: 2 H₂ but only 1 O₂, so twice the volume of hydrogen.',cg:[1,2],ag:[1,4],liq:'#E4F1F7',ck:'gas',ak:'gas'},
 {n:'Purifying copper (CuSO₄, copper electrodes)',c:'pure Cu',a:'Cu dissolves',ch:'Cu²⁺ + 2e⁻ → Cu',ah:'Cu → Cu²⁺ + 2e⁻',m:'Impure copper is the anode and dissolves; pure copper plates onto the cathode. Impurities fall to the bottom as sludge.',cm:[63.55,2],liq:'#5AA0E0',ck:'metal',ak:'dissolve'},
 {n:'Silver-plating a key (AgNO₃, silver anode)',c:'Ag coating on the key',a:'Ag dissolves',ch:'Ag⁺ + e⁻ → Ag',ah:'Ag → Ag⁺ + e⁻',m:'The key is the cathode: Ag⁺ ions gain electrons and coat it with silver. The silver anode dissolves to replace the Ag⁺ ions.',cm:[107.87,1],liq:'#EDEDED',ck:'plate',ak:'dissolve'}];
const EL={s:0,I:1,t:0,run:false};
$('#eS').innerHTML=SET.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('');$('#eS').onchange=e=>{EL.s=+e.target.value;EL.t=0;EL.run=false;elUI()};
$('#eI').addEventListener('input',e=>{EL.I=+e.target.value;elUI()});$('#eRun').onclick=()=>{EL.run=!EL.run;elUI()};$('#eReset').onclick=()=>{EL.t=0;EL.run=false;elUI()};
const VM=24.0;/* L/mol at room conditions */
function elCalc(){const S=SET[EL.s],q=EL.I*EL.t,ne=q/F;const r={q,ne};if(S.cm)r.mc=ne/S.cm[1]*S.cm[0];if(S.cg)r.vc=ne*S.cg[0]/S.cg[1]*VM*1000;if(S.ag)r.va=ne*S.ag[0]/S.ag[1]*VM*1000;return r}
function elUI(){$('#eS').value=EL.s;$('#eI').value=EL.I;const S=SET[EL.s],r=elCalc();$('#eIo').textContent=fx(EL.I,1)+' A';$('#eRun').textContent=EL.run?'Switch off':'Switch on';$('#eT').textContent=`${Math.floor(EL.t/60)} min ${Math.round(EL.t%60)} s`;$('#eQ').textContent=sf(r.q,3)+' C';
 $('#eHalf').innerHTML=`<div><b style="color:var(--solid)">cathode (−), reduction:</b> ${S.ch}</div><div><b style="color:var(--rose)">anode (+), oxidation:</b> ${S.ah}</div>`;
 $('#eP1l').textContent='Cathode: '+S.c;$('#eP1').textContent=r.mc!=null?sf(r.mc,3)+' g':r.vc!=null?sf(r.vc,3)+' mL':'–';$('#eP2l').textContent='Anode: '+S.a;$('#eP2').textContent=r.va!=null?sf(r.va,3)+' mL':S.cm&&S.ak==='dissolve'?sf(r.mc,3)+' g lost':'–';
 $('#eMsg').innerHTML=S.m+(EL.t>0?` <span style="color:var(--muted)">Extension: moles of electrons = I × t ÷ F = ${sf(r.ne,3)} mol.</span>`:'');drawEC()}
let EG=null;
function drawEC(){const c=$('#ec');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const S=SET[EL.s],r=elCalc(),tt=performance.now()/1000,on=EL.run;
 const bw=Math.min(w*.5,340),bh=Math.min(h*.48,220),bx=(w-bw)/2,by=h*.42;EG={bx,bw,by,bh};
 X.fillStyle=alpha(S.liq,.7);X.fillRect(bx,by+bh*.15,bw,bh*.85);X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
 const xa=bx+bw*.25,xc=bx+bw*.75,ey=by-(EL.s===2||EL.s===1?bh*.1:30),el=bh*.8+30;const anCol=S.ak==='dissolve'?(EL.s===3?'#C77B4A':'#D8DCE0'):'#555',caCol=S.ck==='plate'?'#B9A27A':S.ck==='metal'&&EL.s===3?'#C77B4A':'#555';
 const loss=S.ak==='dissolve'?Math.min(.5,(r.mc||0)/4):0,gain=S.cm?Math.min(.5,(r.mc||0)/4):0;
 X.fillStyle=anCol;X.fillRect(xa-9*(1-loss),ey,18*(1-loss),el);
 if(S.ck==='plate'){X.fillStyle=C.muted;X.fillRect(xc-3,ey,6,el*.5);const ky=ey+el*.5;X.fillStyle=gain>0.02?mix('#B9A27A','#E6E8EC',Math.min(1,gain*4)):'#B9A27A';X.beginPath();X.arc(xc,ky+18,18,0,7);X.fill();X.fillRect(xc-6,ky+30,12,el*.4);X.fillRect(xc+6,ky+50,10,6);X.fillRect(xc+6,ky+66,7,6);txt(X,'key',xc+26,ky+22,C.muted,11)}
 else{X.fillStyle=caCol;X.fillRect(xc-9-gain*10,ey,18+gain*20,el);if(S.ck==='metal'&&EL.s===0&&r.mc>0){for(let i=0;i<Math.min(14,r.mc*30);i++){X.fillStyle='#C9CDD2';X.beginPath();X.arc(xc+(i%3-1)*10,by+bh*.25+i*6,4,0,7);X.fill()}}}
 txt(X,'anode (+)',xa,by+bh+18,C.rose,12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'cathode (−)',xc,by+bh+18,C.solid,12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 const bub=(x,col,n)=>{for(let i=0;i<n;i++){const s=((i/n+tt*.5)%1),y=by+bh*.9-s*bh*.75;X.strokeStyle=col;X.lineWidth=1.5;X.beginPath();X.arc(x+Math.sin(i*2.3+tt)*8,y,3+i%3,0,7);X.stroke()}};
 if(on){if(S.ak==='gas')bub(xa,S.a.startsWith('Cl')?'#9DBF3A':C.muted,8);if(S.ck==='gas')bub(xc,C.muted,EL.s===2?12:8)}
 if(EL.s===2||EL.s===1){[[xa,r.va,S.a],[xc,r.vc,S.c]].forEach(([x,v,lab])=>{const ty=by-bh*.25,tb=by+bh*.8,th=tb-ty;X.strokeStyle=alpha(C.ink,.8);X.lineWidth=2;X.beginPath();X.moveTo(x-16,tb);X.lineTo(x-16,ty+8);X.arc(x,ty+8,16,Math.PI,0);X.lineTo(x+16,tb);X.stroke();const f=Math.min(.9,(v||0)/250);X.fillStyle=alpha(C.stage,.95);X.fillRect(x-15,ty+2,30,th*f);X.strokeStyle=C.fill;X.beginPath();X.moveTo(x-15,ty+2+th*f);X.lineTo(x+15,ty+2+th*f);X.stroke();txt(X,`${lab.split(' ')[0]} ${sf(v||0,3)} mL`,x,ty-8,C.ink,11.5,'center','alphabetic',700)})}
 X.strokeStyle=C.ink;X.lineWidth=2.5;const sy=Math.max(52,by-(EL.s===2||EL.s===1?bh*.25+60:60));X.beginPath();X.moveTo(xa,ey);X.lineTo(xa,sy);X.lineTo(w/2-36,sy);X.moveTo(w/2+36,sy);X.lineTo(xc,sy);X.lineTo(xc,ey);X.stroke();X.fillStyle=C.surface;rrect(X,w/2-36,sy-18,72,36,6);X.fill();X.stroke();txt(X,'+   −',w/2,sy+5,C.ink,14,'center','alphabetic',700);
 if(on){for(let i=0;i<6;i++){const s=((i/6+tt*.3)%1);const px=xa+(xc-xa)*s;if(Math.abs(px-w/2)<40)continue;X.fillStyle=C.accent;X.beginPath();X.arc(px,sy,3.5,0,7);X.fill()}txt(X,'e⁻ → into the cathode',w/2,sy+32,C.accent,11.5,'center','alphabetic',700)}
 txt(X,S.n,w/2,16,C.ink,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   EXERCISE
   ========================================================= */
const POT=[['Li⁺/Li',-3.0401],['K⁺/K',-2.931],['Ca²⁺/Ca',-2.868],['Na⁺/Na',-2.71],['Mg²⁺/Mg',-2.372],['Al³⁺/Al',-1.662],['Zn²⁺/Zn',-0.7618],['Fe²⁺/Fe',-0.447],['Ni²⁺/Ni',-0.257],['Sn²⁺/Sn',-0.1375],['Pb²⁺/Pb',-0.1262],['H⁺/H₂',0],['Cu²⁺/Cu',0.3419],['I₂/I⁻',0.5355],['Ag⁺/Ag',0.7996],['Br₂/Br⁻',1.066],['Cl₂/Cl⁻',1.358]];
const PLM=[['silver, Ag⁺ + e⁻ → Ag',107.87,1],['copper, Cu²⁺ + 2e⁻ → Cu',63.55,2],['nickel, Ni²⁺ + 2e⁻ → Ni',58.69,2],['zinc, Zn²⁺ + 2e⁻ → Zn',65.38,2],['gold, Au³⁺ + 3e⁻ → Au',196.97,3]];
const EXEG=[{k:'min',v:{a:'6',b:'12'},s:'A Zn–Cu voltaic cell is to be recharged (run as an electrolytic cell). What is the smallest voltage the power supply must give?'},{k:'prod',v:{s:'1'},s:'Brine (concentrated NaCl solution) is electrolysed. What forms at each electrode?'},{k:'prod',v:{s:'0'},s:'Molten sodium chloride is electrolysed. What forms at each electrode?'},{k:'plate',v:{m:'0',I:'2.0',t:'30'},s:'(Extension) A key is silver-plated with a current of 2.0 A for 30 minutes. What mass of silver is deposited?'}];
let exk='min';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const sel=(k,o)=>`<select data-v="${k}">${o.map(([a,b])=>`<option value="${a}"${String(v[k])===String(a)?' selected':''}>${b}</option>`).join('')}</select>`,inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='min')h=`<label>Half-cell 1${sel('a',POT.map((p,i)=>[i,`${p[0]} (${p[1]>=0?'+':''}${p[1]} V)`]))}</label><label>Half-cell 2${sel('b',POT.map((p,i)=>[i,`${p[0]} (${p[1]>=0?'+':''}${p[1]} V)`]))}</label>`;
 if(exk==='prod')h=`<label>Set-up${sel('s',SET.map((s,i)=>[i,s.n]))}</label>`;
 if(exk==='plate')h=`<label>Metal${sel('m',PLM.map((p,i)=>[i,p[0]]))}</label>`+inp('I','Current (A)')+inp('t','Time (minutes)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[];let r=null;
 if(exk==='min'){const a=POT[+v.a],b=POT[+v.b];if(+v.a===+v.b)bad.push('b');else{const cat=a[1]>b[1]?a:b,an=cat===a?b:a;r={cat,an,E:cat[1]-an[1]}}}
 if(exk==='prod')r={S:SET[+v.s]};
 if(exk==='plate'){const I=num(v.I),t=num(v.t),p=PLM[+v.m];if(!(I>0))bad.push('I');if(!(t>0))bad.push('t');if(!bad.length){const q=I*t*60,ne=q/F;r={p,I,t,q,ne,nm:ne/p[2],m:ne/p[2]*p[1]}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Choose two different half-cells, or type positive numbers.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';if(ex.story){$('#exText').innerHTML=ex.story;return r}
 $('#exText').innerHTML=exk==='min'?`A voltaic cell is made from ${r.cat[0]} and ${r.an[0]}. What minimum voltage reverses it?`:exk==='prod'?`${r.S.n} is electrolysed. What forms at each electrode?`:`Plate ${r.p[0].split(',')[0]} with ${ex.v.I} A for ${ex.v.t} min. What mass is deposited?`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v;
 if(exk==='min'){const S=[{title:'Solve it in the lab',html:'<p>As a voltaic cell, the half-cell with the higher reduction potential is the cathode.</p>'+calc(`E°cell = E°cathode − E°anode\nE°cell = ${r.cat[1]} − (${r.an[1]}) = ${fx(r.E,2)} V`)}];
  const zc=r.cat[0]==='Cu²⁺/Cu'&&r.an[0]==='Zn²⁺/Zn';if(zc)S.push({el:'#cV',title:'In the lab',html:'<p>Turn the power supply up past 1.10 V and watch the electrons change direction.</p>',onShow:()=>{go('cell');CL.V=0.5;$('#cV').value=0.5;clUI()},wait:()=>CL.V>1.105,doIt:()=>{CL.V=1.5;$('#cV').value=1.5;clUI()},done:'Electrolytic: the reaction runs backwards.'});
  S.push({title:'Your answer',html:calc(`more than ${fx(r.E,2)} V`)+'<p>The supply must push harder than the cell pushes back.</p>'});return S}
 if(exk==='prod'){const S_=r.S,i=+v.s;return [{title:'Solve it in the lab',html:'<p>Reduction at the cathode (−), oxidation at the anode (+). In water, decide whether the ion or water reacts more easily.</p>',onShow:()=>{go('elec');EL.s=i;$('#eS').value=i;EL.t=0;EL.run=true;elUI()}},{el:'#eHalf',title:'Cathode',html:calc(S_.ch)+`<p>Product: <b>${S_.c}</b>.</p>`},{el:'#eHalf',title:'Anode',html:calc(S_.ah)+`<p>Product: <b>${S_.a}</b>.</p>`},{title:'Your answer',html:`<p>${S_.m}</p>`}]}
 return [{title:'(Extension) Faraday’s law',html:calc('charge Q = I × t\nmol e⁻ = Q ÷ F   (F = 96 485 C/mol)\nmol metal = mol e⁻ ÷ n\nmass = mol × M')},{title:'Charge',html:calc(`Q = ${v.I} A × ${v.t} × 60 s = ${sf(r.q,4)} C`)},{title:'Moles',html:calc(`mol e⁻ = ${sf(r.q,4)} ÷ 96 485 = ${sf(r.ne,3)} mol\nmol metal = ${sf(r.ne,3)} ÷ ${r.p[2]} = ${sf(r.nm,3)} mol`)},{title:'Mass',html:calc(`m = ${sf(r.nm,3)} × ${r.p[1]} g/mol = ${sf(r.m,3)} g`)},{title:'Your answer',html:calc(`${sf(r.m,3)} g`)+'<p>Double the current or the time and the mass doubles.</p>'}]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{let a,b;do{a=pick(POT);b=pick(POT)}while(a===b);const cat=a[1]>b[1]?a:b,an=cat===a?b:a,E=cat[1]-an[1];return [`What minimum voltage would reverse a voltaic cell made of ${a[0]} and ${b[0]}?`,uniq(E,[cat[1]+an[1],E/2,Math.abs(cat[1])],' V',x=>fx(x,2)),0,`E°cell = ${cat[1]} − (${an[1]}) = ${fx(E,2)} V; the supply must give more than this.`]},
 ()=>{const S=pick(SET);return [`${S.n}: what forms at the cathode?`,[S.c,...['Cl₂ gas','O₂ gas','Na (liquid metal)','H₂ gas','pure Cu'].filter(x=>x!==S.c&&x!==S.a)].slice(0,4),0,`Cathode (reduction): ${S.ch}.`]},
 ()=>pick([
  ['In every cell, oxidation happens at the…',['anode','cathode','salt bridge','power supply'],0,'An Ox and Red Cat: anode = oxidation, cathode = reduction.'],
  ['In an electrolytic cell the anode is connected to the…',['positive terminal','negative terminal','salt bridge','ground'],0,'The supply pulls electrons out of the anode, so it is positive.'],
  ['Electrolysis of water gives hydrogen and oxygen in a volume ratio of…',['2 : 1','1 : 1','1 : 2','4 : 1'],0,'2H₂O → 2H₂ + O₂.'],
  ['Why does electrolysis of brine give H₂, not Na, at the cathode?',['Water is reduced more easily than Na⁺','Na⁺ is not attracted to the cathode','Sodium dissolves in the electrode','Chlorine reacts with sodium'],0,'E° for water (−0.83 V) is far less negative than for Na⁺ (−2.71 V).'],
  ['To silver-plate a spoon, the spoon must be the…',['cathode','anode','electrolyte','salt bridge'],0,'Ag⁺ is reduced to silver on the cathode.'],
  ['How is aluminium produced from its ore?',['Electrolysis of molten aluminium oxide (Hall–Héroult)','Heating the ore with carbon','Dissolving the ore in water','Distillation'],0,'Aluminium is too reactive to be made by carbon reduction.'],
  ['A voltaic cell converts…',['chemical energy into electrical energy','electrical energy into chemical energy','heat into electricity','light into chemical energy'],0,'An electrolytic cell does the opposite.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='cell')drawCC();if(tab==='elec')drawEC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='cell'&&t-(loop.c||0)>40){loop.c=t;if(CL.run){const net=E0-CL.V,rate=net*0.004*dt;CL.zn=clamp(CL.zn-rate*65.38/63.55,5,35);CL.cu=clamp(CL.cu+rate,5,35);if(Math.abs(net)>0.01&&t-(loop.u||0)>400){loop.u=t;$('#cZn').textContent=fx(CL.zn,3)+' g';$('#cCu').textContent=fx(CL.cu,3)+' g'}}drawCC()}
 if(tab==='elec'){if(EL.run){EL.t+=dt*60;if(t-(loop.e||0)>250){loop.e=t;elUI()}}if(t-(loop.d||0)>40){loop.d=t;drawEC()}}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'electrolysis',wrap:$('#cc').parentElement,stage:$('#cc'),bar:$('#cBar'),max:3,parts:()=>{const G=CG;if(!G)return [];const c=$('#cc').getBoundingClientRect();return [
 {id:'zn',name:'Zinc half-cell',what:'Zn in Zn²⁺ solution. Anode in the voltaic cell, cathode when the supply wins.',hint:'The left beaker.',q:'Where is the zinc half-cell?',x:G.b1+G.bw/2,y:G.by+G.bh/2,boxes:[[G.b1,G.by-G.up,G.b1+G.bw,G.by+G.bh]]},
 {id:'cu',name:'Copper half-cell',what:'Cu in Cu²⁺ solution (blue). Cathode in the voltaic cell, anode when reversed.',hint:'The right beaker.',q:'Where is the copper half-cell?',x:G.b2+G.bw/2,y:G.by+G.bh/2,boxes:[[G.b2,G.by-G.up,G.b2+G.bw,G.by+G.bh]]},
 {id:'ps',name:'Power supply',what:'Pushes electrons against the cell. Above 1.10 V it reverses the reaction.',hint:'The box on the wire.',q:'What can reverse the cell?',x:c.width/2,y:G.wy,boxes:[[c.width/2-44,G.wy-26,c.width/2+44,G.wy+26]]}]}})}
readColors();clUI();elUI();setExK('min');nextQ();themeLabel();requestAnimationFrame(loop);
