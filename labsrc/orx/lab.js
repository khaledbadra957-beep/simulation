/* =========================================================
   STRUCTURAL FORMULAS
   ========================================================= */
const MOL={
 ethane:{n:'ethane',a:[['C','H','H','H'],['C','H','H','H']],b:[1]},chloroethane:{n:'chloroethane',a:[['C','H','H','H'],['C','H','H','Cl']],b:[1]},bromoethane:{n:'bromoethane',a:[['C','H','H','H'],['C','H','H','Br']],b:[1]},
 ethanol:{n:'ethanol',a:[['C','H','H','H'],['C','H','H','OH']],b:[1]},ethylamine:{n:'ethanamine (ethylamine)',a:[['C','H','H','H'],['C','H','H','NH2']],b:[1]},
 ethene:{n:'ethene',a:[['C','H','H',null],['C','H','H',null]],b:[2]},dibromo:{n:'1,2-dibromoethane',a:[['C','H','H','Br'],['C','H','H','Br']],b:[1]},
 acid:{n:'ethanoic acid',a:[['C','H','H','H'],['C','=O',null,'OH']],b:[1]},ethanal:{n:'ethanal',a:[['C','H','H','H'],['C','=O',null,'H']],b:[1]},
 ester:{n:'ethyl ethanoate',a:[['C','H','H','H'],['C','=O',null,null],['O',null,null,null],['C','H','H',null],['C','H','H','H']],b:[1,1,1,1]}};
const RX=[
 {n:'Ethane + chlorine (UV light)',type:'Substitution',R:['ethane','Cl₂'],P:['chloroethane','HCl'],c:'UV light',hl:{chloroethane:['1:end']},m:'A Cl atom takes the place of one H atom (halogenation). The H joins the other Cl to make HCl.'},
 {n:'Bromoethane + hydroxide ion',type:'Substitution',R:['bromoethane','OH⁻'],P:['ethanol','Br⁻'],c:'NaOH(aq)',hl:{ethanol:['1:end']},m:'The OH⁻ ion replaces the Br atom: an alkyl halide becomes an alcohol.'},
 {n:'Chloroethane + ammonia',type:'Substitution',R:['chloroethane','NH₃'],P:['ethylamine','HCl'],c:'',hl:{ethylamine:['1:end']},m:'NH₂ from ammonia replaces Cl: an alkyl halide becomes an amine.'},
 {n:'Ethane → ethene (dehydrogenation)',type:'Elimination',R:['ethane'],P:['ethene','H₂'],c:'heat, catalyst',hl:{ethene:['b0']},m:'Two H atoms (one from each carbon) are removed and a C=C double bond forms. This is how ethene for polyethene is made.'},
 {n:'Ethanol → ethene (dehydration)',type:'Elimination',R:['ethanol'],P:['ethene','H₂O'],c:'conc. H₂SO₄, heat',hl:{ethene:['b0']},m:'H and OH from neighbouring carbons leave as water, leaving a double bond.'},
 {n:'Bromoethane + OH⁻ in ethanol, heat',type:'Elimination',R:['bromoethane','OH⁻'],P:['ethene','H₂O','Br⁻'],c:'in ethanol, heat',hl:{ethene:['b0']},m:'With hot ethanol as the solvent, HBr is eliminated instead of substituted (dehydrohalogenation).'},
 {n:'Ethene + water (hydration)',type:'Addition',R:['ethene','H₂O'],P:['ethanol'],c:'H⁺ catalyst',hl:{ethanol:['0:end','1:end']},m:'H and OH add across the double bond. One product only: that is typical of addition.'},
 {n:'Ethene + hydrogen (hydrogenation)',type:'Addition',R:['ethene','H₂'],P:['ethane'],c:'Ni or Pt catalyst',hl:{ethane:['0:end','1:end']},m:'H₂ adds across C=C: the alkene becomes an alkane (used to harden vegetable oils).'},
 {n:'Ethene + hydrogen bromide',type:'Addition',R:['ethene','HBr'],P:['bromoethane'],c:'',hl:{bromoethane:['0:end','1:end']},m:'H adds to one carbon and Br to the other: an alkyl halide forms.'},
 {n:'Ethene + bromine (bromine water)',type:'Addition',R:['ethene','Br₂'],P:['dibromo'],c:'',hl:{dibromo:['0:end','1:end']},m:'Br₂ adds across the double bond. The brown colour of bromine water disappears: the test for C=C.'},
 {n:'Ethanoic acid + ethanol (esterification)',type:'Condensation',R:['acid','ethanol'],P:['ester','H₂O'],c:'conc. H₂SO₄',hl:{ester:['2:atom']},m:'OH from the acid and H from the alcohol leave as water; the two molecules join through an O atom (ester link).'},
 {n:'Ethanol → ethanal (oxidation)',type:'Oxidation',R:['ethanol','[O]'],P:['ethanal','H₂O'],c:'K₂Cr₂O₇ / H⁺',hl:{ethanal:['1:up']},m:'Oxidation removes H atoms (or adds O): a primary alcohol becomes an aldehyde. The dichromate turns from orange to green.'},
 {n:'Ethanal → ethanoic acid (oxidation)',type:'Oxidation',R:['ethanal','[O]'],P:['acid'],c:'K₂Cr₂O₇ / H⁺',hl:{acid:['1:end']},m:'Further oxidation adds an O atom: the aldehyde becomes a carboxylic acid.'}];
