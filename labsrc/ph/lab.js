/* =========================================================
   CHEMISTRY: acids, bases, Kw
   ========================================================= */
const Kw=1.0e-14;
const ACIDS={sa:[['HCl','hydrochloric acid',0],['HNO₃','nitric acid',0],['HClO₄','perchloric acid',0]],wa:[['HCOOH','methanoic (formic) acid',1.8e-4],['CH₃COOH','ethanoic (acetic) acid',1.8e-5],['HF','hydrofluoric acid',6.3e-4],['H₂CO₃','carbonic acid',4.5e-7],['H₂S','hydrosulfuric acid',8.9e-8],['HCN','hydrocyanic acid',6.2e-10]],
 sb:[['NaOH','sodium hydroxide',0,1],['KOH','potassium hydroxide',0,1],['Ca(OH)₂','calcium hydroxide',0,2]],wb:[['NH₃','ammonia',1.8e-5],['CH₃NH₂','methylamine',4.3e-4],['C₂H₅NH₂','ethylamine',5.0e-4],['C₆H₅NH₂','aniline',4.3e-10]]};
/* charge balance, solved by bisection on log[H+] */
function solveH(kind,K,C,nOH=1){if(kind==='w'||C<=0)return 1e-7;
 const f=lh=>{const h=Math.pow(10,lh),oh=Kw/h;if(kind==='sa')return h-oh-C;if(kind==='wa')return h-oh-C*K/(K+h);if(kind==='sb')return oh-h-C*nOH;return oh-h-C*K/(K+oh)};
 let a=-15,b=1.5;const up=kind==='sa'||kind==='wa';for(let i=0;i<80;i++){const m=(a+b)/2,v=f(m);if((v>0)===up)b=m;else a=m}return Math.pow(10,(a+b)/2)}
const pHof=h=>-Math.log10(h);
const UI=[[0,'#C8243A'],[2,'#E8452C'],[4,'#F29B2E'],[6,'#E7D33A'],[7,'#3BAA5C'],[8.5,'#2A8F9E'],[10,'#2F6DC4'],[12,'#4A3FB5'],[14,'#6E2C93']];
function uiCol(p){p=clamp(p,0,14);for(let i=1;i<UI.length;i++)if(p<=UI[i][0]){const t=(p-UI[i-1][0])/(UI[i][0]-UI[i-1][0]);return mix(UI[i-1][1],UI[i][1],t)}return UI[UI.length-1][1]}
const btb=p=>p<6?['#E8C72E','yellow']:p<=7.6?['#3BAA5C','green']:['#2F6DC4','blue'];
const EVERY=[[1.5,'stomach acid'],[2.3,'lemon juice'],[2.9,'vinegar'],[5.0,'coffee'],[6.5,'milk'],[7.0,'pure water'],[7.4,'blood'],[8.1,'seawater'],[8.3,'baking soda'],[10.5,'milk of magnesia'],[11.6,'ammonia cleaner'],[12.6,'bleach']];

/* =========================================================
   TAB 0: Inside the beaker (3D story with sim-kit, English + Arabic)
   ========================================================= */
const hx2=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(t,0,1)).toString(16).padStart(2,'0')).join('')};
const ramp=(stops,p)=>{if(p<=stops[0][0])return stops[0][1];for(let i=1;i<stops.length;i++)if(p<=stops[i][0])return hx2(stops[i-1][1],stops[i][1],(p-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));return stops[stops.length-1][1]};
const uiHex=p=>ramp(UI,clamp(p,0,14));
/* Indicators: colour, how see-through, colour name. Ranges are the usual textbook ranges (check against the book's indicator figure). */
const IND=[
 {en:'Universal indicator',ar:'الكاشف العام',band:[0,14],col:p=>[uiHex(p),.82,p<3?['red','أحمر']:p<4.5?['orange','برتقالي']:p<6.5?['yellow','أصفر']:p<7.5?['green','أخضر']:p<10?['blue','أزرق']:p<12?['dark blue','أزرق داكن']:['violet','بنفسجي']]},
 {en:'Litmus',ar:'عبّاد الشمس',band:[5,8],col:p=>[ramp([[5,'#C8243A'],[6.5,'#7A3E9A'],[8,'#2F5FC4']],p),.8,p<5?['red','أحمر']:p<=8?['purple','بنفسجي']:['blue','أزرق']]},
 {en:'Methyl orange',ar:'الميثيل البرتقالي',band:[3.1,4.4],col:p=>[ramp([[3.1,'#D6332A'],[3.75,'#F08A24'],[4.4,'#F2C230']],p),.8,p<3.1?['red','أحمر']:p<=4.4?['orange','برتقالي']:['yellow','أصفر']]},
 {en:'Bromothymol blue',ar:'أزرق البروموثيمول',band:[6,7.6],col:p=>[ramp([[6,'#E8C72E'],[6.8,'#3BAA5C'],[7.6,'#2F6DC4']],p),.8,p<6?['yellow','أصفر']:p<=7.6?['green','أخضر']:['blue','أزرق']]},
 {en:'Phenolphthalein',ar:'الفينولفثالين',band:[8.2,10],col:p=>p<=8.2?['#D8ECF2',.28,['colourless','عديم اللون']]:[ramp([[8.2,'#F6C6DE'],[10,'#D6258A']],p),.82,p<9.3?['pale pink','وردي فاتح']:['pink','وردي']]}];
const EVERY_AR=['عصارة المعدة','عصير الليمون','الخل','القهوة','الحليب','الماء النقي','الدم','ماء البحر','صودا الخبز','حليب المغنيسيا','منظّف الأمونيا','المبيّض'];
const IB_SUB=[
 {f:'HCl',en:'hydrochloric acid',ar:'حمض الهيدروكلوريك',k:'sa',K:0,ion:'Cl⁻'},
 {f:'CH₃COOH',en:'ethanoic (acetic) acid',ar:'حمض الإيثانويك (الأسيتيك)',k:'wa',K:1.8e-5,ion:'CH₃COO⁻'},
 {f:'H₂O',en:'pure water',ar:'ماء نقي',k:'w',K:0},
 {f:'NH₃',en:'ammonia',ar:'الأمونيا',k:'wb',K:1.8e-5,ion:'NH₄⁺'},
 {f:'NaOH',en:'sodium hydroxide',ar:'هيدروكسيد الصوديوم',k:'sb',K:0,ion:'Na⁺'}];
const IB_BALL=0.1/50;                       /* one ball in the particle view = 0.0020 M, so 0.10 M = 50 balls */
const IB_MAX=60,IB_WATER=36,IB_BOX={c:[0.9,3.1,0.9],s:[3.2,1.8,1.4]};
const ar_=L=>L==='ar',tr2=(L,e,a)=>L==='ar'?a:e;
function ibChem(P){const s=IB_SUB[P.sub],C=s.k==='w'?0:Math.pow(10,P.conc),h=solveH(s.k,s.K,C),oh=Kw/h,pH=pHof(h);
 const n=v=>Math.round(v/IB_BALL),r={s,C,h,oh,pH,ion:null,nH:n(h),nOH:n(oh),nX:0,nM:0};
 if(s.k==='sa'){r.nX=n(C);r.ion=1}if(s.k==='sb'){r.nX=n(C);r.ion=1}
 if(s.k==='wa'){const x=h-oh;r.ion=x/C;r.nX=n(x);r.nM=n(C-x)}
 if(s.k==='wb'){const x=oh-h;r.ion=x/C;r.nX=n(x);r.nM=n(C-x)}
 r.cap=[r.nH,r.nOH,r.nX,r.nM].some(v=>v>IB_MAX);['nH','nOH','nX','nM'].forEach(k=>r[k]=Math.min(IB_MAX,r[k]));return r}
const ibConc=v=>{const c=Math.pow(10,v);return c>=1e-3?sf(c,2)+' M':sci(c,1)+' M'};
/* 5 kinds of particle, 60 places each, fixed random homes that wobble */
function ibHomes(){const R=(i=>()=>{i=(i*16807)%2147483647;return (i-1)/2147483646})(7),H=[];for(let k=0;k<5;k++){const a=[];for(let i=0;i<IB_MAX;i++)a.push([R(),R(),R(),R()*6.28,R()*6.28]);H.push(a)}return H}
const IB_HOME=ibHomes();
function ibPos(k,i,t){const q=IB_HOME[k][i],w=.035;return [q[0]+w*Math.sin(t*.9+q[3]),q[1]+w*Math.sin(t*1.1+q[4]),q[2]+w*Math.cos(t*.8+q[3])]}
/* kinds: 0 water, 1 H₃O⁺, 2 OH⁻, 3 partner ion (Cl⁻, CH₃COO⁻, NH₄⁺, Na⁺), 4 whole molecule (CH₃COOH, NH₃) */
function ibCounts(c){return [IB_WATER,c.nH,c.nOH,c.nX,c.nM]}
function ibKindCol(C,k,s){return [C.dark?'#7E95A0':'#9DB0B8',C.rose||'#C8243A',C.solid||'#3D7BE0',s.k==='sa'?'#3BAA5C':s.k==='sb'?'#8A5CC4':'#C98A2B',s.k==='wa'?'#8A6A3A':'#6C7FD8'][k]}
function ibKindName(s,k){return ['H₂O','H₃O⁺','OH⁻',s.ion||'',s.f][k]}

