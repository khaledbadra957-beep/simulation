
const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;
const sig=(value,n=3)=>value===0?'0':value.toFixed(Math.max(0,n-1-Math.floor(Math.log10(Math.abs(value)))));
const amps=value=>sig(value)+' A';
const volts=value=>sig(value)+' V';
const names={
 power:bi('Power','القدرة'), series:bi('Series','التوالي'), parallel:bi('Parallel','التوازي'),
 domestic:bi('Home','المنزل'), chal:bi('Challenge','تحدٍّ')
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const appliances=[
 {label:bi('TV','تلفاز'),watts:240},
 {label:bi('Straightening iron','مكواة الشعر'),watts:720},
 {label:bi('Hair dryer','مجفف الشعر'),watts:1440}
];
// Presets restore the entire experiment, including branch switches.
const examples={
 power:[
  {title:bi('Example 3','مثال ٣'),v:120,r:10,time:10},
  {title:bi('30.0 min','30.0 min'),v:120,r:10,time:1800},
  /* OWN NUMBERS */ {title:bi('Double R','ضاعف المقاومة'),v:120,r:20,time:10}
 ],
 series:[
  {title:bi('Example 4','مثال ٤'),v:45,r1:47,r2:82,tap:false},
  {title:bi('Example 5','مثال ٥'),v:9,r1:390,r2:470,tap:true},
  /* OWN NUMBERS */ {title:bi('Fig. 21','الشكل ٢١'),v:9,r1:400,r2:500,tap:true}
 ],
 parallel:[
  {title:bi('Example 6','مثال ٦'),v:90,enabled:[true,true,true]},
  {title:bi('Two branches','فرعان'),v:90,enabled:[true,true,false]},
  {title:bi('One branch','فرع واحد'),v:90,enabled:[true,false,false]}
 ],
 domestic:[
  {title:bi('Fuse','مصهر'),enabled:[true,true,false]},
  {title:bi('Breaker','قاطع'),enabled:[true,true,false]},
  {title:bi('Example 7','مثال ٧'),dryer:false}
 ]
};
const state={};
function preset(id,index){
 const {title,...values}=examples[id][index];
 state[id]={...values,index};
 if(values.enabled)state[id].enabled=values.enabled.slice();
 if(id==='power')state[id].price=state.price??0.25; /* OWN NUMBERS */
}
Object.keys(examples).forEach(id=>preset(id,0));
const host=()=>$('#p-'+tab);
function button(action,label,active){
 const pressed=active===undefined?'':` aria-pressed="${active}"`;
 return `<button type="button" class="btn" data-action="${action}"${pressed}>${label}</button>`;
}
function slider(key,label,min,max,step,unit){
 const id=tab+'-'+key;
 return `<div class="field">
  <div class="field-head"><label for="${id}">${label}</label><output class="val" dir="ltr" for="${id}"></output></div>
  <input id="${id}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" data-unit="${unit}" value="${state[tab][key]}">
 </div>`;
}
function note(text){return `<p class="note">${text}</p>`}
function controls(s){
 // Slider ranges and example currency are exploratory, not textbook data.
 /* OWN NUMBERS */
 if(tab==='power')return slider('v',tr('Voltage','فرق الجهد'),0,180,1,'V')+
  slider('r',tr('Resistance','المقاومة'),5,100,1,'Ω')+
  slider('time',tr('Time','الزمن'),0,3600,1,'s')+
  slider('price',tr('Price per kWh','سعر الكيلوواط ساعة'),0,1,.01,'')+
  note(tr('Example price, not from the book.','سعر افتراضي، وليس من الكتاب.'));
 if(tab==='series')return slider('v',tr('Voltage','فرق الجهد'),1,60,1,'V')+
  slider('r1',math('R₁'),1,600,1,'Ω')+slider('r2',math('R₂'),1,600,1,'Ω')+
  button('tap',tr('Voltage divider','مقسّم الجهد'),s.tap)+
  note(tr('Divider resistances in Fig. 21 use example values.','مقاومتا مقسّم الجهد للشكل ٢١ قيمتان افتراضيتان.'));
 if(tab==='parallel')return slider('v',tr('Voltage','فرق الجهد'),0,120,1,'V')+
  [60,30,20].map((r,i)=>button('branch'+i,math(`${r}.0 Ω`),s.enabled[i])).join('');
 if(s.index===2)return button('dryer',tr('Hair dryer','مجفف الشعر'),s.dryer)+
  note(tr('Watch the lamp as the dryer starts.','راقب المصباح عند تشغيل مجفف الشعر.'));
 return appliances.map((a,i)=>button('branch'+i,`${a.label[lang]} ${math(a.watts+' W')}`,s.enabled[i])).join('')+
  button('fault',tr('Short circuit','دائرة قصر'))+
  button('restore',s.index===0?tr('Replace fuse','استبدل المصهر'):tr('Reset breaker','أعد ضبط القاطع'))+
  note(tr('A ground-fault interrupter compares currents. Unequal outgoing and returning currents cut power.',
          'يقارن قاطع التسرب الأرضي التيار الخارج بالتيار العائد، ويفصل الكهرباء عند اختلافهما.'));
}
function story(){
 if(tab==='power')return [
  bi('How fast does the heater transfer energy?','ما معدل انتقال الطاقة في السخّان؟'),
  bi('Compare 10.0 s with 30.0 min. Keep the same power.','قارن بين زمنين مع ثبات القدرة.'),
  bi('Raise the resistance. Watch the power.','زِد المقاومة وراقب القدرة.')
 ];
 if(tab==='series')return [
  bi('Where does the supply voltage go?','كيف يتوزّع جهد المصدر؟'),
  bi('Find the voltage across the second resistor.','أوجد فرق الجهد بين طرفي المقاومة الثانية.'),
  bi('Change the lower resistance. Watch the output.','غيّر المقاومة السفلية وراقب جهد الخرج.')
 ];
 if(tab==='parallel')return [
  bi('How does current split at a junction?','كيف يتفرّع التيار عند نقطة التفرّع؟'),
  bi('Open one branch. Check the other currents.','افتح فرعًا وراقب تيارات الفروع الأخرى.'),
  bi('Reconnect a branch. Compare the total.','أعِد توصيل فرع وقارن التيار الكلي.')
 ];
 return [
  bi('Which switch blows the fuse?','أيّ مفتاح يُسبّب انصهار سلك المصهر؟'),
  bi('Trip the breaker. Reduce the load. Reset it.','جرّب فصل القاطع، ثم خفّف الحمل وأعِد ضبطه.'),
  bi('Why does the lamp dim?','لماذا تخفت إضاءة المصباح؟')
 ];
}


// Diagram coordinates stay left-to-right in both languages.
function wire(path,current=0){
 const speed=Math.max(.85,3.2/(1+Math.sqrt(Math.abs(current))));
 return `<path class="wire" d="${path}"/>`+
  (current>0?`<path class="flow" d="${path}" style="animation-duration:${speed}s"/>`:'');
}
function label(x,y,t,role=''){
 return `<text x="${x}" y="${y}" class="${role}">${t}</text>`;
}
function joint(x,y){return `<circle cx="${x}" cy="${y}" r="6" fill="var(--ink)"/>`}
function supply(v){
 return `<path class="wire" d="M74 129V159 M74 185V215 M42 159H106 M57 185H91"/>
  ${label(31,146,'+','hot')}${label(31,198,'−')}${label(74,340,v,'reading')}`;
}
function resistor(x,y,colour='var(--c-teal)'){
 return `<g transform="translate(${x} ${y})">
  <rect x="-57" y="-17" width="114" height="34" rx="8" fill="var(--surface)" stroke="${colour}" stroke-width="4"/>
  <path d="M-46 0h9l8 -9 14 18L0 -9 15 9 29 -9 37 0h9" stroke="${colour}" stroke-width="4" fill="none"/>
 </g>`;
}
function reading(name,value){
 return `<div><dt>${name}</dt><dd>${math(value)}</dd></div>`;
}
function badge(name,value){
 return `<div class="meter"><dt>${name}</dt><dd>${/\d/.test(value)?math(value):value}</dd></div>`;
}
function result(picture,meters,equation,reason,detail=''){
 const area=host();
 area.querySelector('.apparatus').innerHTML=picture;
 area.querySelector('.meters').innerHTML=meters;
 area.querySelector('.equation').innerHTML=equation;
 area.querySelector('.reason').innerHTML=reason;
 area.querySelector('.values').innerHTML=detail;
}

// The 3D and schematic views share the original calculations, switches and
// presets. Keep one renderer alive across the four tabs and language changes.
const circuitBench=(()=>{
 const T=window.THREE;
 let renderer,canvas,scene,camera,holder,model,controls,diagram=false,simple=false;
 let yaw,pitch,zoom,focus,drag,frame=0,elapsed=0,last=0,visible=false,failed=false;
 let width=0,height=0,key='',dirty=true;
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 const overview=()=>{yaw=-.12;pitch=.97;zoom=1;focus=false;dirty=true};
 overview();
 try{simple=localStorage.getItem('simkit.graphics')==='simple'}catch{}
 function init(){
  if(renderer)return true;
  if(!T||failed)return false;
  canvas=document.createElement('canvas');
  const opts={antialias:true,alpha:true,powerPreference:'low-power'};
  const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!context){failed=true;return false}
  try{renderer=new T.WebGLRenderer({canvas,context,...opts})}
  catch{failed=true;return false}
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  camera=new T.OrthographicCamera(-8,8,4,-4,.1,100);
  canvas.tabIndex=0;
  canvas.setAttribute('role','group');
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();failed=true;diagram=true;drawAll();
  });
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;key='';drawAll()});
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw,pitch};
   canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)<5&&!drag.moved)return;
   drag.moved=true;yaw=drag.yaw-dx*.009;pitch=drag.pitch+dy*.007;refresh();
  };
  canvas.onpointerup=e=>{
   if(drag&&!drag.moved&&e.isPrimary){
    const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    const hit=ray.intersectObjects(model.targets)[0];
    if(hit)host().querySelector('[data-action="'+hit.object.userData.action+'"]')?.click();
   }
   drag=null;
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home')overview();
   else if(e.key==='ArrowLeft')yaw-=.15;
   else if(e.key==='ArrowRight')yaw+=.15;
   else if(e.key==='ArrowUp')pitch+=.12;
   else if(e.key==='ArrowDown')pitch-=.12;
   else zoom*=e.key==='-'? .9:1.1;
   refresh();
  };
  canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||document.activeElement!==canvas)return;
   e.preventDefault();zoom*=e.deltaY>0? .91:1.1;refresh();
  },{passive:false});
  new ResizeObserver(()=>{dirty=true;refresh()}).observe(canvas);
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(!visible)stop();else refresh();
  }).observe(canvas);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():refresh());
  return true;
 }
 function release(){
  if(!scene)return;
  const assets=new Set(model.materials.values());
  scene.traverse(o=>{
   if(o.geometry)assets.add(o.geometry);
   if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}
   if(o.shadow?.map)assets.add(o.shadow.map);
  });
  assets.forEach(a=>a.dispose());
 }
 function build(kind){
  release();
  scene=new T.Scene();
  const ambient=new T.HemisphereLight(0xf3faff,0xa9b3c2,.68);
  const sun=new T.DirectionalLight(0xfff3e3,.78);sun.position.set(-4,9,5);
  const fill=new T.DirectionalLight(0xb4daff,.22);fill.position.set(4,3,-5);
  scene.add(ambient,sun,fill);
  const board=new T.Group();scene.add(board);
  const targets=[],paths=[],updates=[],motions=[],materials=new Map();
  const dark=isDark();
  const ink=0x142b3a,metal=0xa2b4c2,brass=0xe7ad49,red=0xd63e32,blue=0x166ea2;
  const black=0x172734,ivory=0xf3f0e6,teal=0x007e88;
  // Material palette belongs to the physical apparatus. Screen UI uses site tokens.
  function mat(color){
   if(color.isMaterial)return color;
   if(!materials.has(color)){
    const shiny=color===metal||color===brass;
    materials.set(color,new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),metalness:shiny? .57:.08,roughness:shiny? .31:.58}));
   }
   return materials.get(color);
  }
  function group(x,y,z,parent=board){
   const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o;
  }
  function mesh(parent,geometry,color,x,y,z){
   const o=new T.Mesh(geometry,mat(color));o.position.set(x,y,z);parent.add(o);
   o.castShadow=o.receiveShadow=!simple;return o;
  }
  function block(g,c,x,y,z,w,h,d,r=0){
   if(!r||simple&&r<.06)return mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z);
   const a=w/2,b=d/2,p=new T.Shape();
   p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);
   p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);
   p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);
   p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);
   const bevel=Math.min(.028,h*.2);
   const geo=new T.ExtrudeGeometry(p,{depth:h-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:simple?2:5});
   geo.rotateX(-Math.PI/2);geo.center();
   return mesh(g,geo,c,x,y,z);
  }
  function cylinder(g,c,x,y,z,r,h,axis='y',r2=r){
   const m=mesh(g,new T.CylinderGeometry(r,r2,h,simple?12:28),c,x,y,z);
   if(axis==='x')m.rotation.z=-Math.PI/2;
   if(axis==='z')m.rotation.x=Math.PI/2;
   return m;
  }
  function stud(g,x,y,z,c=metal){
   cylinder(g,c,x,y,z,.098,.055);
   if(!simple)block(g,ink,x,y+.03,z,.12,.01,.025).rotation.y=.54;
  }
  function port(g,x,y,z,c){
   cylinder(g,ink,x,y+.035,z,.22,.07);
   cylinder(g,c,x,y+.12,z,.18,.15);
   cylinder(g,brass,x,y+.21,z,.107,.065);
  }
  // The display textures are reused while sliders move.
  function label(g,x,y,z,w,d,text,fg='#f4fcff',bg='#102735'){
   const c=document.createElement('canvas');c.width=Math.round(w/d*96);c.height=96;
   const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;
   const face=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:texture}),x,y,z);
   face.rotation.x=-Math.PI/2;face.castShadow=face.receiveShadow=false;
   let previous;
   function set(v){
    if(previous===v)return;
    previous=v;ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,96);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 66px Arial';
    ctx.fillStyle=fg;ctx.fillText(v,c.width/2,51,c.width-12);texture.needsUpdate=true;
   }
   set(text);return set;
  }
  function route(coords){
   const pts=coords.map(p=>point(...p));
   return new T.CatmullRomCurve3(pts,false,'centripetal');
  }
  function tube(g,c,curve,r,n){
   return mesh(g,new T.TubeGeometry(curve,n||curve.points.length*6,r,simple?5:9,false),c,0,0,0);
  }
  function cable(points,c,current,ac=false){
   const path=route(points);tube(board,c,path,.077);
   if(current){
    const length=path.getLength();
    paths.push({path,length,current,ac,count:Math.max(1,Math.round(length/.85))});
   }
  }
  function target(g,action,x,y,z,w,d){
   const hit=block(g,new T.MeshBasicMaterial({visible:false}),x,y,z,w,.65,d);
   hit.castShadow=hit.receiveShadow=false;hit.userData.action=action;targets.push(hit);
  }
  function supply(ac=false){
   const g=group(-4.83,0,0);
   block(g,ink,0,.34,0,2.42,.64,3.85,.21);
   block(g,ivory,0,.70,0,2.32,.15,3.7,.18);
   block(g,ink,0,.806,-.77,2.02,.07,1.3,.075);
   const volts=label(g,0,.852,-.77,1.94,.68,'','#7cfad8');
   label(g,-.34,.79,1.44,1.33,.42,ac?'~ AC':'DC','#153d50','#f1eee3');
   for(let i=0;i<5;i++)block(g,ink,-.86+.12*i,.79,.68,.045,.03,.63);
   cylinder(g,ink,.22,.87,.56,.43,.19);
   cylinder(g,metal,.22,1.01,.56,.35,.19);
   const knob=group(.22,1.12,.56,g);block(knob,ink,0,0,-.19,.055,.025,.23);
   for(const sign of [-1,1]){
    const z=sign*1.32;
    port(g,1.15,.74,z,sign<0?red:blue);
    if(!ac)label(g,.71,.79,z,.37,.44,sign<0?'+':'−',sign<0?'#b83524':'#135789','#f1eee3');
   }
   for(const x of [-.93,.93])stud(g,x,.79,-1.61);
   updates.push(v=>{volts(v.source);knob.rotation.y=2.1-v.voltage/180*4.2});
  }
  // Slow the lever motion for observation. Readings change at the switch event.
  function hinge(part,openAngle){
   let prev,start,end,at;
   motions.push(now=>{
    if(part.rotation.z===end)return false;
    const t=paused||reduced.matches?1:T.MathUtils.clamp((now-at)/650,0,1);
    part.rotation.z=t===1?end:start+(end-start)*t*t*(3-2*t);
    renderer.shadowMap.needsUpdate=true;
    return t<1;
   });
   return closed=>{
    if(closed===prev)return;
    start=part.rotation.z;end=closed?0:openAngle;at=performance.now();
    if(prev===undefined||paused||reduced.matches)part.rotation.z=end;
    prev=closed;
   };
  }
  function toggle(x,z,action,vertical=false){
   const g=group(x,.03,z);
   if(vertical)g.rotation.y=-Math.PI/2;
   block(g,ink,0,.13,0,1.48,.24,.76,.09);
   for(const sign of [-1,1])cylinder(g,brass,.52*sign,.32,0,.16,.18);
   const lever=group(-.52,.42,0,g);
   block(lever,brass,.54,0,0,1.14,.095,.19);
   block(lever,teal,.82,.075,0,.51,.16,.39,.06);
   target(g,action,0,.5,0,1.95,1.7);
   return hinge(lever,.84);
  }
  function resistor(x,z,color){
   const g=group(x,0,z);
   cylinder(g,metal,0,.39,0,.077,3.25,'x');
   block(g,color,0,.38,0,2.43,.55,.89,.12);
   for(const sign of [-1,1]){
    block(g,metal,1.21*sign,.37,0,.18,.57,.88,.08);
    for(let i=0;i<3;i++)block(g,color,(.83+i*.104)*sign,.42,0,.055,.63,1);
   }
   return label(g,0,.675,0,1.58,.62,'');
  }
  block(board,ink,0,-.22,0,12.96,.32,6.72,.32);
  block(board,dark?0x344b59:0xb2c2c6,0,-.065,0,12.86,.14,6.62,.30);
  for(const x of [-6.14,6.14])for(const z of [-2.98,2.98])stud(board,x,.026,z);
  const from=[-3.68,.97,-1.32],to=[-3.68,.97,1.32];
  function heater(){
   supply();
   const g=group(2,0,0);
   block(g,ink,0,.17,0,6.76,.34,5.05,.25);
   block(g,metal,0,.41,0,6.57,.26,4.86,.23);
   block(g,ink,0,.57,0,5.65,.12,4.36,.12);
   const glow=new T.MeshBasicMaterial();
   const reflector=block(g,0x2b201c,0,.64,0,5.35,.05,3.92,.19);
   const back=reflector.material;
   for(let row=0;row<4;row++){
    const z=(row-1.5)*.95;
    cylinder(g,0x7d3a25,0,.94,z,.16,4.89,'x');
    const turns=simple?12:23,n=turns*(simple?5:10),points=[];
    for(let j=0;j<=n;j++){
     const theta=j/n*turns*2*Math.PI;
     points.push([-2.38+4.76*j/n,.94+.188*Math.cos(theta),z+.188*Math.sin(theta)]);
    }
    tube(g,glow,route(points),simple? .092:.071,n).castShadow=false;
    for(const sign of [-1,1])cylinder(g,ivory,sign*2.5,.94,z,.27,.31,'x');
   }
   for(let j=-5;j<=5;j++)cylinder(g,metal,j*.495,1.32,0,.026,4.15,'z');
   for(const z of [-2.06,2.06])cylinder(g,metal,0,1.3,z,.065,5.71,'x');
   for(const x of [-3.03,3.03])for(let j=-4;j<=4;j++)block(g,ink,x,.56,j*.28,.13,.042,.15);
   for(const z of [-1.81,1.81])port(g,-3.19,.53,z,z<0?red:blue);
   cable([from,[-3.03,1.05,-2.32],[-2.31,.36,-2.56],[-1.57,.68,-2.34],[-1.19,.76,-1.81]],red,v=>v.i);
   cable([[-1.19,.76,1.81],[-1.57,.68,2.34],[-2.31,.36,2.56],[-3.03,1.05,2.32],to],blue,v=>v.i);
   const tag=label(g,0,.025,2.89,2.65,.58,'');
   updates.push(v=>{
    tag(v.resistance);
    glow.color.setHex(0x6c5547).convertSRGBToLinear().lerp(new T.Color(0xff3603).convertSRGBToLinear(),Math.min(1,v.heat*1.75))
     .lerp(new T.Color(0xffda64).convertSRGBToLinear(),v.heat*v.heat);
    back.emissive.setHex(0xff3104).convertSRGBToLinear().multiplyScalar(v.heat*.26);
   });
  }
  function series(){
   supply();
   const r1=resistor(1,-1.64,teal),r2=resistor(1,1.64,0x695598);
   cable([from,[-2.96,.84,-1.64],[-1.7,.14,-1.64],[-.625,.39,-1.64]],red,v=>v.i);
   cable([[-.625,.39,1.64],[-1.7,.14,1.64],[-2.96,.84,1.64],to],blue,v=>v.i);
   cable([[2.625,.39,-1.64],[3.2,.33,-1.64],[3.62,.21,-1.46],[3.64,.21,0],[3.62,.21,1.46],[3.2,.33,1.64],[2.625,.39,1.64]],black,v=>v.i);
   const a=label(board,1,.03,-2.9,2.6,.6,''),b=label(board,1,.03,2.53,2.6,.6,'');
   const meter=group(4.97,.03,.14);
   block(meter,brass,0,.23,0,1.95,.42,2.49,.14);
   block(meter,ink,0,.45,0,1.78,.08,2.18,.12);
   const out=label(meter,0,.51,-.53,1.65,.7,'','#89fadc');
   cylinder(meter,metal,0,.6,.29,.35,.2);block(meter,ink,0,.71,.29,.08,.04,.53);
   tube(meter,red,route([[-.55,.53,.85],[-.9,.61,.87],[-1.33,.18,.45]]),.04);
   tube(meter,blue,route([[.55,.53,.85],[.32,.62,1.98],[-.48,.17,2.84],[-6.19,.19,2.84],[-6.23,.21,1.74],[-6.67,.14,1.5]]),.04);
   updates.push(v=>{
    r1(v.r1);r2(v.r2);a('ΔV₁  '+v.drop);b('ΔV₂  '+v.output);
    meter.visible=v.tap;out(v.output);
   });
  }
  function parallel(){
   supply();
   const left=-2.75,right=5.47;
   cable([from,[left,.24,-2.05]],red,v=>v.i);
   cable([[right,.24,2.05],[5.42,.16,2.71],[4.96,.15,2.95],[-2.48,.15,2.95],[-3.23,.63,2.6],to],blue,v=>v.i);
   const sum=(v,a,b)=>v.currents.slice(a,b).reduce((x,y)=>x+y,0);
   for(let n=0;n<3;n++){
    const z=(n-1)*2.05;
    for(const x of [left,right])port(board,x,0,z,x===left?red:blue);
    if(n<2){
     cable([[left,.24,z],[left,.24,z+2.05]],red,v=>sum(v,n+1));
     cable([[right,.24,z],[right,.24,z+2.05]],blue,v=>sum(v,0,n+1));
    }
    const sw=toggle(-1.39,z,'branch'+n),r=resistor(1.39,z,teal);
    const meter=label(board,4.18,.03,z,1.95,.71,'');
    cable([[left,.24,z],[-1.91,.32,z]],red,v=>v.currents[n]);
    cable([[-.87,.32,z],[-.235,.39,z]],black,v=>v.currents[n]);
    cable([[3.015,.39,z],[3.48,.17,z-.51],[4.88,.17,z-.51],[right,.24,z]],blue,v=>v.currents[n]);
    updates.push(v=>{sw(v.enabled[n]);r(v.resistances[n].toFixed(1)+' Ω');meter(amps(v.currents[n]))});
   }
  }
  // Optional Sculta model for an appliance. The plain meshes stay until it loads.
  function sculta(name,attach){
   const here=scene;
   ModelKit.mount(T,name,()=>scene===here,parts=>{
    for(const key in parts)parts[key].traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=!simple});
    attach(parts);dirty=true;refresh();
   });
  }
  function dryer(x,z){
   const g=group(x,.64,z);
   const handle=block(g,ink,.29,-.11,.58,.46,.5,1.28,.12);handle.rotation.y=.23;
   const plain=[handle,block(g,red,.24,.17,.58,.22,.1,.31,.04),
    cylinder(g,0x057e89,0,0,0,.57,1.32,'x',.43),
    cylinder(g,black,-.84,0,0,.4,.43,'x',.24),
    cylinder(g,metal,.68,0,0,.54,.1,'x'),
    cylinder(g,ink,.735,0,0,.49,.018,'x'),
    cylinder(g,ink,-1.064,0,0,.2,.015,'x')];
   sculta('dryer',parts=>{
    plain.forEach(m=>m.visible=false);
    for(const key of ['body','intake','grille','nozzle','backdisc','handle','button','cord'])if(parts[key])g.add(parts[key]);
   });
   const fan=group(.75,0,0,g);
   for(let i=0;i<3;i++)block(fan,metal,0,0,0,.06,.94,.1).rotation.x=i*Math.PI/3;
   const light=cylinder(g,black,.15,.54,0,.09,.05);
   let active=false;
   motions.push(now=>{if(!active||paused||reduced.matches)return false;fan.rotation.x=now*.002;return true});
   return on=>{active=on;light.material=mat(on?0x94ff9a:ink)};
  }
  function appliance(i,x,z){
   if(i===2)return dryer(x,z);
   const g=group(x,0,z);
   if(i===0){
    const plain=[block(g,black,0,.16,.4,1.38,.18,.53,.06),block(g,metal,0,.36,.32,.24,.54,.22)];
    const tv=group(0,.76,0,g);tv.rotation.x=.53;
    plain.push(block(tv,black,0,0,0,2.12,.19,1.42,.1));
    const panel=block(tv,ink,0,.114,0,1.94,.055,1.18);
    // The lab keeps the screen panel and picture, which change when the TV is switched on.
    sculta('tv',parts=>{
     plain.forEach(m=>m.visible=false);
     for(const key of ['base','neck'])if(parts[key])g.add(parts[key]);
     for(const key of ['bezel','lip','back','logo'])if(parts[key])tv.add(parts[key]);
    });
    const onScreen=group(0,.15,0,tv);
    for(let j=0;j<5;j++)block(onScreen,[0x57d6dc,0xffc855,0xf7f3e5,0xf39486,0x3c80b1][j],(j-2)*.33,0,0,.33,.02,.89);
    return on=>{onScreen.visible=on;panel.material=mat(on?0xa6e6f7:ink)};
   }
   g.rotation.y=-.45;
   const arms=[],plain=[];
   for(let j=0;j<2;j++){
    const arm=group(-1,.22,0,g);arm.rotation.z=.24*j;arms.push(arm);
    plain.push(block(arm,0x653950,1,0,0,2.16,.21,.48,.14));
    plain.push(block(arm,brass,1.43,j?-.12:.12,0,1.09,.07,.39));
   }
   plain.push(cylinder(g,metal,-.9,.25,0,.14,.53,'z'));
   sculta('straightener',parts=>{
    if(!parts.paddle||!parts.plate)return;
    plain.forEach(m=>m.visible=false);
    arms.forEach((arm,j)=>{
     for(const key of ['paddle','tip'])if(parts[key])arm.add(parts[key].clone());
     if(parts.grips){const grips=parts.grips.clone();if(!j)grips.position.y=-.21;arm.add(grips)}
     // Each hot plate faces the other arm.
     const face=new T.Group();face.position.y=j?-.12:.12;if(j)face.rotation.x=Math.PI;arm.add(face);
     face.add(parts.plate.clone());if(parts.lines)face.add(parts.lines.clone());
    });
    for(const key of ['hinge','caps','cord'])if(parts[key])g.add(parts[key]);
   });
   const light=cylinder(g,ink,-.38,.49,0,.087,.04);
   return on=>{light.material=mat(on?0x8dffa7:ink)};
  }
  function home(kind){
   const combo=kind==='lamp',fuse=kind==='fuse',xs=combo?[.35,4.16]:[-.15,2.29,4.73];
   supply(!combo);
   const feed=v=>v.i;
   cable([from,[-3.35,.83,-2.34],[-3.13,.37,-2.54]],red,feed,!combo);
   cable([[-3.13,.37,2.54],[-3.35,.83,2.34],to],blue,feed,!combo);
   const rest=(v,n)=>v.currents.slice(n).reduce((x,y)=>x+y,0);
   if(combo){
    resistor(-1.505,-2.54,teal)('1.50 Ω');
    cable([[.12,.39,-2.54],[.35,.24,-2.54]],red,feed);
   }else{
    const g=group(-2.04,0,-2.54);
    block(g,ivory,0,.19,0,2.22,.35,1.19,.1);
    label(g,0,.39,.37,1.26,.4,'15 A');
    for(const sign of [-1,1])cylinder(g,metal,.92*sign,.52,-.08,.22,.4,'x');
    const link=group(0,.51,-.08,g);
    if(fuse){
     const glass=new T.MeshStandardMaterial({color:0xa6dce8,transparent:true,opacity:.26,depthWrite:false});
     cylinder(g,glass,0,.52,-.08,.215,1.5,'x');
     cylinder(link,brass,0,.01,0,.072,1.52,'x');
     for(const sign of [-1,1])cylinder(g,brass,.56*sign,.52,-.08,.058,.39,'x');
    }else{
     link.position.x=-.77;
     block(link,brass,.78,.035,0,1.55,.07,.29);
     block(link,metal,.78,-.035,0,1.55,.07,.29);
     block(link,ink,.81,.18,0,.53,.31,.4,.05);
    }
    const breaker=fuse?null:hinge(link,1.14);
    const status=label(board,-2.06,.026,-1.37,1.91,.61,'');
    updates.push(v=>{
     if(fuse)link.visible=!v.open;else breaker(!v.open);
     status(v.open?'0 A':v.i+' A');
    });
    cable([[-1.12,.52,-2.62],[xs[0],.24,-2.54]],red,feed,true);
    const bypass=tube(board,red,route([[-1.05,.47,-2.54],[-1.05,.27,2.54]]),.077);
    updates.push(v=>{bypass.visible=v.fault});
   }
   xs.forEach((x,n)=>{
    const line=v=>v.currents[n];
    for(const sign of [-1,1]){
     const z=sign*2.54,prev=n?xs[n-1]:-3.13;
     port(board,x,0,z,sign<0?red:blue);
     if(n||sign===1){
      const pair=[[prev,n? .24:.37,z],[x,.24,z]];
      cable(sign<0?pair:pair.reverse(),sign<0?red:blue,v=>rest(v,n),!combo);
     }
    }
    const lamp=combo&&n===0;
    let updateLoad,sw;
    if(lamp){
     const g=group(x,0,0);
     cylinder(g,ivory,0,.18,0,.68,.32);cylinder(g,brass,0,.55,0,.41,.56);
     for(let j=0;j<4;j++)cylinder(g,metal,0,.35+.12*j,0,.44,.055);
     const bulb=new T.MeshBasicMaterial({color:0xffdc6c});
     mesh(g,new T.SphereGeometry(.73,24,16),bulb,0,1.34,0);
     const glow=new T.PointLight(0xffc562,1,3.5);glow.position.set(0,1.5,0);g.add(glow);
     updateLoad=v=>{
      glow.intensity=Math.pow(v.light,6)*1.6;
      // Exaggerate the small brightness change, leaving the measured power untouched.
      bulb.color.setHex(0xf16d12).convertSRGBToLinear().lerp(new T.Color(0xfff6ae),Math.pow(v.light,5));
     };
     cable([[x,.24,-2.54],[x,.21,-.5]],red,line);
    }else{
     sw=toggle(x,-1.55,combo?'dryer':'branch'+n,true);
     updateLoad=appliance(combo?2:n,x,.08);
     cable([[x,.24,-2.54],[x,.36,-2.07]],red,line,!combo);
     cable([[x,.36,-1.03],[x,.43,.06]],black,line,!combo);
    }
    cable([[x,.35,.1],[x,.18,1.12],[x+.9,.14,1.62],[x+.9,.16,2.1],[x,.24,2.54]],blue,line,!combo);
    const value=label(board,x,.035,1.8,1.65,.55,'');
    updates.push(v=>{
     if(sw)sw(v.enabled[n]);
     updateLoad(lamp?v:line(v)>0);
     value(combo?(lamp?'125 Ω':'12.0 Ω'):line(v).toFixed(line(v)>0&&line(v)<10?1:0)+' A');
    });
   });
  }
  if(kind==='power')heater();
  else if(kind==='series')series();
  else if(kind==='parallel')parallel();
  else home(kind);
  const count=paths.reduce((n,p)=>n+p.count,0);
  const dots=new T.InstancedMesh(new T.SphereGeometry(.103,9,7),new T.MeshBasicMaterial({color:0xffdf58}),count);
  dots.frustumCulled=false;scene.add(dots);
  const matrix=new T.Matrix4(),position=point(0,0,0);
  // Yellow markers show conventional current, slowed down. Household AC
  // oscillates. The numerical readings, not bead speed, give exact amperes.
  function animate(time){
   let i=0;
   for(const path of paths){
    if(!path.amps)continue;
    const offset=path.ac? .3*Math.sin(time*2.2):time*(.52+.45*Math.log1p(path.amps));
    for(let j=0;j<path.count;j++){
     const u=path.ac?(j+.5+offset)/path.count:(j/path.count+offset/path.length)%1;
     path.path.getPointAt(u,position);
     dots.setMatrixAt(i++,matrix.makeTranslation(position.x,position.y+.092,position.z));
    }
   }
   dots.count=i;dots.instanceMatrix.needsUpdate=true;
  }
  renderer.shadowMap.enabled=!simple;
  if(!simple&&window.Look3D){
   Look3D.dress(T,scene,renderer,{half:8,size:1024,smooth:false,grain:false,envLevel:.36},dark);
   Look3D.follow(scene,[0,0,0],10);
  }
  model={targets,materials,animate,move(now){let busy=false;for(const f of motions)if(f(now))busy=true;return busy},update(v){
   updates.forEach(f=>f(v));
   paths.forEach(p=>p.amps=p.current(v));
   this.moving=paths.some(p=>p.amps>0);
   renderer.shadowMap.needsUpdate=true;
  }};
 }
 function stop(){cancelAnimationFrame(frame);frame=0;last=0}
 function refresh(){
  dirty=true;
  if(frame||!holder||diagram||failed||document.hidden||!visible)return;
  frame=requestAnimationFrame(paint);
 }
 function paint(now){
  frame=0;
  if(!holder||diagram||failed||!visible||document.hidden)return;
  if(!dirty&&last&&now-last<(simple?48:31)){frame=requestAnimationFrame(paint);return}
  const w=holder.clientWidth,h=holder.clientHeight;
  if(w<2||h<2)return;
  if(w!==width||h!==height||dirty){
   const ratio=simple?1:Math.min(2,devicePixelRatio||1);
   if(w!==width||h!==height||ratio!==renderer.getPixelRatio()){
    width=w;height=h;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
   }
   pitch=T.MathUtils.clamp(pitch,.28,1.54);zoom=T.MathUtils.clamp(zoom,.68,2.6);
   const x=focus?({power:2,series:2,parallel:1.6,domestic:state.domestic.index===2?2:-1.9})[tab]:0;
   const z=focus&&tab==='domestic'&&state.domestic.index!==2?-1.93:0;
   const center=point(x,.51,z);
   const extentX=Math.abs(Math.cos(yaw))*6.65+Math.abs(Math.sin(yaw))*3.52;
   const extentY=(Math.abs(Math.sin(yaw))*6.65+Math.abs(Math.cos(yaw))*3.52)*Math.sin(pitch)+1.04*Math.cos(pitch);
   const fit=Math.max(extentY,extentX*h/w)/zoom;
   camera.top=fit;camera.bottom=-fit;camera.left=-fit*w/h;camera.right=-camera.left;
   camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(22).add(center);
   camera.lookAt(center);camera.updateProjectionMatrix();dirty=false;
  }
  if(last&&!paused&&!reduced.matches)elapsed+=Math.min(100,now-last)/1000;
  const moving=model.move(now);
  model.animate(elapsed);renderer.render(scene,camera);last=now;
  if(!paused&&!reduced.matches&&(moving||model.moving))frame=requestAnimationFrame(paint);
  else last=0;
 }
 function detach(){
  stop();holder=null;drag=null;
  if(canvas)canvas.remove();
 }
 function sync(v){
  if(!holder||diagram||failed)return;
  const s=state[tab],kind=tab==='domestic'?['fuse','breaker','lamp'][s.index]:tab;
  const next=[kind,simple,isDark()].join('/');
  if(key!==next){
   if(key.split('/')[0]!==kind)overview();
   build(kind);key=next;
  }
  model.update(v);dirty=true;refresh();
 }
 function mount(){
  detach();
  if(tab==='chal')return;
  const area=host(),svg=area.querySelector('.apparatus');
  if(failed||!init())return;
  controls=document.createElement('div');controls.className='bench-tools';
  const tip=document.createElement('p');tip.className='note bench-hint';
  const switches=tab==='parallel'||tab==='domestic';
  tip.textContent=(switches?tr('Drag to rotate. Tap a switch.','اسحب للتدوير واضغط على مفتاح لتغيير حالته.'):tr('Drag to rotate.','اسحب لتدوير النموذج.'))+' '+
   (tab==='domestic'&&state.domestic.index!==2?
    tr('The dots move back and forth to show alternating current in slow motion.','تتحرك النقاط ذهابًا وإيابًا لتمثيل التيار المتردد بالحركة البطيئة.'):
    tr('The dots show conventional current in slow motion.','تُبيّن النقاط اتجاه التيار الاصطلاحي بالحركة البطيئة.'));
  area.querySelector('.controls').append(tip);
  holder=document.createElement('div');holder.className='bench3d';
  svg.before(holder);holder.append(canvas);
  area.querySelector('.transport').prepend(controls);
  const desc=tr('Drag to rotate. Arrow keys rotate, + and − zoom, Home resets.','اسحب للتدوير. استخدم الأسهم للتدوير و⁦+⁩ و⁦−⁩ للتقريب والإبعاد و⁦Home⁩ للعودة.');
  canvas.setAttribute('aria-label',names[tab][lang]+' · '+desc);
  canvas.title=desc;
  const mode=(id,title)=>'<button class="btn" type="button" data-bench="'+id+'">'+title+'</button>';
  controls.innerHTML=mode('view','2D')+mode('reset',tr('Overview','نظرة عامة'))+
   mode('close',tr('Close-up','تقريب'))+mode('lite',tr('Low graphics','رسوم خفيفة'));
  controls.onclick=e=>{
   const id=e.target.dataset.bench;if(!id)return;
   if(id==='view')diagram=!diagram;
   if(id==='reset')overview();
   if(id==='close'){
    overview();focus=true;pitch=.84;yaw=.14;
    zoom=tab==='domestic'&&state.domestic.index!==2?2.18:1.4;
   }
   if(id==='lite')simple=!simple;
   display();update();
  };
  function display(){
   tip.hidden=diagram;holder.hidden=diagram;svg.style.display=diagram?'':'none';
   for(const b of controls.children)b.hidden=diagram&&b.dataset.bench!=='view';
   controls.firstChild.textContent=diagram?'3D':'2D';
   controls.lastChild.setAttribute('aria-pressed',String(simple));
   controls.lastChild.title=tr('Simplified graphics','رسومات مخففة للأجهزة البطيئة');
   if(diagram)stop();
  }
  window.LabFullscreen?.(area,holder);
  display();
 }
 return {mount,detach,sync,refresh,overview};
})();

