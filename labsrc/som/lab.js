/* =========================================================
   HEATING CURVE (water)
   ========================================================= */
const WD={ci:2.03,cw:4.184,cs:2.01,fus:6.01,vap:40.7,M:18.02,T0:-20,T1:130};
const H={m:50,q:0,run:false,pow:2,stop:null};
function segs(m,a=WD.T0,b=WD.T1){const n=m/WD.M,S=[];
 if(a<0)S.push({k:'ice',T:[a,Math.min(b,0)],q:m*WD.ci*(Math.min(b,0)-a)});
 if(a<=0&&b>0)S.push({k:'melt',T:[0,0],q:n*WD.fus*1000});
 if(b>0&&a<100)S.push({k:'water',T:[Math.max(a,0),Math.min(b,100)],q:m*WD.cw*(Math.min(b,100)-Math.max(a,0))});
 if(a<100&&b>=100&&!(b===100&&false))S.push({k:'boil',T:[100,100],q:n*WD.vap*1000});
 if(b>100)S.push({k:'steam',T:[Math.max(a,100),b],q:m*WD.cs*(b-Math.max(a,100))});return S.filter(s=>s.q>0)}
const qTot=()=>segs(H.m).reduce((s,x)=>s+x.q,0);
function stateAt(q,m=H.m){let c=0;for(const s of segs(m)){if(q<=c+s.q+1e-9){const f=(q-c)/s.q;return {k:s.k,f,T:s.T[0]+(s.T[1]-s.T[0])*f}}c+=s.q}return {k:'steam',f:1,T:WD.T1}}
const qAt=(T,m=H.m,end)=>{let c=0;for(const s of segs(m)){if(s.k==='melt'||s.k==='boil'){if(T>s.T[0]||(T===s.T[0]&&end))c+=s.q;continue}if(T>=s.T[1]){c+=s.q;continue}if(T>s.T[0])c+=s.q*(T-s.T[0])/(s.T[1]-s.T[0]);break}return c};
const SNAME={ice:'solid (ice)',melt:'melting: solid + liquid',water:'liquid water',boil:'boiling: liquid + gas',steam:'gas (steam)'};
const SMSG={ice:'<b>The particles vibrate in fixed places.</b> Energy makes them vibrate faster, so the temperature rises.',melt:'<b>The temperature stays at 0 °C.</b> The energy breaks the hydrogen bonds that hold the particles in the crystal, not making them faster.',water:'<b>The particles slide past each other.</b> Energy makes them move faster, so the temperature rises.',boil:'<b>The temperature stays at 100 °C.</b> The energy pulls the molecules completely apart into the gas. This needs much more energy than melting.',steam:'<b>The particles fly apart, far from each other.</b> Energy makes them move faster, so the temperature rises.'};
function hUI(){const st=stateAt(H.q);$('#hMo').textContent=H.m+' g';$('#hT').textContent=fx(st.T,1).replace('-','−')+' °C';$('#hS').textContent=SNAME[st.k];$('#hQ').textContent=fx(H.q/1000,2)+' kJ';
 const tf=st.k==='boil'||st.k==='steam'||st.k==='water'&&false;$('#hFl').textContent=st.k==='boil'||st.k==='steam'?'Boiled away':'Melted';
 $('#hF').textContent=Math.round(100*(st.k==='ice'?0:st.k==='melt'?st.f:st.k==='water'?1:st.k==='boil'?st.f:1))+' %';
 $('#hMsg').innerHTML=SMSG[st.k];$('#hGo').textContent=H.run?'Pause':H.q>=qTot()-1?'Start again':H.q>0?'Carry on heating':'Start heating';
 const n=H.m/WD.M,F={ice:`Warm the ice: q = m·c·ΔT = ${H.m} × 2.03 × 20`,melt:`Melt: q = n·ΔH<sub>fus</sub> = ${fx(n,3)} mol × 6.01 kJ/mol`,water:`Warm the water: q = ${H.m} × 4.184 × 100`,boil:`Boil: q = n·ΔH<sub>vap</sub> = ${fx(n,3)} mol × 40.7 kJ/mol`,steam:`Warm the steam: q = ${H.m} × 2.01 × 30`};
 $('#hParts').innerHTML=segs(H.m).map(s=>`<div style="padding:2px 0;${s.k===st.k?'color:var(--ink);font-weight:600':''}">${F[s.k]} = <b>${fx(s.q/1000,2)} kJ</b></div>`).join('')+`<div style="padding-top:4px">Total: <b>${fx(qTot()/1000,1)} kJ</b></div>`;drawHG()}
$('#hM').addEventListener('input',e=>{const f=H.q/qTot();H.m=+e.target.value;H.q=f*qTot();hUI()});
$('#hGo').onclick=()=>{if(H.q>=qTot()-1)H.q=0;H.stop=null;H.run=!H.run;hUI()};
$('#hReset').onclick=()=>{H.run=false;H.q=0;H.stop=null;hUI()};
$$('[data-pow]').forEach(b=>b.onclick=()=>{H.pow=+b.dataset.pow;segPick(b)});
/* particles */
const NP=48,ord=shuffle([...Array(NP).keys()]);let P=[],HG=null;
function initP(){P=[];for(let i=0;i<NP;i++)P.push({m:'s',x:0,y:0,vx:0,vy:0,i})}initP();
function stepP(dt){if(!HG)return;const {bw,bh,s}=HG,st=stateAt(H.q),TK=st.T+273,nL=st.k==='ice'?0:st.k==='melt'?Math.round(st.f*NP):NP,nG=st.k==='boil'?Math.round(st.f*NP):st.k==='steam'?NP:0;
 const hl=Math.min(bh*.9,NP*s*s*1.35/bw+s);
 P.forEach((p,j)=>{const r=ord.indexOf(p.i),want=r<nG?'g':r<nL?'l':'s';
  if(want!==p.m){const sp=want==='g'?s*10:s*2.5,a=want==='g'?-Math.PI/2+(Math.random()-.5)*2:Math.random()*6.3;if(want==='s'){}else{p.vx=Math.cos(a)*sp;p.vy=-Math.sin(a)*sp*(want==='g'?1:1)}p.m=want}
  if(p.m==='s'){const c=p.i%8,rw=Math.floor(p.i/8),A=s*.07*Math.sqrt(TK/253),t=performance.now()/90;p.x=bw/2+(c-3.5)*s+Math.sin(t+p.i*1.7)*A;p.y=s*(rw+.6)+Math.cos(t*1.3+p.i)*A;return}
  const f=Math.sqrt(TK/(p.m==='g'?373:300)),v=Math.hypot(p.vx,p.vy)||1,tv=(p.m==='g'?s*11:s*2.6)*f;p.vx*=tv/v;p.vy*=tv/v;
  if(p.m==='l'){p.vx+=(Math.random()-.5)*s*6*dt;p.vy+=(Math.random()-.5)*s*6*dt}
  p.x+=p.vx*dt;p.y+=p.vy*dt;const r2=s*.32,top=p.m==='g'?bh-r2:hl-r2;
  if(p.x<r2){p.x=r2;p.vx=Math.abs(p.vx)}if(p.x>bw-r2){p.x=bw-r2;p.vx=-Math.abs(p.vx)}if(p.y<r2){p.y=r2;p.vy=Math.abs(p.vy)}if(p.y>top){p.y=top;p.vy=-Math.abs(p.vy)}})}
