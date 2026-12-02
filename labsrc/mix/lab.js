/* =========================================================
   SEPARATING A MIXTURE
   ========================================================= */
const SP={m:{sand:10.0,salt:5.0,iron:3.0},iron:true,water:false,filtered:false,salt:'mix',wcol:false,anim:null,show:'mix',log:[],rec:{}};
const grains=[];for(let i=0;i<220;i++)grains.push([Math.random(),Math.random(),Math.random()]);
function spNew(){const r=x=>+(x*(0.8+Math.random()*.4)).toFixed(1);SP.m={sand:r(10),salt:r(5),iron:r(3)};SP.iron=true;SP.water=false;SP.filtered=false;SP.salt='mix';SP.wcol=false;SP.show='mix';SP.log=[];SP.rec={};SP.anim=null;sUI()}
function spDo(t,quiet){let ok=true,msg='';
 if(t==='mag'){if(!SP.iron){ok=false;msg='There is no iron left to pull out.'}else if(SP.filtered){ok=false;msg='The iron is mixed in with the sand on the filter paper now. Hold the magnet over the residue… (start again and use the magnet first to keep it simple).'}else{SP.iron=false;SP.rec.iron=SP.m.iron;msg=`<b>Magnet:</b> iron is magnetic, sand and salt are not. ${fx(SP.m.iron,1)} g of iron filings recovered.`}}
 if(t==='water'){if(SP.water){ok=false;msg='Water is already added.'}else{SP.water=true;SP.salt='dissolved';msg='<b>Water and stir:</b> the salt dissolves (it is soluble). Sand does not dissolve'+(SP.iron?', nor does iron':'')+'. Now the salt is in a solution.'}}
 if(t==='filt'){if(!SP.water){ok=false;msg='Filtering a dry mixture does nothing: salt and sand would both stay on the paper. Dissolve the salt first.'}else if(SP.filtered){ok=false;msg='Already filtered.'}else{SP.filtered=true;SP.rec.sand=SP.m.sand+(SP.iron?SP.m.iron:0);msg=`<b>Filter:</b> the sand${SP.iron?' and iron':''} cannot pass through the paper (residue, ${fx(SP.rec.sand,1)} g after drying${SP.iron?': still mixed!':''}). The salt solution passes through (filtrate).`;if(SP.iron){SP.ironInSand=true;SP.iron=false}}}
 if(t==='evap'||t==='dist'){if(!SP.filtered){ok=false;msg=SP.water?'Filter out the sand first, or the sand will end up in the salt.':'There is nothing to evaporate yet: there is no solution.'}else if(SP.salt==='solid'){ok=false;msg='The salt is already recovered.'}else{SP.salt='solid';SP.rec.salt=SP.m.salt;if(t==='dist'){SP.wcol=true;msg=`<b>Distil:</b> the water boils at 100 °C, the vapour cools in the condenser and drips into the flask as pure water. ${fx(SP.m.salt,1)} g of salt is left behind.`}else msg=`<b>Evaporate:</b> the water leaves as vapour and the salt crystallises: ${fx(SP.m.salt,1)} g recovered (the water is lost to the air; distil to keep it).`}}
 if(ok){SP.show=t;SP.log.push(t);SP.anim=quiet?null:performance.now()}SP.msg=(ok?'':'<b>Not yet.</b> ')+msg;sUI()}