function drawPower(s){
 const i=s.v/s.r,p=s.v*i,j=p*s.time,kwh=j/3600000;
 const power=v=>v>=1000?sig(v/1000)+' kW':sig(v)+' W';
 const energy=j>=1e6?sig(j/1e6)+' MJ':j>=1000?sig(j/1000)+' kJ':sig(j)+' J';
 const heat=Math.min(1,Math.sqrt(p/2000));
 const coil=Array.from({length:4},(_,n)=>`<path d="M234 ${116+n*36}h196" stroke-linecap="round"/>`).join('');
 const heater=`
  <defs>
   <radialGradient id="heat"><stop stop-color="var(--c-ochre)"/><stop offset="1" stop-color="var(--c-terra)" stop-opacity="0"/></radialGradient>
  </defs>
  ${wire('M74 129V44H526V120H466',i)}
  ${wire('M466 222H526V298H74V215',i)}
  ${supply(s.v.toFixed(1)+' V')}
  <rect x="184" y="70" width="282" height="201" rx="23" fill="var(--sunk)" stroke="var(--border-strong)" stroke-width="3"/>
  <rect x="202" y="86" width="246" height="166" rx="14" fill="var(--ink)"/>
  <rect x="202" y="86" width="246" height="166" rx="14" fill="url(#heat)" opacity="${heat}"/>
  <g stroke="var(--muted)" stroke-width="13">${coil}</g>
  <g stroke="var(--c-terra)" opacity="${heat}" stroke-width="12">${coil}</g>
  <g stroke="var(--c-ochre)" opacity="${heat*heat}" stroke-width="6">${coil}</g>
  <path d="M219 270v10h24v-10M407 270v10h24v-10" fill="var(--muted)"/>
  ${label(304,26,amps(i)+' →','reading')}
  ${label(313,330,s.r.toFixed(1)+' Ω','reading')}`;
 const duration=s.time===1800?'30.0 min':sig(s.time)+' s';
 const book=s.r===10&&s.v===120&&[10,1800].includes(s.time);
 circuitBench.sync({i,heat,voltage:s.v,source:s.v.toFixed(1)+' V',resistance:s.r.toFixed(1)+' Ω'});
 result(heater,
  badge(tr('Power','القدرة'),power(p))+badge(tr('Current','التيار'),amps(i))+badge(tr('Energy','الطاقة'),energy),
  math('P = I ΔV = I²R = ΔV² / R')+`<div>${math(`${power(i*s.v)} = ${power(i*i*s.r)} = ${power(s.v*s.v/s.r)}`)}</div>`,
  math(`E = P × t = ${power(p)} × ${duration} ≈ ${energy}`)+
  (book?`<div>${tr('Checked by calculation.','تم التحقق بالحساب.')}</div>`:''),
  reading(tr('Energy meter','عدّاد الطاقة'),sig(kwh)+' kWh')+
  reading(tr('Example cost','التكلفة الافتراضية'),sig(kwh*s.price)+' '+tr('units','وحدة نقدية')));
}
function drawSeries(s){
 const r=s.r1+s.r2,i=s.v/r,d1=i*s.r1,d2=i*s.r2;
 const source=(s.index===1?s.v.toFixed(1):s.v)+' V';
 const output=s.index===1&&s.v===9&&s.r1===390&&s.r2===470?d2.toFixed(1)+' V':volts(d2);
 const circuit=wire('M74 129V34H326V65',i)+wire('M326 135V211',i)+wire('M326 281V311H74V215',i)+
  supply(source)+
  `<g transform="translate(326 100) rotate(90) scale(.68 1)">${resistor(0,0)}</g>
   <g transform="translate(326 246) rotate(90) scale(.68 1)">${resistor(0,0,'var(--c-violet)')}</g>`+
  label(191,73,amps(i)+' →','reading')+
  label(214,120,`R₁ ${s.r1} Ω`)+label(214,240,`R₂ ${s.r2} Ω`)+
  label(419,108,volts(d1),'reading')+label(419,254,output,'reading')+
  (s.tap?`${wire('M326 173H528 M326 311H528')}${joint(326,173)}${joint(326,311)}
   <path class="measure-line" d="M528 186V298"/>
   ${label(553,189,'+')}${label(553,304,'−')}${label(433,161,tr('Output','الخرج'))}`:'');
 circuitBench.sync({i,voltage:s.v,source,tap:s.tap,r1:s.r1+' Ω',r2:s.r2+' Ω',drop:volts(d1),output});
 result(circuit,badge(tr('Current','التيار'),amps(i))+badge('ΔV₁',volts(d1))+badge(s.tap?tr('Output','الخرج'):'ΔV₂',output),
  math(`${volts(d1)} + ${output} ≈ ${source}`)+`<div>${math(`+${source} − ΔV₁ − ΔV₂ = 0 V`)}</div>`,
  s.tap?math('ΔV₂ = ΔV × R₂ / (R₁ + R₂)'):tr('The same current flows through both resistors.','يمرّ التيار نفسه في المقاومتين.'),
  reading(tr('Total resistance','المقاومة الكلية'),`${s.r1} Ω + ${s.r2} Ω = ${r} Ω`)+
  reading(tr('Loop sum','مجموع فروق الجهد'), '0 V'));
}
function contact(x,y,closed){
 return `<path d="M${x} ${y}l42 ${closed?0:-26}" class="wire"/>${joint(x,y)}${joint(x+42,y)}`;
}
function drawParallel(s){
 const resistances=[60,30,20];
 const conductance=resistances.reduce((sum,r,i)=>sum+(s.enabled[i]?1/r:0),0);
 const currents=resistances.map((r,i)=>s.enabled[i]?s.v/r:0);
 const total=s.v*conductance;
 let board=supply(s.v.toFixed(1)+' V')+wire('M74 129V24H178',total)+wire('M535 314H74V215',total);
 resistances.forEach((r,n)=>{
  const y=65+109*n,i=currents[n],on=s.enabled[n];
  const incoming=currents.slice(n).reduce((a,b)=>a+b,0);
  board+=wire(`M178 ${n?y-109:24}V${y}`,incoming)+wire(`M535 ${y}V${n===2?314:y+109}`,currents.slice(0,n+1).reduce((a,b)=>a+b,0))+
   joint(178,y)+joint(535,y)+wire(`M178 ${y}H207 M249 ${y}H288 M402 ${y}H535`,i)+
   contact(207,y,on)+resistor(345,y,on?'var(--c-teal)':'var(--muted)')+
   label(345,y-27,r+'.0 Ω')+label(465,y-17,amps(i),'reading');
 });
 circuitBench.sync({i:total,voltage:s.v,source:s.v.toFixed(1)+' V',enabled:s.enabled,currents,resistances});
 result(board,badge(tr('Total current','التيار الكلي'),amps(total))+
  badge(tr('Resistance','المقاومة المكافئة'),conductance?sig(1/conductance)+' Ω':'∞ Ω'),
  math('I = I₁ + I₂ + I₃')+`<div>${math(currents.map(i=>amps(i)).join(' + ')+' ≈ '+amps(total))}</div>`,
  conductance?tr('Each connected branch has the supply voltage.','فرق الجهد بين طرفي كل فرع موصول يساوي جهد المصدر.'):tr('All three branches are open.','الفروع الثلاثة مفتوحة.'),
  reading(tr('Parallel resistance','المقاومة على التوازي'),conductance?'1/R = '+resistances.filter((_,i)=>s.enabled[i]).map(r=>`1/(${r}.0 Ω)`).join(' + '):'1/R = 0 Ω⁻¹'));
}


