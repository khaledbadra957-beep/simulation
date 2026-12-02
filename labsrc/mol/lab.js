/* =========================================================
   MOLECULES
   ========================================================= */
const VE={H:1,B:3,C:4,N:5,O:6,F:7,P:5,S:6,Cl:7,Xe:8};
const EN={H:2.20,B:2.04,C:2.55,N:3.04,O:3.44,F:3.98,P:2.19,S:2.58,Cl:3.16,Xe:2.60};
const COL={H:'#EDEDED',B:'#F2A6A6',C:'#4A4A4A',N:'#3D5BE8',O:'#E5322B',F:'#7CC84A',P:'#F08A1C',S:'#D9BC2C',Cl:'#2EBF3A',Xe:'#3E9CB0'};
/* f, name, central, outer [[el,bond order]], lone pairs on centre, lone pairs on each outer, charge, angle text, note */
const MOLS=[['H₂','hydrogen','H',[['H',1]],0,[0],0,'—'],['HF','hydrogen fluoride','H',[['F',1]],0,[3],0,'—'],['O₂','oxygen','O',[['O',2]],2,[2],0,'—'],['N₂','nitrogen','N',[['N',3]],1,[1],0,'—'],
 ['H₂O','water','O',[['H',1],['H',1]],2,[0,0],0,'104.5°'],['NH₃','ammonia','N',[['H',1],['H',1],['H',1]],1,[0,0,0],0,'107°'],['CH₄','methane','C',[['H',1],['H',1],['H',1],['H',1]],0,[0,0,0,0],0,'109.5°'],['PH₃','phosphine','P',[['H',1],['H',1],['H',1]],1,[0,0,0],0,'about 107° (VSEPR)'],
 ['CCl₄','carbon tetrachloride','C',[['Cl',1],['Cl',1],['Cl',1],['Cl',1]],0,[3,3,3,3],0,'109.5°'],['CO₂','carbon dioxide','C',[['O',2],['O',2]],0,[2,2],0,'180°'],['HCN','hydrogen cyanide','C',[['H',1],['N',3]],0,[0,1],0,'180°'],['CH₂O','methanal (formaldehyde)','C',[['O',2],['H',1],['H',1]],0,[2,0,0],0,'120°'],
 ['BF₃','boron trifluoride','B',[['F',1],['F',1],['F',1]],0,[3,3,3],0,'120°','suboctet: boron has only 6 electrons'],['SO₂','sulfur dioxide','S',[['O',2],['O',1]],1,[2,3],0,'about 119°','resonance: the double bond can be on either O'],
 ['NH₄⁺','ammonium ion','N',[['H',1],['H',1],['H',1],['H',1]],0,[0,0,0,0],1,'109.5°'],['NO₃⁻','nitrate ion','N',[['O',2],['O',1],['O',1]],0,[2,3,3],-1,'120°','resonance: three equivalent structures'],['PO₄³⁻','phosphate ion','P',[['O',1],['O',1],['O',1],['O',1]],0,[3,3,3,3],-3,'109.5°'],
 ['PCl₅','phosphorus pentachloride','P',[['Cl',1],['Cl',1],['Cl',1],['Cl',1],['Cl',1]],0,[3,3,3,3,3],0,'90° and 120°','expanded octet: 10 electrons on P'],['SF₆','sulfur hexafluoride','S',[['F',1],['F',1],['F',1],['F',1],['F',1],['F',1]],0,[3,3,3,3,3,3],0,'90°','expanded octet: 12 electrons on S'],['XeF₄','xenon tetrafluoride','Xe',[['F',1],['F',1],['F',1],['F',1]],2,[3,3,3,3],0,'90°','expanded octet: 12 electrons on Xe']];
const M=i=>{const m=MOLS[i];return {f:m[0],n:m[1],c:m[2],o:m[3],lpc:m[4],lpo:m[5],q:m[6],ang:m[7],note:m[8]||'',tot:VE[m[2]]+m[3].reduce((s,[e])=>s+VE[e],0)-m[6]}};
function vsepr(m){const nb=m.o.length,lp=m.lpc,d=nb+lp;if(nb===1)return {d:nb+lp,shape:'linear',hyb:'—'};
 const S={'2,0':'linear','3,0':'trigonal planar','2,1':'bent','4,0':'tetrahedral','3,1':'trigonal pyramidal','2,2':'bent','5,0':'trigonal bipyramidal','6,0':'octahedral','4,2':'square planar'}[nb+','+lp];
 return {d,shape:S,hyb:['','','sp','sp²','sp³','sp³d','sp³d²'][d]}}