function drawHC(){const c=$('#hc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const st=stateAt(H.q);
 const bh=h-80,bw=Math.min(w*.55,bh*1.5),bx=Math.max(16,(w-bw-120)/2),by=24,s=Math.min(bw/13,bh/10);HG={bw,bh,s,bx,by};
 X.fillStyle=C.surface;X.fillRect(bx,by,bw,bh);
 const col={s:C.solid,l:C.liq,g:C.gas};
 if(P.some(p=>p.m==='s')){X.strokeStyle=alpha(C.solid,.45);X.lineWidth=1.5;P.forEach(p=>{if(p.m!=='s')return;P.forEach(q=>{if(q.m==='s'&&q.i>p.i&&((q.i===p.i+1&&p.i%8!==7)||q.i===p.i+8)){X.beginPath();X.moveTo(bx+p.x,by+bh-p.y);X.lineTo(bx+q.x,by+bh-q.y);X.stroke()}})})}
 P.forEach(p=>{X.fillStyle=col[p.m];X.beginPath();X.arc(bx+p.x,by+bh-p.y,s*.3,0,7);X.fill()});
 X.strokeStyle=C.ink;X.lineWidth=4;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
 X.fillStyle=H.run?mix(C.hot,C.hot,0):C.line;rrect(X,bx-4,by+bh+8,bw+8,12,5);X.fill();txt(X,H.run?'heater on':'heater off',bx+bw/2,by+bh+36,C.muted,11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 if(H.run){X.strokeStyle=C.hot;X.lineWidth=2;const ph=performance.now()/300;for(let i=0;i<5;i++){const fx_=bx+bw*(i+1)/6;X.beginPath();for(let k=0;k<=5;k++){const yy=by+bh+6-k*0.1,xx=fx_+Math.sin(ph+k+i)*2;k?X.lineTo(xx,by+bh+6-k*1.2):X.moveTo(xx,yy)}X.stroke()}}
 const tx=bx+bw+60,t0=by+6,t1=by+bh-6,fr=T=>t1-(T+40)/180*(t1-t0-14);X.fillStyle=C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;rrect(X,tx-5,t0,10,t1-t0,5);X.fill();X.stroke();
 const tc=mix(C.cold,C.hot,(st.T+20)/150);X.beginPath();X.arc(tx,t1+4,10,0,7);X.fillStyle=tc;X.fill();X.stroke();X.fillRect(tx-3,fr(st.T),6,t1-fr(st.T)+4);
 for(let T=-40;T<=140;T+=20){const y=fr(T);X.strokeStyle=C.muted;X.lineWidth=T===0||T===100?2:1;X.beginPath();X.moveTo(tx-9,y);X.lineTo(tx-5,y);X.stroke();if(T%40===0||T===100)txt(X,mns(T),tx-12,y+4,T===0||T===100?C.ink:C.muted,10,'right')}
 if(tx+92<w){txt(X,'°C',tx,t0-6,C.muted,11,'center','alphabetic',600);txt(X,mns(fx(st.T,1))+' °C',tx+18,fr(st.T)+5,C.ink,14,'left','alphabetic',700)}else txt(X,mns(fx(st.T,1))+' °C',Math.min(tx,w-40),t0-6,C.ink,13,'center','alphabetic',700)}
function drawHG(){const c=$('#hg');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);
 const L=50,R=14,T=16,B=30,pw=w-L-R,ph=h-T-B,Q=qTot()/1000,sx=q=>L+q/Q*pw,sy=t=>T+ph-(t+40)/180*ph;
 X.lineWidth=1;for(let t=-40;t<=140;t+=20){X.strokeStyle=C.grid;X.beginPath();X.moveTo(L,sy(t));X.lineTo(L+pw,sy(t));X.stroke();if(t%40===0||t===100)txt(X,mns(t),L-6,sy(t)+4,C.muted,11,'right')}
 const st=Q>200?50:Q>100?20:Q>40?10:5;for(let q=0;q<=Q;q+=st){txt(X,String(q),sx(q),T+ph+15,C.muted,11,'center')}
 X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,T);X.lineTo(L,T+ph);X.lineTo(L+pw,T+ph);X.stroke();txt(X,'T (°C)',4,T-4,C.ink,11.5,'left','alphabetic',600);txt(X,'energy added (kJ)',L+pw,T+ph+28,C.ink,11.5,'right','alphabetic',600);
 const pts=[];let c0=0;segs(H.m).forEach(s=>{pts.push([c0,s.T[0]]);c0+=s.q;pts.push([c0,s.T[1]])});
 X.setLineDash([5,5]);X.strokeStyle=C.muted;X.lineWidth=1.5;X.beginPath();pts.forEach(([q,t],i)=>i?X.lineTo(sx(q/1000),sy(t)):X.moveTo(sx(q/1000),sy(t)));X.stroke();X.setLineDash([]);
 X.strokeStyle=C.accent;X.lineWidth=3;X.beginPath();let first=true;for(const [q,t] of pts){if(q>H.q){const s2=stateAt(H.q);X.lineTo(sx(H.q/1000),sy(s2.T));break}first?X.moveTo(sx(q/1000),sy(t)):X.lineTo(sx(q/1000),sy(t));first=false}if(H.q>=pts[pts.length-1][0])X.lineTo(sx(Q),sy(WD.T1));X.stroke();
 const s3=stateAt(H.q);X.fillStyle=C.accent;X.beginPath();X.arc(sx(H.q/1000),sy(s3.T),5,0,7);X.fill();
 let cc=0;segs(H.m).forEach(s=>{if(s.k==='melt'||s.k==='boil'){const xm=sx((cc+s.q/2)/1000);txt(X,s.k==='melt'?'melting':'boiling',Math.max(L+30,xm),sy(s.T[0])-8,C.ink,11.5,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}cc+=s.q})}

/* =========================================================
   INTERMOLECULAR FORCES
   ========================================================= */
const SETS=[[['CH₄','methane',16.04,-161.5,'d'],['NH₃','ammonia',17.03,-33.3,'h'],['H₂O','water',18.02,100,'h'],['HF','hydrogen fluoride',20.01,19.5,'h']],
 [['F₂','fluorine',38.00,-188.1,'d'],['Cl₂','chlorine',70.90,-34.0,'d'],['Br₂','bromine',159.8,58.8,'d'],['I₂','iodine',253.8,184.3,'d',113.7]],
 [['N₂','nitrogen',28.02,-195.8,'d'],['O₂','oxygen',32.00,-183.0,'d'],['H₂S','hydrogen sulfide',34.08,-60.3,'p'],['HCl','hydrogen chloride',36.46,-85.1,'p']]];
const FN={d:'Dispersion',p:'Dipole–dipole',h:'Hydrogen bond'};
const I={set:0,sel:2,bars:[]};
const iCol=k=>k==='d'?C.solid:k==='p'?C.brass:C.rose;
const stAt25=s=>s[3]<25?'gas':(s[5]&&s[5]>25?'solid':'liquid');
function iWhy(s){const W={'CH₄':'Methane is non-polar: only weak dispersion forces, so it boils at −161.5 °C although its mass is almost the same as water’s.','NH₃':'N–H bonds make hydrogen bonds, but nitrogen is less electronegative than oxygen and NH₃ has one lone pair, so they are weaker than in water.','H₂O':'Each water molecule can make up to four hydrogen bonds (two H atoms and two lone pairs on O). That is why water boils at 100 °C.','HF':'F is the most electronegative element, so H–F hydrogen bonds are strong, but each HF molecule makes fewer of them than H₂O.',
 'F₂':'Only dispersion forces. F₂ has the fewest electrons (18), so its dispersion forces are the weakest.','Cl₂':'More electrons (34) than F₂: the electron cloud is easier to distort, so dispersion forces are stronger.','Br₂':'70 electrons: dispersion forces are strong enough to make bromine a liquid at room temperature.','I₂':'106 electrons: the strongest dispersion forces in the group. Iodine is a solid at room temperature.',
 'N₂':'Non-polar: only dispersion forces, so it boils very low.','O₂':'Non-polar: only dispersion forces. A little heavier than N₂, so it boils a little higher.','H₂S':'Polar: the δ− S end attracts the δ+ H end of the next molecule (dipole–dipole). S is not electronegative enough for hydrogen bonds.','HCl':'Polar: dipole–dipole forces between the δ+ H and the δ− Cl of the next molecule, so it boils much higher than N₂ or O₂.'};return W[s[0]]}
function iUI(){const s=SETS[I.set][I.sel];$('#iName').textContent=`${s[0]}, ${s[1]}`;$('#iM').textContent=fx(s[2],2)+' g/mol';$('#iB').textContent=mns(s[3])+' °C';$('#iF').textContent=FN[s[4]];$('#iS').textContent=stAt25(s);$('#iWhy').innerHTML=iWhy(s);drawIC()}
$$('[data-set]').forEach(b=>b.onclick=()=>{I.set=+b.dataset.set;I.sel=I.set===0?2:I.set===1?3:3;segPick(b);iUI()});
function drawIC(){const c=$('#ic');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const S=SETS[I.set],wide=w>720;
 const cw=wide?w*.6:w,L=56,R=16,T=30,B=46,pw=cw-L-R,ph=h-T-B,y0=-220,y1=220,sy=t=>T+ph-(t-y0)/(y1-y0)*ph;
 for(let t=-200;t<=200;t+=100){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(t));X.lineTo(L+pw,sy(t));X.stroke();txt(X,mns(t),L-6,sy(t)+4,C.muted,11,'right')}
 txt(X,'boiling point (°C)',6,T-12,C.ink,11.5,'left','alphabetic',600);
 X.setLineDash([6,4]);X.strokeStyle=C.bad;X.lineWidth=1.5;X.beginPath();X.moveTo(L,sy(25));X.lineTo(L+pw,sy(25));X.stroke();X.setLineDash([]);txt(X,pw/S.length<78?'room 25 °C':'room temperature 25 °C',L+4,sy(25)-6,C.bad,11,'left','alphabetic',600);
 const bw=pw/S.length;I.bars=[];if(bw<78)txt(X,'g/mol',L-6,T+ph+34,C.muted,11,'right');S.forEach((s,i)=>{const x=L+bw*i+bw*.2,ww=bw*.6,yt=sy(s[3]),yb=sy(y0);X.fillStyle=iCol(s[4]);X.globalAlpha=i===I.sel?1:.75;rrect(X,x,yt,ww,yb-yt,5);X.fill();X.globalAlpha=1;
  if(i===I.sel){X.strokeStyle=C.ink;X.lineWidth=2.5;rrect(X,x-3,yt-3,ww+6,yb-yt+3,6);X.stroke()}
  txt(X,mns(s[3])+' °C',x+ww/2,yt-7,C.ink,12,'center','alphabetic',700);txt(X,s[0],x+ww/2,T+ph+18,C.ink,15,'center','alphabetic',700);txt(X,fx(s[2],1)+(bw<78?'':' g/mol'),x+ww/2,T+ph+34,C.muted,11,'center');I.bars.push([x-bw*.2,T,x+ww+bw*.2,T+ph+40])});
 if(wide)drawPair(X,cw+10,T,w-cw-24,h-T-20,S[I.sel])}
