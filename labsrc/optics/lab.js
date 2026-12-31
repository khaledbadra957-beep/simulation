/* OWN NUMBERS */ /* Shared projection, geometry, text and camera sizing from proj. */
const rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−');
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ---------- shared drawing (same helpers as the Forces lab) ---------- */
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);x.direction=/[ء-ي]/.test(text)?'rtl':'ltr';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px '+(/[ء-ي]/.test(text)?'system-ui,"Segoe UI",Tahoma,sans-serif':'"IBM Plex Mono",monospace');x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function person(TH,col,down){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});g.userData.cl=cl;return g}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}

/* keep the action clear of the panels: panels sit on the right (wide) or on top (narrow) */
function sceneEl(){return document.querySelector('#p-'+tab+' .scene')}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}

const word=(en,ar)=>({en,ar});
const pt=(x,y)=>[x,y], addP=(a,b)=>pt(a[0]+b[0],a[1]+b[1]), mulP=(v,s)=>pt(v[0]*s,v[1]*s);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const norm=v=>mulP(v,1/Math.hypot(...v));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const rayColors=['#ffcf69','#52d7e3','#ff91af'];
const spectrum=['#ff766e','#ffaf65','#ffe470','#75dc9d','#73b8ff','#b49bff'];
const indices=[1,1.33,1.36,1.52,1.54,1.62,2.42];
const media=[word('Air','الهواء'),word('Water','الماء'),word('Ethanol','الإيثانول'),word('Float glass','الزجاج المصقول'),word('Quartz','الكوارتز'),word('Flint glass','زجاج الصوّان'),word('Diamond','الألماس')];
const laws={image:'1/f = 1/xᵢ + 1/xₒ',plane:'xᵢ = −xₒ',mirror:'θᵣ = θᵢ',snell:'n₁ sin θ₁ = n₂ sin θ₂',tir:'sin θc = n₂/n₁'};
/* OWN NUMBERS */ // Stage dimensions, colour palette, camera offsets, controls and all pedagogical presets are inventoried in the PR.
function bench(law){return {law,rays:[],items:[],labels:[],extensions:[],rows:[],end:0,axis:true}}
function item(m,kind,x,y,size=1,extra={}){m.items.push({kind,x,y,size,...extra})}
function label(m,x,y,en,ar=en){m.labels.push({x,y,name:word(en,ar)})}
function row(m,en,ar,value){m.rows.push([word(en,ar),value])}
// Distance is accumulated separately along each segment. Optical length weights travel by n.
function beam(m,points,color,n=[]){
 let end=0;const stops=[0];
 for(let i=1;i<points.length;i++){end+=dist(points[i-1],points[i])*(n[i-1]||1);stops.push(end)}
 const r={points,color,stops,end};m.rays.push(r);m.end=Math.max(m.end,end);return r;
}
function litPoints(ray,travel){
 const pts=[ray.points[0]];
 for(let i=1;i<ray.points.length;i++){
  if(travel>=ray.stops[i]){pts.push(ray.points[i]);continue}
  const f=Math.max(0,(travel-ray.stops[i-1])/(ray.stops[i]-ray.stops[i-1]));
  const a=pts[pts.length-1],b=ray.points[i];pts.push(pt(a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])));break;
 }
 return pts;
}
function lensImage(f,xo){return xo===f?Infinity:f*xo/(xo-f)}
function mirrorBaseCm(mode){return mode===3?500:30}
// Bench coordinates increase to the right. Store cm independently of the
// display units used by the book (the security example uses metres).
function benchReadings(P,mirror){
 const base=mirror?mirrorBaseCm(P.mode):32;
 const plane=mirror&&P.mode===0,security=mirror&&P.mode===3;
 const preset=mirror?(security?-50:10):(P.mode===1?-8:8);
 const d=+(base*P.distance/100).toFixed(9);
 const v=P.bench?.v??base;
 const f=plane?Infinity:P.bench?.f??preset;
 const offset=mirror?-f:(P.bench?.side??-1)*Math.abs(f);
 const image=plane?-d:lensImage(f,d);
 return {base,d,v,f,di:image,object:v-d,focus:v+offset,twice:v+2*offset,
  image:Number.isFinite(image)?v+(mirror?-image:image):Infinity};
}
// A lens has a focus on each side. For mirrors the selected surface fixes
// which side contains F and C. Neither C nor 2F is a second free parameter.
function editBench(b,mirror,key,value){
 if(!Number.isFinite(value)||Math.abs(value)>1e6)return {error:'number'};
 let {v,d,f}=b,side=Math.sign(b.focus-v);
 if(key==='v'){v=value;d=v-b.object}
 if(key==='object')d=v-value;
 if(key==='cm')d=value;
 if(key==='percent')d=b.base*value/100;
 if(key==='focus'||key==='twice'){
  const offset=(value-v)/(key==='twice'?2:1);
  if(mirror&&Math.sign(offset)!==side)return {error:'side'};
  side=Math.sign(offset);
  f=Math.sign(f)*Math.abs(offset);
 }
 if(key==='f'||key==='radius'){
  if(key==='f'&&Math.sign(value)!==Math.sign(f))return {error:'sign'};
  f=key==='f'?value:Math.sign(f)*value/2;
  if(key==='radius'&&value<=0)return {error:'focus'};
 }
 d=+d.toFixed(9);
 if(d<=0)return {error:'object'};
 if(Number.isFinite(f))f=+f.toFixed(9);
 if(!f)return {error:'focus'};
 // Keep invalid input out of the ray and camera calculations.
 /* OWN NUMBERS */ // Classroom control limits in cm, not textbook values.
 if(d<.1||d>1000||Number.isFinite(f)&&(Math.abs(f)<.1||Math.abs(f)>1000))return {error:'range'};
 return {bench:{v,f,side},distance:d*100/b.base};
}
function imageBench(P,mirror){
 const plane=mirror&&P.mode===0,security=mirror&&P.mode===3,negative=security||(!mirror&&P.mode===1);
 const readings=benchReadings(P,mirror);
 const xo=security?readings.d/100:readings.d,ho=P.objectHeight??(mirror?2:3);
 const f=security?readings.f/100:readings.f;
 const xi=security?readings.di/100:readings.di,mag=-xi/xo,hi=ho*mag,dir=mirror?-1:1,real=xi>0&&isFinite(xi);
 const unit=security?' m':' cm',m=bench(plane?laws.plane:laws.image);
 /* OWN NUMBERS */ // Physical quantities use native cm or m; this converts the entire diagram uniformly to stage units.
 const scale=5/Math.max(xo,Number.isFinite(xi)?Math.abs(xi):xo,ho*2);
 const X=-xo*scale,H=ho*scale,F=f*scale,I=xi*scale*dir;
 const endX=real?I:security?-Math.min(Math.abs(X)*.82,Math.abs(F)*1.4):dir*Math.max(2,Math.min(5,Math.abs(X)*.82));
 item(m,security?'forklift':'candle',X,0,H);
 const finite=Number.isFinite(xi);
 const hits=plane?[H*.4,H*.8,H*1.15]:[H,0,Math.abs(xo-f)>1e-8?Math.max(-2.2,Math.min(2.2,H*f/(f-xo))):-H*.6];
 // A ray through the centre of curvature retraces its path. At C itself use the vertex ray.
 if(mirror&&!plane&&Math.abs(xo-2*f)>1e-8){
  const cHit=-2*H*f/(xo-2*f);if(Math.abs(cHit)<2.7)hits[1]=cHit;
 }
 const aperture=Math.max(.95,...hits.map(Math.abs))+.18;
 item(m,mirror?'mirror':'lens',0,0,aperture,{curve:plane?0:negative?-1:1});
 if(!plane){label(m,dir*F,-.26,'F');if(!mirror){label(m,-F,-.26,'F');if(Math.abs(2*F)<6){label(m,2*F,-.26,'2F');label(m,-2*F,-.26,'2F')}}if(mirror)label(m,2*dir*F,-.26,'C')}
 const ends=[];
 hits.forEach((y,i)=>{
  const slope=finite?(hi*scale-y)/(I||1e-9):(mirror?1:-1)*H/Math.abs(F);
  const endY=y+slope*endX;
  const r=beam(m,[[X,H],[0,y],[endX,endY]],rayColors[i]);ends.push(endY);
  if(finite&&!real)m.extensions.push({a:[0,y],b:[I,hi*scale],start:r.stops[1]});
 });
 if(real){
  item(m,'screen',endX,0,Math.max(.8,Math.abs(hi*scale)+.2));
  item(m,security?'forkliftImage':'image',endX,0,hi*scale,{wait:m.end});
 }else{
  // A detector strip samples the diverging bundle. Its spots never form a sharp virtual image.
  item(m,'detector',endX,(Math.min(...ends)+Math.max(...ends))/2,Math.max(.35,(Math.max(...ends)-Math.min(...ends))/2+.12));
  if(finite)item(m,security?'forkliftImage':'virtual',I,0,hi*scale,{wait:m.end});
 }
 row(m,'Object distance','بعد الجسم',qn(xo,security&&P.bench?2:1)+unit);
 if(!plane)row(m,'Focal length','البعد البؤري',qn(f,security?2:1)+unit);
 row(m,'Image distance','بعد الصورة',finite?qn(xi,security?2:1)+unit:'∞');
 row(m,'Magnification','التكبير',finite?qn(mag,security?3:2):'—');
 row(m,'Image height','طول الصورة',finite?qn(hi,security?2:1)+unit:'—');
 m.result=!finite?word('Parallel rays','أشعة متوازية'):real?word('Real · inverted','حقيقية · مقلوبة'):word('Virtual · upright','وهمية · معتدلة');
 label(m,X+.18,-.35,security?'Forklift':'Object',security?'رافعة':'الجسم');
 if(real)label(m,endX,-Math.max(.8,Math.abs(hi*scale)+.2)-.22,'Screen','الشاشة');
 if(finite&&!real)label(m,I,-.42,'Virtual','وهمية');
 if(!real)item(m,'viewer',endX,ends[1],.65);
 if(mirror&&!plane)row(m,'Curvature radius |r|','مقدار نصف قطر التكور',qn(Math.abs(2*f),security?2:1)+unit);
 if(plane){m.depthMarks=[{x:X,y:-.14,dx:.42,wait:0},{x:I,y:-.14,dx:-.42,wait:m.end}]}
 m.hiddenRays=P.hiddenRays||0;
 m.readings=readings;m.eye=[endX,ends[1]];return m;
}
function turnMirror(P){
 const m=bench(laws.mirror),a=rad(52),turn=rad(P.turn),source=mulP([Math.cos(a),Math.sin(a)],-4);
 const reflected=[-Math.cos(2*turn-a),-Math.sin(2*turn-a)],end=mulP(reflected,4);
 m.axis=false;item(m,'box',...source,.45,{angle:a});item(m,'mirror',0,0,1.5,{curve:0,angle:turn});
 m.reflection={turn,angle:a-turn};
 beam(m,[source,[0,0],end],rayColors[0]);item(m,'sensor',...end,.25);
 row(m,'Mirror turn','دوران المرآة',qn(P.turn,1)+'°');row(m,'Normal to mirror','الزاوية بين العمود المقام والمرآة','90°');
 row(m,'Angle of incidence','زاوية السقوط',qn(52-P.turn,1)+'°');
 row(m,'Angle of reflection','زاوية الانعكاس',qn(52-P.turn,1)+'°');
 row(m,'Ray deflection from first reflection','تغيّر اتجاه الشعاع المنعكس',qn(Math.abs(2*P.turn),1)+'°');
 m.eye=end;return m;
}

/* OWN NUMBERS */ // Stage geometry, illustrative spectral indices and relative playback timing.
function transmit(v,n,n1,n2){
 const c=dot(v,n),ratio=n1/n2,k=1-ratio*ratio*(1-c*c);
 if(k < -1e-10)return null;
 return norm(addP(mulP(v,ratio),mulP(n,Math.sqrt(Math.max(0,k))-ratio*c)));
}
function refractionBench(P){
 if(P.mode===1)return fibre();
 if(P.mode===2||P.mode===3)return disperse(P.mode===3);
 const m=bench(laws.snell),a=rad(P.angle),n1=indices[P.from],n2=indices[P.to],v=[Math.sin(a),-Math.cos(a)];
 const out=transmit(v,[0,-1],n1,n2),d=out||[v[0],-v[1]],start=mulP(v,-3.4),end=mulP(d,3.4);
 m.axis=false;
 if(n1>1)item(m,'medium',0,2,1,{width:9,height:4,material:P.from});
 if(n2>1)item(m,'medium',0,-2,1,{width:9,height:4,material:P.to});
 item(m,'box',...start,.4,{angle:Math.atan2(v[1],v[0])});item(m,'sensor',...end,.2);
 m.guides=[[[-4.5,0],[4.5,0]],[[0,-3.6],[0,3.6]]];
 label(m,-3.5,1,media[P.from].en,media[P.from].ar);label(m,-3.5,-1,media[P.to].en,media[P.to].ar);
 beam(m,[start,[0,0],end],rayColors[0],[n1,out?n2:n1]);
 row(m,'Incident angle','زاوية السقوط',qn(P.angle,1)+'°');
 if(out)row(m,'Refracted angle','زاوية الانكسار',qn(deg(Math.asin(Math.min(1,out[0]))),1)+'°');
 if(n1>n2)row(m,'Critical angle','الزاوية الحرجة',qn(deg(Math.asin(n2/n1)),1)+'°');
 m.result=out?word('Refraction','انكسار'):word('Total internal reflection','انعكاس كلي داخلي');m.eye=end;return m;
}
function fibre(){
 const m=bench(laws.tir),p=[[-4,0]],v=rad(18),wall=.55;let x=-4,y=0,sign=1;
 while(x<4){const dx=Math.min(4-x,(sign*wall-y)/(sign*Math.tan(v)));x+=dx;y+=dx*sign*Math.tan(v);p.push([x,y]);sign*=-1}
 m.axis=false;item(m,'medium',0,0,1,{width:8,height:1.35,material:1});item(m,'medium',0,0,1,{width:8,height:1.10,material:3});
 item(m,'box',-4,0,.38,{angle:v});item(m,'sensor',x,y,.25);beam(m,p,rayColors[0],p.map(()=>1.52));
 row(m,'Core / cladding','القلب / الغلاف','1.52 / 1.33');
 row(m,'Incidence at each wall','السقوط عند الجدار','72.0°');row(m,'Critical angle','الزاوية الحرجة',qn(deg(Math.asin(1.33/1.52)),1)+'°');
 m.eye=[x,y];return m;
}
function disperse(drop){
 const m=bench(drop?'n(red) < n(violet)':'n(red) < n(violet)'),incoming=[1,0];
 const ns=[1.510,1.514,1.518,1.522,1.526,1.530],water=[1.325,1.328,1.331,1.334,1.337,1.340];
 m.axis=false;m.spectral=true;m.prism=!drop;
 if(drop)item(m,'drop',0,0,1.6);else item(m,'prism',0,0,1);
 const entry=drop?[-Math.sqrt(1.6**2-1.36**2),1.36]:[-1.5,0];
 const source=[-4.4,entry[1]],targets=[];
 item(m,'box',...source,.38,{angle:0});
 (drop?water:ns).forEach((n,i)=>{
  let internal,exit,path,weights;
  if(drop){
   const v=transmit(incoming,mulP(norm(entry),-1),1,n);
   const back=addP(entry,mulP(v,-2*dot(entry,v))),normal=norm(back);
   const reflected=addP(v,mulP(normal,-2*dot(v,normal)));
   exit=addP(back,mulP(reflected,-2*dot(back,reflected)));
   internal=transmit(reflected,norm(exit),n,1);path=[source,entry,back,exit];weights=[1,n,n,1];
  }else{
   exit=[0,0];internal=transmit(incoming,[Math.cos(rad(30)),Math.sin(rad(30))],n,1);
   path=[source,entry,exit];weights=[1,n,1];
  }
  const targetX=drop?-4.4:4.7;
  const target=addP(exit,mulP(internal,(targetX-exit[0])/internal[0]));
  targets.push(target);beam(m,[...path,target],spectrum[i],weights);
 });
 const ys=targets.map(p=>p[1]),cy=(Math.min(...ys)+Math.max(...ys))/2;
 item(m,'detector',targets[0][0],cy,Math.max(.4,(Math.max(...ys)-Math.min(...ys))/2+.12));
 row(m,'Illustrative red → violet index','معامل توضيحي من الأحمر إلى البنفسجي',drop?'1.325 → 1.340':'1.510 → 1.530');
 m.result=drop?word('One internal reflection','انعكاس داخلي واحد'):word('Violet bends more','البنفسجي ينحرف أكثر');m.eye=targets[3];return m;
}
function eyeBench(P){
 const near=P.mode===2,m=bench(laws.image),glasses=P.glasses===1;
 /* OWN NUMBERS */ // Schematic eye; retina 2 units behind eye, glasses 1 unit in front.
 const retina=2,eyeF=near?1.5:2.4,sourceX=-5;
 const inputSlope=near?0:1/(0-sourceX-1);
 const required=1/eyeF-1/retina,afterGlasses=required/(1-required);
 const power=inputSlope-afterGlasses;
 m.axis=true;
 item(m,'eye',0,0,1,{retina});item(m,'lens',0,0,.94,{curve:1});
 if(glasses)item(m,'lens',-1,0,.82,{curve:Math.sign(power)});
 if(!near)item(m,'candle',sourceX,-.42,.42);else item(m,'box',sourceX,0,.65,{angle:0});
 const ends=[];
 [-.46,0,.46].forEach((h,i)=>{
  const a=h*inputSlope,b=a-(glasses?h*power:0),at=h+b,final=at+retina*(b-at/eyeF);
  ends.push(final);beam(m,[[sourceX,h+a*(sourceX+1)],[-1,h],[0,at],[retina,final]],rayColors[i]);
 });
 item(m,'detector',retina,0,.8);label(m,retina,-.9,'Retina','الشبكية');
 row(m,'Correction','التصحيح',glasses?(near?word('Concave','عدسة مقعّرة'):word('Convex','عدسة محدّبة')):word('No glasses','دون نظارة'));
 m.result=glasses?word('Focused on retina','بؤرة على الشبكية'):(near?word('Focus before retina','البؤرة أمام الشبكية'):word('Focus behind retina','البؤرة خلف الشبكية'));
 m.eye=[retina,0];return m;
}
function makeModel(id,P){
 const m=id==='refraction'?refractionBench(P):id==='mirrors'&&P.mode===1?turnMirror(P):id==='lenses'&&P.mode>=2?eyeBench(P):imageBench(P,id==='mirrors');
 const points=m.rays.flatMap(r=>r.points).concat(m.extensions.map(e=>e.b),m.items.map(p=>[p.x,p.y]));
 m.left=Math.min(-.5,...points.map(p=>p[0]))-.48;m.right=Math.max(.5,...points.map(p=>p[0]))+.48;
 m.width=Math.max(5.5,...points.map(p=>Math.abs(p[0])+.45));
 m.height=Math.max(2.4,...points.map(p=>Math.abs(p[1])+.65));
 if(id==='refraction')m.height=Math.max(3.8,m.height);
 return m;
}

