/* Optional Three.js view for SVG experiments. Each lab supplies its own model
   and calculated values. One renderer per page, retained across tab changes. */
window.ExperimentView=function(make,translate,stopped){
 const T=window.THREE;
 let area,canvas,renderer,scene,camera,world,svg,container,tools,hint;
 let mode=true,lite=false,failed=false,visible=false,pending=0,last=0,time=0;
 let yaw=0,pitch=0,zoom=1,drag,current,section,description,spec;
 const V=(...p)=>new T.Vector3(...p);
 const reset=()=>{yaw=pitch=0;zoom=1};
 try{lite=localStorage.getItem('simkit.graphics')==='simple'}catch{}
 function stop(){cancelAnimationFrame(pending);pending=0;last=0}
 function detach(){stop();area=null;drag=null;canvas?.remove()}
 function invalidate(){
  if(mode&&area&&visible&&!document.hidden&&!pending&&!failed)pending=requestAnimationFrame(draw);
 }
 function draw(now){
  pending=0;
  if(!area||!mode||!visible||document.hidden||failed||!spec)return;
  if(!stopped()&&last&&now-last<(lite?48:31)){invalidate();return}
  const w=container.clientWidth,h=container.clientHeight;
  if(!w||!h)return;
  const ratio=lite?1:Math.min(2,devicePixelRatio||1);
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
  const span=Math.max(spec.height,spec.width*h/w)/(2*zoom);
  camera.left=-span*w/h;camera.right=-camera.left;camera.top=span;camera.bottom=-span;
  camera.updateProjectionMatrix();
  world.rotation.set(pitch+(spec.pitch||0),yaw+(spec.yaw||0),0,'YXZ');
  if(last&&!stopped())time+=Math.max(0,Math.min(100,now-last))*.001;
  last=now;
  const running=spec.animate?.(time);
  renderer.render(scene,camera);
  if(!stopped()&&spec.animate&&running!==false)invalidate();else last=0;
 }
 function init(){
  if(renderer)return true;
  if(failed||!T)return false;
  canvas=document.createElement('canvas');
  const opts={alpha:true,antialias:true,powerPreference:'low-power'};
  try{
   const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
   if(!context){failed=true;return false}
   renderer=new T.WebGLRenderer({canvas,context,...opts});
  }catch{failed=true;return false}
  camera=new T.OrthographicCamera(-5,5,4,-4,.05,120);camera.position.z=35;
  canvas.tabIndex=0;canvas.setAttribute('role','group');
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;mode=false;if(area)display()});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;if(area)display()});
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   yaw=drag.yaw+(e.clientX-drag.x)*.009;pitch=drag.pitch+(e.clientY-drag.y)*.009;
   invalidate();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','=','-'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home')reset();
   else if(e.key==='ArrowLeft')yaw-=.15;
   else if(e.key==='ArrowRight')yaw+=.15;
   else if(e.key==='ArrowUp')pitch-=.15;
   else if(e.key==='ArrowDown')pitch+=.15;
   else zoom=T.MathUtils.clamp(zoom*(e.key==='-'? .9:1.1),.56,3);
   invalidate();
  };
  canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||document.activeElement!==canvas)return;
   e.preventDefault();zoom=T.MathUtils.clamp(zoom*(e.deltaY>0? .9:1.1),.56,3);invalidate();
  },{passive:false});
  new ResizeObserver(invalidate).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)invalidate();else stop()}).observe(canvas);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():invalidate());
  return true;
 }
 function dispose(){
  if(!scene)return;
  const assets=new Set();
  world.traverse(o=>{
   if(o.geometry)assets.add(o.geometry);
   if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}
  });
  assets.forEach(a=>a.dispose());spec=null;
 }
 function create(){
  dispose();
  scene=new T.Scene();world=new T.Group();scene.add(world);
  const sky=new T.HemisphereLight(0xf4faff,0xa2b5d4,.85);
  const sun=new T.DirectionalLight(0xffefd9,.94);sun.position.set(-4,7,6);
  const rim=new T.DirectionalLight(0x99d7ff,.65);rim.position.set(4,2,-6);
  scene.add(sky,sun,rim);
  const mats=new Map(),shapes=new Map();
  function reuse(key,fn){
   if(!shapes.has(key))shapes.set(key,fn());
   return shapes.get(key);
  }
  function material(c){
   if(c.isMaterial)return c;
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.12}));
   return mats.get(c);
  }
  function put(o,p,g=world){o.position.set(...p);g.add(o);return o}
  function group(p=[0,0,0],g){return put(new T.Group(),p,g)}
  function mesh(geo,c,p=[0,0,0],g){return put(new T.Mesh(geo,material(c)),p,g)}
  function box(c,p,size,g){
   const o=mesh(reuse('box',()=>new T.BoxGeometry()),c,p,g);o.scale.set(...size);return o;
  }
  function ball(c,p,r,g){
   const o=mesh(reuse('ball',()=>new T.SphereGeometry(1,lite?12:28,lite?9:20)),c,p,g);
   o.scale.setScalar(r);return o;
  }
  function rod(c,a,b,r,g,tip=1){
   const v=V(...b).sub(V(...a)),m=v.clone().multiplyScalar(.5).add(V(...a));
   const o=mesh(reuse('cyl'+tip,()=>new T.CylinderGeometry(tip,1,1,lite?12:28)),c,m.toArray(),g);
   o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
  }
  function arrow(c,a,b,r=.045,g){
   const v=V(...b).sub(V(...a)),l=v.length();
   if(l<.001)return;
   const q=V(...b).addScaledVector(v,-Math.min(.38,5*r/l)).toArray();
   rod(c,a,q,r,g);rod(c,q,b,r*2.6,g,0);
  }
  function line(c,pts,g){
   const geo=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p)));
   return put(new T.Line(geo,new T.LineBasicMaterial({color:c})),[0,0,0],g);
  }
  function tube(c,pts,r,g){
   const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
   return mesh(new T.TubeGeometry(path,pts.length,r,lite?5:9),c,[0,0,0],g);
  }
  function tag(txt,p,h=.48,g,bg='#142e3f'){
   const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
   ctx.font='bold 58px Arial';cv.width=Math.ceil(ctx.measureText(txt).width)+40;cv.height=90;
   ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(0,0,cv.width,90,17);ctx.fill();
   ctx.fillStyle='white';ctx.fillText(txt,cv.width/2,47);
   const tex=new T.CanvasTexture(cv);
   const o=put(new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false})),p,g);
   o.scale.set(h*cv.width/90,h,1);o.renderOrder=4;return o;
  }
  spec=make({T,V,world,mesh,put,group,box,ball,rod,arrow,tube,line,tag,lite,tr:translate},section,current);
  const crop=spec.graph;
  svg.style.display=crop?'':'none';
  svg.setAttribute('viewBox',crop||'0 0 620 385');
  if(crop&&crop!=='0 0 620 385'){
   const [x,y,w,h]=crop.split(' ');
   const clip='crop-'+section;
   if(!svg.querySelector('#'+clip)){
    const ns='http://www.w3.org/2000/svg';
    const group=document.createElementNS(ns,'g');
    const mask=document.createElementNS(ns,'clipPath'),box=document.createElementNS(ns,'rect');
    mask.id=clip;mask.append(box);
    for(const [name,value] of Object.entries({x,y,width:w,height:h}))box.setAttribute(name,value);
    group.append(...svg.childNodes);svg.append(mask,group);
   }
   svg.lastChild.setAttribute('clip-path','url(#'+clip+')');
  }
  container.parentElement.classList.toggle('with-graph',!!crop);
  hint.textContent=spec.hint||translate('Drag to rotate.','اسحب لتدوير النموذج.');
  canvas.setAttribute('aria-label',description+' '+hint.textContent);invalidate();
 }
 function display(){
  tools.hidden=failed;
  for(const b of tools.children)b.hidden=!mode&&b.dataset.view!=='mode';
  tools.firstChild.textContent=mode?'2D':'3D';
  tools.lastChild.setAttribute('aria-pressed',String(lite));
  container.hidden=hint.hidden=!mode;
  if(!mode){
   stop();svg.lastElementChild?.removeAttribute('clip-path');svg.style.display='';svg.setAttribute('viewBox','0 0 620 385');
   container.parentElement.classList.remove('with-graph');
  }else if(current)create();
 }
 function mount(el,id){
  detach();if(!init())return;
  if(id!==section){reset();time=0}
  section=id;area=el;current=null;
  svg=area.querySelector('.apparatus');
  const row=document.createElement('div');row.className='exp-stage';svg.before(row);
  container=document.createElement('div');container.className='exp-model';container.append(canvas);row.append(container,svg);
  tools=document.createElement('div');tools.className='exp-tools';
  hint=document.createElement('p');hint.className='exp-hint note';area.querySelector('.controls').append(hint);
  const btn=(key,name)=>'<button type="button" class="btn" data-view="'+key+'">'+name+'</button>';
  const tr=translate;
  tools.innerHTML=btn('mode','2D')+btn('reset',tr('Overview','نظرة عامة'))+btn('zoom',tr('Close-up','تقريب'))+btn('lite',tr('Low graphics','رسوم خفيفة'));
  area.querySelector('.transport').prepend(tools);
  canvas.title=tr('Drag or use arrow keys to rotate. Use + and − to zoom.','اسحب أو استخدم الأسهم للتدوير و⁦+⁩ و⁦−⁩ للتقريب والإبعاد.');
  tools.onclick=e=>{
   const k=e.target.dataset.view;
   if(k==='reset'){reset();invalidate();return}
   if(k==='zoom'){zoom=zoom===1.5?1:1.5;invalidate();return}
   if(k==='mode')mode=!mode;
   if(k==='lite')lite=!lite;
   display();
  };
  window.LabFullscreen?.(area,container);
  display();
 }
 function sync(values,title,restart=false){
  if(!area)return;
  if(restart)time=0;
  current=values;description=title;
  if(mode)create();
 }
 return {mount,sync,detach,reset,invalidate,replay(){time=0;invalidate()}};
};