$$('[data-tech]').forEach(b=>b.onclick=()=>spDo(b.dataset.tech));$('#sReset').onclick=spNew;
const TN={mag:'magnet',water:'add water and stir',filt:'filter',evap:'evaporate',dist:'distil'};
function sUI(){const R=SP.rec,tot=SP.m.sand+SP.m.salt+SP.m.iron,got=(R.iron||0)+(R.sand||0)+(R.salt||0),done=R.salt!=null&&R.sand!=null;
 $('#sMsg').innerHTML=SP.msg||`Original mixture: ${fx(SP.m.sand,1)} g sand + ${fx(SP.m.salt,1)} g salt + ${fx(SP.m.iron,1)} g iron = <b>${fx(tot,1)} g</b>. Choose a technique.`;
 $('#sRec').innerHTML=`<div>iron filings: <b>${R.iron!=null?fx(R.iron,1)+' g':'–'}</b></div><div>sand: <b>${R.sand!=null?fx(R.sand,1)+' g'+(SP.ironInSand?' (with iron mixed in)':''):'–'}</b></div><div>salt: <b>${R.salt!=null?fx(R.salt,1)+' g':'–'}</b></div><div style="margin-top:4px">total: <b>${fx(got,1)} of ${fx(tot,1)} g</b>${done?(Math.abs(got-tot)<.05?' ✓ mass is conserved':''):''}</div>`+(done?`<div style="margin-top:4px">percent by mass: sand ${fx(SP.m.sand/tot*100,1)} %, salt ${fx(SP.m.salt/tot*100,1)} %, iron ${fx(SP.m.iron/tot*100,1)} %</div>`:'');
 $('#sLog').innerHTML=SP.log.map(t=>`<li>${TN[t]}</li>`).join('')||'<li style="list-style:none;margin-left:-18px">none yet</li>';drawSC()}