function device(i,x,y,on){
 const fill=on?'var(--accent-soft)':'var(--sunk)';
 const art=[
  `<rect x="-39" y="-26" width="78" height="48" rx="6" fill="${fill}"/>
   <path d="M0 22v8m-19 0h38 M-24 -3l14 -11m-7 19L6 -13"/>`,
  `<g transform="rotate(-15)"><path d="M-45 -23L34 3q16 7 0 17h-79v-12h70l-74 -19z" fill="${fill}"/><circle cx="31" cy="11" r="3"/></g>`,
  `<path d="M-39 -17L7 -28a24 24 0 1 1 1 46L-7 16l8 25h-14l-10 -28 -16 -3z" fill="${fill}"/>
   <circle cx="13" cy="-5" r="13"/><path d="M7 -10l12 10M7 0l12 -10"/>`
 ];
 return `<g transform="translate(${x} ${y})" fill="none" stroke="${on?'var(--accent)':'var(--muted)'}" stroke-width="4" stroke-linejoin="round">${art[i]}</g>`;
}
function drawCombination(s){
 const pair=1/(1/125+(s.dryer?1/12:0));
 const i=125/(1.5+pair),drop=i*1.5,v=125-drop,lamp=v/125;
 const board=supply('125 V')+
  wire('M74 129V47H195 M309 47H425V108',i)+resistor(252,47)+label(252,22,'1.50 Ω')+
  label(252,99,volts(drop),'reading')+wire('M425 108H345V174 M345 244V296H425',lamp)+
  wire('M425 108H518V139 M518 181V185 M518 246V296H425',s.dryer?v/12:0)+
  `<g transform="translate(518 139) rotate(90)">${contact(0,0,s.dryer)}</g>`+
  wire('M425 296V310H74V215',i)+joint(425,108)+joint(425,296)+
  `<circle cx="345" cy="209" r="65" fill="var(--c-ochre)" opacity="${s.dryer ? .09 : .33}"/>
   <circle cx="345" cy="209" r="36" stroke="var(--ink)" stroke-width="4" fill="var(--c-ochre)" fill-opacity="${lamp*lamp}"/>
   <path d="M320 184l50 50m0 -50l-50 50" class="wire"/>`+
  device(2,518,209,s.dryer)+label(264,273,'125 Ω')+label(453,273,'12.0 Ω')+
  label(205,171,tr('Lamp','المصباح'))+label(205,207,amps(lamp),'reading');
 circuitBench.sync({i,voltage:125,source:'125 V',enabled:[true,s.dryer],currents:[lamp,s.dryer?v/12:0],light:lamp*lamp});
 result(board,badge(tr('Lamp current','تيار المصباح'),amps(lamp))+badge(tr('Lamp voltage','جهد المصباح'),volts(v))+
  badge(tr('Wire drop','هبوط جهد السلك'),volts(drop)),
  math(`ΔV = ${volts(drop)} + ${volts(v)} ≈ 125 V`),
  s.dryer?tr('More current increases the wire drop. The lamp gets less voltage.','يزداد هبوط الجهد في السلك بزيادة التيار، فينخفض جهد المصباح.'):
   tr('Switch on the dryer. Watch the lamp.','شغّل المجفف وراقب إضاءة المصباح.'),
  reading(tr('Wire current','تيار السلك'),amps(i))+reading(tr('Lamp power','قدرة المصباح'),sig(lamp*v)+' W'));
}
function demand(s){
 return appliances.reduce((sum,a,i)=>sum+(s.enabled[i]?a.watts/120:0),0);
}
function drawHome(s){
 if(s.index===2)return drawCombination(s);
 const requested=demand(s),total=s.tripped?0:requested,fuse=s.index===0;
 const open=s.tripped;
 const stateText=open?(fuse?tr('Fuse blown','انصهر سلك المصهر'):tr('Breaker tripped','فصل القاطع')):tr('Connected','متصل');
 const link=fuse?`<rect x="146" y="44" width="98" height="32" rx="10" class="housing"/>
  <path class="link ${open?'blown':''}" d="${open?'M146 60h29l9 -8M244 60h-29l-9 8':'M146 60h98'}"/>`:
  `<path class="strip ${open?'bent':''}" d="${open?'M146 60Q190 65 228 24':'M146 60H244'}"/>
   ${joint(146,60)}${joint(244,60)}`;
 let board=wire('M62 147V60H146 M244 60H300',total)+wire('M300 304H62V219',total)+
  `<circle cx="62" cy="183" r="36" class="housing"/><path class="wire" d="M41 183q10 -28 21 0t21 0"/>`+
  label(146,193,'120 V','reading')+link+label(192,110,'15 A')+
  (s.flash?`<g class="spark"><path d="M195 37V16M168 37l-15 -17M218 38l16 -15M177 79l-11 11M215 79l10 11"/></g>`:'');
 const currents=appliances.map((a,i)=>!open&&s.enabled[i]?a.watts/120:0);
 appliances.forEach((a,i)=>{
  const x=300+115*i,flow=currents[i];
  if(i>0){
   const rest=currents.slice(i).reduce((a,b)=>a+b,0);
   board+=wire(`M${x-115} 60h115 M${x} 304h-115`,rest);
  }
  board+=joint(x,60)+joint(x,304)+wire(`M${x} 60V94 M${x} 136V${[162,179,161][i]} M${x} ${[218,209,205][i]}V304`,flow)+
   `<g transform="translate(${x} 94) rotate(90)">${contact(0,0,s.enabled[i])}</g>`+
   device(i,x,188,flow>0)+label(x,340,flow?flow.toFixed(flow<10?1:0)+' A':'0 A','reading');
 });
 if(s.fault)board+=`<path class="wire bypass" d="M300 60H246V304H300"/>${joint(246,60)}${joint(246,304)}`;
 const message=s.fault?tr('A short bypasses the loads. Current surges.','يتجاوز التيار الأحمال عند القصر فيزداد بشدة.'):
  open?(fuse?tr('The fuse melted. Current stopped.','انصهر سلك المصهر فتوقف التيار.'):tr('The bimetallic strip bent. Current stopped.','انحنى الشريط ثنائي الفلز فتوقف التيار.')):
  fuse?tr('The fuse melts above 15 A.',`ينصهر سلك المصهر إذا تجاوز التيار ${isolate('15 A')}.`):
  tr('A heated bimetallic strip bends. The breaker opens.','ينحني الشريط ثنائي الفلز عند تسخينه فيفصل القاطع.');
 const restore=host().querySelector('[data-action="restore"]');
 restore.disabled=!open||requested>15;
 host().querySelector('[data-action="fault"]').disabled=!!open;
 circuitBench.sync({i:total,voltage:120,source:'120 V',enabled:s.enabled,currents,open,fault:!!s.fault});
 const currentText=open&&!s.fault?`${s.atTrip} A → 0 A`:total+' A';
 result(board,badge(tr('Total current','التيار الكلي'),currentText)+badge(tr('Protection','الحماية'),stateText),
  s.fault?tr('Short circuit','دائرة قصر'):math((open?s.atTrip:requested)+' A '+(open?'>':'≤')+' 15 A'),
  message+(open?' '+(requested>15?tr('Switch off an appliance first.','أطفئ أحد الأجهزة أولًا.'):tr('Restore power when ready.','أعِد توصيل التيار عندما تكون مستعدًا.')):''),
  reading(tr('Selected load','الحمل المختار'),requested+' A'));
 s.flash=false;
}
const views={power:drawPower,series:drawSeries,parallel:drawParallel,domestic:drawHome};
function update(){
 const area=host(),s=state[tab];
 area.querySelectorAll('input').forEach(input=>{
  const key=input.dataset.key;
  let value=s[key].toFixed(key==='price'?2:1);
  if(key==='time')value=sig(s.time);
  if(tab==='series'&&!(key==='v'&&s.index===1))value=String(s[key]);
  const unit=input.dataset.unit||tr('units','وحدة نقدية');
  const display=key==='time'&&s.time===1800?'30.0 min':`${value} ${unit}`;
  area.querySelector(`output[for="${input.id}"]`).textContent=display;
  input.setAttribute('aria-valuetext',display);
 });
 area.querySelectorAll('.controls [aria-pressed]').forEach(b=>{
  const key=b.dataset.action;
  const on=key.startsWith('branch')?s.enabled[Number(key.at(-1))]:s[key];
  b.setAttribute('aria-pressed',String(on));
  b.querySelector('.toggle-state').textContent=on?tr('On','تشغيل'):tr('Off','إيقاف');
 });
 views[tab](s);
}
// Keep keyboard focus between the sticky circuit and the bottom navigation.
$('.screens').addEventListener('focusin',e=>{
 const el=e.target;
 if(innerWidth>860||!el.matches(':focus-visible'))return;
 requestAnimationFrame(()=>{
  if(document.activeElement!==el)return;
  const scene=host().querySelector('.scene');
  const top=scene&&getComputedStyle(scene).position==='sticky'?
   scene.getBoundingClientRect().bottom:$('.topbar').getBoundingClientRect().bottom;
  const bottom=$('.lg-nav').getBoundingClientRect().top;
  const rect=el.getBoundingClientRect();
  if(rect.top<top+8)window.scrollBy(0,rect.top-top-8);
  else if(rect.bottom>bottom-8)window.scrollBy(0,rect.bottom-bottom+8);
 });
});
function drawAll(){
 circuitBench.detach();
 if(tab==='chal'){renderQuiz();return}
 const s=state[tab],area=host();
 area.dir=lang==='ar'?'rtl':'ltr';
 area.lang=lang;
 const titles=story(),help=area.querySelector('.panel > .lg-help');
 area.innerHTML=`<div class="play">
  <div class="scene">
   <h2>${titles[s.index][lang]}</h2>
   <svg class="apparatus" viewBox="0 0 600 350" role="img" aria-label="${names[tab][lang]}" dir="ltr"></svg>
   <dl class="meters"></dl>
  </div>
  <div class="summary group"><div class="equation"></div><div class="reason" role="status"></div></div>
  <div class="transport">
   ${reduced.matches?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}
   <a href="hands-on-circuits.html">${tr('See also: Circuit Builder','انظر أيضًا: بناء الدوائر الكهربائية')}</a>
   ${button('language',tr('العربية','English'))}
  </div>
 </div>
 <aside class="panel">
  <section class="group">
   <h2>${tr('Guided scenes','مشاهد موجّهة')}</h2>
   <div class="presets">${examples[tab].map((e,i)=>button('preset'+i,tab==='power'&&i===1?math(e.title[lang]):e.title[lang],s.index===i)).join('')}</div>
  </section>
  <section class="group controls"><h2>${tr('Controls','أدوات التحكّم')}</h2>${controls(s)}</section>
  <dl class="group values"></dl>
 </aside>`;
 circuitBench.mount();
 if(help)area.querySelector('.panel').prepend(help);
 area.querySelectorAll('.controls [aria-pressed]').forEach(b=>b.insertAdjacentHTML('beforeend','<span class="toggle-state"></span>'));
 update();
}
$('.screens').addEventListener('input',e=>{
 const key=e.target.dataset.key;
 if(!key)return;
 state[tab][key]=Number(e.target.value);
 if(key==='price')state.price=state.power.price;
 update();
});
$('.screens').addEventListener('click',e=>{
 const action=e.target.closest('button')?.dataset.action;
 if(!action)return;
 const s=state[tab];
 if(action.startsWith('preset')){
  preset(tab,Number(action.at(-1)));
  drawAll();
  host().querySelector(`[data-action="${action}"]`).focus({preventScroll:true});
  return;
 }
 if(action==='language'){language(tr('ar','en'));host().querySelector('[data-action="language"]').focus({preventScroll:true});return}
 if(action==='pause'){
  paused=!paused;root.classList.toggle('paused',paused);circuitBench.refresh();
  e.target.textContent=paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت');
  return;
 }
 if(action.startsWith('branch')){
  const i=Number(action.at(-1));
  s.enabled[i]=!s.enabled[i];
 }else if(action==='tap'||action==='dryer')s[action]=!s[action];
 if(tab==='domestic'&&s.index!==2){
  if(action==='restore'&&demand(s)<=15){s.tripped=false;s.fault=false}
  if(!s.tripped&&(demand(s)>15||action==='fault')){
   s.atTrip=demand(s);s.tripped=true;s.flash=true;s.fault=action==='fault';
  }
 }
 update();
});