const IBM={
 init(P){return {t:0,shown:ibChem(P).pH,cam:'observer',L:'en'}},
 step(dt,P,S,snd){S.t+=dt;const c=ibChem(P);S.shown=reducedIB?c.pH:S.shown+(c.pH-S.shown)*Math.min(1,dt*3.2);
  if(Math.abs(S.shown-c.pH)<.004&&S.settling){S.settling=false;snd.blip(660,.07,.03)}},
 onParam(id,v,S){S.settling=true},
 readout(S,P,L){S.L=L;const c=ibChem(P),col=IND[P.ind].col(c.pH);
  return [['pH',fx(c.pH,2)],['pOH',fx(14-c.pH,2)],['[H₃O⁺]',sci(c.h,1)+' M'],['[OH⁻]',sci(c.oh,1)+' M'],['[H₃O⁺] × [OH⁻]',sci(c.h*c.oh,1)],
   [tr2(L,'Ionised','نسبة التأين'),c.ion==null?'–':c.ion>=.995?'100 %':(c.ion*100<.1?sf(c.ion*100,2):fx(c.ion*100,1))+' %'],
   [tr2(L,'Colour','اللون'),ar_(L)?col[2][1]:col[2][0]],[tr2(L,'The solution is','المحلول'),c.pH<6.995?tr2(L,'acidic','حمضي'):c.pH>7.005?tr2(L,'basic','قاعدي'):tr2(L,'neutral','متعادل')]]},
 badge(S,P,L){const c=ibChem(P);return c.s.k==='w'?tr2(L,'Pure water','ماء نقي'):ibConc(P.conc)+' '+c.s.f},
 hud(x,V,C,S,P,L,hi){const c=ibChem(P),wide=V.w>=560,y0=V.h-(wide?76:70),x0=wide?24:14,w=V.w-2*x0,px=p=>x0+p/14*w;x.direction='ltr';
  x.fillStyle=alpha(C.surface||'#ffffff',.86);rrect(x,x0-10,y0-30,w+20,64,10);x.fill();
  for(let i=0;i<=140;i++){x.fillStyle=IND[P.ind].col(i/10)[0];x.fillRect(px(i/10),y0,w/140+1,12)}
  x.strokeStyle=alpha(C.ink||'#13232B',.25);x.lineWidth=1;x.strokeRect(x0,y0,w,12);
  for(let p=0;p<=14;p+=wide?1:2)txt(x,String(p),px(p),y0+28,C.ink,13,'center','alphabetic',600);
  const xm=px(clamp(S.shown,0,14));x.fillStyle=C.ink;x.beginPath();x.moveTo(xm,y0-2);x.lineTo(xm-8,y0-14);x.lineTo(xm+8,y0-14);x.closePath();x.fill();
  const xl=clamp(xm,x0+40,x0+w-40),nm=tr2(L,IND[P.ind].en,IND[P.ind].ar);txt(x,'pH '+fx(S.shown,2),xl,y0-18,C.ink,14,'center','alphabetic',700);
  x.font='600 13px "Atkinson Hyperlegible",Tahoma,sans-serif';const nw=x.measureText(nm).width,onR=xl-44<x0+nw+8;
  txt(x,nm,onR?x0+w:x0,y0-18,C.muted,13,onR?'right':'left','alphabetic',600,'"Atkinson Hyperlegible",Tahoma,sans-serif');
  if(S.cam==='zoom'||(S.cam==='flat'&&wide)){const cnt=ibCounts(c),rows=[];[1,2,3,4,0].forEach(k=>{if(cnt[k]>0||k<3)rows.push(k)});
   const lw=(wide?210:180)+(L==='ar'?44:0),rh=wide?22:18,lh=rh*rows.length+(wide?52:46),lx=10,ly=10;x.fillStyle=alpha(C.surface||'#ffffff',.9);rrect(x,lx,ly,lw,lh,10);x.fill();x.strokeStyle=C.line;x.stroke();
   rows.forEach((k,i)=>{const yy=ly+(wide?20:17)+i*rh;x.fillStyle=ibKindCol(C,k,c.s);x.beginPath();x.arc(lx+16,yy-4,6,0,7);x.fill();
    txt(x,ibKindName(c.s,k),lx+30,yy,C.ink,14,'left','alphabetic',700);txt(x,k===0?tr2(L,'many','كثير'):String(cnt[k])+(c.cap&&cnt[k]>=IB_MAX?'+':''),lx+lw-12,yy,C.muted,14,'right','alphabetic',600)});
   txt(x,tr2(L,'1 ball ≈ 0.0020 M','الكرة الواحدة ≈ 0.0020 M'),lx+12,ly+lh-24,C.muted,13,'left','alphabetic',600,'"Atkinson Hyperlegible",Tahoma,sans-serif');
   txt(x,tr2(L,'H₂O drawn far fewer','جزيئات الماء أقل بكثير من الحقيقة'),lx+12,ly+lh-8,C.muted,12.5,'left','alphabetic',500,'"Atkinson Hyperlegible",Tahoma,sans-serif')}},
 draw2d(x,V,C,S,P,hi){S.cam='flat';const c=ibChem(P),col=IND[P.ind].col(c.pH),wide=V.w>=640,bot=V.h-(V.w>=560?116:110);
  const bh=Math.min(bot*.62,wide?300:200),bw=bh*.78,bx=wide?V.w*.10:V.w*.08,by=Math.max(wide?120:40,bot-bh-10),lv=by+bh*.28;
  x.fillStyle=col[0];x.globalAlpha=col[1];x.fillRect(bx,lv,bw,by+bh-lv);x.globalAlpha=1;
  x.strokeStyle=hi==='beaker'?C.accent:C.ink;x.lineWidth=hi==='beaker'?4:3;x.beginPath();x.moveTo(bx-6,by);x.lineTo(bx,by+4);x.lineTo(bx,by+bh);x.lineTo(bx+bw,by+bh);x.lineTo(bx+bw,by+4);x.lineTo(bx+bw+6,by);x.stroke();
  const ex=bx+bw*.28;x.strokeStyle=hi==='probe'?C.accent:C.muted;x.lineWidth=hi==='probe'?6:5;x.beginPath();x.moveTo(ex,by-40);x.lineTo(ex,by+bh-22);x.stroke();x.fillStyle=alpha(C.muted,.6);x.beginPath();x.arc(ex,by+bh-18,7,0,7);x.fill();
  const mw=wide?132:104,mh=wide?72:60,mx=bx+bw+(wide?36:14),my=by-10;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(ex,by-40);x.quadraticCurveTo(ex+30,by-80,mx,my+mh*.5);x.stroke();
  x.fillStyle=hi==='meter'?C.accent:'#2B3238';rrect(x,mx,my,mw,mh,10);x.fill();x.fillStyle='#CFE8C8';rrect(x,mx+8,my+8,mw-16,mh-28,5);x.fill();
  txt(x,fx(S.shown,2),mx+mw/2,my+mh-26,'#16351C',wide?28:22,'center','alphabetic',700);txt(x,'pH',mx+mw/2,my+mh-7,'#CFE8C8',13,'center','alphabetic',700);
  txt(x,c.s.k==='w'?tr2(S.L,'pure water','ماء نقي'):ibConc(P.conc)+' '+c.s.f,bx+bw/2,by-14,C.ink,14,'center','alphabetic',700);
  /* the magnifier: particles at the same scale as the 3D zoom view */
  const R=wide?Math.min(bot*.42,(V.w-mx-mw-60)/2,190):Math.min(V.w*.24,bot*.22,90),cx=wide?Math.max(mx+mw+40+R,V.w-R-40):V.w-R-16,cy=wide?bot*.5+20:my+mh+R+30;if(R<40)return;
  x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=alpha(col[0],col[1]*.25);x.fill();x.clip();
  const cnt=ibCounts(c);for(let k=0;k<5;k++){x.fillStyle=ibKindCol(C,k,c.s);for(let i=0;i<cnt[k];i++){const q=ibPos(k,i,S.t),px=cx+(q[0]-.5)*2*R,py=cy+(q[1]-.5)*2*R;
   x.globalAlpha=k===0?.55:1;x.beginPath();if(k===4)x.ellipse(px,py,7,4.5,q[3],0,7);else x.arc(px,py,k===0?4:k===3?5.5:5,0,7);x.fill()}}x.globalAlpha=1;x.restore();
  x.strokeStyle=hi==='particles'?C.accent:C.ink;x.lineWidth=hi==='particles'?5:3;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
  x.beginPath();x.moveTo(cx-R*.7,cy+R*.7);x.lineTo(bx+bw*.7,lv+20);x.setLineDash([5,5]);x.lineWidth=1.5;x.stroke();x.setLineDash([])}
};
const reducedIB=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IBK={};
function ibLabel(TH,w,h,cw,ch,basic){const c=document.createElement('canvas');c.width=cw;c.height=ch;const t=new TH.CanvasTexture(c);const m=new TH.Mesh(new TH.PlaneGeometry(w,h),basic?new TH.MeshBasicMaterial({map:t}):new TH.MeshStandardMaterial({map:t,roughness:.6}));m.userData.cv=c;m.userData.tx=t;return m}
function ibCard(m,ind,L){const k=ind+L;if(m.userData.k===k)return;m.userData.k=k;const c=m.userData.cv,x=c.getContext('2d'),W=c.width,H=c.height,x0=40,w=W-80,px=p=>x0+p/14*w,arb=L==='ar';
 x.fillStyle='#FBFAF5';x.fillRect(0,0,W,H);x.direction=arb?'rtl':'ltr';x.fillStyle='#13232B';x.font='700 34px "Atkinson Hyperlegible",Tahoma,sans-serif';x.textAlign='center';
 x.fillText(arb?IND[ind].ar+' · الرقم الهيدروجيني pH':IND[ind].en+' · pH',W/2,44);x.direction='ltr';
 for(let i=0;i<=280;i++){x.fillStyle=IND[ind].col(i/20)[0];x.fillRect(px(i/20),160,w/280+1,54)}
 x.font='700 26px "IBM Plex Mono",monospace';for(let p=0;p<=14;p++)x.fillText(String(p),px(p),246);
 x.font='600 21px "Atkinson Hyperlegible",Tahoma,sans-serif';x.strokeStyle='#55666E';x.lineWidth=2;
 EVERY.forEach(([p,n],i)=>{const up=i%2===0;x.beginPath();x.moveTo(px(p),160);x.lineTo(px(p),up?128:96);x.stroke();x.fillStyle='#38474E';x.fillText(arb?EVERY_AR[i]:n,px(p),up?122:90)});
 const b=IND[ind].band;if(ind>0){x.strokeStyle='#13232B';x.lineWidth=3;x.strokeRect(px(b[0]),156,px(b[1])-px(b[0]),62);x.font='600 22px "Atkinson Hyperlegible",Tahoma,sans-serif';x.fillStyle='#13232B';x.fillText(arb?'يتغير اللون هنا':'colour changes here',(px(b[0])+px(b[1]))/2,280)}
 m.userData.tx.needsUpdate=true}
function ibLcd(m,txtv){if(m.userData.k===txtv)return;m.userData.k=txtv;const c=m.userData.cv,x=c.getContext('2d');x.fillStyle='#BFDDB6';x.fillRect(0,0,c.width,c.height);x.fillStyle='#16351C';x.textAlign='center';x.textBaseline='middle';
 x.font='700 112px "IBM Plex Mono",monospace';x.fillText(txtv,c.width*.46,c.height*.54);x.font='700 40px "IBM Plex Mono",monospace';x.fillText('pH',c.width*.9,c.height*.3);x.font='600 26px "IBM Plex Mono",monospace';x.fillText('25.0 °C',c.width*.88,c.height*.8);m.userData.tx.needsUpdate=true}
function ibBottle(m,t){if(m.userData.k===t)return;m.userData.k=t;const c=m.userData.cv,x=c.getContext('2d');x.fillStyle='#FFFFFF';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#C2571A';x.lineWidth=10;x.strokeRect(6,6,c.width-12,c.height-12);
 x.fillStyle='#13232B';x.textAlign='center';x.textBaseline='middle';const s=t.split('|');x.font='700 60px "IBM Plex Mono",monospace';x.fillText(s[0],c.width/2,c.height*.38);x.font='600 38px "IBM Plex Mono",monospace';x.fillText(s[1]||'',c.width/2,c.height*.72);m.userData.tx.needsUpdate=true}