/* OWN NUMBERS */ // Visual design: rail, stands, wax, glass profiles and detector dimensions are illustrative.
const hardware={steel:0x607785,foot:0x294954,brass:0xd79946,wax:0xffdf9c,glass:0x80d7e2,paper:0xe5eddf};
function mesh3(T,g,geo,color,x,y,z,opacity=1){
 const mat=new T.MeshStandardMaterial({color,roughness:.42,metalness:color===hardware.steel?.48:.08,transparent:opacity<1,opacity,depthWrite:opacity>=1,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);g.add(mesh);return mesh;
}
function buildApparatus(T,g,o,floor){
 const a=new T.Group();g.add(a);a.position.set(o.x,o.y,0);a.rotation.z=o.angle||0;
 const box=(w,h,d,c,x=0,y=0,z=0,opacity=1)=>mesh3(T,a,new T.BoxGeometry(w,h,d),c,x,y,z,opacity);
 const cyl=(r,R,h,c,x,y,z)=>mesh3(T,a,new T.CylinderGeometry(r,R,h,32),c,x,y,z);
 const ball=(c,x,y,z,r,opacity=1)=>mesh3(T,a,new T.SphereGeometry(r,24,16),c,x,y,z,opacity);
 const stand=bottom=>{const base=floor-o.y;
  if(bottom>base){cyl(.048,.06,bottom-base,hardware.steel,0,(bottom+base)/2,-.22);box(.52,.11,.64,hardware.foot,0,base+.08,-.22);box(.19,.18,.19,hardware.brass,0,base+.23,-.22)}
 };
 const s=o.size;
 if(['candle','image','virtual'].includes(o.kind)){
  const image=o.kind!=='candle',h=Math.abs(s),sgn=Math.sign(s)||1;
  const body=cyl(.085,.09,Math.max(.025,h*.73),image?0xbaa6de:hardware.wax,0,s*.365,0);
  const wick=box(.018,h*.13,.018,0x473c36,0,s*.77);
  const flame=ball(image?0xdcc1ff:0xffab39,0,s*.88,0,Math.min(.13,h*.12));flame.scale.set(.65,h*.12/flame.geometry.parameters.radius, .65);
  if(image){for(const v of [body,wick,flame]){v.material.transparent=true;v.material.opacity=.65}}
  else{stand(-.05);cyl(.19,.23,.09,hardware.brass,0,-.045,0);box(.18,.035,.06,hardware.brass,-.14,-.02)}
 }else if(o.kind==='viewer'){
  const observer=person(T,0x477f84,true);observer.scale.setScalar(.65);observer.position.set(0,-1.63*.65,.65);a.add(observer);
 }else if(o.kind==='forklift'||o.kind==='forkliftImage'){
  const h=s;box(h*.95,h*.36,h*.52,0xe5a52c,-h*.2,h*.34);box(h*.1,h*.85,h*.1,hardware.foot,h*.25,h*.55);
  box(h*.5,h*.07,h*.08,hardware.steel,h*.45,h*.16);box(h*.63,h*.06,h*.5,0xf9b648,-h*.2,h*.97);
  for(const dx of [-.46,.08]){box(h*.05,h*.47,h*.05,hardware.foot,h*dx,h*.72);for(const z of [-.25,.25])ball(0x23303a,h*dx,h*.14,h*z,h*.14)}
  if(o.kind==='forklift'){
   const start=a.children.length;
   stand(-.05);a.children.slice(start).forEach(mesh=>mesh.userData.objectSupport=true);
  }
 }else if(o.kind==='mirror'||o.kind==='lens'){
  const pts=[];for(let j=0;j<=24;j++){
   const r=j/24,curve=o.curve||0,bulge=(1-r*r)*s*.14;
   pts.push(new T.Vector2(Math.max(.001,r*s),o.kind==='mirror'?curve*bulge:(curve<0?.06+(.14*s-bulge):.06+bulge)));
  }
  for(let j=24;j>=0;j--){const p=pts[j];pts.push(new T.Vector2(p.x,o.kind==='mirror'?p.y+.065:-p.y))}
  const glass=mesh3(T,a,new T.LatheGeometry(pts,48),o.kind==='mirror'?0x9abcc4:hardware.glass,0,0,0,o.kind==='mirror'?.70:.33);
  glass.rotation.z=-Math.PI/2;const ring=mesh3(T,a,new T.TorusGeometry(s,.035,8,64),hardware.brass,0,0,0);ring.rotation.y=Math.PI/2;
  if(o.kind==='mirror'&&o.angle!=null){
   const start=a.children.length;
   stand(0);
   // The simple fallback also keeps its post upright.
   const post=new T.Group();
   post.add(...a.children.slice(start));post.rotation.z=-o.angle;post.position.z=-.32;a.add(post);
  }else stand(-s);
 }else if(o.kind==='screen'||o.kind==='detector'){
  box(.055,2*s,.96,hardware.paper,.03,0,0,.32);box(.09,.045,1.05,hardware.brass,0,-s);box(.09,.045,1.05,hardware.brass,0,s);stand(-s);
 }else if(o.kind==='box'){box(.62,s*1.5,.48,hardware.foot,-.34);box(.12,s*1.3,.40,hardware.brass,-.07);box(.035,s*.32,.16,0xffe6a3); }
 else if(o.kind==='sensor'){ball(hardware.paper,0,0,0,s,.75);stand(-s)}
 else if(o.kind==='medium'){box(o.width,o.height,.9,o.material===1?0x399ea7:hardware.glass,0,0,0,.14)}
 else if(o.kind==='prism'){const shape=new T.Shape();shape.moveTo(-1.5,-1.6);shape.lineTo(-1.5,2.598);shape.lineTo(1.6*Math.tan(rad(30)),-1.6);shape.closePath();
  mesh3(T,a,new T.ExtrudeGeometry(shape,{depth:1.1,bevelEnabled:false}),hardware.glass,0,0,-.55,.28)}
 else if(o.kind==='drop'){ball(0x5ebdd9,0,0,0,s,.22)}
 else if(o.kind==='eye'){const globe=ball(0xcadbd6,.87,0,0,1.13,.17);globe.scale.y=.92;box(.055,1.7,.65,0xce8b71,2,0,0,.4)}
 return a;
}
// Detailed apparatus uses the same local origins as the simple bench. The
// optical model owns the aperture, image height, ray timing and pivot angle.
function mountMirrorModels(T,bench,m,floor,items,base,current){
 if(!window.ModelKit)return;
 // The GLTF geometry belongs to ModelKit. Each instance owns its material
 // so it can be tinted or disposed without modifying a later experiment.
 function part(parent,parts,key,x=0,y=0,z=0){
  const mesh=parts[key].clone();
  mesh.material=mesh.material.clone();
  mesh.position.set(x,y,z);
  // This r128 stage outputs linear colour. Match the lab's existing palette.
  mesh.material.color.convertLinearToSRGB();
  mesh.material.metalness*=.53;
  mesh.material.envMapIntensity=.48;
  parent.add(mesh);
  return mesh;
 }
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 function replace(node,detail){
  for(const child of node.children)if(!child.userData.objectSupport)child.visible=false;
  node.add(detail);
 }
 function stand(parts,parent,top,bottom,z=0){
  const length=top-bottom;
  if(length<=0)return;
  const g=group(parent,0,bottom,z);
  const compact=Math.min(1,length/.52);
  const foot=group(g);foot.scale.y=compact;
  for(const name of ['shoe','runners','screws','socket','lock'])part(foot,parts,name);
  const start=.28*compact;
  part(g,parts,'stem',0,start).scale.y=length-start;
  part(g,parts,'saddle',0,length).scale.y=compact;
 }
 ModelKit.mount(T,'mirror-bench',current,parts=>{
  const rail=new T.Group(),mid=(m.right+m.left)/2;
  part(rail,parts,'plinth',mid,floor).scale.x=m.right-m.left+.7;
  part(rail,parts,'guides',mid,floor).scale.x=m.right-m.left+.48;
  part(rail,parts,'inlay',mid,floor).scale.x=m.right-m.left+.59;
  const swaps=[];
  m.items.forEach((o,i)=>{
   const node=items[i][0],detail=new T.Group(),s=o.size;
   const bottom=floor-o.y+.07;
   if(o.kind==='forklift'){
    stand(parts,group(rail,o.x,o.y),-.025,bottom);
    return;
   }
   if(o.kind==='mirror'){
    const rim=group(detail);rim.scale.setScalar(s);
    for(const key of ['bezel','band','lip'])part(rim,parts,key);
    const glass=part(rim,parts,o.curve?'curved':'flat');
    if(o.curve<0)glass.rotation.y=Math.PI;
    Object.assign(glass.material,{transparent:true,opacity:.53,depthWrite:false,side:T.FrontSide});
    if(!m.axis){
     // The pivot stays on the rear edge while the face turns about Z.
     const support=group(rail,o.x,o.y);
     stand(parts,support,0,bottom,-.54);
     part(support,parts,'pivot',0,0,-.54);
     part(support,parts,'dial',0,0,-(s+.54)/2).scale.z=(s-.54+.15)/.29;
     part(rim,parts,'pivot',0,0,1);
     part(rim,parts,'dial',0,0,1);
    }else stand(parts,detail,-s,bottom);
   }else if(['candle','virtual','image'].includes(o.kind)){
    const image=o.kind!=='candle';
    if(!image){
     stand(parts,detail,-.08,bottom);
     part(detail,parts,'cup');
    }
    const candle=group(detail);
    const width=Math.min(1,Math.abs(s)*2);
    candle.scale.set(width,s,width);
    for(const key of ['wax','wick','flame']){
     const obj=part(candle,parts,key);
     if(image){
      obj.renderOrder=3;
      obj.material.color.setHex(key==='flame'?0xdcc1ff:0xbaa6de);
      Object.assign(obj.material,{transparent:true,opacity:.65,depthWrite:false});
     }
     if(key==='flame')obj.material.emissive.setHex(image?0x8458a3:0xe66c0e);
    }
   }else if(o.kind==='screen'||o.kind==='detector'){
    // Preserve the translucent surface and the exact extent of the ray hits.
    mesh3(T,detail,new T.BoxGeometry(.055,2*s,.96),hardware.paper,.03,0,0,.32);
    for(const name of ['frameSides','frameEnds'])part(detail,parts,name,.03).scale.y=s;
    stand(parts,detail,-s,bottom);
   }else return;
   swaps.push([node,detail]);
  });
  base.forEach(obj=>obj.visible=false);
  for(const [node] of items)for(const obj of node.children)if(obj.userData.objectSupport)obj.visible=false;
  bench.add(rail);
  swaps.forEach(([node,detail])=>replace(node,detail));
 });

 if(!m.items.some(o=>o.kind==='forklift'))return;
 ModelKit.mount(T,'security-forklift',current,parts=>{
  m.items.forEach((o,i)=>{
   if(o.kind!=='forklift'&&o.kind!=='forkliftImage')return;
   const node=items[i][0],detail=new T.Group();
   // At small distances keep the forks in front of the mirror. The roof
   // remains at the exact object or image tip used by the rays.
   const scale=Math.min(o.size,Math.abs(o.x)/.76);
   detail.scale.set(scale,o.size,scale);
   for(const name of Object.keys(parts)){
    const mesh=part(detail,parts,name);
    if(o.kind==='forkliftImage'){
     // Draw the schematic image through the translucent mirror.
     mesh.renderOrder=3;
     mesh.material.color.lerp(new T.Color(0xd6b1fb),.59);
     Object.assign(mesh.material,{transparent:true,opacity:.74,depthWrite:false});
    }
   }
   replace(node,detail);
  });
 });
}
// Draw in the plane of the rays. The normal points towards the source.
// Project the whole construction, including the square, when the camera turns.
function reflectionGuides(x,V,m,map,L,stage,bench){
 const {turn,angle}=m.reflection,normal=turn+Math.PI;
 const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
 const origin=map([0,0]),at=(a,r)=>map(polar(a,r));
 const small=V.h<370||V.w<400,fs=small?13:V.w>750?19:16;
 const blue='#92e2eb',ink='#122632',gold=rayColors[0],rose=rayColors[2];
 const k=dist(origin,at(normal,1));
 if(!Number.isFinite(k)||k<2)return;
 const radius=Math.min(1.65,Math.max(.55,Math.min(V.h,V.w)*.16/k));
 function path(points,c,width,dash=[]){
  x.beginPath();x.strokeStyle=c;x.lineWidth=width;x.setLineDash(dash);
  points.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.setLineDash([]);
 }
 function tag([a,b],text,c){
  x.direction=/[ء-ي]/.test(text)?'rtl':'ltr';
  const w=x.measureText(text).width+10;
  a=Math.max(w/2+3,Math.min(V.w-w/2-3,a));
  x.fillStyle=ink;x.beginPath();x.roundRect(a-w/2,b-fs*.77,w,fs*1.54,5);x.fill();
  x.fillStyle=c;x.fillText(text,a,b);
 }
 x.save();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 x.font='700 '+fs+'px system-ui';
 const end=at(normal,bench?3.55:3.25),back=at(turn,1.12);
 path([end,back],blue,2,[6,5]);
 // Mark the right angle behind the mirror, clear of both rays.
 const d=Math.min(.55,Math.max(.17,17/k)),tangent=turn+(turn>0?-1:1)*Math.PI/2;
 const corner=addP(polar(turn,d),polar(tangent,d));
 path([origin,at(turn,d),map(corner),at(tangent,d),origin],blue,2);
 tag(map(mulP(corner,2.05)),'90°',blue);
 const label=tr(L,'Normal','العمود المقام');
 const offset=x.measureText(label).width*.43;
 if(end[1]>0&&end[1]<V.h)tag([end[0]+Math.sign(end[0]-origin[0])*offset,end[1]],label,blue);
 for(const side of [1,-1]){
  if(stage<(side===1?1:2))continue;
  const c=side===1?gold:rose;
  const arc=Array.from({length:33},(_,i)=>at(normal+side*angle*i/32,radius));
  path(arc,c,3);x.lineTo(...origin);x.closePath();x.fillStyle=alpha2(c,.12);x.fill();
  // Direction stays visible when the animation stops.
  const a=normal+side*angle;
  const r=side===1?2.55:1.64,tip=at(a,r),tail=at(a,r+side*.24);
  arrow(x,...tail,...tip,gold,2.2);
 }
 const value=qn(deg(angle),1)+'°';
 const keys=[tr(L,'Incidence','السقوط'),tr(L,'Reflection','الانعكاس')];
 keys.forEach((key,i)=>{
  const pos=bench?[small?65:fs*4.7,(i+1)*fs*1.8-(small?4:0)]:[V.w*((ar(L)?1-i:i)+.5)/2,V.h-19];
  tag(pos,key+' ⁦'+value+'⁩',i?rose:gold);
 });
 x.restore();
}
function guideStage(m,travel){
 const hit=m.rays[0].stops[1];
 return travel<hit?0:travel<hit+1.65?1:2;
}

// Screen-sized annotations stay readable when the bench is tilted or zoomed.
// Cache the layer between camera movements and changes to the construction.
// Match a projected annotation even after an orbit or zoom. The canvas draws
// in CSS pixels, so the picking area stays finger-sized at any distance.
function labelTarget(T,rig,part){
 const target=new T.Object3D();
 target.userData.part=part;
 target.raycast=function(raycaster,hits){
  const r=this.userData.rect;
  if(!r)return;
  const {origin,direction}=raycaster.ray;
  const p=direction.clone().add(origin).project(raycaster.camera);
  const dx=(1+p.x)*r.w/2-r.x,dy=(1-p.y)*r.h/2-r.y;
  if(Math.abs(dx)<=Math.max(21,r.width/2)&&Math.abs(dy)<=21)
   hits.push({object:this,point:this.position.clone(),distance:Math.abs(dy)<=r.height/2&&Math.abs(dx)<=r.width/2?0:.01});
 };
 rig.add(target);return target;
}
function benchOverlay(T,sc,getState,id,labels){
 const scene=document.querySelector('#p-'+id+' .scene');
 let canvas=scene.querySelector('.mb-guides');
 if(!canvas){
  canvas=document.createElement('canvas');canvas.className='mb-guides';
  canvas.setAttribute('aria-hidden','true');scene.querySelector('.sk-hint').before(canvas);
 }
 const ctx=canvas.getContext('2d'),point=new T.Vector3(),last=new T.Matrix4(),matrix=new T.Matrix4();
 let previous,lang,phase;
 sc.onBeforeRender=(renderer,scene,camera)=>{
  const {model:m,travel,lang:L}=getState(),stage=m.reflection?guideStage(m,travel):0;
  const {clientWidth:w,clientHeight:h}=renderer.domElement;
  if(!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio||1),cw=Math.round(w*ratio),ch=Math.round(h*ratio);
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  else if(previous===m&&lang===L&&phase===stage&&matrix.equals(last))return;
  previous=m;lang=L;phase=stage;last.copy(matrix);
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  function project([a,b],z=0){
   point.set(a,b,z).applyMatrix4(matrix);
   return [(1+point.x)*w/2,(1-point.y)*h/2];
  }
  const tags=labels();
  for(const tag of tags)tag.target.userData.rect=null;
  if(m.reflection){
   project([0,0],.07);
   if(point.z>1||point.z< -1)return;
   reflectionGuides(ctx,{w,h},m,p=>project(p,.07),L,stage,true);
  }
  if(!tags.length)return;
  const placed=[],small=h<370||w<410;
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const p of tags){
   const name=p.name.en,mark=name==='C'||name==='F'||name==='2F';
   const [a,b]=project([p.x,mark?0:p.y],mark?0:.16);
   if(point.z>1||point.z< -1||a<0||b<0||a>w||b>h)continue;
   const fs=mark?(small?18:w>750?25:21):(small?13:15);
   const color=mark?(name==='F'?rayColors[0]:'#92e2eb'):'#edf4ed';
   ctx.font='bold '+fs+'px system-ui';ctx.direction=ar(L)&&!mark?'rtl':'ltr';
   const text=p.name[L];
   const width=Math.max(fs+14,ctx.measureText(text).width+(mark?14:30)),height=fs+13;
   // Fan out nearby marks without moving the dots off the principal axis.
   let offset=0;
   if(mark&&id==='mirrors'){
    const other=m.labels.find(q=>q.name.en===(name==='C'?'F':'C'));
    const dx=a-project([other.x,0])[0];
    offset=Math.sign(dx)*Math.max(0,(width+10-Math.abs(dx))/2);
   }
   // Keep hit areas separate, including when a lens and its image project
   // onto the same point. Reserve space for the fullscreen button and badge.
   const part=p.target.userData.part;
   const gap=mark?(small?40:55):part==='image'&&p.above?110:p.above?36:part==='from'?-8:18;
   const top=height/2+(h>450&&small?121:37),bottom=h-height/2-(small?5:34);
   const fitX=v=>Math.max(width/2+4,Math.min(w-width/2-4,v));
   const compact=small&&m.readings&&p.above,centre=project([0,0])[0];
   const x0=fitX(a+offset);
   const y0=compact?Math.max(top,h/2-102):Math.min(bottom,Math.max(top+(mark&&small?42:0),b+(mark||p.above?-gap:gap)));
   let x=x0,y=y0,cost=Infinity;
   for(let row=0;row<=5;row++){
    for(const dy of row?[-row,row]:[0]){
     const cy=y0+dy*44;
     if(cy<top||cy>bottom)continue;
     const nearby=placed.filter(t=>Math.abs(cy-t.y)<43);
     const edge=t=>(Math.max(42,t.width)+Math.max(42,width))/2+4;
     const spots=[x0,...nearby.flatMap(t=>[t.x-edge(t),t.x+edge(t)])];
     for(const cx of spots){
      if(fitX(cx)!==cx||cy<70&&cx-width/2<82||nearby.some(t=>Math.abs(cx-t.x)<edge(t)-.01))continue;
      const cross=compact&&part==='image'&&(cx-centre)*(a-centre)<0;
      const score=Math.abs(cx-x0)+Math.abs(cy-y0)+(mark&&Math.abs(cy-b)<26||cross?100:0);
      if(score<cost){x=cx;y=cy;cost=score}
     }
    }
    if(cost<=(row+1)*44)break;
   }
   if(!Number.isFinite(cost))continue;
   placed.push({x,y,width});
   if(!mark&&Math.abs(x-a)>width/2){
    ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);
    ctx.lineWidth=1;ctx.strokeStyle='#89b6c8';ctx.stroke();
   }
   if(mark){
    ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);
    ctx.lineWidth=4;ctx.strokeStyle='#122632';ctx.stroke();
    ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke();
    ctx.beginPath();ctx.arc(a,b,small?4.5:6,0,2*Math.PI);
    ctx.strokeStyle='#122632';ctx.stroke();ctx.fillStyle=color;ctx.fill();
   }
   p.target.userData.rect={x,y,width,height,w,h};
   ctx.fillStyle='#102c3c';ctx.beginPath();ctx.roundRect(x-width/2,y-height/2,width,height,8);
   ctx.fill();ctx.strokeStyle=mark?color:'#89b6c8';ctx.lineWidth=1.5;ctx.stroke();
   const side=ar(L)?-1:1;
   ctx.fillStyle=color;ctx.fillText(text,mark?x:x-7*side,y);
   if(!mark){
    const u=x+side*(width/2-12);
    ctx.beginPath();ctx.moveTo(u-4,y-2);ctx.lineTo(u,y+2);ctx.lineTo(u+4,y-2);
    ctx.strokeStyle='#a4dee9';ctx.lineWidth=2;ctx.stroke();
   }
  }
 };
}
function disposeGroup(group){
 group.traverse(o=>{if(!o.userData.keepShape)o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});
}
// Air has no solid mesh. Pick both sides at the boundary plane, behind
// the beam, so the incoming ray wins over the surrounding material.
function boundaryParts(T,rig,m){
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false});
 for(const part of ['from','to']){
  const plane=new T.Mesh(new T.PlaneGeometry(9,4),material);
  plane.position.set(0,part==='from'?2:-2,0);plane.userData.part=part;rig.add(plane);
 }
 const [x,y]=m.rays[0].points[0],length=Math.hypot(x,y);
 const beam=new T.Mesh(new T.CylinderGeometry(.18,.18,length,8),material);
 beam.position.set(x/2,y/2,.07);beam.rotation.z=Math.atan2(-x,y);
 beam.userData.part='incident';rig.add(beam);
}
function opticalStage(id){
 let tags=[];
 let state,loadDetails,root,rig,model,rayLines,segments,heads,delayed,extLines,sprites;
 function setup(T,m){
  if(rig){root.remove(rig);disposeGroup(rig)}
  rig=new T.Group();root.add(rig);model=m;const floor=-Math.max(1.1,...m.items.filter(o=>o.kind!=='medium').map(o=>-o.y+(o.kind==='mirror'||o.kind==='lens'||o.kind==='screen'?o.size:0)))-.42;
  mesh3(T,rig,new T.BoxGeometry(m.right-m.left+.7,.18,2.65),0x325260,(m.left+m.right)/2,floor-.12,0);
  for(const z of [-.63,.63])mesh3(T,rig,new T.BoxGeometry(m.right-m.left+.48,.12,.09),hardware.steel,(m.left+m.right)/2,floor+.02,z);
  const base=rig.children.slice();
  for(let x=Math.ceil(m.left*2)/2;x<=m.right;x+=.5)mesh3(T,rig,new T.BoxGeometry(.018,.012,Number.isInteger(x)?.21:.10),0xcedbd6,x,floor-.019,1.10);
  const boundary=id==='refraction'&&!!m.guides;
  const parts=m.readings?{mirror:'mirror',lens:'lens',candle:'object',forklift:'object',screen:'screen',
   detector:'screen',image:'image',virtual:'image',forkliftImage:'image'}:
   m.reflection?{mirror:'mirror'}:boundary?{box:'incident'}:{};
  delayed=m.items.map(o=>{
   const group=buildApparatus(T,rig,o,floor),part=parts[o.kind];
   if(part&&!o.wait)group.userData.part=part;
   return [group,o.wait||0,part];
  });
  tags=[];
  function tag(part,x,y,name,above=false){
   const target=labelTarget(T,rig,part);
   target.position.set(x,y,0);
   tags.push({name,x,y,above,target});
  }
  if(boundary){
   boundaryParts(T,rig,m);
   m.labels.forEach((p,i)=>{
    const index=media.findIndex(n=>n.en===p.name.en);
    const suffix='  ⁦n = '+indices[index].toFixed(2)+'⁩';
    tag(i?'to':'from',p.x,p.y,word(p.name.en+suffix,p.name.ar+suffix));
   });
   const [x,y]=m.rays[0].points[0];
   tag('incident',x,y,word('Incident ray','الشعاع الساقط'),true);
  }
  if(m.readings||m.reflection){
   const names={Object:'object',Forklift:'object',Virtual:'image',Screen:'screen'};
   for(const p of m.labels){
    const part=names[p.name.en]||p.name.en;
    tag(part,p.x,p.y,p.name);
    if(['F','C','2F'].includes(part)){
     const dot=new T.Mesh(new T.SphereGeometry(.10,8,6),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
     dot.position.set(p.x,0,0);dot.userData.part=part;rig.add(dot);
    }
   }
   const optic=m.items.find(o=>o.kind==='mirror'||o.kind==='lens');
   tag(optic.kind,0,optic.size,optic.kind==='mirror'?word('Mirror','المرآة'):word('Lens','العدسة'),true);
   const image=m.items.find(o=>o.kind==='image');
   if(image)tag('image',image.x,0,word('Image','الصورة'),true);
  }
  if(id==='mirrors'){
   const mine=rig;
   loadDetails=()=>mountMirrorModels(T,mine,m,floor,delayed,base,()=>rig===mine&&mine.parent===root);
  }
  for(const mark of m.depthMarks||[]){
   const a=new T.ArrowHelper(new T.Vector3(Math.sign(mark.dx),0,0),new T.Vector3(mark.x,mark.y,.14),Math.abs(mark.dx),0xe3ab67,.14,.09);
   rig.add(a);delayed.push([a,mark.wait]);
  }
  function line(color,n){const l=dashLine(T,color,n);rig.add(l);return l}
  for(const [a,b] of m.guides||[])setLine(line(0x80a1aa,2),[[...a,-.04],[...b,-.04]]);
  if(m.axis){
   const z=m.readings?0:-.12;
   const left=id==='mirrors'?Math.min(-m.width,...m.labels.map(p=>p.x-.35)):-m.width;
   setLine(line(0x65828d,2),[[left,0,z],[m.width,0,z]]);
  }
  rayLines=m.rays.map(r=>line(r.color,r.points.length));
  segments=m.rays.map(r=>r.points.slice(1).map((_,i)=>{
   const sharedLight=(m.spectral&&i===0)||(m.prism&&i===1);
   const tube=new T.Mesh(new T.CylinderGeometry(.015,.015,1,8),new T.MeshBasicMaterial({color:sharedLight?'#ffefd0':r.color}));rig.add(tube);return tube
  }));
  heads=m.rays.map(r=>{const head=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),.20,r.color);rig.add(head);return head});
  extLines=m.extensions.map(e=>{
   const l=line(0xd1aee8,32),v=[];for(let i=0;i<16;i++){const p=t=>[e.a[0]+(e.b[0]-e.a[0])*t,e.a[1]+(e.b[1]-e.a[1])*t,.025];v.push(p(i/16),p((i+.5)/16))}
   const seg=new T.LineSegments(l.geometry,l.material);rig.remove(l);rig.add(seg);setLine(seg,v);return seg;
  });
  sprites=tags.length?[]:m.labels.map(p=>{
   const s=label3(T,p.name.en,'#122631',.32);
   s.position.set(p.x,p.y,.16);
   rig.add(s);return s;
  });
 }
 function camera(S,zoom){const m=S.model,e=sceneEl(),aspect=e?e.clientWidth/Math.max(1,e.clientHeight):1.5;
  const cx=(m.right+m.left)/2;
  if(m.readings&&e?.closest('.sk-expanded')&&!m.items.some(o=>o.kind==='forklift')){
   // Fit the rail and both conjugate points, leaving room for labels at either end.
   const left=Math.min(m.left,...m.labels.map(p=>p.x-.35)),right=Math.max(m.right,...m.labels.map(p=>p.x+.35));
   const mid=(left+right)/2;
   const floating=id==='mirrors'&&e.closest('.fc-live');
   const d=floating?Math.max(m.height*2.75,(right-left+.65)*1.24/Math.max(.25,aspect))
    :Math.max(m.height*2.7,(right-left+1.65)*1.37/Math.max(.3,aspect));
   const y=floating&&!zoom?-.36:0;
   return {pos:[mid+(zoom?0:-d*.28),zoom?0:y+d*.17,d],look:[mid,y,0]};
  }
  if(m.reflection&&zoom){
   const top=Math.max(1.55,m.eye[1]),short=e&&e.clientHeight<370;
   const y=(top-3.7)/2+(short?(top+3.7)*.10:0);
   const d=Math.max((top+3.7)*(short?1.60:1.42),(m.right-m.left+1.4)*1.37/Math.max(.65,aspect));
   return {pos:[cx,y,d],look:[cx,y,0]};
  }
  if(id==='mirrors'&&m.items.some(o=>o.kind==='forklift')){
   // Centre the asymmetric security setup between the rail and the detector.
   const target=m.items.find(o=>o.kind==='detector');
   const top=target.y+target.size,base=-m.items.find(o=>o.kind==='mirror').size-.62;
   const y=(base+top)*.5;
   const d=Math.max((top-base)*1.41,(m.right-m.left+1.8)*1.47/Math.max(.65,aspect));
   return {pos:[cx+(zoom?0:-d*.32),y+(zoom?0:d*.21),d*(zoom ? .93 : 1)],look:[cx,y,0]};
  }
  // At the focal distance the image is at infinity. C still belongs in view.
  if(id==='mirrors'&&m.labels.some(p=>p.name.en==='C'&&p.x<m.left)){
   const left=Math.min(m.left,...m.labels.map(p=>p.x-.35)),middle=(m.right+left)/2;
   const distance=Math.max(m.height*3.05,(m.right-left)*1.43/Math.max(.65,aspect));
   return {pos:[middle+(zoom?0:-distance*.38),zoom ? .01 : distance*.22,distance],look:[middle,0,0]};
  }
  const d=Math.max(m.height*3.05,(m.right-m.left)*2/Math.max(.65,aspect));
  return {pos:[cx+(zoom?0:-d*.38),zoom?.01:d*.22,d*(zoom?.93:1)],look:[cx,0,0]}}
 return {build(T,sc,_state,_theme,renderer){
  renderer.domElement.setAttribute('data-bench3d','');
  if(rig)disposeGroup(rig);sc.background=new T.Color(0x152b37);root=new T.Group();sc.add(root);rig=null;model=null;lights(T,sc);
   benchOverlay(T,sc,()=>state,id,()=>tags);
  },
  tap(part,S,P,info){benchCards[id].tap(part,info,tags)},
  update(T,S){state=S;const m=S.model;if(model!==m)setup(T,m);
   // Intro shares this kit. Wait until the student actually opens the bench.
   if(loadDetails&&document.documentElement.dataset.screen==='intro'&&!document.getElementById('p-mirrors').hasAttribute('data-rays')){
    loadDetails();loadDetails=null;
   }
   m.rays.forEach((r,i)=>{
    rayLines[i].visible=!(m.hiddenRays & (1<<i));
    if(!rayLines[i].visible){heads[i].visible=false;segments[i].forEach(tube=>tube.visible=false);return}
    const path=litPoints(r,S.travel),tip=path[path.length-1],prev=path[path.length-2]||tip;
    segments[i].forEach((tube,j)=>{tube.visible=j+1<path.length;if(!tube.visible)return;
     const a=path[j],b=path[j+1],len=dist(a,b);tube.visible=len>1e-6;if(!tube.visible)return;
     tube.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,.07+i*.003);
     tube.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;tube.scale.y=len;
    });
    setLine(rayLines[i],path.map(p=>[...p,.07+i*.003]));
    setArrow(T,heads[i],tip[0]-(tip[0]-prev[0])*.1,tip[1]-(tip[1]-prev[1])*.1,.09,tip[0]-prev[0],tip[1]-prev[1],Math.min(.25,dist(prev,tip)*.1));});
   extLines.forEach((line,i)=>line.visible=!(m.hiddenRays & (1<<i))&&S.travel>=m.extensions[i].start);
   delayed.forEach(([obj,wait,part])=>{
    obj.visible=S.travel>=wait;
    if(wait&&part)obj.userData.part=obj.visible?part:null;
   });
   sprites.forEach((s,i)=>relabel(s,m.labels[i].name[S.lang||'en'],'#122631','#edf4ed'));
  },observer:S=>camera(S,false),zoom:S=>camera(S,true),ride(S){const m=S.model,p=m.eye||[4,0];return {pos:[p[0]*1.15,p[1]+.6,2.4],look:[0,0,0]}}
 };
}
function project2(V,m){
 const k=Math.min((V.w-30)/(2*m.width),(V.h-40)/(2*m.height));
 return p=>[V.w/2+p[0]*k,V.h/2-p[1]*k];
}
// Fit the drawing to the optical elements, including the mirror aperture and
// focal marks. Keep a single scale on both axes so the ray angles stay true.
function mirrorPlot(V,m){
 // The 3D detector may be far along a diverging ray. Fit the construction,
 // then let those rays continue to the edge of this viewport.
 const pts=m.rays.flatMap(ray=>m.extensions.length?ray.points.slice(0,2):ray.points).concat(m.extensions.map(e=>e.b));
 for(const o of m.items){
  if(['viewer','detector','screen'].includes(o.kind))continue;
  const a=o.angle||0;
  if(o.kind==='mirror'){
   for(const s of [-1,1])pts.push([o.x-s*o.size*Math.sin(a),o.y+s*o.size*Math.cos(a)]);
  }else pts.push([o.x,o.y],[o.x,o.y+o.size]);
 }
 if(m.reflection){
  const a=m.reflection.turn;
  pts.push([-3.15*Math.cos(a),-3.15*Math.sin(a)],[1.38,0],[0,1.5],[0,-1.5]);
 }
 const marks=m.labels.filter(p=>['F','C'].includes(p.name.en));
 marks.forEach(p=>pts.push([p.x,0]));
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.max(...ys),bottom=Math.min(...ys);
 const pad=Math.min(30,V.w*.08),foot=m.axis?56:44;
 const headroom=m.items.some(o=>o.kind==='forklift')?Math.max(35,V.h*.14):18;
 const k=Math.max(.01,Math.min((V.w-2*pad)/(right-left),(V.h-foot-headroom)/(top-bottom)));
 const map=([a,b])=>[V.w/2+(a-(left+right)/2)*k,(V.h-foot+headroom)/2-(b-(top+bottom)/2)*k];
 return {map,marks};
}