// Correct answers come first. The displayed order is shuffled once per question.
const GEN=[
 [bi('Which expressions all give power?','أي مجموعة تعبّر كلّها عن القدرة؟'),
  ['I ΔV, I²R, ΔV²/R','I ΔV, IR, ΔV/R','I/ΔV, I²R, ΔV²R','I ΔV, I²/R, ΔV²R'],
  bi('Use Ohm’s law in the power equation.','عوّض بقانون أوم في معادلة القدرة.')],
 [bi('10.0 Ω heater, 120.0 V. Find power.','سخّان مقاومته 10.0 Ω وجهده 120.0 V. ما قدرته؟'),
  ['1.44 kW','12.0 W','144 kW','0.120 kW'],
  bi('Divide voltage squared by resistance.','اقسم مربّع فرق الجهد على المقاومة.')],
 [bi('1440 W for 30.0 min. Find energy.','ما الطاقة المستهلكة بقدرة 1440 W خلال 30.0 min؟'),
  ['0.720 kWh','720 kWh','43.2 kWh','1.44 kWh'],
  bi('Multiply 1.44 kW by 0.500 h.','اضرب 1.44 kW في 0.500 h.')],
 [bi('How does current behave?','كيف يتوزّع التيار؟'),
  [bi('Same in series. Branch currents add in parallel.','يتساوى في التوالي، وتُجمع تيارات الفروع في التوازي.'),
   bi('Add in series. Equal in parallel.','يُجمع في التوالي ويتساوى في التوازي.'),
   bi('Always equal in both.','يتساوى دائمًا في الحالتين.'),
   bi('Always split equally.','ينقسم دائمًا بالتساوي.')],
  bi('Current entering a junction equals current leaving.','مجموع التيارات الداخلة يساوي مجموع التيارات الخارجة.')],
 [bi('60.0 Ω, 30.0 Ω, 20.0 Ω in parallel. Find resistance.','مقاومات 60.0 Ω و30.0 Ω و20.0 Ω على التوازي. ما المقاومة المكافئة؟'),
  ['10.0 Ω','110 Ω','0.100 Ω','20.0 Ω'],
  bi('Add reciprocals, then invert the sum.','اجمع المقلوبات ثم خذ مقلوب المجموع.')],
 [bi('390 Ω and 470 Ω share 9.0 V in series. Find the 470 Ω drop.','وُصلت مقاومتان 390 Ω و470 Ω على التوالي بمصدر 9.0 V. ما الجهد على المقاومة 470 Ω؟'),
  ['4.9 V','9.0 V','4.1 V','4.5 V'],
  bi('Multiply 9.0 V by 470/860.','اضرب 9.0 V في النسبة 470/860.')],
 [bi('20 A through a 15 A fuse. What happens?','ماذا يحدث عند مرور 20 A في مصهر مقنّن عند 15 A؟'),
  [bi('The fuse melts. Current stops.','ينصهر سلك المصهر وينقطع التيار.'),bi('Current stays at 15 A.','يبقى التيار عند 15 A.'),bi('The fuse resets itself.','يعود المصهر للعمل تلقائيًا.'),bi('Current stays at 20 A.','يبقى التيار عند 20 A.')],
  bi('The current exceeds the fuse rating.','تجاوز التيار القيمة المقنّنة للمصهر.')],
 [bi('What happens during a short circuit?','ماذا يحدث عند قصر الدائرة؟'),
  [bi('A low-resistance path draws excessive current.','يسري تيار كبير في مسار منخفض المقاومة.'),bi('Resistance immediately increases.','تزداد مقاومة الدائرة فورًا.'),bi('The supply voltage doubles.','يتضاعف جهد المصدر.'),bi('All loads share current equally.','تتقاسم الأحمال التيار بالتساوي.')],
  bi('Lower resistance increases current at fixed voltage.','عند ثبات الجهد، يزداد التيار بانخفاض المقاومة.')],
 [bi('Why does starting the dryer dim lights?','لماذا تخفت الإضاءة عند تشغيل المجفف؟'),
  [bi('The wire drops more voltage.','يزداد هبوط الجهد في السلك.'),bi('The wire loses all resistance.','تنعدم مقاومة السلك.'),bi('The lamp receives more voltage.','يزداد جهد المصباح.'),bi('The fuse melts.','ينصهر سلك المصهر.')],
  bi('Less voltage reaches the lamp.','ينخفض فرق الجهد بين طرفي المصباح.')],
 [bi('Where do the meters go?','كيف نصل جهازي القياس؟'),
  [bi('Ammeter in series. Voltmeter in parallel.','الأميتر على التوالي والفولتميتر على التوازي.'),bi('Ammeter in parallel. Voltmeter in series.','الأميتر على التوازي والفولتميتر على التوالي.'),bi('Both in series.','كلاهما على التوالي.'),bi('Both in parallel.','كلاهما على التوازي.')],
  bi('Ammeter resistance is very low. Voltmeter resistance is very high.','مقاومة الأميتر صغيرة جدًا ومقاومة الفولتميتر كبيرة جدًا.')]
];
function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/\d+\/\d+|\d+(?:\.\d+)? (?:kWh|kW|W|V|A|Ω|min|h|s)/gu,isolate);
}