let SG=null;
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const t=performance.now(),k=SP.anim?clamp((t-SP.anim)/1800,0,1):1,show=SP.show,wide=w>600;
 const cx=w>600?w*.4:w*.5,base=h*.8,bw=Math.min(150,w*.28),bh=Math.min(130,h*.4);SG={cx,base,bw,bh};
 const beaker=(x,y,ww,hh,water)=>{if(water){X.fillStyle=alpha(C.fill,.22);X.fillRect(x-ww/2,y-hh*.8,ww,hh*.8)}X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(x-ww/2,y-hh);X.lineTo(x-ww/2,y);X.lineTo(x+ww/2,y);X.lineTo(x+ww/2,y-hh);X.stroke()};
 const pile=(x,y,ww,list)=>{let i=0;list.forEach(([n,col,sz])=>{for(let j=0;j<n;j++){const g=grains[i++%220];X.fillStyle=col;const px=x-ww/2+4+g[0]*(ww-8),py=y-3-g[1]*Math.min(30,ww*.18);X.fillRect(px,py,sz,sz)}})};
 const flame=(x,y)=>{X.fillStyle='rgba(80,140,255,.7)';X.beginPath();X.moveTo(x-8,y);X.quadraticCurveTo(x+Math.sin(t/90)*3,y-30,x+8,y);X.fill();X.fillStyle=C.muted;X.fillRect(x-7,y,14,30)};
 const steam=(x,y)=>{for(let i=0;i<3;i++){const ph=(t/900+i/3)%1;X.strokeStyle=alpha(C.muted,.6*(1-ph));X.lineWidth=3;X.beginPath();for(let s=0;s<6;s++){const yy=y-ph*40-s*5,xx=x-12+i*12+Math.sin(t/300+s+i)*3;s?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}};
 const SAND='#D9B66A',SALT='#F2F2EE',IRON='#4A4E55';
 const SC=clamp(Math.min(w*.62/360,h/320),1,2.1);X.save();X.translate(cx,base);X.scale(SC,SC);X.translate(-cx,-base);
 if(show==='mix'||show==='mag'||show==='water'){beaker(cx,base,bw,bh,SP.water);const list=[[110,SAND,4]];if(!SP.water)list.push([55,SALT,4]);if(SP.iron||(show==='mag'&&k<1))list.push([40,IRON,3]);
  if(show==='mag'&&k<1){pile(cx,base,bw,[[110,SAND,4],[SP.water?0:55,SALT,4]]);const my=base-bh-60+(1-Math.abs(k*2-1))*40;X.fillStyle=C.rose;X.fillRect(cx-36,my,30,22);X.fillStyle=C.solid;X.fillRect(cx+6,my,30,22);X.fillStyle=C.muted;X.fillRect(cx-36,my-14,72,14);for(let i=0;i<40;i++){const g=grains[i],p=Math.min(1,k*1.6);X.fillStyle=IRON;X.fillRect(cx-bw/2+4+g[0]*(bw-8)+(cx-(cx-bw/2+4+g[0]*(bw-8)))*p*.7,base-3-g[1]*20+(my+28-(base-3-g[1]*20))*p,3,3)}}
  else pile(cx,base,bw,list);
  if(SP.water){for(let i=0;i<40;i++){const g=grains[i+50];X.fillStyle=alpha(C.accent,.5);X.beginPath();X.arc(cx-bw/2+6+g[0]*(bw-12),base-bh*.75+g[1]*bh*.5,1.6,0,7);X.fill()}txt(X,'salt dissolved',cx,base-bh*.85,C.muted,11,'center')}
  txt(X,SP.water?'sand at the bottom, salt in the water':'sand + salt'+(SP.iron?' + iron':''),cx,base+20,C.ink,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}
 if(show==='filt'){const fy=base-bh-30;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(cx-60,fy-60);X.lineTo(cx,fy);X.lineTo(cx+60,fy-60);X.moveTo(cx-6,fy);X.lineTo(cx-6,fy+30);X.moveTo(cx+6,fy);X.lineTo(cx+6,fy+30);X.stroke();X.fillStyle='#F4F4EE';X.beginPath();X.moveTo(cx-52,fy-56);X.lineTo(cx,fy-4);X.lineTo(cx+52,fy-56);X.closePath();X.fill();
  pile(cx,fy-14,50,[[90,SAND,4],[SP.ironInSand?40:0,IRON,3]]);txt(X,'residue',cx+70,fy-30,C.muted,11);beaker(cx,base,bw,bh*.8,true);const dy=fy+30+((t/400)%1)*(base-bh*.6-fy-30);X.fillStyle=alpha(C.fill,.8);X.beginPath();X.arc(cx,dy,3,0,7);X.fill();txt(X,'filtrate: salt water',cx,base+20,C.ink,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}
 if(show==='evap'){const dy=base-40;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.ellipse(cx,dy,70,20,0,0,Math.PI);X.stroke();X.fillStyle=alpha(C.fill,.25*(1-k));X.beginPath();X.ellipse(cx,dy,64*(1-k*.3),14*(1-k*.3),0,0,Math.PI);X.fill();pile(cx,dy+12,90*k+10,[[Math.round(70*k),SALT,4]]);flame(cx,dy+44);if(k<1)steam(cx,dy-10);txt(X,k<1?'water evaporating':'salt crystals',cx,base+40,C.ink,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}
 if(show==='dist'){const fx_=cx-110,fy=base-50;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.arc(fx_,fy,34,0,7);X.stroke();X.fillStyle=alpha(C.fill,.25*(1-k));X.beginPath();X.arc(fx_,fy,30,0.2,Math.PI-.2);X.fill();X.beginPath();X.moveTo(fx_-8,fy-34);X.lineTo(fx_-8,fy-70);X.moveTo(fx_+8,fy-34);X.lineTo(fx_+8,fy-60);X.lineTo(fx_+150,fy-20);X.stroke();
  X.fillStyle=alpha(C.cold,.25);X.save();X.translate(fx_+40,fy-56);X.rotate(Math.atan2(40,142));X.fillRect(0,-10,110,20);X.restore();txt(X,'condenser (cold water)',fx_+90,fy-80,C.muted,11,'center');flame(fx_,fy+40);txt(X,'100 °C',fx_-8,fy-76,C.bad,11,'center','alphabetic',700);
  beaker(fx_+160,base,60,60,false);X.fillStyle=alpha(C.fill,.4);X.fillRect(fx_+131,base-50*k,58,50*k);if(k<1){const dy=fy-18+((t/300)%1)*30;X.fillStyle=C.fill;X.beginPath();X.arc(fx_+152,dy,3,0,7);X.fill()}
  pile(fx_,fy+24,40,[[Math.round(40*k),SALT,3]]);txt(X,'pure water',fx_+160,base+18,C.ink,12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}
 X.restore();
 // recovered shelf
 if(!wide)return;const items=[['iron',SP.rec.iron,IRON],['sand',SP.rec.sand,SAND],['salt',SP.rec.salt,SALT]].concat(SP.wcol?[['water',null,C.fill]]:[]);const sx0=wide?w*.74:w*.08,sy0=wide?h*.12:h*.06;
 txt(X,'Recovered',sx0,sy0,C.ink,13,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');items.forEach(([n,m,col],i)=>{const y=sy0+16+i*52;X.fillStyle=C.surface;X.strokeStyle=C.line;X.lineWidth=1.5;rrect(X,sx0,y,wide?w*.22:110,44,8);X.fill();X.stroke();if(m!=null||n==='water'){X.fillStyle=col;X.beginPath();X.arc(sx0+20,y+22,10,0,7);X.fill();X.strokeStyle=alpha(C.ink,.3);X.stroke()}txt(X,n,sx0+38,y+19,C.ink,12,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,m!=null?fx(m,1)+' g':n==='water'?'collected':'–',sx0+38,y+36,C.muted,12,'left')})}

/* =========================================================
   CHROMATOGRAPHY
   ========================================================= */
const DYES={y:['#E8C22E',0.82],r:['#D9364A',0.55],b:['#2F6BD8',0.30],g:['#2EA05A',0.68],p:['#8A3FB5',0.18]};
const INKS=[['black',['p','b','r','y']],['red',['r']],['blue',['b']],['green',['b','y']],['unknown',['b','r']]];
const CH={t:0,run:false,sel:null,spots:[]};
$('#cGo').onclick=()=>{if(CH.t>=1)CH.t=0;CH.run=true;chUI()};$('#cReset').onclick=()=>{CH.t=0;CH.run=false;CH.sel=null;chUI()};
function chUI(){const done=CH.t>=1;$('#cGo').textContent=CH.run?'Running…':done?'Run again':'Run the solvent';
 $('#cTbl').innerHTML=done?INKS.map(([n,ds])=>`<div><b>${n}</b>: ${ds.map(d=>`<span style="color:${DYES[d][0]};font-weight:800">●</span> ${DYES[d][1].toFixed(2)}`).join('  ')}</div>`).join(''):'Run the solvent first.';
 $('#cMsg').innerHTML=CH.sel?`<b>${CH.sel.ink} ink, ${CH.sel.col} dye:</b> spot moved ${fx(CH.sel.d,1)} cm, solvent front ${fx(CH.sel.f,1)} cm. Rf = ${fx(CH.sel.d,1)} ÷ ${fx(CH.sel.f,1)} = <b>${fx(CH.sel.d/CH.sel.f,2)}</b>.`:done?'<b>Black ink splits into four dyes:</b> it is a mixture. Dyes that stick less to the paper and dissolve better in the solvent travel further (bigger Rf). The unknown matches the blue and red dyes.':'Pencil line at the bottom, ink spots on it, solvent below the line. Press <b>Run the solvent</b>.';drawCC()}
let CG=null;
function drawCC(){const c=$('#cc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const pw=Math.min(w-80,520),px=(w-pw)/2,py=24,ph=h-70,start=py+ph-50,frontMax=py+30,sf_=start-(start-frontMax)*CH.t,cm=(start-frontMax)/10;CG={px,pw,start,cm,sf_};
 X.fillStyle=alpha(C.fill,.18);X.fillRect(px-20,py+ph-30,pw+40,30);X.strokeStyle=C.ink;X.lineWidth=2;X.strokeRect(px-24,py+ph-70,pw+48,70);
 X.fillStyle='#F7F5EC';X.fillRect(px,py,pw,ph-10);X.fillStyle=alpha(C.fill,.12);X.fillRect(px,sf_,pw,py+ph-10-sf_);
 X.strokeStyle='#888';X.lineWidth=1;X.beginPath();X.moveTo(px+6,start);X.lineTo(px+pw-6,start);X.stroke();txt(X,'pencil line',px+pw-8,start+14,'#666',11,'right');
 if(CH.t>0){X.setLineDash([4,3]);X.strokeStyle=C.fill;X.lineWidth=1.5;X.beginPath();X.moveTo(px,sf_);X.lineTo(px+pw,sf_);X.stroke();X.setLineDash([]);txt(X,'solvent front',px+pw-8,sf_-5,C.fill,11,'right','alphabetic',600)}
 CH.spots=[];const gap=pw/(INKS.length+1);INKS.forEach(([n,ds],i)=>{const x=px+gap*(i+1);txt(X,n,x,start+30,'#333',12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
  if(CH.t===0){X.fillStyle=n==='black'?'#222':n==='unknown'?'#5A2F8A':DYES[ds[0]][0];if(n==='green')X.fillStyle=DYES.g[0];X.beginPath();X.arc(x,start,7,0,7);X.fill();return}
  ds.forEach(d=>{const y=start-(start-sf_)*DYES[d][1];X.fillStyle=alpha(DYES[d][0],.85);X.beginPath();X.ellipse(x,y,9,6+CH.t*2,0,0,7);X.fill();CH.spots.push({x,y,ink:n,col:{y:'yellow',r:'red',b:'blue',g:'green',p:'purple'}[d],d:(start-y)/cm,f:(start-sf_)/cm})})});
 if(CH.sel&&CH.t>=1){const s=CH.sel,x=s.x+22;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(x,start);X.lineTo(x,s.y);X.moveTo(x-4,s.y);X.lineTo(x+4,s.y);X.moveTo(x-4,start);X.lineTo(x+4,start);X.stroke();txt(X,fx(s.d,1)+' cm',x+6,(start+s.y)/2,C.ink,11,'left','alphabetic',700);
  X.strokeStyle=C.fill;X.beginPath();X.moveTo(px+12,start);X.lineTo(px+12,sf_);X.stroke();txt(X,fx(s.f,1)+' cm',px+16,(start+sf_)/2,C.fill,11,'left','alphabetic',700)}}
$('#cc').addEventListener('click',e=>{if(CH.t<1)return;const r=$('#cc').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=20;CH.spots.forEach(s=>{const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s}});if(best){CH.sel=best;chUI()}});

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'rf',v:{d:'3.6',f:'8.0'},s:'A red dye moves 3.6 cm while the solvent moves 8.0 cm. What is its Rf value?'},{k:'cons',v:{find:'p',r1:'10.00',p1:'9.26',r2:'',p2:''},s:'10.00 g of mercury(II) oxide is heated and decomposes into 9.26 g of mercury and oxygen gas. What mass of oxygen forms?'},
 {k:'pct',v:{part:'8.44',whole:'20.00'},s:'A 20.00 g sample of sucrose contains 8.44 g of carbon. What is the percent by mass of carbon?'},{k:'cons',v:{find:'p',r1:'110.3',p1:'8.2',r2:'',p2:''},s:'10.3 g of aluminum and 100.0 g of bromine (110.3 g in all) are mixed. After the reaction 8.2 g of bromine is left over. What mass of aluminum bromide formed?'}];
let exk='rf';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='rf')h=inp('d','Distance moved by the dye (cm)')+inp('f','Distance moved by the solvent (cm)');
 if(exk==='cons')h=`<label>Find<select data-v="find"><option value="p"${v.find==='p'?' selected':''}>a product mass</option><option value="r"${v.find==='r'?' selected':''}>a reactant mass</option></select></label>`+(v.find==='p'?inp('r1','Total mass of reactants (g)')+inp('p1','Known product mass (g)'):inp('r1','Known reactant mass (g)')+inp('p2','Total mass of products (g)'));
 if(exk==='pct')h=inp('part','Mass of the element or part (g)')+inp('whole','Mass of the whole sample (g)');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],P=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='rf'){const d=P('d'),f=P('f');if(!bad.length&&d>f)bad.push('d');if(!bad.length)r={X:d/f}}
 if(exk==='cons'){if(v.find==='p'){const a=P('r1'),b=P('p1');if(!bad.length&&b>=a)bad.push('p1');if(!bad.length)r={X:a-b}}else{const a=P('r1'),b=P('p2');if(!bad.length&&a>=b)bad.push('r1');if(!bad.length)r={X:b-a}}}
 if(exk==='pct'){const a=P('part'),b=P('whole');if(!bad.length&&a>b)bad.push('part');if(!bad.length)r={X:a/b*100}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type positive numbers in the red boxes (a part cannot be bigger than the whole).';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='rf'?`A dye moves ${v.d} cm and the solvent ${v.f} cm. Find Rf.`:exk==='cons'?(v.find==='p'?`${v.r1} g of reactants give ${v.p1} g of one product. Find the mass of the other product.`:`${v.r1} g of one reactant gives ${v.p2} g of product. Find the mass of the other reactant.`):`${v.part} g of a ${v.whole} g sample is one element. Find its percent by mass.`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v;
 if(exk==='rf'){const m=Object.entries(DYES).reduce((b,[k,d])=>Math.abs(d[1]-r.X)<Math.abs(b[1][1]-r.X)?[k,d]:b,['y',DYES.y]);return [{title:'Solve it in the lab',html:calc('Rf = distance moved by the dye ÷ distance moved by the solvent')+'<p>Both distances are measured from the pencil line.</p>'},{el:'#cc',title:'In the lab',html:'<p>The lab runs a chromatogram. Tap any spot to see its distances.</p>',onShow:()=>{go('chrom');CH.t=1;CH.run=false;CH.sel=null;chUI()}},{title:'Substitute',html:calc(`Rf = ${v.d} ÷ ${v.f} = ${fx(r.X,2)}`)},{title:'Your answer',html:calc(`Rf = ${fx(r.X,2)}`)+'<p>Rf has no unit and is always between 0 and 1.</p>'}]}
 const dp=Math.min(...[v.r1,v.p1,v.p2].filter(x=>x!=null&&x!=='').map(x=>(String(x).split('.')[1]||'').length));if(exk==='cons')return [{title:'Law of conservation of mass',html:'<p>Mass is neither created nor destroyed in a chemical reaction:</p>'+calc('mass of reactants = mass of products')},{title:'Substitute',html:calc(v.find==='p'?`${v.r1} g = ${v.p1} g + m\nm = ${v.r1} − ${v.p1} = ${fx(r.X,dp)} g`:`${v.r1} g + m = ${v.p2} g\nm = ${v.p2} − ${v.r1} = ${fx(r.X,dp)} g`)},{title:'Your answer',html:calc(`${fx(r.X,dp)} g`)}];
 return [{title:'Percent by mass',html:calc('percent by mass = mass of part ÷ mass of whole × 100')},{title:'Substitute',html:calc(`${v.part} ÷ ${v.whole} × 100 = ${fx(r.X,2)} %`)},{title:'Your answer',html:calc(`${fx(r.X,2)} %`)+'<p>Law of definite proportions: every sample of the same compound has the same percent by mass, whatever its size.</p>'}]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const CLS=[['Iron (Fe)','element'],['Oxygen gas (O₂)','element'],['Mercury','element'],['Water (H₂O)','compound'],['Table salt (NaCl)','compound'],['Sugar (sucrose)','compound'],['Carbon dioxide','compound'],['Salt water','homogeneous mixture'],['Air','homogeneous mixture'],['Brass','homogeneous mixture'],['Vinegar','homogeneous mixture'],['Sand and water','heterogeneous mixture'],['Granite','heterogeneous mixture'],['Salad dressing (oil and vinegar)','heterogeneous mixture'],['Sand, salt and iron filings','heterogeneous mixture']];
const GEN=[
 ()=>{const q=pick(CLS);return [`Classify: ${q[0]}.`,[q[1],...['element','compound','homogeneous mixture','heterogeneous mixture'].filter(x=>x!==q[1])],0,{element:'One kind of atom only.',compound:'Two or more elements chemically combined in a fixed ratio.','homogeneous mixture':'A mixture that is the same throughout (a solution).','heterogeneous mixture':'A mixture you can see is not the same throughout.'}[q[1]]]},
 ()=>{const q=pick([['iron filings from sand','a magnet'],['sand from salt water','filtration'],['salt from salt water','evaporation (crystallization)'],['pure water from sea water','distillation'],['the dyes in black ink','chromatography'],['iodine from sand (iodine sublimes)','sublimation']]);return [`Which technique separates ${q[0]}?`,[q[1],...['a magnet','filtration','evaporation (crystallization)','distillation','chromatography','sublimation'].filter(x=>x!==q[1]).sort(()=>Math.random()-.5)].slice(0,4),0,`${q[1][0].toUpperCase()+q[1].slice(1)} uses a physical property that differs between the parts.`]},
 ()=>{const d=+(1+Math.random()*6).toFixed(1),f=+(d+1+Math.random()*4).toFixed(1);return [`A spot moves ${d} cm and the solvent ${f} cm. What is the Rf value?`,uniq(d/f,[f/d,f-d,d/(f+d)],'',x=>fx(x,2)),0,`Rf = ${d} ÷ ${f} = ${fx(d/f,2)}.`]},
 ()=>{const a=+(5+Math.random()*20).toFixed(2),b=+(a*(.6+Math.random()*.3)).toFixed(2);return [`${a} g of a compound decomposes into ${b} g of one product and one other product. What is the mass of the other product?`,uniq(a-b,[a+b,b,a],' g',x=>fx(x,2)),0,`Conservation of mass: ${a} − ${b} = ${fx(a-b,2)} g.`]},
 ()=>pick([
  ['Which is a chemical change?',['Iron rusting','Ice melting','Salt dissolving','Water boiling'],0,'Rusting makes a new substance (iron oxide).'],
  ['Which is an intensive property?',['Density','Mass','Volume','Length'],0,'Intensive properties do not depend on the amount of matter.'],
  ['Which is a chemical property of copper?',['It forms a green coating in moist air','It is shiny','It conducts electricity','Its density is 8.96 g/cm³'],0,'A chemical property describes how a substance reacts.'],
  ['Water decomposes into hydrogen and oxygen in a volume ratio of…',['2 : 1','1 : 1','1 : 2','8 : 1'],0,'Electrolysis of water gives twice as much hydrogen as oxygen by volume.'],
  ['H₂O and H₂O₂ show the law of…',['multiple proportions','definite proportions','conservation of mass','Charles'],0,'The same elements combine in different whole-number mass ratios to make different compounds.'],
  ['Why can filtration not separate dissolved salt from water?',['The dissolved particles pass through the paper','Salt is magnetic','Salt is heavier than water','Filter paper dissolves salt'],0,'Use evaporation or distillation instead.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='sep')drawSC();if(tab==='chrom')drawCC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='sep'&&(SP.anim&&t-SP.anim<2000||['filt','evap','dist'].includes(SP.show))&&t-(loop.p||0)>40){loop.p=t;drawSC()}
 if(tab==='chrom'&&CH.run){CH.t=Math.min(1,CH.t+dt/6);if(CH.t>=1){CH.run=false;chUI()}else drawCC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'mixtures',wrap:$('#sc').parentElement,stage:$('#sc'),bar:$('#sBar'),max:2,parts:()=>{const G=SG;if(!G)return [];const c=$('#sc').getBoundingClientRect();return [
 {id:'app',name:'Apparatus',what:'Shows the step you chose: beaker, magnet, filter funnel, evaporating dish or distillation set.',hint:'The middle of the picture.',q:'Where is the separation happening?',x:G.cx,y:G.base-G.bh/2,boxes:[[G.cx-G.bw,G.base-G.bh-80,G.cx+G.bw,G.base+24]]},
 {id:'shelf',name:'Recovered parts',what:'Each part you separate goes here with its mass. They should add up to the starting mass.',hint:'The boxes on the side.',q:'Where are the separated substances?',x:c.width*.85,y:c.height*.3,boxes:[[c.width*.72,c.height*.08,c.width-6,c.height*.62]]}]}})}
readColors();spNew();chUI();setExK('rf');nextQ();themeLabel();requestAnimationFrame(loop);