// Principal rays meet at the vertex plane in the paraxial construction.
// Show the curved edge behind that plane and redraw arrows above the rays.
function mirrorSymbols(x,S,plot){
 const {model:m}=S,{map}=plot;
 if(!m.axis)return;
 const mirror=m.items.find(o=>o.kind==='mirror');
 const [vx,vy]=map([0,0]),h=map([0,-mirror.size])[1]-vy;
 x.lineWidth=3;x.strokeStyle='#92e2eb';x.fillStyle='#73c1d539';
 x.beginPath();x.moveTo(vx,vy-h);x.lineTo(vx,vy+h);
 if(mirror.curve)x.quadraticCurveTo(vx+mirror.curve*Math.min(23,h*.23),vy,vx,vy-h);
 x.fill();x.stroke();
 for(const o of m.items){
  if(!['candle','forklift','image','virtual','forkliftImage'].includes(o.kind)||(o.wait&&S.travel<o.wait))continue;
  const [a,b]=map([o.x,0]),y=map([o.x,o.size])[1];
  const sign=Math.sign(o.size),height=Math.abs(y-b);
  const head=Math.min(12,height*.75),width=Math.min(6,Math.max(2,head*.55));
  x.fillStyle=x.strokeStyle=o.wait?'#dfb5ff':'#ffcb75';
  x.lineWidth=4;x.beginPath();x.moveTo(a,b);x.lineTo(a,y+sign*head*.8);x.stroke();
  x.beginPath();x.moveTo(a,y);x.lineTo(a-width,y+sign*head);x.lineTo(a+width,y+sign*head);x.fill();
 }

}

function mirrorLabels(x,V,m,plot,L){
 if(!m.axis)return;
 const {map,marks}=plot,axis=map([0,0])[1];
 x.textBaseline='middle';x.textAlign='center';
 x.font='700 '+(V.w<340?14:V.w>850?20:16)+'px system-ui';
 const positions=marks.map(p=>map([p.x,0])[0]);
 for(let i=0;i<marks.length;i++){
  const a=positions[i],dir=Math.sign(positions[1]-positions[0])||1;
  const shift=Math.max(0,(34-Math.abs(positions[1]-positions[0]))/2);
  const b=Math.max(15,Math.min(V.w-15,a+dir*(i?shift:-shift)));
  const y=axis+Math.min(38,(V.h-40-axis)*.7);
  x.beginPath();x.strokeStyle='#c0d9df';x.lineWidth=1.4;
  x.moveTo(a,axis);x.lineTo(b,y-10);x.stroke();
  x.beginPath();x.arc(a,axis,3.6,0,Math.PI*2);x.fillStyle='#effaff';x.fill();
  x.fillStyle='#122632';x.beginPath();x.roundRect(b-12,y-11,24,22,5);x.fill();
  x.fillStyle='#f2fbff';x.fillText(marks[i].name.en,b,y);
 }
 // Use a separate key for object and image. At C both have the same x.
 const object=m.items.find(o=>o.kind==='forklift'||o.kind==='candle');
 const image=m.items.find(o=>o.wait&&['image','virtual','forkliftImage'].includes(o.kind));
 const keys=[[object.kind==='forklift'?tr(L,'Forklift','الرافعة'):tr(L,'Object','الجسم'),'#ffcb75']];
 if(image)keys.push([m.extensions.length?tr(L,'Virtual image','صورة وهمية'):tr(L,'Real image','صورة حقيقية'),'#dfb5ff']);
 x.direction=ar(L)?'rtl':'ltr';x.font='bold '+(V.w<340?13:V.w>850?20:16)+'px system-ui';
 keys.forEach(([label,c],i)=>{
  const width=V.w/keys.length,mid=width*((ar(L)?keys.length-i-1:i)+.5);
  const half=Math.min(width-30,x.measureText(label).width)/2;
  const px=mid+(ar(L)?1:-1)*(half+5),y=V.h-21;
  const sign=i&&image.size<0?-1:1;
  arrow(x,px,y+9*sign,px,y-9*sign,c,3);
  x.fillStyle=c;x.fillText(label,mid+(ar(L)?-7:7),y,width-30);
 });
}

// SimKit stores the story's percentage. The visible range uses the selected
// unit so keyboard steps and the site's editable number box agree.
// Fullscreen edits go through the same inputs and validation as the bench.
function mirrorTools(area){
 const kit=opticsKits.mirrors,mode=kit.P.mode;
 const q=sel=>area.querySelector(sel),t=(en,ar)=>tr(q('.panel').lang,en,ar);
 const click=sel=>()=>q(sel).click();
 const fields=[],checks=[];
 if(mode===1){
  const turn=q('#sk-mirrors-turn');
  fields.push(FloatingLab.range(t('Turn','الدوران'),turn,turn.value+'°'));
 }else{
  const b=kit.state.model.readings;
  const cm=n=>Number(n.toFixed(3))+' cm';
  const edit=(key,value)=>{
   const next=editBench(kit.state.model.readings,true,key,+value);
   if(next.error)return;
   if(q('.sk-dots [aria-current=true]'))q('.sk-nav button:last-child').click();
   kit.P.bench=next.bench;
   const input=q('#sk-mirrors-distance');
   input.value=next.distance;input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  fields.push({label:t('Distance','البُعد'),value:cm(b.d),
   source:{min:Math.min(b.d,b.base/10),max:Math.max(b.d,b.base*2),step:mode===3?1:.1,value:b.d},set:v=>edit('cm',v)});
  if(Number.isFinite(b.f)){
   const max=Math.max(mode===3?100:30,Math.abs(b.f));
   fields.push({label:t('Focal length','البعد البؤري'),value:cm(b.f),
    source:{min:b.f<0?-max:.1,max:b.f<0?-.1:max,step:.1,value:b.f},set:v=>edit('f',v)});
  }
  const height=q('#sk-mirrors-height');
  fields.push(FloatingLab.range(t('Height','الارتفاع'),height,height.getAttribute('aria-valuetext')));
  for(const [i,color] of rayColors.entries()){
   checks.push({label:t('Ray ','شعاع ')+(i+1),color,on:!(kit.P.hiddenRays&(1<<i)),run:click('[data-ray="'+i+'"]')});
  }
 }
 const choices=Array.from(area.querySelectorAll('.mb-types [data-surface]'),btn=>({
  label:btn.textContent.trim(),on:+btn.dataset.surface===mode,run:()=>btn.click()
 }));
 const readings=Array.from(area.querySelectorAll('.readouts dt'),dt=>[dt.textContent,dt.nextElementSibling.textContent]);
 return {ar:q('.panel').lang==='ar',t,fields,checks,choices,readings,
  exit:click('.sk-fs-exit'),pause:click('.sk-fs-pause'),paused:!kit.playing,
  pauseLabel:q('.sk-fs-pause').textContent,reset:click('.sk-fs-reset'),language:click('.transport button[lang]')};
}


function mountBenchInputs(host,kit,id){
 const mirror=id==='mirrors',panel=host.querySelector('.panel');
 const prefix='sk-'+id+'-',rangeId=mirror?'mb-distance':'lb-distance';
 let unit='cm';
 const scale=document.createElement('div');scale.className='bench-scale';scale.hidden=true;
 const narrow=matchMedia('(max-width:860px)');
 function placeScale(){
  const anchor=host.querySelector((narrow.matches||host.classList.contains('sk-expanded'))?'.bench-help':'.opt-key');
  if(anchor)anchor.after(scale);
 }
 narrow.addEventListener('change',placeScale);
 new MutationObserver(placeScale).observe(host,{attributeFilter:['class']});
 function install(){
  const source=panel.querySelector('#'+prefix+'distance');
  if(!source||source.dataset.mounted)return;
  source.dataset.mounted='true';source.step='any';source.min=0;source.max=10000;
  const field=source.closest('.field'),head=field.querySelector('.field-head');
  field.dataset.noNum='';
  const L=panel.lang,t=(en,ar)=>tr(L,en,ar);
  const control=document.createElement('div');control.className='field mb-distance';control.dataset.noNum='';
  const names={image:t('Image','الصورة'),object:t('Object','الجسم'),v:mirror?t('Mirror','المرآة'):t('Lens','العدسة'),
   focus:t('Focus','البؤرة')+' ⁦F⁩',twice:mirror?t('Centre','مركز التكور')+' ⁦C⁩':'2F',
   f:t('Focal length','البعد البؤري')+' ⁦f⁩',radius:t('Radius','نصف القطر')+' ⁦|R|⁩'};
  const input=key=>'<label>'+names[key]+'<input class="nb" type="number" step="any" inputmode="decimal" dir="ltr" data-value="'+key+'"></label>';
  control.innerHTML='<div class="seg" role="group" dir="ltr" aria-label="'+t('Distance input','طريقة إدخال البُعد')+'">'+
   '<button type="button" data-unit="cm">'+t('Distance','البُعد')+' ⁦(cm)⁩</button><button type="button" data-unit="percent" aria-label="'+t('Percent of preset','نسبة من القيمة المرجعية')+'">%</button>'+
   '<button type="button" data-unit="ruler">'+t('Ruler marks','المسطرة')+'</button></div>'+
   '<div class="bench-range field"><div class="field-head"><label for="'+rangeId+'"></label><span class="nb-wrap" dir="ltr"><input class="nb" type="number" step="any" inputmode="decimal"><span class="nb-u"></span></span></div>'+
   '<input id="'+rangeId+'" type="range"></div>'+
   '<p class="bench-help"></p>'+
   '<fieldset class="bench-values"><legend></legend><div>'+['object','v','focus','twice','f','radius'].map(input).join('')+'</div></fieldset>'+
   '<p class="bench-link"></p><p class="bench-error" role="alert" hidden></p><div class="bench-answer" aria-live="polite"></div>';
  field.after(control);placeScale();
  // Use the bench's normal update path for both the regular and enlarged views.
  const settings=document.createElement('div');
  settings.className='bench-display';settings.dataset.noNum='';
  const heightName=t('Object height','ارتفاع الجسم');
  settings.innerHTML='<div class="field"><div class="field-head"><label for="'+prefix+'height">'+heightName+'</label>'+
   '<span class="nb-wrap" dir="ltr"><input class="nb" type="number" min="0.5" max="6" step="0.1"><span class="nb-u"></span></span></div>'+
   '<input type="range" id="'+prefix+'height" min="0.5" max="6" step="0.1"></div>'+
   '<fieldset><legend>'+t('Show rays','إظهار الأشعة')+'</legend><div>'+rayColors.map((color,i)=>
    '<button class="btn" type="button" data-ray="'+i+'"><i style="background:'+color+'"></i>'+t('Ray ','شعاع ')+(i+1)+'</button>').join('')+'</div></fieldset>';
  control.after(settings);
  const height=settings.querySelector('[type=range]'),number=settings.querySelector('[type=number]');
  function setHeight(value){
   height.value=value;
   kit.P.objectHeight=+height.value;
   change(kit.P.distance);
   number.value=height.value;
  }
  height.oninput=()=>setHeight(height.value);
  number.onchange=()=>{if(number.validity.valid&&number.value) setHeight(number.value);else number.value=height.value};
  number.onkeydown=e=>{if(e.key==='Enter')number.blur();if(e.key==='Escape'){number.value=height.value;number.blur()}};
  const rays=settings.querySelectorAll('[data-ray]');
  rays.forEach((button,i)=>button.onclick=()=>{
   kit.P.hiddenRays=(kit.P.hiddenRays||0)^(1<<i);
   change(kit.P.distance);
  });
  function syncDisplay(mode){
   const unit=mirror&&mode===3?'m':'cm';
   height.value=kit.P.objectHeight??(mirror?2:3);
   height.setAttribute('aria-valuetext',height.value+' '+unit);
   number.value=height.value;
   number.setAttribute('aria-label',heightName+' ('+unit+')');
   number.nextElementSibling.textContent=unit;
   rays.forEach((button,i)=>button.setAttribute('aria-pressed',String(!(kit.P.hiddenRays & (1<<i)))));
  }

  const values=control.querySelector('fieldset'),help=control.querySelector('.bench-help'),link=control.querySelector('.bench-link');
  help.id=prefix+'marks';link.id=prefix+'link';
  values.addEventListener('focusin',e=>{
   const key=e.target.dataset.value;
   for(const mark of scale.querySelectorAll('[data-mark]'))mark.classList.toggle('marked',mark.dataset.mark===key);
  });
  values.addEventListener('focusout',()=>{
   for(const mark of scale.querySelectorAll('.marked'))mark.classList.remove('marked');
  });
  const slider=control.querySelector('input[type=range]'),box=control.querySelector('.bench-range .nb');
  const label=control.querySelector('.field-head label');
  const answer=control.querySelector('.bench-answer'),error=control.querySelector('.bench-error');
  const num=n=>Number.isFinite(n)?String(+n.toFixed(4)):'∞';
  const buttons=control.querySelectorAll('[data-unit]');
  function sync(){
   const {mode,distance}=kit.P;
   if(mirror)for(const btn of host.querySelectorAll('[data-surface]')){
    btn.setAttribute('aria-pressed',String(+btn.dataset.surface===mode));
   }
   const off=mirror?mode===1:mode>=2;
   const ruler=unit==='ruler',cm=unit==='cm';
   control.hidden=settings.hidden=off;scale.hidden=off||!ruler;
   if(!off)syncDisplay(mode);
   if(off)return;
   const b=kit.state.model.readings,plane=!Number.isFinite(b.f);
   buttons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.unit===unit)));
   control.querySelector('.bench-range').hidden=ruler;
   label.textContent=cm?t('Object distance','بُعد الجسم'):t('Distance · % of preset','البُعد كنسبة من القيمة المرجعية');
   const value=cm?b.d:distance;
   slider.min=Math.min(cm?b.base/10:10,value);slider.max=Math.max(cm?b.base*2:200,value);
   slider.step=cm?(mirror&&mode===3?1:.1):.5;
   slider.value=value;
   const suffix=cm?'cm':'%';
   slider.setAttribute('aria-valuetext',num(value)+' '+suffix);
   box.setAttribute('aria-label',label.textContent+' ('+suffix+')');
   box.dataset.value=unit;box.nextElementSibling.textContent=suffix;
   if(document.activeElement!==box)box.value=num(value);
   values.hidden=!ruler&&(!cm||plane);
   values.querySelector('legend').textContent=(ruler?t('Positions','المواضع'):t('Distances','المسافات'))+' ⁦(cm)⁩';
   const keys=ruler?(plane?['object','v']:['object','v','focus','twice']):mirror?['f','radius']:['f'];
   for(const el of values.querySelectorAll('input')){
    const key=el.dataset.value;
    el.parentElement.hidden=!keys.includes(key);
    if(ruler)el.setAttribute('aria-describedby',help.id+(['focus','twice'].includes(key)?' '+link.id:''));
    else el.removeAttribute('aria-describedby');
    if(!el.parentElement.hidden&&document.activeElement!==el)el.value=num(key==='radius'?2*Math.abs(b.f):b[key]);
   }
   help.hidden=!ruler;link.hidden=!ruler||plane;
   answer.hidden=!ruler;
   if(!ruler)return;
   help.textContent=t('Enter each position on the ruler. Marks left of zero are negative.',
    'أدخل قراءة المسطرة عند كل نقطة. القراءات يسار الصفر سالبة.');
   if(!plane)link.textContent=mirror
    ?t('Set F or C. F is halfway between the mirror and C.','غيّر ⁦F⁩ أو ⁦C⁩. تقع ⁦F⁩ في منتصف المسافة بين المرآة و⁦C⁩.')
    :t('Set F or 2F. The other mark follows.','غيّر ⁦F⁩ أو ⁦2F⁩ فتتغيّر القراءة الأخرى تلقائيًا.');
   const term=v=>num(v).replace('-','−'),operand=v=>v<0?'('+term(v)+')':term(v);
   const imageMark=Number.isFinite(b.image)
    ?term(b.v)+(mirror?' − ':' + ')+operand(b.di)+' = '+term(b.image)+' cm':'∞';
   answer.innerHTML='<div>'+t('Object distance','بُعد الجسم')+' <bdi dir="ltr">'+term(b.v)+' − '+operand(b.object)+' = '+term(b.d)+' cm</bdi></div>'+
    '<div>'+t('Image position','موضع الصورة')+' <bdi dir="ltr">'+imageMark+'</bdi></div>';
   // Sorted captions have space even when points coincide. Each line ends
   // on the true coordinate of its point on the ruler.
   const marks=keys.slice();
   if(Number.isFinite(b.image))marks.push('image');
   marks.sort((a,c)=>b[a]-b[c]);
   const first=b[marks[0]],span=b[marks.at(-1)]-first;
   const captions=[],lines=[];
   // Use equal intervals, even when several captions share one point.
   const interval=10**Math.floor(Math.log10(span/5));
   const step=interval*(span/interval>25?5:span/interval>12?2:1);
   for(let i=Math.ceil(first/step);i<=Math.floor((first+span)/step);i++){
    const x=4+92*(i*step-first)/span;
    lines.push('<line class="bench-tick" x1="'+x+'%" y1="14" x2="'+x+'%" y2="'+(i?20:25)+'"/>');
   }
   for(const [i,key] of marks.entries()){
    const x=4+92*(b[key]-first)/span,mid=100*(i+.5)/marks.length;
    const title=key==='focus'?'F':key==='twice'?(mirror?'C':'2F'):names[key];
    captions.push('<span data-mark="'+key+'">'+title+' <bdi dir="ltr">'+term(b[key])+' cm</bdi></span>');
    lines.push('<g data-mark="'+key+'"><line x1="'+mid+'%" y1="0" x2="'+x+'%" y2="14"/><circle cx="'+x+'%" cy="14" r="3"/></g>');
   }
   scale.style.gridTemplateColumns='repeat('+marks.length+',minmax(0,1fr))';
   scale.innerHTML=captions.join('')+'<svg width="100%" height="26" aria-hidden="true"><line x1="2%" y1="14" x2="98%" y2="14"/>'+lines.join('')+'</svg>';
   scale.setAttribute('aria-label',t('Ruler in centimetres','المسطرة بالسنتيمتر'));
  }
  function change(percent){
   // A custom exercise no longer matches the story's fixed measurements.
   if(panel.querySelector('.sk-dots [aria-current=true]'))panel.querySelector('.sk-nav button:last-child').click();
   error.hidden=true;source.value=percent;
   source.dispatchEvent(new Event('input',{bubbles:true}));
  }
  for(const btn of buttons)btn.onclick=()=>{unit=btn.dataset.unit;error.hidden=true;sync()};
  slider.oninput=()=>change(unit==='cm'?+slider.value*100/kit.state.model.readings.base:slider.value);
  for(const el of control.querySelectorAll('input.nb')){
   el.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();el.blur()}
    if(e.key==='Escape'){el.value=el.defaultValue;el.blur();sync()}
   };
   el.onfocus=()=>{el.defaultValue=el.value;el.select()};
   el.onchange=commit;
  }
  function commit(){
   const el=this,b=kit.state.model.readings;
   const result=editBench(b,mirror,el.dataset.value,el.valueAsNumber);
   if(result.error){
    const messages={
     object:t('Place the object to the left.','ضع الجسم إلى اليسار.'),
     focus:t('Use a nonzero focal length.','أدخل بعدًا بؤريًا غير صفري.'),
     range:t('Use distances from 0.1 to 1000 cm.','اختر مسافات من ⁦0.1⁩ إلى ⁦1000 cm⁩.'),
     sign:b.f>0?t('Use a positive focal length.','أدخل بعدًا بؤريًا موجبًا.'):t('Use a negative focal length.','أدخل بعدًا بؤريًا سالبًا.'),
     side:b.f>0?t('F and C go left of this mirror.','تقع البؤرة ومركز التكور يسار هذه المرآة.'):t('F and C go right of this mirror.','تقع البؤرة ومركز التكور يمين هذه المرآة.'),
     number:t('Enter a number.','أدخل رقمًا.')
    };
    error.textContent=messages[result.error];error.hidden=false;el.value=el.defaultValue;return;
   }
   kit.P.bench=result.bench;change(result.distance);
  }

  // Story presets update the original output without firing an input event.
  const observer=new MutationObserver(()=>{error.hidden=true;sync()});
  observer.observe(head.querySelector('output'),{childList:true});
  panel.querySelector('#'+prefix+'mode').addEventListener('input',()=>{error.hidden=true;sync()});
  sync();
 }
 install();
 // SimKit rebuilds the panel when the language changes.
 new MutationObserver(install).observe(panel,{childList:true});
}

// The two pages share the Graphs switch and simulation clock.
function mountMirrorPages(host){
 const scene=host.querySelector('.scene');
 const split=document.createElement('div');split.className='mb-split';
 scene.before(split);split.append(scene);
 const card=document.createElement('section');card.className='mb-card';
 card.innerHTML='<div class="mb-head"><div class="seg"><button type="button" aria-controls="mb-plot"></button><button type="button" aria-controls="mb-work"></button></div>'+
  '<button type="button" class="btn mb-expand"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/></svg></button></div>'+
  '<div class="mb-pages"><div id="mb-plot"><canvas role="img"></canvas></div><div id="mb-work" tabindex="0"></div></div>';
 split.append(card);
 const [graph,calc,expand]=card.querySelectorAll('button');
 const dialog=document.createElement('dialog');
 dialog.className='mb-dialog';host.append(dialog);
 const pages=card.querySelector('.mb-pages'),work=pages.lastElementChild,canvas=card.querySelector('canvas');
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,language,model,travel,dirty=true,locked=0;
 function select(index){
  if(!index&&current)dirty=true;
  current=index;
  graph.setAttribute('aria-pressed',String(!index));calc.setAttribute('aria-pressed',String(!!index));
  work.tabIndex=index?0:-1;
 }
 function go(index,instant=false){
  select(index);
  pages.scrollTo({left:(ar(language)?-1:1)*index*pages.clientWidth,behavior:instant||motion.matches?'instant':'smooth'});
 }
 pages.addEventListener('scroll',()=>{
  if(!pages.clientWidth)return;
  const index=Number(Math.abs(pages.scrollLeft)>pages.clientWidth/2);
  if(index!==current)select(index);
 });
 graph.onclick=()=>go(0);calc.onclick=()=>go(1);
 card.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.target===expand)return;
  if(e.target===work&&['Home','End'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?1:Number((e.key==='ArrowRight')!==ar(language));
  go(next);[graph,calc][next].focus({preventScroll:true});
 });
 pages.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
  const down=e.deltaY>0;
  if(current&&(down?work.scrollTop+work.clientHeight<work.scrollHeight-1:work.scrollTop>1))return;
  if(performance.now()<locked){e.preventDefault();return}
  if(Number(down)===current)return;
  e.preventDefault();locked=performance.now()+400;go(Number(down));
 },{passive:false});
 function size(big){
  if(big&&!dialog.open){dialog.append(card);dialog.showModal();expand.focus()}
  else if(!big&&dialog.open)dialog.close();
  if(!big&&card.parentNode===dialog){split.append(card);expand.focus({preventScroll:true})}
  expand.setAttribute('aria-pressed',String(big));
  expand.title=big?tr(language,'Show bench','إظهار المنضدة'):tr(language,'Enlarge','تكبير');
  expand.setAttribute('aria-label',expand.title);
  expand.querySelector('path').setAttribute('d',big?'M10 4v6H4M14 4v6h6M20 14h-6v6M4 14h6v6':'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6');
 }
 expand.onclick=()=>size(!dialog.open);
 dialog.addEventListener('close',()=>size(false));
 new ResizeObserver(()=>{
  if(!pages.clientWidth)return;
  go(current,true);dirty=true;
 }).observe(pages);
 new MutationObserver(()=>{
  if(dialog.open&&(host.classList.contains('sk-nohud')||host.hasAttribute('data-rays')))size(false);
 }).observe(host,{attributeFilter:['class','data-rays']});
 function update(S,L){
  const m=S.model;
  if(model!==m||language!==L){
   if(language!==L){
    language=L;card.dir=ar(L)?'rtl':'ltr';card.lang=L;
    graph.textContent=tr(L,'Ray diagram','مخطط الأشعة');
    calc.textContent=tr(L,'Calculations','الحسابات');
    card.setAttribute('aria-label',tr(L,'Mirror analysis','تحليل المرآة'));
    dialog.setAttribute('aria-label',card.getAttribute('aria-label'));
    size(dialog.open);go(current,true);
   }
   const equations=[m.law];
   if(m.law===laws.image)equations.push('m = −xᵢ/xₒ = hᵢ/hₒ');
   work.innerHTML='<div class="mb-laws" dir="ltr">'+equations.map(eq=>'<div>'+eq+'</div>').join('')+'</div><dl>'+
    m.rows.map(([key,value])=>'<div><dt>'+key[L]+'</dt><dd dir="ltr">'+value+'</dd></div>').join('')+'</dl>';
   const description=m.reflection?m.rows.slice(1,4).map(([name,value])=>name[L]+' ⁦'+value+'⁩').join(' · '):m.result?.[L]||m.law;
   canvas.setAttribute('aria-label',graph.textContent+' · '+description);
   model=m;dirty=true;
  }
  if(!dirty&&(travel===S.travel||current===1))return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  if(dirty){
   if(canvas.width!==Math.round(w*ratio))canvas.width=Math.round(w*ratio);
   if(canvas.height!==Math.round(h*ratio))canvas.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  ctx.clearRect(0,0,w,h);
  diagram(ctx,{w,h},S,true,L);
  travel=S.travel;dirty=false;
 }
 return update;
}
let updateMirrorPages;