function molExt(m,D){const n=m.a.length,half=(n-1)/2*D*1.25,ex=s=>s==='OH'||s==='NH2'?D*.85:0,l=half+(m.a[0][3]?D+ex(m.a[0][3]):D*.5)+D*.4,r=half+(m.a[n-1][3]?D+ex(m.a[n-1][3]):D*.5)+D*.4;return [l,r]}
function molW(m,D){const e=molExt(m,D);return e[0]+e[1]}
function drawMol(X,key,cx,cy,D,hl=[]){const m=MOL[key],n=m.a.length,xs=m.a.map((_,i)=>cx+(i-(n-1)/2)*D*1.25),col=k=>hl.includes(k)?C.accent:C.ink,fsz=Math.max(12,D*.42);
 const atom=(x,y,t,c)=>{X.fillStyle=C.stage;X.beginPath();X.arc(x,y,fsz*.62,0,7);X.fill();txt(X,t,x,y+fsz*.36,c,fsz,'center','alphabetic',700)};
 const bond=(x1,y1,x2,y2,o,c)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),px=-dy/l,py=dx/l,sh=fsz*.62;X.strokeStyle=c;X.lineWidth=2.2;for(let k=0;k<o;k++){const of=(k-(o-1)/2)*5;X.beginPath();X.moveTo(x1+dx/l*sh+px*of,y1+dy/l*sh+py*of);X.lineTo(x2-dx/l*sh+px*of,y2-dy/l*sh+py*of);X.stroke()}};
 for(let i=0;i<n-1;i++)bond(xs[i],cy,xs[i+1],cy,m.b[i],hl.includes('b'+i)?C.accent:C.ink);
 m.a.forEach(([el,up,dn,end],i)=>{const sp2=(m.b[i]===2)||(m.b[i-1]===2),side=i===0?-1:1;
  const pos={up:sp2?[side*.55,-.85]:[0,-1],down:sp2?[side*.55,.85]:[0,1],end:[side,0]};
  [['up',up],['down',dn],['end',(i===0||i===n-1)?end:null]].forEach(([p,s])=>{if(!s)return;const [ux,uy]=pos[p],x=xs[i]+ux*D,y=cy+uy*D,c=col(i+':'+p);
   if(s==='=O'){bond(xs[i],cy,x,y,2,c);atom(x,y,'O',c)}
   else if(s==='OH'){bond(xs[i],cy,x,y,1,c);atom(x,y,'O',c);const hx=x+ux*D*.8,hy=y+uy*D*.8+(ux===0?0:0);bond(x,y,hx,hy,1,c);atom(hx,hy,'H',c)}
   else if(s==='NH2'){bond(xs[i],cy,x,y,1,c);atom(x,y,'N',c);bond(x,y,x+ux*D*.8,y+uy*D*.8,1,c);atom(x+ux*D*.8,y+uy*D*.8,'H',c);bond(x,y,x,y+D*.8,1,c);atom(x,y+D*.8,'H',c)}
   else{bond(xs[i],cy,x,y,1,c);atom(x,y,s,c)}});
  atom(xs[i],cy,el,hl.includes(i+':atom')?C.accent:C.ink)});
 txt(X,m.n,cx,cy+D*1.9,C.muted,Math.max(11,D*.3),'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
const OR={r:0,t:0,anim:null,ty:''};
function rList(){return RX.map((r,i)=>[r,i]).filter(([r])=>!OR.ty||r.type===OR.ty)}
function rSel(){$('#rR').innerHTML=rList().map(([r,i])=>`<option value="${i}"${i===OR.r?' selected':''}>${r.n}</option>`).join('')}
$('#rR').onchange=e=>{OR.r=+e.target.value;OR.t=0;OR.anim=null;orUI()};$$('[data-ty]').forEach(b=>b.onclick=()=>{OR.ty=b.dataset.ty;segPick(b);const L=rList();if(!L.some(([r,i])=>i===OR.r))OR.r=L[0][1];OR.t=0;rSel();orUI()});
$('#rGo').onclick=()=>{OR.anim=performance.now();OR.t=0};$('#rBack').onclick=()=>{OR.t=0;OR.anim=null;orUI()};
function orUI(){rSel();const R=RX[OR.r];$('#rMsg').innerHTML=`<b>${R.type}.</b> ${OR.t>=1?R.m:'Press <b>React</b>.'}`;drawRC()}
let RG=null;
function drawRC(){const c=$('#rc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const R=RX[OR.r],e=OR.t;
 const items=[...R.R,'→',...(e>=1?R.P:[])];const D0=60;X.font='700 22px "IBM Plex Mono",monospace';
 const wOf=(it,D)=>it==='→'?Math.max(w<520?64:110,X.measureText(R.c).width*(w<520?.45:.7)+30):MOL[it]?molW(MOL[it],D):X.measureText(it).width*(D/50)+20;
 const plus=26,two=w<640,rowW=(list,D)=>list.reduce((a,it)=>a+wOf(it,D),0)+plus*(list.length-1);
 const drawRow=(list,isProd,cy,D)=>{let x=w/2-rowW(list,D)/2;list.forEach((it,k)=>{const ww=wOf(it,D);X.globalAlpha=isProd?Math.min(1,e):1;if(MOL[it])drawMol(X,it,x+molExt(MOL[it],D)[0],cy,D,isProd?(R.hl[it]||[]):[]);else txt(X,it,x+ww/2,cy+D*.15,isProd?C.accent:C.ink,Math.max(14,D*.42),'center','alphabetic',700);X.globalAlpha=1;x+=ww;if(k<list.length-1){txt(X,'+',x+plus/2,cy+6,C.muted,20,'center','alphabetic',700);x+=plus}})};
 if(two){let D=D0;while(Math.max(rowW(R.R,D),rowW(R.P,D))>w-16&&D>12)D-=1;D=Math.min(D,h*.12);const y1=h*.27,y2=h*.74,ym=h*.5;RG={cy:ym};drawRow(R.R,false,y1,D);X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(w/2,ym-22);X.lineTo(w/2,ym+18);X.stroke();X.beginPath();X.moveTo(w/2,ym+22);X.lineTo(w/2-6,ym+12);X.lineTo(w/2+6,ym+12);X.closePath();X.fillStyle=C.ink;X.fill();if(R.c)txt(X,R.c,w/2+12,ym+4,C.muted,12,'left','alphabetic',600,'"IBM Plex Sans",sans-serif');if(e>=1)drawRow(R.P,true,y2,D);else txt(X,'press React',w/2,y2,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
 else{const all=[...R.R,'→',...R.P];const tot=D=>all.reduce((s,it)=>s+wOf(it,D),0)+plus*(all.length-2);let D=D0;while(tot(D)>w-20&&D>12)D-=1;
 let x=w/2-tot(D)/2,cy=h*.45;RG={cy};
 all.forEach((it,k)=>{const ww=wOf(it,D),isP=k>R.R.length;if(it==='→'){X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(x+8,cy);X.lineTo(x+ww-8,cy);X.stroke();X.beginPath();X.moveTo(x+ww-8,cy);X.lineTo(x+ww-18,cy-6);X.lineTo(x+ww-18,cy+6);X.closePath();X.fillStyle=C.ink;X.fill();if(R.c)txt(X,R.c,x+ww/2,cy-12,C.muted,Math.max(11,D*.24),'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
  else if(!isP||e>=1){X.globalAlpha=isP?Math.min(1,e):1;if(MOL[it])drawMol(X,it,x+molExt(MOL[it],D)[0],cy,D,isP?(R.hl[it]||[]):[]);else txt(X,it,x+ww/2,cy+D*.15,isP?C.accent:C.ink,Math.max(14,D*.42),'center','alphabetic',700);X.globalAlpha=1}
  x+=ww;if(k<all.length-1&&all[k+1]!=='→'&&it!=='→'){if(!isP||e>=1)txt(X,'+',x+plus/2,cy+6,C.muted,20,'center','alphabetic',700);x+=plus}});
 if(e<1)txt(X,'products appear when you press React',w*.75,cy,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
 txt(X,R.type.toUpperCase(),w/2,28,{Substitution:C.solid,Elimination:C.rose,Addition:C.ok,Condensation:C.brass,Oxidation:C.hot}[R.type],15,'center','alphabetic',800,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   POLYMERS
   ========================================================= */
const MON=[{n:'ethene',p:'polyethene (PE)',s:['H','H','H','H'],M:28.05,code:'2 (HDPE) or 4 (LDPE)',use:'bags, bottles, film'},{n:'propene',p:'polypropene (PP)',s:['H','H','H','CH₃'],M:42.08,code:'5',use:'containers, ropes, car parts'},{n:'chloroethene (vinyl chloride)',p:'poly(vinyl chloride) (PVC)',s:['H','H','H','Cl'],M:62.50,code:'3',use:'pipes, window frames, flooring'},
 {n:'phenylethene (styrene)',p:'polystyrene (PS)',s:['H','H','H','C₆H₅'],M:104.15,code:'6',use:'foam cups, packaging'},{n:'tetrafluoroethene',p:'polytetrafluoroethene (PTFE)',s:['F','F','F','F'],M:100.02,code:'7 (other)',use:'non-stick pans'},{n:'propenenitrile (acrylonitrile)',p:'polyacrylonitrile',s:['H','H','H','CN'],M:53.06,code:'7 (other)',use:'acrylic fibres'},
 {n:'nylon-6,6 (diacid + diamine)',p:'nylon-6,6',cond:true,A:['HOOC–(CH₂)₄–COOH',146.14],B:['H₂N–(CH₂)₆–NH₂',116.21],link:'amide',code:'7 (other)',use:'clothing, ropes'},{n:'PET (diol + diacid)',p:'polyethylene terephthalate (PET)',cond:true,A:['HOOC–C₆H₄–COOH',166.13],B:['HO–CH₂CH₂–OH',62.07],link:'ester',code:'1',use:'drink bottles, fibres'}];
const PL={m:0,n:0,anim:null,auto:false};
$('#pM').innerHTML=MON.map((m,i)=>`<option value="${i}">${m.n}</option>`).join('');$('#pM').onchange=e=>{PL.m=+e.target.value;PL.n=0;plUI()};
$('#pAdd').onclick=()=>{if(PL.n<40){PL.n++;PL.anim=performance.now();plUI()}};$('#pAuto').onclick=()=>{PL.auto=!PL.auto;$('#pAuto').textContent=PL.auto?'Stop':'Grow it'};$('#pReset').onclick=()=>{PL.n=0;PL.auto=false;$('#pAuto').textContent='Grow it';plUI()};
function plMass(m,n){if(!m.cond)return n*m.M;let s=0;for(let i=0;i<n;i++)s+=i%2?m.B[1]:m.A[1];return s-Math.max(0,n-1)*18.02}
function plUI(){const m=MON[PL.m];$('#pM').value=PL.m;$('#pN').textContent=PL.n;$('#pMM').textContent=PL.n?sf(plMass(m,PL.n),4)+' g/mol':'–';$('#pW').textContent=m.cond?Math.max(0,PL.n-1)+' H₂O':'none (addition)';$('#pCode').textContent=m.code;
 $('#pMsg').innerHTML=m.cond?`<b>Condensation polymer:</b> each new link (${m.link}) releases one water molecule. Two different monomers alternate. Uses: ${m.use}.`:`<b>Addition polymer:</b> the C=C double bond of ${m.n} opens and the monomers join end to end. Nothing is released, so the polymer has the same atoms as the monomers. The repeating unit (in brackets) is the monomer with its double bond opened. Uses: ${m.use}.`;drawPC()}
function drawPC(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const m=MON[PL.m],t=PL.anim?clamp((performance.now()-PL.anim)/600,0,1):1,cy=h*.5;
 txt(X,m.p,w/2,26,C.ink,15,'center','alphabetic',800,'"IBM Plex Sans",sans-serif');
 if(m.cond){const bw=Math.min(150,w/5.5),bh=40,shown=Math.min(PL.n,Math.floor((w-40)/(bw*.9))),x0=w/2-shown*bw*.9/2;for(let i=0;i<shown;i++){const A=i%2===0,x=x0+i*bw*.9;X.fillStyle=alpha(A?C.solid:C.rose,.18);X.strokeStyle=A?C.solid:C.rose;X.lineWidth=2;rrect(X,x,cy-bh/2,bw*.8,bh,10);X.fill();X.stroke();txt(X,(A?m.A:m.B)[0],x+bw*.4,cy+5,C.ink,Math.max(9,bw*.075),'center','alphabetic',700);
   if(i>0){txt(X,m.link,x-bw*.05,cy-bh/2-8,C.brass,11,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');const k=i===PL.n-1?t:1;txt(X,'H₂O',x-bw*.05,cy+bh/2+20+k*30,alpha(C.fill,1-k*.6),13,'center','alphabetic',700)}}
  if(PL.n>shown)txt(X,`… ${PL.n} monomers in total`,w/2,cy+bh+70,C.muted,12,'center','alphabetic',600);if(!PL.n)txt(X,'Add monomers: '+m.A[0]+'  and  '+m.B[0],w/2,cy,C.muted,13,'center','alphabetic',600);return}
 const D=Math.min(48,w/16),uw=D*2.4,shown=Math.min(PL.n,Math.floor((w-(X.canvas.__k>1?280:120))/uw)),x0=w/2-shown*uw/2,fs=Math.max(11,D*.42);
 const atom=(x,y,s,col)=>{X.fillStyle=C.stage;X.beginPath();X.arc(x,y,fs*.7,0,7);X.fill();txt(X,s,x,y+fs*.36,col,s.length>2?fs*.75:fs,'center','alphabetic',700)};
 if(!PL.n){const cx=w/2;X.strokeStyle=C.ink;X.lineWidth=2.2;[-3,3].forEach(o=>{X.beginPath();X.moveTo(cx-D*.5,cy+o);X.lineTo(cx+D*.5,cy+o);X.stroke()});atom(cx-D*.6,cy,'C',C.ink);atom(cx+D*.6,cy,'C',C.ink);[[-1.2,-.8,0],[-1.2,.8,1],[1.2,-.8,2],[1.2,.8,3]].forEach(([dx,dy,k])=>{X.beginPath();X.moveTo(cx+dx*D*.5,cy+dy*D*.5);X.lineTo(cx+dx*D,cy+dy*D);X.stroke();atom(cx+dx*D,cy+dy*D,m.s[k],C.ink)});txt(X,'monomer: '+m.n,cx,cy+D*1.8,C.muted,12,'center','alphabetic',600);return}
 X.strokeStyle=C.ink;X.lineWidth=2.2;X.beginPath();X.moveTo(x0-D*.3,cy);X.lineTo(x0+shown*uw+D*.3,cy);X.stroke();
 for(let i=0;i<shown;i++){const xa=x0+i*uw+uw*.25,xb=x0+i*uw+uw*.75,a=i===shown-1?t:1;X.globalAlpha=a;[[xa,0,1],[xb,2,3]].forEach(([x,u,d])=>{X.beginPath();X.moveTo(x,cy-fs*.7);X.lineTo(x,cy-D);X.moveTo(x,cy+fs*.7);X.lineTo(x,cy+D);X.stroke();atom(x,cy-D,m.s[u],C.ink);atom(x,cy+D,m.s[d],m.s[d]!=='H'&&m.s[d]!=='F'?C.accent:C.ink);atom(x,cy,'C',C.ink)});X.globalAlpha=1}
 const bx=x0+uw*0-2,bw2=uw;X.strokeStyle=C.brass;X.lineWidth=2.5;[[bx,1],[bx+bw2,-1]].forEach(([x,d])=>{X.beginPath();X.moveTo(x+d*6,cy-D*1.45);X.lineTo(x,cy-D*1.45);X.lineTo(x,cy+D*1.45);X.lineTo(x+d*6,cy+D*1.45);X.stroke()});txt(X,'n',bx+bw2+6,cy+D*1.6,C.brass,15,'left','alphabetic',800);txt(X,'repeating unit',bx+bw2/2,cy-D*1.65,C.brass,11.5,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 if(PL.n>shown)txt(X,`… ${PL.n} units`,x0+shown*uw+D,cy-8,C.muted,12,'left','alphabetic',600)}

/* =========================================================
   EXERCISE
   ========================================================= */
const RCT=[['ethane','ethane'],['ethene','ethene'],['ethanol','ethanol'],['bromoethane','bromoethane'],['chloroethane','chloroethane'],['acid','ethanoic acid'],['ethanal','ethanal']];
const RGT=[['Cl₂','Cl₂ in UV light'],['OH⁻','OH⁻(aq)'],['NH₃','NH₃'],['H₂O','H₂O with H⁺'],['H₂','H₂ with a Ni catalyst'],['HBr','HBr'],['Br₂','Br₂ (bromine water)'],['heat','heat with a catalyst'],['H2SO4','concentrated H₂SO₄, heat'],['[O]','acidified K₂Cr₂O₇'],['ethanol','ethanol with H₂SO₄'],['OHeth','OH⁻ in hot ethanol']];
function findRx(a,g){const map={'Cl₂':0,'OH⁻':1,'NH₃':2,'heat':3,'H2SO4':4,'OHeth':5,'H₂O':6,'H₂':7,'HBr':8,'Br₂':9,'ethanol':10};
 const T={ethane:{'Cl₂':0,heat:3},bromoethane:{'OH⁻':1,OHeth:5},chloroethane:{'NH₃':2},ethanol:{H2SO4:4,'[O]':11},ethene:{'H₂O':6,'H₂':7,HBr:8,'Br₂':9},acid:{ethanol:10},ethanal:{'[O]':12}};return T[a]&&T[a][g]!=null?T[a][g]:-1}
const EXEG=[{k:'rx',v:{a:'ethene',g:'Br₂'},s:'Ethene is bubbled through bromine water. Name the product and the type of reaction.'},{k:'rx',v:{a:'ethanol',g:'H2SO4'},s:'Ethanol is heated with concentrated sulfuric acid. What forms, and what type of reaction is it?'},{k:'rx',v:{a:'acid',g:'ethanol'},s:'Ethanoic acid is warmed with ethanol and a little sulfuric acid. What forms?'},{k:'rx',v:{a:'ethane',g:'Cl₂'},s:'Ethane and chlorine are mixed in UV light. Predict the products.'},{k:'poly',v:{m:'2',n:'1000'},s:'A PVC chain is made from 1000 chloroethene molecules. Draw the repeating unit and find the molar mass of the chain.'}];
let exk='rx';const ex={v:{},story:null};
function exBuild(){const v=ex.v;$('#exF').innerHTML=exk==='rx'?`<label>Starting molecule<select data-v="a">${RCT.map(([k,n])=>`<option value="${k}"${v.a===k?' selected':''}>${n}</option>`).join('')}</select></label><label>Reagent / conditions<select data-v="g">${RGT.map(([k,n])=>`<option value="${k}"${v.g===k?' selected':''}>${n}</option>`).join('')}</select></label>`
 :`<label>Monomer<select data-v="m">${MON.filter(m=>!m.cond).map((m,i)=>`<option value="${i}"${+v.m===i?' selected':''}>${m.n}</option>`).join('')}</select></label><label>Number of monomers n<input data-v="n" inputmode="decimal" value="${v.n??''}"></label>`;
 $$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v;if(exk==='rx'){const i=findRx(v.a,v.g);$$('#exF [data-v]').forEach(x=>x.toggleAttribute('aria-invalid',i<0));return i<0?null:{i,R:RX[i]}}const n=num(v.n);const ok=n>=2&&Number.isInteger(n);$$('#exF [data-v]').forEach(x=>x.toggleAttribute('aria-invalid',x.dataset.v==='n'&&!ok));return ok?{m:MON[+v.m],n,M:MON[+v.m].M*n}:null}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent=exk==='rx'?'These two do not react in this lab. Try another reagent.':'Type a whole number of monomers (2 or more).';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 $('#exText').innerHTML=ex.story||(exk==='rx'?`${RCT.find(x=>x[0]===ex.v.a)[1]} + ${RGT.find(x=>x[0]===ex.v.g)[1]}: predict the product and the type of reaction.`:`${r.n} molecules of ${r.m.n} polymerise. Find the molar mass of the chain.`);return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function exSteps(r){if(exk==='rx'){const R=r.R;return [{title:'Solve it in the lab',html:'<p>Look at the functional group of the starting molecule and the reagent.</p>',onShow:()=>{go('rx');OR.ty='';segPick($('[data-ty=""]'));OR.r=r.i;OR.t=0;orUI()}},
  {el:'#rc',title:'What can react?',html:`<p>${{Substitution:'A single-bonded molecule with a group that can be swapped.',Elimination:'Atoms on neighbouring carbons can leave to make a double bond.',Addition:'A C=C double bond can open up and add atoms.',Condensation:'Two molecules can join and release water.',Oxidation:'An oxidizing agent can remove H atoms or add O.'}[R.type]}</p>`},
  {el:'#rGo',title:'React',html:'<p>Press <b>React</b>.</p>',wait:()=>OR.t>=1,doIt:()=>{OR.anim=performance.now()},done:'The product is drawn with the changed atoms coloured.'},
  {title:'Your answer',html:calc(`${R.R.map(x=>MOL[x]?MOL[x].n:x).join(' + ')} → ${R.P.map(x=>MOL[x]?MOL[x].n:x).join(' + ')}\ntype: ${R.type.toLowerCase()}`)+`<p>${R.m}</p>`}]}
 const mi=MON.indexOf(r.m);return [{title:'Addition polymer',html:'<p>The double bond opens; n monomers join and nothing is lost.</p>',onShow:()=>{go('poly');PL.m=mi;PL.n=6;plUI()}},{el:'#pc',title:'Repeating unit',html:`<p>The repeating unit is the monomer with its C=C opened to C–C: shown in the brackets.</p>`},{title:'Molar mass',html:calc(`M = n × M(monomer) = ${r.n} × ${r.m.M} g/mol\nM = ${sf(r.M,4)} g/mol`)},{title:'Your answer',html:calc(`${sf(r.M,4)} g/mol`)}]}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const R=pick(RX);return [`What type of reaction is: ${R.n.replace(/ \(.*\)$/,'')}?`,[R.type,...['Substitution','Elimination','Addition','Condensation','Oxidation'].filter(x=>x!==R.type)].slice(0,4),0,R.m]},
 ()=>{const R=pick(RX.filter(r=>r.type!=='Oxidation'));const p=R.P.find(x=>MOL[x]);const o=[MOL[p].n,...Object.values(MOL).map(m=>m.n).filter(x=>x!==MOL[p].n).sort(()=>Math.random()-.5)].slice(0,4);return [`What organic product forms from ${R.n.replace(/ \(.*\)$/,'')}?`,o,0,R.m]},
 ()=>{const m=pick(MON.filter(x=>!x.cond)),n=pick([100,500,1000,2000]);return [`What is the molar mass of a chain of ${n} ${m.n} units? (monomer ${m.M} g/mol)`,uniq(n*m.M,[n*m.M-n*18.02,m.M,n*m.M*2],' g/mol',x=>sf(x,4)),0,`Addition polymer: ${n} × ${m.M} = ${sf(n*m.M,4)} g/mol; nothing is lost.`]},
 ()=>pick([
  ['Which test shows that a compound has a C=C double bond?',['Bromine water loses its brown colour','It turns limewater milky','It turns blue litmus red','It burns with a yellow flame'],0,'Br₂ adds across the double bond and is used up.'],
  ['Which polymer is made by condensation?',['Nylon-6,6','Polyethene','PVC','Polystyrene'],0,'Each link releases a water molecule.'],
  ['Removing water from ethanol to make ethene is called…',['dehydration (elimination)','hydration (addition)','hydrogenation','esterification'],0,'Concentrated H₂SO₄ removes H and OH.'],
  ['The monomer of PVC is…',['chloroethene (vinyl chloride)','ethene','propene','tetrafluoroethene'],0,'Its double bond opens up to make the chain.'],
  ['Which reaction gives only one product?',['Ethene + H₂O → ethanol','Ethane + Cl₂ → chloroethane + HCl','Ethanol → ethene + H₂O','Acid + alcohol → ester + water'],0,'Addition reactions combine everything into one product.'],
  ['A thermoplastic polymer…',['softens when heated and can be reshaped','sets hard permanently when heated','cannot be recycled','is always a condensation polymer'],0,'Thermosetting polymers cannot be remelted.']])];

/* =========================================================
   START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='rx')drawRC();if(tab==='poly')drawPC()}
addEventListener('resize',drawAll);
function loop(t){if(tab==='rx'&&OR.anim){OR.t=Math.min(1,(t-OR.anim)/700);if(OR.t>=1){OR.anim=null;orUI()}else drawRC()}
 if(tab==='poly'){if(PL.auto&&t-(loop.a||0)>500){loop.a=t;if(PL.n<40){PL.n++;PL.anim=t;plUI()}else{PL.auto=false;$('#pAuto').textContent='Grow it'}}if(PL.anim&&t-PL.anim<700)drawPC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'orgrx',wrap:$('#rc').parentElement,stage:$('#rc'),bar:$('#rBar'),max:2,parts:()=>{const G=RG;if(!G)return [];const c=boxIn($('#rc'));return [
 {id:'arrow',name:'Reaction arrow and conditions',what:'The reagent or catalyst and conditions (UV light, heat, acid) are written on the arrow.',hint:'The arrow in the middle.',q:'Where are the conditions written?',x:c.width/2,y:G.cy-10,boxes:[[c.width*.3,G.cy-40,c.width*.7,G.cy+16]]},
 {id:'col',name:'Coloured atoms',what:'In the products, the atoms or bonds that changed are coloured.',hint:'Look for the coloured parts after React.',q:'Which atoms changed?',x:c.width*.78,y:G.cy,boxes:[[c.width*.55,G.cy-80,c.width-10,G.cy+80]]}]}})}
readColors();orUI();plUI();setExK('rx');nextQ();themeLabel();requestAnimationFrame(loop);
