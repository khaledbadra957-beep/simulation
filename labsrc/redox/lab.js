/* =========================================================
   OXIDATION NUMBERS
   ========================================================= */
const G1=['Li','Na','K','Rb','Cs'],G2=['Be','Mg','Ca','Sr','Ba'],USUAL={S:-2,N:-3,P:-3,C:-4,Se:-2,Cl:-1,Br:-1,I:-1};
const ENV={F:3.98,O:3.44,Cl:3.16,N:3.04,Br:2.96,I:2.66,S:2.58,C:2.55,H:2.20,P:2.19,Se:2.55};
function parseF(raw){let s=String(raw).trim().replace(/\s+/g,'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).replace(/[₀₁₂₃₄₅₆₇₈₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/⁺/g,'+').replace(/[⁻−]/g,'-');
 let q=0;const m=s.match(/\^?(\d*)([+-])$/);if(m){q=(m[1]?+m[1]:1)*(m[2]==='+'?1:-1);s=s.slice(0,s.length-m[0].length);if(m[1]&&/\d$/.test(s)===false){}}
 const order=[],cnt={};const st=[{}];let i=0;const add=(o,e,n)=>{o[e]=(o[e]||0)+n};
 while(i<s.length){const ch=s[i];if(ch==='('){st.push({});i++}else if(ch===')'){i++;let n='';while(/\d/.test(s[i]||''))n+=s[i++];const g=st.pop();for(const e in g)add(st[st.length-1],e,g[e]*(n?+n:1))}else{const mm=s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);if(!mm)return null;i+=mm[0].length;if(!order.includes(mm[1]))order.push(mm[1]);add(st[st.length-1],mm[1],mm[2]?+mm[2]:1)}}
 if(st.length!==1)return null;return {order,c:st[0],q}}
function oxNums(P){const {order,c,q}=P,k={},rules=[],els=order;
 if(els.length===1){k[els[0]]=q/c[els[0]];rules.push(q?`A monatomic ion: oxidation number = its charge (${q>0?'+':''}${q}).`:'An element on its own: 0.');return {k,rules,ok:true}}
 if(c.F){k.F=-1;rules.push('F is always −1 in compounds.')}
 els.forEach(e=>{if(G1.includes(e)){k[e]=1;rules.push(`${e} (group 1) is +1.`)}if(G2.includes(e)){k[e]=2;rules.push(`${e} (group 2) is +2.`)}if(e==='Al'){k[e]=3;rules.push('Al is +3.')}});
 const metalsOnly=els.every(e=>e==='H'||G1.includes(e)||G2.includes(e)||e==='Al');
 if(c.H){if(metalsOnly&&els.length>1){k.H=-1;rules.push('H is −1 when bonded to a metal (metal hydride).')}else{k.H=1;rules.push('H is +1.')}}
 let unk=els.filter(e=>k[e]==null);
 if(c.O&&unk.length>1){k.O=-2;rules.push('O is −2.');unk=unk.filter(e=>e!=='O')}
 if(unk.length>1){const ne=unk.filter(e=>USUAL[e]!=null).sort((a,b)=>(ENV[b]||0)-(ENV[a]||0));if(ne.length&&!c.O){k[ne[0]]=USUAL[ne[0]];rules.push(`${ne[0]} is the more electronegative element: ${USUAL[ne[0]]}.`);unk=unk.filter(e=>e!==ne[0])}}
 if(unk.length!==1)return {k,rules,ok:false};
 const u=unk[0],known=els.filter(e=>e!==u).reduce((s,e)=>s+k[e]*c[e],0);k[u]=(q-known)/c[u];
 if(u==='O'&&k.O===-1)rules.push('Here O is −1: a peroxide.');
 rules.push(`The sum of all oxidation numbers = ${q===0?'0 (neutral compound)':`the ion’s charge (${q>0?'+':'−'}${Math.abs(q)})`}, so ${u} = ${k[u]>0?'+':''}${Number.isInteger(k[u])?k[u]:fx(k[u],2)}.`);return {k,rules,ok:true,u,known}}