// Keep the actual point on the axis even when the object is exactly at 2F.
// The lens inset and the flat fallback share this projection.
function lensLabels(x,V,m,map,L){
 const axis=map([0,0])[1],placed=[];
 x.textAlign='center';x.textBaseline='middle';x.font='bold 13px system-ui';
 for(const p of m.labels){
  const mark=p.name.en==='F'||p.name.en==='2F',name=p.name[L||'en'];
  const a=map([p.x,0])[0];
  if(a<0||a>V.w)continue;
  const half=x.measureText(name).width/2+3;
  const cx=Math.max(half,Math.min(V.w-half,a));
  let cy=axis+(mark?18:38);
  while(placed.some(q=>Math.abs(q.cx-cx)<q.half+half&&Math.abs(q.cy-cy)<18))cy+=18;
  placed.push({cx,cy,half});
  const color=mark?(name==='F'?rayColors[0]:'#92e2eb'):'#e1eef2';
  if(mark){
   x.fillStyle=x.strokeStyle=color;x.lineWidth=1;
   x.beginPath();x.moveTo(a,axis);x.lineTo(cx,cy-8);x.stroke();
   x.beginPath();x.arc(a,axis,2.5,0,2*Math.PI);x.fill();
  }
  x.lineWidth=3;x.strokeStyle='#172d36';x.strokeText(name,cx,cy);
  x.fillStyle=color;x.fillText(name,cx,cy);
 }
}
function diagram(x,V,S,detail,mirrorLang){
 const m=S.model,plot=mirrorLang&&mirrorPlot(V,m),map=plot?plot.map:project2(V,m),k=map([1,0])[0]-map([0,0])[0];
 function stroke(points,c,width=1,dash=[]){x.beginPath();x.strokeStyle=c;x.lineWidth=width;x.setLineDash(dash);points.forEach((p,i)=>i?x.lineTo(...map(p)):x.moveTo(...map(p)));x.stroke();x.setLineDash([])}
 x.save();x.direction='ltr';
 if(plot&&m.axis){
  const y=map([0,0])[1];x.strokeStyle='#9ab8c3';x.setLineDash([5,5]);x.lineWidth=1.5;
  x.beginPath();x.moveTo(10,y);x.lineTo(V.w-10,y);x.stroke();x.setLineDash([]);
 }else if(m.axis)stroke([[-m.width,0],[m.width,0]],'#698895',1,[4,4]);
 (m.guides||[]).forEach(g=>stroke(g,'#819ba7',1,[4,4]));
 for(const o of m.items){
  if(plot&&m.axis)continue;
  if(o.wait&&S.travel<o.wait)continue;
  const [cx,cy]=map([o.x,o.y]),h=o.size*k;
  x.save();x.translate(cx,cy);x.rotate(-(o.angle||0));x.strokeStyle='#79c9d6';x.fillStyle='#73c1d535';x.lineWidth=2;
  if(o.kind==='medium'){x.fillRect(-o.width*k/2,-o.height*k/2,o.width*k,o.height*k);x.strokeRect(-o.width*k/2,-o.height*k/2,o.width*k,o.height*k)}
  else if(o.kind==='prism'){x.beginPath();x.moveTo(-1.5*k,-2.598*k);x.lineTo(-1.5*k,1.6*k);x.lineTo(1.6*Math.tan(rad(30))*k,1.6*k);x.closePath();x.fill();x.stroke()}
  else if(o.kind==='drop'||o.kind==='eye'){x.beginPath();x.arc(o.kind==='eye'?k:0,0,h,0,2*Math.PI);x.fill();x.stroke()}
  else if(o.kind==='mirror'||o.kind==='lens'){
   const c=o.curve||0,edge=m.reflection?0:c<0&&o.kind==='lens'?.18*h:.025*h,centre=c<0?.035*h:.25*h;
   x.beginPath();x.moveTo(-edge,-h);x.quadraticCurveTo(o.kind==='mirror'?c*.26*h:-2*centre+edge,0,-edge,h);
   if(o.kind==='lens'){x.lineTo(edge,h);x.quadraticCurveTo(2*centre-edge,0,edge,-h);x.closePath()}x.fill();x.stroke();
  }
  else if(['image','virtual','candle','forklift','forkliftImage'].includes(o.kind)){arrow(x,0,0,0,-h,o.wait?'#d0abe7':'#ffcb75',detail?3:2)}
  else if(o.kind==='screen'||o.kind==='detector'){x.fillStyle='#d4dfcf';x.fillRect(-2,-h,4,2*h)}
  else if(o.kind!=='viewer'){x.fillStyle=o.kind==='box'?'#dda85f':'#ebf2dc';x.fillRect(-h/2,-h/2,h,h)}
  x.restore();
 }
 for(const mark of m.depthMarks||[])if(S.travel>=mark.wait)arrow(x,...map([mark.x,mark.y]),...map([mark.x+mark.dx,mark.y]),'#e3ab67',2);
 m.rays.forEach((r,i)=>{if(m.hiddenRays & (1<<i))return;const points=litPoints(r,S.travel);for(let j=1;j<points.length;j++)stroke([points[j-1],points[j]],m.spectral&&(j===1||m.prism&&j===2)?'#fff0d4':r.color,detail?2.4:1.8);const p=map(points.at(-1));x.fillStyle=r.color;x.beginPath();x.arc(...p,2.5,0,2*Math.PI);x.fill()});
 m.extensions.forEach((e,i)=>{if(!(m.hiddenRays & (1<<i))&&S.travel>=e.start)stroke([e.a,e.b],'#cbade0',plot?2:1.4,[4,4])});
 if(m.reflection)reflectionGuides(x,V,m,map,mirrorLang||S.lang,guideStage(m,S.travel),false);
 if(plot){mirrorSymbols(x,S,plot);mirrorLabels(x,V,m,plot,mirrorLang)}
 else if(m.readings)lensLabels(x,V,m,map,S.lang);
 else {x.fillStyle='#e1eef2';x.textAlign='center';x.font='bold 12px system-ui';for(const p of m.labels){x.fillText(p.name[S.lang||'en'],...map([p.x,p.y]))}}
 x.restore();
}


function param(id,en,ar,min,max,step,value,fmt){return {id,label:word(en,ar),min,max,step,value,fmt}}
function pickParam(id,en,ar,options){return param(id,en,ar,0,options.length-1,1,0,(v,L)=>options[v][L])}
const distanceControl=param('distance','Object distance · % of preset','بعد الجسم · نسبة من القيمة المرجعية',10,200,1,100,v=>v+'%');
const surfaceOptions=[word('Plane mirror','مرآة مستوية'),word('Turn mirror','تدوير المرآة'),word('Concave mirror','مرآة مقعّرة'),word('Convex mirror','مرآة محدّبة')];
const lensOptions=[word('Convex lens','عدسة محدّبة'),word('Concave lens','عدسة مقعّرة'),word('Nearsighted eye','عين قصيرة النظر'),word('Farsighted eye','عين طويلة النظر')];
const boundaryOptions=[word('Boundary','سطح فاصل'),word('Optical fibre','ليف بصري'),word('Prism','منشور'),word('Raindrop','قطرة مطر')];
/* OWN NUMBERS */ // Extra guided presets are demonstration choices. Book examples retain the supplied values.
function scene(en,ar,caption,arabic,set,cam='observer'){
 return {label:word(en,ar),caption:word(caption,arabic),set,cam,reset:true,play:true,focus:'path'};
}
const mirrorSet=(mode,distance=100,turn=0)=>({mode,distance,turn});
const lensSet=(mode,distance=100,glasses=0)=>({mode,distance,glasses});
const refSet=(mode,from=0,to=3,angle=30)=>({mode,from,to,angle});
const mirrors=[
 scene('Look into a plane mirror','انظر في مرآة مستوية','Trace the rays back. The image is as tall and as far behind the mirror as the candle is in front. The front–back axis reverses.','مدّ الأشعة المنعكسة إلى الخلف. طول الصورة يساوي طول الشمعة، وبعدها خلف المرآة يساوي بعد الشمعة أمامها. ينعكس اتجاه محور الأمام والخلف.',mirrorSet(0)),
 scene('Example 1 · Turn the mirror','المثال 1 · أدر المرآة','The original angle is 52.0°. Turn the normal 35.0° toward the incident line. Both new angles are 17.0°. The reflected direction turns 70.0°.','زاوية السقوط الأولى 52.0°. أدر العمود المقام 35.0° نحو خط السقوط. تصبح زاويتا السقوط والانعكاس 17.0°، ويدور الشعاع المنعكس 70.0°.',mirrorSet(1,100,35),'zoom'),
 scene('Example 2 · Catch the candle','المثال 2 · استقبل صورة الشمعة','The curvature radius is 20.0 cm, so f = 10.0 cm. The 2.0 cm candle is 30.0 cm away. Watch the rays meet on the screen.','نصف قطر التكور 20.0 cm، لذا f = 10.0 cm. طول الشمعة 2.0 cm وبعدها 30.0 cm. راقب التقاء الأشعة على الشاشة.',mirrorSet(2)),
 scene('Inside the focus','داخل البؤرة','Move the candle inside F. The reflected rays spread. Their backward extensions meet at an upright image.','ضع الشمعة داخل البؤرة. تتباعد الأشعة المنعكسة وتلتقي امتداداتها خلف المرآة عند صورة معتدلة.',mirrorSet(2,20),'zoom'),
 scene('Example 3 · Security mirror','المثال 3 · مرآة المراقبة','A 2.0 m forklift stands 5.0 m from a convex mirror. With f = −0.50 m the image is small, upright and behind the mirror.','تقف رافعة شوكية طولها 2.0 m على بعد 5.0 m من مرآة محدّبة. بعدها البؤري −0.50 m، فتتكوّن صورة صغيرة معتدلة خلفها.',mirrorSet(3))
];
const refraction=[
 scene('Example 4 · Air to float glass','المثال 4 · من الهواء إلى الزجاج','Aim at 30.0° to the normal. The transmitted ray bends toward it in float glass (n = 1.52).','وجّه الشعاع بزاوية 30.0° مع العمود المقام. يقترب منه الشعاع المنكسر في الزجاج المصقول (n = 1.52).',refSet(0)),
 scene('Water tank','حوض الماء','Switch the lower medium. Compare the refracted angle at the same incidence.','غيّر الوسط السفلي. قارن زاوية الانكسار مع تثبيت زاوية السقوط.',refSet(0,0,1)),
 scene('At the critical angle','عند الزاوية الحرجة','Light travels from water to air. At the critical angle the transmitted ray grazes the surface.','ينتقل الضوء من الماء إلى الهواء. عند الزاوية الحرجة يسير الشعاع المنكسر بمحاذاة السطح.',refSet(0,1,0,deg(Math.asin(1/1.33))),'zoom'),
 scene('Total internal reflection','الانعكاس الكلي الداخلي','Increase incidence above the critical angle. All of the ray reflects into the water.','زِد زاوية السقوط على الزاوية الحرجة. ينعكس الشعاع كله داخل الماء.',refSet(0,1,0,52)),
 scene('Glass to air','من الزجاج إلى الهواء','Float glass has a critical angle of 41.1° at an air boundary. Try a smaller angle.','الزاوية الحرجة للزجاج المصقول مع الهواء 41.1°. جرّب زاوية أصغر.',refSet(0,3,0,52)),
 scene('Diamond to air','من الألماس إلى الهواء','Diamond has a critical angle of 24.4° at an air boundary. Compare with water.','الزاوية الحرجة للألماس مع الهواء 24.4°. قارنها بالزاوية الحرجة للماء.',refSet(0,6,0,30)),
 scene('Guide the light','وجّه الضوء','A high-index core guides the ray by repeated total internal reflection at the cladding.','يوجّه القلب ذو معامل الانكسار الأكبر الشعاع بانعكاسات كلية داخلية متكررة عند الغلاف.',refSet(1)),
 scene('Split white light','حلّل الضوء الأبيض','Different colours refract by different amounts. Watch the exit face of the prism.','تنكسر الألوان بزوايا مختلفة. راقب وجه الخروج من المنشور.',refSet(2)),
 scene('Inside a raindrop','داخل قطرة مطر','Follow sunlight into a drop, through one internal reflection, then out. Different colours leave in different directions.','تتبّع ضوء الشمس عند دخوله القطرة ثم انعكاسه مرة داخلها وخروجه. تخرج الألوان في اتجاهات مختلفة.',refSet(3),'zoom')
];
const lenses=[
 scene('Example 5 · Beyond 2F','المثال 5 · أبعد من ضعفي البعد البؤري','A 3.0 cm candle is 32.0 cm from a convex lens with f = 8.0 cm. Catch the smaller inverted image.','شمعة طولها 3.0 cm تبعد 32.0 cm عن عدسة محدّبة بعدها البؤري 8.0 cm. استقبل الصورة المصغّرة المقلوبة.',lensSet(0)),
 scene('Between F and 2F','بين البؤرة وضعف بعدها','Move the candle between F and 2F. The screen receives a larger inverted image.','حرّك الشمعة إلى موضع بين البؤرة وضعف بعدها. تستقبل الشاشة صورة مكبّرة مقلوبة.',lensSet(0,37.5)),
 scene('Magnifier','عدسة مكبّرة','Bring the object closer than the focal length. Trace the emerging rays backward to find the upright image.','اجعل بعد الجسم أقل من البعد البؤري. مدّ الأشعة الخارجة إلى الخلف لتحدّد موضع الصورة المعتدلة.',lensSet(0,12.5)),
 scene('Diverging lens','العدسة المفرّقة','A concave lens spreads the rays from a real object. The virtual image is upright and smaller.','تفرّق العدسة المقعّرة الأشعة الصادرة عن جسم حقيقي. تتكوّن صورة وهمية معتدلة ومصغّرة.',lensSet(1)),
 scene('Nearsighted eye','قصر النظر','Distant light focuses before the retina. Watch the separated spots reach the retina.','يتجمع الضوء القادم من بعيد أمام الشبكية. راقب وصول الأشعة إلى الشبكية في مواضع متفرقة.',lensSet(2)),
 scene('Concave glasses','نظارة بعدسات مقعّرة','A diverging spectacle lens moves the distant image onto the retina.','تنقل العدسة المفرّقة صورة الجسم البعيد إلى الشبكية.',lensSet(2,100,1),'zoom'),
 scene('Farsighted eye','طول النظر','For a near object the uncorrected focus would lie behind the retina.','لجسم قريب يقع موضع تجمع الأشعة خلف الشبكية إذا لم يُصحّح الإبصار.',lensSet(3)),
 scene('Convex glasses','نظارة بعدسات محدّبة','A converging spectacle lens brings the near image onto the retina.','تجعل العدسة المجمّعة صورة الجسم القريب تتكوّن على الشبكية.',lensSet(3,100,1),'zoom')
];