/* Lewis stages */
function stage(m,s){const nb=m.o.length;if(s<=1)return {bo:m.o.map(()=>0),lpo:m.o.map(()=>0),lpc:0};
 const bo1=m.o.map(()=>1);if(s===2)return {bo:bo1,lpo:m.o.map(()=>0),lpc:0};
 const lo=m.o.map(([e])=>e==='H'?0:3);if(s===3)return {bo:bo1,lpo:lo,lpc:0};
 const rem=m.tot-2*nb-2*lo.reduce((a,b)=>a+b,0);if(s===4)return {bo:bo1,lpo:lo,lpc:Math.max(0,rem/2)};
 return {bo:m.o.map(x=>x[1]),lpo:m.lpo.slice(),lpc:m.lpc}}
const used=st=>2*st.bo.reduce((a,b)=>a+b,0)+2*st.lpo.reduce((a,b)=>a+b,0)+2*st.lpc;
const LW={m:5,step:0};
$('#lM').innerHTML=MOLS.map((x,i)=>`<option value="${i}">${x[0]}, ${x[1]}</option>`).join('');$('#sM').innerHTML=$('#lM').innerHTML;
$('#lM').onchange=e=>{LW.m=+e.target.value;LW.step=0;lUI()};$('#lNext').onclick=()=>{LW.step=Math.min(5,LW.step+1);lUI()};$('#lPrev').onclick=()=>{LW.step=Math.max(0,LW.step-1);lUI()};$('#lAll').onclick=()=>{LW.step=5;lUI()};
function lUI(){const m=M(LW.m),st=stage(m,LW.step);$('#lM').value=LW.m;$('#lV').textContent=LW.step>=1?m.tot:'?';$('#lU').textContent=LW.step>=2?used(st)+' of '+m.tot:'–';$('#lB').textContent=LW.step>=2?st.bo.reduce((a,b)=>a+b,0):'–';$('#lL').textContent=LW.step>=3?st.lpo.reduce((a,b)=>a+b,0)+st.lpc:'–';
 const cen=2*st.bo.reduce((a,b)=>a+b,0)+2*st.lpc,s4=stage(m,4),cen4=2*s4.bo.reduce((a,b)=>a+b,0)+2*s4.lpc,same=JSON.stringify(s4)===JSON.stringify(stage(m,5));
 const parts=m.o.map(([e])=>e),cnt={};parts.forEach(e=>cnt[e]=(cnt[e]||0)+1);const vline=[`${m.c}: ${VE[m.c]}`,...Object.entries(cnt).map(([e,n])=>`${e}: ${n} × ${VE[e]}`)].join(' + ');
 const T=[`Step 0 of 5. <b>${m.f}</b>: the central atom is <b>${m.c}</b>${m.c==='H'?'':' (the atom with the least attraction for electrons; H is always on the outside)'}. Press <b>Next step</b>.`,
  `<b>1 · Count the valence electrons:</b> ${vline}${m.q?` ${m.q>0?'−':'+'} ${Math.abs(m.q)} for the ${m.q>0?'positive':'negative'} charge`:''} = <b>${m.tot}</b> electrons, ${m.tot/2} pairs.`,
  `<b>2 · Single bonds:</b> join each outer atom to ${m.c} with one pair (a sigma bond). That uses ${2*m.o.length} electrons.`,
  `<b>3 · Complete the outer atoms:</b> give each outer atom lone pairs to make an octet (H needs only 2). Used: ${used(st)} of ${m.tot}.`,
  `<b>4 · Put the rest on ${m.c}:</b> ${s4.lpc?`${2*s4.lpc} electrons left = ${s4.lpc} lone pair${s4.lpc>1?'s':''} on ${m.c}.`:'no electrons are left.'} ${m.c} now has ${cen4} electrons${cen4<8&&m.c!=='H'&&m.c!=='B'?', not an octet':''}.`,
  same?`<b>5 · Check:</b> ${m.c==='H'?(m.f==='H₂'?'each H has 2 electrons':'H has 2 electrons and F has 8'):`${m.c} has ${cen} electrons`}. ${m.note?`<b>${m.note[0].toUpperCase()+m.note.slice(1)}.</b>`:'Every atom has an octet (H has 2).'} Done.`:`<b>5 · Not enough electrons:</b> turn lone pairs on the outer atom${m.o.filter(x=>x[1]>1).length>1?'s':''} into shared pairs: ${(()=>{const d=m.o.filter(x=>x[1]===2).length,t=m.o.filter(x=>x[1]===3).length;return [d?(d===1?'a double bond':(d===2?'two':'three')+' double bonds'):'',t?'a triple bond':''].filter(Boolean).join(' and ')})()}. Now ${m.c} has ${cen} electrons. ${m.note?m.note[0].toUpperCase()+m.note.slice(1)+'.':''}`];
 $('#lMsg').innerHTML=T[LW.step];$('#lNext').disabled=LW.step>=5;$('#lPrev').disabled=LW.step<=0;drawLC()}