function shuffle(){
 const list=[0,1,2,3];
 for(let n=list.length-1;n>0;n--){
  const j=Math.floor(Math.random()*(n+1));
  [list[n],list[j]]=[list[j],list[n]];
 }
 return list;
}
let question=0,points=0,choice=null,order=shuffle();
function renderQuiz(){
 const box=$('#chalBox'),done=question===GEN.length,answered=choice!==null,next=$('#qNext');
 box.dir=lang==='ar'?'rtl':'ltr';box.lang=lang;
 $('#chalH2').textContent=names.chal[lang]+(done?'':' · '+isolate((question+1)+' / 10'));
 $('#score').textContent=tr('Score ','النتيجة ')+isolate(points+' / 10');
 $('#progress').value=question+Number(answered);
 $('#qLang').textContent=tr('العربية','English');
 next.disabled=!done&&!answered;
 next.textContent=done?tr('Try again','أعد المحاولة'):question===9?tr('See score','اعرض النتيجة'):tr('Next question','السؤال التالي');
 const opts=$('#qOpts');opts.replaceChildren();
 $('#qStatus').textContent='';
 if(done){$('#qText').textContent=tr('You finished all ten questions.','أكملت الأسئلة العشرة.');return;}
 const [prompt,answers,why]=GEN[question];
 $('#qText').textContent=bilingual(prompt);
 for(const n of order){
  const b=document.createElement('button');
  b.type='button';b.disabled=answered;b.className='btn';
  b.textContent=bilingual(answers[n]);
  if(typeof answers[n]==='string')b.dir='ltr';
  if(answered&&(n===0||n===choice)){
   b.classList.add(n===0?'right':'wrong');b.textContent=(n===0?'✓ ':'✕ ')+b.textContent;
  }
  b.onclick=()=>{
   if(choice!==null)return;
   choice=n;if(n===0)points++;
   renderQuiz();next.focus();
  };
  opts.appendChild(b);
 }
 if(answered)$('#qStatus').textContent=(choice===0?tr('Correct. ','إجابة صحيحة. '):tr('Check this. ','راجع إجابتك. '))+bilingual(why);
}
function restartQuiz(){question=points=0;choice=null;order=shuffle();renderQuiz();}
$('#qNext').onclick=()=>{
 if(question===GEN.length)restartQuiz();
 else if(choice!==null){question++;order=shuffle();choice=null;renderQuiz();}
 $('#qText').focus();
};
$('#qLang').onclick=()=>language(tr('ar','en'));