function stateFor(id,P){
 document.getElementById('p-'+id).dataset.mode=P.mode;
 return {model:makeModel(id,P),travel:0,lang:opticsLang};
}
let opticsLang='en';
const opticsKits=window.opticsKits={};
function keyText(el,L){
 el.dir=ar(L)?'rtl':'ltr';
 el.replaceChildren(...[tr(L,'Light path','مسار الضوء'),tr(L,'Virtual extension','امتداد وهمي'),tr(L,'Travel shown in slow motion','انتشار الضوء بالحركة البطيئة')].map(t=>{const span=document.createElement('span');span.textContent=t;return span}));
}
function makeSpec(id,title,params,beats){
 const mod={init(P){benchCards[id]?.close();return stateFor(id,P)},onParam(key,v,S,P){
   if(key==='mode'){delete P.bench;delete P.objectHeight;delete P.hiddenRays}
   const next=stateFor(id,P);
   // A paused ray stays at the same point in its journey during adjustment.
   if(key==='mode'&&opticsKits[id]?.playing===false)next.travel=next.model.end;
   if(key!=='mode'&&opticsKits[id]?.playing===false){
    next.travel=S.travel/S.model.end*next.model.end;
   }
   Object.assign(S,next);
  },
  step(dt,P,S){/* OWN NUMBERS */ S.travel=Math.min(S.model.end,S.travel+dt*2.9)},
  readout(S,P,L){return S.model.rows.map(([k,v])=>[k[L],typeof v==='string'?v:v[L]])},
  badge(S,P,L){return S.travel<S.model.end?tr(L,'Light travelling · slowed','انتشار الضوء · عرض بطيء'):S.model.result?.[L]||tr(L,'Light reached receiver','وصل الضوء إلى المستقبل')},
  draw2d(x,V,C,S){x.fillStyle='#132934';x.fillRect(0,0,V.w,V.h);
   if(id==='mirrors'){diagram(x,V,S,true,opticsLang);return}
   diagram(x,V,S,true);
  },
  hud(x,V,C,S,P,L){
   if(opticsLang!==L&&tab===id)changeLanguage(L,id);
   if(id==='mirrors')updateMirrorPages?.(S,L);
  },three:opticalStage(id)};
 return {id,title,lang:opticsLang,params,beats,module:mod,observePlay:id==='mirrors',cam:'observer',alt:word('Light travelling on an optical bench','ضوء ينتشر على منضدة بصرية'),
  ui:{en:{free:'Tap a part or open More settings.',observer:'Observer',zoom:'Ray view',ride:'At receiver'},ar:{free:'اضغط على جزء أو افتح إعدادات أخرى.',observer:'المراقب',zoom:'منظر الأشعة',ride:'عند المستقبل'}},
  elements:[{id:'path',label:word('Light path','مسار الضوء'),note:word('Solid lines show light. Dashes trace virtual rays backward. Travel is slowed so you can follow it.','تمثّل الخطوط المتصلة مسار الضوء. توضح الخطوط المتقطعة امتدادات الأشعة الوهمية إلى الخلف. أُبطئ العرض لتتبع الضوء.')},
  ...(id==='refraction'?[]:[{id:'construction',label:word('Principal rays','الأشعة الرئيسية'),note:id==='mirrors'
  ?word('For a concave mirror: a parallel ray reflects through F, a ray through F returns parallel, and a ray through C retraces its path. f = r/2.','في المرآة المقعّرة ينعكس الشعاع الموازي مارًّا بالبؤرة، وينعكس المار بالبؤرة موازيًا للمحور، ويعود المار بمركز التكور على مساره. f = r/2.')
  :word('For a thin convex lens: a parallel ray exits through F, a ray through the near focus exits parallel, and a ray through the centre continues straight.','في العدسة المحدّبة الرقيقة يخرج الشعاع الموازي مارًّا بالبؤرة، ويخرج المار بالبؤرة القريبة موازيًا للمحور، ويستمر المار بالمركز في خط مستقيم.')}]),
  {id:'measure',label:word('Measure','قِس'),note:word('Angles are measured from the normal. Positive image distance means a real image.','تُقاس الزوايا من العمود المقام. البعد الموجب للصورة يدل على صورة حقيقية.')}]};
}
const specs={
 mirrors:makeSpec('mirrors',word('Mirrors','المرايا'),[pickParam('mode','Mirror','المرآة',surfaceOptions),{...distanceControl,step:.5},param('turn','Mirror turn','دوران المرآة',-35,35,1,0,v=>qn(v,1)+'°')],mirrors),
 refraction:makeSpec('refraction',word('Refraction','الانكسار'),[pickParam('mode','Experiment','التجربة',boundaryOptions),
 param('from','Incident medium','وسط السقوط',0,6,1,0,(v,L)=>media[v][L]+' · '+indices[v].toFixed(2)),
 param('to','Second medium','الوسط الثاني',0,6,1,3,(v,L)=>media[v][L]+' · '+indices[v].toFixed(2)),
 param('angle','Incidence','زاوية السقوط',0,89,.1,30,v=>qn(v,1)+'°')],refraction),
 lenses:makeSpec('lenses',word('Lenses','العدسات'),[pickParam('mode','Optic','العنصر البصري',lensOptions),{...distanceControl,step:.5},pickParam('glasses','Glasses','النظارة',[word('Off','دون نظارة'),word('On','مع نظارة')])],lenses)
};
function changeLanguage(L,origin){
 opticsLang=L;
 Object.entries(opticsKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 for(const spec of Object.values(specs))spec.lang=L;
 document.documentElement.lang=L;
 mirrorLesson.language();
 document.querySelectorAll('.opt-key').forEach(el=>keyText(el,L));
 document.querySelector('.tb-tag').textContent=tr(L,'Physics · G11','الفيزياء · الصف الحادي عشر');
 const toolLabels={'fs':word('Full screen','ملء الشاشة'),'theme':isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 const reset=document.querySelector('.lg-nav .btn-reset');if(reset){reset.title=tr(L,'Reset','إعادة الضبط');reset.setAttribute('aria-label',reset.title)}
 const titles={
  // One page per topic (Mr Khaled, Dec 19): the bar shows the topic; the 2D/3D switch picks the view.
  home:word('Home','الرئيسية'),intro:word('Mirrors','المرايا'),mirrors:word('Mirrors','المرايا'),
  refraction3d:word('Refraction','الانكسار'),refraction:word('Refraction','الانكسار'),
  lenses3d:word('Lenses','العدسات'),lenses:word('Lenses','العدسات'),chal:word('Challenge','التحدي')
 };
 for(const entry of LAB.screens){
  entry.name=titles[entry.id][L];
  document.querySelector('#p-'+entry.tab).setAttribute('aria-label',entry.name);
 }
 document.querySelectorAll('.lg-home [data-ph] b').forEach(b=>b.textContent=titles[b.parentElement.dataset.ph][L]);
 document.querySelector('.lg-nav .scr')?.setAttribute('dir',ar(L)?'rtl':'ltr');
 document.querySelector('.lg-nav .home')?.setAttribute('aria-label',titles.home[L]);
 document.querySelector('.topbar').dir=ar(L)?'rtl':'ltr';
 flatLessons.forEach(lesson=>lesson.language());
 revealTab();
 document.querySelector('.topbar h1').textContent=tr(L,'Mirrors, Lenses and Refraction','المرايا والعدسات والانكسار');
 document.querySelectorAll('[data-tab]').forEach(b=>{const entry=LAB.screens.find(q=>q.tab===b.dataset.tab);if(entry)b.textContent=entry.name});
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{const key=b.dataset.screen||b.dataset.ph;const t=titles[key];if(t&&b.lastChild?.nodeType===3)b.lastChild.nodeValue=t[L]});
 document.querySelector('#p-chal .solo-in').dir=ar(L)?'rtl':'ltr';renderQuiz();
}

function rayDrawing(svg,s){
  const t=(en,ar)=>tr(opticsLang,en,ar);
  const white='#ebf6fd';
  const w=svg.clientWidth,h=svg.clientHeight,small=w<500;
  let out='';
  function line(x,y,X,Y,color,width=2,dash='',opacity=1){
   out+='<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'" stroke-dasharray="'+(dash||'none')+'"/>';
  }
  function ray(x,y,X,Y,col,part=.5,animate=false){
   if(animate)out+='<g class="mr-leg">';
   line(x,y,X,Y,col,small?1.8:2.3);
   const a=Math.atan2(Y-y,X-x),l=Math.min(small?9:12,Math.hypot(Y-y,X-x)*.28);
   out+='<path transform="translate('+(x+(X-x)*part)+' '+(y+(Y-y)*part)+') rotate('+deg(a)+')" fill="'+col+'" d="M'+l*.6+' 0L-'+l*.5+' '+l*.45+'V-'+l*.45+'Z"/>';
   if(animate){dot(x,y,4,col);out+='</g>';}
  }
  function label(x,y,str,col=white){
   out+='<text x="'+x+'" y="'+y+'" fill="'+col+'">'+str+'</text>';
  }
  function dot(x,y,r,col){
   out+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
  }
  function arrowAt(x,y,Y,col,ghost=false,object=false,dim=false){
   const len=Math.abs(Y-y),a=Math.sign(Y-y)*Math.min(small?12:17,len*.5);
   const pickable=s.activity==='image',kind=object?'object':'image';
   out+='<g class="'+(object?(pickable?'mr-object':'mr-person'):'mr-image')+'" opacity="'+(object?1:(ghost?.81:1)*(dim?.52:1))+'"'+
    (pickable?' data-pick="'+kind+'" tabindex="0" role="button" aria-label="'+(object?t('Object: tap to change','الجسم: انقر لتغييره'):t('Image: tap to see what it is','الصورة: انقر لمعرفة نوعها'))+'"':'')+'>';
   line(x,y,x,Y-a*.66,col,small?4:6,ghost?'6 4':'');
   out+='<path fill="'+col+'" d="M'+x+' '+Y+'l'+a*.54+' '+(-a)+'h'+(-a*1.08)+'Z"/>';
   if(pickable)out+='<rect x="'+(x-22)+'" y="'+(Math.min(y,Y)-12)+'" width="44" height="'+Math.max(44,len+24)+'" fill="transparent"/>';
   out+='</g>';
  }
  function markLabel(x,y,name){
   const width=name==='2F'?32:24;
   out+='<rect class="ray-letter" x="'+(x-width/2)+'" y="'+(y-12)+'" width="'+width+'" height="24" rx="7"/>';
   label(x,y+5,name);
  }
  function axis(y,marks){
   line(8,y,w-8,y,'#9cb7c6',1.5,'7 4');
   for(const [name,x,dy] of marks){
    dot(x,y,4,white);
    if(dy)markLabel(x,y+dy-5,name);else label(x,y+23,name);
   }
  }
  function finish(){
   svg.innerHTML=out;
  }
  function guides(draw){
   out+='<g class="mr-guides">';draw();out+='</g>';
  }
  return {w,h,small,line,ray,label,dot,arrowAt,axis,markLabel,finish,guides,add:m=>{out+=m}};
 }

// These readouts round only the final value. Ray coordinates use unrounded cm.
function shortNumber(n,digits=1){
 return String(+n.toFixed(digits)).replace('-','−');
}
function bendAngles(from,to,angle){
 const n1=indices[from],n2=indices[to],a=rad(angle);
 const ray=transmit([Math.sin(a),-Math.cos(a)],[0,-1],n1,n2);
 return {critical:n1>n2?deg(Math.asin(n2/n1)):null,
  refracted:ray?deg(Math.asin(Math.min(1,ray[0]))):null};
}
function thinLens(f,d,h){
 const di=lensImage(f,d),m=-di/d;
 // Height at the lens and the outgoing slope, in a y-up coordinate system.
 const rays=[{hit:h,slope:-h/f},{hit:0,slope:-h/d}];
 if(!Number.isFinite(di))return {image:null,rays};
 rays.push({hit:m*h,slope:0});
 return {image:{di,m,hi:m*h},rays};
}
function lensFrame(w,h,s,image){
 const radius=Math.abs(s.f),extent=Math.max(2.3*radius,s.d);
 const off=image&&Math.abs(image.di)>1.8*extent;
 const di=off||!image?0:image.di;
 const left=Math.max(extent,s.d*1.1,-di),right=Math.max(2.3*radius,di);
 const k=(w-54)/(left+right);
 const axis=h/2,centre=27+left*k;
 const u=(axis-52)/Math.max(s.h,off?0:Math.abs(image?.hi||0),5);
 return {k,axis,centre,u,off};
}
function revealTab(){
 requestAnimationFrame(()=>document.querySelector('.lg-nav .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));
}
LAB.onScreen=()=>{
 revealTab();
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 requestAnimationFrame(drawAll);
};
document.addEventListener('click',event=>{
  if(!event.target.closest('.lg-nav .home'))return;
  const menu=document.querySelector('.lg-home');
  if(!menu)return;
  menu.dir=ar(opticsLang)?'rtl':'ltr';
  menu.querySelector('h1').textContent=document.querySelector('.topbar h1').textContent;
  const tag=menu.querySelector('.tg');
  if(tag)tag.textContent=document.querySelector('.tb-tag').textContent;
  menu.querySelector('.back').textContent=tr(opticsLang,'← All simulations','جميع المحاكاة →');
});
// The diagram menus use the same values and sign convention as the part cards.
function shapeMenus(mirror){
 const t=(en,ar)=>tr(opticsLang,en,ar);
 const shapes=mirror?[['concave',t('Concave mirror','مرآة مقعّرة')],['convex',t('Convex mirror','مرآة محدّبة')]]:
  [['convex',t('Convex lens','عدسة محدّبة')],['concave',t('Concave lens','عدسة مقعّرة')]];
 const paths=mirror?['M9 2Q21 13 9 24','M17 2Q5 13 17 24']:
  ['M13 2Q1 13 13 24Q25 13 13 2Z','M6 2H20Q12 13 20 24H6Q14 13 6 2Z'];
 return `<div class="ray-menus">
  <label class="ray-menu">
   <svg viewBox="0 0 26 26" aria-hidden="true">${paths.map(d=>`<path d="${d}"/>`).join('')}</svg>
   <strong aria-hidden="true"></strong>
   <select data-optic="shape" aria-label="${mirror?t('Mirror type','نوع المرآة'):t('Lens type','نوع العدسة')}">
    ${shapes.map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}
   </select>
  </label>
  <label class="ray-menu ray-focal">
   <span aria-hidden="true">${t('Focal length','البعد البؤري')}</span><bdi dir="ltr" aria-hidden="true"></bdi>
   <select data-optic="f" dir="ltr" aria-label="${t('Focal length','البعد البؤري')}"></select>
  </label>
 </div>`;
}
function arrowButtons(mirror){
 const t=(en,ar)=>tr(opticsLang,en,ar);
 return `<button type="button" data-inspect="object" aria-haspopup="dialog" aria-label="${t('Edit object distance and height','غيّر بُعد الجسم وطوله')}">
  ${t('Object','الجسم')}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 13L14 2L18 6L7 17L2 18Z M11 5L15 9"/></svg>
 </button>
 <button type="button" data-inspect="image" aria-haspopup="dialog" aria-label="${t('See image details','اعرض تفاصيل الصورة')}">
  ${t('Image','الصورة')}<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9V14M10 6V6.2"/></svg>
 </button>${mirror?'<span>'+t('Extension','امتداد')+'</span>':''}`;
}
function diagramTip(){
 return tr(opticsLang,'Choose a shape or focal length above. Tap Object to change its distance or height. Tap Image or a letter to learn more.',
  'اختر الشكل أو البعد البؤري من الأعلى. انقر «الجسم» لتغيير بُعده أو طوله، أو «الصورة» أو أحد الحروف لمعرفة المزيد.');
}
function syncMenus(bar,board,f){
 const menus=bar.querySelector('.ray-menus');
 if(!menus)return;
 const negative=f<0,shape=menus.querySelector('[data-optic=shape]'),focus=menus.querySelector('[data-optic=f]');
 if(menus.dataset.negative!==String(negative)){
  menus.dataset.negative=negative;
  shape.selectedIndex=Number(negative);
  menus.querySelector('strong').textContent=shape.selectedOptions[0].textContent;
  focus.innerHTML=Array.from({length:13},(_,i)=>`<option value="${i+3}">${negative?'−':'+'}${i+3} cm</option>`).join('');
 }
 const distance=String(Math.abs(f));
 if(focus.value!==distance)focus.value=distance;
 const shown=menus.querySelector('bdi');
 if(shown.textContent!==focus.selectedOptions[0].textContent)shown.textContent=focus.selectedOptions[0].textContent;
 for(const button of board.querySelectorAll('[data-inspect]')){
  button.disabled=!board.querySelector('[data-pick="'+button.dataset.inspect+'"]');
 }
}

function mediumOptions(){
 return media.map((m,i)=>`<option value="${i}">${m[opticsLang]} · ⁦n = ${indices[i].toFixed(2)}⁩</option>`).join('');
}
// The 3D benches expose the existing card values in their native units.
const benchCards={};
function mountBenchCards(host,kit,id){
 const mirror=id==='mirrors',scene=kit.el,panel=host.querySelector('.panel');
 const mode=mirror?'mirror':id==='lenses'?'lens':'bend';
 function state(){
  const p=kit.P,b=kit.state.model.readings;
  if(mode==='bend')return p;
  return {...b,h:p.objectHeight??(mirror?2:3),metres:mirror&&p.mode===3,
   plane:mirror&&p.mode===0,turning:mirror&&p.mode===1,turn:p.turn};
 }
 function image(s){
  if(!Number.isFinite(s.di))return null;
  const m=-s.di/s.d;
  return {di:s.di,m,hi:m*s.h};
 }
 function apply(key,value){
  if(key==='shape'){
   key='mode';
   value=mirror?{plane:0,concave:2,convex:3}[value]:Number(value==='concave');
   if(value===kit.P.mode)return;
  }else if(key==='d'||key==='f'){
   const b=kit.state.model.readings;
   const edit=editBench(b,mirror,key==='d'?'cm':'f',key==='d'?value:Math.sign(b.f)*value);
   if(edit.error)return;
   kit.P.bench=edit.bench;key='distance';value=edit.distance;
  }else if(key==='h')key='height';
  // Leave a fixed textbook example before customising its measurements.
  if(panel.querySelector('.sk-dots [aria-current=true]'))panel.querySelector('.sk-nav button:last-child').click();
  const input=panel.querySelector('#sk-'+id+'-'+key);
  input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
  cards.refresh(key==='mode');
 }
 const cards=partCards(scene,mode,state,image,apply,true);
 function install(){
  const controls=panel.querySelector(':scope > .group:has(.field)');
  if(!controls)return;
  cards.close();
  const t=(en,ar)=>tr(panel.lang,en,ar);
  const settings=document.createElement('details');
  settings.className='bench-settings';
  settings.innerHTML='<summary>'+t('More settings','إعدادات أخرى')+'</summary>';
  controls.before(settings);
  settings.append(controls,panel.querySelector('.group:has(.sk-parts)'));
  const hint=host.querySelector('.opt-key');
  hint.dataset.tip=t('Tap a part to change it.','اضغط على جزء لتغييره.');
 }
 install();
 new MutationObserver(install).observe(panel,{childList:true});
 return cards;
}

// Reuse the same card in the diagrams and on the bench. Keep the controls
// mounted while stepping so that keyboard focus stays on the same button.
function partCards(svg,mode,state,image,apply,spatial=false){
 const t=(en,ar)=>tr(opticsLang,en,ar),bdi=v=>'<bdi dir="ltr">'+v+'</bdi>';
 const mirror=mode==='mirror',boardEl=spatial?svg:svg.closest('.mr-board');
 const card=document.createElement('div');
 card.className='mr-card';card.hidden=true;card.setAttribute('role','dialog');
 if(!spatial)boardEl.append(card);
 let pick=null,press=null,source,anchor;
 const partOf=el=>el.dataset.inspect||el.dataset.ray||el.dataset.pick||({d:'object',h:'object',f:'F',angle:'incident'})[el.dataset.knob];
 function title(key){
  const s=state();
  if(key==='from'||key==='to')return media[s[key]][opticsLang];
  return {
   screen:t('Screen','الشاشة'),mirror:t('Mirror','المرآة'),lens:t('Lens','العدسة'),object:t('Object','الجسم'),image:t('Image','الصورة'),
   F:'F · '+t('focal point','البؤرة'),C:'C · '+t('centre of curvature','مركز التكور'),V:'V · '+t('vertex','القطب'),
   O:'O · '+t('optical centre','المركز البصري'),'2F':'2F · '+t('twice the focal length','ضعفا البعد البؤري'),
   incident:t('Incident ray','الشعاع الساقط'),refracted:t('Refracted ray','الشعاع المنكسر'),
   normal:t('Normal','العمود المقام'),critical:t('Critical angle','الزاوية الحرجة')
  }[key];
 }
 function stepper(key,name,symbol){
  return '<div class="mr-stepper"><span>'+name+' '+bdi(symbol)+'</span><button type="button" data-step="'+key+'" data-dir="-1" aria-label="'+t('Less','أقل')+': '+name+'">−</button>'+
   '<output dir="ltr" data-out="'+key+'"></output><button type="button" data-step="'+key+'" data-dir="1" aria-label="'+t('More','أكثر')+': '+name+'">+</button></div>';
 }

 function buildCard(){
  let body='';
  if(pick===mode||pick==='F'){
   const s=state(),shapes=mirror?['concave','convex']:['convex','concave'];
   if(mirror&&spatial)shapes.unshift('plane');
   if(pick===mode&&!s.turning)body='<div class="seg">'+shapes.map(v=>
    '<button type="button" class="btn" data-set="'+v+'">'+(v==='plane'?t('Plane','مستوية'):v==='convex'?t('Convex','محدّبة'):t('Concave','مقعّرة'))+'</button>').join('')+'</div>';
   if(s.turning)body+=stepper('turn',t('Mirror turn','دوران المرآة'),'');
   else if(!s.plane)body+=stepper('f',t('Focal length','البعد البؤري'),'f');
  }
  if(pick==='object')body=stepper('d',mirror?t('Distance from V','البعد عن القطب'):t('Distance from O','البعد عن المركز'),'dₒ')+stepper('h',t('Height','الطول'),'hₒ');
  if(pick==='image')body='<p class="mr-card-kind" data-out="kind"></p>';
  if(['image','C','refracted','critical'].includes(pick))body+='<p class="mr-card-num" dir="ltr" data-out="values"></p>';
  if(pick==='incident')body=stepper('angle',t('Angle of incidence','زاوية السقوط'),'θ₁');
  if(pick==='from'||pick==='to')body='<label>'+ (pick==='from'?t('From','من'):t('To','إلى'))+
   '<select data-medium="'+pick+'">'+mediumOptions()+'</select></label>';
  card.innerHTML='<div class="mr-card-head"><strong data-out="title"></strong><button type="button" class="mr-card-x" data-close aria-label="'+t('Close','إغلاق')+'">×</button></div>'+
   '<p class="mr-card-means" data-out="means"></p>'+body;
 }
 function refresh(){
  if(!pick)return;
  if(!spatial&&!svg.querySelector('[data-pick="'+pick+'"]'))return close();
  const s=state(),set=(k,v)=>{const el=card.querySelector('[data-out="'+k+'"]');if(el&&el.textContent!==v)el.textContent=v};
  set('title',title(pick));card.setAttribute('aria-label',title(pick));
  if(mode==='bend'){
   const {refracted,critical}=bendAngles(s.from,s.to,s.angle);
   if(pick==='from'||pick==='to'){
    set('means',t('n tells us how much this medium slows light.','يبيّن معامل الانكسار n مقدار تباطؤ الضوء في هذا الوسط.'));
    card.querySelector('select').value=s[pick];
   }else if(pick==='normal')set('means',t('This line is at 90° to the boundary. Measure both angles from it.','يصنع هذا الخط زاوية قائمة مع السطح الفاصل، ونقيس منه الزاويتين.'));
   else if(pick==='incident'){
    set('means',t('The incoming ray meets the boundary here.','يصل هذا الشعاع إلى السطح الفاصل.'));
    set('angle',shortNumber(s.angle,1)+'°');
   }else if(pick==='refracted'){
    set('means',t('Refraction is a change in direction as light changes speed in a new medium.','الانكسار هو تغيّر اتجاه الضوء عند تغيّر سرعته في وسط آخر.'));
    set('values',t('Angle of refraction','زاوية الانكسار')+'  ⁦θ₂ = '+qn(refracted,1)+'°⁩');
   }else if(pick==='critical'){
    set('means',t('At this angle the ray travels along the boundary. Above it all the light reflects back.','عند هذه الزاوية يسير الشعاع بمحاذاة السطح الفاصل، وفوقها ينعكس الضوء كله.'));
    set('values','θc = '+qn(critical,1)+'°');
   }
  }else{
   const {f,d,h,far}=s,unit=s.metres?' m':' cm';
   const length=v=>s.metres?shortNumber(v/100,3):shortNumber(v);
   const convex=mirror?f<0:f>0,fmt=shortNumber,signed=(v,digits)=>(v>0?'+':'')+fmt(v,digits);
   const focus=mirror?
    (f<0?t('Reflected rays seem to come from F behind the mirror.','تبدو الأشعة المنعكسة كأنها صادرة من البؤرة خلف المرآة.'):
     t('Parallel rays meet here after reflection.','تلتقي الأشعة المتوازية هنا بعد انعكاسها.')):
    (f<0?t('Parallel rays spread out as if they came from the focus on the object side.','تتفرّق الأشعة المتوازية وكأنها صادرة من البؤرة في جهة الجسم.'):
     t('Parallel rays meet at the focus on the far side of the lens.','تلتقي الأشعة المتوازية عند البؤرة في الجهة المقابلة للجسم.'));
   set('means',{
    screen:s.di>0&&Number.isFinite(s.di)?t('Light meets on this screen to form a sharp image.','يتجمّع الضوء على الشاشة ليكوّن صورة واضحة.'):
     t('The rays do not meet on this screen.','لا تلتقي الأشعة على هذه الشاشة.'),
    mirror:s.turning?t('Turn the mirror by 1° and the reflected ray turns by 2°.','أدر المرآة درجة واحدة فيدور الشعاع المنعكس درجتين.'):
     s.plane?t('The image is as far behind a plane mirror as the object is in front.','بُعد الصورة خلف المرآة المستوية يساوي بُعد الجسم أمامها.'):
     t('Concave curves in, like a cave. Convex bulges out.','المرآة المقعّرة منحنية إلى الداخل، والمحدّبة بارزة إلى الخارج.'),
    lens:t('A convex lens brings parallel rays together. A concave lens spreads them apart.','تجمع العدسة المحدّبة الأشعة المتوازية، وتفرّقها العدسة المقعّرة.'),
    object:spatial&&!mirror?t('The candle is the object in front of the lens.','الشمعة هي الجسم الموضوع أمام العدسة.'):mirror?t('The thing in front of the mirror.','الشيء الموضوع أمام المرآة.'):t('The arrow is the object in front of the lens.','يمثّل السهم الجسم الموضوع أمام العدسة.'),
    image:t('Where the rays meet, or seem to meet.','المكان الذي تلتقي فيه الأشعة أو تبدو كأنها تلتقي فيه.'),
    F:focus,
    C:t('The centre of the circle the mirror is cut from. C is twice as far from V as F.','مركز الدائرة التي قُطعت منها المرآة، وبُعده عن القطب ضعف بُعد البؤرة.'),
    V:t('The middle of the mirror. We measure every distance from V.','منتصف المرآة، ومنه نقيس جميع الأبعاد.'),
    O:t('A ray through the middle of a thin lens goes straight.','يمرّ الشعاع عبر مركز العدسة الرقيقة دون انحراف.'),
    '2F':t('This point is twice as far from the lens as F.','بُعد هذه النقطة عن العدسة يساوي ضعف البعد البؤري.')
   }[pick]);
   const distance=v=>(v>0?'+':'')+length(v)+unit;
   if(s.turning)set('turn',s.turn+'°');
   if(Number.isFinite(f))set('f',distance(f));
   if(d!=null)set('d',far?'∞':length(d)+unit);
   set('h',fmt(h)+unit);
   if(pick==='C')set('values','C = 2f = '+distance(2*f));
   if(pick==='image'){
    const img=image(s);
    if(!img)return close();
    set('kind',img.di<0?t('Virtual. The rays only seem to meet. A screen cannot show this image.','وهمية. تبدو الأشعة كأنها تلتقي، ولا يمكن استقبال الصورة على شاشة.'):
     t('Real. Light meets here. A screen can show the image.','حقيقية. يلتقي الضوء هنا، ويمكن استقبال الصورة على شاشة.'));
    set('values','dᵢ = '+distance(img.di)+'    hᵢ = '+signed(img.hi,s.metres?2:1)+unit+'    m = '+signed(img.m,s.metres?3:2));
   }
   const shape=s.plane?'plane':convex?'convex':'concave';
   for(const b of card.querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',b.dataset.set===shape);
  }
  const lim=spatial?{d:[.1,1000],f:[.1,1000],h:[.5,6],angle:[0,89],turn:[-35,35]}:{d:[1,45],h:[1,7],f:[3,15],angle:[0,89]};
  for(const b of card.querySelectorAll('[data-step]')){
   const k=b.dataset.step,n=k==='turn'?s[k]:Math.abs(s[k]);
   b.disabled=+b.dataset.dir<0?n<=lim[k][0]:n>=lim[k][1];
  }
  position();
 }
 function position(){
  const board=boardEl.getBoundingClientRect(),narrow=board.width<560;
  card.classList.toggle('mr-card-dock',narrow);
  if(narrow){if(card.parentElement===boardEl)(boardEl.closest('.mb-split')||boardEl).after(card);card.style.left=card.style.top='';return}
  if(card.parentElement!==boardEl)boardEl.append(card);
  const x=anchor.x*board.width,y=anchor.y*board.height;
  // Use the corner that hides least of the object, the image and the tapped part.
  const cw=card.offsetWidth,ch=card.offsetHeight,W=board.width,H=svg.clientHeight;
  if(spatial){
   // Prefer the clear edge on the tapped side, leaving room to see
   // the rays move. Keep the buttons still during repeated adjustments.
   const edge=x<W/2?Math.min(x-60,...anchor.bounds.map(r=>r.x-r.width/2))-cw-12:
    Math.max(x+60,...anchor.bounds.map(r=>r.x+r.width/2))+12;
   card.style.left=Math.max(8,Math.min(W-cw-8,edge))+'px';
   card.style.top=Math.max(8,Math.min(H-ch-8,y-ch*.72))+'px';
   return;
  }
  const keep=[...boardEl.querySelectorAll('[data-pick=object],[data-pick=image],.medium-choice')].map(el=>el.getBoundingClientRect())
   .map(r=>({l:r.left-board.left,t:r.top-board.top,r:r.right-board.left,b:r.bottom-board.top,w:3}));
  keep.push({l:x-30,t:y-30,r:x+30,b:y+30,w:6});
  const spots=[[8,8],[W-cw-8,8],[8,H-ch-8],[W-cw-8,H-ch-8]];
  const cost=([L,T])=>keep.reduce((sum,k)=>sum+k.w*Math.max(0,Math.min(L+cw,k.r)-Math.max(L,k.l))*Math.max(0,Math.min(T+ch,k.b)-Math.max(T,k.t)),0);
  const [L,T]=spots.reduce((a,b)=>cost(b)<cost(a)?b:a);
  card.style.left=L+'px';card.style.top=Math.max(8,T)+'px';
 }
 function outside(e){
  if(!card.contains(e.target)&&!svg.contains(e.target))close();
 }
 function escape(e){
  if(e.key==='Escape'){e.preventDefault();close(true)}
 }
 function close(restore=false){
  document.removeEventListener('keydown',escape);
  document.removeEventListener('pointerdown',outside,true);
  pick=null;card.hidden=true;
  if(spatial)card.remove();
  if(restore){
   const origin=typeof source==='number'?svg.querySelectorAll('[data-pick],[data-knob]')[source]:source;
   origin?.focus({preventScroll:true});
  }
 }
 function open(el,x,y,keyboard,part=partOf(el),bounds){
  const b=boardEl.getBoundingClientRect();
  source=spatial?svg:el.dataset.inspect?el:[...svg.querySelectorAll('[data-pick],[data-knob]')].indexOf(el.dataset.ray?svg.querySelector('[data-pick="'+el.dataset.ray+'"]'):el);
  anchor={x:(x-b.left)/b.width,y:(y-b.top)/b.height,bounds};
  document.addEventListener('keydown',escape);
  document.addEventListener('pointerdown',outside,true);
  if(spatial&&!card.isConnected)boardEl.append(card);
  pick=part;buildCard();card.hidden=false;refresh();
  if(keyboard)(card.querySelector('select,button:not([data-close]):enabled')||card.querySelector('[data-close]')).focus({preventScroll:true});
  if(card.classList.contains('mr-card-dock')){
   const bottom=document.querySelector('.lg-nav')?.getBoundingClientRect().top||innerHeight;
   const rect=card.getBoundingClientRect();
   if(rect.bottom>bottom-6||rect.top<b.bottom)boardEl.scrollIntoView({block:'start'});
  }
 }
 boardEl.addEventListener('click',e=>{
  const button=e.target.closest('[data-inspect]');
  if(!button)return;
  const r=button.getBoundingClientRect();
  open(button,r.x+r.width/2,r.y+r.height/2,e.detail===0);
 });
 card.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))return close(true);
  const k=b.dataset.step,s=state();
  if(k){
   let v=(k==='turn'?s[k]:Math.abs(s[k]))+(k==='h'?.5:1)*Number(b.dataset.dir);
   if(spatial){
    if(k==='d'||k==='f')v=Math.min(1000,Math.max(.1,v));
    if(k==='angle')v=Math.min(89,Math.max(0,v));
   }
   apply(k,v);
  }
  else if(b.dataset.set)apply('shape',b.dataset.set);
 });
 card.addEventListener('change',e=>{if(e.target.dataset.medium)apply(e.target.dataset.medium,+e.target.value)});
 if(spatial){
  card.classList.add('bench-card');
  for(const event of ['pointerdown','pointerup','pointermove','wheel'])card.addEventListener(event,e=>e.stopPropagation());
  card.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
  new ResizeObserver(()=>{if(pick)position()}).observe(boardEl);
  return {
   tap(part,info,tags){
    if(!part)return close();
    card.dir=ar(info.lang)?'rtl':'ltr';
    const bounds=tags.map(t=>t.target.userData.rect).filter(Boolean);
    open(svg,info.x,info.y,false,part,bounds);
   },
   refresh(rebuild){if(rebuild)buildCard();refresh()},close
  };
 }
 svg.addEventListener('keydown',e=>{
  const el=e.target.closest('[data-pick],[data-knob]');
  if(!el||!['Enter',' '].includes(e.key))return;
  e.preventDefault();const r=el.getBoundingClientRect();
  open(el,r.left+r.width/2,r.top+r.height/2,true);
 });
 svg.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  let el=e.target.closest('[data-pick],[data-knob],[data-ray]');
  // The invisible edge of the 48 px handle can reach over a reduced image.
  // Give a tap on the visible arrow priority. A drag still uses the handle.
  if(el?.dataset.knob==='f'){
   const image=svg.querySelector('[data-pick="image"]');
   if(image){
    const r=image.getBoundingClientRect(),ring=el.querySelector('.ring').getBoundingClientRect();
    const offset=Math.hypot(e.clientX-ring.x-ring.width/2,e.clientY-ring.y-ring.height/2);
    if(offset>ring.width/2&&Math.abs(e.clientX-r.x-r.width/2)<12&&e.clientY>=r.top&&e.clientY<=r.bottom)el=image;
   }
  }
  press=el?{el,x:e.clientX,y:e.clientY,id:e.pointerId}:null;
  if(!el)close();
 });
 svg.addEventListener('pointermove',e=>{
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>=5){press=null;close()}
 });
 svg.addEventListener('pointercancel',()=>{press=null});
 svg.addEventListener('pointerup',e=>{
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<5)open(press.el,e.clientX,e.clientY,false);
  press=null;
 });
 function menuChange(e){
  const key=e.target.dataset.optic;
  if(!key)return;
  close();apply(key,key==='shape'?e.target.value:+e.target.value);
 }
 return {close,refresh,menuChange};
}