IBM.three={fov:m=>m==='zoom'?46:m==='ride'?34:40,shadows:true,
 build(TH,sc,S,C){sc.add(new TH.HemisphereLight(0xffffff,0x8a8070,.75));const sun=new TH.DirectionalLight(0xffffff,.75);sun.position.set(14,30,22);sc.add(sun);
  const std=(c,o)=>new TH.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}));
  const bench=new TH.Mesh(new TH.BoxGeometry(46,1.4,26),std(0xD9CFBD,{roughness:.85}));bench.position.set(0,-.7,-2);sc.add(bench);IBK.bench=bench;
  /* beaker: glass wall, thick base, lip, a few lines; the liquid takes the indicator colour */
  const glass=new TH.MeshStandardMaterial({color:0xE8F6FB,transparent:true,opacity:.2,roughness:.05,metalness:0,side:TH.DoubleSide,depthWrite:false});
  const wall=new TH.Mesh(new TH.CylinderGeometry(4.3,4.3,9.4,48,1,true),glass);wall.position.y=4.8;sc.add(wall);
  const base=new TH.Mesh(new TH.CylinderGeometry(4.3,4.3,.3,48),glass);base.position.y=.15;sc.add(base);
  const lip=new TH.Mesh(new TH.TorusGeometry(4.3,.1,8,48),glass.clone());lip.material.opacity=.45;lip.rotation.x=Math.PI/2;lip.position.y=9.5;sc.add(lip);
  for(let i=1;i<=4;i++){const t=new TH.Mesh(new TH.BoxGeometry(1.1,.06,.06),std(0xffffff,{transparent:true,opacity:.7}));t.position.set(-2.2,1.5*i+.8,3.75);t.rotation.y=-.52;sc.add(t)}
  IBK.liqM=new TH.MeshStandardMaterial({color:0x3BAA5C,transparent:true,opacity:.8,roughness:.15,depthWrite:false});
  IBK.liq=new TH.Mesh(new TH.CylinderGeometry(4.15,4.15,6.2,48),IBK.liqM);IBK.liq.position.y=.3+3.1;IBK.liq.renderOrder=2;sc.add(IBK.liq);
  /* clamp stand and glass electrode (probe) */
  const metal=std(0x9AA4AB,{metalness:.7,roughness:.35});const stb=new TH.Mesh(new TH.BoxGeometry(6,.5,5),std(0x2B3238));stb.position.set(-9,.25,-2);sc.add(stb);
  const rod=new TH.Mesh(new TH.CylinderGeometry(.22,.22,17,12),metal);rod.position.set(-10,8.5,-2.8);sc.add(rod);
  const arm=new TH.Mesh(new TH.BoxGeometry(8.6,.35,.35),metal);arm.position.set(-5.8,13.6,-1.8);arm.rotation.y=-.12;sc.add(arm);
  ModelKit.mount(TH,'titration-stand',()=>rod.parent===sc,parts=>{
   // This stand supports a pH electrode. Fit the stock and the jaws independently.
   const stand=new TH.Group();
   for(const [name,node] of Object.entries(parts)){
    if(['barrel','key','backnut'].includes(name))continue;
    if(['base','feet','nut','rod'].includes(name)){
     node.scale.set(5.3,17/3.64,7);
     node.position.set(-10+1.35*5.3,0,-2.8+.18*7);
    }else if(['boss','screw1','screw2'].includes(name)){
     node.scale.setScalar(6);
     node.position.set(-10+1.35*6,13.6-2.56*6,-2.8+.18*6);
    }else if(name==='arm'){
     // Extend from inside the boss to the back of the clamp neck.
     node.scale.set(16,7,7);
     node.position.set(-9.4+1.31*16,13.6-2.56*7,-2.8+.18*7);
    }else{
     node.scale.set(7,7,10);
     node.position.set(-1.6+.68*7,13.6-2.56*7,-.9);
    }
    stand.add(node);
   }
   sc.add(stand);
   stb.visible=rod.visible=arm.visible=false;
  });
  IBK.probeM=std(0x1F2A30,{roughness:.4});IBK.probeG=new TH.MeshStandardMaterial({color:0xDDF1F7,transparent:true,opacity:.45,roughness:.05});
  const cap=new TH.Mesh(new TH.CylinderGeometry(.45,.45,3.2,16),IBK.probeM);cap.position.set(-1.6,13.4,-.9);sc.add(cap);
  const stem=new TH.Mesh(new TH.CylinderGeometry(.34,.34,10.8,16),IBK.probeG);stem.position.set(-1.6,6.4,-.9);sc.add(stem);
  const bulb=new TH.Mesh(new TH.SphereGeometry(.55,20,14),IBK.probeG);bulb.position.set(-1.6,1.05,-.9);sc.add(bulb);
  const wire=new TH.Mesh(new TH.CylinderGeometry(.06,.06,9.6,6),std(0xC0C8CC,{metalness:.6}));wire.position.set(-1.6,6.4,-.9);sc.add(wire);
  /* pH meter on the bench with a cable to the probe */
  const mx=10.5,mz=.5;IBK.meterM=std(0x2B3238,{roughness:.45});const body=new TH.Mesh(new TH.BoxGeometry(7.4,4.6,3.2),IBK.meterM);body.position.set(mx,2.3,mz);body.rotation.y=-.38;body.rotation.x=-.12;sc.add(body);IBK.meter=body;
  IBK.lcd=ibLabel(TH,5.4,2.2,512,208,true);IBK.lcd.position.set(0,.7,1.61);body.add(IBK.lcd);
  [[-2.2,'#E2632B'],[0,'#56C3DF'],[2.2,'#9AB0B8']].forEach(([dx,cc])=>{const b=new TH.Mesh(new TH.CylinderGeometry(.42,.42,.3,16),std(new TH.Color(cc)));b.rotation.x=Math.PI/2;b.position.set(dx,-1.35,1.62);body.add(b)});
  ModelKit.mount(TH,'ph-meter',()=>body.parent===sc,parts=>{body.geometry=parts.shell.geometry;body.userData.keepShape=true;body.add(parts.frame,parts.pad,parts.feet,parts.socket)});
  const curve=new TH.CatmullRomCurve3([new TH.Vector3(-1.6,15,-.9),new TH.Vector3(-1,17.5,-1.2),new TH.Vector3(4,15,-2.4),new TH.Vector3(8.5,6,-1.6),new TH.Vector3(mx-.6,3.4,mz-1.2)]);
  sc.add(new TH.Mesh(new TH.TubeGeometry(curve,48,.16,8),std(0x1B1F22,{roughness:.5})));
  /* bottles: the acid or base, and the indicator */
  const btlM=new TH.MeshStandardMaterial({color:0x8A5A2B,transparent:true,opacity:.55,roughness:.1});
  const btl=new TH.Mesh(new TH.CylinderGeometry(1.9,1.9,6.2,32),btlM);btl.position.set(7,3.1,-7.5);sc.add(btl);
  const neck=new TH.Mesh(new TH.CylinderGeometry(.8,1.2,1.4,24),btlM);neck.position.set(7,6.9,-7.5);sc.add(neck);
  const btop=new TH.Mesh(new TH.CylinderGeometry(.9,.9,.9,24),std(0x1F2A30));btop.position.set(7,8,-7.5);sc.add(btop);
  IBK.blab=ibLabel(TH,3,2,320,214);IBK.blab.position.set(7,3.2,-5.58);sc.add(IBK.blab);
  const db=new TH.Mesh(new TH.CylinderGeometry(1.05,1.05,3.4,24),new TH.MeshStandardMaterial({color:0xF2F4F0,transparent:true,opacity:.6,roughness:.1}));db.position.set(2.6,1.7,-8);sc.add(db);
  IBK.dropL=new TH.Mesh(new TH.CylinderGeometry(.95,.95,2.4,24),new TH.MeshStandardMaterial({color:0x3BAA5C,roughness:.2}));IBK.dropL.position.set(2.6,1.25,-8);sc.add(IBK.dropL);
  const bulbT=new TH.Mesh(new TH.SphereGeometry(.75,16,12),std(0x1F2A30,{roughness:.8}));bulbT.scale.y=1.4;bulbT.position.set(2.6,4.4,-8);sc.add(bulbT);
  ModelKit.mount(TH,'reagent-bottle',()=>btl.parent===sc,parts=>{parts.glass.traverse(m=>{if(m.isMesh)m.material=btlM});[parts.glass,parts.cap,parts.ribs].forEach(p=>{p.position.set(7,0,-7.5);sc.add(p)});btl.visible=neck.visible=btop.visible=false});
  ModelKit.mount(TH,'dropper-bottle',()=>db.parent===sc,parts=>{parts.glass.traverse(m=>{if(m.isMesh)m.material=db.material});[parts.glass,parts.collar,parts.bulb].forEach(p=>{p.position.set(2.6,0,-8);sc.add(p)});db.visible=bulbT.visible=false});
  /* colour chart on a stand at the back */
  IBK.card=ibLabel(TH,22,6.6,1024,308);IBK.card.position.set(-1,9.6,-12);sc.add(IBK.card);
  const back=new TH.Mesh(new TH.BoxGeometry(22.6,7.2,.3),std(0x55666E));back.position.set(-1,9.6,-12.2);sc.add(back);
  [[-11,0],[9,0]].forEach(([a])=>{const l=new TH.Mesh(new TH.BoxGeometry(.4,6.4,.4),metal);l.position.set(a,3.2,-12.3);sc.add(l)});
  IBK.mark=new TH.Mesh(new TH.ConeGeometry(.42,1,16),std(0x13232B));IBK.mark.rotation.x=Math.PI;sc.add(IBK.mark);
  /* particles in a small region of the liquid; the camera flies there in Zoom in */
  IBK.tint=new TH.Mesh(new TH.SphereGeometry(2.7,32,20),new TH.MeshBasicMaterial({color:0x3BAA5C,transparent:true,opacity:.18,side:TH.BackSide,depthWrite:false}));IBK.tint.position.set(...IB_BOX.c);sc.add(IBK.tint);
  const heavy=new TH.SphereGeometry(.1,14,10),light=new TH.SphereGeometry(.058,10,8);IBK.heavy=[];IBK.light=[];
  const nH=[2,3,1,0,0];for(let k=0;k<5;k++){const mh=new TH.InstancedMesh(k===4?new TH.SphereGeometry(.13,14,10):k===3?new TH.SphereGeometry(.12,14,10):heavy,new TH.MeshStandardMaterial({color:0xffffff,roughness:.35,transparent:k===0,opacity:k===0?.7:1}),IB_MAX);for(let i=0;i<IB_MAX;i++)mh.setColorAt(i,new TH.Color(1,1,1));mh.count=0;mh.frustumCulled=false;sc.add(mh);IBK.heavy.push(mh);
   const ml=new TH.InstancedMesh(light,new TH.MeshStandardMaterial({color:0xF4F6F8,roughness:.4}),IB_MAX*4);ml.count=0;ml.frustumCulled=false;sc.add(ml);IBK.light.push(ml)}
  IBK.m4=new TH.Matrix4();IBK.v=new TH.Vector3();IBK.q=new TH.Quaternion();IBK.e=new TH.Euler();IBK.one=new TH.Vector3(1,1,1);IBK.col=new TH.Color();IBK.ind=-1},
 update(TH,S,P,C,hi,cam){S.cam=cam;const c=ibChem(P),col=IND[P.ind].col(c.pH),L=S.L||'en';
  IBK.liqM.color.set(col[0]);IBK.liqM.opacity=col[1];IBK.tint.material.color.set(col[0]);IBK.tint.visible=cam==='zoom';IBK.dropL.material.color.set(IND[P.ind].col(P.ind===4?7:P.ind===1?6.5:P.ind===2?3.8:P.ind===3?6.8:7)[0]);
  ibLcd(IBK.lcd,fx(clamp(S.shown,-1,15),2));ibBottle(IBK.blab,c.s.k==='w'?'H₂O|'+tr2(L,'distilled','مقطّر'):c.s.f+'|'+ibConc(P.conc));ibCard(IBK.card,P.ind,L);
  IBK.mark.position.set(-1-10.2+clamp(S.shown,0,14)/14*20.4,13.55+.12*Math.sin(S.t*3),-11.8);
  const glow=(m,on)=>{if(m&&m.emissive)m.emissive.set(on?C.accent:'#000000'),m.emissiveIntensity=on?.35:0};
  glow(IBK.meterM,hi==='meter');glow(IBK.probeM,hi==='probe');glow(IBK.liqM,hi==='beaker');glow(IBK.card.material,hi==='chart');
  const cnt=ibCounts(c),B=IB_BOX,m4=IBK.m4,v=IBK.v,q=IBK.q,e=IBK.e,one=IBK.one;
  /* hydrogen positions around the heavy atom for H₂O (2), H₃O⁺ (3), OH⁻ (1), NH₄⁺ (4), NH₃ (3) */
  const hs=[[[.11,.07,0],[-.11,.07,0]],[[.12,.05,0],[-.06,.05,.1],[-.06,.05,-.1]],[[.12,.04,0]],c.s.k==='wb'?[[.12,.06,0],[-.06,.06,.1],[-.06,.06,-.1],[0,-.13,0]]:[],c.s.k==='wb'?[[.13,.06,0],[-.07,.06,.11],[-.07,.06,-.11]]:[]];
  for(let k=0;k<5;k++){const mh=IBK.heavy[k],ml=IBK.light[k];mh.count=cnt[k];let nl=0;IBK.col.set(ibKindCol(C,k,c.s));
   for(let i=0;i<cnt[k];i++){const p=ibPos(k,i,S.t),X=B.c[0]+(p[0]-.5)*B.s[0],Y=B.c[1]+(p[1]-.5)*B.s[1],Z=B.c[2]+(p[2]-.5)*B.s[2];e.set(IB_HOME[k][i][3]+S.t*.3,IB_HOME[k][i][4],0);q.setFromEuler(e);
    const sx=k===4&&c.s.k==='wa'?1.6:1;v.set(X,Y,Z);m4.compose(v,q,new TH.Vector3(sx,1,1));mh.setMatrixAt(i,m4);mh.setColorAt(i,IBK.col);
    hs[k].forEach(o=>{const w=new TH.Vector3(o[0]*sx,o[1],o[2]).applyQuaternion(q);v.set(X+w.x,Y+w.y,Z+w.z);m4.compose(v,q,one);ml.setMatrixAt(nl++,m4)})}
   ml.count=nl;mh.instanceMatrix.needsUpdate=true;if(mh.instanceColor)mh.instanceColor.needsUpdate=true;ml.instanceMatrix.needsUpdate=true;
   mh.visible=ml.visible=cam==='zoom'||hi==='particles'}},
 observer:{pos:[3,17,36],look:[0,5,-2]},
 zoom(){const b=IB_BOX.c;return {pos:[b[0]+.2,b[1]+.35,b[2]+2.75],look:[b[0],b[1],b[2]]}},
 ride(){return {pos:[11.6,5.6,8.4],look:[10.2,3,.6]}}};