function drawPair(X,x0,y0,w,h,s){const cx=x0+w/2,cy=y0+h/2,k=s[4],r=Math.min(w*.17,h*.16,46),dx=r*1.55;
 txt(X,'Between two '+s[0]+' molecules',cx,y0+8,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 [[cx-dx,cy],[cx+dx,cy]].forEach(([x,y],j)=>{X.fillStyle=alpha(iCol(k),.18);X.strokeStyle=iCol(k);X.lineWidth=2;X.beginPath();X.ellipse(x,y,r,r*.78,0,0,7);X.fill();X.stroke();txt(X,s[0],x,y+6,C.ink,17,'center','alphabetic',700);
  if(k!=='d'||true){const L=k==='d'?['δ−','δ+']:['δ+','δ−'],c=k==='d'?C.muted:C.ink;txt(X,j===0?(k==='d'?'δ−':'δ−'):(k==='d'?'δ+':'δ+'),x+(j===0?r*.6:-r*.6),y-r*.5,c,13,'center','alphabetic',700);txt(X,j===0?'δ+':'δ−',x+(j===0?-r*.6:r*.6),y-r*.5,c,13,'center','alphabetic',700)}});
 X.setLineDash(k==='h'?[4,3]:[2,4]);X.strokeStyle=iCol(k);X.lineWidth=k==='h'?3.5:k==='p'?2.5:1.6;X.beginPath();X.moveTo(cx-dx+r,cy);X.lineTo(cx+dx-r,cy);X.stroke();X.setLineDash([]);
 txt(X,FN[k]+(k==='d'?' (temporary dipoles)':''),cx,cy+r+28,iCol(k),13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 txt(X,k==='h'?'strongest':k==='p'?'medium':'weakest for small molecules',cx,cy+r+46,C.muted,11.5,'center','alphabetic',500,'"IBM Plex Sans",sans-serif')}
$('#ic').addEventListener('click',e=>{const r=$('#ic').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;I.bars.forEach((b,i)=>{if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]){I.sel=i;iUI()}})});