const flatLessons=new Map();
function flatLesson(id){
 const host=$('#p-'+id),lens=id==='focus',find=sel=>host.querySelector(sel);
 const t=(en,ar)=>tr(opticsLang,en,ar),bdi=x=>`<bdi dir="ltr">${x}</bdi>`;
 const initial=()=>lens?{d:32,h:3,f:8,rays:[true,true,true]}:
  {from:0,to:3,angle:30,reflection:false,critical:false,numbers:true};
 let s=initial(),svg,drag,frame,active=false,step=0,timer,cards;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const gold='#ffd373',violet='#dfb5ff',aqua='#62e1f2',white='#ebf6fd';
 const colors=[aqua,'#ff9a99','#88edba'];
 const names=()=>({
  d:t('Object distance','بُعد الجسم'),h:t('Object height','طول الجسم'),f:t('Focal length','البعد البؤري'),
  angle:t('Angle of incidence','زاوية السقوط')
 });
 const bounds={d:[1,45,.1],h:[1,7,.5],f:[3,15,1],angle:[0,89,1]};
 function slider(key){
  const [min,max,inc]=bounds[key],uid=id+'-'+key;
  return `<div class="field"><div class="field-head"><label for="${uid}">${names()[key]}</label>
   <output class="val" dir="ltr" for="${uid}"></output></div>
   <input id="${uid}" data-field="${key}" type="range" dir="ltr" min="${min}" max="${max}" step="${inc}"></div>`;
 }
 function button(key,text){
  return `<button class="btn" type="button" data-act="${key}">${text}</button>`;
 }
 function check(key,text,on){
  return `<label class="mr-check"><input type="checkbox" data-field="${key}" ${on?'checked':''}>${text}</label>`;
 }
 function menu(key,name){
  return `<label class="mr-select">${name}<select data-field="${key}">${mediumOptions()}</select></label>`;
 }
 function mediumChoice(key){
  const name=key==='from'?t('Change upper medium','غيّر الوسط العلوي'):t('Change lower medium','غيّر الوسط السفلي');
  return `<label class="medium-choice" data-side="${key}">
   <strong aria-hidden="true"></strong><bdi dir="ltr" aria-hidden="true"></bdi>
   <select data-choice="${key}" aria-label="${name}">${mediumOptions()}</select>
  </label>`;
 }
 function lensControls(){
  const zones=[t('Beyond 2F','أبعد من 2F'),t('At 2F','عند 2F'),t('Between F and 2F','بين F و2F'),t('At F','عند F'),t('Inside F','بين البؤرة والعدسة')];
  const rays=[t('Parallel ray','الشعاع الموازي'),t('Centre ray','شعاع المركز'),t('Focal ray','شعاع البؤرة')];
  return `<p class="mr-tip">${diagramTip()}</p>
   <details class="mr-more"><summary>${t('More settings','إعدادات أخرى')}</summary>
   <div class="mr-lead">${t('Lens','العدسة')}</div>
   <div class="seg">${button('convex',t('Convex','محدّبة'))}${button('concave',t('Concave','مقعّرة'))}</div>
   ${slider('d')}
    <div class="mr-zones">${zones.map((z,i)=>button('zone'+i,z)).join('')}</div>
    ${button('example',t('Example 5','مثال ٥'))}${slider('f')}${slider('h')}
    <strong>${t('Choose rays','اختر الأشعة')}</strong>
    ${rays.map((name,i)=>check('ray'+i,`<i style="background:${colors[i]}"></i>${name}`,s.rays[i])).join('')}
    <details><summary>${t('How to calculate','طريقة الحساب')}</summary><div class="flat-work" dir="ltr"></div></details>
   </details>`;
 }
 function bendControls(){
  return `<p class="mr-tip">${t('Choose a material in either box to change n. Tap a ray or the normal to learn more.','اختر مادّة من أحد المربّعين لتغيير معامل الانكسار n. انقر شعاعًا أو العمود المقام لمعرفة المزيد.')}</p>
   <details class="mr-more"><summary>${t('More settings','إعدادات أخرى')}</summary>
    ${menu('from',t('From','من'))}${menu('to',t('To','إلى'))}
    ${slider('angle')}
    ${check('reflection',t('Show reflected ray','أظهر الشعاع المنعكس'),s.reflection)}
    ${check('critical',t('Show critical angle','أظهر الزاوية الحرجة'),s.critical)}
    ${check('numbers',t('Show numbers','أظهر الأعداد'),s.numbers)}
   </details>`;
 }
 function layout(){
  cards?.close();
  const help=find('.panel > .lg-help');
  const open=find('.mr-more')?.open,math=find('.mr-more details')?.open;
  host.dir=ar(opticsLang)?'rtl':'ltr';host.lang=opticsLang;
  host.innerHTML=`<div class="play">
   <div class="mr-bar">${lens?shapeMenus(false):'<strong class="mr-title">'+t('Refraction','الانكسار')+'</strong>'}
    ${lens?'':bdi(laws.snell)}${button('lang',t('العربية','English'))}</div>
   <div class="mr-stage">
    <div class="mr-board"><svg dir="ltr" role="group"></svg>
     ${lens?'':mediumChoice('from')+mediumChoice('to')}
     <div class="flat-legend">${lens?arrowButtons(false):
      `<span>${t('Incident ray','الشعاع الساقط')}</span><span class="exit-ray"></span>`}</div>
    </div>
    <div class="mr-readout"><strong class="flat-title" role="status"></strong>
    ${lens?`<div class="flat-steps">${button('play',t('Play','تشغيل'))}${button('step',t('Step','خطوة'))}${button('all',t('Show all','أظهر الكل'))}</div>`:''}</div>
    <div class="flat-values"></div><div class="flat-note"></div>
    <div class="flat-key">${lens?t('<b>O</b> Optical centre, the middle of the lens · <b>F</b> Focal point · <b>2F</b> Twice the focal length',
     '<b>O</b> المركز البصري في وسط العدسة · <b>F</b> البؤرة · <b>2F</b> ضعفا البعد البؤري'):
     t('<b>Normal</b> A line at 90° to the boundary · <b>n</b> Index of refraction, how much the medium slows light · <b>θ</b> Angle from the normal',
     '<b>العمود المقام</b> خط يصنع زاوية 90° مع السطح الفاصل · <b>n</b> معامل الانكسار، يبيّن مقدار تباطؤ الضوء في الوسط · <b>θ</b> زاوية تُقاس من العمود المقام')}</div>
   </div></div>
   <aside class="panel mr-pane"><div class="group mr-group">${lens?lensControls():bendControls()}</div></aside>`;
  if(help)find('.panel').prepend(help);
  if(open)find('.mr-more').open=true;
  if(math)find('.mr-more details').open=true;
  svg=find('.mr-board>svg');resize.disconnect();resize.observe(svg);
  cards=partCards(svg,lens?'lens':'bend',()=>s,v=>thinLens(v.f,v.d,v.h).image,(key,value)=>{
   if(key==='shape'){stop();s.f=(value==='convex'?1:-1)*Math.abs(s.f)}
   else if(key==='from'||key==='to')s[key]=value;
   else return change(key,value);
   paint();
  });
  if(lens)find('.mr-bar').addEventListener('change',cards.menuChange);
  svg.addEventListener('pointerdown',startDrag);
  svg.addEventListener('pointermove',moveDrag);
  svg.addEventListener('lostpointercapture',()=>{drag=null;paint()});
  svg.addEventListener('keydown',keyMove);
  paint();
 }
 function knob(g,key,x,y){
  const [min,max]=bounds[key],n=Math.abs(s[key]),vertical=key==='h';
  const color=key==='f'?white:gold;
  g.add(`<g class="mr-knob" data-knob="${key}" tabindex="0" role="slider" aria-label="${names()[key]}"
   aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${n}" aria-valuetext="${n}${key==='angle'?'°':' cm'}"
   aria-orientation="${vertical?'vertical':'horizontal'}" transform="translate(${x} ${y})">
   <circle r="24" fill="transparent"/><circle class="ring" r="11" fill="#0f2233" stroke="${color}" stroke-width="2.5"/>
   <path transform="rotate(${vertical?90:key==='angle'?s.angle:0})" d="M-7 0L-2 -5V5Z M7 0L2 -5V5Z" fill="${color}"/></g>`);
 }
 function result(title,readings,note){
  find('.flat-title').textContent=title;
  find('.flat-values').innerHTML=readings.map(([name,value])=>`<span>${name} ${bdi(value)}</span>`).join('');
  find('.flat-note').textContent=note;
  svg.setAttribute('aria-label',title+'. '+note);
 }

 function target(key,name){
  return `class="mr-pick" data-pick="${key}" tabindex="0" role="button" aria-label="${name}"`;
 }
 function drawBoundary(g){
  const {w,h,line,ray,label,small}=g,x=w/2,y=h/2;
  const {critical,refracted}=bendAngles(s.from,s.to,s.angle);
  find('[data-field=critical]').disabled=critical===null;
  const tir=refracted===null,a=rad(s.angle),b=rad(refracted);
  const upper=find('[data-side=from]');
  frame={x,y};
  function medium(i,top){
   const tint=['#213a4c','#144966','#244e58','#22555f','#354860','#3a4368','#494369'][i];
   g.add(`<rect width="${w}" y="${top?0:y}" height="${y}" fill="${tint}"/>`);
   const key=top?'from':'to',box=top?upper:find('[data-side=to]');
   const value=box.querySelector('bdi');
   if(value.hidden===s.numbers)value.hidden=!s.numbers;
   if(box.dataset.index!==String(i)){
    box.dataset.index=i;
    box.querySelector('strong').textContent=media[i][opticsLang];
    value.textContent='n = '+indices[i].toFixed(2);
    box.querySelector('select').value=i;
    find('[data-field="'+key+'"]').value=i;
   }
   const name=(top?t('From','من'):t('To','إلى'))+' '+media[i][opticsLang];
   g.add(`<rect ${target(top?'from':'to',name)} x="12" width="${w-24}" y="${top?0:y+8}" height="${y-8}"/>`);
  }
  medium(s.from,true);medium(s.to,false);
  // Keep the whole 48 px handle clear of the upper selector at every angle.
  const gap=Math.hypot(Math.max(0,x-upper.offsetLeft-upper.offsetWidth),Math.max(0,y-upper.offsetTop-upper.offsetHeight));
  const reach=Math.max(12,Math.min(x-30,y-46,gap-25)),r=Math.min(68,reach*.52);
  line(0,y,w,y,white,2);line(x,6,x,h-6,white,1.6,'7 6',.8);
  const normal=t('Normal','العمود المقام');
  g.add(`<g ${target('normal',normal)}><rect x="${x-22}" width="44" height="${h}"/>
   <rect x="${1.5*x-60}" y="${h-44}" width="120" height="44"/></g>`);
  function arc(angle,side,color){
   if(!angle)return;
   g.add(`<path d="M${x} ${y+side*r} A${r} ${r} 0 0 0 ${x+side*r*Math.sin(angle)} ${y+side*r*Math.cos(angle)}"
     stroke="${color}" stroke-width="2.3" fill="none"/>`);
  }
  if(critical!==null&&s.critical){
   const c=rad(critical);
   line(x,y,x+reach*Math.sin(c),y-reach*Math.cos(c),violet,2,'5 5');
   g.add(`<rect ${target('critical',t('Critical angle','الزاوية الحرجة'))} x="${1.5*x-62}" width="124" height="44"/>`);
   label(1.5*x,25,s.numbers?'θc = '+qn(critical,1)+'°':'θc',violet);
  }
  const X=x-reach*Math.sin(a),Y=y-reach*Math.cos(a);
  ray(X,Y,x,y,gold,.48);arc(a,-1,gold);
  if(tir||(s.reflection&&s.from!==s.to)){
   const U=2*x-X;
   if(tir)line(x,y,U,Y,aqua,5);
   ray(x,y,U,Y,tir?aqua:violet,.67);
  }
  if(!tir){
   ray(x,y,x+reach*Math.sin(b),y+reach*Math.cos(b),aqua,.72);
   arc(b,1,aqua);
  }
  function rayTarget(key,name,ex,ey){
   // Keep the centre of the normal accessible even at near-normal incidence.
   g.add(`<path ${target(key,name)} stroke="transparent" stroke-width="44" d="M${x+(ex-x)*.3} ${y+(ey-y)*.3}L${ex} ${ey}"/>`);
  }
  rayTarget('incident',t('Incident ray','الشعاع الساقط'),X,Y);
  if(!tir)rayTarget('refracted',t('Refracted ray','الشعاع المنكسر'),x+reach*Math.sin(b),y+reach*Math.cos(b));
  function angleLabel(theta,side,symbol,color){
   // Keep the text clear of the slider's entire path on small screens.
   const compact=reach<165,steep=theta>43;
   const dx=compact?Math.min(x-51,reach*.9+44):steep?53:r+55;
   const dy=compact?Math.min(reach*.64,y-75):steep?r+46:r*.66;
   const key=side<0?'incident':'refracted';
   g.add(`<rect data-ray="${key}" x="${x+side*dx-44}" y="${y+side*dy-27}" width="88" height="44" fill="transparent"/>`);
   label(x+side*dx,y+side*dy,symbol+' = '+qn(theta,1)+'°',color);
  }
  if(s.numbers){
   angleLabel(s.angle,-1,'θ₁',gold);
   if(!tir)angleLabel(refracted,1,'θ₂',aqua);
  }
  label(x*1.5,h-14,t('Normal','العمود المقام'),white);
  line(x+5,h-18,x*1.5-(small?48:58),h-18,white,1);
  knob(g,'angle',X,Y);
  find('.exit-ray').textContent=tir?t('Reflected ray','الشعاع المنعكس'):t('Refracted ray','الشعاع المنكسر');
  const values=[[t('Angle of incidence','زاوية السقوط'),'θ₁ = '+qn(s.angle,1)+'°']];
  if(!tir)values.push([t('Angle of refraction','زاوية الانكسار'),'θ₂ = '+qn(refracted,1)+'°']);
  if(critical!==null)values.push([t('Critical angle','الزاوية الحرجة'),'θc = '+qn(critical,1)+'°']);
  const title=tir?t('Total internal reflection','انعكاس كلي داخلي'):
   Math.abs(s.angle-refracted)<1e-6?t('Light goes straight','يمر الضوء دون انحراف'):
   s.angle>refracted?t('Toward the normal','نحو العمود المقام'):t('Away from the normal','بعيدًا عن العمود المقام');
  result(title,s.numbers?values:[],tir?t('Above the critical angle, all the light reflects back.','فوق الزاوية الحرجة ينعكس الضوء كله إلى الوسط الأول.'):
   t('Drag the yellow handle to change the angle.','اسحب المقبض الأصفر لتغيير زاوية السقوط.'));
 }
 function drawLens(g){
  const {w,h,line,ray,label,dot,arrowAt}=g;
  const {d,h:H,f}=s,A=Math.abs(f),{image,rays}=thinLens(f,d,H);
  const virtual=image?.di<0;
  const layout=lensFrame(w,h,s,image);
  // Keep the lens anchored under the pointer, zooming out only at the edges.
  const {axis:y,centre:x}=drag?.frame||layout;
  const k=drag?Math.min(drag.frame.k,(x-25)/Math.max(d,2*A),(w-x-25)/(2*A)):layout.k;
  const u=drag?Math.min(drag.frame.u,(y-45)/H):layout.u;
  frame={x,y,k,u,axis:y,centre:x};
  const X=v=>x+v*k,Y=v=>y-v*u,obj=X(-d),top=Y(H);
  const end=(w-x-10)/k,cap=(y-10)/u;
  const thick=g.small?11:17;
  const edge=f>0?2:thick,mid=f>0?2*thick:-thick*.48;
  g.add(`<path d="M${x-edge} 9 Q${x-mid} ${y} ${x-edge} ${h-9} H${x+edge} Q${x+mid} ${y} ${x+edge} 9Z" fill="${aqua}" fill-opacity=".22" stroke="${aqua}" stroke-width="2"/>`);
  line(8,y,w-8,y,white,1.4,'7 5',.76);
  g.add(`<rect ${target('lens',t('Lens','العدسة'))} x="${x-22}" y="6" width="44" height="${h-12}"/>`);
  const visible=rays.map((_,i)=>i).filter(i=>s.rays[i]);
  const count=step?Math.min(step,visible.length):visible.length;
  for(const i of visible.slice(0,count)){
   const {hit,slope}=rays[i],color=colors[i];
   if(Math.abs(hit)>cap){
    const to=Math.sign(hit)*cap;
    ray(obj,top,X(-d+d*(to-H)/(hit-H)),Y(to),color);
    continue;
   }
   if(timer&&i===visible[count-1])g.add('<g class="flat-trace">');
   ray(obj,top,x,Y(hit),color);
   const limit=slope?(Math.sign(slope)*cap-hit)/slope:end;
   const z=Math.min(end,limit);
   ray(x,Y(hit),X(z),Y(hit+slope*z),color,.68);
   if(virtual){
    const stop=slope?(-Math.sign(slope)*cap-hit)/slope:image.di;
    const back=Math.max(image.di,stop,(8-x)/k);
    line(x,Y(hit),X(back),Y(hit+back*slope),color,1.8,'6 5');
   }
   // The focal ray aims for the far focus on a diverging lens.
   if(i===2&&(f<0||d<f))line(x,Y(hit),X(-f),y,color,1.6,'5 5',.75);
   if(timer&&i===visible[count-1])g.add('</g>');
  }
  const off=image&&(X(image.di)<12||X(image.di)>w-12||Math.abs(image.hi)>cap);
  if(image&&!off&&(!step||count>=2))arrowAt(X(image.di),y,Y(image.hi),violet,virtual);
  arrowAt(obj,y,top,gold,false,true);
  for(let i=-2;i<=2;i++){
   const mark=X(i*A);
   dot(mark,y,3.5,white);
   const stagger=A*k<44&&Math.abs(i)===1?44:0;
   const name=['O','F','2F'][Math.abs(i)],cy=y+(i>0?-1:1)*(34+stagger);
   g.markLabel(mark,cy,name);
   g.add(`<rect ${target(name,name+' · '+t('Meaning','المعنى'))} x="${mark-22}" y="${cy-22}" width="44" height="44" rx="6"/>`);
  }
  knob(g,'d',obj,y);knob(g,'h',obj,Math.max(24,Math.min(top-20,y-49)));knob(g,'f',X(A),y);
  const title=!image?t('No finite image','لا تتكوّن صورة على بُعد محدود'):
   [virtual?t('Virtual','وهمية'):t('Real','حقيقية'),virtual?t('upright','معتدلة'):t('inverted','مقلوبة'),
    Math.abs(image.m)===1?t('same size','مساوية للجسم'):Math.abs(image.m)>1?t('enlarged','مكبّرة'):t('reduced','مصغّرة')].join(' · ');
  const di=image?shortNumber(image.di)+' cm':'∞',m=image?shortNumber(image.m,2):'—',hi=image?shortNumber(image.hi)+' cm':'—';
  const note=!image?t('At F the outgoing rays are parallel.','عند البؤرة تخرج الأشعة متوازية.'):
   off?t('The image is outside the drawing. Move the object away from F.','الصورة خارج الرسم. أبعد الجسم عن البؤرة.'):
   step&&count===1?t('Add another ray to locate the image.','أضف شعاعًا آخر لتحديد موقع الصورة.'):
   virtual?t('The dashed extensions meet at the virtual image.','تلتقي الامتدادات المتقطعة عند الصورة الوهمية.'):
   t('Slide the object or F. Pull the upper handle to change height.','حرّك الجسم أو البؤرة. اسحب المقبض العلوي لتغيير الطول.');
  result(title,[[t('Image distance','بُعد الصورة'),'dᵢ = '+di],[t('Magnification','التكبير'),'m = '+m],[t('Image height','طول الصورة'),'hᵢ = '+hi]],note);
  find('.flat-work').innerHTML=`1/f = 1/dₒ + 1/dᵢ<br>1/dᵢ = 1/(${f}) − 1/${d}<br>dᵢ ≈ ${di}`+
   (image?`<br>m = −dᵢ / dₒ ≈ ${m}<br>hᵢ = m × ${H} cm ≈ ${hi}`:'');
  find('[data-act="convex"]').setAttribute('aria-pressed',f>0);
  find('[data-act="concave"]').setAttribute('aria-pressed',f<0);
  const zone=d>2*A?0:d===2*A?1:d>A?2:d===A?3:4;
  host.querySelectorAll('.mr-zones button').forEach((b,i)=>b.setAttribute('aria-pressed',i===zone));
  find('[data-act="play"]').hidden=reduced.matches;
  find('[data-act="play"]').textContent=timer?t('Pause','إيقاف مؤقت'):t('Play','تشغيل');
  for(const action of ['step','play'])find('[data-act="'+action+'"]').disabled=!visible.length;
 }

 function paint(){
  if(!active||!svg?.clientWidth||!svg.clientHeight)return;
  const focus=svg.contains(document.activeElement)?document.activeElement.dataset:null;
  const g=rayDrawing(svg,{activity:'image'});
  if(lens)drawLens(g);else drawBoundary(g);
  g.finish();
  if(lens)syncMenus(find('.mr-bar'),svg.parentElement,s.f);
  cards.refresh();
  if(focus?.knob)svg.querySelector('[data-knob="'+focus.knob+'"]')?.focus({preventScroll:true});
  else if(focus?.pick)svg.querySelector('[data-pick="'+focus.pick+'"]')?.focus({preventScroll:true});
  for(const input of host.querySelectorAll('input[type=range]')){
   const key=input.dataset.field;
   input.value=Math.abs(s[key]);
   const value=shortNumber(s[key])+(key==='angle'?'°':' cm');
   input.setAttribute('aria-valuetext',value);
   input.previousElementSibling.querySelector('output').textContent=value;
  }
 }
 function stop(reset=true){
  clearInterval(timer);timer=null;
  if(reset)step=0;
 }
 function rayCount(){return thinLens(s.f,s.d,s.h).rays.filter((_,i)=>s.rays[i]).length}
 function change(key,n){
  stop();
  const [min,max,inc]=bounds[key];
  let v=Math.max(min,Math.min(max,+((Math.round(n/inc)*inc).toFixed(1))));
  if(key==='f')v*=Math.sign(s.f);
  s[key]=v;
  paint();
 }
 function startDrag(e){
  const key=e.target.closest('[data-knob]')?.dataset.knob||(e.target.closest('.mr-object')?'d':null);
  if(!key||drag||e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  drag={key,frame,x:e.clientX,y:e.clientY,value:Math.abs(s[key]),pointer:e.pointerId};
  svg.setPointerCapture(e.pointerId);
  svg.querySelector('[data-knob="'+key+'"]').focus({preventScroll:true});
 }
 function moveDrag(e){
  if(!drag||drag.pointer!==e.pointerId)return;
  const {key,frame:f,value}=drag,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved){
   if(Math.hypot(dx,dy)<5)return;
   drag.moved=true;
  }
  if(key==='angle'){
   const box=svg.getBoundingClientRect();
   change(key,deg(Math.atan2(Math.max(0,box.left+f.x-e.clientX),Math.max(0,box.top+f.y-e.clientY))));
  }else if(key==='h'){
   change(key,value-dy/f.u);
  }else if(key==='d'){
   const d=value-dx/f.k;
   change(key,[Math.abs(s.f),2*Math.abs(s.f)].find(x=>Math.abs(d-x)*f.k<5)??d);
  }else change(key,value+dx/f.k);
 }
 function keyMove(e){
  const key=e.target.dataset.knob||(e.target.dataset.pick==='object'?'d':null);
  const dir={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(!key||(!dir&&e.key!=='Home'&&e.key!=='End'))return;
  e.preventDefault();
  const [min,max,inc]=bounds[key];
  change(key,dir?Math.abs(s[key])+dir*inc:e.key==='Home'?min:max);
 }
 host.addEventListener('input',e=>{
  const input=e.target,key=input.dataset.field||input.dataset.choice;
  if(!key)return;
  if(input.dataset.choice)cards.close();
  if(input.type==='range')return change(key,+input.value);
  stop();
  if(key.startsWith('ray'))s.rays[+key.at(-1)]=input.checked;
  else s[key]=input.type==='checkbox'?input.checked:+input.value;
  paint();
 });
 host.addEventListener('click',e=>{
  const key=e.target.closest('[data-act]')?.dataset.act;
  if(!key)return;
  if(key==='lang'){
   changeLanguage(ar(opticsLang)?'en':'ar');find('[data-act="lang"]').focus({preventScroll:true});return;
  }
  const A=Math.abs(s.f),previous=step,running=timer;
  stop();
  if(key==='play'){
   if(running)step=previous;
   else if(!reduced.matches&&rayCount()){
    step=previous%rayCount()+1;
    timer=setInterval(()=>{
     if(step===rayCount())stop(false);else step++;
     paint();
    },1500);
   }
  }else if(key==='step')step=previous%rayCount()+1;
  else if(key==='all'||key==='example'){
   if(key==='example')s=initial();
   s.rays.fill(true);
   host.querySelectorAll('[data-field^=ray]').forEach(b=>b.checked=true);
  }else if(key.startsWith('zone'))return change('d',[3*A,2*A,1.5*A,A,A/2][+key.at(-1)]);
  else s.f=key==='convex'?A:-A;
  paint();
 });
 const resize=new ResizeObserver(paint);
 reduced.addEventListener('change',()=>{stop();paint()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop(false);paint()}});
 return {
  activate(on){
   if(active===on)return;
   active=on;
   if(!on){drag=null;cards?.close();stop();return}
   if(!svg||host.lang!==opticsLang)layout();else paint();
  },
  language(){if(active){stop();layout()}},
  reset(){stop();s=initial();layout()}
 };
}
for(const id of ['bend','focus'])flatLessons.set(id,flatLesson(id));


/* Curved mirrors • the teacher's reference sheet, examples 8–14 (cm).
   Missing heights in 11 and 12 keep the current object height. */