const LAY={'1,0':[0],'1,1':[0],'1,2':[0],'2,0':[180,0],'2,1':[210,330],'2,2':[180,0],'3,0':[90,210,330],'3,1':[180,0,270],'4,0':[180,0,90,270],'4,2':[45,135,225,315],'5,0':[90,162,234,306,18],'6,0':[0,60,120,180,240,300]};
const LPC={'1,1':[180],'1,2':[90,270],'2,1':[90],'2,2':[90,270],'3,1':[90],'4,2':[90,270]};
let LG=null;
function drawLC(){const c=$('#lc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const m=M(LW.m),st=stage(m,LW.step),n=m.o.length,key=n+','+m.lpc;
 const ang=LAY[key]||LAY[n+',0'],lpa=LPC[key]||[],cx=w/2,cy=h*.5,L=Math.min(w,h)*(n>=5?.26:.24),ar=Math.min(26,L*.28);LG={cx,cy,L};
 const pos=ang.map(a=>[cx+Math.cos(a*Math.PI/180)*L,cy-Math.sin(a*Math.PI/180)*L]);
 const xc=n===1?cx-L/2:cx,P=n===1?[[cx+L/2,cy]]:pos;
 const pair=(x,y,a,r,col)=>{const ux=Math.cos(a),uy=-Math.sin(a),px=-uy,py=ux,d=r+10;X.fillStyle=col;[-5,5].forEach(o=>{X.beginPath();X.arc(x+ux*d+px*o,y+uy*d+py*o,3.6,0,7);X.fill()})};
 P.forEach(([x,y],i)=>{const bo=st.bo[i];if(!bo)return;const dx=x-xc,dy=y-cy,l=Math.hypot(dx,dy),px=-dy/l,py=dx/l;X.strokeStyle=C.ink;X.lineWidth=3;for(let k=0;k<bo;k++){const o=(k-(bo-1)/2)*8;X.beginPath();X.moveTo(xc+dx/l*ar+px*o,cy+dy/l*ar+py*o);X.lineTo(x-dx/l*ar+px*o,y-dy/l*ar+py*o);X.stroke()}});
 const atom=(x,y,e)=>{X.fillStyle=C.surface;X.beginPath();X.arc(x,y,ar,0,7);X.fill();txt(X,e,x,y+8,C.ink,Math.max(18,ar*.95),'center','alphabetic',700);if(LW.step===0)txt(X,VE[e]+' e⁻',x,y+ar+18,C.muted,12,'center','alphabetic',600)};
 atom(xc,cy,m.c);P.forEach(([x,y],i)=>{atom(x,y,m.o[i][0]);const k=st.lpo[i];if(!k)return;const out=Math.atan2(-(y-cy),x-xc),as=k===1?[out]:k===2?[out+Math.PI/3,out-Math.PI/3]:[out,out+Math.PI/2,out-Math.PI/2];as.forEach(a=>pair(x,y,a,ar,C.accent))});
 const nlp=st.lpc;let lpaUse=lpa.slice(0,nlp);if(lpaUse.length<nlp){const free=[90,270,180,0].filter(a=>!ang.includes(a)&&!(n===1&&a===0));lpaUse=free.slice(0,nlp)}lpaUse.forEach(a=>pair(xc,cy,a*Math.PI/180,ar,C.rose));
 if(m.q&&LW.step>=1){const xs=Math.min(xc,...P.map(p=>p[0]))-ar-40,xe=Math.max(xc,...P.map(p=>p[0]))+ar+40,ys=Math.min(cy,...P.map(p=>p[1]))-ar-34,ye=Math.max(cy,...P.map(p=>p[1]))+ar+34;X.strokeStyle=C.ink;X.lineWidth=2.5;X.beginPath();X.moveTo(xs+10,ys);X.lineTo(xs,ys);X.lineTo(xs,ye);X.lineTo(xs+10,ye);X.moveTo(xe-10,ys);X.lineTo(xe,ys);X.lineTo(xe,ye);X.lineTo(xe-10,ye);X.stroke();txt(X,(Math.abs(m.q)>1?Math.abs(m.q):'')+(m.q>0?'+':'−'),xe+6,ys+14,C.ink,18,'left','alphabetic',800)}
 if(LW.step>=1){const bw=Math.min(w-60,420),bx=(w-bw)/2,by=h-34,u=used(st);X.fillStyle=C.surface;rrect(X,bx,by,bw,14,7);X.fill();X.fillStyle=u>m.tot?C.bad:C.accent;rrect(X,bx,by,Math.max(8,bw*Math.min(1,u/m.tot)),14,7);X.fill();txt(X,`electrons used: ${u} of ${m.tot}`,w/2,by-6,C.muted,12,'center','alphabetic',600)}
 txt(X,m.f+' · '+m.n,w/2,24,C.ink,15,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 if(LW.step===5&&m.note&&/resonance/.test(m.note))txt(X,'one of the resonance structures',w/2,44,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   3D SHAPE AND POLARITY
   ========================================================= */
const SH={m:6,ax:-0.35,ay:0.6,pol:false,lp:true,rot:true,drag:null};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function dirs(d,lp){const s3=Math.sqrt(3)/2;let D;
 if(d===2)D=[[1,0,0],[-1,0,0]];else if(d===3)D=[[0,1,0],[s3,-.5,0],[-s3,-.5,0]];else if(d===4)D=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]];
 else if(d===5)D=[[1,0,0],[-.5,0,s3],[-.5,0,-s3],[0,1,0],[0,-1,0]];else D=[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
 if(d===4&&lp===2)D=[D[0],D[1],D[2],D[3]];return D}
function geo(m){const nb=m.o.length,lp=m.lpc,d=nb+lp;if(nb===1)return {atoms:[[-.55,0,0],[.55,0,0]],lps:[]};
 let D=dirs(d,lp),L=D.slice(0,lp),B=D.slice(lp);
 if(d===4&&lp>0){B=B.map(b=>nrm(b.map((x,i)=>x-0.06*lp*L.reduce((s,l)=>s+l[i],0))))}
 if(d===3&&lp===1){B=B.map(b=>nrm(b.map((x,i)=>x-0.05*L[0][i])))}
 return {atoms:[[0,0,0],...B.map(b=>b.map(x=>x*1.15))],lps:L}}
function rot(p){const [x,y,z]=p,ca=Math.cos(SH.ay),sa=Math.sin(SH.ay),cb=Math.cos(SH.ax),sb=Math.sin(SH.ax);const x1=x*ca+z*sa,z1=-x*sa+z*ca;return [x1,y*cb-z1*sb,y*sb+z1*cb]}
function polarity(m){if(m.q)return {polar:null,net:[0,0,0]};const g=geo(m),c0=g.atoms[0];let net=[0,0,0];const bonds=m.o.map(([e],i)=>{const p=g.atoms[i+1],a=m.o.length===1?m.c:m.c,d=EN[e]-EN[a],u=nrm(p.map((x,k)=>x-c0[k]));net=net.map((x,k)=>x+u[k]*d);return {e,d}});const mag=Math.hypot(...net);return {polar:mag>0.15,net,mag,bonds}}
const bondType=d=>{d=Math.abs(d);return d===0?'nonpolar covalent':d<0.4?'mostly covalent':d<=1.7?'polar covalent':'mostly ionic'};
function shUI(){const m=M(SH.m),v=vsepr(m),p=polarity(m);$('#sM').value=SH.m;$('#sD').textContent=m.o.length===1?'—':v.d;$('#sLp').textContent=m.o.length===1?'—':m.lpc;$('#sS').textContent=v.shape;$('#sA').textContent=m.ang;$('#sH').textContent=v.hyb;$('#sP').textContent=p.polar==null?'ion (charged)':p.polar?'yes':'no';
 const uniqB=[...new Set(m.o.map(x=>x[0]))].map(e=>{const d=Math.abs(EN[e]-EN[m.c]);return `${m.c}–${e}: ΔEN = |${EN[m.c].toFixed(2)} − ${EN[e].toFixed(2)}| = ${d.toFixed(2)} → ${bondType(d)}`});
 $('#sMsg').innerHTML=uniqB.join('<br>')+'<br>'+(p.polar==null?`${m.f} has an overall charge of ${m.q>0?'+':'−'}${Math.abs(m.q)}, so it is an ion, not a neutral polar molecule.`:p.polar?`<b>Polar:</b> the bond dipoles do not cancel in a ${v.shape} shape, so one end is δ− and the other δ+.`:m.o.every(([e])=>e===m.c)?'<b>Nonpolar:</b> both atoms are the same, so the electrons are shared equally.':`<b>Nonpolar:</b> ${uniqB.some(s=>/polar covalent/.test(s))?`the ${v.shape} shape is symmetric, so the polar bonds cancel.`:'the bonds are almost nonpolar.'}`);drawSC()}
$('#sM').onchange=e=>{SH.m=+e.target.value;shUI()};$('#sPol').onchange=e=>{SH.pol=e.target.checked;drawSC()};$('#sLP').onchange=e=>{SH.lp=e.target.checked;drawSC()};$('#sRot').onchange=e=>{SH.rot=e.target.checked};
const sc=$('#sc');sc.addEventListener('pointerdown',e=>{SH.drag=[e.clientX,e.clientY];sc.setPointerCapture(e.pointerId)});sc.addEventListener('pointermove',e=>{if(!SH.drag)return;SH.ay+=(e.clientX-SH.drag[0])*.01;SH.ax+=(e.clientY-SH.drag[1])*.01;SH.drag=[e.clientX,e.clientY];drawSC()});['pointerup','pointercancel'].forEach(v=>sc.addEventListener(v,()=>SH.drag=null));
let SG=null;
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const m=M(SH.m),g=geo(m),v=vsepr(m),S=Math.min(w,h)*(w<560?.22:.27),cx=w/2,cy=h*.54;SG={cx,cy,S};
 const pj=p=>{const r=rot(p),f=3.2/(3.2-r[2]);return [cx+r[0]*S*f,cy-r[1]*S*f,r[2],f]};
 const A=g.atoms.map((p,i)=>({p:pj(p),e:i===0?(m.o.length===1?m.c:m.c):m.o[i-1][0],i}));if(m.o.length===1){A[1].e=m.o[0][0]}
 const items=[];
 m.o.forEach((o,i)=>{const a=A[m.o.length===1?0:0],b=A[i+1];items.push({z:(a.p[2]+b.p[2])/2-.01,draw:()=>{const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],l=Math.hypot(dx,dy)||1,px=-dy/l,py=dx/l,bo=o[1];X.strokeStyle=C.muted;X.lineWidth=5;for(let k=0;k<bo;k++){const off=(k-(bo-1)/2)*7;X.beginPath();X.moveTo(a.p[0]+px*off,a.p[1]+py*off);X.lineTo(b.p[0]+px*off,b.p[1]+py*off);X.stroke()}}})});
 if(SH.lp)g.lps.forEach(l=>{const tip=pj(l.map(x=>x*.95)),base=A[0].p;items.push({z:tip[2],draw:()=>{const dx=tip[0]-base[0],dy=tip[1]-base[1],ang=Math.atan2(dy,dx),len=Math.hypot(dx,dy);X.save();X.translate(base[0]+dx*.55,base[1]+dy*.55);X.rotate(ang);X.fillStyle=alpha(C.rose,.22);X.strokeStyle=alpha(C.rose,.6);X.lineWidth=1.5;X.beginPath();X.ellipse(0,0,Math.max(14,len*.55),S*.22*tip[3],0,0,7);X.fill();X.stroke();X.fillStyle=C.rose;[-5,5].forEach(o=>{X.beginPath();X.arc(len*.1,o,3.2,0,7);X.fill()});X.restore()}})});
 A.forEach(a=>{const r=(a.e==='H'?.26:a.e==='Xe'?.42:.36)*S*a.p[3];items.push({z:a.p[2],draw:()=>{const gr=X.createRadialGradient(a.p[0]-r*.35,a.p[1]-r*.35,r*.1,a.p[0],a.p[1],r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,COL[a.e]);gr.addColorStop(1,mix(COL[a.e],'#000000',.35));X.fillStyle=gr;X.beginPath();X.arc(a.p[0],a.p[1],r,0,7);X.fill();X.strokeStyle=alpha(C.ink,.5);X.lineWidth=1;X.stroke();txt(X,a.e,a.p[0],a.p[1]+5,a.e==='H'||a.e==='F'||a.e==='S'||a.e==='Cl'||a.e==='B'?'#222':'#fff',Math.max(11,r*.6),'center','alphabetic',700)}})});
 items.sort((a,b)=>a.z-b.z).forEach(it=>it.draw());
 if(SH.pol){const p=polarity(m);m.o.forEach(([e],i)=>{const a=A[0],b=A[i+1],d=EN[e]-EN[m.c];if(Math.abs(d)<0.05)return;const from=d>0?a:b,to=d>0?b:a,dx=to.p[0]-from.p[0],dy=to.p[1]-from.p[1],l=Math.hypot(dx,dy)||1,px=-dy/l*16,py=dx/l*16,x1=from.p[0]+dx*.2+px,y1=from.p[1]+dy*.2+py,x2=from.p[0]+dx*.8+px,y2=from.p[1]+dy*.8+py;
   X.strokeStyle=C.brass;X.lineWidth=2.5;X.beginPath();X.moveTo(x1,y1);X.lineTo(x2,y2);X.stroke();X.beginPath();X.moveTo(x2,y2);X.lineTo(x2-dx/l*9+dy/l*5,y2-dy/l*9-dx/l*5);X.moveTo(x2,y2);X.lineTo(x2-dx/l*9-dy/l*5,y2-dy/l*9+dx/l*5);X.stroke();const tx=x1+dx/l*6,ty=y1+dy/l*6;X.beginPath();X.moveTo(tx-dy/l*6,ty+dx/l*6);X.lineTo(tx+dy/l*6,ty-dx/l*6);X.stroke()});
  if(p.polar){const n=rot(p.net),l=Math.hypot(n[0],n[1])||1;X.strokeStyle=C.accent;X.lineWidth=5;const x0=cx-n[0]/l*S*.9,y0=cy+n[1]/l*S*.9+0,x1=cx+n[0]/l*S*.9,y1=cy-n[1]/l*S*.9;X.beginPath();X.moveTo(x0,y0);X.lineTo(x1,y1);X.stroke();X.fillStyle=C.accent;X.beginPath();X.moveTo(x1,y1);X.lineTo(x1-n[0]/l*16+n[1]/l*9,y1+n[1]/l*16+n[0]/l*9);X.lineTo(x1-n[0]/l*16-n[1]/l*9,y1+n[1]/l*16-n[0]/l*9);X.closePath();X.fill();txt(X,'net dipole',x1+8,y1-8,C.accent,12,'left','alphabetic',700,'"IBM Plex Sans",sans-serif')}
  txt(X,'arrows point to the more electronegative atom (δ−)',w/2,h-12,C.muted,11.5,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}
 txt(X,`${m.f}: ${v.shape}`,w/2,26,C.ink,16,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');if(m.ang!=='—')txt(X,'bond angle '+m.ang,w/2,46,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'lewis',v:{m:'1'},s:'Draw the Lewis structure of hydrogen fluoride, HF.'},{k:'lewis',v:{m:'5'},s:'Draw the Lewis structure of ammonia, NH₃.'},{k:'lewis',v:{m:'9'},s:'Draw the Lewis structure of carbon dioxide, CO₂.'},{k:'lewis',v:{m:'16'},s:'Draw the Lewis structure of the phosphate ion, PO₄³⁻.'},{k:'lewis',v:{m:'19'},s:'Draw the Lewis structure of xenon tetrafluoride, XeF₄.'},{k:'shape',v:{m:'7'},s:'What is the shape of a phosphine (PH₃) molecule? Give the bond angle and the hybrid orbitals.'},{k:'polar',v:{m:'4'},s:'Is water polar? Explain with the bonds and the shape.'}];
let exk='lewis';const ex={v:{m:'1'},story:null};
function exBuild(){$('#exF').innerHTML=`<label>Molecule or ion<select data-v="m">${MOLS.map((x,i)=>`<option value="${i}"${+ex.v.m===i?' selected':''}>${x[0]}, ${x[1]}</option>`).join('')}</select></label>`;$$('#exF [data-v]').forEach(i=>i.onchange=()=>{ex.v.m=i.value;ex.story=null;exUpdate()});exUpdate()}
function exUpdate(){const m=M(+ex.v.m);$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';$('#exText').innerHTML=ex.story||(exk==='lewis'?`Draw the Lewis structure of ${m.f}.`:exk==='shape'?`Predict the shape, bond angle and hybridization of ${m.f}.`:`Is ${m.f} polar? Explain.`);return m}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>tourGo(exSteps(exUpdate()));
function exSteps(m){const i=+ex.v.m,v=vsepr(m),S=[];
 if(exk==='lewis'){S.push({title:'Solve it in the lab',html:'<p>Follow the book’s five steps: count electrons, single bonds, complete outer atoms, put the rest on the centre, make multiple bonds if needed.</p>',onShow:()=>{go('lewis');LW.m=i;LW.step=0;lUI()}});
  for(let s=1;s<=5;s++)S.push({el:'#lc',title:['','1 · Count','2 · Single bonds','3 · Outer atoms','4 · The rest','5 · Check the octets'][s],html:'<p></p>',onShow:function(){LW.m=i;LW.step=s;lUI();this.html='<p>'+$('#lMsg').innerHTML+'</p>'}});
  S.push({title:'Your answer',html:`<p>The Lewis structure is on the screen: ${m.o.reduce((a,b)=>a+b[1],0)} bonding pair${m.o.reduce((a,b)=>a+b[1],0)>1?'s':''} and ${m.lpc+m.lpo.reduce((a,b)=>a+b,0)} lone pair${m.lpc+m.lpo.reduce((a,b)=>a+b,0)===1?'':'s'} (${m.tot} electrons).</p>`});return S}
 const setS=()=>{go('shape');SH.m=i;SH.pol=exk==='polar';$('#sPol').checked=SH.pol;shUI()};
 if(exk==='shape'){S.push({title:'Solve it in the lab',html:'<p>1. Draw the Lewis structure. 2. Count the electron domains round the central atom (bonds count once, even double bonds; lone pairs count too). 3. Look up the shape.</p>',onShow:setS});
  S.push({el:'#sD',title:'Electron domains',html:calc(`${m.o.length} bonded atom${m.o.length>1?'s':''} + ${m.lpc} lone pair${m.lpc===1?'':'s'} = ${v.d} domains`)+`<p>${v.d} domains spread out ${['','','in a line (180°)','in a triangle (120°)','to the corners of a tetrahedron (109.5°)','as a trigonal bipyramid','as an octahedron (90°)'][v.d]||''}.</p>`});
  S.push({el:'#sc',title:'The shape',html:`<p>Only the atoms are used to name the shape: <b>${v.shape}</b>, angle ${m.ang}.${m.lpc?' The lone pair'+(m.lpc>1?'s push':' pushes')+' the bonds closer together.':''}</p>`});
  S.push({el:'#sH',title:'Hybrid orbitals',html:`<p>${v.d} domains need ${v.d} hybrid orbitals: <b>${v.hyb}</b>.</p>`});
  S.push({title:'Your answer',html:calc(`${m.f}: ${v.shape}, ${m.ang}, ${v.hyb}`)});return S}
 const p=polarity(m),b=[...new Set(m.o.map(x=>x[0]))].map(e=>`${m.c}–${e}: ΔEN = ${Math.abs(EN[e]-EN[m.c]).toFixed(2)} (${bondType(EN[e]-EN[m.c])})`).join('\n');
 S.push({title:'Solve it in the lab',html:'<p>1. Are the bonds polar? Use the electronegativity difference. 2. Does the shape make the bond dipoles cancel?</p>',onShow:setS});
 S.push({el:'#sMsg',title:'1 · The bonds',html:calc(b)+'<p>ΔEN 0.4–1.7: polar covalent. Below 0.4: mostly covalent.</p>'});
 S.push({el:'#sc',title:'2 · The shape',html:`<p>The shape is <b>${v.shape}</b>. The yellow arrows are the bond dipoles${p.polar?'; they add up to a net dipole (blue).':'.'}</p>`});
 S.push({title:'Your answer',html:'',onShow:function(){this.html=calc(`${m.f}: ${p.polar==null?'an ion':p.polar?'polar':'nonpolar'}`)+`<p>${$('#sMsg').innerHTML.split('<br>').pop()}</p>`}});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const m=M(rint(0,MOLS.length-1));return [`How many valence electrons are in the Lewis structure of ${m.f}?`,uniq(m.tot,[m.tot+2,m.tot-2,m.tot+(m.q?m.q:4)],'',x=>String(Math.round(x))),0,`Add the valence electrons of every atom${m.q?` and ${m.q>0?'subtract':'add'} ${Math.abs(m.q)} for the charge`:''}: ${m.tot}.`]},
 ()=>{const i=pick([4,5,6,7,8,9,11,12,13,15,17,18,19]),m=M(i),v=vsepr(m),o=[v.shape];['linear','bent','trigonal planar','tetrahedral','trigonal pyramidal','square planar','octahedral'].forEach(s=>{if(!o.includes(s)&&o.length<4)o.push(s)});return [`What is the molecular shape of ${m.f}?`,o,0,`${m.o.length} bonded atoms + ${m.lpc} lone pair${m.lpc===1?'':'s'} on ${m.c}: ${v.shape}.`]},
 ()=>{const i=pick([4,5,6,9,11,12,17,18]),m=M(i),v=vsepr(m),o=[m.ang];['180°','120°','109.5°','107°','104.5°','90°'].forEach(s=>{if(!o.includes(s)&&o.length<4&&!m.ang.includes(s))o.push(s)});return [`What is the bond angle in ${m.f}?`,o,0,`${m.f} is ${v.shape}: ${m.ang}.`]},
 ()=>{const i=pick([4,5,6,9,10,11,12,17,18]),m=M(i),v=vsepr(m),o=[v.hyb,...['sp','sp²','sp³','sp³d','sp³d²'].filter(x=>x!==v.hyb)].slice(0,4);return [`What hybrid orbitals does the central atom of ${m.f} use?`,o,0,`${v.d} electron domains → ${v.hyb}.`]},
 ()=>{const i=pick([1,4,5,6,8,9,10,12,13,17,18]),m=M(i),p=polarity(m);return [`Is ${m.f} a polar molecule?`,p.polar?['Yes','No','Only when it is a liquid','Only in water']:['No','Yes','Only when it is a liquid','Only in water'],0,p.polar?`Its polar bonds do not cancel in the ${vsepr(m).shape} shape.`:`The ${vsepr(m).shape} shape makes the bond dipoles cancel (or the bonds are nonpolar).`]},
 ()=>{const pr=pick([['H','Cl'],['C','H'],['N','H'],['O','H'],['C','O'],['C','Cl'],['B','F'],['H','F'],['Cl','Cl'],['S','O']]),d=Math.abs(EN[pr[0]]-EN[pr[1]]),t=bondType(d);return [`What type of bond is ${pr[0]}–${pr[1]}? (EN ${EN[pr[0]].toFixed(2)} and ${EN[pr[1]].toFixed(2)})`,[t,...['nonpolar covalent','mostly covalent','polar covalent','mostly ionic'].filter(x=>x!==t)],0,`ΔEN = ${d.toFixed(2)}: ${t}.`]},
 ()=>{const q=pick([['N₂','1 sigma and 2 pi'],['CO₂','2 sigma and 2 pi'],['HCN','2 sigma and 2 pi'],['CH₄','4 sigma and 0 pi'],['O₂','1 sigma and 1 pi'],['CH₂O','3 sigma and 1 pi']]);return [`How many sigma and pi bonds are in ${q[0]}?`,[q[1],...['1 sigma and 1 pi','2 sigma and 2 pi','4 sigma and 0 pi','1 sigma and 2 pi','3 sigma and 1 pi'].filter(x=>x!==q[1])].slice(0,4),0,'Every bond has one sigma bond; a double bond adds one pi bond, a triple bond adds two.']},
 ()=>{const q=pick([['P₂O₅','diphosphorus pentoxide'],['CO','carbon monoxide'],['N₂O₄','dinitrogen tetroxide'],['SF₆','sulfur hexafluoride'],['CCl₄','carbon tetrachloride'],['NO₂','nitrogen dioxide'],['SO₃','sulfur trioxide']]);return [`What is the name of ${q[0]}?`,[q[1],...['carbon dioxide','dinitrogen pentoxide','sulfur tetrafluoride','phosphorus pentoxide','monocarbon oxide','nitrogen tetroxide'].filter(x=>x!==q[1])].slice(0,4),0,'Binary molecular compounds use prefixes: mono-, di-, tri-, tetra-, penta-, hexa-… (mono- is left off the first element).']}];

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='lewis')drawLC();if(tab==='shape')drawSC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;if(tab==='shape'&&SH.rot&&!SH.drag){SH.ay+=dt*.45;drawSC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'molecules',wrap:$('#lc').parentElement,stage:$('#lc'),bar:$('#lBar'),max:3,parts:()=>{const G=LG;if(!G)return [];const c=$('#lc').getBoundingClientRect();return [
 {id:'cen',name:'Central atom',what:'The atom in the middle: the one with the least attraction for shared electrons. Hydrogen is never central.',hint:'The atom joined to all the others.',q:'Which atom is in the centre?',x:G.cx,y:G.cy,boxes:[[G.cx-30,G.cy-30,G.cx+30,G.cy+30]]},
 {id:'bond',name:'Bonding pair',what:'A shared pair of electrons, drawn as a line. A double bond is two lines (one sigma + one pi bond).',hint:'The lines between atoms.',q:'What does a line stand for?',x:G.cx+G.L*.5,y:G.cy,boxes:[[G.cx-G.L,G.cy-G.L,G.cx+G.L,G.cy+G.L]]},
 {id:'count',name:'Electron count',what:'All the valence electrons must be used, no more and no fewer.',hint:'The bar at the bottom.',q:'How many electrons have you used?',x:c.width/2,y:c.height-28,boxes:[[c.width/2-210,c.height-50,c.width/2+210,c.height-16]]}]}})}
readColors();lUI();shUI();setExK('lewis');nextQ();themeLabel();requestAnimationFrame(loop);