/* =========================================================
   PHASE DIAGRAMS
   ========================================================= */
const SUB={w:{n:'Water',Tt:273.16,Pt:0.611,Tb:373.15,Tc:647.1,Pc:22064,Bs:6141,mslope:-3.65e-4,Tr:[173,723],real:'The melting line of water leans to the left: ice melts under pressure. It is drawn steeper than real so you can see it.'},
 c:{n:'Carbon dioxide',Tt:216.55,Pt:517,Ts:194.65,Tc:304.13,Pc:7377,mslope:2.5e-4,Tr:[133,343],real:'At 1 atm carbon dioxide never melts: solid dry ice turns straight into gas at −78.5 °C.'}};
SUB.c.Bs=Math.log(SUB.c.Pt/101.325)/(1/SUB.c.Ts-1/SUB.c.Tt);
const PR=[-2,5];const PH={sub:'w',T:373,P:101.325,anim:null};
const Psub=(d,T)=>d.Pt*Math.exp(-d.Bs*(1/T-1/d.Tt));
function Pvap(d,T){if(d.Tb){const a=Math.log(101.325/d.Pt)/(1/d.Tt-1/d.Tb),b=Math.log(d.Pc/101.325)/(1/d.Tb-1/d.Tc);return T<=d.Tb?d.Pt*Math.exp(a*(1/d.Tt-1/T)):101.325*Math.exp(b*(1/d.Tb-1/T))}const a=Math.log(d.Pc/d.Pt)/(1/d.Tt-1/d.Tc);return d.Pt*Math.exp(a*(1/d.Tt-1/T))}
const Tm=(d,P)=>d.Tt+d.mslope*(P-d.Pt);
function phaseOf(d,T,P){if(T>=d.Tc&&P>=d.Pc)return 'sc';if(P<d.Pt)return T<d.Tt&&P>Psub(d,T)?'s':'g';if(T<Tm(d,P))return 's';if(T>=d.Tc)return 'g';if(T<d.Tt)return 'l';return P>Pvap(d,T)?'l':'g'}
const PNAME={s:'solid',l:'liquid',g:'gas',sc:'supercritical fluid'};
const fmtP=P=>P>=1000?sf(P/1000,3)+' MPa':P>=1?sf(P,3)+' kPa':sf(P*1000,3)+' Pa';
const atm=P=>P/101.325;
function setPT(T,P){const d=SUB[PH.sub];PH.T=clamp(T,d.Tr[0],d.Tr[1]);PH.P=clamp(P,Math.pow(10,PR[0]),Math.pow(10,PR[1]));pUI()}
function pUI(){const d=SUB[PH.sub],ph=phaseOf(d,PH.T,PH.P);$('#pT').value=Math.round((PH.T-d.Tr[0])/(d.Tr[1]-d.Tr[0])*1000);$('#pP').value=Math.round((Math.log10(PH.P)-PR[0])/(PR[1]-PR[0])*1000);
 $('#pTo').textContent=`${mns(Math.round(PH.T-273.15))} °C`;$('#pPo').textContent=`${fmtP(PH.P)} = ${sf(atm(PH.P),3)} atm`;$('#pPh').textContent=PNAME[ph];
 $('#pTr').textContent=`${mns(fx(d.Tt-273.15,d.Tt>270?2:1))} °C, ${PH.sub==='w'?'0.611 kPa':'5.11 atm'}`;$('#pCr').textContent=`${fx(d.Tc-273.15,1)} °C, ${sf(atm(d.Pc),3)} atm`;
 const M={s:'The particles are held in fixed places in a crystal.',l:'The particles are close together but can slide past each other.',g:'The particles are far apart and move freely.',sc:'Above the critical point: it is neither a normal liquid nor a normal gas, and no pressure can turn it into a liquid.'};
 $('#pMsg').innerHTML=`<b>${PNAME[ph][0].toUpperCase()+PNAME[ph].slice(1)}.</b> ${M[ph]} `+(PH.anim?'':`<span style="color:var(--muted)">${d.real}</span>`);drawPC()}