const IB_CAP=(()=>{const p=(k,K,C)=>fx(pHof(solveH(k,K,C)),2),wa=solveH('wa',1.8e-5,.1),wb=solveH('wb',1.8e-5,.1);return {aA:p('wa',1.8e-5,.1),aI:Math.round(.1/(wa-Kw/wa)),nH:p('wb',1.8e-5,.1)}})();
const IB_SPEC={id:'beaker',lang:'en',cam:'observer',title:{en:'Inside the beaker',ar:'داخل الكأس'},
 ui:{en:{ride:'Read the meter'},ar:{ride:'اقرأ المقياس'}},
 alt:{en:'A beaker on a lab bench with an indicator, a glass electrode connected to a pH meter, bottles and a colour chart. Zoom in to see the ions in the solution.',ar:'كأس على طاولة المختبر فيها كاشف، وقطب زجاجي موصول بمقياس pH، وزجاجات ولوحة ألوان. كبّر لترى الأيونات في المحلول.'},
 params:[{id:'sub',hero:true,label:{en:'Solution',ar:'المحلول'},min:0,max:4,step:1,value:2,fmt:(v,L)=>{const s=IB_SUB[v];return s.f+' · '+(ar_(L)?s.ar:s.en)}},
  {id:'conc',label:{en:'Concentration',ar:'التركيز'},min:-6,max:0,step:.1,value:-1,fmt:v=>ibConc(v)},
  {id:'ind',label:{en:'Indicator',ar:'الكاشف'},min:0,max:4,step:1,value:0,fmt:(v,L)=>ar_(L)?IND[v].ar:IND[v].en}],
 elements:[{id:'beaker',label:{en:'Beaker and indicator',ar:'الكأس والكاشف'},note:{en:'A few drops of indicator colour the solution. Each indicator changes colour over its own pH range.',ar:'بضع قطرات من الكاشف تلوّن المحلول. يتغير لون كل كاشف في مدى pH خاص به.'}},
  {id:'probe',label:{en:'Glass electrode',ar:'القطب الزجاجي'},note:{en:'The thin glass bulb senses H₃O⁺ ions. Rinse it with distilled water before each new solution.',ar:'يتحسّس الانتفاخ الزجاجي الرقيق أيونات H₃O⁺. اشطفه بالماء المقطّر قبل كل محلول جديد.'}},
  {id:'meter',label:{en:'pH meter',ar:'مقياس pH'},note:{en:'Shows the pH to two decimal places. More exact than any indicator colour.',ar:'يعرض قيمة pH لمنزلتين عشريتين، وهو أدق من لون أي كاشف.'}},
  {id:'particles',label:{en:'Particles',ar:'الجسيمات'},note:{en:'Zoom in to see them. One ball is about 0.0020 M, so 0.10 M is 50 balls.',ar:'كبّر لتراها. الكرة الواحدة نحو 0.0020 M، لذا فإن 0.10 M تساوي 50 كرة.'}},
  {id:'chart',label:{en:'Colour chart',ar:'لوحة الألوان'},note:{en:'The colours of the chosen indicator from pH 0 to 14, with everyday examples.',ar:'ألوان الكاشف المختار من pH 0 إلى 14، مع أمثلة من الحياة اليومية.'}}],
 beats:[
  {label:{en:'Pure water',ar:'الماء النقي'},cam:'observer',set:{sub:2,conc:-1,ind:0},focus:'meter',play:true,
   caption:{en:'Pure water is neutral. The pH meter reads 7.00 and universal indicator is green. A very few water molecules swap H⁺: H₂O + H₂O ⇌ H₃O⁺ + OH⁻.',ar:'الماء النقي متعادل. يقرأ مقياس pH القيمة 7.00 ولون الكاشف العام أخضر. عدد قليل جدًا من جزيئات الماء يتبادل H⁺: H₂O + H₂O ⇌ H₃O⁺ + OH⁻.'}},
  {label:{en:'Zoom in on water',ar:'كبّر على الماء'},cam:'zoom',set:{sub:2},focus:'particles',play:true,
   caption:{en:'Zoom in. You see only water molecules. [H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M is far too small to show even one ion at this scale.',ar:'كبّر. لا ترى إلا جزيئات الماء. التركيز [H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M صغير جدًا، فلا يظهر حتى أيون واحد بهذا المقياس.'}},
  {label:{en:'A strong acid',ar:'حمض قوي'},cam:'zoom',set:{sub:0,conc:-1,ind:0},focus:'particles',play:true,
   caption:{en:'0.10 M hydrochloric acid ionises completely: HCl + H₂O → H₃O⁺ + Cl⁻. Every HCl gave its H⁺ to water: 50 H₃O⁺ and 50 Cl⁻. [H₃O⁺] = 0.10 M, so pH = −log(0.10) = 1.00.',ar:'يتأين حمض الهيدروكلوريك 0.10 M تأينًا تامًا: HCl + H₂O → H₃O⁺ + Cl⁻. أعطت كل جزيئات HCl أيون H⁺ للماء: 50 أيونًا من H₃O⁺ و50 أيونًا من Cl⁻. التركيز [H₃O⁺] = 0.10 M، إذن pH = −log(0.10) = 1.00.'}},
  {label:{en:'Dilute ten times',ar:'خفّف عشر مرات'},cam:'zoom',set:{sub:0,conc:-2},focus:'particles',play:true,
   caption:{en:'Dilute it ten times to 0.010 M. Now there are only 5 H₃O⁺ in the same space, and the pH goes up one unit to 2.00. Each pH unit is ×10 in [H₃O⁺].',ar:'خفّفه عشر مرات إلى 0.010 M. الآن يوجد 5 أيونات H₃O⁺ فقط في الحيّز نفسه، ويرتفع pH وحدة واحدة إلى 2.00. كل وحدة pH تعني ×10 في [H₃O⁺].'}},
  {label:{en:'A weak acid',ar:'حمض ضعيف'},cam:'zoom',set:{sub:1,conc:-1},focus:'particles',play:true,
   caption:{en:`Same concentration, 0.10 M, but ethanoic (acetic) acid is weak. Only about 1 molecule in ${IB_CAP.aI} gives up H⁺, so almost all the 50 molecules stay whole. [H₃O⁺] is small and the pH is ${IB_CAP.aA}, not 1.00.`,ar:`التركيز نفسه 0.10 M، لكن حمض الإيثانويك (الأسيتيك) ضعيف. جزيء واحد تقريبًا من كل ${IB_CAP.aI} جزيئًا يعطي H⁺، لذا تبقى معظم الجزيئات الخمسين كاملة. التركيز [H₃O⁺] صغير، وقيمة pH هي ${IB_CAP.aA} وليست 1.00.`}},
  {label:{en:'A strong base',ar:'قاعدة قوية'},cam:'observer',set:{sub:4,conc:-1,ind:4},focus:'beaker',play:true,
   caption:{en:'0.10 M sodium hydroxide dissociates completely: [OH⁻] = 0.10 M, pOH = 1.00 and pH = 14.00 − 1.00 = 13.00. Phenolphthalein turns pink in a base and stays colourless in an acid.',ar:'يتفكك هيدروكسيد الصوديوم 0.10 M تفككًا تامًا: [OH⁻] = 0.10 M، و pOH = 1.00، و pH = 14.00 − 1.00 = 13.00. يتحول الفينولفثالين إلى اللون الوردي في القاعدة، ويبقى عديم اللون في الحمض.'}},
  {label:{en:'A weak base and indicators',ar:'قاعدة ضعيفة والكواشف'},cam:'observer',set:{sub:3,conc:-1,ind:3},focus:'chart',play:true,
   caption:{en:`0.10 M ammonia is a weak base: pH ${IB_CAP.nH}. Bromothymol blue is blue above pH 7.6. Each indicator changes colour over its own range: look at the box on the chart, then try another indicator.`,ar:`الأمونيا 0.10 M قاعدة ضعيفة: pH ${IB_CAP.nH}. يكون أزرق البروموثيمول أزرق فوق pH 7.6. يتغير لون كل كاشف في مداه الخاص: انظر إلى المربع على اللوحة، ثم جرّب كاشفًا آخر.`}},
  {label:{en:'Kw never changes',ar:'Kw لا يتغير'},cam:'ride',set:{sub:0,conc:-3,ind:0},focus:'meter',play:true,
   caption:{en:'0.0010 M HCl: pH 3.00. Look at Right now: [H₃O⁺] × [OH⁻] = 1.0 × 10⁻¹⁴ for every solution at 25 °C. When [H₃O⁺] goes up, [OH⁻] goes down. Now explore freely.',ar:'حمض HCl تركيزه 0.0010 M: pH 3.00. انظر إلى «الآن»: [H₃O⁺] × [OH⁻] = 1.0 × 10⁻¹⁴ لكل محلول عند 25 °C. عندما يزداد [H₃O⁺] يقل [OH⁻]. استكشف الآن بحرية.'}}],
 module:IBM};

