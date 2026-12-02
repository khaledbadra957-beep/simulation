/* =========================================================
   IONS
   ========================================================= */
/* [symbol, name, charge, valence dots (atom) or null, Stock?] */
const CATS=[['Li','lithium',1,1],['Na','sodium',1,1],['K','potassium',1,1],['Mg','magnesium',2,2],['Ca','calcium',2,2],['Ba','barium',2,2],['Al','aluminum',3,3],['Zn','zinc',2,null],['Ag','silver',1,null],['Fe','iron',2,null,'iron(II)'],['Fe','iron',3,null,'iron(III)'],['Cu','copper',1,null,'copper(I)'],['Cu','copper',2,null,'copper(II)'],['Pb','lead',2,null,'lead(II)'],['NH₄','ammonium',1,null,null,true]];
/* [symbol, name, charge, valence dots, poly] */
const ANS=[['F','fluoride',-1,7],['Cl','chloride',-1,7],['Br','bromide',-1,7],['I','iodide',-1,7],['O','oxide',-2,6],['S','sulfide',-2,6],['N','nitride',-3,5],['P','phosphide',-3,5],
 ['OH','hydroxide',-1,null,true],['NO₃','nitrate',-1,null,true],['NO₂','nitrite',-1,null,true],['HCO₃','hydrogen carbonate',-1,null,true],['ClO₃','chlorate',-1,null,true],['MnO₄','permanganate',-1,null,true],['SO₄','sulfate',-2,null,true],['SO₃','sulfite',-2,null,true],['CO₃','carbonate',-2,null,true],['PO₄','phosphate',-3,null,true]];