$('#pT').addEventListener('input',e=>{const d=SUB[PH.sub];PH.anim=null;setPT(d.Tr[0]+(+e.target.value)/1000*(d.Tr[1]-d.Tr[0]),PH.P)});
$('#pP').addEventListener('input',e=>{PH.anim=null;setPT(PH.T,Math.pow(10,PR[0]+(+e.target.value)/1000*(PR[1]-PR[0])))});
$$('[data-sub]').forEach(b=>b.onclick=()=>{PH.sub=b.dataset.sub;segPick(b);PH.anim=null;setPT(PH.sub==='w'?298:298,101.325)});
$('#pPath').onclick=()=>{const d=SUB[PH.sub];PH.anim={t:0,seen:[]};setPT(d.Tr[0]+5,101.325)};
let PG=null;
function drawPC(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const d=SUB[PH.sub],wide=w>760;
 const L=70,R=wide?210:16,T=18,B=40,pw=w-L-R,ph=h-T-B,sx=t=>L+(t-d.Tr[0])/(d.Tr[1]-d.Tr[0])*pw,sy=P=>T+ph-(Math.log10(P)-PR[0])/(PR[1]-PR[0])*ph,Pmin=Math.pow(10,PR[0]),Pmax=Math.pow(10,PR[1]);PG={sx,sy,L,T,pw,ph,d};
 X.save();X.beginPath();X.rect(L,T,pw,ph);X.clip();
 X.fillStyle=alpha(C.gas,.13);X.fillRect(L,T,pw,ph);
 const N=80,vap=[];for(let i=0;i<=N;i++){const t=d.Tt+(d.Tc-d.Tt)*i/N;vap.push([t,Pvap(d,t)])}
 X.fillStyle=alpha(C.liq,.18);X.beginPath();X.moveTo(sx(d.Tt),sy(d.Pt));vap.forEach(([t,p])=>X.lineTo(sx(t),sy(p)));X.lineTo(sx(d.Tc),sy(Pmax));X.lineTo(sx(Tm(d,Pmax)),sy(Pmax));for(let i=N;i>=0;i--){const p=Math.pow(10,Math.log10(d.Pt)+(PR[1]-Math.log10(d.Pt))*i/N);X.lineTo(sx(Tm(d,p)),sy(p))}X.closePath();X.fill();
 X.fillStyle=alpha(C.solid,.2);X.beginPath();X.moveTo(sx(d.Tr[0]),sy(Pmax));X.lineTo(sx(Tm(d,Pmax)),sy(Pmax));for(let i=N;i>=0;i--){const p=Math.pow(10,Math.log10(d.Pt)+(PR[1]-Math.log10(d.Pt))*i/N);X.lineTo(sx(Tm(d,p)),sy(p))}for(let i=0;i<=N;i++){const t=d.Tt-(d.Tt-d.Tr[0])*i/N;X.lineTo(sx(t),sy(Math.max(Psub(d,t),Pmin/10)))}X.closePath();X.fill();
 X.fillStyle=alpha(C.accent,.12);X.fillRect(sx(d.Tc),T,L+pw-sx(d.Tc),sy(d.Pc)-T);
 X.restore();
 for(let e=PR[0];e<=PR[1];e++){const y=sy(Math.pow(10,e));X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,y);X.lineTo(L+pw,y);X.stroke();txt(X,e<0?`${Math.pow(10,e+3)} Pa`:e<3?`${Math.pow(10,e)} kPa`:`${Math.pow(10,e-3)} MPa`,L-6,y+4,C.muted,11,'right')}
 const st=PH.sub==='w'?100:50;for(let t=Math.ceil((d.Tr[0]-273.15)/st)*st;t<=d.Tr[1]-273.15;t+=st){const x=sx(t+273.15);X.strokeStyle=C.grid;X.beginPath();X.moveTo(x,T);X.lineTo(x,T+ph);X.stroke();txt(X,mns(t),x,T+ph+15,C.muted,11,'center')}
 txt(X,'temperature (°C)',L+pw,T+ph+32,C.ink,11.5,'right','alphabetic',600);
 X.save();X.beginPath();X.rect(L,T,pw,ph);X.clip();X.strokeStyle=C.ink;X.lineWidth=2.2;
 X.beginPath();vap.forEach(([t,p],i)=>i?X.lineTo(sx(t),sy(p)):X.moveTo(sx(t),sy(p)));X.stroke();
 X.beginPath();for(let i=0;i<=N;i++){const t=d.Tt-(d.Tt-d.Tr[0])*i/N;i?X.lineTo(sx(t),sy(Psub(d,t))):X.moveTo(sx(t),sy(Psub(d,t)))}X.stroke();
 X.beginPath();for(let i=0;i<=N;i++){const p=Math.pow(10,Math.log10(d.Pt)+(PR[1]-Math.log10(d.Pt))*i/N);i?X.lineTo(sx(Tm(d,p)),sy(p)):X.moveTo(sx(Tm(d,p)),sy(p))}X.stroke();
 X.setLineDash([6,4]);X.strokeStyle=C.bad;X.lineWidth=1.4;X.beginPath();X.moveTo(L,sy(101.325));X.lineTo(L+pw,sy(101.325));X.stroke();X.setLineDash([]);X.restore();
 txt(X,'1 atm',L+pw-4,sy(101.325)-5,C.bad,11,'right','alphabetic',600);
 const lab=(t,P,s,col,al='center')=>txt(X,s,sx(t),sy(P),col,15,al,'alphabetic',800,'"IBM Plex Sans",sans-serif');
 if(PH.sub==='w'){lab(213,3e3,'SOLID',C.solid);lab(330,3e3,'LIQUID',C.liq);lab(520,0.4,'GAS',C.gas)}else{lab(170,3e3,'SOLID',C.solid);lab(262,3e3,'LIQUID',C.liq);lab(285,8,'GAS',C.gas)}
 if((wide||w>600)&&h>300)txt(X,'supercritical',Math.min(sx(d.Tc)+8,L+pw-6),T+16,C.accent,12,Math.min(sx(d.Tc)+8,L+pw-6)>L+pw-90?'right':'left','alphabetic',700,'"IBM Plex Sans",sans-serif');
 const dotp=(t,P,s,dir)=>{const x=sx(t),y=sy(P);X.fillStyle=C.ink;X.beginPath();X.arc(x,y,4.5,0,7);X.fill();txt(X,s,x+(dir||8),y+(dir&&dir<0?-8:14),C.ink,11.5,dir&&dir<0?'right':'left','alphabetic',600,'"IBM Plex Sans",sans-serif')};
 dotp(d.Tt,d.Pt,'triple point');dotp(d.Tc,d.Pc,'critical point',-8);
 if(PH.sub==='w'){dotp(373.15,101.325,'boils 100 °C',w<480?8:-8)}else{dotp(194.65,101.325,'sublimes −78.5 °C',-8)}
 const x=sx(PH.T),y=sy(PH.P);X.strokeStyle=C.accent;X.lineWidth=3;X.fillStyle=C.stage;X.beginPath();X.arc(x,y,9,0,7);X.fill();X.stroke();X.fillStyle=C.accent;X.beginPath();X.arc(x,y,4,0,7);X.fill();
 if(wide)drawInset(X,L+pw+24,T+10,R-40,Math.min(ph-20,200),phaseOf(d,PH.T,PH.P))}
function drawInset(X,x0,y0,w,h,ph){X.fillStyle=C.surface;rrect(X,x0,y0,w,h,10);X.fill();X.strokeStyle=C.line;X.lineWidth=1.5;X.stroke();txt(X,'Particles: '+PNAME[ph],x0+w/2,y0+h+18,C.ink,12,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');
 const t=performance.now()/400,col=ph==='s'?C.solid:ph==='l'?C.liq:ph==='g'?C.gas:C.accent,r=6;X.fillStyle=col;
 for(let i=0;i<30;i++){let px,py;if(ph==='s'){px=x0+18+(i%6)*((w-36)/5);py=y0+h-16-Math.floor(i/6)*15+Math.sin(t*3+i)*1.2}else if(ph==='l'){px=x0+14+((i*37+Math.sin(t+i)*20)%(w-28)+(w-28))%(w-28);py=y0+h-14-((i*13+Math.cos(t*.8+i)*6)%62+62)%62}else{const n=ph==='g'?10:30;if(i>=n)break;px=x0+12+(((i*53+t*(ph==='g'?60:25)*(1+i%3))%(w-24))+(w-24))%(w-24);py=y0+12+(((i*31+t*(ph==='g'?45:20)*(1+i%2))%(h-24))+(h-24))%(h-24)}X.beginPath();X.arc(px,py,r,0,7);X.fill()}}
let pdrag=false;const pc=$('#pc');
const pPick=e=>{const r=pc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,G=PG;if(!G)return;const d=G.d;setPT(d.Tr[0]+(x-G.L)/G.pw*(d.Tr[1]-d.Tr[0]),Math.pow(10,PR[0]+(G.T+G.ph-y)/G.ph*(PR[1]-PR[0])))};
pc.addEventListener('pointerdown',e=>{if(!PG)return;const r=pc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x>PG.L&&x<PG.L+PG.pw&&y>PG.T&&y<PG.T+PG.ph){pdrag=true;PH.anim=null;pc.setPointerCapture(e.pointerId);pPick(e)}});
pc.addEventListener('pointermove',e=>{if(pdrag)pPick(e)});['pointerup','pointercancel'].forEach(v=>pc.addEventListener(v,()=>pdrag=false));

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'heat',v:{m:'18.0',T1:'-10',T2:'25'},s:'How much energy is needed to turn 18.0 g of ice at −10 °C into liquid water at 25 °C?'},
 {k:'dalton',v:{n:'2',find:'A',Pt:'600',PB:'439',PC:''},u:'mmHg',s:'A mixture of hydrogen and helium has a total pressure of 600 mmHg. The partial pressure of helium is 439 mmHg. What is the partial pressure of hydrogen?'},
 {k:'phase',v:{sub:'c',T:'-60',P:'10'},u:'atm',s:'Carbon dioxide is kept at −60 °C and 10 atm. Is it a solid, a liquid or a gas? Use the phase diagram.'},
 {k:'heat',v:{m:'50.0',T1:'80',T2:'120'},s:'How much energy is needed to heat 50.0 g of water at 80 °C to steam at 120 °C?'},
 {k:'phase',v:{sub:'w',T:'50',P:'5'},u:'kPa',s:'Water is at 50 °C but the pressure is only 5 kPa. Which phase is it?'},
 {k:'dalton',v:{n:'3',find:'T',PA:'78.0',PB:'21.0',PC:'0.9'},u:'kPa',s:'Air contains nitrogen at 78.0 kPa, oxygen at 21.0 kPa and argon at 0.9 kPa. What is the total pressure?'}];