const OXL=['KClO3','SO3^2-','H2O2','NaH','MnO4-','Cr2O7^2-','NH3','NH4+','NO3-','H2SO4','Fe2O3','CO2','CH4','K2Cr2O7','PO4^3-','HClO','Cl2','Fe3+','OF2','Na2S2O3'];
const prettyF=f=>{const P=parseF(f);if(!P)return f;let s=f.replace(/\^?(\d*)([+-])$/,'');s=s.replace(/(\d+)/g,d=>d.split('').map(x=>'₀₁₂₃₄₅₆₇₈₉'[+x]).join(''));if(P.q)s+=(Math.abs(P.q)>1?sup(Math.abs(P.q)):'')+(P.q>0?'⁺':'⁻');return s};
const sgn=v=>v===0?'0':(v>0?'+':'−')+(Number.isInteger(Math.abs(v))?Math.abs(v):fx(Math.abs(v),2));
const OX={f:'KClO3'};
$('#oF').innerHTML=OXL.map(f=>`<option value="${f}">${prettyF(f)}</option>`).join('');$('#oF').onchange=e=>{OX.f=e.target.value;$('#oT').value='';oUI()};$('#oT').addEventListener('input',e=>{if(e.target.value.trim()){OX.f=e.target.value.trim()}oUI()});
function oUI(){const P=parseF(OX.f);if(!P){$('#oRules').innerHTML='I cannot read that formula. Try Na2Cr2O7 or SO4^2-.';OX.res=null;drawOC();return}const r=oxNums(P);OX.res={P,r};
 $('#oRules').innerHTML=(r.ok?'':'<b>This one has more than one unknown element.</b> ')+'<ol style="margin:0;padding-left:18px">'+r.rules.map(x=>`<li>${x}</li>`).join('')+'</ol>'+(r.ok&&P.order.length>1?`<p style="margin:6px 0 0">${P.order.map(e=>`${P.c[e]>1?P.c[e]+' × ':''}(${sgn(r.k[e])})`).join(' + ')} = ${P.q}</p>`:'');drawOC()}