const mirrorLesson=(()=>{
 const cases=[[10,15,5],[10,5,4],[8,24,4],[8,8],[-6,3],[4,12,3],[-4,12,3]];
 const initial=()=>({activity:'image',f:10,d:15,h:5,far:false,cover:false,screen:false,
   rays:[true,true,true,false],example:'8',parabola:false,normals:true,rough:false,
   /* OWN NUMBERS */ aperture:58,angle:30,double:false,stand:150});
 let s=initial(),host,pane,bar,stage,svg,drag,frame,view=true,step=0,motion=null,cards;
 const t=(en,ar)=>tr(opticsLang,en,ar),get=id=>host.querySelector('#mr-'+id);
 const fmt=v=>shortNumber(v),signed=(v,digits)=>(v>0?'+':'')+shortNumber(v,digits);
 const bdi=v=>'<bdi dir="ltr">'+v+'</bdi>';
 function solve({f,d,h,far}){
  if(far)return {di:f,hi:0,m:0};
  if(Math.abs(d-f)<.001*Math.abs(f))return null;
  const di=d*f/(d-f),m=-di/d;
  return {di,m,hi:m*h};
 }
 // Exact front surface. For an axial beam the incident unit vector is (1,0).
 function reflectBeam(f,y,parabola){
  const R=2*f,q=Math.sqrt(R*R-y*y);
  const x=parabola?-y*y/(4*f):q-R;
  const a=parabola?R:q,len=Math.hypot(a,y),nx=-a/len,ny=-y/len;
  const dx=1-2*nx*nx,dy=-2*nx*ny;
  return {x,nx,ny,dx,dy,focus:dy?x-y*dx/dy:-f};
 }
 // Textbook rays use the tangent at V. Coordinates are in cm, +y upwards.
 function principal({d,f,h},id){
  if(id===2&&Math.abs(d-f)<.001*Math.abs(f)||id===3&&d===2*f)return null;
  const hit=id===0?h:id===1?0:id===2?h*f/(f-d):2*h*f/(2*f-d);
  return {hit,slope:(h-hit)/d+hit/f};
 }
 const cyan='#62e1f2',gold='#ffd373',pink='#ff9a99',green='#88edba',violet='#dfb5ff',white='#ebf6fd';
 const colors=[cyan,pink,green,gold];
 function bounce(normalAngle,tilt=0){
  return {fromNormal:normalAngle-tilt,fromSurface:90-(normalAngle-tilt),out:normalAngle-2*tilt};
 }
 function doubleMirror(){
  const first=bounce(90-30),second=bounce(90-(180-130-first.fromSurface));
  return {first,second};
 }
 function fullBody(H,e,d){
  return {bottom:e/2,top:(e+H)/2,di:-d,hi:H};
 }
 // Reserve the space behind the mirror before the object crosses F.
 // Fit the image vertically whenever its base is in view. Only a genuinely
 // distant image gets an edge indicator, so the object stays easy to drag.
 function imageLayout(w,h,{d,f,h:H,far},img,drag){
  const A=Math.abs(f),pad=w<500?24:47;
  const left=Math.max(far?0:d,(f<0 ? .75 : 3.6)*A);
  const right=(far ? .2 : 2.25)*A;
  const k=drag?.k||(w-2*pad)/(left+right),V=drag?.V||pad+left*k;
  const I=V-(img?.di||0)*k,off=I<13||I>w-13;
  // Keep the vertical scale continuous through the singularity at F.
  const zoom=far?0:A/Math.max(.25*A,Math.abs(d-f));
  const height=far ? .58*A : Math.max(.58*A,H,5,zoom*H);
  const u=drag?.u||(h/2-31)/(off?height:Math.max(height,Math.abs(img?.hi||0)));
  return {k,V,I,off,u};
 }
 function projection(img,far){
  if(!img)return 'unfocused';
  if(img.di<0)return 'dark';
  return far?'point':'inverted';
 }
 function drawing(){return rayDrawing(svg,s)}
 function imageView(g){
  const {w,h,small,line,ray,label,dot,arrowAt,axis}=g;
  const {f,d,h:H,far,cover,screen}=s,convex=f<0,img=solve(s);
  const virtual=img&&img.di<0,di=img?.di||0,hi=img?.hi||0;
  const {k,V,I,off,u}=imageLayout(w,h,s,img,drag);
  const O=V-k*d,F=V-k*f,C=V-2*k*f,Y=h/2,T=Y-H*u;
  const limit=(Y-18)/u,X=x=>V+x*k,B=y=>Y-y*u;
  frame={V,k,u};
  const sag=(convex?1:-1)*(small?10:17);
  // Shallow circular outline, with a thin tangent through all construction hits.
  const radius=((Y-13)**2+sag*sag)/(2*Math.abs(sag));
  const arc='M'+(V+sag)+' 13 A'+radius+' '+radius+' 0 0 '+(convex?0:1)+' '+(V+sag)+' '+(h-13);

  line(V,14,V,h-14,'#adcfde',1.5);
  g.add('<rect class="mr-pick" data-pick="mirror" tabindex="0" role="button" aria-label="'+t('Mirror: tap to change','المرآة: انقر لتغييرها')+'" x="'+(V-22)+'" y="13" width="44" height="'+(h-26)+'" fill="transparent"/>');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',arc);path.setAttribute('fill','none');path.setAttribute('stroke','#a3d8ee');
  path.setAttribute('stroke-width',small?5:8);path.setAttribute('stroke-linecap','round');
  const caught=screen&&img&&!virtual&&!off;
  if(caught)line(I,Y-13,I,B(hi)+14,'#eaf7ff',small?11:17,'',.4);
  let omitted=false;
  function trace(height,hit,slope,id,base=false){
   if(Math.abs(hit)>limit){omitted=true;return}
   const col=base?'#b6cdd9':colors[id];
   const end=Math.max((9-V)/k,slope>0?(-limit-hit)/slope:slope<0?(limit-hit)/slope:-Infinity);
   const x=caught?-di:end;
   const moving=motion&&id===step-1;
   ray(far?8:O,B(height),V,B(hit),col,id===3?.35:.5,moving);
   ray(V,B(hit),X(x),B(hit+slope*x),col,id===3?.22:.53,moving);
   // Extensions are construction lines. They never carry a moving light marker.
   if(virtual){
    const extension=()=>line(V,B(hit),I,B(hi*height/H),col,2,'6 5');
    if(moving)g.guides(extension);else extension();
   }
   if(!far&&!base&&!cover){
    const target=id===2?F:id===3?C:null;
    if(target!==null&&target>V)line(V,B(hit),target,Y,col,1.5,'3 5',.85);
    if(target!==null&&target<O)line(O,T,target,Y,col,1.5,'3 5',.85);
   }
  }
  if(far){
   for(const i of [-3,-2,-1,1,2,3]){
    const hit=i*limit*.27;
    if(!cover||hit<0)trace(hit,hit,hit/f,0);
   }
  }else if(cover){
   for(const height of [0,H])for(const hit of [-.28*limit,-.7*limit])
    trace(height,hit,(height-hit)/d+hit/f,hit>-.5*limit?0:1,height===0);
  }else{
   s.rays.forEach((on,i)=>{
    if(step?i>=step:!on)return;
    const r=principal(s,i);
    if(r)trace(H,r.hit,r.slope,i);
    else if(i===3&&d!==2*f)omitted=true;
   });
  }
  if(cover)line(V,12,V,Y,'#7e8990',small?16:25);
  const reveal=!motion&&step!==1;
  showScreen(screen&&reveal?projection(img,far):null,cover);
  if(img&&reveal){
   if(far)dot(F,Y,cover?6:8,gold);
   else if(off)label(virtual?w-74:73,virtual?23:h-14,virtual?t('Virtual image →','صورة وهمية →'):t('← Real image','← صورة حقيقية'),violet);
   else arrowAt(I,Y,B(hi),violet,virtual,false,cover);
  }
  // Stagger F when the three 44 px touch targets would run into each other.
  const marks=[['C',C,33],['F',F,Math.abs(F-V)<44?77:33],['V',V,33]];
  axis(Y,marks);
  // Round handles: pull the top of the object for its height, slide F for the focal length.
  if(!far){
   const R=small?9:11,knob=(kind,x,y,name,now,min,max,arrows)=>g.add('<g class="mr-knob" data-knob="'+kind+'" tabindex="0" role="slider" aria-label="'+name+'" aria-valuemin="'+min+'" aria-valuemax="'+max+'" aria-valuenow="'+now+'" aria-valuetext="'+now+' cm">'+
    '<circle cx="'+x+'" cy="'+y+'" r="24" fill="transparent"/><circle class="ring" cx="'+x+'" cy="'+y+'" r="'+R+'" fill="#0f2233" stroke="'+(kind==='h'?gold:'#e8f4fa')+'" stroke-width="2.5"/>'+
    '<path d="'+arrows(x,y,R*.5)+'" fill="'+(kind==='h'?gold:'#e8f4fa')+'"/></g>');
   knob('f',F,Y,t('Focal length','البعد البؤري'),Math.abs(f),3,15,(x,y,a)=>'M'+(x-a*1.25)+' '+y+'l'+a+' '+a+'v'+(-2*a)+'ZM'+(x+a*1.25)+' '+y+'l'+(-a)+' '+a+'v'+(-2*a)+'Z');
   // The object sits above the F handle, so a tap on the arrow always reaches the arrow.
   arrowAt(O,Y,T,gold,false,true);
   knob('h',O,Math.min(T-(small?20:26),Y-48),t('Object height','طول الجسم'),H,1,7,(x,y,a)=>'M'+x+' '+(y-a*1.25)+'l'+a+' '+a+'h'+(-2*a)+'ZM'+x+' '+(y+a*1.25)+'l'+a+' '+(-a)+'h'+(-2*a)+'Z');
  }
  for(const [name,x,dy] of marks)if(x>4&&x<w-4)
   g.add('<rect class="mr-pick" data-pick="'+name+'" tabindex="0" role="button" aria-label="'+name+': '+t('tap to see what it means','انقر لمعرفة معناه')+'" x="'+(x-22)+'" y="'+(Y+dy-24)+'" width="44" height="44" rx="6"/>');
  g.finish();svg.prepend(path);
  if(motion)prepareTrace();
  const title=!img?t('No finite image','لا تتكوّن صورة على بُعد محدود'):
   far?t('Real point at F','نقطة حقيقية عند البؤرة'):
   [virtual?t('Virtual','وهمية'):t('Real','حقيقية'),virtual?t('upright','معتدلة'):t('inverted','مقلوبة'),
    Math.abs(img.m)===1?t('same size','مساوية للجسم'):Math.abs(img.m)>1?t('enlarged','مكبّرة'):t('reduced','مصغّرة')].join(' · ');
  const where=!img?t('Reflected rays are parallel.','الأشعة المنعكسة متوازية.'):
   far?t('Parallel rays meet at the focus.','تلتقي الأشعة المتوازية عند البؤرة.'):
   convex?t('Behind the mirror, between V and F.','خلف المرآة بين القطب والبؤرة.'):
   virtual?t('Only the extensions meet, behind the mirror.','تلتقي امتدادات الأشعة فقط خلف المرآة.'):
   d===2*f?t('At C, directly below the object.','عند مركز التكور أسفل الجسم مباشرةً.'):
   d>2*f?t('Between F and C.','بين البؤرة ومركز التكور.'):t('Beyond C, in front of the mirror.','أبعد من مركز التكور أمام المرآة.');
  let note=where;
  if(!far&&!cover&&!step&&!screen&&!omitted&&img)note+=' '+t('Tap any part to change it. Drag the yellow arrow to move it.','انقر أي جزء لتغييره، واسحب السهم الأصفر لتحريكه.');
  if(step===1)note=t('One ray is not enough. Add the ray to V.','لا يكفي شعاع واحد. أضف الشعاع المتجه إلى القطب.');
  if(cover)note+=' '+(!img?'':t('The whole image remains, but dimmer.','تبقى الصورة كاملة وتقلّ إضاءتها.'));
  if(screen&&reveal&&virtual)note+=' '+t('No light reaches a screen behind the mirror.','لا يصل الضوء إلى شاشة خلف المرآة.');
  if(!img&&!cover)note+=' '+t('The object is at F.','الجسم عند البؤرة.');
  if(omitted)note+=' '+t('A selected ray misses the mirror.','أحد الأشعة المختارة لا يصل إلى المرآة.');
  const values=t('image distance','بُعد الصورة')+' dᵢ = '+(img?signed(di)+' cm':'∞')+'    '+t('magnification','التكبير')+' m = '+(img?signed(img.m,2):'—')+'    '+t('image height','طول الصورة')+' hᵢ = '+(img?signed(hi)+' cm':'—');
  if(motion)note=step===1?
   (convex?t('The reflected ray appears to come from F.','يبدو الشعاع المنعكس كأنه صادر من البؤرة.'):t('The parallel ray reflects through F.','ينعكس الشعاع الموازي مارًّا بالبؤرة.')):
   t('At V the angles to the axis are equal.','عند القطب تتساوى زاويتا السقوط والانعكاس مع المحور.');
  const rayTitle=step===1?t('Parallel ray','الشعاع الموازي'):t('Vertex ray','شعاع القطب');
  result(reveal?title:rayTitle,reveal?values:t('object distance','بُعد الجسم')+' dₒ = '+fmt(d)+' cm    '+t('focal length','البعد البؤري')+' f = '+signed(f)+' cm',note);
 }

 function beamView(g){
  const {w,h,line,ray,axis,dot}=g;
  const f=Math.abs(s.f),R=2*f,a=s.aperture*R/100;
  const k=Math.min((h-42)/(1.32*R),(w-55)/R),V=w-26,Y=h/2;
  const X=x=>V+k*x,B=y=>Y-k*y;
  let prev;
  for(let i=-64;i<=64;i++){
   const y=R*.66*i/64,x=reflectBeam(f,y,s.parabola).x;
   if(prev)line(...prev,X(x),B(y),Math.abs(y)<=a?'#c0e1ef':'#567180',6);
   prev=[X(x),B(y)];
  }
  for(let i=-4;i<=4;i++){
   if(!i)continue;
   const y=a*i/4,{x,nx,ny,focus}=reflectBeam(f,y,s.parabola);
   const col=Math.abs(i)===4?gold:cyan;
   if(s.normals)line(X(x),B(y),X(x+nx*R*.44),B(y+ny*R*.44),white,1.5,'4 4');
   ray(9,B(y),X(x),B(y),col);
   ray(X(x),B(y),X(focus+.22*(focus-x)),B(-.22*y),col);
   dot(X(focus),Y,4,col);
  }
  axis(Y,[['C',X(-R)],['F',X(-f)],['V',V]]);
  const edge=-reflectBeam(f,a,s.parabola).focus;
  result(s.parabola?t('One focus','بؤرة واحدة'):t('Spherical aberration','الزيغ الكروي'),
    'f = '+fmt(f)+' cm    '+t('Edge','الحافة')+'  ⁦= '+fmt(edge)+' cm⁩',
    s.parabola?t('All parallel rays meet at F.','تلتقي جميع الأشعة الموازية للمحور عند البؤرة.'):
    t('Outer rays cross closer to V. Narrow the beam to bring them nearer F.','تتقاطع الأشعة الطرفية أقرب إلى القطب. ضيّق الحزمة ليقترب التقاطع من البؤرة.'));
  g.finish();
 }
 function reflectionView(g){
  const {w,h,line,ray,label}=g;
  if(s.double){
   const {first,second}=doubleMirror(),Y=h*.83;
   const u=Math.min(w/4.8,h/2.6),x=w/2-u*.22;
   const P=x-u,Q=x+u*Math.tan(rad(30))/(Math.tan(rad(50))-Math.tan(rad(30)));
   const R=Y-(Q-x)*Math.tan(rad(50));
   line(P-1.1*u,Y,x,Y,white,5);line(x,Y,Q+.25*u,R-.25*u*Math.tan(rad(50)),white,5);
   if(s.normals){
    line(P,Y,P,Y-u,white,1.5,'5 4');
    line(Q,R,Q-u*Math.sin(rad(50)),R-u*Math.cos(rad(50)),white,1.5,'5 4');
   }
   ray(P-u,Y-u*Math.tan(rad(30)),P,Y,cyan);ray(P,Y,Q,R,gold);
   const exit=rad(50+second.fromSurface);
   ray(Q,R,Q+u*Math.cos(exit),R-u*Math.sin(exit),pink);
   label(P,Y+23,'30°');label(x,Y+23,'130°');label(Q+.43*u,R-.37*u,'20°');
   result(t('Two reflections','انعكاسان'),'θ₁ = '+first.fromNormal+'°    θ₂ = '+second.fromNormal+'°    x = '+second.fromSurface+'°',
     t('The second ray meets the surface at 180° − 130° − 30° = 20°.','يصنع الشعاع مع سطح المرآة الثانية زاوية مقدارها ⁦180° − 130° − 30° = 20°⁩.'));
   g.finish();return;
  }
  const a=rad(s.angle),Y=.8*h,X=w/2,span=Math.min(w*.095,h*.15);
  for(let i=-2;i<=2;i++){
   const tilt=s.rough?rad([8,-10,0,6,-7][i+2]):0,x=X+2*i*span;
   const dy=span*Math.tan(tilt),b=rad(bounce(s.angle,deg(tilt)).out);
   const length=z=>Math.min((Y-25)/Math.cos(z),(w/2-8-2*span)/Math.max(.01,Math.abs(Math.sin(z))));
   const l=length(a),r=length(b);
   line(x-span,Y+dy,x+span,Y-dy,'#b1cbd6',6);
   if(s.normals)line(x,Y,x-.58*Y*Math.sin(tilt),Y-.58*Y*Math.cos(tilt),white,1.5,'5 5');
   ray(x-l*Math.sin(a),Y-l*Math.cos(a),x,Y,cyan);
   ray(x,Y,x+r*Math.sin(b),Y-r*Math.cos(b),gold);
  }
  label(X,Y+32,'θᵢ = θᵣ = '+s.angle+'°');
  result(s.rough?t('Diffuse reflection','انعكاس غير منتظم'):t('Specular reflection','انعكاس منتظم'),
   'θᵢ = θᵣ = '+s.angle+'°    '+t('Surface','السطح')+'  ⁦= '+(90-s.angle)+'°⁩',
   t('Measure both angles from the central normal. Each facet has its own normal.','قِس الزاويتين عند المنتصف من العمود المقام. لكل جزء من السطح عمود خاص به.'));
  g.finish();
 }
 function planeView(g){
  const {w,h,line,ray,arrowAt,small,label}=g;
  /* OWN NUMBERS */ const H=170,e=155,d=s.stand,V=w/2,k=Math.min((w-44)/(2*d),(h-58)/H);
  const B=y=>h-24-y*k,O=V-d*k,I=V+d*k;
  const person=fullBody(H,e,d);
  line(V,B(person.bottom),V,B(person.top),white,9);
  for(const y of [0,H]){
   const mid=B((e+y)/2);
   ray(O,B(y),V,mid,cyan);ray(V,mid,O,B(e),gold);line(V,mid,I,B(y),violet,2,'6 5');
  }
  arrowAt(O,B(0),B(H),gold,false,true);arrowAt(I,B(0),B(person.hi),violet,true);
  label(V+(small?38:62),B((e+H/2)/2),'H/2');
  g.dot(O,B(e),5,white);
  result(t('Mirror height = half your height','يكفي نصف طولك لرؤيتك كاملًا'),
   'H = '+H+' cm    H/2 = '+H/2+' cm    m = +1',
   t('Light from the head and feet reaches the eye. Step back. The minimum height stays the same. The mirror reverses front and back.','يصل ضوء الرأس والقدمين إلى العين. ابتعد عن المرآة ولاحظ ثبات الحد الأدنى لطولها. تعكس المرآة اتجاه الأمام والخلف.'));
  g.finish();
 }
 function result(title,values,note){
  if(get('type').textContent!==title)get('type').textContent=title;
  get('values').dir=ar(opticsLang)?'rtl':'ltr';
  get('values').textContent=values;
  if(get('note').textContent!==note)get('note').textContent=note;
  svg.setAttribute('aria-label',title+'. '+note+' '+values);
 }
 const activities=['image','beam','reflection','plane'];
 function menu(id,items,selected){
  return '<select id="mr-'+id+'">'+items.map(([v,name])=>'<option value="'+v+'"'+(String(v)===selected?' selected':'')+'>'+name+'</option>').join('')+'</select>';
 }
 function button(id,name,on){
  return '<button type="button" class="btn" id="mr-'+id+'"'+(on==null?'':' aria-pressed="'+on+'"')+'>'+name+'</button>';
 }
 function pair(id,left,right,on){
  return '<div class="seg">'+button(id+'0',left,!on)+button(id+'1',right,on)+'</div>';
 }
 function slider(id,name,min,max,inc=1){
  return '<div class="field"><div class="field-head"><label for="mr-'+id+'">'+name+'</label><output dir="ltr" for="mr-'+id+'" id="mr-out-'+id+'"></output></div>'+
   '<input id="mr-'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+inc+'"></div>';
 }
 function check(id,name,on){
  return '<label class="mr-check"><input type="checkbox" id="mr-'+id+'"'+(on?' checked':'')+'>'+name+'</label>';
 }
 function controls(){
  const image=s.activity==='image',beam=s.activity==='beam',angle=s.activity==='reflection';
  const dir=ar(opticsLang)?'rtl':'ltr';
  bar.dir=pane.dir=stage.dir=dir;
  bar.innerHTML=(image?shapeMenus(true):'<strong class="mr-title">'+t('Ray diagram','مخطط الأشعة')+'</strong>')+button('lang',t('العربية','English'));
  // Show the profiles as seen from the object on the left. Turning is
  // a separate ray experiment, not a fourth mirror shape.
  const type=document.createElement('div');
  type.className='mb-types';type.setAttribute('role','group');
  type.setAttribute('aria-label',t('Choose a mirror','اختر مرآة'));
  const choices=[
   [0,t('Plane','مستوية'),'M16 2V26'],
   [2,t('Concave','مقعّرة'),'M11 2Q25 14 11 26'],
   [3,t('Convex','محدّبة'),'M19 2Q5 14 19 26'],
   [1,t('Turn mirror','أدر المرآة'),'M12 3L20 25M4 16A10 10 0 0 1 23 9M23 3V9H17']
  ];
  type.innerHTML=choices.map(([mode,name,path])=>'<button type="button" class="btn" data-surface="'+mode+'" aria-pressed="'+(opticsKits.mirrors.P.mode===mode)+'" aria-label="'+surfaceOptions[mode][opticsLang]+'">'+
   '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+
   (mode===1?'':'<path d="M1 14H8M5 11L8 14L5 17" stroke-width="1.6"/>')+'<path d="'+path+'"/></svg>'+name+'</button>').join('');
  get('lang').before(type);
  type.onclick=e=>{
   const btn=e.target.closest('[data-surface]');if(!btn)return;
   const mode=+btn.dataset.surface,kit=opticsKits.mirrors;
   if(mode===kit.P.mode)return;
   if(host.querySelector('.sk-dots [aria-current=true]')){
    const paused=!kit.playing;
    kit.goBeat(mirrors.findIndex(beat=>beat.set.mode===mode));
    if(paused){kit.play(false);kit.state.travel=kit.state.model.end}
   }else{
    const input=host.querySelector('#sk-mirrors-mode');
    input.value=mode;input.dispatchEvent(new Event('input',{bubbles:true}));
   }
  };
  const other='<label class="mr-select mr-other">'+t('Other activities','أنشطة أخرى')+menu('activity',activities.map((v,i)=>[v,
   [t('Curved mirrors','المرايا الكروية'),t('Spherical vs parabolic','الكروية والقطع المكافئ'),t('Law of reflection','قانون الانعكاس'),t('Plane mirror','المرآة المستوية')][i]]),s.activity)+'</label>';
  let html='';
  if(image){
   html+='<p class="mr-tip">'+diagramTip()+'</p>';
   html+='<details class="mr-more" id="mr-more"'+(s.more?' open':'')+'><summary>'+t('More settings','إعدادات أخرى')+'</summary>';
   html+='<div class="mr-lead">'+t('Mirror','المرآة')+'</div>'+pair('sign',t('Concave','مقعّرة'),t('Convex','محدّبة'),s.f<0);
   html+=slider('d',t('Object distance','بُعد الجسم')+' '+bdi('dₒ'),1,45,.1);
   html+='<div class="mr-zones" dir="ltr">'+[t('Distant','بعيد جدًا'),'dₒ > 2f','C','F–C','F','dₒ < f'].map((name,i)=>button('zone'+i,name,false)).join('')+'</div>';
  }
  if(beam)html+=slider('f',t('Focal length','البعد البؤري')+' '+bdi('f'),3,15);
  if(image){
   html+=slider('f',t('Focal length','البعد البؤري')+' '+bdi('f'),3,15);
   html+=slider('h',t('Object height','طول الجسم')+' '+bdi('hₒ'),1,7,.5);
   html+='<div class="mr-options">'+check('cover',t('Cover half','غطِّ نصف المرآة'),s.cover)+check('screen',t('Test screen','جرّب الشاشة'),s.screen)+'</div>';
   html+='<label class="mr-select">'+t('Worked examples','أمثلة محلولة')+menu('examples',[['',t('Custom','إعداد حر')],...cases.map(([f,d],i)=>[i+8,'⁦'+(i+8)+'  ·  f = '+signed(f)+' cm,  dₒ = '+d+' cm⁩'])],s.example)+'</label>';
   html+='<details id="mr-rays"><summary>'+t('Choose rays','اختر الأشعة')+'</summary>'+
    [t('Parallel to axis','موازٍ للمحور'),t('Vertex V','القطب V'),t('Focus F','البؤرة F'),t('Centre C','مركز التكور C')].map((name,i)=>check('ray'+i,'<i style="background:'+colors[i]+'"></i>'+name,s.rays[i])).join('')+'</details>';
   html+='<details><summary>'+t('How to calculate','طريقة الحساب')+'</summary><div id="mr-work"></div></details>';
  }
  if(image)html+='</details>';
  if(beam)html+=pair('shape',t('Spherical','كروية'),t('Parabolic','قطع مكافئ'),s.parabola)+slider('aperture',t('Half-aperture / radius','نصف الفتحة ÷ نصف القطر'),8,66);
  if(angle)html+=check('double',t('Two mirrors','مرآتان'),s.double);
  if(angle&&!s.double)html+=pair('surface',t('Smooth','أملس'),t('Rough','خشن'),s.rough)+slider('angle',t('Angle from normal','الزاوية مع العمود المقام'),0,70);
  if(beam||angle)html+=check('normals',t('Show normals','أظهر الأعمدة المقامة'),s.normals);
  if(s.activity==='plane')html+=slider('stand',t('Distance to mirror','البُعد عن المرآة'),60,280,5);
  pane.querySelector('.mr-group')?.remove();
  pane.insertAdjacentHTML('beforeend','<div class="group mr-group">'+html+other+'</div>');
  get('more')?.addEventListener('toggle',e=>{s.more=e.target.open});
  cards.close();
  get('key').innerHTML=image?'<b>C</b> '+t('centre of the mirror’s circle','مركز دائرة المرآة')+'<b>F</b> '+t('focal point: parallel rays meet here','البؤرة: تلتقي عندها الأشعة الموازية')+'<b>V</b> '+t('middle of the mirror','منتصف المرآة'):'';
  get('key').hidden=!image;
  get('legend').innerHTML=image?arrowButtons(true):s.activity==='plane'?
    '<span>'+t('Object','الجسم')+'</span><span>'+t('Image','الصورة')+'</span><span>'+t('Extension','امتداد')+'</span>':'';
  get('steps').innerHTML=image?button('play',t('Play','تشغيل'))+button('step',t('Step','خطوة'))+button('all',t('Show all','أظهر الكل')):'';
  get('steps').hidden=!image;
  get('projection').hidden=true;
  update();
 }

 // Frame time is for the slowed classroom demonstration only. Each ray
 // takes the same teaching time, split by length at the point of incidence.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const travelMs=3000,holdMs=650;
 function prepareTrace(){
  let total=0;
  motion.legs=Array.from(svg.querySelectorAll('.mr-leg'),group=>{
   const [path,head,spot]=group.children;
   const length=path.getTotalLength(),start=total;
   total+=length;
   path.style.strokeDasharray=length+' '+length;
   return {path,head,spot,start,length};
  });
  motion.length=total;
  motion.guides=svg.querySelector('.mr-guides');
  paintTrace();
 }
 function paintTrace(){
  const distance=motion.length*Math.min(1,motion.elapsed/travelMs);
  for(const {path,head,spot,start,length} of motion.legs){
   const shown=Math.min(length,Math.max(0,distance-start));
   path.style.strokeDashoffset=length-shown;
   head.style.visibility=shown>=length/2?'visible':'hidden';
   spot.style.visibility=shown>0&&shown<length?'visible':'hidden';
   if(shown>0&&shown<length){
    const p=path.getPointAtLength(shown);
    spot.setAttribute('cx',p.x);spot.setAttribute('cy',p.y);
   }
  }
  if(motion.guides)motion.guides.style.visibility=motion.elapsed>=travelMs?'visible':'hidden';
 }
 function endTrace(){
  if(motion)cancelAnimationFrame(motion.raf);
  motion=null;
 }
 function tick(now){
  if(!motion||motion.paused)return;
  if(motion.last!=null)motion.elapsed+=now-motion.last;
  motion.last=now;
  if(motion.elapsed>=travelMs+holdMs){
   if(step===2){endTrace();update();return}
   step=2;motion.elapsed=0;update();
  }else paintTrace();
  motion.raf=requestAnimationFrame(tick);
 }
 function pauseTrace(){
  if(!motion||motion.paused)return;
  cancelAnimationFrame(motion.raf);
  motion.paused=true;
  get('play').textContent=t('Resume','متابعة');
 }
 function playTrace(){
  if(motion&&!motion.paused){pauseTrace();return}
  if(!motion){step=1;motion={elapsed:0}}
  motion.last=null;motion.paused=false;
  update();motion.raf=requestAnimationFrame(tick);
 }
 // The test screen shows what a student would see looking directly at it.
 // Keep it separate from the virtual construction behind the mirror.
 function showScreen(kind,dim){
  const panel=get('projection');
  if(panel.hidden!==!kind)panel.hidden=!kind;
  if(!kind)return;
  panel.dataset.kind=kind;
  panel.classList.toggle('mr-dim',dim);
  const labels={
   dark:t('Screen stays dark','الشاشة مظلمة'),
   unfocused:t('No sharp image','لا صورة واضحة'),
   point:t('Point on screen','نقطة على الشاشة'),
   inverted:t('Image on screen','صورة على الشاشة')
  };
  if(panel.lastElementChild.textContent!==labels[kind])panel.lastElementChild.textContent=labels[kind];
 }

 function update(){
  if(!host.hasAttribute('data-rays'))return;
  // Measure once before updating any text or controls during a drag.
  const g=drawing();
  if(!g.w||!g.h)return;
  const {d,f,h,far,cover}=s,A=Math.abs(f),image=s.activity==='image';
  for(const el of pane.querySelectorAll('input[type=range]')){
   const id=el.id.slice(3),v=id==='f'&& !image?A:s[id];
   if(+el.value!==Math.abs(v))el.value=Math.abs(v);
   const text=id==='angle'?v+'°':id==='aperture'?v+'%':id==='d'&&far?'∞':(id==='f'?signed(v):fmt(v))+' cm';
   if(el.getAttribute('aria-valuetext')!==text){
    get('out-'+id).textContent=text;el.setAttribute('aria-valuetext',text);
   }
  }
  if(image){
   const zone=far?0:d>2*A?1:d===2*A?2:d>A?3:d===A?4:5;
   const zones=pane.querySelector('.mr-zones');
   if(zones.hidden!==(f<0))zones.hidden=f<0;
   const press=(key,v)=>{if(get(key).ariaPressed!==String(v))get(key).setAttribute('aria-pressed',v)};
   for(let i=0;i<6;i++)press('zone'+i,zone===i);
   for(let i=0;i<2;i++)press('sign'+i,i===+(f<0));
   if(get('examples').value!==s.example)get('examples').value=s.example;
   if(get('h').disabled!==far)get('h').disabled=far;
   for(const field of [get('rays'),get('steps')]){
    if(field.hidden!==(cover||far))field.hidden=cover||far;
   }
   const play=get('play');
   if(play.hidden!==reduced.matches)play.hidden=reduced.matches;
   const label=motion?(motion.paused?t('Resume','متابعة'):t('Pause','إيقاف مؤقت')):step===2?t('Replay','إعادة العرض'):t('Play','تشغيل');
   if(play.textContent!==label)play.textContent=label;
   for(let i=0;i<4;i++){
    const check=get('ray'+i),on=step?i<step:s.rays[i];
    if(check.checked!==on)check.checked=on;
   }
   const next=step===1?t('Next ray','الشعاع التالي'):step===2?t('First ray','الشعاع الأول'):t('Step','خطوة');
   if(get('step').textContent!==next)get('step').textContent=next;
   const all=!step&&s.rays.every(Boolean);
   if(get('all').disabled!==all)get('all').disabled=all;
   const img=solve(s);
   const lines=['f = R/2 = ('+signed(2*f)+' cm)/2','1/f = 1/dₒ + 1/dᵢ'];
   if(far)lines.push('1/dₒ → 0','dᵢ → f');
   else if(!img)lines.push('1/dᵢ = 0','|dᵢ| → ∞');
   else lines.push('dᵢ = dₒ f / (dₒ − f)','= '+fmt(d)+' × ('+signed(f)+') / ('+fmt(d)+' − ('+signed(f)+')) cm',
    '= '+signed(img.di)+' cm','m = −dᵢ/dₒ = hᵢ/hₒ ≈ '+signed(img.m,2),'hᵢ = m hₒ ≈ '+signed(img.hi)+' cm');
   if(get('work').parentElement.open)get('work').innerHTML='<div dir="ltr">'+lines.join('<br>')+'</div>'+
    t('Similar triangles at V give the height ratio. Positive image distance means in front. Negative height means inverted.',
      'من تشابه المثلثات عند القطب نحصل على نسبة الطولين. بُعد الصورة الموجب يعني أنها أمام المرآة، والطول السالب يعني أنها مقلوبة.')+
    '<p>'+t('F is the focus, C the centre of curvature and V the vertex. This construction uses the tangent at V for rays near the axis.',
    'F البؤرة، وC مركز التكور، وV القطب. نستخدم المماس عند القطب في رسم الأشعة القريبة من المحور.')+'</p>';
  }
  ({image:imageView,beam:beamView,reflection:reflectionView,plane:planeView})[s.activity](g);
  if(image)syncMenus(bar,svg.parentElement,f);
  cards.refresh();
 }

 function knobTo(kind,v){
  s.example='';
  if(kind==='h')s.h=Math.max(1,Math.min(7,Math.round(v*2)/2));
  else{const sign=Math.sign(drag?.f||s.f)||1;s.f=sign*Math.max(3,Math.min(15,Math.round(sign*v)))}
 }
 function setDistance(d){
  s.far=false;s.example='';s.d=Math.max(1,Math.min(45,Math.round(d*10)/10));
 }
 function handleClick(event){
  const id=event.target.closest('button')?.id;
  if(!id?.startsWith('mr-'))return;
  const key=id.slice(3);
  if(key==='lang'){changeLanguage(ar(opticsLang)?'en':'ar');get('lang').focus();return}
  if(key.startsWith('view')){
   view=key==='view0';drawAll();if(!view)window.dispatchEvent(new Event('resize'));
   get('view0').setAttribute('aria-pressed',view);get('view1').setAttribute('aria-pressed',!view);
   return;
  }
  if(key==='play'){playTrace();return}
  const previous=step;endTrace();step=0;
  if(key.startsWith('sign')){
   s.f=(key==='sign1'?-1:1)*Math.abs(s.f);s.far=false;s.example='';
  }else if(key.startsWith('zone')){
   const i=+key.slice(-1);
   setDistance([3,3,2,1.5,1,.5][i]*s.f);s.far=i===0;
  }else if(key==='step'||key==='all'){
   step=key==='step'?(previous===1?2:1):0;
   if(!step)s.rays.fill(true);
  }else{
   if(key.startsWith('shape'))s.parabola=key==='shape1';
   if(key.startsWith('surface'))s.rough=key==='surface1';
   controls();get(key).focus();return;
  }
  update();
 }
 function handleInput(event){
  const el=event.target,key=el.id.slice(3);
  if(step&&key.startsWith('ray'))s.rays=s.rays.map((_,i)=>i<step);
  endTrace();step=0;
  if(key==='activity'){s.activity=el.value;controls();get('activity').focus();return}
  if(key==='examples'){
   s.example=el.value;
   if(s.example){
    const [f,d,h=s.h]=cases[+s.example-8];Object.assign(s,{f,d,h});
   }
   s.far=s.cover=s.screen=false;s.rays=[true,true,true,false];
   controls();get('examples').focus();return;
  }
  if(key.startsWith('ray'))s.rays[+key.slice(-1)]=el.checked;
  else if(el.type==='checkbox'){
   s[key]=el.checked;
   if(key==='double'){controls();get(key).focus();return}
  }
  else{
   if(key==='f'||key==='d'||key==='h')s.example='';
   if(key==='d')setDistance(+el.value);
   else s[key]=+el.value*(key==='f'?Math.sign(s.f):1);
  }
  update();
 }
 function mount(el){
  host=el;
  bar=document.createElement('div');bar.className='mr-bar';
  stage=document.createElement('div');stage.className='mr-stage';
  stage.innerHTML='<div class="mr-board"><svg dir="ltr" role="group"></svg><div id="mr-legend"></div></div>'+
    '<div class="mr-readout"><div aria-live="polite"><strong id="mr-type"></strong><div dir="ltr" id="mr-values"></div></div>'+
    '<div id="mr-steps"></div></div><div class="mr-observation"><div id="mr-note"></div>'+
    '<div id="mr-projection" hidden><i aria-hidden="true"></i><strong></strong></div></div><p id="mr-key" dir="auto"></p>';
  svg=stage.querySelector('svg');
  cards=partCards(svg,'mirror',()=>s,solve,(key,value)=>{
   endTrace();step=0;
   if(key==='shape'){s.f=(value==='convex'?-1:1)*Math.abs(s.f);s.far=false;s.example=''}
   else if(key==='d')setDistance(value);
   else knobTo(key,key==='f'?value*Math.sign(s.f):value);
   update();
  });
  pane=document.createElement('aside');pane.className='panel mr-pane';pane.setAttribute('data-no-num','');
  const play=host.querySelector('.play');
  play.prepend(bar,stage);host.append(pane);
  bar.addEventListener('change',cards.menuChange);
  host.addEventListener('click',handleClick);
  pane.addEventListener('input',handleInput);
  pane.addEventListener('toggle',update,true);
  svg.onpointerdown=e=>{
   const knob=e.target.closest('[data-knob]'),kind=knob?.dataset.knob||'d';
   if(!e.isPrimary||e.button!==0)return;
   if(s.activity!=='image'||s.far||!knob&&!e.target.closest('.mr-object'))return;
   e.preventDefault();
   drag={V:frame.V,k:frame.k,u:kind==='h'?frame.u:0,kind,start:e.clientX,top:e.clientY,d:s.d,h:s.h,f:s.f,moved:false};svg.setPointerCapture(e.pointerId);
   if(step){endTrace();step=0;update()}
  };
  svg.onpointermove=e=>{
   if(!drag)return;
   if(!drag.moved){if(Math.hypot(e.clientX-drag.start,e.clientY-drag.top)<5)return;drag.moved=true}
   if(drag.kind!=='d'){knobTo(drag.kind,drag.kind==='h'?drag.h+(drag.top-e.clientY)/drag.u:drag.f-(e.clientX-drag.start)/drag.k);update();return}
   const d=drag.d-(e.clientX-drag.start)/drag.k;
   const snap=[s.f,2*s.f].find(v=>v>0&&Math.abs(v-d)*drag.k<6);
   setDistance(snap||Math.min(d,(drag.V-14)/drag.k));update();
  };
  svg.onlostpointercapture=()=>{drag=null;update()};
  svg.onkeydown=e=>{
   if(e.target.closest('.mr-object')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();endTrace();step=0;setDistance(s.d+(e.key==='ArrowLeft'?1:-1));update();
    svg.querySelector('.mr-object')?.focus({preventScroll:true});return;
   }
   const kind=e.target.closest?.('[data-knob]')?.dataset.knob,dir={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];
   if(!kind||!dir)return;
   e.preventDefault();if(step){endTrace();step=0}
   knobTo(kind,kind==='h'?s.h+dir*.5:s.f+dir*Math.sign(s.f));
   update();svg.querySelector('[data-knob="'+kind+'"]')?.focus();
  };
  new ResizeObserver(update).observe(svg);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pauseTrace()}).observe(svg);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTrace()});
  reduced.addEventListener('change',()=>{endTrace();step=0;update()});
  controls();
 }
 function active(){
  const show=tab==='mirrors'&&document.documentElement.dataset.screen==='mirrors';
  bar.hidden=tab!=='mirrors';
  host.toggleAttribute('data-rays',show&&view);
  if(show&&view)update();else{cards.close();pauseTrace()}
  return show&&view;
 }
 return {mount,active,language(){if(host)controls()},reset(){endTrace();s=initial();step=0;controls()}};
})();