let exk='heat';const ex={v:{},u:'kPa',story:null};
const PU={kPa:1,atm:101.325,mmHg:101.325/760};
function exBuild(){let h='';const v=ex.v;
 if(exk==='heat')h=`<label>Mass of water (g)<input data-v="m" inputmode="decimal" value="${v.m??''}"></label><label>Start temperature (°C)<input data-v="T1" inputmode="decimal" value="${v.T1??''}"></label><label>End temperature (°C)<input data-v="T2" inputmode="decimal" value="${v.T2??''}"></label>`;
 if(exk==='dalton')h=`<label>Number of gases<select data-v="n"><option${v.n==='2'?' selected':''}>2</option><option${v.n==='3'?' selected':''}>3</option></select></label><label>Find<select data-v="find"><option value="T"${v.find==='T'?' selected':''}>total pressure</option><option value="A"${v.find==='A'?' selected':''}>gas A</option></select></label><label>Unit<select data-u>${Object.keys(PU).map(u=>`<option${u===ex.u?' selected':''}>${u}</option>`).join('')}</select></label>`+
  (v.find==='T'?`<label>Gas A (${ex.u})<input data-v="PA" inputmode="decimal" value="${v.PA??''}"></label>`:`<label>Total (${ex.u})<input data-v="Pt" inputmode="decimal" value="${v.Pt??''}"></label>`)+`<label>Gas B (${ex.u})<input data-v="PB" inputmode="decimal" value="${v.PB??''}"></label>`+(v.n==='3'?`<label>Gas C (${ex.u})<input data-v="PC" inputmode="decimal" value="${v.PC??''}"></label>`:'');
 if(exk==='phase')h=`<label>Substance<select data-v="sub"><option value="w"${v.sub==='w'?' selected':''}>water</option><option value="c"${v.sub==='c'?' selected':''}>carbon dioxide</option></select></label><label>Temperature (°C)<input data-v="T" inputmode="decimal" value="${v.T??''}"></label><label>Unit<select data-u>${Object.keys(PU).map(u=>`<option${u===ex.u?' selected':''}>${u}</option>`).join('')}</select></label><label>Pressure (${ex.u})<input data-v="P" inputmode="decimal" value="${v.P??''}"></label>`;
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));
 const us=$('#exF [data-u]');if(us)us.onchange=()=>{ex.u=us.value;ex.story=null;exBuild()};exUpdate()}
function exSolve(){const v=ex.v,bad=[],N=k=>{const x=num(v[k]);return x};const mark=()=>{$$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)))};
 if(exk==='heat'){const m=N('m'),a=N('T1'),b=N('T2');if(!(m>0))bad.push('m');if(!(a>=-100&&a<=300))bad.push('T1');if(!(b>=-100&&b<=300))bad.push('T2');if(!bad.length&&a===b)bad.push('T2');mark();if(bad.length)return null;
  const lo=Math.min(a,b),hi=Math.max(a,b),S=segs(m,lo,hi);return {m,a,b,S,q:S.reduce((s,x)=>s+x.q,0),cool:b<a}}
 if(exk==='dalton'){const ks=v.find==='T'?['PA','PB']:['Pt','PB'];if(v.n==='3')ks.push('PC');const x={};ks.forEach(k=>{x[k]=N(k);if(!(x[k]>=0))bad.push(k)});mark();if(bad.length)return null;
  if(v.find==='T')return {X:ks.reduce((s,k)=>s+x[k],0),x,ks};const X=x.Pt-x.PB-(x.PC||0);if(X<=0){bad.push('Pt');mark();return null}return {X,x,ks}}
 const T=N('T'),Pp=N('P');if(!(T>-273))bad.push('T');if(!(Pp>0))bad.push('P');mark();if(bad.length)return null;const d=SUB[v.sub],TK=T+273.15,PK=Pp*PU[ex.u];return {d,TK,PK,ph:phaseOf(d,TK,PK)}}
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type a number in each red box.';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='heat'?`How much energy is ${r.cool?'released when':'needed to'} ${r.cool?'':'take '}${v.m} g of water ${r.cool?'cools ':''}from ${mns(v.T1)} °C to ${mns(v.T2)} °C?`:exk==='dalton'?(v.find==='T'?`A mixture of ${v.n} gases has partial pressures ${r.ks.map(k=>v[k]+' '+ex.u).join(', ')}. What is the total pressure?`:`The total pressure is ${v.Pt} ${ex.u}. The other partial pressures are ${r.ks.filter(k=>k!=='Pt').map(k=>v[k]+' '+ex.u).join(' and ')}. What is the partial pressure of gas A?`):`${r.d.n} is at ${mns(v.T)} °C and ${v.P} ${ex.u}. Which phase is it in?`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.u=d.u||'kPa';ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exk==='heat'?heatSteps(r):exk==='dalton'?dalSteps(r):phSteps(r))};
function heatSteps(r){const n=r.m/WD.M,S=[],ms=ex.v.m,F={ice:s=>`q = m·c·ΔT = ${ms} g × 2.03 J/(g·°C) × ${fx(s.T[1]-s.T[0],1)} °C`,water:s=>`q = m·c·ΔT = ${ms} g × 4.184 J/(g·°C) × ${fx(s.T[1]-s.T[0],1)} °C`,steam:s=>`q = m·c·ΔT = ${ms} g × 2.01 J/(g·°C) × ${fx(s.T[1]-s.T[0],1)} °C`,melt:()=>`q = n·ΔH(fus) = ${fx(n,3)} mol × 6.01 kJ/mol`,boil:()=>`q = n·ΔH(vap) = ${fx(n,3)} mol × 40.7 kJ/mol`};
 const NM={ice:'Warm the ice',melt:'Melt the ice at 0 °C',water:'Warm the liquid water',boil:'Boil the water at 100 °C',steam:'Warm the steam'};
 S.push({title:'Solve it in the lab',html:`<p>Split the change into parts: temperature changes (q = m·c·ΔT) and phase changes (q = n·ΔH).</p>`+calc(`n = m ÷ M = ${ms} g ÷ 18.02 g/mol = ${fx(n,3)} mol`)});
 const lo=Math.min(r.a,r.b),hi=Math.max(r.a,r.b),fits=lo>=WD.T0&&hi<=WD.T1&&r.m>=10&&r.m<=100;
 if(fits){S.push({el:'#hGo',title:'Heat it in the lab',html:`<p>The lab holds ${ms} g of water at ${mns(lo)} °C. Start the heater: it stops at ${mns(hi)} °C.</p>`,onShow:()=>{go('heat');H.m=Math.round(r.m);$('#hM').value=H.m;H.q=qAt(lo,H.m,lo===100);H.stop=qAt(hi,H.m,true);H.run=false;hUI()},wait:()=>H.stop!=null&&H.q>=H.stop-1,doIt:()=>{H.pow=4;H.run=true;hUI()},doLabel:'Start the heater',done:()=>`Reached ${mns(hi)} °C.`})}
 r.S.forEach((s,i)=>S.push({el:fits?'#hParts':null,title:`${i+1} · ${NM[s.k]}`,html:calc(`${F[s.k](s)}\nq = ${fx(s.q/1000,2)} kJ`)}));
 S.push({title:'Your answer',html:calc(`q = ${r.S.map(s=>fx(s.q/1000,2)).join(' + ')}\nq = ${fx(r.q/1000,1)} kJ`)+(r.cool?'<p>The water cools, so this energy is <b>released</b>: q = −'+fx(r.q/1000,1)+' kJ.</p>':'')+'<p>The phase changes need the most energy.</p>'});return S}