let OG=null;
function drawOC(){const c=$('#oc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const R=OX.res;if(!R)return;const {P,r}=R;
 const fs=Math.min(84,w/(P.order.length*2.8+2)),y=h*.55;X.font=`700 ${fs}px "IBM Plex Mono",monospace`;const parts=P.order.map(e=>({e,n:P.c[e]}));
 const widths=parts.map(p=>Math.max(X.measureText(p.e).width+(p.n>1?X.measureText(String(p.n)).width*.6:0),fs*1.15)+fs*.25),tot=widths.reduce((a,b)=>a+b,0)+(P.q?fs:0);let x=w/2-tot/2;OG={y,fs};
 parts.forEach((p,i)=>{const ew=X.measureText(p.e).width;txt(X,p.e,x,y,C.ink,fs,'left','alphabetic',700);if(p.n>1)txt(X,String(p.n),x+ew+2,y+fs*.25,C.ink,fs*.55,'left','alphabetic',700);
  const v=r.k[p.e],cx=x+ew/2;if(v!=null){const col=v>0?C.rose:v<0?C.solid:C.muted;X.fillStyle=alpha(col,.15);rrect(X,cx-fs*.5,y-fs*1.95,fs,fs*.7,8);X.fill();txt(X,sgn(v),cx,y-fs*1.4,col,fs*.5,'center','alphabetic',800);
   X.strokeStyle=alpha(col,.6);X.lineWidth=2;X.beginPath();X.moveTo(cx,y-fs*1.22);X.lineTo(cx,y-fs*.95);X.stroke()}
  x+=widths[i]});
 if(P.q)txt(X,(Math.abs(P.q)>1?Math.abs(P.q):'')+(P.q>0?'+':'−'),x,y-fs*.55,C.ink,fs*.55,'left','alphabetic',700);
 txt(X,'oxidation numbers',w/2,y-fs*2.3,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 if(r.ok&&r.u&&P.order.length>1)txt(X,`solve: ${P.order.filter(e=>e!==r.u).map(e=>`${P.c[e]}(${sgn(r.k[e])})`).join(' + ')} + ${P.c[r.u]}(${r.u}) = ${P.q}  →  ${r.u} = ${sgn(r.k[r.u])}`,w/2,y+fs*1.2,C.ink,Math.max(12,Math.min(16,w/50)),"center","alphabetic",600)}

/* =========================================================
   BALANCING
   ========================================================= */
/* species: [display, skeleton coef, final coef, key element, ox] ; o/r: [reactant idx, product idx, e per formula] */
const RX=[
 {n:'Fe + Cu²⁺ → Fe²⁺ + Cu',R:[['Fe',1,1,'Fe',0],['Cu²⁺',1,1,'Cu',2]],P:[['Fe²⁺',1,1,'Fe',2],['Cu',1,1,'Cu',0]],o:[0,0,2],r:[1,1,2],h3:['Fe → Fe²⁺','Cu²⁺ → Cu'],h4:['Fe → Fe²⁺','Cu²⁺ → Cu'],h5:['Fe → Fe²⁺ + 2e⁻','Cu²⁺ + 2e⁻ → Cu'],m:[1,1],fin:'Fe + Cu²⁺ → Fe²⁺ + Cu'},
 {n:'Al + Fe³⁺ → Al³⁺ + Fe (thermite)',R:[['Al',1,1,'Al',0],['Fe³⁺',1,1,'Fe',3]],P:[['Al³⁺',1,1,'Al',3],['Fe',1,1,'Fe',0]],o:[0,0,3],r:[1,1,3],h3:['Al → Al³⁺','Fe³⁺ → Fe'],h4:['Al → Al³⁺','Fe³⁺ → Fe'],h5:['Al → Al³⁺ + 3e⁻','Fe³⁺ + 3e⁻ → Fe'],m:[1,1],fin:'Al + Fe³⁺ → Al³⁺ + Fe'},
 {n:'Zn + Ag⁺ → Zn²⁺ + Ag',R:[['Zn',1,1,'Zn',0],['Ag⁺',1,2,'Ag',1]],P:[['Zn²⁺',1,1,'Zn',2],['Ag',1,2,'Ag',0]],o:[0,0,2],r:[1,1,1],h3:['Zn → Zn²⁺','Ag⁺ → Ag'],h4:['Zn → Zn²⁺','Ag⁺ → Ag'],h5:['Zn → Zn²⁺ + 2e⁻','Ag⁺ + e⁻ → Ag'],m:[1,2],fin:'Zn + 2Ag⁺ → Zn²⁺ + 2Ag'},
 {n:'Cl₂ + Br⁻ → Cl⁻ + Br₂',R:[['Cl₂',1,1,'Cl',0],['Br⁻',1,2,'Br',-1]],P:[['Cl⁻',1,2,'Cl',-1],['Br₂',1,1,'Br',0]],o:[1,1,1],r:[0,0,1],h3:['Br⁻ → Br₂','Cl₂ → Cl⁻'],h4:['2Br⁻ → Br₂','Cl₂ → 2Cl⁻'],h5:['2Br⁻ → Br₂ + 2e⁻','Cl₂ + 2e⁻ → 2Cl⁻'],m:[1,1],fin:'Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂'},
 {n:'Cu + HNO₃ → Cu(NO₃)₂ + NO₂ + H₂O',R:[['Cu',1,1,'Cu',0],['HNO₃',1,4,'N',5]],P:[['Cu(NO₃)₂',1,1,'Cu',2],['NO₂',1,2,'N',4],['H₂O',1,2,'',null]],o:[0,0,2],r:[1,1,1],h3:['Cu: 0 → +2, loses 2e⁻','N: +5 → +4, gains 1e⁻'],h4:['Cu: 0 → +2, loses 2e⁻','N: +5 → +4, gains 1e⁻'],h5:['1 Cu loses 2e⁻','each NO₂ needs 1e⁻'],m:[1,2],fin:'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O',onm:true},
 {n:'ClO₄⁻ + Br⁻ → Cl⁻ + Br₂ (acid)',acid:true,R:[['ClO₄⁻',1,1,'Cl',7],['Br⁻',1,8,'Br',-1]],P:[['Cl⁻',1,1,'Cl',-1],['Br₂',1,4,'Br',0]],o:[1,1,1],r:[0,0,8],h3:['Br⁻ → Br₂','ClO₄⁻ → Cl⁻'],h4:['2Br⁻ → Br₂','ClO₄⁻ + 8H⁺ → Cl⁻ + 4H₂O'],h5:['2Br⁻ → Br₂ + 2e⁻','ClO₄⁻ + 8H⁺ + 8e⁻ → Cl⁻ + 4H₂O'],m:[4,1],fin:'ClO₄⁻ + 8Br⁻ + 8H⁺ → Cl⁻ + 4Br₂ + 4H₂O'},
 {n:'MnO₄⁻ + Sn²⁺ → Mn²⁺ + Sn⁴⁺ (acid)',acid:true,R:[['MnO₄⁻',1,2,'Mn',7],['Sn²⁺',1,5,'Sn',2]],P:[['Mn²⁺',1,2,'Mn',2],['Sn⁴⁺',1,5,'Sn',4]],o:[1,1,2],r:[0,0,5],h3:['Sn²⁺ → Sn⁴⁺','MnO₄⁻ → Mn²⁺'],h4:['Sn²⁺ → Sn⁴⁺','MnO₄⁻ + 8H⁺ → Mn²⁺ + 4H₂O'],h5:['Sn²⁺ → Sn⁴⁺ + 2e⁻','MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O'],m:[5,2],fin:'2MnO₄⁻ + 5Sn²⁺ + 16H⁺ → 2Mn²⁺ + 5Sn⁴⁺ + 8H₂O'},
 {n:'MnO₄⁻ + Fe²⁺ → Mn²⁺ + Fe³⁺ (acid)',acid:true,R:[['MnO₄⁻',1,1,'Mn',7],['Fe²⁺',1,5,'Fe',2]],P:[['Mn²⁺',1,1,'Mn',2],['Fe³⁺',1,5,'Fe',3]],o:[1,1,1],r:[0,0,5],h3:['Fe²⁺ → Fe³⁺','MnO₄⁻ → Mn²⁺'],h4:['Fe²⁺ → Fe³⁺','MnO₄⁻ + 8H⁺ → Mn²⁺ + 4H₂O'],h5:['Fe²⁺ → Fe³⁺ + e⁻','MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O'],m:[5,1],fin:'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O'},
 {n:'Cr₂O₇²⁻ + Fe²⁺ → Cr³⁺ + Fe³⁺ (acid)',acid:true,R:[['Cr₂O₇²⁻',1,1,'Cr',6],['Fe²⁺',1,6,'Fe',2]],P:[['Cr³⁺',1,2,'Cr',3],['Fe³⁺',1,6,'Fe',3]],o:[1,1,1],r:[0,0,6],h3:['Fe²⁺ → Fe³⁺','Cr₂O₇²⁻ → Cr³⁺'],h4:['Fe²⁺ → Fe³⁺','Cr₂O₇²⁻ + 14H⁺ → 2Cr³⁺ + 7H₂O'],h5:['Fe²⁺ → Fe³⁺ + e⁻','Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O'],m:[6,1],fin:'Cr₂O₇²⁻ + 6Fe²⁺ + 14H⁺ → 2Cr³⁺ + 6Fe³⁺ + 7H₂O'}];
const BL={r:0,step:0};
$('#bR').innerHTML=RX.map((r,i)=>`<option value="${i}">${r.n}</option>`).join('');$('#bR').onchange=e=>{BL.r=+e.target.value;BL.step=0;blUI()};
$('#bNext').onclick=()=>{BL.step=Math.min(7,BL.step+1);blUI()};$('#bPrev').onclick=()=>{BL.step=Math.max(0,BL.step-1);blUI()};$('#bAll').onclick=()=>{BL.step=7;blUI()};
function blMsg(R,s){const o=R.R[R.o[0]],rd=R.R[R.r[0]],oP=R.P[R.o[1]],rP=R.P[R.r[1]];
 return [`Step 0 of 7. The skeleton equation: <b>${R.n.replace(/ \(.*\)/,'')}</b>${R.acid?' in acid solution':''}. Press <b>Next step</b>.`,
  `<b>1 · Oxidation numbers</b> of the atoms that change: ${o[3]} ${sgn(o[4])} → ${sgn(oP[4])}, ${rd[3]} ${sgn(rd[4])} → ${sgn(rP[4])}.`,
  `<b>2 · What changes?</b> ${o[3]} goes up (${sgn(o[4])} → ${sgn(oP[4])}): it loses electrons, it is <b>oxidized</b>, so ${o[0]} is the <b>reducing agent</b>. ${rd[3]} goes down (${sgn(rd[4])} → ${sgn(rP[4])}): it gains electrons, it is <b>reduced</b>, so ${rd[0]} is the <b>oxidizing agent</b>.`,
  R.onm?'<b>3 · Oxidation-number method:</b> write the change for each atom.':'<b>3 · Write the two half-reactions:</b> one for the oxidation, one for the reduction.',
  R.onm?'<b>4 · Electrons per atom:</b> Cu loses 2, each N that becomes NO₂ gains 1.':`<b>4 · Balance the atoms</b>${R.acid?': first the element that changes, then O with H₂O, then H with H⁺.':'.'}`,
  R.onm?'<b>5 · So one Cu needs two N atoms to be reduced.</b>':'<b>5 · Add electrons</b> so the charges balance on both sides of each half.',
  `<b>6 · Make the electrons equal:</b> multiply the oxidation by ${R.m[0]} and the reduction by ${R.m[1]}.`,
  `<b>7 · Add and check.</b> ${R.onm?'Add 2 more HNO₃ for the nitrate ions in Cu(NO₃)₂ (they do not change), then balance H and O with water.':'The electrons cancel.'} Atoms and charge are balanced: <b>${R.fin}</b>`][s]}
function blUI(){const R=RX[BL.r],s=BL.step;$('#bR').value=BL.r;$('#bMsg').innerHTML=blMsg(R,s);$('#bNext').disabled=s>=7;$('#bPrev').disabled=s<=0;
 const L=[];if(s>=3){L.push(`oxidation: ${R.h3[0]}`,`reduction: ${R.h3[1]}`)}if(s>=4&&!R.onm){L.length=0;L.push(`oxidation: ${R.h4[0]}`,`reduction: ${R.h4[1]}`)}if(s>=5){L.length=0;L.push(`oxidation: ${R.h5[0]}`,`reduction: ${R.h5[1]}`)}if(s>=6)L.push(`× ${R.m[0]} and × ${R.m[1]}`);if(s>=7)L.push('',`${R.fin}`);
 $('#bWork').innerHTML=L.map(x=>`<div>${x||'&nbsp;'}</div>`).join('')||'–';drawBC()}
let BG=null;
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const R=RX[BL.r],s=BL.step,fin=s>=7;
 const sp=[...R.R.map((x,i)=>({x,side:0,i})),...R.P.map((x,i)=>({x,side:1,i}))];const fs=Math.min(30,w/(sp.length*5.2));X.font=`700 ${fs}px "IBM Plex Mono",monospace`;
 const items=[];sp.forEach((o,k)=>{const co=fin?o.x[2]:1,t=(co>1?co:'')+o.x[0];items.push({t,o});if(k<sp.length-1)items.push({t:k===R.R.length-1?' → ':' + ',op:true})});
 const ws=items.map(it=>X.measureText(it.t).width),tot=ws.reduce((a,b)=>a+b,0)+(fin&&R.acid?0:0);let x=w/2-tot/2;const y=h*.36;BG={y};const pos={};
 items.forEach((it,i)=>{txt(X,it.t,x,y,it.op?C.muted:C.ink,fs,'left','alphabetic',700);if(!it.op)pos[(it.o.side?'P':'R')+it.o.i]=x+ws[i]/2;x+=ws[i]});
 if(s>=1)sp.forEach(o=>{if(o.x[4]==null)return;const cx=pos[(o.side?'P':'R')+o.i],v=o.x[4],chg=(o.side===0&&(o.i===R.o[0]||o.i===R.r[0]))||(o.side===1&&(o.i===R.o[1]||o.i===R.r[1]));const col=!chg?C.muted:(o.side===0&&o.i===R.o[0])||(o.side===1&&o.i===R.o[1])?C.rose:C.solid;txt(X,`${o.x[3]} ${sgn(v)}`,cx,y-fs*1.1,col,fs*.55,'center','alphabetic',800)});
 if(s>=2){const arc=(a,b,up,col,lab)=>{const ya=up?y-fs*1.6:y+fs*.5;X.strokeStyle=col;X.lineWidth=2.5;X.beginPath();X.moveTo(a,ya);X.quadraticCurveTo((a+b)/2,ya+(up?-1:1)*fs*1.6,b,ya);X.stroke();X.beginPath();X.moveTo(b,ya);X.lineTo(b-7,ya+(up?-8:8));X.lineTo(b+5,ya+(up?-8:6));X.closePath();X.fillStyle=col;X.fill();txt(X,lab,(a+b)/2,ya+(up?-1:1)*fs*1.15+(up?0:12),col,Math.max(12,fs*.48),'center','alphabetic',700)};
  const eo=R.o[2]*(s>=6?R.m[0]:1),er=R.r[2]*(s>=6?R.m[1]:1);arc(pos['R'+R.o[0]],pos['P'+R.o[1]],true,C.rose,`oxidized: loses ${eo} e⁻${s>=6&&R.m[0]>1?` (× ${R.m[0]})`:''}`);arc(pos['R'+R.r[0]],pos['P'+R.r[1]],false,C.solid,`reduced: gains ${er} e⁻${s>=6&&R.m[1]>1?` (× ${R.m[1]})`:''}`)}
 if(s>=3){const hs=s>=5?R.h5:s>=4&&!R.onm?R.h4:R.h3,hy=h*.7,f2=Math.max(11,Math.min(20,w/42));txt(X,'oxidation:  '+hs[0]+(s>=6?`   × ${R.m[0]}`:''),w/2,hy,C.rose,f2,'center','alphabetic',700);txt(X,'reduction:  '+hs[1]+(s>=6?`   × ${R.m[1]}`:''),w/2,hy+f2*1.8,C.solid,f2,'center','alphabetic',700)}
 if(fin)txt(X,'atoms ✓   charge ✓   electrons lost = electrons gained ✓',w/2,h-18,C.ok,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'ox',v:{f:'KClO3'},s:'What is the oxidation number of chlorine in potassium chlorate, KClO₃?'},{k:'ox',v:{f:'SO3^2-'},s:'What is the oxidation number of sulfur in the sulfite ion, SO₃²⁻?'},{k:'ox',v:{f:'Cr2O7^2-'},s:'What is the oxidation number of chromium in the dichromate ion, Cr₂O₇²⁻?'},
 {k:'bal',v:{r:'4'},s:'Balance by the oxidation-number method: Cu + HNO₃ → Cu(NO₃)₂ + NO₂ + H₂O.'},{k:'bal',v:{r:'5'},s:'Balance the net ionic equation in acid solution: ClO₄⁻ + Br⁻ → Cl⁻ + Br₂.'},{k:'bal',v:{r:'6'},s:'Balance in acid solution with half-reactions: MnO₄⁻ + Sn²⁺ → Mn²⁺ + Sn⁴⁺.'}];
let exk='ox';const ex={v:{},story:null};
function exBuild(){const v=ex.v;$('#exF').innerHTML=exk==='ox'?`<label>Formula (e.g. KClO3, SO3^2-)<input data-v="f" autocomplete="off" value="${v.f??''}"></label>`:`<label>Reaction<select data-v="r">${RX.map((r,i)=>`<option value="${i}"${+v.r===i?' selected':''}>${r.n}</option>`).join('')}</select></label>`;
 $$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()}));exUpdate()}
