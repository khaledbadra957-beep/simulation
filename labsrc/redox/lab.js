/* =========================================================
   OXIDATION NUMBERS
   ========================================================= */
const G1=['Li','Na','K','Rb','Cs'],G2=['Be','Mg','Ca','Sr','Ba'],USUAL={S:-2,N:-3,P:-3,C:-4,Se:-2,Cl:-1,Br:-1,I:-1};
const ENV={F:3.98,O:3.44,Cl:3.16,N:3.04,Br:2.96,I:2.66,S:2.58,C:2.55,H:2.20,P:2.19,Se:2.55};
// A final digit in MnO4- is a subscript. Fe2+ and SO4^2- specify the charge.
function normalizeFormula(raw) {
  return String(raw).trim().replace(/\s+/g,'')
    .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([⁺⁻])$/, '^$1$2')
    .replace(/^([^^]+[0-9₀-₉])([⁺⁻+−-])$/, (all, body, sign) =>
      /^[A-Z][a-z]?\d+$/.test(body) ? all : body + '^' + sign);
}
function parseF(raw){let s=normalizeFormula(raw).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).replace(/[₀₁₂₃₄₅₆₇₈₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/⁺/g,'+').replace(/[⁻−]/g,'-');
 let q=0;const m=s.match(/\^?(\d*)([+-])$/);if(m){q=(m[1]?+m[1]:1)*(m[2]==='+'?1:-1);s=s.slice(0,s.length-m[0].length);if(m[1]&&/\d$/.test(s)===false){}}
 const order=[],cnt={};const st=[{}];let i=0;const add=(o,e,n)=>{o[e]=(o[e]||0)+n};
 while(i<s.length){const ch=s[i];if(ch==='('){st.push({});i++}else if(ch===')'){i++;let n='';while(/\d/.test(s[i]||''))n+=s[i++];const g=st.pop();for(const e in g)add(st[st.length-1],e,g[e]*(n?+n:1))}else{const mm=s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);if(!mm)return null;i+=mm[0].length;if(!order.includes(mm[1]))order.push(mm[1]);add(st[st.length-1],mm[1],mm[2]?+mm[2]:1)}}
 if(st.length!==1)return null;return {order,c:st[0],q,s}}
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
const prettyF=f=>{const P=parseF(f);if(!P)return f;let s=P.s;s=s.replace(/(\d+)/g,d=>d.split('').map(x=>'₀₁₂₃₄₅₆₇₈₉'[+x]).join(''));if(P.q)s+=(Math.abs(P.q)>1?sup(Math.abs(P.q)):'')+(P.q>0?'⁺':'⁻');return s};
const sgn=v=>v===0?'0':(v>0?'+':'−')+(Number.isInteger(Math.abs(v))?Math.abs(v):fx(Math.abs(v),2));
const OX={f:'KClO3'};
$('#oF').innerHTML=OXL.map(f=>`<option value="${f}">${prettyF(f)}</option>`).join('');$('#oF').onchange=e=>{OX.f=e.target.value;$('#oT').value='';oUI()};$('#oT').addEventListener('input',e=>{if(e.target.value.trim()){OX.f=e.target.value.trim()}oUI()});
function oUI(){const P=parseF(OX.f);if(!P){$('#oRules').innerHTML='I cannot read that formula. Try Na2Cr2O7 or SO4^2-.';OX.res=null;drawOC();return}const r=oxNums(P);OX.res={P,r};
 $('#oRules').innerHTML=(r.ok?'':'<b>This one has more than one unknown element.</b> ')+'<ol style="margin:0;padding-left:18px">'+r.rules.map(x=>`<li>${x}</li>`).join('')+'</ol>'+(r.ok&&P.order.length>1?`<p style="margin:6px 0 0">${P.order.map(e=>`${P.c[e]>1?P.c[e]+' × ':''}(${sgn(r.k[e])})`).join(' + ')} = ${P.q}</p>`:'');drawOC()}