function dalSteps(r){const v=ex.v,u=ex.u;return [{title:'Dalton’s law of partial pressures',html:'<p>In a mixture of gases, each gas pushes on the walls as if it were alone. The total pressure is the sum of the partial pressures:</p>'+calc('P(total) = P(A) + P(B) + P(C) + …')},
 v.find==='T'?{title:'Add them',html:calc(`P(total) = ${r.ks.map(k=>v[k]).join(' + ')}\nP(total) = ${sf(r.X,3)} ${u}`)}:{title:'Rearrange and subtract',html:calc(`P(A) = P(total) − ${r.ks.filter(k=>k!=='Pt').map(k=>'P('+k[1]+')').join(' − ')}\nP(A) = ${v.Pt} − ${r.ks.filter(k=>k!=='Pt').map(k=>v[k]).join(' − ')}\nP(A) = ${sf(r.X,3)} ${u}`)},
 {title:'Your answer',html:calc(`${v.find==='T'?'P(total)':'P(A)'} = ${sf(r.X,3)} ${u}`)+(u!=='kPa'?`<p>= ${sf(r.X*PU[u],3)} kPa</p>`:'')}]}
function phSteps(r){const d=r.d,S=[{title:'Solve it in the lab',html:`<p>A phase diagram shows which phase is stable at each temperature and pressure. Find the point (${mns(Math.round(r.TK-273.15))} °C, ${ex.v.P} ${ex.u}).</p>`+(ex.u!=='kPa'?calc(`P = ${ex.v.P} ${ex.u} × ${ex.u==='atm'?'101.3':'(101.3 ÷ 760)'} = ${fmtP(r.PK)}`):'')}];
 const inR=r.TK>=d.Tr[0]&&r.TK<=d.Tr[1]&&r.PK>=0.01&&r.PK<=1e5;
 S.push({el:'#pc',title:'Put the point there',html:inR?`<p>The lab moves the point to your temperature and pressure.</p>`:'<p>This point is off the lab’s diagram, so we decide from the lines.</p>',onShow:()=>{go('phase');PH.sub=d===SUB.w?'w':'c';segPick($(`[data-sub="${PH.sub}"]`));PH.anim=null;setPT(r.TK,r.PK)}});
 const why={s:r.PK<d.Pt?`The pressure is below the triple point (${PH.sub==='w'?'0.611 kPa':'5.11 atm'}) and the point is above the sublimation line.`:'The point is to the left of the melting line.',l:'The point is between the melting line and the boiling (vapor pressure) line.',g:r.PK<d.Pt?'The pressure is below the triple point and below the sublimation line.':'The point is below the boiling (vapor pressure) line: the pressure is too low to keep it liquid.',sc:'The point is above both the critical temperature and the critical pressure.'}[r.ph];
 S.push({title:'Read the region',html:`<p>${why}</p>`});S.push({title:'Your answer',html:calc(`${d.n} at ${mns(Math.round(r.TK-273.15))} °C and ${ex.v.P} ${ex.u}: ${PNAME[r.ph]}`)});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const m=pick([9,18,27,36,45]),q=m/18.02*6.01;return [`How much energy is needed to melt ${m}.0 g of ice at 0 °C? (ΔH(fus) = 6.01 kJ/mol)`,uniq(q,[m*6.01,6.01/m*18.02,m/18.02*40.7],' kJ'),0,`n = ${m}.0 ÷ 18.02 = ${fx(m/18.02,3)} mol; q = n·ΔH(fus) = ${sf(q)} kJ.`]},
 ()=>{const m=pick([10,20,25,50]),dT=pick([10,20,30,40]),q=m*4.184*dT;return [`How much energy warms ${m}.0 g of liquid water by ${dT} °C? (c = 4.184 J/(g·°C))`,uniq(q,[m*4.184,4.184*dT,m*dT/4.184],' J'),0,`q = m·c·ΔT = ${m} × 4.184 × ${dT} = ${sf(q)} J.`]},
 ()=>{const s=pick(SETS.flat()),o=pick(SETS.flat().filter(x=>x[0]!==s[0]&&x[4]!==s[4]));const hi=s[3]>o[3]?s:o,lo=hi===s?o:s;return [`Which has the higher boiling point: ${s[0]} or ${o[0]}?`,[hi[0],lo[0],'They are the same','It cannot be predicted'],0,`${hi[0]} boils at ${mns(hi[3])} °C (${FN[hi[4]].toLowerCase()}), ${lo[0]} at ${mns(lo[3])} °C (${FN[lo[4]].toLowerCase()}).`]},
 ()=>{const s=pick(SETS.flat());return [`What is the strongest intermolecular force between ${s[0]} molecules?`,[FN[s[4]],...Object.values(FN).filter(x=>x!==FN[s[4]]),'Ionic bond'].slice(0,4),0,iWhy(s)]},
 ()=>{const a=rint(20,60),b=rint(10,40),c=rint(5,30);return [`A mixture has partial pressures of ${a}, ${b} and ${c} kPa. What is the total pressure?`,uniq(a+b+c,[(a+b+c)/3,a*b*c/100,Math.max(a,b,c)],' kPa'),0,`Dalton’s law: ${a} + ${b} + ${c} = ${a+b+c} kPa.`]},
 ()=>{const q=pick([[SUB.w,298,101.325,'water at 25 °C and 1 atm'],[SUB.w,263,101.325,'water at −10 °C and 1 atm'],[SUB.w,393,101.325,'water at 120 °C and 1 atm'],[SUB.w,323,5,'water at 50 °C and 5 kPa'],[SUB.c,298,101.325,'CO₂ at 25 °C and 1 atm'],[SUB.c,213,1013,'CO₂ at −60 °C and 10 atm'],[SUB.c,253,3000,'CO₂ at −20 °C and 30 atm'],[SUB.c,320,1e4,'CO₂ at 47 °C and 99 atm']]),p=phaseOf(q[0],q[1],q[2]);
  return [`Use the phase diagram: what is ${q[3]}?`,[PNAME[p],...['solid','liquid','gas','supercritical fluid'].filter(x=>x!==PNAME[p])].slice(0,4),0,`The point (${q[3].split(' at ')[1]}) is in the ${PNAME[p]} region.`]},
 ()=>pick([
  ['Why does the temperature stay constant while ice melts?',['The energy breaks the forces between molecules','The heater stops','The molecules move faster','Ice does not absorb energy'],0,'During a phase change the energy goes into separating the particles, not into speeding them up.'],
  ['A liquid boils when…',['its vapor pressure equals the outside pressure','it reaches 100 °C','all molecules have the same energy','bubbles of air form'],0,'At high altitude the outside pressure is lower, so water boils below 100 °C.'],
  ['Which change is sublimation?',['Dry ice turning into CO₂ gas','Ice melting','Water vapor turning into frost','Steam condensing'],0,'Sublimation: solid → gas without becoming a liquid. Frost forming is deposition.'],
  ['What is the triple point?',['The temperature and pressure where solid, liquid and gas exist together','The boiling point at 3 atm','The point where a gas becomes supercritical','The melting point of three substances'],0,'For water: 0.01 °C and 0.611 kPa.'],
  ['According to the kinetic-molecular theory, temperature measures…',['the average kinetic energy of the particles','the size of the particles','the number of particles','the forces between particles'],0,'Hotter means the particles move faster on average.'],
  ['Why does a water strider stand on water?',['Surface tension from hydrogen bonds','Water is denser than the insect','Dispersion forces in its legs','Water has low viscosity'],0,'Molecules at the surface are pulled inward, making a “skin”.'],
  ['Why does ice float on water?',['Hydrogen bonds hold ice in an open structure, so it is less dense','Ice contains air','Ice is lighter because it is cold','Water molecules in ice are smaller'],0,'The hexagonal crystal of ice has more space between molecules than liquid water.'],
  ['Which needs more energy for the same mass of water?',['Boiling','Melting','Warming the liquid by 1 °C','They are the same'],0,'ΔH(vap) = 40.7 kJ/mol is much bigger than ΔH(fus) = 6.01 kJ/mol: boiling separates the molecules completely.'],
  ['Diamond is a…',['covalent network solid','molecular solid','metallic solid','ionic solid'],0,'Every carbon atom is covalently bonded to four others in a giant network.'],
  ['Why is glycerol more viscous than water?',['It makes more hydrogen bonds per molecule and its molecules are bigger','It is a gas','It has no intermolecular forces','It is hotter'],0,'Stronger attractions and bigger molecules make a liquid flow more slowly.']])];

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='inside'&&window.SimKit){if(!window.__som3d)window.__som3d=SimKit.mount($('#p-inside'),SOM3D.SPEC);__som3d.setActive(true)}else if(window.__som3d)__som3d.setActive(false);if(tab==='heat'){drawHC();drawHG()}if(tab==='imf')drawIC();if(tab==='phase')drawPC()}
addEventListener('resize',drawAll);let lastF=0;
function loop(t){const dt=Math.min(.05,(t-(lastF||t))/1000);lastF=t;
 if(tab==='heat'){if(H.run){H.q+=qTot()*H.pow/60*dt;if(H.stop!=null&&H.q>=H.stop){H.q=H.stop;H.run=false}if(H.q>=qTot()){H.q=qTot();H.run=false}hUI()}stepP(dt);drawHC()}
 if(tab==='phase'){if(PH.anim){const d=SUB[PH.sub];PH.anim.t+=dt;const T=d.Tr[0]+5+(d.Tr[1]-d.Tr[0]-10)*Math.min(1,PH.anim.t/7);setPT(T,101.325);if(PH.anim.t>=7)PH.anim=null}else if(t-(loop.p||0)>60){loop.p=t;drawPC()}}
 requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'states',wrap:$('#hc').parentElement,stage:$('#hc'),bar:$('#hBar'),max:3,parts:()=>{const G=HG;if(!G)return [];return [
 {id:'parts',name:'Water particles',what:'Blue: held in a crystal (solid). Green: close but sliding (liquid). Orange: far apart and fast (gas).',hint:'The dots in the box.',q:'Where are the particles?',x:G.bx+G.bw/2,y:G.by+G.bh-G.s*3,boxes:[[G.bx,G.by,G.bx+G.bw,G.by+G.bh]]},
 {id:'thermo',name:'Thermometer',what:'Shows the temperature. It stops at 0 °C and 100 °C during the phase changes.',hint:'The tube to the right of the box.',q:'What shows the temperature?',x:G.bx+G.bw+60,y:G.by+G.bh/2,boxes:[[G.bx+G.bw+46,G.by,G.bx+G.bw+74,G.by+G.bh+14]]},
 {id:'heater',name:'Heater',what:'Adds energy at a steady rate. Choose low, medium or high power.',hint:'The bar under the box.',q:'What adds the energy?',x:G.bx+G.bw/2,y:G.by+G.bh+14,boxes:[[G.bx-4,G.by+G.bh+6,G.bx+G.bw+4,G.by+G.bh+22]]}]}})}
readColors();hUI();iUI();setPT(298,101.325);setExK('heat');nextQ();themeLabel();requestAnimationFrame(loop);