function exSolve(){if(exk==='bal')return {R:RX[+ex.v.r]};const P=parseF(ex.v.f||'');const ok=P&&oxNums(P).ok;$$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',!ok));return ok?{P,r:oxNums(P)}:null}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type a formula the rules can solve (only one unknown element), e.g. Na2Cr2O7 or NO3-.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 $('#exText').innerHTML=ex.story||(exk==='ox'?`Assign oxidation numbers to every element in ${prettyF(ex.v.f)}.`:`Balance: ${r.R.n}.`);return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){if(exk==='ox'){const f=ex.v.f,S=[{title:'Solve it in the lab',html:'<p>Use the rules in order, then make the total equal the charge.</p>',onShow:()=>{go('ox');OX.f=f;$('#oT').value=f;oUI()}}];
  r.r.rules.forEach((x,i)=>S.push({el:'#oRules',title:`Rule ${i+1}`,html:`<p>${x}</p>`}));S.push({el:'#oc',title:'Your answer',html:calc(r.P.order.map(e=>`${e}: ${sgn(r.r.k[e])}`).join('   '))});return S}
 const i=+ex.v.r,S=[{title:'Solve it in the lab',html:'<p>Electrons lost must equal electrons gained. Work through the seven steps.</p>',onShow:()=>{go('bal');BL.r=i;BL.step=0;blUI()}}];
 for(let s=1;s<=7;s++)S.push({el:'#bc',title:'Step '+s,html:'',onShow:function(){BL.r=i;BL.step=s;blUI();this.html='<p>'+blMsg(RX[i],s)+'</p>'+(s>=3?calc($('#bWork').innerText):'')}});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const f=pick(OXL.filter(x=>parseF(x).order.length>1)),P=parseF(f),r=oxNums(P),u=r.u||P.order[0],v=r.k[u];return [`What is the oxidation number of ${u} in ${prettyF(f)}?`,uniq(v,[-v,v+2,v-1],'',sgn),0,r.rules[r.rules.length-1]]},
 ()=>{const R=pick(RX),o=R.R[R.o[0]];return [`In ${R.n.replace(/ \(.*\)/,'')}, which species is oxidized?`,[o[0],R.R[R.r[0]][0],...R.P.map(x=>x[0])].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4),0,`${o[3]} goes from ${sgn(o[4])} to ${sgn(R.P[R.o[1]][4])}: it loses electrons.`]},
 ()=>{const R=pick(RX),rd=R.R[R.r[0]];return [`In ${R.n.replace(/ \(.*\)/,'')}, which is the oxidizing agent?`,[rd[0],R.R[R.o[0]][0],...R.P.map(x=>x[0])].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4),0,`${rd[0]} is reduced (${sgn(rd[4])} → ${sgn(R.P[R.r[1]][4])}), so it is the oxidizing agent.`]},
 ()=>{const R=pick(RX.filter(r=>!r.onm)),e=R.o[2]*R.m[0];return [`How many electrons are transferred in the balanced equation ${R.fin}?`,uniq(e,[R.o[2],R.r[2],e*2],'',x=>String(Math.round(x))),0,`${R.h5[0]} (× ${R.m[0]}) and ${R.h5[1]} (× ${R.m[1]}): ${e} electrons.`]},
 ()=>pick([
  ['Oxidation is…',['loss of electrons','gain of electrons','gain of protons','loss of neutrons'],0,'LEO GER: Lose Electrons Oxidation, Gain Electrons Reduction.'],
  ['What is the oxidation number of an uncombined element such as O₂ or Fe?',['0','+1','−2','It depends on the element'],0,'Elements on their own always have oxidation number 0.'],
  ['In which compound is the oxidation number of O equal to −1?',['H₂O₂','H₂O','CO₂','OF₂'],0,'Peroxides contain O–O bonds; each O is −1. In OF₂, O is +2.'],
  ['In NaH, the oxidation number of hydrogen is…',['−1','+1','0','+2'],0,'In metal hydrides H is bonded to a less electronegative metal, so it is −1.'],
  ['When balancing in acid solution, oxygen atoms are balanced with…',['H₂O','O₂','OH⁻','H⁺'],0,'Add water for O, then H⁺ for H, then electrons for charge.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='ox')drawOC();if(tab==='bal')drawBC()}
addEventListener('resize',drawAll);
if(window.LabParts){window.__lp=LabParts.attach({key:'redox',wrap:$('#bc').parentElement,stage:$('#bc'),bar:$('#bBar'),max:2,parts:()=>{const G=BG;if(!G)return [];const c=$('#bc').getBoundingClientRect();return [
 {id:'up',name:'Oxidation arrow',what:'Above the equation: the atom whose oxidation number rises loses electrons (oxidized).',hint:'The red arc on top.',q:'Which arrow shows oxidation?',x:c.width/2,y:G.y-60,boxes:[[20,G.y-110,c.width-20,G.y-30]]},
 {id:'down',name:'Reduction arrow',what:'Below the equation: the atom whose oxidation number falls gains electrons (reduced).',hint:'The blue arc underneath.',q:'Which arrow shows reduction?',x:c.width/2,y:G.y+40,boxes:[[20,G.y+5,c.width-20,G.y+80]]}]}})}
readColors();oUI();blUI();setExK('ox');nextQ();themeLabel();
