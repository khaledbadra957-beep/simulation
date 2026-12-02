/* =========================================================
   FORMULAS AND MOLAR MASS
   ========================================================= */
const NA=6.02e23;
const AM={H:1.008,He:4.003,C:12.01,N:14.01,O:16.00,F:19.00,Na:22.99,Mg:24.31,Al:26.98,Si:28.09,P:30.97,S:32.07,Cl:35.45,K:39.10,Ca:40.08,Ti:47.87,Cr:52.00,Mn:54.94,Fe:55.85,Co:58.93,Cu:63.55,Zn:65.38,Br:79.90,Ag:107.87,I:126.90,Ba:137.33,Au:196.97,Pb:207.2};
function parse(f){f=f.replace(/·/g,'.');const parts=f.split('.');const tot={};parts.forEach(p=>{let k=1;const m=p.match(/^(\d+)(.*)$/);if(m){k=+m[1];p=m[2]}const c=parseGroup(p);for(const e in c)tot[e]=(tot[e]||0)+c[e]*k});return tot}
function parseGroup(s){const st=[{}];let i=0;while(i<s.length){const ch=s[i];if(ch==='('){st.push({});i++}else if(ch===')'){i++;let n='';while(/\d/.test(s[i]||''))n+=s[i++];const g=st.pop(),k=n?+n:1;for(const e in g)st[st.length-1][e]=(st[st.length-1][e]||0)+g[e]*k}else{const m=s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);if(!m)return {};i+=m[0].length;const e=m[1],k=m[2]?+m[2]:1;st[st.length-1][e]=(st[st.length-1][e]||0)+k}}return st[0]}
const amS=e=>AM[e]<5?String(AM[e]):fx(AM[e],2);
const molar=f=>{const c=parse(f);let s=0;for(const e in c){if(!AM[e])return NaN;s+=AM[e]*c[e]}return s};
const pretty=f=>f.replace(/\d+/g,(d,i,s)=>(i===0||s[i-1]==='.'||s[i-1]==='·')?d:d.split('').map(x=>'₀₁₂₃₄₅₆₇₈₉'[+x]).join('')).replace(/\./g,'·');
const atomsPer=f=>Object.values(parse(f)).reduce((a,b)=>a+b,0);
function mmText(f){const c=parse(f);return Object.entries(c).map(([e,n])=>`${n>1?n+' × ':''}${amS(e)} (${e})`).join(' + ')+` = <b>${fx(molar(f),2)} g/mol</b>`}
const SUBS=[['C','carbon','atom'],['He','helium','atom'],['Fe','iron','atom'],['Cu','copper','atom'],['Au','gold','atom'],['Zn','zinc','atom'],['Ca','calcium','atom'],['H2O','water','molecule'],['CO2','carbon dioxide','molecule'],['NaCl','sodium chloride','formula unit'],['C12H22O11','sucrose','molecule'],['Ca(OH)2','calcium hydroxide','formula unit'],['AlCl3','aluminum chloride','formula unit'],['NaHCO3','sodium hydrogen carbonate','formula unit'],['K2CrO4','potassium chromate','formula unit']];

/* =========================================================
   TAB 1: mole map
   ========================================================= */
const MM={s:0,set:'g',lv:Math.log10(20)};
$('#mSub').innerHTML=SUBS.map((s,i)=>`<option value="${i}">${pretty(s[0])}, ${s[1]}</option>`).join('');
$('#mSub').onchange=e=>{MM.s=+e.target.value;mUI()};$('#mV').addEventListener('input',e=>{MM.lv=+e.target.value;mUI()});
$$('[data-ms]').forEach(b=>b.onclick=()=>{const st=mState();MM.set=b.dataset.ms;segPick(b);MM.lv=Math.log10(MM.set==='g'?st.g:st.n);$('#mV').min=MM.set==='g'?-2:-3;$('#mV').max=MM.set==='g'?3:1.3;mUI()});
function mState(){const s=SUBS[MM.s],M_=molar(s[0]),v=Math.pow(10,MM.lv),g=MM.set==='g'?v:v*M_,n=MM.set==='g'?v/M_:v;return {s,M:M_,g,n,P:n*NA,A:n*NA*atomsPer(s[0])}}
function mUI(){const st=mState(),s=st.s;$('#mV').value=MM.lv;$('#mVl').textContent=MM.set==='g'?'Mass':'Moles';$('#mVo').textContent=MM.set==='g'?sf(st.g)+' g':sf(st.n)+' mol';
 $('#mMM').innerHTML=`${pretty(s[0])}: ${mmText(s[0])}`;$('#mG').textContent=sf(st.g)+' g';$('#mN').textContent=sf(st.n)+' mol';$('#mPl').textContent=s[2][0].toUpperCase()+s[2].slice(1)+'s';$('#mP').textContent=sci(st.P,2);
 $('#mAl').textContent='Atoms in total';$('#mA').textContent=sci(st.A,2);drawMC()}