function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function language(value){
 requestAnimationFrame(revealCurrentTab);
 lang=value;
 const direction=lang==='ar'?'rtl':'ltr';
 try{localStorage.setItem('site-lang',lang)}catch{}
 for(const item of LAB.screens){
  item.name=names[item.id][lang];
  $('#p-'+item.id).setAttribute('aria-label',item.name);
  const nav=$(`.lg-nav [data-ph="${item.id}"]`);
  if(nav){nav.lastChild.textContent=item.name;nav.lang=lang}
 }
 const home=$('.lg-nav .home'),picker=$('.lg-home');
 if(home){
  home.lastChild.textContent=tr('Menu','القائمة');
  home.parentElement.dir=direction;
 }
 const title=tr('Electric Power and Household Circuits','القدرة الكهربائية والدوائر المنزلية');
 $('.topbar h1').textContent=title;
 if(picker){
  picker.dir=direction;picker.lang=lang;
  picker.querySelector('h1').textContent=title;
  picker.querySelector('.back').textContent=tr('← All simulations','جميع المختبرات →');
  picker.querySelectorAll('[data-ph]').forEach(b=>b.querySelector('b').textContent=names[b.dataset.ph][lang]);
  let toggle=picker.querySelector('.lang-btn');
  if(!toggle){
   toggle=document.createElement('button');toggle.className='btn lang-btn';
   toggle.onclick=()=>language(tr('ar','en'));
   picker.querySelector('h1').after(toggle);
  }
  toggle.textContent=tr('العربية','English');
 }
 drawAll();
}
LAB.reset=()=>{
 circuitBench.overview();
 if(tab==='chal')restartQuiz();
 else{
  if(tab==='power')delete state.price;
  preset(tab,0);drawAll();
 }
};
LAB.onScreen=()=>{
 requestAnimationFrame(revealCurrentTab);
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=host().querySelector('.panel');
 if(panel)panel.scrollTop=0;
};
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .scr').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});
reduced.addEventListener('change',()=>{
 paused=reduced.matches;root.classList.toggle('paused',paused);drawAll();
});
root.classList.toggle('paused',paused);
themeLabel();