const SUBN=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join('');
const chg=q=>(Math.abs(q)>1?Math.abs(q):'')+(q>0?'⁺':'⁻');
const supc=q=>(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻');
const gcd=(a,b)=>b?gcd(b,a%b):a;
function compound(ci,ai){const c=CATS[ci],a=ANS[ai],qc=c[2],qa=-a[2],l=qc*qa/gcd(qc,qa),nc=l/qc,na=l/qa;
 const part=(s,n,poly)=>n===1?s:(poly?`(${s})${SUBN(n)}`:s+SUBN(n));
 return {c,a,nc,na,formula:part(c[0],nc,c[5])+part(a[0],na,a[4]),name:(c[4]||c[1])+' '+a[1],e:nc*qc}}
const IB={cat:2,an:4,t:0,anim:null,done:false};
$('#iCat').innerHTML=CATS.map((c,i)=>`<option value="${i}">${c[0]}${supc(c[2])}, ${c[4]||c[1]}${c[4]?'':' ion'}</option>`).join('');
$('#iAn').innerHTML=ANS.map((a,i)=>`<option value="${i}">${a[0]}${supc(a[2])}, ${a[1]}</option>`).join('');
$('#iCat').onchange=e=>{IB.cat=+e.target.value;IB.t=0;IB.anim=null;iUI()};$('#iAn').onchange=e=>{IB.an=+e.target.value;IB.t=0;IB.anim=null;iUI()};
$('#iGo').onclick=()=>{IB.t=0;IB.anim=performance.now();IB.done=true};$('#iBack').onclick=()=>{IB.t=0;IB.anim=null;iUI()};
function iUI(){$('#iCat').value=IB.cat;$('#iAn').value=IB.an;const k=compound(IB.cat,IB.an),c=k.c,a=k.a;
 $('#iF').textContent=IB.t>=1?k.formula:'?';$('#iN').textContent=IB.t>=1?k.name:'Move the electrons first.';$('#iE').textContent=IB.t>=1?`${k.e} e⁻`:'–';$('#iQ').textContent=IB.t>=1?`${k.nc} × (+${c[2]}) + ${k.na} × (${mns(a[2])}) = 0`:'–';
 const why=c[3]?`${c[1][0].toUpperCase()+c[1].slice(1)} has ${c[3]} valence electron${c[3]>1?'s':''}: it loses ${c[3]} to reach a noble-gas configuration.`:c[5]?'Ammonium, NH₄⁺, is a polyatomic cation: it already carries a charge of 1+.':`${c[4]||c[1]}: this transition metal forms the ${c[0]}${supc(c[2])} ion${c[4]?'; the Roman numeral in the name gives the charge':''}.`;
 const why2=a[3]?`${a[0]} has ${a[3]} valence electrons: it gains ${-a[2]} to complete its octet.`:`${a[0]}${supc(a[2])} (${a[1]}) is a polyatomic ion: the whole group of atoms carries the ${-a[2]}− charge${k.na>1?', so it needs brackets':''}.`;
 $('#iMsg').innerHTML=IB.t>=1?`${why} ${why2} <b>${k.nc} ${c[0]} : ${k.na} ${a[0]}</b> makes the total charge zero.`:`${why} ${why2}`;drawIC()}
let IG=null;
function drawIC(){const c=$('#ic');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const k=compound(IB.cat,IB.an),ca=k.c,an=k.a,t=IB.t,e=t*t*(3-2*t);
 const n=k.nc+k.na,R=clamp(Math.min(w/(n*3.6),h*.13),18,46),rowY=h*.32,gap=R*3.4,tot=(n-1)*gap,x0=w/2-tot/2,pos=[];
 for(let i=0;i<k.nc;i++)pos.push({x:x0+i*gap,k:'c',i});for(let j=0;j<k.na;j++)pos.push({x:x0+(k.nc+j)*gap,k:'a',j});
 IG={rowY,R,x0,gap};
 const dotsAt=(cx,cy,r,count,start=0,col)=>{const out=[];for(let d=0;d<count;d++){const side=(d+start)%4,pair=Math.floor((d+start)/4),ang=[-Math.PI/2,0,Math.PI/2,Math.PI][side],off=(pair?6:-6)*(count+start>4||d+start>=4?1:0);out.push([cx+Math.cos(ang)*(r+9)+Math.cos(ang+Math.PI/2)*off,cy+Math.sin(ang)*(r+9)+Math.sin(ang+Math.PI/2)*off])}return out};
 const cDots=ca[2],aGet=-an[2];
 // electrons that move: each cation's dots to anions in order
 const moves=[];let ai=0,need=aGet;pos.filter(p=>p.k==='c').forEach(p=>{const ds=dotsAt(p.x,rowY,R,cDots);ds.forEach(d=>{const tgt=pos.filter(q=>q.k==='a')[ai];const ad=an[3]?dotsAt(tgt.x,rowY,R,8).slice(an[3])[aGet-need]:[tgt.x+R*.6-(aGet-need)*12+(aGet-1)*6,rowY-R-10];moves.push([d,ad]);need--;if(need===0){ai++;need=aGet}})});
 pos.forEach(p=>{const isC=p.k==='c',s=isC?ca:an,poly=isC?ca[5]:an[4],r=isC?R*(1-.25*e):R*(1+.12*e);
  X.fillStyle=alpha(isC?C.rose:C.solid,.16+.1*e);X.strokeStyle=isC?C.rose:C.solid;X.lineWidth=2.5;if(poly){rrect(X,p.x-r*1.15,rowY-r*.8,r*2.3,r*1.6,10);X.fill();X.stroke()}else{X.beginPath();X.arc(p.x,rowY,r,0,7);X.fill();X.stroke()}
  txt(X,s[0],p.x,rowY+7,C.ink,Math.max(14,R*.55),'center','alphabetic',700);
  if(e>.6){X.globalAlpha=(e-.6)/.4;txt(X,chg(s[2]),p.x+r*(poly?1.25:1.05),rowY-r*.75,isC?C.rose:C.solid,Math.max(13,R*.42),'left','alphabetic',800);if(!poly){X.strokeStyle=C.muted;X.lineWidth=1.5;X.beginPath();X.moveTo(p.x-r-14,rowY-r-8);X.lineTo(p.x-r-18,rowY-r-8);X.lineTo(p.x-r-18,rowY+r+8);X.lineTo(p.x-r-14,rowY+r+8);X.moveTo(p.x+r+14,rowY-r-8);X.lineTo(p.x+r+18,rowY-r-8);X.lineTo(p.x+r+18,rowY+r+8);X.lineTo(p.x+r+14,rowY+r+8);X.stroke()}X.globalAlpha=1}
  if(!isC&&an[3]){X.fillStyle=C.ink;dotsAt(p.x,rowY,R,an[3]).forEach(([x,y])=>{X.beginPath();X.arc(x+(R*.12*e)*Math.sign(x-p.x),y+(R*.12*e)*Math.sign(y-rowY),3.4,0,7);X.fill()})}});
 moves.forEach(([a,b])=>{const x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e-Math.sin(e*Math.PI)*R*.9;X.fillStyle=C.accent;X.beginPath();X.arc(x,y,4,0,7);X.fill()});
 txt(X,w<560?(t<1?'the metal gives electrons away':`${k.e} e⁻ moved: noble-gas ions`):t<1?(ca[3]?'electron-dot structures: the metal gives its valence electrons away':'the metal loses electrons, the nonmetal gains them'):`${k.e} electron${k.e>1?'s':''} moved: every ion now has a noble-gas configuration`,w/2,rowY-R-40,C.muted,12.5,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 // charge tiles
 const u=Math.min((w-80)/(k.e*1.05),70),ty=h*.66,tw=u*k.e,tx=w/2-tw/2,th=Math.min(34,h*.07);
 txt(X,'Charge balance',tx,ty-12,C.ink,13,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');
 for(let i=0;i<k.nc;i++){const x=tx+i*ca[2]*u;X.fillStyle=alpha(C.rose,.85);rrect(X,x+1,ty,ca[2]*u-2,th,6);X.fill();txt(X,`${ca[0]}${supc(ca[2])}`,x+ca[2]*u/2,ty+th/2+5,'#fff',Math.min(15,u*.45+6),'center','alphabetic',700)}
 for(let j=0;j<k.na;j++){const x=tx+j*(-an[2])*u;X.fillStyle=alpha(C.solid,.85);rrect(X,x+1,ty+th+6,-an[2]*u-2,th,6);X.fill();txt(X,`${an[0]}${supc(an[2])}`,x+(-an[2])*u/2,ty+th*1.5+11,'#fff',Math.min(15,u*.45+6),'center','alphabetic',700)}
 txt(X,`+${k.e}`,tx+tw+8,ty+th/2+5,C.rose,14,'left','alphabetic',700);txt(X,`−${k.e}`,tx+tw+8,ty+th*1.5+11,C.solid,14,'left','alphabetic',700);
 if(t>=1){txt(X,k.formula,w/2,ty+th*2+46,C.ink,Math.min(34,w/12),'center','alphabetic',700);txt(X,k.name,w/2,ty+th*2+70,C.muted,15,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}}

/* =========================================================
   PROPERTIES
   ========================================================= */
const LAT=[['KI',632],['KBr',671],['NaI',682],['NaBr',732],['NaCl',769],['RbF',785],['KF',808],['AgCl',910],['NaF',910],['LiF',1030],['SrCl₂',2142],['MgO',3795]];
const PP={m:'lat',hit:0,anim:null,st:'s'};
$$('[data-pm]').forEach(b=>b.onclick=()=>{PP.m=b.dataset.pm;segPick(b);PP.hit=0;PP.anim=null;pUI()});$$('[data-st]').forEach(b=>b.onclick=()=>{PP.st=b.dataset.st;segPick(b);pUI()});
$('#pAct').onclick=()=>{if(PP.m==='hit'){PP.anim=performance.now();PP.hit=0}};
function pUI(){$('#pAct').hidden=PP.m!=='hit';$('#pCondG').hidden=PP.m!=='cond';$('#pH').textContent={lat:'Lattice energy',hit:'Brittle or malleable?',cond:'Does it conduct?'}[PP.m];
 $('#pMsg').innerHTML=PP.m==='lat'?'<b>Lattice energy</b> is the energy needed to pull apart 1 mol of an ionic crystal. It is bigger when the ions are <b>smaller</b> (closer together) and have <b>bigger charges</b>. Compare NaF, NaCl, NaBr, NaI (the anion gets bigger) and MgO (2+ and 2− ions).'
  :PP.m==='hit'?'<b>Ionic crystal:</b> a blow shifts one layer, so like charges line up next to each other; they repel and the crystal splits. <b>Metal:</b> the cations sit in a sea of shared electrons; layers slide but stay held together, so the metal bends (malleable and ductile).'
  :{s:'<b>Solid NaCl does not conduct:</b> the ions are locked in the lattice and cannot move.',m:'<b>Molten NaCl conducts:</b> melting frees the ions, so they carry charge to the electrodes.',aq:'<b>Dissolved NaCl conducts:</b> in water the ions separate and move freely. Ionic compounds are electrolytes.'}[PP.st];drawPP()}
function drawPP(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const t=performance.now()/700;
 if(PP.m==='lat'){const L=70,R=20,T=24,B=40,pw=w-L-R,ph=h-T-B,bw=pw/LAT.length,sy=v=>T+ph-v/4000*ph;for(let v=0;v<=4000;v+=1000){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(v));X.lineTo(L+pw,sy(v));X.stroke();txt(X,String(v),L-6,sy(v)+4,C.muted,11,'right')}
  txt(X,'kJ/mol',6,T-8,C.ink,11.5,'left','alphabetic',600);LAT.forEach(([f,v],i)=>{const x=L+bw*i+bw*.15,ww=bw*.7,two=v>1500;X.fillStyle=two?C.rose:C.accent;rrect(X,x,sy(v),ww,sy(0)-sy(v),4);X.fill();txt(X,String(v),x+ww/2,sy(v)-6,C.ink,w<600?9:11.5,'center','alphabetic',700);txt(X,f,x+ww/2,T+ph+16,C.ink,w<600?10:13,'center','alphabetic',700)});
  txt(X,'1+ and 1− ions',L+8,T+14,C.accent,12,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'2+ and 2− (or 2+ and 1−) ions',L+8,T+30,C.rose,12,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');return}
 if(PP.m==='hit'){const k=PP.anim?clamp((performance.now()-PP.anim)/1400,0,1):PP.hit,half=w/2;
  [0,1].forEach(side=>{const ox=side*half+half*.12,cw=half*.76,n=6,s=Math.min(cw/n,(h*.58)/n),oy=Math.max(84,h*.22);txt(X,side?'Metal (electron sea)':'Ionic crystal',ox+cw/2,26,C.ink,15,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
   const shift=Math.min(1,k*2)*s,split=side===0?Math.max(0,k-.5)*2*s*.8:0;
   if(side)X.fillStyle=alpha(C.accent,.15),X.fillRect(ox-6,oy-6,n*s+12+shift,n*s+12);
   for(let r=0;r<n;r++)for(let q=0;q<n;q++){const top=r<n/2,x=ox+q*s+s/2+(top?shift:0),y=oy+r*s+s/2-(top?split:0);
    if(side===0){const plus=(r+q)%2===0;X.fillStyle=plus?C.rose:C.solid;X.beginPath();X.arc(x,y,s*.38,0,7);X.fill();txt(X,plus?'+':'−',x,y+5,'#fff',s*.4,'center','alphabetic',800)}
    else{X.fillStyle=C.brass;X.beginPath();X.arc(x,y,s*.36,0,7);X.fill();txt(X,'+',x,y+5,'#fff',s*.4,'center','alphabetic',800)}}
   if(side){for(let i=0;i<40;i++){const x=ox+((i*37+t*40)%(n*s+shift)),y=oy+((i*53+Math.sin(t+i)*20)%(n*s));X.fillStyle=C.accent;X.beginPath();X.arc(x,y,2.4,0,7);X.fill()}}
   if(k>=.5&&side===0)txt(X,'like charges meet: repel and split',ox+cw/2,oy+n*s+28,C.bad,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
   if(k>=.5&&side===1)txt(X,'layers slide, metal bends',ox+cw/2,oy+n*s+28,C.ok,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
   if(PP.anim&&k<.5){const hx=ox+cw/2-30+(1-k*2)*-60;X.fillStyle=C.muted;X.fillRect(hx-50,oy+n*s/2-34,40,16);X.fillRect(hx-34,oy+n*s/2-18,8,40)}});
  if(PP.anim&&k>=1){PP.hit=1;PP.anim=null}return}
 const bx=w*.25,bw=w*.5,by=h*.3,bh=h*.45,lv=by+bh*.18,st=PP.st,on=st!=='s';X.fillStyle=st==='aq'?alpha(C.fill,.2):st==='m'?alpha(C.hot,.15):C.surface;X.fillRect(bx,st==='s'?by+bh*.5:lv,bw,st==='s'?bh*.5:by+bh-lv);
 X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
 const e1=bx+bw*.25,e2=bx+bw*.75;X.fillStyle=C.muted;X.fillRect(e1-5,by-20,10,bh-10);X.fillRect(e2-5,by-20,10,bh-10);txt(X,'−',e1,by-26,C.solid,16,'center','alphabetic',800);txt(X,'+',e2,by-26,C.rose,16,'center','alphabetic',800);
 const bulbY=by-70;X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(e1,by-20);X.lineTo(e1,bulbY);X.lineTo(w/2-12,bulbY);X.moveTo(w/2+12,bulbY);X.lineTo(e2,bulbY);X.lineTo(e2,by-20);X.stroke();
 if(on){const g=X.createRadialGradient(w/2,bulbY-8,2,w/2,bulbY-8,50);g.addColorStop(0,'rgba(255,220,90,.9)');g.addColorStop(1,'rgba(255,220,90,0)');X.fillStyle=g;X.beginPath();X.arc(w/2,bulbY-8,50,0,7);X.fill()}
 X.fillStyle=on?'#FFE27A':C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.arc(w/2,bulbY-10,13,0,7);X.fill();X.stroke();
 for(let i=0;i<36;i++){const plus=i%2===0;let x,y;if(st==='s'){const r=Math.floor(i/9),q=i%9;x=bx+bw*.14+q*(bw*.72/8);y=by+bh*.58+r*(bh*.38/3.5)}else{const drift=(plus?1:-1)*((t*18)%(bw*.5));x=bx+12+(((i*47+drift)%(bw-24))+(bw-24))%(bw-24);y=lv+12+((i*29+Math.sin(t+i)*12)%(by+bh-lv-24)+(by+bh-lv-24))%(by+bh-lv-24)}
  X.fillStyle=plus?C.rose:C.solid;X.beginPath();X.arc(x,y,7,0,7);X.fill();txt(X,plus?'Na⁺':'Cl⁻',x,y+3,'#fff',7,'center','alphabetic',700)}
 txt(X,{s:'solid NaCl',m:'molten NaCl (above 801 °C)',aq:'NaCl dissolved in water'}[st],w/2,by+bh+24,C.ink,14,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'formula',v:{cat:'2',an:'4'},s:'Write the formula of the ionic compound formed from potassium and oxygen.'},
 {k:'formula',v:{cat:'6',an:'5'},s:'Write the formula of the ionic compound formed from aluminum and sulfur.'},
 {k:'formula',v:{cat:'4',an:'17'},s:'Write the formula of the ionic compound formed from calcium ions and phosphate ions.'},
 {k:'name',v:{cat:'10',an:'1'},s:'Name the compound FeCl₃.'},{k:'name',v:{cat:'14',an:'5'},s:'Name the compound (NH₄)₂S.'},{k:'name',v:{cat:'1',an:'8'},s:'Name the compound NaOH.'}];
let exk='formula';const ex={v:{},story:null};
function exBuild(){const v=ex.v;$('#exF').innerHTML=`<label>Cation${`<select data-v="cat">${CATS.map((c,i)=>`<option value="${i}"${+v.cat===i?' selected':''}>${c[0]}${supc(c[2])}${exk==='formula'?', '+(c[4]||c[1]):''}</option>`).join('')}</select>`}</label><label>Anion<select data-v="an">${ANS.map((a,i)=>`<option value="${i}"${+v.an===i?' selected':''}>${a[0]}${supc(a[2])}${exk==='formula'?', '+a[1]:''}</option>`).join('')}</select></label>`;
 $$('#exF [data-v]').forEach(i=>i.onchange=()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()});exUpdate()}
function exUpdate(){const k=compound(+ex.v.cat,+ex.v.an);$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 $('#exText').innerHTML=ex.story||(exk==='formula'?`Write the formula of the compound formed from ${k.c[4]||k.c[1]} ${k.c[5]?'ions':''} and ${k.a[1]} ions.`:`Name the compound ${k.formula}.`);return k}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>tourGo(exSteps(exUpdate()));
function exSteps(k){const c=k.c,a=k.a,ci=+ex.v.cat,ai=+ex.v.an,S=[];
 if(exk==='formula'){S.push({title:'Solve it in the lab',html:`<p>1. Find the charge of each ion. 2. Use the smallest numbers that make the total charge zero.</p>`});
  S.push({el:'#iCat',title:'1 · The ions',html:`<p><b>${c[0]}${supc(c[2])}</b>: ${c[3]?`group ${c[3]===3?13:c[3]}, loses ${c[3]} electron${c[3]>1?'s':''}`:c[5]?'a polyatomic cation':'its charge is given'}.<br><b>${a[0]}${supc(a[2])}</b>: ${a[3]?`group ${a[3]+10}, gains ${-a[2]}`:'a polyatomic ion'}.</p>`,onShow:()=>{go('ion');IB.cat=ci;IB.an=ai;IB.t=0;IB.anim=null;iUI()}});
  S.push({el:'#iGo',title:'2 · Move the electrons',html:'<p>Press <b>Move the electrons</b>.</p>',wait:()=>IB.t>=1,doIt:()=>{IB.t=0;IB.anim=performance.now()},done:()=>`${k.e} electrons moved.`});
  S.push({el:()=>$('#ic'),title:'3 · Balance the charges',html:calc(`${k.nc} × (+${c[2]}) = +${k.e}\n${k.na} × (${mns(a[2])}) = −${k.e}\ntotal = 0`)+(k.na>1&&a[4]||k.nc>1&&c[5]?'<p>Put brackets round a polyatomic ion when you need more than one.</p>':'')});
  S.push({title:'Your answer',html:calc(`${k.formula}   (${k.name})`)});return S}
 S.push({title:'Solve it in the lab',html:'<p>Name the cation first, then the anion.</p>'});
 S.push({title:'1 · The cation',html:c[4]?`<p>${c[1][0].toUpperCase()+c[1].slice(1)} can form more than one ion, so work out its charge from the anions and write it as a Roman numeral (Stock name).</p>`+calc(`${k.na} × (${mns(a[2])}) = −${k.e}  →  ${k.nc} ${c[0]} = +${k.e}  →  ${c[0]}${supc(c[2])}\nname: ${c[4]}`):`<p>${c[0]}${supc(c[2])}: <b>${c[1]}</b>${c[5]?' (a polyatomic cation)':'. Metals with only one ion keep their element name'}.</p>`,onShow:()=>{go('ion');IB.cat=ci;IB.an=ai;IB.t=1;IB.anim=null;iUI()}});
 S.push({title:'2 · The anion',html:a[4]?`<p>${a[0]}${supc(a[2])} is the polyatomic ion <b>${a[1]}</b>.${/ate$|ite$/.test(a[1])?' Oxyanions: -ate has one more O than -ite.':''}</p>`:`<p>A monatomic anion: the root of the element name + <b>-ide</b>: ${a[1]}.</p>`});
 S.push({title:'Your answer',html:calc(`${k.formula}: ${k.name}`)});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const ci=rint(0,CATS.length-1),ai=rint(0,ANS.length-1),k=compound(ci,ai),c=k.c,a=k.a,F=(nc,na,br)=>{const p=(sym,n,poly)=>n===1?sym:(poly&&br?`(${sym})${SUBN(n)}`:sym+SUBN(n));return p(c[0],nc,c[5])+p(a[0],na,a[4])};
  const o=[k.formula];[F(-a[2],c[2],true),F(k.na,k.nc,true),F(k.nc,k.na,false),F(1,1,true),F(k.nc*2,k.na,true)].forEach(x=>{if(!o.includes(x))o.push(x)});return [`What is the formula of ${k.name}?`,o.slice(0,4),0,`${c[0]}${supc(c[2])} and ${a[0]}${supc(a[2])}: ${k.nc} × ${c[2]} = ${k.na} × ${-a[2]}, so ${k.formula}.`]},
 ()=>{const ci=rint(0,CATS.length-1),ai=rint(0,ANS.length-1),k=compound(ci,ai),o=[k.name];const cand=[compound(ci,(ai+3)%ANS.length).name,k.c[1]+' '+k.a[1].replace(/ide$/,'ite').replace(/ate$/,'ite'),compound((ci+5)%CATS.length,ai).name];cand.forEach(x=>{if(!o.includes(x))o.push(x)});let g=0;while(o.length<4&&g++<50){const y=compound(rint(0,CATS.length-1),rint(0,ANS.length-1)).name;if(!o.includes(y))o.push(y)}return [`What is the name of ${k.formula}?`,o.slice(0,4),0,`${k.c[0]}${supc(k.c[2])} is ${k.c[4]||k.c[1]}, ${k.a[0]}${supc(k.a[2])} is ${k.a[1]}.`]},
 ()=>{const q=pick([['Mg',2,'loses 2'],['Al',3,'loses 3'],['K',1,'loses 1'],['O',-2,'gains 2'],['N',-3,'gains 3'],['Br',-1,'gains 1'],['S',-2,'gains 2'],['Ca',2,'loses 2']]);return [`What ion does ${q[0]} usually form?`,[`${q[0]}${supc(q[1])}`,`${q[0]}${supc(-q[1])}`,`${q[0]}${supc(q[1]>0?q[1]+1:q[1]-1)}`,`${q[0]}${supc(q[1]>0?(q[1]===1?2:1):(q[1]===-1?-2:-1))}`],0,`${q[0]} ${q[2]} electron${Math.abs(q[1])>1?'s':''} to reach a noble-gas configuration.`]},
 ()=>{const p=shuffle(LAT.slice()).slice(0,2);const hi=p[0][1]>p[1][1]?p[0]:p[1],lo=hi===p[0]?p[1]:p[0];if(hi[1]===lo[1])return GEN[0]();return [`Which has the larger lattice energy: ${p[0][0]} or ${p[1][0]}?`,[hi[0],lo[0],'They are equal','Lattice energy cannot be compared'],0,`${hi[0]}: ${hi[1]} kJ/mol; ${lo[0]}: ${lo[1]} kJ/mol. Smaller ions and bigger charges attract more strongly.`]},
 ()=>pick([
  ['Why does solid NaCl not conduct electricity?',['Its ions cannot move','It has no ions','Its electrons are free','It is a metal'],0,'The ions are fixed in the lattice. Melted or dissolved, they can move and carry charge.'],
  ['Why are metals good conductors?',['Their delocalised electrons move freely','Their ions move through the metal','They contain water','Their nuclei move'],0,'Electron sea model: the valence electrons are shared by all the cations and can move.'],
  ['Brass is an alloy of…',['copper and zinc','iron and carbon','copper and tin','lead and tin'],0,'Bronze is copper and tin; steel is iron and carbon.'],
  ['How many electrons does one aluminum atom lose in Al₂O₃?',['3','2','6','1'],0,'Al³⁺: 2 × 3 = 6 electrons go to 3 O atoms, 2 each.'],
  ['Which is the sulfite ion?',['SO₃²⁻','SO₄²⁻','S²⁻','HSO₄⁻'],0,'-ite has one oxygen fewer than -ate: sulfate SO₄²⁻, sulfite SO₃²⁻.'],
  ['What does the (III) in iron(III) oxide mean?',['Each iron ion has a 3+ charge','There are 3 iron atoms','There are 3 oxygen atoms','Iron is in group 3'],0,'Stock names show the charge of a metal that can form more than one ion: Fe³⁺, so Fe₂O₃.'],
  ['Why are ionic compounds brittle?',['A shift puts like charges next to each other, and they repel','Their electrons are free to move','They are made of molecules','They have low melting points'],0,'Hit an ionic crystal and the layers split along a plane.']])];

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='ion')drawIC();if(tab==='prop')drawPP()}
addEventListener('resize',drawAll);
function loop(t){if(tab==='ion'&&IB.anim){IB.t=Math.min(1,(t-IB.anim)/1600);if(IB.t>=1){IB.anim=null;iUI()}else drawIC()}if(tab==='prop'&&(PP.anim||PP.m==='cond'||PP.m==='hit')&&t-(loop.p||0)>40){loop.p=t;drawPP()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'ionic',wrap:$('#ic').parentElement,stage:$('#ic'),bar:$('#iBar'),max:3,parts:()=>{const G=IG;if(!G)return [];const c=$('#ic').getBoundingClientRect(),w=c.width,h=c.height;return [
 {id:'cat',name:'Metal atom → cation',what:'A metal atom loses its valence electrons and becomes a smaller positive ion.',hint:'The red circles.',q:'Where are the metal atoms?',x:G.x0,y:G.rowY,boxes:[[G.x0-G.R-20,G.rowY-G.R-20,G.x0+G.R+20,G.rowY+G.R+20]]},
 {id:'dots',name:'Valence electrons (dots)',what:'Electron-dot structures show only the valence electrons. They move from the metal to the nonmetal.',hint:'The small dots round the atoms.',q:'Where are the valence electrons?',x:w/2,y:G.rowY-G.R-12,boxes:[[20,G.rowY-G.R-24,w-20,G.rowY+G.R+20]]},
 {id:'tiles',name:'Charge tiles',what:'Each tile is as long as the ion’s charge. The rows must be the same length: total charge zero.',hint:'The coloured bars below the atoms.',q:'What shows the charges balancing?',x:w/2,y:h*.66+20,boxes:[[30,h*.66-20,w-30,h*.66+80]]}]}})}
readColors();iUI();pUI();setExK('formula');nextQ();themeLabel();requestAnimationFrame(loop);
