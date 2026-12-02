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
const sciS=(v,d=1)=>sci(v,d);
const EVERY=[[1.5,'stomach acid'],[2.3,'lemon juice'],[2.9,'vinegar'],[5.0,'coffee'],[6.5,'milk'],[7.0,'pure water'],[7.4,'blood'],[8.1,'seawater'],[8.3,'baking soda'],[10.5,'milk of magnesia'],[11.6,'ammonia cleaner'],[12.6,'bleach']];

/* =========================================================
   TAB 1: pH scale
   ========================================================= */
const A={k:'sa',i:0,lc:-1};
function aSub(){return A.k==='w'?null:ACIDS[A.k][A.i]}
function aState(){const s=aSub(),C=A.k==='w'?0:Math.pow(10,A.lc),h=solveH(A.k,s?s[2]:0,C,s&&s[3]||1),oh=Kw/h;let ion=null;if(A.k==='wa')ion=(h-oh)/C;if(A.k==='wb')ion=(oh-h)/C;if(A.k==='sa'||A.k==='sb')ion=1;return {s,C,h,oh,pH:pHof(h),ion}}
function aUI(){const st=aState(),s=st.s;$('#pSubF').hidden=A.k==='w';$('#pCF').hidden=A.k==='w';
 if(A.k!=='w'){$('#pSub').innerHTML=ACIDS[A.k].map((x,i)=>`<option value="${i}"${i===A.i?' selected':''}>${x[0]}, ${x[1]}${x[2]?` (K${A.k==='wa'?'a':'b'} = ${sci(x[2],1)})`:''}</option>`).join('');$('#pCo').textContent=sf(st.C,2)+' M'}
 $('#rpH').textContent=fx(st.pH,2);$('#rpOH').textContent=fx(14-st.pH,2);$('#rH').textContent=sci(st.h,1)+' M';$('#rOH').textContent=sci(st.oh,1)+' M';$('#rKw').textContent=sci(st.h*st.oh,1);
 $('#rIon').textContent=st.ion==null?'–':st.ion>=0.995?'100 %':(st.ion*100<0.1?sf(st.ion*100,2):fx(st.ion*100,1))+' %';
 const nat=st.pH<6.995?'acidic':st.pH>7.005?'basic':'neutral';
 $('#pMsg').innerHTML=A.k==='w'?'<b>Pure water is neutral:</b> a few water molecules ionise, H₂O + H₂O ⇌ H₃O⁺ + OH⁻, so [H⁺] = [OH⁻] = 1.0 × 10⁻⁷ M.'
  :`<b>${s[0]} is ${A.k[0]==='s'?'strong':'weak'}:</b> ${A.k==='sa'?`it ionises completely, so [H⁺] = ${sf(st.C,2)} M.`:A.k==='sb'?`it dissociates completely${s[3]===2?', giving 2 OH⁻ per unit':''}, so [OH⁻] = ${sf(st.C*(s[3]||1),2)} M.`:A.k==='wa'?`only ${fx(st.ion*100,st.ion<.01?2:1)} % of its molecules give up H⁺.`:`only ${fx(st.ion*100,st.ion<.01?2:1)} % of its molecules take H⁺ from water.`} The solution is <b>${nat}</b>.`+(st.C<2e-6&&A.k!=='w'?' At this low concentration the water’s own ions matter too.':'');drawPC()}