let OG=null;
function drawOC(){const c=$('#oc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const R=OX.res;if(!R)return;const {P,r}=R;
 const fs=Math.min(84,w/(P.order.length*2.8+2)),y=h*.55;X.font=`700 ${fs}px "IBM Plex Mono",monospace`;const parts=P.order.map(e=>({e,n:P.c[e]}));
 const widths=parts.map(p=>Math.max(X.measureText(p.e).width+(p.n>1?X.measureText(String(p.n)).width*.6:0),fs*1.15)+fs*.25),tot=widths.reduce((a,b)=>a+b,0)+(P.q?fs:0);let x=w/2-tot/2;OG={y,fs};
 parts.forEach((p,i)=>{X.font=`700 ${fs}px "IBM Plex Mono",monospace`;const ew=X.measureText(p.e).width;txt(X,p.e,x,y,C.ink,fs,'left','alphabetic',700);if(p.n>1)txt(X,String(p.n),x+ew+2,y+fs*.25,C.ink,fs*.55,'left','alphabetic',700);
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

/* Solve it · one net ionic reaction per run */
(() => {
  const host = $('#solver');
  // Molar masses (g/mol) from labsrc/mole/lab.js AM. Ion masses exclude counterions.
  const mass = {Zn:65.38, Cu:63.55, Al:26.98, Fe:55.85, Ag:107.87, Mn:54.94, O:16.00};
  // Standard reduction potentials (V) from galvanic-cell-lab.html M, including Fe's third decimal.
  const potential = {Zn:-0.76, Cu:0.34, Al:-1.66, Fe:-0.447, Ag:0.80};
  const problems = [
    {id:'A1', from:['Zn','Cu2+'], to:['Zn2+','Cu'], grams:[6.54, 9.53], actual:5.42},
    {id:'A2', from:['Cu','Ag+'], to:['Cu2+','Ag'], grams:[5.08, 10.8], actual:9.18},
    {id:'B', from:['Al','Cu2+'], to:['Al3+','Cu'], grams:[2.70, 7.63], actual:6.40},
    {id:'C', from:['Fe','Cu2+'], to:['Fe2+','Cu'], grams:[8.38, 5.08], actual:4.12},
    {id:'D', from:['Fe2+','MnO4^-'], to:['Fe3+','Mn2+'], grams:[5.59, 3.57], actual:0.945, acid:true}
  ];
  const labels = [
    ['Oxidation numbers','أعداد التأكسد'], ['Oxidation and reduction','الأكسدة والاختزال'],
    ['Half-reactions','نصفا التفاعل'], ['Overall equation','المعادلة الكلية'],
    ['Cell potential','جهد الخلية'], ['Reactant amounts','كميات المواد المتفاعلة'],
    ['Percent yield','المردود المئوي']
  ];
  const hints = [
    ['A free element is 0. A single-atom ion has its own charge.','عدد تأكسد العنصر الحر صفر، وللأيون الأحادي الذرة يساوي شحنته.'],
    ['An increase means loss of electrons. The donor reduces the other reactant.','ارتفاع عدد التأكسد يعني فقدان إلكترونات. يختزل المانح المادة الأخرى.'],
    ['Use the change in oxidation number to count electrons. Balance charge on each side.','احسب الإلكترونات من التغيّر في عدد التأكسد. وازن الشحنة في طرفي كل نصف تفاعل.'],
    ['Find the smallest common multiple of the two electron counts. Divide it by each count.','أوجد المضاعف المشترك الأصغر لعددي الإلكترونات، ثم اقسمه على كل عدد.'],
    ['Use the reduction potentials as listed. Subtract the anode value with its sign.','استخدم جهود الاختزال كما وردت. اطرح جهد المصعد مع مراعاة إشارته.'],
    ['Divide grams by g/mol. Divide each mole amount by its coefficient. The smaller result sets the reaction extent.','اقسم الكتلة على الكتلة المولية، ثم اقسم عدد مولات كل مادة على معاملها. تحدد القيمة الأصغر مدى التفاعل.'],
    ['Use the limiting amount and the mole ratio to find product moles. Multiply by molar mass.','استخدم مولات المادة المحدِّدة والنسبة المولية لإيجاد مولات الناتج، ثم اضرب في كتلته المولية.']
  ];
  let arabic = false, sound = false, audio;
  let index = 0, step = 0, solved = false, hinted = false;
  let fields = [];
  const t = (en, ar) => arabic ? ar : en;
  const chem = value => '<bdi dir="ltr">' + value + '</bdi>';
  const three = n => n.toPrecision(3);
  const term = (n, formula) => (n === 1 ? '' : n) + formula;
  const electrons = n => term(n, 'e⁻');
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  function analyze(problem, grams = problem.grams) {
    const {from, to, acid} = problem;
    const atoms = from.map(f => parseF(f).order[0]);
    const numbers = [from, to].map(side => side.map((f,i) => oxNums(parseF(f)).k[atoms[i]]));
    const lost = numbers[1][0] - numbers[0][0];
    const gained = numbers[0][1] - numbers[1][1];
    const factor = gcd(lost, gained);
    const coefficients = [gained / factor, lost / factor];
    const [a,b] = coefficients;
    const [donor, acceptor] = from.map(prettyF);
    const [ion, product] = to.map(prettyF);
    const half = [
      donor + ' → ' + ion + ' + ' + electrons(lost),
      acceptor + (acid ? ' + 8H⁺' : '') + ' + ' + electrons(gained) + ' → ' + product + (acid ? ' + 4H₂O' : '')
    ];
    const skeleton = donor + ' + ' + acceptor + ' → ' + ion + ' + ' + product;
    const equation = term(a,donor) + ' + ' + term(b,acceptor) + (acid ? ' + 8H⁺' : '') +
      ' → ' + term(a,ion) + ' + ' + term(b,product) + (acid ? ' + 4H₂O' : '');
    const totals = side => {
      const sum = {charge:0};
      for (const [formula,n] of side) {
        const parsed = parseF(formula);
        sum.charge += n * parsed.q;
        for (const [element,count] of Object.entries(parsed.c)) {
          sum[element] = (sum[element] || 0) + n * count;
        }
      }
      return sum;
    };
    const leftSide = totals([[from[0],a],[from[1],b],...(acid ? [['H+',8]] : [])]);
    const rightSide = totals([[to[0],a],[to[1],b],...(acid ? [['H2O',4]] : [])]);
    const keys = new Set([...Object.keys(leftSide), ...Object.keys(rightSide)]);
    if ([...keys].some(key => leftSide[key] !== rightSide[key])) throw Error('Unbalanced reaction ' + problem.id);
    const {charge,...countsByAtom} = rightSide;
    const counts = Object.entries(countsByAtom).map(([atom,n]) => atom + ' × ' + n).join(', ');
    const molar = from.map(f => Object.entries(parseF(f).c).reduce((sum,[el,n]) => sum + mass[el] * n, 0));
    const moles = grams.map((g,i) => g / molar[i]);
    const extent = moles.map((n,i) => n / coefficients[i]);
    const limit = extent[0] < extent[1] ? 0 : 1;
    const excess = 1 - limit;
    const used = extent[limit] * coefficients[excess] * molar[excess];
    const left = grams[excess] - used;
    const theoretical = extent[limit] * b * mass[atoms[1]];
    const actual = grams === problem.grams ? problem.actual : +three(theoretical * (0.65 + Math.random() * 0.3));
    const volts = acid ? null : atoms.map(el => potential[el]);
    const decimals = atoms[0] === 'Fe' ? 3 : 2;
    const cell = acid ? null : (volts[1] - volts[0]).toFixed(decimals);
    const potentials = acid ? [] : volts.map((v,i) => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(i ? 2 : decimals));
    const voltageWork = acid ? '' : potentials[1] + ' − (' + potentials[0] + ') = +' + cell + ' V';
    return {acid, atoms, numbers, lost, gained, coefficients, donor, acceptor, ion, product, half, skeleton,
      equation, charge, counts, grams, molar, moles, extent, limit, excess, used, left,
      theoretical, actual, percent:100 * actual / theoretical, potentials, cell, voltageWork};
  }
  let run = analyze(problems[0]);

  function newNumbers() {
    // Choose distinct reaction extents so there is always a measurable excess.
    const limit = Math.random() < 0.5 ? 0 : 1;
    const amount = (2 + Math.floor(Math.random() * 9)) / 100;
    const grams = run.molar.map((m,i) => {
      const scale = i === limit ? 1 : 1.25 + Math.random() * 0.5;
      const g = +three(m * run.coefficients[i] * amount * scale);
      return g === run.grams[i] ? +three(g * 1.05) : g;
    });
    start(index, grams);
  }

  function start(i, grams) {
    index = i;
    run = analyze(problems[i], grams);
    moveTo(0);
  }

  function moveTo(next) {
    step = next;
    solved = hinted = false;
    render(false);
    $('#solveTitle').focus({preventScroll:true});
    $('#p-solve').scrollTop = 0;
    if (matchMedia('(max-width:860px)').matches) {
      window.scrollTo(0,0);
      if (step === 7) $('.results').scrollIntoView({block:'center'});
    }
  }

  // Answers are tapped, not typed, wherever the answer is a choice:
  // a − / + stepper for whole numbers, and a row of chips for words and formulas.
  // A hidden input keeps each value, so checking works the same for every kind.
  function field(label, answer, why, options, unit = '') {
    const i = fields.length, id = 'solveField' + i;
    const numeric = !!options && options.every(o => /^[−+]?\d+$/.test(o));
    fields.push({answer, why, options, numeric, start: numeric ? (options[0] === '0' ? 1 : Math.max(0, options.indexOf('0'))) : 0});
    if (!options) return '<label><span>' + label + '</span><span class="entry" dir="ltr"><input id="' + id +
      '" inputmode="decimal" autocomplete="off" dir="ltr">' + unit + '</span></label>';
    const hidden = '<input type="hidden" id="' + id + '">';
    if (numeric) return '<div class="pick"><span id="' + id + 'L">' + label + '</span><span class="stepper" dir="ltr">' +
      '<button type="button" class="stepBtn" data-f="' + i + '" data-d="-1" aria-label="' + t('Lower','أقل') + '">−</button>' +
      '<span class="stepVal" id="' + id + 'V" role="spinbutton" tabindex="0" data-f="' + i + '" aria-labelledby="' + id + 'L"' +
      ' aria-valuetext="—">—</span>' +
      '<button type="button" class="stepBtn" data-f="' + i + '" data-d="1" aria-label="' + t('Higher','أعلى') + '">+</button>' + hidden + '</span></div>';
    return '<div class="pick wide"><span id="' + id + 'L">' + label + '</span><span class="chips" role="radiogroup" id="' + id +
      'V" aria-labelledby="' + id + 'L">' + options.map((o,k) => '<button type="button" role="radio" aria-checked="false" class="chip" data-f="' +
      i + '" data-v="' + k + '"' + (/[؀-ۿ]/.test(o) ? '' : ' dir="ltr"') + '>' + o + '</button>').join('') + '</span>' + hidden + '</div>';
  }

  const fieldValue = i => $('#solveField' + i)?.value ?? '';
  const picked = i => fieldValue(i) === '' ? null : +fieldValue(i);
  const pickedText = i => picked(i) === null ? null : fields[i].options[picked(i)];

  function syncField(i) {
    const f = fields[i];
    if (!f || !f.options) return;
    const value = fieldValue(i), ui = $('#solveField' + i + 'V');
    if (f.numeric) {
      ui.textContent = value === '' ? '—' : f.options[value];
      ui.setAttribute('aria-valuetext', ui.textContent);
      ui.classList.toggle('set', value !== '');
    } else {
      [...ui.querySelectorAll('.chip')].forEach((chip,k) => {
        const on = chip.dataset.v === value;
        chip.setAttribute('aria-checked', String(on));
        chip.tabIndex = on || (value === '' && k === 0) ? 0 : -1;
      });
    }
  }

  function setField(i, value) {
    $('#solveField' + i).value = value === '' ? '' : String(value);
    syncField(i);
    $('#solveField' + i + 'V').removeAttribute('aria-invalid');
    updateScene();
  }

  function wirePicks() {
    $$('#solveForm .stepBtn').forEach(button => button.onclick = () => {
      const i = +button.dataset.f, f = fields[i], value = fieldValue(i);
      setField(i, value === '' ? f.start : Math.min(f.options.length - 1, Math.max(0, +value + +button.dataset.d)));
      tap();
    });
    $$('#solveForm .stepVal').forEach(ui => ui.onkeydown = event => {
      const d = {ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1}[event.key];
      if (!d) return;
      event.preventDefault();
      const button = ui.parentElement.querySelector('[data-d="' + d + '"]');
      if (!button.disabled) button.click();
    });
    $$('#solveForm .chip').forEach(chip => {
      chip.onclick = () => { setField(+chip.dataset.f, chip.dataset.v); tap(); };
      chip.onkeydown = event => {
        const rtl = getComputedStyle(chip.parentElement).direction === 'rtl';
        const d = {ArrowDown:1, ArrowUp:-1, ArrowRight:rtl ? -1 : 1, ArrowLeft:rtl ? 1 : -1}[event.key];
        if (!d) return;
        event.preventDefault();
        const chips = [...chip.parentElement.querySelectorAll('.chip')];
        const next = chips[(chips.indexOf(chip) + d + chips.length) % chips.length];
        next.focus();
        next.click();
      };
    });
  }

  function working() {
    const r = run, species = [r.donor,r.acceptor];
    const transfer = r.coefficients[0] * r.lost;
    const numberChanges = r.atoms.map((atom,i) => atom + ' ' + sgn(r.numbers[0][i]) + ' → ' + sgn(r.numbers[1][i]));
    const spontaneous = t('Spontaneous','تلقائي');
    const missing = t('Both couples are missing from the Galvanic Cell table. Skip the voltage calculation.',
      'لا يتضمن جدول الخلية الجلفانية أيًّا من الزوجين. نتجاوز حساب الجهد.');
    const pair = (i,title,body) => '<div class="part ' + (i ? 'gain' : 'loss') +
      (i && r.acid && step === 2 ? ' acid' : '') + '"><strong>' + title + '</strong>' + body + '</div>';
    const countError = t('Use the change per atom. A final charge alone can give the wrong electron count.',
      'استخدم التغيّر لكل ذرة. قد تعطي الشحنة النهائية وحدها عددًا خاطئًا للإلكترونات.');
    const ratioError = t('Compare moles divided by coefficients. A smaller mass or mole count alone can mislead.',
      'قارن ناتج قسمة المولات على المعاملات. قد تكون المقارنة بالكتلة أو المولات وحدها مضللة.');
    const digit = [0,1,2,3,4,5,6,7,8];
    let prompt, body, explanation, hint = t(...hints[step]);

    switch (step) {
      case 0: {
        prompt = t('Assign each atom a number before and after the reaction.','حدّد عدد تأكسد كل ذرة قبل التفاعل وبعده.');
        if (r.acid) hint += ' ' + t('In permanganate, x + 4(−2) = −1.','في البرمنغنات، ') + (arabic ? chem('x + 4(−2) = −1') : '');
        const values = [-2,-1,0,1,2,3,4,5,6,7,8];
        body = r.atoms.map((atom,i) => '<div class="part"><strong>' + chem(atom) + '</strong>' +
          [species[i], [r.ion,r.product][i]].map((f,j) => {
            const n = r.numbers[j][i];
            const why = f === 'MnO₄⁻'
              ? t('−1 is the whole ion’s charge. Include all four oxygens at −2.','الشحنة −١ للأيون كله. احسب ذرات الأكسجين الأربع، وعدد تأكسد كل منها −٢.')
              : n === 0 ? t('A free metal has no ionic charge. Its oxidation number is zero.','الفلز الحر متعادل، وعدد تأكسده صفر.')
              : t('For a single-atom ion use its signed charge, including the plus sign.','عدد تأكسد الأيون الأحادي الذرة يساوي شحنته بإشارتها.');
            return field(t(j ? 'After' : 'Before', j ? 'بعد' : 'قبل') + ' · ' + chem(f), values.indexOf(n), why, values.map(sgn));
          }).join('') + '</div>').join('');
        explanation = numberChanges.map(chem).join(' · ');
        break;
      }
      case 1: {
        prompt = t('Who transfers electrons? Name both agents.','من ينقل الإلكترونات؟ حدّد العاملين.');
        const choices = [...species].sort();
        body = r.atoms.map((atom,i) => {
          const why = i ? t('The electron acceptor is reduced. It oxidizes its partner.','مستقبِل الإلكترونات يُختزل ويؤكسد المادة الأخرى.')
            : t('The donor loses electrons. It reduces its partner and is itself oxidized.','يفقد المانح إلكترونات. يختزل المادة الأخرى ويتأكسد هو.');
          const role = i ? t('Oxidizing agent','العامل المؤكسِد') : t('Reducing agent','العامل المختزِل');
          return pair(i, chem(numberChanges[i]),
            field(chem(species[i]), i, t('Losing negative charge raises the oxidation number. Gaining it lowers the number.',
              'فقدان الشحنة السالبة يرفع عدد التأكسد واكتسابها يخفضه.'),
              [t('Loses e⁻ · oxidized','يفقد إلكترونات ويتأكسد'),t('Gains e⁻ · reduced','يكتسب إلكترونات ويُختزل')]) +
            field(role,choices.indexOf(species[i]),why,choices));
        }).join('');
        explanation = chem(r.donor) + ' ' + t('reduces','يختزل') + ' ' + chem(r.acceptor);
        break;
      }
      case 2: {
        prompt = t('Complete both half-reactions. Enter 1 when needed.','أكمل نصفي التفاعل. أدخل ١ عند الحاجة.');
        if (r.acid) hint = t('Balance O with water, H with H⁺, then charge with electrons.','وازن الأكسجين بالماء، والهيدروجين بأيونات الهيدروجين، ثم الشحنة بالإلكترونات.');
        const side = [t('Left','اليسار'), t('Right','اليمين')];
        body = r.half.map((h,i) => {
          const acid = i && r.acid;
          const skeleton = i ? r.acceptor + (acid ? ' + □H⁺' : '') + ' → ' + r.product + (acid ? ' + □H₂O' : '') : r.donor + ' → ' + r.ion;
          return pair(i, t(i ? 'Reduction' : 'Oxidation',i ? 'الاختزال' : 'الأكسدة') + ' · ' + chem(solved ? h : skeleton),
            (acid ? field(chem('H₂O'),4,t('One water balances one O atom.','كل جزيء ماء يوازن ذرة أكسجين واحدة.'),digit) +
              field(chem('H⁺'),8,t('Each water contains two H atoms.','في كل جزيء ماء ذرتا هيدروجين.'),digit) : '') +
            field(t('Side for e⁻','طرف الإلكترونات'),1-i,t('Lost electrons are products. Gained electrons are reactants.',
              'الإلكترونات المفقودة من النواتج والمكتسبة من المتفاعلات.'),side) +
            field(t('Number of e⁻','عدد الإلكترونات'),i ? r.gained : r.lost,countError,digit));
        }).join('');
        explanation = t('Each half balances atoms and charge.','تتساوى أعداد الذرات والشحنات في طرفي كل نصف تفاعل.');
        break;
      }
      case 3:
        prompt = t('Multiply both halves. How many electrons cancel on each side?','اضرب نصفي التفاعل. كم إلكترونًا يُحذف من كل طرف؟');
        body = r.half.map((h,i) => pair(i,chem(h),field(t('Multiply by','اضرب في'),r.coefficients[i],
          t('Multiply the entire half-reaction so both sides transfer the same number of electrons.',
            'اضرب نصف التفاعل كاملًا ليتساوى عدد الإلكترونات المفقودة والمكتسبة.'),digit))).join('') +
          field(t('Electrons per side','الإلكترونات في كل طرف'),transfer,
            t('Cancel matching electrons in pairs. Do not add the two counts.','احذف الإلكترونات المتساوية من الطرفين دون جمع العددين.'),digit);
        explanation = t('Cancel','احذف') + ' ' + chem(electrons(transfer)) + ' ' + t('from both sides.','من الطرفين.') +
          '<br>' + t('Each side','كل طرف') + ' · ' + chem(r.counts) + ' · ' +
          t('charge','الشحنة') + ' ' + chem(sgn(r.charge));
        break;
      case 4:
        if (r.acid) {
          prompt = t('Can we calculate E°cell from the Galvanic Cell table?','هل يمكن حساب جهد الخلية القياسي من جدول الخلية الجلفانية؟');
          hint = t('Look for both ion pairs. The table only lists metal ions reduced to metals.',
            'ابحث عن الزوجين. يعرض الجدول اختزال أيونات الفلزات إلى فلزات فقط.');
          body = '<p>' + chem('Fe³⁺/Fe²⁺ · MnO₄⁻/Mn²⁺') + '</p>' +
            field(t('Available entries','القيم المتاحة'),2,t('Fe²⁺/Fe is a different couple. An unknown potential is not zero.',
              'للحديد الفلزي زوج مختلف. لا يجوز افتراض أن الجهد المجهول يساوي صفرًا.'),
              [t('Both','كلاهما'),t('Iron only','الحديد فقط'),t('Neither','لا أحد منهما')]);
          explanation = missing;
        } else {
          prompt = t('Find the standard cell potential. Is the reaction spontaneous under standard conditions?',
            'احسب جهد الخلية القياسي. هل التفاعل تلقائي في الظروف القياسية؟');
          const table = [r.ion + '/' + r.donor, r.acceptor + '/' + r.product];
          body = '<p>' + t('Standard reduction potentials','جهود الاختزال القياسية') + ' · ' +
            table.map((p,i) => chem(p + '  ' + r.potentials[i] + ' V')).join(' · ') + '</p>' +
            '<p>' + chem('E°<sub>cell</sub> = E°<sub>cathode</sub> − E°<sub>anode</sub>') + '</p>' +
            field(chem('E°cell'),r.cell,t('Subtract the reduction potential of the oxidized species’ couple. Never multiply volts by a coefficient.',
              'اطرح جهد اختزال زوج المادة التي تأكسدت. لا تضرب الجهد في المعامل.'),null,'V') +
            field(t('Reaction','التفاعل'),0,t('Positive E°cell means the forward reaction is spontaneous under standard conditions.',
              'الجهد القياسي الموجب يعني أن التفاعل الأمامي تلقائي في الظروف القياسية.'),[spontaneous,t('Nonspontaneous','غير تلقائي')]);
          explanation = chem(r.voltageWork + ' > 0') + ' · ' + spontaneous;
        }
        break;
      case 5: {
        prompt = t('Find the limiting reactant and the mass left over. Use 3 significant figures.',
          'حدّد المادة المحدِّدة للتفاعل والكتلة المتبقية. استخدم ثلاثة أرقام معنوية.');
        const choices = [...species].sort();
        body = species.map((f,i) => field(chem(f + ' · ' + r.molar[i].toFixed(2) + ' g/mol'),r.moles[i],
          t('Divide mass by molar mass first. The coefficient comes later.','اقسم الكتلة على الكتلة المولية أولًا، ثم استخدم المعامل.'),null,'mol')).join('') +
          field(t('Limiting reactant','المادة المحدِّدة'),choices.indexOf(species[r.limit]),ratioError,choices) +
          field(t('Excess reactant','المادة الفائضة'),choices.indexOf(species[r.excess]),ratioError,choices) +
          field(t('Excess left','الكتلة المتبقية'),r.left,t('Subtract only the mass consumed. Use the mole ratio before converting back to grams.',
            'اطرح الكتلة المستهلكة فقط. استخدم النسبة المولية قبل التحويل إلى غرامات.'),null,'g');
        explanation = species.map((f,i) => chem(f + ' · ' + r.moles[i].toPrecision(5) + ' ÷ ' + r.coefficients[i] + ' ≈ ' + three(r.extent[i]) + ' mol')).join(' · ') +
          '<br>' + t('Mass used','الكتلة المستهلكة') + ' · ' + chem(species[r.excess] + ' · ' + r.extent[r.limit].toPrecision(5) +
            ' × ' + r.coefficients[r.excess] + ' × ' + r.molar[r.excess].toFixed(2) + ' ≈ ' + r.used.toPrecision(5) + ' g') +
          '<br>' + t('Mass left','الكتلة المتبقية') + ' · ' + chem(three(r.grams[r.excess]) + ' − ' + r.used.toPrecision(5) + ' ≈ ' + three(r.left) + ' g');
        break;
      }
      case 6:
        hint += ' ' + t('Percent yield = actual mass ÷ theoretical mass × 100.','المردود المئوي = الكتلة الفعلية ÷ الكتلة النظرية × ١٠٠.');
        prompt = t('Find the theoretical mass, then the percent yield. Use 3 significant figures.',
          'احسب الكتلة النظرية ثم المردود المئوي. استخدم ثلاثة أرقام معنوية.');
        body = '<p>' + t('Limiting reactant','المادة المحدِّدة') + ' · ' + chem(species[r.limit] + ' · ' + three(r.grams[r.limit]) + ' g ÷ ' +
          r.molar[r.limit].toFixed(2) + ' g/mol') + '</p><p>' + t('Product','الناتج') + ' · ' +
          chem(r.product + ' · ' + mass[r.atoms[1]].toFixed(2) + ' g/mol') + '</p>' +
          field(t('Theoretical mass','الكتلة النظرية'),r.theoretical,t('The mole ratio links the limiting reactant to the product. A mass ratio cannot replace it.',
            'تربط النسبة المولية المادة المحدِّدة بالناتج. لا تستخدم نسبة الكتل بدلًا منها.'),null,'g') +
          field(t('Percent yield','المردود المئوي'),r.percent,t('Put actual mass on top, divide by theoretical mass and multiply by 100.',
            'ضع الكتلة الفعلية في البسط واقسمها على الكتلة النظرية ثم اضرب في ١٠٠.'),null,'%');
        explanation = chem(r.moles[r.limit].toPrecision(5) + ' mol × ' + r.coefficients[1] + '/' + r.coefficients[r.limit] +
          ' × ' + mass[r.atoms[1]].toFixed(2) + ' g/mol ≈ ' + three(r.theoretical) + ' g') +
          '<br>' + chem(three(r.actual) + ' ÷ ' + r.theoretical.toPrecision(5) + ' × 100 ≈ ' + three(r.percent) + '%');
        break;
    }
    return {prompt, body, explanation, hint};
  }


  /* ---------- The moving picture above the answers ---------- */
  // One SVG per step. It redraws when a value is tapped or typed, so students
  // see their own numbers in the picture before they press Check.
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const isAr = s => /[؀-ۿ]/.test(s);
  const textW = (s, px) => [...String(s)].reduce((w,c) => w + px * (/[₀-₉⁰-⁹⁺⁻]/.test(c) ? .45 : /[A-Z0-9]/.test(c) ? .66 : /[ .·]/.test(c) ? .3 : .55), 0);
  // Arabic text runs right to left, which swaps what start and end mean; swap them back so the text sits where the layout put it.
  const tx = (x, y, s, cls = '', anchor = 'middle', px = 0) => {
    const rtl = isAr(s), a = rtl && anchor !== 'middle' ? (anchor === 'start' ? 'end' : 'start') : anchor;
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + cls + '"' +
      ' text-anchor="' + a + '"' + (px ? ' font-size="' + px.toFixed(1) + '"' : '') + (rtl ? ' direction="rtl"' : '') + '>' + esc(s) + '</text>';
  };
  const pillW = (label, px) => textW(label, px) + px * 1.2;
  const pill = (cx, cy, label, cls, px) => {
    const w = pillW(label, px), h = px * 1.9;
    return '<g class="pill ' + cls + '"><rect x="' + (cx - w / 2).toFixed(1) + '" y="' + (cy - h / 2).toFixed(1) + '" width="' + w.toFixed(1) +
      '" height="' + h.toFixed(1) + '" rx="' + (h / 2).toFixed(1) + '"/>' + tx(cx, cy + px * .36, label, 'ptx', 'middle', px) + '</g>';
  };
  // An electron: a small orange ball with a minus sign.
  const electron = (x, y, rad = 7, cls = '') => '<g class="el ' + cls + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><circle r="' + rad +
    '"/><text y="' + (rad * .45).toFixed(1) + '" font-size="' + (rad * 1.5).toFixed(1) + '" text-anchor="middle">−</text></g>';
  // Electrons that keep moving along a path. Negative begin times spread them out from the first frame.
  const flow = (d, n, dur, rad = 7) => still() ? '' : Array.from({length:n}, (_,k) =>
    '<g class="el"><circle r="' + rad + '"/><text y="' + (rad * .45).toFixed(1) + '" font-size="' + (rad * 1.5).toFixed(1) +
    '" text-anchor="middle">−</text><animateMotion dur="' + dur + 's" repeatCount="indefinite" begin="-' + (k * dur / n).toFixed(2) +
    's" path="' + d + '"/></g>').join('');
  // Fit one row of items to the width. A gap item is a plus or an arrow.
  function fitRow(items, W, px, minPx = 12) {
    const widths = p => items.map(it => it.w ? it.w(p) : it.sep ? p * (W < 520 ? 1.1 : 1.5) : pillW(it.label, p));
    const gap = W < 520 ? 4 : 8;
    let ws = widths(px), total = () => ws.reduce((a,b) => a + b, 0) + gap * (items.length - 1);
    while (px > minPx && total() > W - 16) { px -= .5; ws = widths(px); }
    let x = (W - total()) / 2;
    const xs = ws.map(w => { const c = x + w / 2; x += w + gap; return c; });
    return {px, xs, ws};
  }
  const sepTx = (x, cy, s, px) => tx(x, cy + px * .36, s, 'sep', 'middle', px);

  // Steps 1 and 2, and the results: the reaction itself, with oxidation numbers and electron arrows.
  function sceneReaction(W, mode) {
    const r = run, done = mode === 'done';
    const names = [r.donor, r.acceptor, r.ion, r.product].map((f,k) => (done && r.coefficients[k % 2] > 1 ? r.coefficients[k % 2] : '') + f);
    const items = [{label:names[0]},{sep:1},{label:names[1]},{sep:1},{label:names[2]},{sep:1},{label:names[3]}];
    const L = fitRow(items, W, W < 520 ? 19 : 24), px = L.px, ph = px * 1.9;
    const arcs = mode !== 'ox', cy = (arcs ? 76 : 30) + ph / 2 + 30, xs = [L.xs[0], L.xs[2], L.xs[4], L.xs[6]];
    const side = ['loss','gain','loss','gain'];
    const truth = [r.numbers[0][0], r.numbers[0][1], r.numbers[1][0], r.numbers[1][1]].map(sgn);
    const known = mode !== 'ox' || solved;
    // Field order in step 1: donor before, ion after, acceptor before, product after.
    const shown = known ? truth : [0,2,1,3].map(pickedText);
    let svg = '';
    names.forEach((n,k) => svg += pill(xs[k], cy, n, known ? side[k] : '', px));
    svg += sepTx(L.xs[1], cy, '+', px) + sepTx(L.xs[3], cy, '→', px) + sepTx(L.xs[5], cy, '+', px);
    const by = cy - ph / 2 - 20;
    shown.forEach((v,k) => {
      const cls = known ? side[k] : v === null ? 'unk' : 'pick';
      svg += '<g class="badge ' + cls + (known && mode === 'ox' ? ' pop' : '') + '"><circle cx="' + xs[k].toFixed(1) + '" cy="' + by.toFixed(1) + '" r="16"/>' +
        tx(xs[k], by + 5, v === null ? '?' : v, 'btx', 'middle', 14) + '</g>';
    });
    if (mode !== 'ox') {
      // Which way did the student say each atom changes? After Check, the true answer.
      const role = i => solved || done ? i : picked(i * 2);
      const arc = (i, d, lx, ly, count) => {
        const c = role(i), cls = c === null ? 'unk' : c ? 'gain' : 'loss';
        const name = c === null ? '?' : c ? t('reduction','اختزال') : t('oxidation','أكسدة');
        return '<path class="arc ' + cls + '" d="' + d + '" marker-end="url(#solveHead' + (c === null ? 'U' : c ? 'G' : 'L') + ')"/>' +
          tx(lx, ly, name, 'alab arcl c-' + cls, 'middle', 14) + (solved || done ? tx(lx, ly + (i ? 17 : -16), count, 'arcn data c-' + cls, 'middle', 13) : '');
      };
      const top = by - 46, bot = cy + ph / 2 + 44;
      svg += arc(0, 'M' + xs[0] + ' ' + (by - 17) + ' C' + xs[0] + ' ' + top + ' ' + xs[2] + ' ' + top + ' ' + xs[2] + ' ' + (by - 19),
        (xs[0] + xs[2]) / 2, top - 4, '−' + electrons(r.lost));
      svg += arc(1, 'M' + xs[1] + ' ' + (cy + ph / 2 + 2) + ' C' + xs[1] + ' ' + bot + ' ' + xs[3] + ' ' + bot + ' ' + xs[3] + ' ' + (cy + ph / 2 + 4),
        (xs[1] + xs[3]) / 2, bot + 12, '+' + electrons(r.gained));
      if (solved || done) {
        const y0 = cy + ph / 2 + 3, mid = (xs[0] + xs[1]) / 2;
        svg += flow('M' + xs[0] + ' ' + y0 + ' Q' + mid + ' ' + (y0 + 34) + ' ' + xs[1] + ' ' + y0, 3, 1.8, 6);
      }
    }
    const H = cy + ph / 2 + (arcs ? 86 : 26);
    const label = known ? names.map((n,k) => n + ' ' + truth[k]).join(', ') : t('Reaction with oxidation numbers to fill in','التفاعل مع أعداد التأكسد المطلوبة');
    return {H, svg, label};
  }

  // Step 3: each half-reaction, with the electrons drawn on the side the student picked.
  function sceneHalves(W) {
    const r = run, rowH = r.acid ? 92 : 84, H = 30 + rowH * 2;
    let svg = '';
    [0,1].forEach(i => {
      const acid = i && r.acid, f = i === 0 ? 0 : acid ? 4 : 2;
      const sideV = solved ? 1 - i : picked(f);
      const raw = solved ? (i ? r.gained : r.lost) : pickedText(f + 1);
      const n = raw === null ? null : +raw;
      const water = acid ? (solved ? 4 : pickedText(2)) : null, hplus = acid ? (solved ? 8 : pickedText(3)) : null;
      const eLabel = (n === null ? '?' : n === 1 ? '' : n) + 'e⁻';
      const dots = n === null ? 1 : Math.min(n, 8);
      const eItem = {e:1, label:eLabel, w:p => textW(eLabel, p) + dots * p * .62 + 6};
      const cls = i ? 'gain' : 'loss';
      const items = [];
      const add = it => { if (items.length) items.push({sep:'+'}); items.push(it); };
      if (sideV === 0) add(eItem);
      add({label:i ? r.acceptor : r.donor, cls});
      if (acid) add({label:(hplus === null ? '□' : hplus === '1' ? '' : hplus) + 'H⁺', cls:'soft'});
      items.push({sep:'→'});
      const before = items.length;
      items.push({label:i ? r.product : r.ion, cls});
      if (acid) { items.push({sep:'+'}); items.push({label:(water === null ? '□' : water === '1' ? '' : water) + 'H₂O', cls:'soft'}); }
      if (sideV === 1) { items.push({sep:'+'}); items.push(eItem); }
      const L = fitRow(items, W, W < 520 ? 17 : 21, 11), px = L.px, cy = 14 + rowH * i + rowH / 2 + 12;
      svg += tx(W < 520 ? 10 : 16, cy - px * 1.9 / 2 - 10, i ? t('Reduction','الاختزال') : t('Oxidation','الأكسدة'), 'rowt c-' + cls, 'start', 14);
      let eX = null;
      items.forEach((it,k) => {
        const x = L.xs[k];
        if (it.sep) svg += sepTx(x, cy, k === before - 1 ? '→' : '+', px);
        else if (it.e) {
          const x0 = x - L.ws[k] / 2;
          svg += tx(x0, cy + px * .36, eLabel, 'data c-' + (n === null ? 'unk' : 'el'), 'start', px * .9);
          const dx = x0 + textW(eLabel, px) + px * .4;
          for (let d = 0; d < dots; d++) svg += n === null ? '<circle class="ghostEl" cx="' + (dx + d * px * .62) + '" cy="' + cy + '" r="' + px * .27 + '"/>'
            : electron(dx + d * px * .62, cy, px * .27, solved ? 'pop' : '');
          eX = x;
        } else svg += pill(x, cy, it.label, it.cls, px);
      });
      if (sideV === null) svg += tx(L.xs[before - 1], cy + px * 1.9 / 2 + 16, t('electrons go on which side?','في أي طرف الإلكترونات؟'), 'small', 'middle', 12);
      if (solved && eX !== null) {
        const sx = i ? eX : L.xs[0], ex = i ? L.xs[2] : eX, y = cy + px;
        svg += flow('M' + sx + ' ' + y + ' Q' + (sx + ex) / 2 + ' ' + (y + 18) + ' ' + ex + ' ' + y, 2, 1.6, px * .25);
      }
    });
    return {H, svg, label:r.half.join('; ')};
  }

  // Step 4: electrons lost (top) must equal electrons gained (bottom).
  function sceneBalance(W) {
    const r = run, H = 196, fsN = W < 520 ? 12 : 14,
      left = Math.max(W < 520 ? 66 : 90, Math.ceil(Math.max(...[r.donor, r.acceptor].map(n => [...('9 × ' + n)].length)) * fsN * .62) + (W < 520 ? 16 : 24)), right = W < 520 ? 74 : 110, area = W - left - right;
    const mult = [0,1].map(i => solved ? r.coefficients[i] : pickedText(i) === null ? null : +pickedText(i));
    const per = [r.lost, r.gained];
    const totals = mult.map((m,i) => m === null ? null : m * per[i]);
    let svg = '';
    const rowY = [62, 146];
    [0,1].forEach(i => {
      const cls = i ? 'gain' : 'loss', y = rowY[i], m = mult[i];
      svg += tx(W < 520 ? 8 : 14, y - 26, i ? t('Gained','مكتسبة') : t('Lost','مفقودة'), 'rowt c-' + cls, 'start', 14);
      const name = i ? r.acceptor : r.donor;
      svg += tx(W < 520 ? 8 : 14, y + 5, (m === null ? '?' : m) + ' × ' + name, 'data', 'start', fsN);
      if (m === null) { svg += '<rect class="ghostBox" x="' + left + '" y="' + (y - 16) + '" width="' + Math.max(40, area * .5) + '" height="32" rx="16"/>'; return; }
      const groupW = per[i] * 15 + 12, fit = Math.max(1, Math.floor(area / groupW)), show = Math.min(m, fit);
      for (let g = 0; g < show; g++) {
        const gx = left + g * groupW;
        svg += '<rect class="grp ' + cls + '" x="' + gx + '" y="' + (y - 14) + '" width="' + (groupW - 6) + '" height="28" rx="14"/>';
        for (let d = 0; d < per[i]; d++) svg += electron(gx + 10 + d * 15, y, 6);
      }
      if (m > show) svg += tx(left + show * groupW + 4, y + 5, '+' + (m - show), 'small', 'start', 13);
    });
    const ready = totals.every(v => v !== null), even = ready && totals[0] === totals[1];
    totals.forEach((v,i) => svg += tx(W - right + 10, rowY[i] + 5, '= ' + (v === null ? '?' : v) + 'e⁻', 'data', 'start', W < 520 ? 13 : 16));
    const mark = !ready ? '?' : even ? '=' : '≠', mcls = !ready ? 'unk' : even ? 'ok' : 'bad';
    svg += '<g class="mark ' + mcls + (even && solved ? ' pop' : '') + '"><circle cx="' + (W - right / 2 + 8) + '" cy="104" r="17"/>' +
      tx(W - right / 2 + 8, 111, mark, 'mtx', 'middle', 20) + '</g>';
    if (ready) svg += tx(left + area / 2, 108, even ? t('Electrons lost = electrons gained','المفقودة = المكتسبة')
      : t('Not equal yet. Change a multiplier.','غير متساوية بعد. غيّر أحد المعاملين.'), 'small c-' + (even ? 'ok' : 'bad'), 'middle', 13);
    if (solved && !still()) {
      // Each lost electron drops to a place in the gained row.
      const pos = (i) => { const out = []; const groupW = per[i] * 15 + 12;
        for (let g = 0; g < mult[i]; g++) for (let d = 0; d < per[i]; d++) out.push([left + g * groupW + 10 + d * 15, rowY[i]]); return out; };
      const a = pos(0), b = pos(1);
      a.slice(0, 12).forEach(([x,y],k) => { if (b[k] && x < W - right && b[k][0] < W - right)
        svg += '<g class="el fly"><circle r="6"/><animateMotion dur="2.4s" repeatCount="indefinite" begin="-' + (k * .12).toFixed(2) +
          's" path="M' + x + ' ' + y + ' L' + b[k][0] + ' ' + b[k][1] + '"/></g>'; });
    }
    return {H, svg, label:totals.map(v => v ?? '?').join(' and ') + ' electrons'};
  }

  // Step 5: the two couples on a line of reduction potentials. The arrow is the student's E°cell.
  function scenePotential(W) {
    const r = run, H = 218, x0 = W < 520 ? 22 : 40, x1 = W - (W < 520 ? 22 : 40), vmin = -2, vmax = 1;
    const X = v => x0 + (v - vmin) / (vmax - vmin) * (x1 - x0), y = 96;
    let svg = '<line class="axis" x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '"/>';
    for (let v = vmin; v <= vmax + 1e-9; v += .5) {
      const major = Number.isInteger(v);
      if (!major && W < 520) continue;
      svg += '<line class="tick" x1="' + X(v) + '" y1="' + (y - 5) + '" x2="' + X(v) + '" y2="' + (y + 5) + '"/>' +
        tx(X(v), y + 22, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1), 'small', 'middle', 12);
    }
    svg += tx(x1, y + 40, 'E° (V)', 'small', 'end', 12);
    const shownEl = r.acid ? [] : r.atoms;
    Object.entries(potential).forEach(([el,v]) => { if (!shownEl.includes(el))
      svg += '<circle class="other" cx="' + X(v) + '" cy="' + y + '" r="4"/>' + tx(X(v), y - 10, el, 'small', 'middle', 12); });
    if (r.acid) {
      const couples = ['Fe³⁺/Fe²⁺','MnO₄⁻/Mn²⁺'];
      couples.forEach((c,i) => {
        const cx = W / 2 + (i ? 1 : -1) * Math.min(130, W * .22), cy = 168;
        svg += '<g class="flag ' + (i ? 'gain' : 'loss') + '"><rect x="' + (cx - 66) + '" y="' + (cy - 18) + '" width="132" height="36" rx="10"/>' +
          tx(cx, cy + 6, c + (solved ? '  ✗' : '  ?'), 'data', 'middle', 14) + '</g>';
      });
      svg += tx(W / 2, 34, solved ? t('Neither couple is on this table.','لا يوجد أي من الزوجين في هذا الجدول.')
        : t('Are these couples on the table?','هل هذان الزوجان في الجدول؟'), 'alab' + (solved ? ' c-bad' : ''), 'middle', 15);
      return {H, svg, label:'Table of reduction potentials; Fe3+/Fe2+ and MnO4-/Mn2+ are not listed'};
    }
    const va = potential[r.atoms[0]], vc = potential[r.atoms[1]];
    const flag = (v, i, depth) => {
      const cls = i ? 'gain' : 'loss', x = X(v), w = W < 520 ? 116 : 150;
      const lx = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x));
      const couple = (i ? r.acceptor + '/' + r.product : r.ion + '/' + r.donor);
      return '<line class="stem ' + cls + '" x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + depth - 18) + '"/>' +
        '<circle class="dotv ' + cls + '" cx="' + x + '" cy="' + y + '" r="7"/>' +
        '<g class="flag ' + cls + '"><rect x="' + (lx - w / 2) + '" y="' + (y + depth - 18) + '" width="' + w + '" height="36" rx="10"/>' +
        tx(lx, y + depth - 2, (i ? t('cathode','مهبط') : t('anode','مصعد')) + ' · ' + r.potentials[i] + ' V', 'data', 'middle', W < 520 ? 12 : 13) +
        tx(lx, y + depth + 13, couple, 'small', 'middle', 11.5) + '</g>';
    };
    svg += flag(va, 0, 52) + flag(vc, 1, 96);
    // The student's typed value draws the arrow from the anode.
    const typed = solved ? +r.cell : readNumber(fieldValue(0));
    const has = Number.isFinite(typed);
    const end = has ? Math.max(vmin, Math.min(vmax, va + typed)) : vc;
    const right = has && Math.abs(typed - +r.cell) < .006;
    const cls = !has ? 'unk' : right ? 'ok' : 'bad', ay = y - 30;
    svg += '<path class="arc ' + cls + '" d="M' + X(va) + ' ' + (y - 8) + ' L' + X(va) + ' ' + ay + ' L' + X(end) + ' ' + ay + '" marker-end="url(#solveHead' +
      (cls === 'unk' ? 'U' : cls === 'ok' ? 'O' : 'B') + ')"/>';
    svg += tx((X(va) + X(end)) / 2, ay - 10, 'E°cell = ' + (has ? (typed > 0 ? '+' : '') + typed + ' V' : '? V'), 'data c-' + cls, 'middle', W < 520 ? 14 : 16);
    if (solved) svg += tx(W / 2, 22, t('Positive E°cell: the reaction is spontaneous ✓','جهد موجب: التفاعل تلقائي ✓'), 'alab c-ok', 'middle', 14);
    return {H, svg, label:'Anode ' + r.potentials[0] + ' V, cathode ' + r.potentials[1] + ' V, E°cell ' + (has ? typed : 'unknown')};
  }

  // Step 6: mass bars first, then mole ÷ coefficient bars that show the limiting reactant.
  function sceneLimit(W) {
    const r = run, H = 200, species = [r.donor, r.acceptor], narrow = W < 520, left = narrow ? 64 : 96, right = narrow ? (solved ? 18 : 64) : 150, area = W - left - right;
    // On a phone the value goes above its bar, so the bars can use the full width.
    const lbl = (w, y) => narrow ? [left, y - 20] : [left + w + 8, y + 5];
    const choices = [...species].sort(), mine = picked(2) === null ? null : species.indexOf(choices[picked(2)]);
    const rowY = [78, narrow && solved ? 152 : 138];
    let svg = '';
    const head = solved ? t('Moles ÷ coefficient','المولات ÷ المعامل') : t('Given mass','الكتلة المعطاة');
    svg += tx(W / 2, 30, head, 'alab', 'middle', 15);
    if (!solved) svg += tx(W / 2, 48, t('A bigger mass does not mean more reaction.','الكتلة الأكبر لا تعني تفاعلًا أكثر.'), 'small', 'middle', 12);
    const mx = Math.max(...r.grams), ex = Math.max(...r.extent);
    species.forEach((f,i) => {
      const y = rowY[i], wMass = area * r.grams[i] / mx, wExt = area * r.extent[i] / ex;
      svg += tx(left - 10, y + 6, f, 'ptx', 'end', W < 520 ? 15 : 18);
      if (!solved) {
        svg += '<rect class="bar mass" x="' + left + '" y="' + (y - 14) + '" width="' + wMass + '" height="28" rx="6"/>' +
          tx(left + wMass + 8, y + 5, three(r.grams[i]) + ' g', 'data', 'start', 14);
        if (mine === i) svg += '<rect class="mine" x="' + (left - 4) + '" y="' + (y - 18) + '" width="' + (wMass + 8) + '" height="36" rx="9"/>';
        return;
      }
      const lim = i === r.limit, anim = d => still() ? '' : '<animate attributeName="width" from="' + wMass + '" to="' + d + '" dur=".9s" fill="freeze"/>';
      if (lim) svg += '<rect class="bar lim" x="' + left + '" y="' + (y - 14) + '" width="' + wExt + '" height="28" rx="6">' + anim(wExt) + '</rect>' +
        tx(...lbl(wExt, y), three(r.extent[i]) + ' · ' + t('limiting','المحدِّدة'), 'data c-ok', 'start', 13);
      else {
        const used = area * r.extent[r.limit] / ex;
        svg += '<rect class="bar left" x="' + left + '" y="' + (y - 14) + '" width="' + wExt + '" height="28" rx="6">' + anim(wExt) + '</rect>' +
          '<rect class="bar used" x="' + left + '" y="' + (y - 14) + '" width="' + used + '" height="28" rx="6">' + anim(used) + '</rect>' +
          tx(...lbl(wExt, y), three(r.extent[i]) + ' · ' + t('excess','فائضة'), 'data', 'start', 13) +
          tx(left + (used + wExt) / 2, y + 30, t('left over','متبقٍّ') + ' ' + three(r.left) + ' g', 'small', 'middle', 12);
      }
    });
    return {H, svg, label:solved ? 'Limiting reactant ' + species[r.limit] : 'Given masses ' + r.grams.join(' g and ') + ' g'};
  }

  // Step 7: actual mass inside the theoretical mass. The fill follows the student's number.
  function sceneYield(W) {
    const r = run, H = 176, x0 = W < 520 ? 16 : 40, x1 = W - (W < 520 ? 16 : 40), y = 84, h = 40;
    const theo = solved ? r.theoretical : readNumber(fieldValue(0));
    const has = Number.isFinite(theo) && theo > 0;
    const frac = has ? r.actual / theo : 0, over = frac > 1;
    const fill = Math.min(1.08, frac) * (x1 - x0);
    let svg = tx(W / 2, 28, t('Product','الناتج') + ' · ' + r.product, 'alab', 'middle', 15);
    svg += '<rect class="track' + (has ? '' : ' ghostBox') + '" x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="' + h + '" rx="10"/>';
    if (has) svg += '<rect class="fillbar' + (over ? ' bad' : '') + '" x="' + x0 + '" y="' + y + '" width="' + fill + '" height="' + h + '" rx="10">' +
      (still() || !solved ? '' : '<animate attributeName="width" from="0" to="' + fill + '" dur="1s" fill="freeze"/>') + '</rect>';
    svg += tx(x0, y - 10, t('actual','الفعلية') + ' ' + three(r.actual) + ' g', 'data', 'start', 13);
    svg += tx(x1, y - 10, t('theoretical','النظرية') + ' ' + (has ? three(theo) : '?') + ' g', 'data', 'end', 13);
    const pct = has ? three(100 * frac) + '%' : '?%';
    const right = solved || (has && three(theo) === three(r.theoretical));
    svg += tx(W / 2, y + h + 34, t('Percent yield','المردود المئوي') + ' = ' + pct, 'alab c-' + (!has ? 'unk' : over ? 'bad' : right ? 'ok' : 'el'), 'middle', 18);
    if (over) svg += tx(W / 2, y + h + 52, t('More than 100% is not possible. Check the theoretical mass.','لا يمكن أن يزيد على ١٠٠٪. راجع الكتلة النظرية.'), 'small c-bad', 'middle', 12);
    return {H, svg, label:'Percent yield ' + pct};
  }

  const DEFS = '<defs>' + [['L','loss'],['G','gain'],['U','unk'],['O','ok'],['B','bad']].map(([k,c]) =>
    '<marker id="solveHead' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
    '<path class="head c-' + c + '" d="M0 0 L10 5 L0 10 z"/></marker>').join('') +
    '<pattern id="solveHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<rect class="hatchBg" width="8" height="8"/><line class="hatch" x1="0" y1="0" x2="0" y2="8"/></pattern></defs>';

  function updateScene() {
    const el = $('#solveScene');
    if (!el) return;
    const W = Math.round(Math.min(980, Math.max(280, el.clientWidth || 640)));
    const s = step === 7 ? sceneReaction(W, 'done') : [
      () => sceneReaction(W, 'ox'), () => sceneReaction(W, 'agents'), () => sceneHalves(W), () => sceneBalance(W),
      () => scenePotential(W), () => sceneLimit(W), () => sceneYield(W)][step]();
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Math.round(s.H) + '" width="' + W + '" height="' + Math.round(s.H) +
      '" role="img" aria-label="' + esc(s.label) + '" direction="ltr">' + DEFS + s.svg + '</svg>';
  }
  let sceneTimer;
  addEventListener('resize', () => { clearTimeout(sceneTimer); sceneTimer = setTimeout(() => { if (!host.closest('[hidden]')) updateScene(); }, 120); });

  // A seven-dot path. Finished steps turn green.
  let celebrate = false;
  function pathHTML() {
    return '<ol class="solvePath" aria-label="' + t('Progress','التقدم') + '">' + labels.map((l,k) => {
      const done = step === 7 || k < step || (k === step && solved), now = k === step;
      return '<li class="' + (done ? 'done' : '') + (now ? ' now' : '') + (now && celebrate ? ' pop' : '') + '"' + (now ? ' aria-current="step"' : '') +
        '><span class="dot" dir="ltr">' + (done ? '✓' : k + 1) + '</span><span class="lab">' + t(...l) + '</span></li>';
    }).join('') + '</ol>';
  }

  function tone(freq, length, volume = .03, type = 'sine') {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume();
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = type;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
    oscillator.start();
    oscillator.stop(audio.currentTime + length + .01);
  }
  const tap = () => tone(880, .04, .02);
  const buzz = () => tone(160, .18, .03, 'triangle');

  function summary() {
    const r = run, species = [r.donor,r.acceptor];
    const row = (en,ar,value) => '<tr><th scope="row">' + en + '<span lang="ar" dir="rtl">' + ar +
      '</span></th><td>' + value + '</td></tr>';
    const both = fn => species.map((f,i) => chem(fn(f,i))).join(' · ');
    const voltage = r.acid ? 'Missing couples · <span lang="ar" dir="rtl">الزوجان غير مدرجين</span>' :
      chem(r.voltageWork) + ' · Spontaneous · <span lang="ar" dir="rtl">تلقائي</span>';
    return '<article class="group results" dir="ltr" lang="en"><h2 id="solveTitle" tabindex="-1">Redox · ' + problems[index].id +
      ' <span lang="ar" dir="rtl">الأكسدة والاختزال</span></h2><table><tbody>' +
      row('Given masses','الكتل المعطاة',both((f,i) => f + ' ' + three(r.grams[i]) + ' g')) +
      row('Oxidation numbers','أعداد التأكسد',both((f,i) => r.atoms[i] + ' ' + sgn(r.numbers[0][i]) + ' → ' + sgn(r.numbers[1][i]))) +
      row('Reducing agent','العامل المختزِل',chem(r.donor + ' · −' + electrons(r.lost)) + ' · Oxidized · <span lang="ar" dir="rtl">تأكسد</span>') +
      row('Oxidizing agent','العامل المؤكسِد',chem(r.acceptor + ' · +' + electrons(r.gained)) + ' · Reduced · <span lang="ar" dir="rtl">اختُزل</span>') +
      row('Half-reactions','نصفا التفاعل',r.half.map((h,i) => chem('×' + r.coefficients[i] + '   (' + h + ')')).join('<br>')) +
      row('Overall equation','المعادلة الكلية',chem(r.equation)) +
      row('Each side · cancel','كل طرف · الحذف',chem(r.counts + ' · Q = ' + sgn(r.charge)) + ' · <s>' + chem(electrons(r.lost * r.coefficients[0])) + '</s>') +
      row('Standard potential','الجهد القياسي',voltage) +
      row('Moles ÷ coefficient','المولات ÷ المعامل',both((f,i) => f + ' ' + three(r.moles[i]) + ' ÷ ' + r.coefficients[i] + ' ≈ ' + three(r.extent[i]) + ' mol')) +
      row('Limiting reactant','المادة المحدِّدة',chem(species[r.limit])) +
      row('Excess left','الفائض المتبقي',chem(species[r.excess] + ' · ' + three(r.left) + ' g')) +
      row('Theoretical mass','الكتلة النظرية',chem(r.product + ' · ' + three(r.theoretical) + ' g')) +
      row('Actual mass','الكتلة الفعلية',chem(r.product + ' · ' + three(r.actual) + ' g')) +
      row('Percent yield','المردود المئوي',chem(three(r.percent) + '%')) +
      '</tbody></table></article>';
  }

  function chime() {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume();
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.connect(gain).connect(audio.destination);
    oscillator.frequency.value = 660;
    gain.gain.value = 0.035;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.13);
  }

  function readNumber(value) {
    return num(value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace('٫','.'));
  }

  function check(event) {
    event.preventDefault();
    if (solved) return moveTo(step + 1);
    let error;
    fields.forEach(({answer,why,options},i) => {
      const input = $('#solveField' + i), ui = $('#solveField' + i + 'V') || input;
      const value = readNumber(input.value);
      const correct = options ? value === answer : value > 0 && three(value) === three(+answer);
      ui.setAttribute('aria-invalid',String(!correct));
      if (!correct && !error) error = {input,ui,why};
    });
    const note = $('#solveNote');
    if (error) {
      note.className = 'incorrect';
      note.textContent = error.input.value.trim() ? error.why : t('Fill in the missing answer.','أكمل الإجابة الناقصة.');
      const target = error.ui.classList.contains('chips') ? error.ui.querySelector('[aria-checked=true]') || error.ui.querySelector('.chip') : error.ui;
      target.focus();
      buzz();
      if (!still()) {
        const box = error.ui.closest('.stepper, .chips') || error.ui;
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
      }
      return;
    }
    solved = true;
    chime();
    celebrate = true;
    render();
    celebrate = false;
    $('#solveCheck').focus();
  }

  function fillAnswers() {
    fields.forEach(({answer,options},i) => {
      const input = $('#solveField' + i);
      input.value = options || typeof answer === 'string' ? answer : three(answer);
      ($('#solveField' + i + 'V') || input).removeAttribute('aria-invalid');
      syncField(i);
    });
    updateScene();
    $('#solveNote').className = '';
    $('#solveNote').textContent = t('Read the answers, then check this step.','راجع الإجابات ثم تحقّق من هذه الخطوة.');
    $('#solveCheck').focus();
  }

  function toolbar() {
    return '<div class="solveTools"><select id="solveProblem" aria-label="' + t('Problem','المسألة') + '" dir="ltr">' +
      problems.map((p,i) => '<option value="' + i + '"' + (i === index ? ' selected' : '') + '>' +
        p.id + ' · ' + p.from.map(prettyF).join(' + ') + '</option>').join('') + '</select>' +
      '<button class="btn" id="solveNew">' + t('New numbers','أرقام جديدة') + '</button>' +
      '<button class="btn" id="solveSound" aria-pressed="' + sound + '">' +
        t(sound ? 'Sound on' : 'Sound off',sound ? 'الصوت مفعّل' : 'الصوت متوقف') + '</button>' +
      '<button class="btn" id="solveLang" lang="' + t('ar','en') + '">' + t('العربية','English') + '</button></div>';
  }

  function render(keepAnswers = true) {
    const r = run;
    const saved = keepAnswers ? $$('#solveForm input, #solveForm select').map(input => input.value) : [];
    host.dir = t('ltr','rtl');
    host.lang = t('en','ar');
    fields = [];
    host.innerHTML = toolbar();
    $('#solveProblem').onchange = event => start(+event.target.value);
    $('#solveNew').onclick = newNumbers;
    $('#solveLang').onclick = () => {
      arabic = !arabic;
      render();
      $('#solveLang').focus();
    };
    $('#solveSound').onclick = event => {
      sound = !sound;
      event.target.setAttribute('aria-pressed',String(sound));
      event.target.textContent = t(sound ? 'Sound on' : 'Sound off',sound ? 'الصوت مفعّل' : 'الصوت متوقف');
    };
    if (step === 7) {
      host.insertAdjacentHTML('beforeend','<div class="group sceneCard">' + pathHTML() + '<figure class="scene" id="solveScene"></figure></div>' +
        summary() + '<div class="transport"><button class="btn primary" id="solveAgain">' +
        (index === 0 ? t('Next · Cu + Ag⁺','التالي · ') + (arabic ? chem('Cu + Ag⁺') : '') : t('Try again','حاول مجددًا')) + '</button></div>');
      $('#solveAgain').onclick = () => start(index === 0 ? 1 : index);
      updateScene();
      return;
    }
    const w = working();
    const title = t(...labels[step]);
    const next = step === 6 ? t('View results','عرض النتائج') : t('Next step','الخطوة التالية');
    const givens = [r.donor,r.acceptor,r.product].map((f,i) => '<div><dt>' +
      (i === 2 ? t('Actual yield','المردود الفعلي') + ' · ' : '') + chem(f) + '</dt><dd>' +
      chem(three(i === 2 ? r.actual : r.grams[i]) + ' g') + '</dd></div>').join('');
    host.insertAdjacentHTML('beforeend',
      '<div class="solveGrid"><form class="group" id="solveForm">' +
      '<div class="stepHeading"><h2 id="solveTitle" tabindex="-1">' + title + '</h2><strong>' +
        t('Step ','الخطوة ') + '<bdi dir="ltr">' + chem((step + 1) + ' / 7') + '</bdi></strong></div>' +
      pathHTML() +
      (step >= 2 ? '<div class="reaction" dir="ltr">' + (step > 3 || (step === 3 && solved) ? r.equation : r.skeleton) + '</div>' : '') +
      '<figure class="scene" id="solveScene"></figure>' +
      '<p class="prompt">' + w.prompt + '</p><div class="answers">' + w.body + '</div>' +
      '<div id="solveNote" role="status">' + (solved ? '<strong>✓ ' + t('Correct','إجابة صحيحة') + '</strong> ' +
        w.explanation : '') + '</div>' +
      '<div class="transport">' + (solved ? '' : '<button type="button" class="btn" id="solveHelp">' +
        (hinted ? t('Show answer','عرض الإجابة') : t('Hint','تلميح')) + '</button>') +
      '<button class="btn primary" id="solveCheck">' + (solved ? next : t('Check','تحقّق')) + '</button></div></form>' +
      '<aside class="group"><h2>' + t('Given masses','الكتل المعطاة') + '</h2><dl>' + givens + '</dl><p>' +
        t('Use the mass of each ion, excluding counterions.','استخدم كتلة كل أيون دون الأيونات المرافقة.') +
        (r.acid ? ' ' + t('Acid is in excess.','الحمض فائض.') : '') + '</p>' +
        (step >= 5 ? '<p>' + t('Keep full precision until your final answer.','قرّب النتائج النهائية فقط.') + '</p>' : '') +
      '</aside></div>');
    $('#solveForm').onsubmit = check;
    $$('#solveForm input, #solveForm select').forEach((input,i) => {
      const {options,answer} = fields[i];
      input.value = solved && !options ? (typeof answer === 'string' ? answer : three(answer)) : saved[i] ?? '';
      input.disabled = solved;
    });
    fields.forEach((f,i) => syncField(i));
    $$('#solveForm .stepBtn, #solveForm .chip').forEach(button => button.disabled = solved);
    if (solved) $$('#solveForm .stepVal').forEach(ui => ui.tabIndex = -1);
    wirePicks();
    $('#solveForm').oninput = updateScene;
    updateScene();
    if (!solved) {
      if (hinted) $('#solveNote').innerHTML = w.hint;
      $('#solveHelp').onclick = event => {
        if (hinted) return fillAnswers();
        hinted = true;
        $('#solveNote').className = '';
        $('#solveNote').innerHTML = w.hint;
        event.target.textContent = t('Show answer','عرض الإجابة');
      };
    }
  }

  LAB.reset = () => {
    if (tab === 'solve') start(index);
    else location.reload();
  };
  const onScreen = LAB.onScreen;
  LAB.onScreen = id => {
    onScreen(id);
    if (id === 'solve') {
      requestAnimationFrame(updateScene);
      const active = $('.lg-nav [data-ph="solve"]');
      active.parentElement.scrollLeft = active.offsetLeft - (active.parentElement.clientWidth - active.offsetWidth) / 2;
    }
  };
  render();
})();