/* =========================================================
   TAB 1: pH scale
   ========================================================= */
const A={k:'sa',i:0,lc:-1,ind:0};
const CA_MAX=Math.log10(0.020);   /* Ca(OH)₂ dissolves only a little: a saturated solution is about 0.02 M */
function aSub(){return A.k==='w'?null:ACIDS[A.k][A.i]}
function aState(){const s=aSub(),C=A.k==='w'?0:Math.pow(10,A.lc),h=solveH(A.k,s?s[2]:0,C,s&&s[3]||1),oh=Kw/h;let ion=null;if(A.k==='wa')ion=(h-oh)/C;if(A.k==='wb')ion=(oh-h)/C;if(A.k==='sa'||A.k==='sb')ion=1;return {s,C,h,oh,pH:pHof(h),ion}}
function aUI(){const lim=aSub()&&aSub()[0]==='Ca(OH)₂';$('#pC').max=lim?CA_MAX.toFixed(2):'0';if(lim&&A.lc>CA_MAX){A.lc=CA_MAX;$('#pC').value=A.lc}$('#pDil').disabled=A.k==='w'||A.lc<=-5.99;
 const st=aState(),s=st.s;$('#pSubF').hidden=A.k==='w';$('#pCF').hidden=A.k==='w';
 if(A.k!=='w'){$('#pSub').innerHTML=ACIDS[A.k].map((x,i)=>`<option value="${i}"${i===A.i?' selected':''}>${x[0]}, ${x[1]}${x[2]?` (K${A.k==='wa'?'a':'b'} = ${sci(x[2],1)})`:''}</option>`).join('');$('#pCo').textContent=sf(st.C,2)+' M'}
 $('#rpH').textContent=fx(st.pH,2);$('#rpOH').textContent=fx(14-st.pH,2);$('#rH').textContent=sci(st.h,1)+' M';$('#rOH').textContent=sci(st.oh,1)+' M';$('#rKw').textContent=sci(st.h*st.oh,1);
 $('#rIon').textContent=st.ion==null?'–':st.ion>=0.995?'100 %':(st.ion*100<0.1?sf(st.ion*100,2):fx(st.ion*100,1))+' %';
 const nat=st.pH<6.995?'acidic':st.pH>7.005?'basic':'neutral';
 $('#pMsg').innerHTML=A.k==='w'?'<b>Pure water is neutral:</b> a few water molecules ionise, H₂O + H₂O ⇌ H₃O⁺ + OH⁻, so [H⁺] = [OH⁻] = 1.0 × 10⁻⁷ M.'
  :`<b>${s[0]} is ${A.k[0]==='s'?'strong':'weak'}:</b> ${A.k==='sa'?`it ionises completely, so [H⁺] = ${sf(st.C,2)} M.`:A.k==='sb'?`it dissociates completely${s[3]===2?', giving 2 OH⁻ per unit':''}, so [OH⁻] = ${sf(st.C*(s[3]||1),2)} M.`:A.k==='wa'?`only ${fx(st.ion*100,st.ion<.01?2:1)} % of its molecules give up H⁺.`:`only ${fx(st.ion*100,st.ion<.01?2:1)} % of its molecules take H⁺ from water.`} The solution is <b>${nat}</b>.`+(st.C<2e-6&&A.k!=='w'?' At this low concentration the water’s own ions matter too.':'')+(lim?' Ca(OH)₂ dissolves only a little, so the lab stops at about 0.020 M.':'');drawPC()}