let MG=null;
function drawMC(){const c=$('#mc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const st=mState(),s=st.s,wide=w>640;
 const bx=wide?w*.05:w*.1,bw=wide?w*.27:w*.8,by=wide?h*.12:16,bh=wide?h*.74:h*.34;MG={bx,by,bw,bh};
 const pr=clamp(Math.cbrt(st.g)*(wide?20:12),8,bh*.3),py=by+bh*.62;X.fillStyle=s[0]==='Au'?'#D9B341':s[0]==='Cu'?'#C77B4A':s[0]==='Fe'?'#8A8F96':s[0]==='C'?'#333':s[0]==='H2O'?alpha(C.fill,.6):s[0]==='CO2'?alpha(C.muted,.25):s[0]==='K2CrO4'?'#E8C23A':'#E8E6DE';
 if(s[0]==='He'||s[0]==='CO2'){X.strokeStyle=C.muted;X.lineWidth=2;X.beginPath();X.arc(bx+bw/2,py-pr,pr,0,7);X.fill();X.stroke();txt(X,'(in a balloon)',bx+bw/2,py-pr*2-8,C.muted,11,'center')}
 else if(s[0]==='H2O'){rrect(X,bx+bw/2-pr,py-pr*1.6,pr*2,pr*1.6,6);X.fill()}else{X.beginPath();X.moveTo(bx+bw/2-pr*1.4,py);X.quadraticCurveTo(bx+bw/2,py-pr*2.2,bx+bw/2+pr*1.4,py);X.closePath();X.fill();X.strokeStyle=alpha(C.ink,.3);X.lineWidth=1;X.stroke()}
 X.fillStyle=C.line;X.fillRect(bx+bw*.15,py,bw*.7,6);X.fillStyle=C.ink;rrect(X,bx+bw*.1,py+6,bw*.8,bh*.3,8);X.fill();X.fillStyle='#CFE8C8';rrect(X,bx+bw*.25,py+bh*.08,bw*.5,bh*.15,4);X.fill();txt(X,fx(st.g,st.g<10?3:st.g<100?2:1)+' g',bx+bw/2,py+bh*.08+bh*.12,'#16351C',Math.min(22,bh*.11),'center','alphabetic',700);
 txt(X,pretty(s[0])+' · '+s[1],bx+bw/2,by,C.ink,14,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 const mx=wide?w*.38:20,mw=wide?w-mx-20:w-40,my=wide?h*.24:by+bh+40,nodeW=Math.min(150,mw*(wide?.22:.3)),nodeH=wide?72:56,gap=(mw-3*nodeW)/2,ys=wide?h*.36:my+30;
 const nodes=[['Mass',sf(st.g)+' g'],['Moles',sf(st.n)+' mol'],[s[2][0].toUpperCase()+s[2].slice(1)+'s',sci(st.P,2)]];
 nodes.forEach(([a,b],i)=>{const x=mx+i*(nodeW+gap);X.fillStyle=i===1?alpha(C.accent,.18):C.surface;X.strokeStyle=i===1?C.accent:C.line;X.lineWidth=2;rrect(X,x,ys,nodeW,nodeH,10);X.fill();X.stroke();txt(X,a,x+nodeW/2,ys+20,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');txt(X,b,x+nodeW/2,ys+(wide?54:44),C.ink,wide?19:13,'center','alphabetic',700)});
 const arr=(x1,x2,y,lab,up)=>{X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(x1,y);X.lineTo(x2,y);X.stroke();const d=Math.sign(x2-x1);X.beginPath();X.moveTo(x2,y);X.lineTo(x2-d*8,y-5);X.lineTo(x2-d*8,y+5);X.closePath();X.fillStyle=C.ink;X.fill();txt(X,lab,(x1+x2)/2,y+(up?-8:16),C.accent,wide?12:10,'center','alphabetic',700)};
 for(let i=0;i<2;i++){const x1=mx+i*(nodeW+gap)+nodeW+4,x2=x1+gap-8;arr(x1,x2,ys+nodeH*.32,wide?(i===0?`÷ ${fx(st.M,2)} g/mol`:'× 6.02 × 10²³'):'',true);arr(x2,x1,ys+nodeH*.72,wide?(i===0?`× ${fx(st.M,2)} g/mol`:'÷ 6.02 × 10²³'):'',false)}
 if(!wide){txt(X,`mass ⇄ moles: ÷ or × ${fx(st.M,2)} g/mol`,mx+mw/2,ys+nodeH+18,C.accent,11.5,'center','alphabetic',700);txt(X,'moles ⇄ particles: × or ÷ 6.02 × 10²³',mx+mw/2,ys+nodeH+34,C.accent,11.5,'center','alphabetic',700)}
 txt(X,'The mole is at the centre: always go through moles.',mx+mw/2,ys+nodeH+(wide?34:54),C.muted,12.5,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 if(s[2]!=='atom'&&wide)txt(X,`1 ${s[2]} of ${pretty(s[0])} has ${atomsPer(s[0])} atoms → ${sci(st.A,2)} atoms`,mx+mw/2,ys+nodeH+56,C.muted,12.5,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 2: hydrate
   ========================================================= */
const HYD=[['CuSO4.5H2O','copper(II) sulfate pentahydrate','CuSO4',5,'#2F7DD1','#EDEDE6'],['CoCl2.6H2O','cobalt(II) chloride hexahydrate','CoCl2',6,'#D9506E','#3A4FB8'],['MgSO4.7H2O','magnesium sulfate heptahydrate (Epsom salt)','MgSO4',7,'#F2F2F0','#E4E4DF'],['BaCl2.2H2O','barium chloride dihydrate','BaCl2',2,'#F4F4F2','#E8E8E3'],['Na2CO3.10H2O','sodium carbonate decahydrate','Na2CO3',10,'#F4F4F2','#E8E8E3']];
const HY={s:0,mh:2.5,step:0,cr:24.316,heat:0,heating:null,lost:0,data:[]};
const STEPS=['Weigh the empty crucible','Add the hydrate and weigh','Heat it','Weigh it','Heat again','Weigh again','Work out x'];
$('#hSub').innerHTML=HYD.map((s,i)=>`<option value="${i}">${pretty(s[0])}, ${s[1]}</option>`).join('');$('#hSub').onchange=e=>{HY.s=+e.target.value;hyReset()};$('#hM').addEventListener('input',e=>{HY.mh=+e.target.value;if(HY.step<2)hUI()});
function hyReset(){HY.step=0;HY.heat=0;HY.heating=null;HY.data=[];hUI()}
const waterFrac=i=>{const d=HYD[i];return d[3]*18.02/molar(d[0])};
const curMass=()=>HY.cr+HY.mh*(1-waterFrac(HY.s)*HY.heat);
function hyAct(){const s=HY.step;if(HY.heating)return;
 if(s===0){HY.data.push(['empty crucible',HY.cr]);HY.step=1}else if(s===1){HY.data.push(['crucible + hydrate',curMass()]);HY.step=2}
 else if(s===2||s===4){HY.heating={t:performance.now(),from:HY.heat,to:s===2?0.93:1};HY.step++}
 else if(s===3||s===5){HY.data.push([s===3?'after heating':'after heating again',curMass()]);HY.step++}hUI()}
$('#hNext').onclick=hyAct;$('#hHeat').onclick=()=>{if(HY.step>=6&&!HY.heating){HY.heating={t:performance.now(),from:HY.heat,to:1};HY.step=5}};$('#hReset').onclick=hyReset;
function hyAuto(){hyReset();for(let i=0;i<6;i++){if(HY.step===2||HY.step===4){HY.heat=HY.step===2?0.93:1;HY.step++}else hyAct()}hUI()}
function hUI(){const d=HYD[HY.s],D=HY.data;$('#hMo').textContent=fx(HY.mh,2)+' g';$('#hNext').textContent=HY.step<6?STEPS[HY.step]:'Done';$('#hNext').disabled=HY.step>=6||!!HY.heating;$('#hHeat').hidden=HY.step<6;$('#hM').disabled=HY.step>=2;
 let txt_='';D.forEach(([a,b])=>txt_+=`<div>${a}: <b>${fx(b,3)} g</b></div>`);
 if(D.length>=4){const mh=D[1][1]-D[0][1],ma=D[D.length-1][1]-D[0][1],mw=mh-ma,Ma=molar(d[2]),na=ma/Ma,nw=mw/18.02,x=nw/na;
  txt_+=`<div style="margin-top:6px">hydrate: ${fx(D[1][1],3)} − ${fx(D[0][1],3)} = <b>${fx(mh,3)} g</b></div><div>anhydrous ${pretty(d[2])}: <b>${fx(ma,3)} g</b></div><div>water lost: <b>${fx(mw,3)} g</b></div><div>mol ${pretty(d[2])} = ${fx(ma,3)} ÷ ${fx(Ma,2)} = ${fx(na,5)}</div><div>mol H₂O = ${fx(mw,3)} ÷ 18.02 = ${fx(nw,5)}</div><div>x = ${fx(nw,5)} ÷ ${fx(na,5)} = <b>${fx(x,2)}</b></div>`;HY.x=x}
 $('#hData').innerHTML=txt_||'No measurements yet.';
 const two=D.length>=4?Math.abs(D[D.length-1][1]-D[D.length-2][1]):null;
 $('#hMsg').innerHTML=HY.step<2?'Weigh the empty crucible first, then add the hydrate. The water in the crystals is part of the mass.':HY.heating||HY.step===3?'Heating drives the water out of the crystals as steam.':HY.step===4?'Some water may still be left. Heat again and weigh: the mass must stop changing (heating to constant mass).':HY.step===5?'Weigh it again.':
  `<b>x = ${fx(HY.x,2)} ≈ ${Math.round(HY.x)}</b>, so the formula is ${pretty(d[2])}·${Math.round(HY.x)}H₂O. ${two!=null&&two<0.002?'The last two masses agree: all the water is gone.':'The last two masses differ: heat again.'}`;drawHC()}
let HG=null;
function drawHC(){const c=$('#hc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const d=HYD[HY.s],wide=w>620,t=performance.now()/500;
 const onBal=HY.step===0||HY.step===1||(HY.step>=3&&!HY.heating&&HY.step!==4)||(HY.step===6);
 const cx=wide?w*.32:w*.3,cy=h*.42,cr=Math.min(60,w*.09),bx=wide?w*.62:w*.62,bw=Math.min(240,w*.34);HG={cx,cy,cr,bx,bw};
 // burner and tripod
 X.strokeStyle=C.muted;X.lineWidth=3;X.beginPath();X.moveTo(cx-cr*1.3,cy+cr*.55);X.lineTo(cx+cr*1.3,cy+cr*.55);X.moveTo(cx-cr*1.1,cy+cr*.55);X.lineTo(cx-cr*1.5,h-30);X.moveTo(cx+cr*1.1,cy+cr*.55);X.lineTo(cx+cr*1.5,h-30);X.stroke();
 X.fillStyle=C.muted;X.fillRect(cx-10,h-80,20,50);X.fillRect(cx-28,h-32,56,8);
 if(HY.heating){for(let i=0;i<3;i++){X.fillStyle=i===0?'rgba(80,140,255,.65)':'rgba(120,170,255,.4)';X.beginPath();X.moveTo(cx-10+i*3,h-80);X.quadraticCurveTo(cx+Math.sin(t*6+i)*4,h-80-(cy+cr*.55-(h-80))*-.0-((h-80)-(cy+cr*.6))*(0.9-i*.15),cx+10-i*3,h-80);X.fill()}}
 // crucible
 const filled=HY.step>=2,col=mix(d[4],d[5],HY.heat);X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(cx-cr,cy-cr*.4);X.lineTo(cx-cr*.7,cy+cr*.5);X.lineTo(cx+cr*.7,cy+cr*.5);X.lineTo(cx+cr,cy-cr*.4);X.closePath();X.fill();X.stroke();
 if(filled){X.fillStyle=col;X.beginPath();X.moveTo(cx-cr*.86,cy-cr*.05);X.lineTo(cx-cr*.7,cy+cr*.45);X.lineTo(cx+cr*.7,cy+cr*.45);X.lineTo(cx+cr*.86,cy-cr*.05);X.closePath();X.fill();for(let i=0;i<14;i++){X.fillStyle=alpha(C.ink,.15);X.fillRect(cx-cr*.7+((i*37)%(cr*1.4)),cy+((i*17)%(cr*.4)),4,4)}}
 if(HY.heating){for(let i=0;i<4;i++){const ph=(t*.8+i*.25)%1;X.strokeStyle=alpha(C.muted,.6*(1-ph));X.lineWidth=3;X.beginPath();for(let k=0;k<6;k++){const yy=cy-cr*.4-ph*cr*1.6-k*6,xx=cx-cr*.4+i*cr*.27+Math.sin(t*3+k+i)*4;k?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}txt(X,'steam (water leaving)',cx,cy-cr*2.2,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
 txt(X,filled?(HY.heat>.9?`anhydrous ${pretty(d[2])}`:pretty(d[0])):'empty crucible',cx,cy+cr*.55+22,C.ink,13,'center','alphabetic',700);
 // balance
 const by=h*.55;X.fillStyle=C.line;X.fillRect(bx+bw*.2,by-6,bw*.6,6);X.fillStyle=C.ink;rrect(X,bx,by,bw,70,10);X.fill();X.fillStyle='#CFE8C8';rrect(X,bx+20,by+14,bw-40,36,5);X.fill();
 txt(X,onBal&&!HY.heating?fx(HY.step===0?HY.cr:curMass(),3)+' g':'—',bx+bw/2,by+41,'#16351C',Math.min(22,bw*.12),'center','alphabetic',700);txt(X,'balance',bx+bw/2,by+86,C.muted,11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 3: stoichiometry
   ========================================================= */
/* reactants [formula, coef], products */
const RX=[{eq:'2H₂ + O₂ → 2H₂O',r:[['H2',2],['O2',1]],p:[['H2O',2]]},{eq:'N₂ + 3H₂ → 2NH₃',r:[['N2',1],['H2',3]],p:[['NH3',2]]},{eq:'P₄ + 5O₂ → P₄O₁₀',r:[['P4',1],['O2',5]],p:[['P4O10',1]]},{eq:'4Fe + 3O₂ → 2Fe₂O₃',r:[['Fe',4],['O2',3]],p:[['Fe2O3',2]]},{eq:'2Mg + O₂ → 2MgO',r:[['Mg',2],['O2',1]],p:[['MgO',2]]},{eq:'2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃',r:[['AgNO3',2],['K2CrO4',1]],p:[['Ag2CrO4',1],['KNO3',2]]}];
const ST={r:1,n:[1,3],t:0,anim:null,done:false};
const PCOL={H2:'#DDDDDD',O2:'#E5322B',N2:'#3D5BE8',H2O:'#5AA8E8',NH3:'#7C8CF0',P4:'#F08A1C',P4O10:'#E8B35A',Fe:'#8A8F96',Fe2O3:'#B5502B',Mg:'#B8B8B8',MgO:'#F0F0EA',AgNO3:'#E0E0E0',K2CrO4:'#E8C23A',Ag2CrO4:'#B23A3A',KNO3:'#CFCFE8'};
$('#sR').innerHTML=RX.map((r,i)=>`<option value="${i}">${r.eq}</option>`).join('');$('#sR').onchange=e=>{ST.r=+e.target.value;const R=RX[ST.r];ST.n=R.r.map(x=>x[1]);ST.t=0;stSl();stUI()};
function stSl(){const R=RX[ST.r];$('#sSl').innerHTML=R.r.map(([f],i)=>`<div class="field"><div class="field-head"><label for="sN${i}">${pretty(f)}</label><output id="sNo${i}"></output></div><input id="sN${i}" type="range" min="0" max="6" step="0.1" value="${ST.n[i]}"></div>`).join('');R.r.forEach((_,i)=>$('#sN'+i).addEventListener('input',e=>{ST.n[i]=+e.target.value;ST.t=0;stUI()}))}
function stCalc(){const R=RX[ST.r],ext=Math.min(...R.r.map(([f,c],i)=>ST.n[i]/c)),lim=R.r.findIndex(([f,c],i)=>Math.abs(ST.n[i]/c-ext)<1e-9);
 return {R,ext,lim,after:R.r.map(([f,c],i)=>ST.n[i]-c*ext),prod:R.p.map(([f,c])=>c*ext)}}
$('#sGo').onclick=()=>{ST.anim=performance.now();ST.t=0};$('#sBack').onclick=()=>{ST.anim=null;ST.t=0;stUI()};$('#sAct').addEventListener('input',stUI);
function stUI(){const k=stCalc(),R=k.R;R.r.forEach(([f],i)=>{const o=$('#sNo'+i);if(o)o.textContent=fx(ST.n[i],1)+' mol = '+sf(ST.n[i]*molar(f))+' g'});
 const row=(f,b,a)=>`<tr><td>${pretty(f)}</td><td>${fx(b,2)}</td><td>${fx(a,2)}</td><td>${sf(a*molar(f))} g</td></tr>`;
 $('#sTbl').innerHTML=`<table class="ptbl" style="width:100%;border-collapse:collapse;font:500 12px var(--data)"><tr><th style="text-align:left"></th><th>before</th><th>after</th><th>mass after</th></tr>${R.r.map(([f],i)=>row(f,ST.n[i],ST.t>=1?k.after[i]:ST.n[i])).join('')}${R.p.map(([f],i)=>row(f,0,ST.t>=1?k.prod[i]:0)).join('')}</table>`;
 const p0=R.p[0],th=k.prod[0]*molar(p0[0]),none=ST.n.some(x=>x===0);
 $('#sMsg').innerHTML=none?'Add some of each reactant.':`<b>Limiting reactant: ${pretty(R.r[k.lim][0])}</b>. It can make only ${fx(k.ext,3)} × the equation. ${R.r.map(([f,c],i)=>i===k.lim?'':(k.after[i]>1e-6?`${fx(k.after[i],2)} mol ${pretty(f)} is left over (excess).`:`${pretty(f)} is used up too: the amounts were in the exact mole ratio.`)).join(' ')} Theoretical yield of ${pretty(p0[0])}: <b>${sf(th)} g</b>.`;
 const a=num($('#sAct').value);$('#sPY').innerHTML=isFinite(a)&&a>0&&th>0?`Percent yield = ${sf(a)} ÷ ${sf(th)} × 100 = <b>${fx(a/th*100,1)} %</b>${a>th?' (over 100 %: the product must be wet or impure)':''}`:'';drawSC()}
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const k=stCalc(),R=k.R,e=ST.t;
 const half=w/2,bx=[16,half+8],bw=half-24,by=40,bh=h-80;
 [0,1].forEach(j=>{X.fillStyle=C.surface;rrect(X,bx[j],by,bw,bh,12);X.fill();txt(X,j?'After':'Before',bx[j]+bw/2,by-12,C.ink,14,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')});
 const scale=4,draw=(list,x0,cnt0)=>{let idx=0;const cols=Math.max(4,Math.floor(bw/54)),cell=bw/cols,tot=list.reduce((a,[f,n])=>a+Math.round(n*scale),0),rows=Math.ceil(tot/cols),y0=by+Math.max(16,(bh-rows*cell)/2);list.forEach(([f,n])=>{const N=Math.round(n*scale);for(let i=0;i<N;i++){const q=idx++,x=x0+cell*(q%cols)+cell/2,y=y0+cell*Math.floor(q/cols)+cell/2;if(y>by+bh-10)continue;X.fillStyle=PCOL[f]||C.accent;X.beginPath();X.arc(x,y,cell*.36,0,7);X.fill();X.strokeStyle=alpha(C.ink,.35);X.lineWidth=1;X.stroke();txt(X,pretty(f),x,y+4,'#222',Math.min(13,cell*.24),'center','alphabetic',700)}})};
 draw(R.r.map(([f],i)=>[f,ST.n[i]]),bx[0]);
 if(e>=1)draw([...R.p.map(([f],i)=>[f,k.prod[i]]),...R.r.map(([f],i)=>[f,k.after[i]])],bx[1]);else txt(X,'press React',bx[1]+bw/2,by+bh/2,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 txt(X,R.eq+'   (each circle = ¼ mol)',w/2,h-14,C.muted,12.5,'center','alphabetic',600)}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'conv',v:{f:'Zn',giv:'P',val:'4.50e24'},s:'How many moles of zinc are in 4.50 × 10²⁴ atoms of zinc?'},{k:'conv',v:{f:'Cr',giv:'n',val:'0.0450'},s:'What is the mass of 0.0450 mol of chromium?'},{k:'conv',v:{f:'Ca',giv:'g',val:'525'},s:'How many moles of calcium are in 525 g of calcium?'},{k:'conv',v:{f:'He',giv:'P',val:'5.50e22'},s:'What is the mass of 5.50 × 10²² atoms of helium?'},
 {k:'comp',v:{type:'pc',f:'NaHCO3'},s:'What is the percent composition of sodium hydrogen carbonate, NaHCO₃?'},{k:'comp',v:{type:'ef',pC:'48.64',pH:'8.16',pO:'43.20',pN:'0',M:''},s:'Methyl acetate is 48.64 % C, 8.16 % H and 43.20 % O. What is its empirical formula?'},{k:'comp',v:{type:'ef',pC:'40.68',pH:'5.08',pO:'54.24',pN:'0',M:'118.1'},s:'Succinic acid is 40.68 % C, 5.08 % H and 54.24 % O, and its molar mass is 118.1 g/mol. Find its molecular formula.'},
 {k:'hyd',v:{h:'0',mh:'2.50',ma:'1.59'},s:'A 2.50 g sample of CuSO₄·xH₂O is heated until all the water is gone. 1.59 g of anhydrous CuSO₄ is left. Find x.'},
 {k:'sto',v:{r:'2',type:'lim',m1:'25.0',m2:'50.0'},s:'25.0 g of P₄ reacts with 50.0 g of O₂: P₄ + 5O₂ → P₄O₁₀. Which is the limiting reactant, and what mass of P₄O₁₀ forms?'},{k:'sto',v:{r:'5',type:'py',m1:'0.500',act:'0.455'},s:'0.500 g of AgNO₃ reacts with excess K₂CrO₄: 2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃. 0.455 g of Ag₂CrO₄ is collected. What is the percent yield?'}];
let exk='conv';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const sel=(k,o)=>`<select data-v="${k}">${o.map(([a,b])=>`<option value="${a}"${String(v[k])===String(a)?' selected':''}>${b}</option>`).join('')}</select>`,inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`,tin=(k,l)=>`<label>${l}<input data-v="${k}" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='conv')h=tin('f','Formula (e.g. Ca(OH)2)')+`<label>You know${sel('giv',[['g','mass (g)'],['n','moles'],['P','number of particles']])}</label>`+inp('val','Value');
 if(exk==='comp'){h=`<label>Find${sel('type',[['pc','percent composition'],['ef','empirical / molecular formula']])}</label>`;h+=v.type==='pc'?tin('f','Formula'):inp('pC','% carbon')+inp('pH','% hydrogen')+inp('pO','% oxygen')+inp('pN','% nitrogen')+inp('M','Molar mass (optional, g/mol)')}
 if(exk==='hyd')h=`<label>Anhydrous salt${sel('h',HYD.map((d,i)=>[i,pretty(d[2])]))}</label>`+inp('mh','Mass of hydrate (g)')+inp('ma','Mass after heating (g)');
 if(exk==='sto'){const R=RX[+v.r||0];h=`<label>Reaction${sel('r',RX.map((r,i)=>[i,r.eq]))}</label><label>Find${sel('type',[['mm','mass of product from a reactant'],['lim','limiting reactant'],['py','percent yield']])}</label>`+inp('m1',`Mass of ${pretty(R.r[0][0])} (g)`)+(v.type==='lim'?inp('m2',`Mass of ${pretty(R.r[1][0])} (g)`):'')+(v.type==='py'?inp('act',`Actual mass of ${pretty(R.p[0][0])} (g)`):'')}
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[],P=k=>{const x=num(v[k]);if(!(x>0))bad.push(k);return x};let r=null;
 if(exk==='conv'){const M_=molar(String(v.f||'').trim());if(!isFinite(M_)||!(M_>0))bad.push('f');const x=P('val');if(!bad.length){const n=v.giv==='g'?x/M_:v.giv==='n'?x:x/NA;r={M:M_,n,g:n*M_,P:n*NA,x}}}
 if(exk==='comp'){if(v.type==='pc'){const M_=molar(String(v.f||'').trim());if(!isFinite(M_)||!(M_>0))bad.push('f');else{const c=parse(v.f);r={M:M_,c,pc:Object.entries(c).map(([e,n])=>[e,n,AM[e]*n/M_*100])}}}
  else{const els=[['C','pC'],['H','pH'],['O','pO'],['N','pN']].map(([e,k])=>[e,num(v[k])]).filter(([e,p])=>p>0);if(els.length<2)bad.push('pC');const sum=els.reduce((s,x)=>s+x[1],0);if(Math.abs(sum-100)>1.5)bad.push('pO');
   if(!bad.length){const mol=els.map(([e,p])=>[e,p/AM[e]]),mn=Math.min(...mol.map(x=>x[1]));let rat=mol.map(([e,n])=>[e,n/mn]),mult=1;for(const k of [1,2,3,4,5,6]){if(rat.every(([e,q])=>Math.abs(q*k-Math.round(q*k))<0.12)){mult=k;break}}
    const ints=rat.map(([e,q])=>[e,Math.round(q*mult)]),ef=ints.map(([e,n])=>e+(n>1?n:'')).join(''),Mef=molar(ef),Mm=num(v.M);let mf=null,kk=null;if(Mm>0){kk=Math.round(Mm/Mef);mf=ints.map(([e,n])=>e+(n*kk>1?n*kk:'')).join('')}r={mol,rat,mult,ints,ef,Mef,Mm,mf,kk}}}}
 if(exk==='hyd'){const mh=P('mh'),ma=P('ma');if(!bad.length&&ma>=mh)bad.push('ma');if(!bad.length){const d=HYD[+v.h],Ma=molar(d[2]),mw=mh-ma,na=ma/Ma,nw=mw/18.02;r={d,Ma,mw,na,nw,x:nw/na}}}
 if(exk==='sto'){const R=RX[+v.r],m1=P('m1');let m2=null,act=null;if(v.type==='lim')m2=P('m2');if(v.type==='py')act=P('act');if(!bad.length){const f1=R.r[0],f2=R.r[1],p=R.p[0],n1=m1/molar(f1[0]);let ext=n1/f1[1],lim=0,n2=null;if(m2!=null){n2=m2/molar(f2[0]);if(n2/f2[1]<ext){ext=n2/f2[1];lim=1}}const np=ext*p[1];r={R,m1,m2,n1,n2,ext,lim,np,mp:np*molar(p[0]),act}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Check the red box: a formula such as CaCO3 or Ca(OH)2, positive numbers, and percentages that add up to about 100.';$('#exText').innerHTML='';return null}
 $('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='conv'?`${pretty(v.f)}: you know the ${{g:'mass',n:'moles',P:'number of particles'}[v.giv]} (${v.val}). Find the others.`:exk==='comp'?(v.type==='pc'?`Find the percent composition of ${pretty(v.f)}.`:'Find the empirical formula'+(r.Mm>0?' and the molecular formula.':'.')):exk==='hyd'?`${v.mh} g of ${pretty(HYD[+v.h][2])}·xH₂O leaves ${v.ma} g after heating. Find x.`:`${RX[+v.r].eq}: find the ${{mm:'mass of product',lim:'limiting reactant and the mass of product',py:'percent yield'}[v.type]}.`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){const v=ex.v,S=[];
 if(exk==='conv'){const f=pretty(v.f),sIdx=SUBS.findIndex(s=>s[0]===v.f);S.push({title:'Solve it in the lab',html:'<p>The mole is at the centre of the map: mass ÷ molar mass = moles; moles × 6.02 × 10²³ = particles.</p>'+calc(`molar mass of ${f}: ${fx(r.M,2)} g/mol`)});
  if(sIdx>=0&&r.g>=0.01&&r.g<=1000)S.push({el:'#mc',title:'On the mole map',html:`<p>The lab shows ${sf(r.g)} g of ${f}.</p>`,onShow:()=>{go('mole');MM.s=sIdx;MM.set='g';segPick($('[data-ms="g"]'));$('#mV').min=-2;$('#mV').max=3;MM.lv=Math.log10(r.g);mUI()}});
  if(v.giv==='g')S.push({title:'Mass → moles',html:calc(`n = ${v.val} g ÷ ${fx(r.M,2)} g/mol = ${sf(r.n)} mol`)});if(v.giv==='P')S.push({title:'Particles → moles',html:calc(`n = ${sci(r.x,2)} ÷ 6.02 × 10²³ = ${sf(r.n)} mol`)});
  if(v.giv!=='g')S.push({title:'Moles → mass',html:calc(`m = ${sf(r.n)} mol × ${fx(r.M,2)} g/mol = ${sf(r.g)} g`)});if(v.giv!=='P')S.push({title:'Moles → particles',html:calc(`N = ${sf(r.n)} mol × 6.02 × 10²³ = ${sci(r.P,2)}`)});
  S.push({title:'Your answer',html:calc(`${sf(r.g)} g = ${sf(r.n)} mol = ${sci(r.P,2)} particles`)});return S}
 if(exk==='comp'){if(v.type==='pc'){S.push({title:'1 · Molar mass',html:calc(`${pretty(v.f)}: ${mmText(v.f).replace(/<\/?b>/g,'')}`)});S.push({title:'2 · Percent of each element',html:calc(r.pc.map(([e,n,p])=>`${e}: ${n>1?n+' × ':''}${amS(e)} ÷ ${fx(r.M,2)} × 100 = ${fx(p,2)} %`).join('\n'))});S.push({title:'Your answer',html:calc(r.pc.map(([e,n,p])=>`${e} ${fx(p,2)} %`).join('   '))+'<p>The percentages add up to 100 %.</p>'});return S}
  S.push({title:'1 · Assume 100 g',html:'<p>Then each percentage is a mass in grams.</p>'+calc(r.mol.map(([e,n])=>`${e}: ${fx(n*AM[e],2)} g ÷ ${amS(e)} = ${fx(n,3)} mol`).join('\n'))});
  S.push({title:'2 · Divide by the smallest',html:calc(r.rat.map(([e,q])=>`${e}: ${fx(q,2)}`).join('   '))+(r.mult>1?`<p>Not whole numbers: multiply all by ${r.mult}.</p>`:'')});
  S.push({title:'3 · Empirical formula',html:calc(`${pretty(r.ef)}   (${fx(r.Mef,2)} g/mol)`)});
  if(r.mf)S.push({title:'4 · Molecular formula',html:calc(`n = ${v.M} ÷ ${fx(r.Mef,2)} = ${fx(r.Mm/r.Mef,2)} ≈ ${r.kk}\nmolecular formula = ${pretty(r.mf)}`)});
  S.push({title:'Your answer',html:calc(r.mf?`empirical ${pretty(r.ef)}, molecular ${pretty(r.mf)}`:`empirical formula ${pretty(r.ef)}`)});return S}
 if(exk==='hyd'){const d=r.d,ok=+v.h===HY.s;S.push({title:'Solve it in the lab',html:'<p>Heating drives off the water. The mass lost is the water; what is left is the anhydrous salt.</p>'});
  S.push({el:'#hc',title:'In the lab',html:'<p>The lab heats a hydrate to constant mass (your own numbers are used below).</p>',onShow:()=>{go('hyd');HY.s=+v.h;$('#hSub').value=HY.s;HY.mh=clamp(+v.mh,1,5);$('#hM').value=HY.mh;hyAuto()}});
  S.push({title:'1 · Masses',html:calc(`water lost = ${v.mh} − ${v.ma} = ${sf(r.mw,3)} g\nanhydrous ${pretty(d[2])} = ${v.ma} g`)});
  S.push({title:'2 · Moles',html:calc(`n(${pretty(d[2])}) = ${v.ma} ÷ ${fx(r.Ma,2)} = ${fx(r.na,5)} mol\nn(H₂O) = ${sf(r.mw,3)} ÷ 18.02 = ${fx(r.nw,5)} mol`)});
  S.push({title:'3 · Ratio',html:calc(`x = ${fx(r.nw,5)} ÷ ${fx(r.na,5)} = ${fx(r.x,2)} ≈ ${Math.round(r.x)}`)});
  S.push({title:'Your answer',html:calc(`${pretty(d[2])}·${Math.round(r.x)}H₂O`)});return S}
 const R=r.R,f1=R.r[0][0],f2=R.r[1][0],p=R.p[0][0],c1=R.r[0][1],c2=R.r[1][1],cp=R.p[0][1];
 S.push({title:'Solve it in the lab',html:'<p>Mass → moles → mole ratio → moles → mass.</p>'+calc(R.eq)});
 S.push({title:'1 · Moles of '+pretty(f1),html:calc(`n = ${v.m1} g ÷ ${fx(molar(f1),2)} g/mol = ${sf(r.n1)} mol`)+(r.n2!=null?calc(`n(${pretty(f2)}) = ${v.m2} g ÷ ${fx(molar(f2),2)} g/mol = ${sf(r.n2)} mol`):'')});
 if(v.type==='lim'){S.push({title:'2 · Which runs out?',html:calc(`${pretty(f1)} needs ${sf(r.n1)} × ${c2}/${c1} = ${sf(r.n1*c2/c1)} mol ${pretty(f2)}\nwe have ${sf(r.n2)} mol ${pretty(f2)}`)+`<p><b>${pretty(r.lim?f2:f1)}</b> is the limiting reactant.</p>`});
  S.push({el:'#sc',title:'In the lab',html:'<p>The lab mixes the same mole amounts and reacts them.</p>',onShow:()=>{go('sto');ST.r=+v.r;$('#sR').value=ST.r;ST.n=[clamp(+sf(r.n1,2),0,6),clamp(+sf(r.n2,2),0,6)];stSl();ST.t=1;ST.anim=null;stUI()}})}
 S.push({title:(v.type==='lim'?'3':'2')+' · Moles of '+pretty(p),html:calc(`n(${pretty(p)}) = ${sf(r.lim?r.n2:r.n1)} mol × ${cp}/${r.lim?c2:c1} = ${sf(r.np)} mol`)});
 S.push({title:(v.type==='lim'?'4':'3')+' · Mass of '+pretty(p),html:calc(`m = ${sf(r.np)} mol × ${fx(molar(p),2)} g/mol = ${sf(r.mp)} g`)+(v.type==='py'?'<p>This is the theoretical yield.</p>':'')});
 if(v.type==='py')S.push({title:'4 · Percent yield',html:calc(`percent yield = ${v.act} ÷ ${sf(r.mp)} × 100 = ${fx(r.act/r.mp*100,1)} %`)});
 S.push({title:'Your answer',html:calc(v.type==='py'?`${fx(r.act/r.mp*100,1)} %`:`${v.type==='lim'?'limiting: '+pretty(r.lim?f2:f1)+'; ':''}${sf(r.mp)} g ${pretty(p)}`)});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const s=pick(SUBS),M_=molar(s[0]),g=pick([5,10,25,50,100]),n=g/M_;return [`How many moles are in ${g} g of ${pretty(s[0])}?`,uniq(n,[g*M_,M_/g,n*NA],' mol'),0,`n = ${g} ÷ ${fx(M_,2)} = ${sf(n)} mol.`]},
 ()=>{const s=pick(SUBS),M_=molar(s[0]),n=pick([0.25,0.5,1.5,2,3]);return [`What is the mass of ${n} mol of ${pretty(s[0])}?`,uniq(n*M_,[M_/n,n/M_*100,M_],' g'),0,`m = ${n} × ${fx(M_,2)} = ${sf(n*M_)} g.`]},
 ()=>{const n=pick([0.5,1.5,2,2.5,0.25]);return [`How many particles are in ${n} mol?`,[sci(n*NA,2),sci(NA/n,2),sci(n*6.02e22,2),sci(n*NA*10,2)],0,`${n} × 6.02 × 10²³ = ${sci(n*NA,2)}.`]},
 ()=>{const s=pick(SUBS.slice(7)),M_=molar(s[0]);return [`What is the molar mass of ${pretty(s[0])}?`,uniq(M_,[M_-16,M_+18.02,M_*1.5],' g/mol',x=>fx(x,2)),0,mmText(s[0]).replace(/<\/?b>/g,'')]},
 ()=>{const f=pick(['H2O','CO2','NaCl','CaCO3','NH3','CH4']),c=parse(f),e=Object.keys(c)[0],p=AM[e]*c[e]/molar(f)*100;return [`What is the percent by mass of ${e} in ${pretty(f)}?`,uniq(p,[100-p,AM[e]/molar(f)*100*(c[e]>1?1:2),p/2],' %',x=>fx(x,1)),0,`${c[e]>1?c[e]+' × ':''}${amS(e)} ÷ ${fx(molar(f),2)} × 100 = ${fx(p,1)} %.`]},
 ()=>{const q=pick([['C6H12O6','CH2O','C2H4O2','C6H6O6'],['C2H4','CH2','CH4','C2H2'],['H2O2','HO','H2O','OH2'],['C4H10','C2H5','C2H10','CH3'],['N2O4','NO2','N2O','NO4'],['C6H6','CH','C3H3','CH2']]);return [`What is the empirical formula of ${pretty(q[0])}?`,[q[1],q[0],q[2],q[3]].map(pretty),0,'Divide every subscript by their greatest common factor.']},
 ()=>{const R=pick(RX.slice(0,5)),f1=R.r[0],p=R.p[0],n=pick([1,2,3,4,6]);return [`In ${R.eq}, how many moles of ${pretty(p[0])} form from ${n} mol of ${pretty(f1[0])} (with enough of the other reactant)?`,uniq(n*p[1]/f1[1],[n*f1[1]/p[1],n,n*p[1]],' mol'),0,`Mole ratio ${p[1]} : ${f1[1]}: ${n} × ${p[1]}/${f1[1]} = ${sf(n*p[1]/f1[1])} mol.`]},
 ()=>{const t=pick([10,20,25,40]),a=t*pick([.75,.8,.9,.95]);return [`The theoretical yield is ${t}.0 g and you collect ${sf(a)} g. What is the percent yield?`,uniq(a/t*100,[t/a*100,100-a/t*100,a],' %',x=>fx(x,1)),0,`${sf(a)} ÷ ${t} × 100 = ${fx(a/t*100,1)} %.`]},
 ()=>{const n1=pick([1,2,3]),n2=pick([1,2,3,4,6]),lim=n1/1<n2/3?'N₂':'H₂';return [`${n1} mol N₂ is mixed with ${n2} mol H₂ (N₂ + 3H₂ → 2NH₃). Which is limiting?`,n1/1===n2/3?['Neither: they are in the exact ratio','N₂','H₂','NH₃']:[lim,lim==='N₂'?'H₂':'N₂','Neither','NH₃'],0,`${n1} mol N₂ needs ${3*n1} mol H₂; there is ${n2} mol.`]}];

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='mole')drawMC();if(tab==='hyd')drawHC();if(tab==='sto')drawSC()}
addEventListener('resize',drawAll);
function loop(t){if(tab==='hyd'&&HY.heating){const k=Math.min(1,(t-HY.heating.t)/2600);HY.heat=HY.heating.from+(HY.heating.to-HY.heating.from)*k;if(k>=1){HY.heating=null;hUI()}else drawHC()}
 if(tab==='sto'&&ST.anim){ST.t=Math.min(1,(t-ST.anim)/600);if(ST.t>=1){ST.anim=null;stUI()}}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'mole',wrap:$('#mc').parentElement,stage:$('#mc'),bar:$('#mBar'),max:2,parts:()=>{const G=MG;if(!G)return [];const c=$('#mc').getBoundingClientRect();return [
 {id:'bal',name:'Balance',what:'Measures mass in grams. Grams are what you can weigh; moles are what you count.',hint:'The scale with the substance.',q:'What measures the mass?',x:G.bx+G.bw/2,y:G.by+G.bh*.75,boxes:[[G.bx,G.by,G.bx+G.bw,G.by+G.bh]]},
 {id:'map',name:'Mole map',what:'Mass ⇄ moles uses the molar mass; moles ⇄ particles uses Avogadro’s number.',hint:'The three boxes with arrows.',q:'Which box is always in the middle?',x:c.width*.65,y:c.height*.35,boxes:[[c.width*.36,c.height*.2,c.width-10,c.height*.5]]}]}})}
readColors();mUI();hUI();stSl();stUI();setExK('conv');nextQ();themeLabel();requestAnimationFrame(loop);