function drawAll(){if(!C.ink)readColors();
 for(const [name,lesson] of flatLessons)lesson.activate(tab===name);

 for(const [id,spec] of Object.entries(specs)){
  if(tab===id&&!opticsKits[id]){
   const host=$('#p-'+id);opticsKits[id]=SimKit.mount(host,spec);
   const key=document.createElement('div');key.className='opt-key';host.querySelector('.scene').after(key);keyText(key,opticsLang);
   if(id==='mirrors'||id==='lenses')mountBenchInputs(host,opticsKits[id],id);
   if(id==='mirrors'){updateMirrorPages=mountMirrorPages(host);mirrorLesson.mount(host);window.FloatingLab?.(host,mirrorTools)}
  }
  if(opticsKits[id]&&!benchCards[id])benchCards[id]=mountBenchCards($('#p-'+id),opticsKits[id],id);
  if(tab!==id||id==='mirrors'&&document.documentElement.dataset.screen!=='intro')benchCards[id]?.close();
  if(opticsKits[id])opticsKits[id].setActive((id!=='mirrors'||!mirrorLesson.active())&&tab===id);
 }
}


/* OWN NUMBERS */ // Wrong numerical options represent sign, reciprocal, unit and angle errors.
const quiz=(en,ar,options,exEn,exAr)=>()=>[tr(opticsLang,en,ar),options.map(o=>typeof o==='string'?o:o[opticsLang]),0,tr(opticsLang,exEn,exAr)];
const GEN=[
 quiz('A plane mirror turns 35.0° toward a ray initially at 52.0°. What is the new angle of reflection?','دارت مرآة مستوية 35.0° نحو شعاع كانت زاوية سقوطه 52.0°. ما زاوية الانعكاس الجديدة؟',['17.0°','35.0°','52.0°','87.0°'],'52.0° − 35.0° = 17.0°. Reflection equals incidence.','52.0° − 35.0° = 17.0°. زاوية الانعكاس تساوي زاوية السقوط.'),
 quiz('Through what angle does the reflected ray turn when the mirror turns 35.0°?','كم يدور الشعاع المنعكس إذا دارت المرآة 35.0°؟',['70.0°','35.0°','17.5°','52.0°'],'The reflected direction turns through 2 × 35.0° = 70.0°.','يدور الشعاع المنعكس بزاوية 2 × 35.0° = 70.0°.'),
 quiz('A concave mirror has radius 20.0 cm. Find f.','نصف قطر تكوّر مرآة مقعّرة 20.0 cm. ما بعدها البؤري؟',['10.0 cm','−10.0 cm','20.0 cm','40.0 cm'],'f = r/2 = 10.0 cm.','f = r/2 = 10.0 cm.'),
 quiz('For f = 10.0 cm and xₒ = 30.0 cm, find xᵢ.','إذا كان f = 10.0 cm و xₒ = 30.0 cm، فما xᵢ؟',['15.0 cm','−15.0 cm','7.5 cm','20.0 cm'],'1/xᵢ = 1/10 − 1/30 = 1/15.','1/xᵢ = 1/10 − 1/30 = 1/15.'),
 quiz('A 2.0 cm candle has magnification −0.50. Find the signed image height.','طول شمعة 2.0 cm وتكبيرها −0.50. ما طول الصورة بإشارته؟',['−1.0 cm','1.0 cm','−4.0 cm','4.0 cm'],'hᵢ = m hₒ = −0.50 × 2.0 cm.','hᵢ = m hₒ = −0.50 × 2.0 cm.'),
 quiz('Security mirror: f = −0.50 m and xₒ = 5.0 m. Find xᵢ.','مرآة مراقبة: f = −0.50 m و xₒ = 5.0 m. احسب xᵢ.',['−0.45 m','0.45 m','−0.56 m','5.5 m'],'1/xᵢ = −2.0 − 0.20 = −2.20 per metre.','1/xᵢ = −2.0 − 0.20 = −2.20 لكل متر.'),
 quiz('The forklift is 2.0 m tall and m = 0.091. Find hᵢ.','طول الرافعة 2.0 m والتكبير 0.091. ما طول الصورة؟',['0.18 m','−0.18 m','0.045 m','22 m'],'hᵢ = 0.091 × 2.0 ≈ 0.18 m.','hᵢ = 0.091 × 2.0 ≈ 0.18 m.'),
 quiz('Light enters float glass from air at 30.0°. Find θ₂.','يدخل الضوء الزجاج المصقول من الهواء بزاوية 30.0°. ما θ₂؟',['19.2°','30.0°','49.5°','60.0°'],'sin θ₂ = 1.00 × sin 30.0° / 1.52.','sin θ₂ = 1.00 × sin 30.0° / 1.52.'),
 quiz('Find the critical angle from water to air.','احسب الزاوية الحرجة من الماء إلى الهواء.',['48.8°','41.1°','24.4°','90.0°'],'θc = sin⁻¹(1.00/1.33) = 48.8°.','θc = sin⁻¹(1.00/1.33) = 48.8°.'),
 quiz('Which medium has a 24.4° critical angle into air?','أي وسط زاويته الحرجة مع الهواء 24.4°؟',[media[6],media[1],media[3],media[5]],'1/sin 24.4° ≈ 2.42: diamond.','1/sin 24.4° ≈ 2.42، وهو معامل الألماس.'),
 quiz('Example 5: f = 8.0 cm and xₒ = 32.0 cm. Find xᵢ.','المثال 5: f = 8.0 cm و xₒ = 32.0 cm. ما xᵢ؟',['10.7 cm','−10.7 cm','6.4 cm','24.0 cm'],'1/xᵢ = 1/8 − 1/32 = 3/32.','1/xᵢ = 1/8 − 1/32 = 3/32.'),
 quiz('Which glasses correct nearsightedness?','ما العدسات التي تصحّح قصر النظر؟',[word('Concave','مقعّرة'),word('Convex','محدّبة'),word('Plane glass','زجاج مستوٍ'),word('Plane mirror','مرآة مستوية')],'A diverging lens shifts the focus back onto the retina.','تنقل العدسة المفرّقة البؤرة إلى الخلف لتقع على الشبكية.')
];
let question=0,order=[],chosen=null,pointsScored=0,attempts=0;
function nextQ(){const prev=question;question=(prev+1+Math.floor(Math.random()*(GEN.length-1)))%GEN.length;order=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 chosen=null;renderQuiz();
}
function renderQuiz(){
 const [q,opts,correct,ex]=GEN[question](),L=opticsLang;
 $('#quizHeading').textContent=tr(L,'Challenge','التحدي');$('#qNext').textContent=tr(L,'Next question','السؤال التالي');
 $('#quizLang').textContent=tr(L,'العربية','English');$('#score').textContent=tr(L,'Score ','النتيجة ')+pointsScored+' / '+attempts;
 $('#qText').textContent=q;$('#qOpts').replaceChildren(...order.map(i=>{
  const b=document.createElement('button');b.type='button';b.dir='auto';b.textContent=opts[i];if(chosen!==null){b.disabled=true;if(i===correct)b.className='right';else if(i===chosen)b.className='wrong'}
  b.onclick=()=>{chosen=i;attempts++;if(i===correct)pointsScored++;renderQuiz()};return b;
 }));const s=$('#qStatus');s.hidden=chosen===null;s.textContent=(chosen===correct?tr(L,'Correct. ','صحيح. '):tr(L,'Check the result. ','راجع النتيجة. '))+ex;
}
$('#qNext').onclick=nextQ;$('#quizLang').onclick=()=>changeLanguage(ar(opticsLang)?'en':'ar','chal');
LAB.noStory=()=>tab==='mirrors'&&mirrorLesson.active();
LAB.reset=()=>{if(flatLessons.has(tab))flatLessons.get(tab).reset();else if(tab==='mirrors'&&mirrorLesson.active())mirrorLesson.reset();else if(tab==='chal'){attempts=pointsScored=0;nextQ()}else opticsKits[tab]?.goBeat(0)};
addEventListener('resize',drawAll);readColors();nextQ();themeLabel();drawAll();


/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so links like #lenses keep working), but the bar shows one button per topic. */
const viewSwitch=(()=>{
 const to2={intro:'mirrors',refraction3d:'refraction',lenses3d:'lenses'},to3={mirrors:'intro',refraction:'refraction3d',lenses:'lenses3d'};
 const KEY='optics:view',root=document.documentElement,t=(en,arb)=>tr(opticsLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('opt-full'));
 function pill(){
  const g=document.createElement('div');g.className='opt-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='opt-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen:not([hidden]) .mr-stage')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('opt-full');st.classList.add('opt-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('opt-full');document.querySelectorAll('.opt-full-on').forEach(e=>e.classList.remove('opt-full-on'));
  label();
 }
 async function go(v){
  const cur=screen(),next=v==='2d'?to2[cur]||(to3[cur]&&cur):to3[cur]||(to2[cur]&&cur);
  save(v);if(!next||next===cur){label();return}
  const full=isFull();
  if(full)await leave();
  if(location.hash.slice(1)!==next)location.hash=next;
  await new Promise(r=>setTimeout(r,80));
  if(full){
   if(v==='3d')document.querySelector('.screen:not([hidden]) .sk-expand')?.click();
   else enter2d();
  }
  label();
 }
 function label(){
  const cur=screen();
  if(to2[cur])save('3d');else if(to3[cur])save('2d');
  document.querySelectorAll('.opt-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد')});
  });
  const full=root.classList.contains('opt-full');
  document.querySelectorAll('.opt-full-btn').forEach(b=>{const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   b.querySelector('span').textContent=s;b.setAttribute('aria-label',s);b.title=s});
 }
 function mount(){
  // the switch on every 3D view (inside .scene, so it stays visible in full screen) and on every 2D drawing
  document.querySelectorAll('#p-mirrors .scene,#p-refraction .scene,#p-lenses .scene').forEach(sc=>{if(!sc.querySelector('.opt-view'))sc.append(pill())});
  // inside the drawing itself: on phones the stage box is display:contents and has no box of its own
  // a small row of its own just above each 2D drawing, so the buttons never cover the drawing
  document.querySelectorAll('#p-mirrors .mr-board,#p-bend .mr-board,#p-focus .mr-board').forEach(bd=>{
   if(bd.previousElementSibling?.classList.contains('opt-bar'))return;
   const row=document.createElement('div');row.className='opt-bar';row.append(pill(),fullButton());bd.before(row);
  });
  label();
 }
 // keep the chosen view when moving to another topic (bar and home picker)
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();if(document.querySelector('.lg-home'))document.querySelector('.lg-home').remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&root.classList.contains('opt-full')){root.classList.remove('opt-full');document.querySelectorAll('.opt-full-on').forEach(e=>e.classList.remove('opt-full-on'));label()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('opt-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);