$$('[data-k]').forEach(b=>b.onclick=()=>{A.k=b.dataset.k;A.i=0;segPick(b);aUI()});
$('#pSub').onchange=e=>{A.i=+e.target.value;aUI()};
$('#pInd').innerHTML=IND.map((x,i)=>`<option value="${i}">${x.en}</option>`).join('');$('#pInd').onchange=e=>{A.ind=+e.target.value;aUI()};
$('#pDil').onclick=()=>{A.lc=Math.max(-6,+(A.lc-1).toFixed(2));$('#pC').value=A.lc;aUI()};$('#pC').addEventListener('input',e=>{A.lc=+e.target.value;aUI()});
let PG=null;
function drawPC(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h,k}=fit(c),big=k>1;X.clearRect(0,0,w,h);const st=aState(),wide=w>620&&h>300;
 const sh=86,top=18,bh=Math.min(h-sh-top-(big?88:60),330),bw=Math.min(bh*.9,wide?w*.26:w*.42),bx=wide?Math.max(20,w*.06):16,by=top+20,lv=by+bh*.25;PG={bx,by,bw,bh};
 const ic=IND[A.ind].col(st.pH);X.fillStyle=ic[0];X.globalAlpha=ic[1];X.fillRect(bx,lv,bw,by+bh-lv);X.globalAlpha=1;
 X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx-6,by);X.lineTo(bx,by+4);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by+4);X.lineTo(bx+bw+6,by);X.stroke();
 txt(X,A.k==='w'?'water':`${sf(st.C,2)} M ${st.s[0]}`,bx+bw/2,by-6,C.ink,13,'center','alphabetic',700);const mx=bx+bw+(wide?40:14),mw=wide?118:96,mh=58,my=by+8,iln=IND[A.ind].en.toLowerCase();
 if(wide)txt(X,'+ '+iln+': '+ic[2][0],bx+bw/2,by+bh+20,C.muted,13,'center','alphabetic',500,'"IBM Plex Sans",sans-serif');
 else txt(X,'+ '+iln+': '+ic[2][0],w>480?mx+mw+12:mx,w>480?my+34:my+mh+20,C.muted,13,'left','alphabetic',500,'"IBM Plex Sans",sans-serif');X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(mx+20,my+mh);X.quadraticCurveTo(mx+10,lv-20,bx+bw*.7,lv-10);X.lineTo(bx+bw*.7,by+bh-24);X.stroke();X.fillStyle=C.muted;X.fillRect(bx+bw*.7-4,by+bh-30,8,10);
 X.fillStyle='#1F2A30';rrect(X,mx,my,mw,mh,8);X.fill();X.fillStyle='#CFE8C8';rrect(X,mx+8,my+8,mw-16,mh-24,4);X.fill();txt(X,fx(st.pH,2),mx+mw/2,my+mh-21,'#16351C',wide?24:20,'center','alphabetic',700);txt(X,'pH meter',mx+mw/2,my+mh-4,'#CFE8C8',12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 if(wide){const gx=mx+mw+40,gw=w-gx-24,yA=by+40,yB=by+150,lx=v=>gx+(Math.log10(v)+14)/14*gw;
  [[yA,'[H⁺]',st.h,C.rose],[yB,'[OH⁻]',st.oh,C.solid]].forEach(([y,l,v,col])=>{txt(X,l+' = '+sci(v,1)+' M',gx,y-12,col,14,'left','alphabetic',700);X.fillStyle=C.surface;rrect(X,gx,y,gw,18,9);X.fill();X.fillStyle=col;rrect(X,gx,y,Math.max(9,lx(v)-gx),18,9);X.fill();
   for(let e=-14;e<=0;e+=2){const x=lx(Math.pow(10,e));txt(X,'10'+sup(e),x,y+36,C.muted,12,'center')}});
  txt(X,`[H⁺] × [OH⁻] = ${sci(st.h*st.oh,1)} = Kw`,gx,by+240,C.ink,15,'left','alphabetic',600)}
 const sy=h-sh+8,sx0=24,sw=w-48,px=p=>sx0+p/14*sw;for(let i=0;i<280;i++){X.fillStyle=uiCol(i/20);X.fillRect(px(i/20),sy,sw/280+1,16)}
 for(let p=0;p<=14;p++){if(wide||p%2===0)txt(X,String(p),px(p),sy+31,C.ink,13,'center','alphabetic',600)}
 const EVS=wide?EVERY.map((e,i)=>i):[0,3,6,9,11];const EF='500 13px "IBM Plex Sans",sans-serif',ends=[];/* Present mode: each word takes the lowest row with room */
 EVS.forEach((i,j)=>{const [p,n]=EVERY[i],up=(wide?i:j)%2===0;if(big){X.font=EF;const hw=X.measureText(n).width/2;let r=0;while(ends[r]!=null&&px(p)-hw<ends[r]+8)r++;ends[r]=px(p)+hw;const y=sy-8-r*15;X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(px(p),sy);X.lineTo(px(p),y);X.stroke();txt(X,n,px(p),y-3,C.muted,13,'center','alphabetic',500,'"IBM Plex Sans",sans-serif');return}X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(px(p),sy);X.lineTo(px(p),sy-(up?8:22));X.stroke();txt(X,n,px(p),sy-(up?11:25),C.muted,wide?13:12,'center','alphabetic',500,'"IBM Plex Sans",sans-serif')});
 const xm=px(clamp(st.pH,0,14));X.fillStyle=C.ink;X.beginPath();X.moveTo(xm,sy+18);X.lineTo(xm-7,sy+30);X.lineTo(xm+7,sy+30);X.closePath();X.fill();
 txt(X,'acidic',sx0,sy+50,C.rose,13,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'neutral',px(7),sy+50,C.ok,13,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'basic',sx0+sw,sy+50,C.solid,13,'right','alphabetic',700,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 2: strong vs weak (conductivity)
   ========================================================= */
const SW={b:1,lc:-1};
$('#sB').innerHTML=ACIDS.wa.map((x,i)=>`<option value="${i}"${i===1?' selected':''}>${x[0]}, ${x[1]} (Ka = ${sci(x[2],1)})</option>`).join('');
$('#sB').onchange=e=>{SW.b=+e.target.value;sUI()};$('#sC').addEventListener('input',e=>{SW.lc=+e.target.value;sUI()});
function swState(){const C=Math.pow(10,SW.lc),hA=solveH('sa',0,C),w=ACIDS.wa[SW.b],hB=solveH('wa',w[2],C);return {C,hA,hB,w,iA:1,iB:(hB-Kw/hB)/C}}
function sUI(){const s=swState();$('#sCo').textContent=sf(s.C,2)+' M';$('#sApH').textContent=fx(pHof(s.hA),2);$('#sBl').textContent=s.w[0]+': pH';$('#sBpH').textContent=fx(pHof(s.hB),2);$('#sAi').textContent='100 %';$('#sBi').textContent=(s.iB*100<0.1?sf(s.iB*100,2):fx(s.iB*100,1))+' %';
 $('#sMsg').innerHTML=`<b>Same concentration, different strength.</b> HCl gives all its H⁺ to water: HCl + H₂O → H₃O⁺ + Cl⁻. ${s.w[0]} gives up H⁺ in only about 1 molecule in ${Math.max(2,Math.round(1/s.iB))}, so there are far fewer ions: the bulb is dimmer and the pH is higher.`;drawSC()}
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h,k:big}=fit(c);X.clearRect(0,0,w,h);const s=swState(),t=performance.now()/700;
 const half=w/2,bw=Math.min(half*.5,170),bh=Math.min(h*.36,170),by=h*(big>1?.24:.30);
 [[0,'HCl',s.C,1,'0.'],[1,s.w[0],s.C,s.iB]].forEach(([k,name,C_,ion])=>{const cx=half*k+half/2,bx=cx-bw/2,lv=by+bh*.2;
  X.fillStyle=alpha(C.fill,.15);X.fillRect(bx,lv,bw,by+bh-lv);X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
  const e1=bx+bw*.3,e2=bx+bw*.7,bulbY=by-56,glow=k===0?1:Math.sqrt(clamp(ion,0,1));X.fillStyle=C.muted;X.fillRect(e1-4,lv-30,8,by+bh-30-lv+30);X.fillRect(e2-4,lv-30,8,by+bh-30-lv+30);
  X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(e1,lv-30);X.lineTo(e1,bulbY);X.lineTo(cx-10,bulbY);X.moveTo(cx+10,bulbY);X.lineTo(e2,bulbY);X.lineTo(e2,lv-30);X.stroke();
  if(glow>0.02){const g=X.createRadialGradient(cx,bulbY-6,2,cx,bulbY-6,46*glow+10);g.addColorStop(0,`rgba(255,220,90,${.9*glow})`);g.addColorStop(1,'rgba(255,220,90,0)');X.fillStyle=g;X.beginPath();X.arc(cx,bulbY-6,46*glow+10,0,7);X.fill()}
  X.fillStyle=glow>0.05?`rgb(255,${200+Math.round(40*glow)},${80+Math.round(60*glow)})`:C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.arc(cx,bulbY-8,12,0,7);X.fill();X.stroke();
  txt(X,`${sf(C_,2)} M ${name}`,cx,by+bh+20,C.ink,14,'center','alphabetic',700);txt(X,k===0?'strong: bright bulb':ion>0.3?'weak but fairly ionised':'weak: dim bulb',cx,by+bh+38,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
  const zx=cx,zy=by+bh+50+Math.min(64,(h-by-bh-60)/2),zr=Math.min(60,(h-by-bh-66)/2,bw*.5);if(zr>26){X.fillStyle=C.surface;X.strokeStyle=C.line;X.lineWidth=2;X.beginPath();X.arc(zx,zy,zr,0,7);X.fill();X.stroke();
   const N=24,ni=k===0?N:Math.round(N*ion);for(let i=0;i<N;i++){const a=i*2.39996,r=zr*.82*Math.sqrt((i+.5)/N),px=zx+Math.cos(a+t*.2)*r,py=zy+Math.sin(a+t*.2)*r;
    if(i<ni){X.fillStyle=C.rose;X.beginPath();X.arc(px-4,py,3.5,0,7);X.fill();X.fillStyle=C.solid;X.beginPath();X.arc(px+4,py,3.5,0,7);X.fill()}else{X.fillStyle=C.brass;X.beginPath();X.ellipse(px,py,6,4,0,0,7);X.fill()}}
   txt(X,k===0?'all ions':`${ni} of ${N} ionised`,zx,zy+zr+16,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}});
 txt(X,'● H₃O⁺   ● anion   ⬮ un-ionised molecule',w/2,h-6,C.muted,13,'center','alphabetic',500,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 3: buffers and salts
   ========================================================= */
/* pKa = −log Ka, from the same Ka and Kb values as tab 1 (NH₄⁺ and C₂H₅NH₃⁺: pKa = 14.00 − pKb) */
const pK=K=>-Math.log10(K),BUF=[['HF / F⁻',pK(6.3e-4)],['CH₃COOH / CH₃COO⁻',pK(1.8e-5)],['H₂CO₃ / HCO₃⁻',pK(4.5e-7)],['H₂PO₄⁻ / HPO₄²⁻',7.21],['NH₄⁺ / NH₃',14-pK(1.8e-5)],['C₂H₅NH₃⁺ / C₂H₅NH₂',14-pK(5.0e-4)]];
const SALTS=[['NaCl','sodium chloride','w',0,'strong acid HCl + strong base NaOH: neither ion reacts with water.'],['NaNO₃','sodium nitrate','w',0,'strong acid HNO₃ + strong base NaOH: neutral.'],['NH₄Cl','ammonium chloride','wa',Kw/1.8e-5,'weak base NH₃ + strong acid HCl: NH₄⁺ gives H⁺ to water, NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺.'],['NH₄NO₃','ammonium nitrate','wa',Kw/1.8e-5,'weak base NH₃ + strong acid HNO₃: NH₄⁺ makes it acidic.'],['KF','potassium fluoride','wb',Kw/6.3e-4,'weak acid HF + strong base KOH: F⁻ takes H⁺ from water, F⁻ + H₂O ⇌ HF + OH⁻.'],['CH₃COONa','sodium ethanoate (acetate)','wb',Kw/1.8e-5,'weak acid CH₃COOH + strong base NaOH: CH₃COO⁻ makes it basic.'],['Na₂CO₃','sodium carbonate','wb',Kw/4.7e-11,'weak acid HCO₃⁻ + strong base: CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻, quite basic.']];
const B={mode:'buf',sys:1,na:0,nb:0,pts:[],salt:2,drop:null};
const V0=0.100,n0=0.010,dn=0.001,dv=0.001;
function waterPH(){const net=B.na-B.nb,V=V0+(B.pts.length)*dv;if(Math.abs(net)<1e-12)return 7;const c=Math.abs(net)/V,x=c/2+Math.sqrt(c*c/4+Kw);return net>0?pHof(x):14-pHof(x)}
function bufPH(){const pKa=BUF[B.sys][1],V=V0+B.pts.length*dv,HA=n0+B.na-B.nb,Am=n0-B.na+B.nb;if(Am<=1e-9){const ex_=-Am,c=ex_/V;return ex_<1e-9?pKa-2.5:pHof(c/2+Math.sqrt(c*c/4+Kw))}if(HA<=1e-9){const c=-HA/V;return HA>-1e-9?pKa+2.5:14-pHof(c/2+Math.sqrt(c*c/4+Kw))}return pKa+Math.log10(Am/HA)}
function bDrop(sign){if(B.pts.length>=24)return;if(sign>0)B.na+=dn;else B.nb+=dn;B.pts.push([waterPH(),bufPH(),sign]);B.drop={t:performance.now(),s:sign};bUI()}
function bUI(){$('#bBufP').hidden=B.mode!=='buf';$('#bSaltP').hidden=B.mode!=='salt';$('#bBtns').hidden=B.mode!=='buf';
 if(B.mode==='buf'){const w_=B.pts.length?B.pts[B.pts.length-1][0]:7,b_=B.pts.length?B.pts[B.pts.length-1][1]:BUF[B.sys][1];$('#bW').textContent=fx(w_,2);$('#bB').textContent=fx(b_,2);
  const HA=n0+B.na-B.nb,Am=n0-B.na+B.nb;$('#bMsg').innerHTML=!B.pts.length?`Both start here: water at pH 7.00, the buffer at pH ${fx(BUF[B.sys][1],2)}. Add drops and compare.`:(Am<=1e-9||HA<=1e-9)?'<b>The buffer is used up.</b> Its weak acid or conjugate base has all reacted, so now the pH changes as fast as in water (buffer capacity).':`<b>The buffer resists the change.</b> Added H⁺ reacts with the conjugate base (A⁻ + H⁺ → HA) and added OH⁻ reacts with the weak acid (HA + OH⁻ → A⁻ + H₂O). Water has nothing to stop the change.`}
 else{const s=SALTS[B.salt],h=s[2]==='w'?1e-7:solveH(s[2],s[3],0.10),p=pHof(h),col=btb(p);$('#bSpH').textContent=fx(p,2);$('#bScol').textContent=col[1];$('#bSMsg').innerHTML=`<b>${s[0]} is ${p<6.95?'acidic':p>7.05?'basic':'neutral'}.</b> It comes from a ${s[4]}`}drawBC()}
$$('[data-bm]').forEach(b=>b.onclick=()=>{B.mode=b.dataset.bm;segPick(b);bUI()});
$('#bSys').innerHTML=BUF.map((x,i)=>`<option value="${i}"${i===1?' selected':''}>${x[0]} (pKa ${fx(x[1],2)})</option>`).join('');$('#bSys').onchange=e=>{B.sys=+e.target.value;B.na=B.nb=0;B.pts=[];bUI()};
$('#bSalt').innerHTML=SALTS.map((x,i)=>`<option value="${i}"${i===2?' selected':''}>${x[0]}, ${x[1]}</option>`).join('');$('#bSalt').onchange=e=>{B.salt=+e.target.value;bUI()};
$('#bAcid').onclick=()=>bDrop(1);$('#bBase').onclick=()=>bDrop(-1);$('#bReset').onclick=()=>{B.na=B.nb=0;B.pts=[];bUI()};
function beaker(X,bx,by,bw,bh,col,lab,sub){const lv=by+bh*.22;X.fillStyle=col;X.globalAlpha=.85;X.fillRect(bx,lv,bw,by+bh-lv);X.globalAlpha=1;X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();txt(X,lab,bx+bw/2,by+bh+18,C.ink,14,'center','alphabetic',700);if(sub)txt(X,sub,bx+bw/2,by+bh+36,C.muted,13,'center','alphabetic',600)}
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const wide=w>640;
 if(B.mode==='salt'){const n=SALTS.length,tw=Math.min(54,(w-40)/n*.6),gap=(w-40)/n,th=Math.min(h*.5,200),ty=h*.18;SALTS.forEach((s,i)=>{const x=20+gap*i+gap/2-tw/2,hh=s[2]==='w'?1e-7:solveH(s[2],s[3],0.10),p=pHof(hh),me=i===B.salt;
   X.fillStyle=btb(p)[0];X.globalAlpha=.9;rrect(X,x,ty+th*.25,tw,th*.75,tw/2);X.fill();X.globalAlpha=1;X.strokeStyle=me?C.accent:C.ink;X.lineWidth=me?4:2;X.beginPath();X.moveTo(x,ty);X.lineTo(x,ty+th-tw/2);X.arc(x+tw/2,ty+th-tw/2,tw/2,Math.PI,0,true);X.lineTo(x+tw,ty);X.stroke();
   txt(X,s[0],x+tw/2,ty+th+20,me?C.accent:C.ink,wide?14:12,'center','alphabetic',700);txt(X,'pH '+fx(p,1),x+tw/2,ty+th+38,C.muted,wide?13:12,'center','alphabetic',600)});
  txt(X,wide?'0.10 M salt solutions + bromothymol blue (yellow below pH 6.0, green 6.0–7.6, blue above 7.6)':'0.10 M salts + bromothymol blue',w/2,ty-14,C.muted,13,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');return}
 const bw=Math.min(wide?w*.14:w*.24,140),bh=wide?Math.min(h*.45,220):Math.max(50,h*.26),by=wide?60:34,b1=wide?24:w*.1,b2=b1+bw+(wide?40:w*.2);
 const last=B.pts[B.pts.length-1],pw_=last?last[0]:7,pb_=last?last[1]:BUF[B.sys][1];
 beaker(X,b1,by,bw,bh,uiCol(pw_),'water','pH '+fx(pw_,2));beaker(X,b2,by,bw,bh,uiCol(pb_),'buffer','pH '+fx(pb_,2));
 if(B.drop&&performance.now()-B.drop.t<700){const k=(performance.now()-B.drop.t)/700;[b1,b2].forEach(x=>{X.fillStyle=B.drop.s>0?C.rose:C.solid;X.beginPath();X.arc(x+bw/2,by-30+k*(bh*.22+30),5,0,7);X.fill()});txt(X,B.drop.s>0?'+ HCl':'+ NaOH',b2+bw+8,by-20,B.drop.s>0?C.rose:C.solid,12,'left','alphabetic',700)}
 const gx=wide?b2+bw+60:20,gy=wide?20:by+bh+48,gw=w-gx-20,gh=wide?h-56:h-gy-34;if(gh<60)return;const L=gx+32,pw=gw-32,sx=k=>L+k/24*pw,sy=p=>gy+gh-p/14*gh;
 for(let p=0;p<=14;p+=gh<140?7:2){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(p));X.lineTo(L+pw,sy(p));X.stroke();txt(X,String(p),L-6,sy(p)+4,C.muted,13,'right')}
 for(let k=0;k<=24;k+=4)txt(X,String(k),sx(k),gy+gh+16,C.muted,13,'center');X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,gy);X.lineTo(L,gy+gh);X.lineTo(L+pw,gy+gh);X.stroke();
 txt(X,'pH',gx,gy-10,C.ink,13,'left','alphabetic',600);txt(X,'drops added',L+pw,gy+gh+30,C.ink,13,'right','alphabetic',600);
 const ser=(idx,col,p0)=>{X.strokeStyle=col;X.lineWidth=2.5;X.beginPath();X.moveTo(sx(0),sy(p0));B.pts.forEach((p,k)=>X.lineTo(sx(k+1),sy(p[idx])));X.stroke();X.fillStyle=col;B.pts.forEach((p,k)=>{X.beginPath();X.arc(sx(k+1),sy(p[idx]),3.5,0,7);X.fill()})};
 ser(0,C.muted,7);ser(1,C.accent,BUF[B.sys][1]);txt(X,'water',L+pw,gy+12,C.muted,13,'right','alphabetic',700);txt(X,'buffer',L+pw,gy+30,C.accent,13,'right','alphabetic',700)}

/* =========================================================
   EXERCISE
   ========================================================= */
const EXEG=[{k:'ph',v:{giv:'H',val:'1.0e-5'},s:'The [H⁺] in a cup of coffee is 1.0 × 10⁻⁵ M. What are [OH⁻], the pH and the pOH? Is the coffee acidic, basic or neutral?'},
 {k:'conc',v:{giv:'pH',val:'7.40'},s:'The pH of human blood is 7.40. What are [H⁺] and [OH⁻]?'},
 {k:'ka',v:{C:'0.100',pH:'2.38'},s:'A 0.100 M solution of methanoic (formic) acid, HCOOH, has a pH of 2.38. What is Ka?'},
 {k:'ph',v:{giv:'sa',val:'0.050'},s:'What is the pH of 0.050 M hydrochloric acid?'},
 {k:'ph',v:{giv:'sb',val:'0.010',n:'2'},s:'What is the pH of 0.010 M calcium hydroxide, Ca(OH)₂?'},
 {k:'conc',v:{giv:'pOH',val:'4.20'},s:'A cleaning solution has pOH 4.20. Find [OH⁻], [H⁺] and the pH.'}];
let exk='ph';const ex={v:{},story:null};
function exBuild(){const v=ex.v;let h='';const sel=(k,o)=>`<select data-v="${k}">${o.map(([a,b])=>`<option value="${a}"${String(v[k])===String(a)?' selected':''}>${b}</option>`).join('')}</select>`,inp=(k,l)=>`<label>${l}<input data-v="${k}" inputmode="decimal" autocomplete="off" value="${v[k]??''}"></label>`;
 if(exk==='ph'){h=`<label>You know${sel('giv',[['H','[H⁺] (M)'],['OH','[OH⁻] (M)'],['sa','strong acid concentration (M)'],['sb','strong base concentration (M)']])}</label>`+inp('val','Value (e.g. 1.0e-5)');if(v.giv==='sb')h+=`<label>OH⁻ per unit${sel('n',[['1','1 (NaOH, KOH)'],['2','2 (Ca(OH)₂, Ba(OH)₂)']])}</label>`}
 if(exk==='conc')h=`<label>You know${sel('giv',[['pH','pH'],['pOH','pOH']])}</label>`+inp('val','Value');
 if(exk==='ka')h=inp('C','Acid concentration (M)')+inp('pH','pH of the solution');
 $('#exF').innerHTML=h;$$('#exF [data-v]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ex.v[i.dataset.v]=i.value;ex.story=null;if(i.tagName==='SELECT')exBuild();else exUpdate()}));exUpdate()}
function exSolve(){const v=ex.v,bad=[];let r=null;
 if(exk==='ph'){const x=num(v.val);if(!(x>0&&x<=20))bad.push('val');else{let H;if(v.giv==='H'||v.giv==='sa')H=x;else{const oh=x*(v.giv==='sb'?(+v.n||1):1);H=Kw/oh}r={H,OH:Kw/H,pH:pHof(H),x}}}
 if(exk==='conc'){const x=num(v.val);if(!(x>=-1&&x<=15)||String(v.val).trim()==='')bad.push('val');else{const pH=v.giv==='pH'?x:14-x;r={pH,H:Math.pow(10,-pH),OH:Math.pow(10,pH-14),x}}}
 if(exk==='ka'){const Cc=num(v.C),p=num(v.pH);if(!(Cc>0))bad.push('C');if(!(p>0&&p<7))bad.push('pH');if(!bad.length){const H=Math.pow(10,-p);if(H>=Cc)bad.push('pH');else r={C:Cc,pH:p,H,Ka:H*H/(Cc-H)}}}
 $$('#exF [data-v]').forEach(i=>i.toggleAttribute('aria-invalid',bad.includes(i.dataset.v)));return r}
const nat=p=>p<6.995?'acidic':p>7.005?'basic':'neutral';
function exUpdate(){const r=exSolve();if(!r){$('#exMsg').textContent='Type a number in the red box (concentrations like 1.0e-5 or 1.0×10^-5).';$('#exText').innerHTML='';return null}$('#exMsg').textContent='Ready. Press “Solve it in the lab” to work through it.';
 if(ex.story){$('#exText').innerHTML=ex.story;return r}const v=ex.v;
 $('#exText').innerHTML=exk==='ph'?({H:`[H⁺] = ${sci(r.x,1)} M.`,OH:`[OH⁻] = ${sci(r.x,1)} M.`,sa:`A strong acid has a concentration of ${v.val} M.`,sb:`A strong base (${v.n==='2'?'2 OH⁻':'1 OH⁻'} per unit) has a concentration of ${v.val} M.`}[v.giv])+' Find [H⁺], [OH⁻], pH and pOH.':exk==='conc'?`A solution has ${v.giv} = ${v.val}. Find [H⁺] and [OH⁻].`:`A ${v.C} M weak acid has pH ${v.pH}. Find Ka.`;return r}
function setExK(k,eg){exk=k;segPick($(`[data-exk="${k}"]`));const d=eg||EXEG.find(e=>e.k===k);ex.v={...d.v};ex.story=d.s;exBuild()}
$$('[data-exk]').forEach(b=>b.onclick=()=>setExK(b.dataset.exk));let egi=1;$('#exEg').onclick=()=>{const e=EXEG[egi++%EXEG.length];setExK(e.k,e)};
$('#exSolve').onclick=()=>{const r=exUpdate();if(!r){$('#exMsg').textContent='Fix the red box first.';return}tourGo(exSteps(r))};
function labSet(k,i,C){go('ph');A.k=k;A.i=i;A.lc=Math.log10(C);segPick($(`[data-k="${k}"]`));$('#pC').value=A.lc;aUI()}
function exSteps(r){const v=ex.v,S=[];
 if(exk==='ka'){S.push({title:'Solve it in the lab',html:'<p>For a weak acid HA ⇌ H⁺ + A⁻:</p>'+calc('Ka = [H⁺][A⁻] ÷ [HA]')+'<p>The pH tells us [H⁺], and [A⁻] = [H⁺].</p>'});
  S.push({title:'1 · [H⁺] from the pH',html:calc(`[H⁺] = 10^−pH = 10^−${v.pH}\n[H⁺] = ${sci(r.H,2)} M = [A⁻]`)});
  S.push({title:'2 · [HA] at equilibrium',html:calc(`[HA] = ${v.C} − ${sci(r.H,2)}\n[HA] = ${sf(r.C-r.H,3)} M`)+'<p>Only a little of the acid ionised.</p>'});
  S.push({title:'3 · Ka',html:calc(`Ka = (${sci(r.H,2)})² ÷ ${sf(r.C-r.H,3)}\nKa = ${sci(r.Ka,1)}`)});
  const m=ACIDS.wa.findIndex(a=>Math.abs(Math.log10(a[2]/r.Ka))<0.08);if(m>=0&&r.C<=1&&r.C>=1e-6)S.push({el:'#rpH',title:'Check in the lab',html:`<p>Ka = ${sci(ACIDS.wa[m][2],1)} is ${ACIDS.wa[m][1]}. The lab makes ${v.C} M of it: the pH meter should read about ${v.pH}.</p>`,onShow:()=>labSet('wa',m,r.C)});
  S.push({title:'Your answer',html:calc(`Ka = ${sci(r.Ka,1)}`)+`<p>Ka is small, so the acid is weak (only ${fx(r.H/r.C*100,1)} % ionised).</p>`});return S}
 if(exk==='conc'){S.push({title:'Solve it in the lab',html:calc('pH = −log[H⁺]      [H⁺] = 10^−pH\npH + pOH = 14.00  [H⁺][OH⁻] = 1.0 × 10⁻¹⁴')});
  if(v.giv==='pOH')S.push({title:'1 · pH',html:calc(`pH = 14.00 − ${v.val} = ${fx(r.pH,2)}`)});
  S.push({title:(v.giv==='pOH'?'2':'1')+' · [H⁺]',html:calc(`[H⁺] = 10^−${fx(r.pH,2)} = ${sci(r.H,1)} M`)});
  S.push({title:(v.giv==='pOH'?'3':'2')+' · [OH⁻]',html:calc(`[OH⁻] = 1.0 × 10⁻¹⁴ ÷ ${sci(r.H,1)}\n[OH⁻] = ${sci(r.OH,1)} M`)});
  if(r.pH<=6&&r.pH>=0)S.push({el:'#rH',title:'In the lab',html:`<p>The lab makes HCl with [H⁺] = ${sci(r.H,1)} M.</p>`,onShow:()=>labSet('sa',0,r.H)});else if(r.pH>=8&&r.pH<=14)S.push({el:'#rOH',title:'In the lab',html:`<p>The lab makes NaOH with [OH⁻] = ${sci(r.OH,1)} M.</p>`,onShow:()=>labSet('sb',0,r.OH)});
  S.push({title:'Your answer',html:calc(`[H⁺] = ${sci(r.H,1)} M\n[OH⁻] = ${sci(r.OH,1)} M`)+`<p>The solution is ${nat(r.pH)}.</p>`});return S}
 S.push({title:'Solve it in the lab',html:calc('[H⁺][OH⁻] = 1.0 × 10⁻¹⁴\npH = −log[H⁺]    pOH = −log[OH⁻]\npH + pOH = 14.00')});
 if(v.giv==='sa')S.push({title:'1 · [H⁺]',html:`<p>A strong acid ionises completely, so [H⁺] = its concentration.</p>`+calc(`[H⁺] = ${sci(r.H,1)} M`)});
 if(v.giv==='sb')S.push({title:'1 · [OH⁻]',html:`<p>A strong base dissociates completely${v.n==='2'?' and each unit gives 2 OH⁻':''}.</p>`+calc(`[OH⁻] = ${v.n==='2'?'2 × ':''}${v.val} = ${sci(r.OH,1)} M`)});
 if(v.giv==='H'||v.giv==='sa')S.push({title:'[OH⁻] from Kw',html:calc(`[OH⁻] = 1.0 × 10⁻¹⁴ ÷ ${sci(r.H,1)}\n[OH⁻] = ${sci(r.OH,1)} M`)});else S.push({title:'[H⁺] from Kw',html:calc(`[H⁺] = 1.0 × 10⁻¹⁴ ÷ ${sci(r.OH,1)}\n[H⁺] = ${sci(r.H,1)} M`)});
 S.push({title:'pH and pOH',html:calc(`pH = −log(${sci(r.H,1)}) = ${fx(r.pH,2)}\npOH = 14.00 − ${fx(r.pH,2)} = ${fx(14-r.pH,2)}`)});
 const inA=r.H>=1e-6&&r.H<=1,inB=r.OH>=1e-6&&r.OH<=1;if(r.pH<7&&inA)S.push({el:'#rpH',title:'Check in the lab',html:`<p>The lab makes HCl with [H⁺] = ${sci(r.H,1)} M. Read the pH meter.</p>`,onShow:()=>labSet('sa',0,r.H)});else if(r.pH>7&&inB)S.push({el:'#rpH',title:'Check in the lab',html:`<p>The lab makes NaOH with [OH⁻] = ${sci(r.OH,1)} M. Read the pH meter.</p>`,onShow:()=>labSet('sb',0,r.OH)});
 S.push({title:'Your answer',html:calc(`[H⁺] = ${sci(r.H,1)} M   [OH⁻] = ${sci(r.OH,1)} M\npH = ${fx(r.pH,2)}        pOH = ${fx(14-r.pH,2)}`)+`<p>pH ${r.pH<7?'below':r.pH>7?'above':'equal to'} 7: ${nat(r.pH)}.</p>`});return S}

/* =========================================================
   CHALLENGE
   ========================================================= */
const GEN=[
 ()=>{const e=rint(1,6),m=pick([1,2,5]),H=m*Math.pow(10,-e-1)*10,p=pHof(H);return [`What is the pH of ${sci(H,1)} M HCl?`,uniq(p,[14-p,-Math.log(H),H*10],'',x=>fx(x,2)),0,`HCl is strong: [H⁺] = ${sci(H,1)} M, pH = −log(${sci(H,1)}) = ${fx(p,2)}.`]},
 ()=>{const e=rint(2,12),H=Math.pow(10,-e);return [`[H⁺] = ${sci(H,1)} M. What is [OH⁻]?`,[sci(Kw/H,1)+' M',sci(H,1)+' M',sci(14*H,1)+' M',sci(Math.pow(10,-(14+e)),1)+' M'],0,`[OH⁻] = 1.0 × 10⁻¹⁴ ÷ ${sci(H,1)} = ${sci(Kw/H,1)} M.`]},
 ()=>{const p=rint(15,125)/10;return [`A solution has pH ${fx(p,1)}. What is its pOH?`,uniq(14-p,[p,7-p+7.5,14+p],'',x=>fx(x,1)),0,`pOH = 14.00 − ${fx(p,1)} = ${fx(14-p,1)}.`]},
 ()=>{const c=pick([0.1,0.05,0.01,0.001]),n=pick([1,2]),oh=c*n,p=14-pHof(oh);return [`What is the pH of ${c} M ${n===1?'NaOH':'Ca(OH)₂'}?`,uniq(p,[pHof(oh),14-pHof(c*(3-n)),14-pHof(c)+1.5],'',x=>fx(x,2)),0,`[OH⁻] = ${n===2?'2 × ':''}${c} = ${sf(oh)} M, pOH = ${fx(pHof(oh),2)}, pH = ${fx(p,2)}.`]},
 ()=>{const a=pick(ACIDS.wa),b=pick(ACIDS.wa.filter(x=>x!==a));const s=a[2]>b[2]?a:b,wk=s===a?b:a;return [`Which is the stronger acid: ${a[0]} (Ka = ${sci(a[2],1)}) or ${b[0]} (Ka = ${sci(b[2],1)})?`,[s[0],wk[0],'They are equally strong','Ka does not tell you'],0,`The larger Ka (${sci(s[2],1)}) means more of the acid ionises.`]},
 ()=>{const q=pick([['HF','F⁻'],['NH₄⁺','NH₃'],['H₂O','OH⁻'],['H₂CO₃','HCO₃⁻'],['CH₃COOH','CH₃COO⁻'],['H₃O⁺','H₂O']]);return [`What is the conjugate base of ${q[0]}?`,[q[1],...['H⁺','OH⁻','H₃O⁺','H₂O'].filter(x=>x!==q[1]&&x!==q[0])].slice(0,4),0,`Remove one H⁺ from ${q[0]}: ${q[1]}.`]},
 ()=>{const s=pick(SALTS),p=pHof(s[2]==='w'?1e-7:solveH(s[2],s[3],0.1)),n=nat(p);return [`Is a solution of ${s[0]} acidic, basic or neutral?`,[n,...['acidic','basic','neutral'].filter(x=>x!==n),'It depends on the indicator'],0,`It comes from a ${s[4]}`]},
 ()=>pick([
  ['Which acid is strong?',['HNO₃','HF','CH₃COOH','H₂CO₃'],0,'The strong acids include HCl, HBr, HI, HClO₄, HNO₃ and H₂SO₄. The others ionise only partly.'],
  ['In NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, water acts as…',['a Brønsted–Lowry acid','a Brønsted–Lowry base','a salt','a Lewis base'],0,'Water gives H⁺ to NH₃. Water is amphoteric: it can also act as a base.'],
  ['A Lewis acid is…',['an electron-pair acceptor','an electron-pair donor','an H⁺ acceptor','an OH⁻ donor'],0,'The Lewis model is the widest: BF₃ accepts a lone pair from NH₃.'],
  ['0.10 M HCl and 0.10 M CH₃COOH are tested with a conductivity bulb. Why is HCl brighter?',['HCl ionises completely, so it has more ions','HCl is more concentrated','CH₃COOH has no ions at all','Acetic acid is a base'],0,'Same concentration, but only about 1 % of acetic acid molecules ionise.'],
  ['A buffer is made of…',['a weak acid and its conjugate base','a strong acid and a strong base','pure water and salt','a strong acid and its conjugate base'],0,'The weak acid uses up added OH⁻ and the conjugate base uses up added H⁺.'],
  ['How many times more H⁺ does pH 3 have than pH 5?',['100','2','10','1000'],0,'Each pH unit is a factor of 10: 10 × 10 = 100.'],
  ['Which salt solution turns bromothymol blue yellow?',['NH₄Cl','NaCl','KF','Na₂CO₃'],0,'NH₄Cl is acidic (pH about 5.1); bromothymol blue is yellow below pH 6.']])];

/* =========================================================
   DRAW, ANIMATE, START
   ========================================================= */
function drawAll(){if(!C.ink)readColors();if(tab==='beaker'){if(!window.__ib)window.__ib=SimKit.mount($('#p-beaker'),IB_SPEC);window.__ib.setActive(true)}else if(window.__ib)window.__ib.setActive(false);if(tab==='ph')drawPC();if(tab==='str')drawSC();if(tab==='buf')drawBC()}
addEventListener('resize',drawAll);
function loop(t){if(t-(loop.p||0)>50){loop.p=t;if(tab==='str')drawSC();if(tab==='buf'&&B.drop&&t-B.drop.t<800)drawBC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'ph',wrap:$('#pc').parentElement,stage:$('#pc'),bar:$('#pBar'),max:3,parts:()=>{const G=PG;if(!G)return [];const c=boxIn($('#pc'));return [
 {id:'beaker',name:'Universal indicator',what:'A mixture of indicators that changes colour across the whole pH range: red (acidic) through green (neutral) to violet (basic).',hint:'The coloured liquid.',q:'What shows the pH by colour?',x:G.bx+G.bw/2,y:G.by+G.bh*.6,boxes:[[G.bx,G.by+G.bh*.25,G.bx+G.bw,G.by+G.bh]]},
 {id:'meter',name:'pH meter',what:'Measures the pH exactly with a glass electrode, to two decimal places.',hint:'The box with the number.',q:'What measures the pH exactly?',x:G.bx+G.bw+70,y:G.by+30,boxes:[[G.bx+G.bw+10,G.by,G.bx+G.bw+170,G.by+70]]},
 {id:'scale',name:'pH scale',what:'0 to 14 at 25 °C. Below 7 acidic, 7 neutral, above 7 basic. Each step is ×10 in [H⁺].',hint:'The coloured strip at the bottom.',q:'Where is the pH scale?',x:c.width/2,y:c.height-62,boxes:[[20,c.height-70,c.width-20,c.height-30]]}]}})}
readColors();aUI();sUI();bUI();setExK('ph');nextQ();themeLabel();requestAnimationFrame(loop);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={beaker:{sub:[7,8.6,-7.5],conc:(s,P)=>[4.2,6,4,'>'],ind:()=>IBK.card}};