$$('[data-k]').forEach(b=>b.onclick=()=>{A.k=b.dataset.k;A.i=0;segPick(b);aUI()});
$('#pSub').onchange=e=>{A.i=+e.target.value;aUI()};$('#pC').addEventListener('input',e=>{A.lc=+e.target.value;aUI()});
let PG=null;
function drawPC(){const c=$('#pc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const st=aState(),wide=w>620;
 const sh=74,top=18,bh=Math.min(h-sh-top-60,330),bw=Math.min(bh*.9,wide?w*.26:w*.42),bx=wide?Math.max(20,w*.06):16,by=top+20,lv=by+bh*.25;PG={bx,by,bw,bh};
 X.fillStyle=uiCol(st.pH);X.globalAlpha=.85;X.fillRect(bx,lv,bw,by+bh-lv);X.globalAlpha=1;
 X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx-6,by);X.lineTo(bx,by+4);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by+4);X.lineTo(bx+bw+6,by);X.stroke();
 txt(X,A.k==='w'?'water':`${sf(st.C,2)} M ${st.s[0]}`,bx+bw/2,by-6,C.ink,13,'center','alphabetic',700);txt(X,'+ universal indicator',bx+bw/2,by+bh+18,C.muted,11,'center','alphabetic',500,'"IBM Plex Sans",sans-serif');
 const mx=bx+bw+(wide?40:14),mw=wide?118:96,mh=58,my=by+8;X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(mx+20,my+mh);X.quadraticCurveTo(mx+10,lv-20,bx+bw*.7,lv-10);X.lineTo(bx+bw*.7,by+bh-24);X.stroke();X.fillStyle=C.muted;X.fillRect(bx+bw*.7-4,by+bh-30,8,10);
 X.fillStyle=C.ink;rrect(X,mx,my,mw,mh,8);X.fill();X.fillStyle='#CFE8C8';rrect(X,mx+8,my+8,mw-16,mh-24,4);X.fill();txt(X,fx(st.pH,2),mx+mw/2,my+mh-21,'#16351C',wide?24:20,'center','alphabetic',700);txt(X,'pH meter',mx+mw/2,my+mh-4,'#CFE8C8',10,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
 if(wide){const gx=mx+mw+40,gw=w-gx-24,yA=by+40,yB=by+150,lx=v=>gx+(Math.log10(v)+14)/14*gw;
  [[yA,'[H⁺]',st.h,C.rose],[yB,'[OH⁻]',st.oh,C.solid]].forEach(([y,l,v,col])=>{txt(X,l+' = '+sci(v,1)+' M',gx,y-12,col,14,'left','alphabetic',700);X.fillStyle=C.surface;rrect(X,gx,y,gw,18,9);X.fill();X.fillStyle=col;rrect(X,gx,y,Math.max(9,lx(v)-gx),18,9);X.fill();
   for(let e=-14;e<=0;e+=2){const x=lx(Math.pow(10,e));txt(X,'10'+sup(e),x,y+34,C.muted,10,'center')}});
  txt(X,`[H⁺] × [OH⁻] = ${sci(st.h*st.oh,1)} = Kw`,gx,by+240,C.ink,15,'left','alphabetic',600)}
 const sy=h-sh+8,sx0=24,sw=w-48,px=p=>sx0+p/14*sw;for(let i=0;i<280;i++){X.fillStyle=uiCol(i/20);X.fillRect(px(i/20),sy,sw/280+1,16)}
 for(let p=0;p<=14;p++){txt(X,String(p),px(p),sy+30,C.ink,11,'center','alphabetic',600)}
 EVERY.forEach(([p,n],i)=>{if(!wide&&i%2)return;const up=i%2===0;X.strokeStyle=C.muted;X.lineWidth=1;X.beginPath();X.moveTo(px(p),sy);X.lineTo(px(p),sy-(up?8:20));X.stroke();txt(X,n,px(p),sy-(up?11:23),C.muted,wide?10.5:9.5,'center','alphabetic',500,'"IBM Plex Sans",sans-serif')});
 const xm=px(clamp(st.pH,0,14));X.fillStyle=C.ink;X.beginPath();X.moveTo(xm,sy+18);X.lineTo(xm-7,sy+30);X.lineTo(xm+7,sy+30);X.closePath();X.fill();
 txt(X,'acidic',sx0,sy+46,C.rose,11,'left','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'neutral',px(7),sy+46,C.ok,11,'center','alphabetic',700,'"IBM Plex Sans",sans-serif');txt(X,'basic',sx0+sw,sy+46,C.solid,11,'right','alphabetic',700,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 2: strong vs weak (conductivity)
   ========================================================= */
const SW={b:1,lc:-1};
$('#sB').innerHTML=ACIDS.wa.map((x,i)=>`<option value="${i}"${i===1?' selected':''}>${x[0]}, ${x[1]} (Ka = ${sci(x[2],1)})</option>`).join('');
$('#sB').onchange=e=>{SW.b=+e.target.value;sUI()};$('#sC').addEventListener('input',e=>{SW.lc=+e.target.value;sUI()});
function swState(){const C=Math.pow(10,SW.lc),hA=solveH('sa',0,C),w=ACIDS.wa[SW.b],hB=solveH('wa',w[2],C);return {C,hA,hB,w,iA:1,iB:(hB-Kw/hB)/C}}
function sUI(){const s=swState();$('#sCo').textContent=sf(s.C,2)+' M';$('#sApH').textContent=fx(pHof(s.hA),2);$('#sBl').textContent=s.w[0]+': pH';$('#sBpH').textContent=fx(pHof(s.hB),2);$('#sAi').textContent='100 %';$('#sBi').textContent=(s.iB*100<0.1?sf(s.iB*100,2):fx(s.iB*100,1))+' %';
 $('#sMsg').innerHTML=`<b>Same concentration, different strength.</b> HCl gives all its H⁺ to water: HCl + H₂O → H₃O⁺ + Cl⁻. ${s.w[0]} gives up H⁺ in only about 1 molecule in ${Math.max(2,Math.round(1/s.iB))}, so there are far fewer ions: the bulb is dimmer and the pH is higher.`;drawSC()}
function drawSC(){const c=$('#sc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const s=swState(),t=performance.now()/700;
 const half=w/2,bw=Math.min(half*.5,170),bh=Math.min(h*.36,170),by=h*.30;
 [[0,'HCl',s.C,1,'0.'],[1,s.w[0],s.C,s.iB]].forEach(([k,name,C_,ion])=>{const cx=half*k+half/2,bx=cx-bw/2,lv=by+bh*.2;
  X.fillStyle=alpha(C.fill,.15);X.fillRect(bx,lv,bw,by+bh-lv);X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();
  const e1=bx+bw*.3,e2=bx+bw*.7,bulbY=by-56,glow=k===0?1:Math.sqrt(clamp(ion,0,1));X.fillStyle=C.muted;X.fillRect(e1-4,lv-30,8,by+bh-30-lv+30);X.fillRect(e2-4,lv-30,8,by+bh-30-lv+30);
  X.strokeStyle=C.ink;X.lineWidth=2;X.beginPath();X.moveTo(e1,lv-30);X.lineTo(e1,bulbY);X.lineTo(cx-10,bulbY);X.moveTo(cx+10,bulbY);X.lineTo(e2,bulbY);X.lineTo(e2,lv-30);X.stroke();
  if(glow>0.02){const g=X.createRadialGradient(cx,bulbY-6,2,cx,bulbY-6,46*glow+10);g.addColorStop(0,`rgba(255,220,90,${.9*glow})`);g.addColorStop(1,'rgba(255,220,90,0)');X.fillStyle=g;X.beginPath();X.arc(cx,bulbY-6,46*glow+10,0,7);X.fill()}
  X.fillStyle=glow>0.05?`rgb(255,${200+Math.round(40*glow)},${80+Math.round(60*glow)})`:C.surface;X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.arc(cx,bulbY-8,12,0,7);X.fill();X.stroke();
  txt(X,`${sf(C_,2)} M ${name}`,cx,by+bh+20,C.ink,14,'center','alphabetic',700);txt(X,k===0?'strong: bright bulb':ion>0.3?'weak but fairly ionised':'weak: dim bulb',cx,by+bh+38,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');
  const zx=cx,zy=by+bh+50+Math.min(64,(h-by-bh-60)/2),zr=Math.min(60,(h-by-bh-66)/2,bw*.5);if(zr>26){X.fillStyle=C.surface;X.strokeStyle=C.line;X.lineWidth=2;X.beginPath();X.arc(zx,zy,zr,0,7);X.fill();X.stroke();
   const N=24,ni=k===0?N:Math.round(N*ion);for(let i=0;i<N;i++){const a=i*2.39996,r=zr*.82*Math.sqrt((i+.5)/N),px=zx+Math.cos(a+t*.2)*r,py=zy+Math.sin(a+t*.2)*r;
    if(i<ni){X.fillStyle=C.rose;X.beginPath();X.arc(px-4,py,3.5,0,7);X.fill();X.fillStyle=C.solid;X.beginPath();X.arc(px+4,py,3.5,0,7);X.fill()}else{X.fillStyle=C.brass;X.beginPath();X.ellipse(px,py,6,4,0,0,7);X.fill()}}
   txt(X,k===0?'all ions':`${ni} of ${N} ionised`,zx,zy+zr+14,C.muted,11,'center','alphabetic',600,'"IBM Plex Sans",sans-serif')}});
 txt(X,'● H₃O⁺   ● anion   ⬮ un-ionised molecule',w/2,h-6,C.muted,11,'center','alphabetic',500,'"IBM Plex Sans",sans-serif')}

/* =========================================================
   TAB 3: buffers and salts
   ========================================================= */
const BUF=[['HF / F⁻',3.20],['CH₃COOH / CH₃COO⁻',4.76],['H₂CO₃ / HCO₃⁻',6.35],['H₂PO₄⁻ / HPO₄²⁻',7.21],['NH₄⁺ / NH₃',9.4],['C₂H₅NH₃⁺ / C₂H₅NH₂',10.70]];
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
function beaker(X,bx,by,bw,bh,col,lab,sub){const lv=by+bh*.22;X.fillStyle=col;X.globalAlpha=.85;X.fillRect(bx,lv,bw,by+bh-lv);X.globalAlpha=1;X.strokeStyle=C.ink;X.lineWidth=3;X.beginPath();X.moveTo(bx,by);X.lineTo(bx,by+bh);X.lineTo(bx+bw,by+bh);X.lineTo(bx+bw,by);X.stroke();txt(X,lab,bx+bw/2,by+bh+18,C.ink,13,'center','alphabetic',700);if(sub)txt(X,sub,bx+bw/2,by+bh+34,C.muted,11.5,'center','alphabetic',600)}
function drawBC(){const c=$('#bc');if(!c.offsetParent)return;const {x:X,w,h}=fit(c);X.clearRect(0,0,w,h);const wide=w>640;
 if(B.mode==='salt'){const n=SALTS.length,tw=Math.min(54,(w-40)/n*.6),gap=(w-40)/n,th=Math.min(h*.5,200),ty=h*.18;SALTS.forEach((s,i)=>{const x=20+gap*i+gap/2-tw/2,hh=s[2]==='w'?1e-7:solveH(s[2],s[3],0.10),p=pHof(hh),me=i===B.salt;
   X.fillStyle=btb(p)[0];X.globalAlpha=.9;rrect(X,x,ty+th*.25,tw,th*.75,tw/2);X.fill();X.globalAlpha=1;X.strokeStyle=me?C.accent:C.ink;X.lineWidth=me?4:2;X.beginPath();X.moveTo(x,ty);X.lineTo(x,ty+th-tw/2);X.arc(x+tw/2,ty+th-tw/2,tw/2,Math.PI,0,true);X.lineTo(x+tw,ty);X.stroke();
   txt(X,s[0],x+tw/2,ty+th+20,me?C.accent:C.ink,wide?14:11,'center','alphabetic',700);txt(X,'pH '+fx(p,1),x+tw/2,ty+th+38,C.muted,wide?12:10,'center','alphabetic',600)});
  txt(X,'0.10 M salt solutions + bromothymol blue (yellow below pH 6.0, green 6.0–7.6, blue above 7.6)',w/2,ty-14,C.muted,12,'center','alphabetic',600,'"IBM Plex Sans",sans-serif');return}
 const bw=Math.min(wide?w*.14:w*.24,140),bh=wide?Math.min(h*.45,220):Math.max(50,h*.26),by=wide?60:34,b1=wide?24:w*.1,b2=b1+bw+(wide?40:w*.2);
 const last=B.pts[B.pts.length-1],pw_=last?last[0]:7,pb_=last?last[1]:BUF[B.sys][1];
 beaker(X,b1,by,bw,bh,uiCol(pw_),'water','pH '+fx(pw_,2));beaker(X,b2,by,bw,bh,uiCol(pb_),'buffer','pH '+fx(pb_,2));
 if(B.drop&&performance.now()-B.drop.t<700){const k=(performance.now()-B.drop.t)/700;[b1,b2].forEach(x=>{X.fillStyle=B.drop.s>0?C.rose:C.solid;X.beginPath();X.arc(x+bw/2,by-30+k*(bh*.22+30),5,0,7);X.fill()});txt(X,B.drop.s>0?'+ HCl':'+ NaOH',b2+bw+8,by-20,B.drop.s>0?C.rose:C.solid,12,'left','alphabetic',700)}
 const gx=wide?b2+bw+60:20,gy=wide?20:by+bh+48,gw=w-gx-20,gh=wide?h-56:h-gy-34;if(gh<60)return;const L=gx+32,pw=gw-32,sx=k=>L+k/24*pw,sy=p=>gy+gh-p/14*gh;
 for(let p=0;p<=14;p+=2){X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();X.moveTo(L,sy(p));X.lineTo(L+pw,sy(p));X.stroke();txt(X,String(p),L-6,sy(p)+4,C.muted,11,'right')}
 for(let k=0;k<=24;k+=4)txt(X,String(k),sx(k),gy+gh+15,C.muted,11,'center');X.strokeStyle=C.ink;X.lineWidth=1.5;X.beginPath();X.moveTo(L,gy);X.lineTo(L,gy+gh);X.lineTo(L+pw,gy+gh);X.stroke();
 txt(X,'pH',gx,gy+8,C.ink,11.5,'left','alphabetic',600);txt(X,'drops added',L+pw,gy+gh+28,C.ink,11.5,'right','alphabetic',600);
 const ser=(idx,col,p0)=>{X.strokeStyle=col;X.lineWidth=2.5;X.beginPath();X.moveTo(sx(0),sy(p0));B.pts.forEach((p,k)=>X.lineTo(sx(k+1),sy(p[idx])));X.stroke();X.fillStyle=col;B.pts.forEach((p,k)=>{X.beginPath();X.arc(sx(k+1),sy(p[idx]),3.5,0,7);X.fill()})};
 ser(0,C.muted,7);ser(1,C.accent,BUF[B.sys][1]);txt(X,'water',L+pw,gy+12,C.muted,12,'right','alphabetic',700);txt(X,'buffer',L+pw,gy+28,C.accent,12,'right','alphabetic',700)}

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
function drawAll(){if(!C.ink)readColors();if(tab==='ph')drawPC();if(tab==='str')drawSC();if(tab==='buf')drawBC()}
addEventListener('resize',drawAll);
function loop(t){if(t-(loop.p||0)>50){loop.p=t;if(tab==='str')drawSC();if(tab==='buf'&&B.drop&&t-B.drop.t<800)drawBC()}requestAnimationFrame(loop)}
if(window.LabParts){window.__lp=LabParts.attach({key:'ph',wrap:$('#pc').parentElement,stage:$('#pc'),bar:$('#pBar'),max:3,parts:()=>{const G=PG;if(!G)return [];const c=$('#pc').getBoundingClientRect();return [
 {id:'beaker',name:'Universal indicator',what:'A mixture of indicators that changes colour across the whole pH range: red (acidic) through green (neutral) to violet (basic).',hint:'The coloured liquid.',q:'What shows the pH by colour?',x:G.bx+G.bw/2,y:G.by+G.bh*.6,boxes:[[G.bx,G.by+G.bh*.25,G.bx+G.bw,G.by+G.bh]]},
 {id:'meter',name:'pH meter',what:'Measures the pH exactly with a glass electrode, to two decimal places.',hint:'The box with the number.',q:'What measures the pH exactly?',x:G.bx+G.bw+70,y:G.by+30,boxes:[[G.bx+G.bw+10,G.by,G.bx+G.bw+170,G.by+70]]},
 {id:'scale',name:'pH scale',what:'0 to 14 at 25 °C. Below 7 acidic, 7 neutral, above 7 basic. Each step is ×10 in [H⁺].',hint:'The coloured strip at the bottom.',q:'Where is the pH scale?',x:c.width/2,y:c.height-62,boxes:[[20,c.height-70,c.width-20,c.height-30]]}]}})}
readColors();aUI();sUI();bUI();setExK('ph');nextQ();themeLabel();requestAnimationFrame(loop);
