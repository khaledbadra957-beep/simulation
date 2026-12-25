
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
 domestic:bi('Home','المنزل'), ex:bi('Your exercise','تمرينك'), chal:bi('Challenge','تحدٍّ')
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
const EXL=(()=>{
/* ======================= YOUR EXERCISE =======================
   Eleven kinds of circuit exercise. solve-kit.js finds the way through these equations. SI units inside.
   A circuit is a tree: ['s', 1, ['p', 2, 3]] is resistor 1 in series with (2 parallel to 3). gen() writes the equations of any tree. */
const {lin,sum,prod,rules,V_}=SolvePhys,xN=v=>SolveKit.fmt(v,3);
const P0={min0:true},MORE={group:'more'},neg=v=>v!==undefined&&v<-1e-12,EPS=1e-12,QE=1.602176634e-19,K0=8.8541878e-12;
const AU={volt:['kV','V','mV'],cur:['A','mA','μA'],res:['MΩ','kΩ','Ω'],pow:['MW','kW','W','mW','μW'],en:['MJ','kJ','J','mJ','μJ','nJ'],chg:['C','mC','μC','nC','pC'],cap:['F','mF','μF','nF','pF'],ind:['H','mH','μH'],etime:['s','ms','μs'],area:['m²','mm²'],field:['V/m']};
const q_=(id,s,en,ar,q,x)=>V_(id,s,en,ar,q,{...(AU[q]?{auto:AU[q]}:{}),...x});
const vV=(id,s,en,ar,x)=>q_(id,s,en||'Voltage (potential difference)',ar||'فرق الجهد','volt',{...P0,...x}),vI=(id,s,en,ar,x)=>q_(id,s,en||'Current',ar||'التيار','cur',{...P0,...x}),vR=(id,s,en,ar,x)=>q_(id,s,en||'Resistance',ar||'المقاومة','res',{...P0,...x}),vP=(id,s,en,ar,x)=>q_(id,s,en||'Power',ar||'القدرة','pow',{...P0,...x}),
 vC=(id,s,en,ar,x)=>q_(id,s,en||'Capacitance',ar||'السعة الكهربائية','cap',{...P0,u:'μF',...x}),vQ=(id,s,en,ar,x)=>q_(id,s,en||'Charge',ar||'الشحنة','chg',{...P0,...x}),vU=(id,s,en,ar,x)=>q_(id,s,en||'Stored energy',ar||'الطاقة المخزنة','en',{...P0,...x}),vt_=(id,s,en,ar,x)=>q_(id,s,en,ar,'etime',{...P0,...x});
/* what cannot happen */
const ZR={en:'With R = 0 there is no voltage across it.',ar:'عندما يكون R = 0 لا يوجد فرق جهد بين طرفيها.'},ZI={en:'With I = 0 there is no voltage and no power here.',ar:'عندما يكون I = 0 لا يوجد فرق جهد ولا قدرة هنا.'},ZV={en:'With no voltage there is no current and no power.',ar:'من دون فرق جهد لا يوجد تيار ولا قدرة.'};
const BIGP={en:'The total of parallel resistors is always smaller than each one. Check the resistances.',ar:'المقاومة المكافئة على التوازي أصغر دائمًا من كل مقاومة. راجع المقاومات.'},BIGC={en:'The total of capacitors in series is always smaller than each one. Check the values.',ar:'السعة المكافئة على التوالي أصغر دائمًا من كل سعة. راجع القيم.'};
const same=(a,as,b,bs)=>lin(`${as} = ${bs}`,[a,b],k=>[k[a],k[b]],{[a]:[bs,`{${b}}`,k=>k[b]],[b]:[as,`{${a}}`,k=>k[a]]});
/* p = i²r and the like: a square root gives i. r may be on top (I²R) or below (V²/R) */
const sq=(p,ps,i,is,r,rs,below)=>lin(below?`${ps} = ${is}² ÷ ${rs}`:`${ps} = ${is}²${rs}`,[p,i,r],k=>[k[p],below?k[i]*k[i]/k[r]:k[i]*k[i]*k[r]],{
 [p]:[below?`${is}² ÷ ${rs}`:`${is}²${rs}`,below?`{${i}}² ÷ {${r}}`:`{${i}}² × {${r}}`,k=>below?k[i]*k[i]/k[r]:k[i]*k[i]*k[r],ZR],
 [i]:[below?`√(${ps}${rs})`:`√(${ps} ÷ ${rs})`,below?`√({${p}} × {${r}})`:`√({${p}} ÷ {${r}})`,k=>Math.sqrt(below?k[p]*k[r]:k[p]/k[r]),ZR],
 [r]:[below?`${is}² ÷ ${ps}`:`${ps} ÷ ${is}²`,below?`{${i}}² ÷ {${p}}`:`{${p}} ÷ {${i}}²`,k=>below?k[i]*k[i]/k[p]:k[p]/(k[i]*k[i]),ZI]});
/* ½ab² (the energy of a capacitor or a coil) */
const half=(u,us,a,as,b,bs)=>lin(`${us} = ½${as}${bs}²`,[u,a,b],k=>[k[u],.5*k[a]*k[b]*k[b]],{[u]:[`½${as}${bs}²`,`½ × {${a}} × {${b}}²`,k=>.5*k[a]*k[b]*k[b]],[a]:[`2${us} ÷ ${bs}²`,`2 × {${u}} ÷ {${b}}²`,k=>2*k[u]/(k[b]*k[b])],[b]:[`√(2${us} ÷ ${as})`,`√(2 × {${u}} ÷ {${a}})`,k=>Math.sqrt(2*k[u]/k[a])]});
/* 1/R = 1/R_1 + 1/R_2 + … */
function recip(o,os,T,no){const S={},inv=a=>a.reduce((q,i)=>q+1/i,0),e=(A,f)=>'1 ÷ ('+A.map((x,i)=>(i?(x[1]<0?' − ':' + '):'')+'1/'+f(x)).join('')+')';
 S[o]=(k,N)=>({f:e(T.map(t=>[t,1]),x=>x[0][1]),n:e(T.map(t=>[t,1]),x=>N(x[0][0])),v:[T.some(t=>k[t[0]]===0)?0:1/inv(T.map(t=>k[t[0]]))]});
 T.forEach(t=>{const O=T.filter(x=>x!==t),A=[[[o,os],1]].concat(O.map(x=>[x,-1]));S[t[0]]=(k,N)=>{if(!k[o])return null;const d=1/k[o]-inv(O.map(x=>k[x[0]]));return d<=1e-9/k[o]?{v:[],no}:{f:e(A,x=>x[0][1]),n:e(A,x=>N(x[0][0])),v:[1/d]}}});
 return {t:`1/${os} = `+T.map(t=>'1/'+t[1]).join(' + '),v:[o].concat(T.map(t=>t[0])),r:k=>k[o]?[1/k[o],inv(T.map(t=>k[t[0]]))]:[0,0],s:S}}
const TREE={one:1,s2:['s',1,2],s3:['s',1,2,3],s4:['s',1,2,3,4],p2:['p',1,2],p3:['p',1,2,3],p4:['p',1,2,3,4],sp:['s',1,['p',2,3]],ps:['p',['s',1,2],3],spp:['s',1,['p',2,3,4]],ssp:['s',1,2,['p',3,4]],pp:['s',['p',1,2],['p',3,4]],ss:['p',['s',1,2],['s',3,4]],sps:['s',1,['p',2,['s',3,4]]]};
const LAYOUT=(ar,en)=>[['s2',{en:`Two ${en} in series`,ar:`${ar[0]} على التوالي`}],['s3',{en:`Three ${en} in series`,ar:`${ar[1]} على التوالي`}],['s4',{en:`Four ${en} in series`,ar:`${ar[2]} على التوالي`}],['p2',{en:`Two ${en} in parallel`,ar:`${ar[0]} على التوازي`}],['p3',{en:`Three ${en} in parallel`,ar:`${ar[1]} على التوازي`}],['p4',{en:`Four ${en} in parallel`,ar:`${ar[2]} على التوازي`}],
 ['sp',{en:'1 in series with (2 parallel 3)',ar:'1 على التوالي مع (2 توازي 3)'}],['ps',{en:'(1 series 2) parallel to 3',ar:'(1 توالي 2) على التوازي مع 3'}],['spp',{en:'1 in series with (2 parallel 3 parallel 4)',ar:'1 على التوالي مع (2 توازي 3 توازي 4)'}],['ssp',{en:'1 and 2 in series with (3 parallel 4)',ar:'1 و 2 على التوالي مع (3 توازي 4)'}],['pp',{en:'(1 parallel 2) in series with (3 parallel 4)',ar:'(1 توازي 2) على التوالي مع (3 توازي 4)'}],['ss',{en:'(1 series 2) parallel to (3 series 4)',ar:'(1 توالي 2) على التوازي مع (3 توالي 4)'}],['sps',{en:'1 in series with (2 parallel to (3 series 4))',ar:'1 على التوالي مع (2 توازي (3 توالي 4))'}]];
const leaves=n=>Array.isArray(n)?n.slice(1).flatMap(leaves):[n],nid=n=>Array.isArray(n)?leaves(n).join(''):String(n);
/* the quantities and equations of a tree. cap: capacitors (charge in place of current, C in place of R) */
function gen(tree,cap){const vars=[],eqs=[],last=[],A=cap?'Q':'I',B=cap?'C':'R',W=cap?'U':'P',mkA=cap?vQ:vI,mkB=cap?vC:vR,mkW=cap?vU:vP;
 const walk=(n,s)=>{if(!Array.isArray(n)){if(s==='')return;const p={part:n},b=n;vars.push(mkB(B+b,B+'_'+b,0,0,p),vV('V'+b,'V_'+b,0,0,p),mkA(A+b,A+'_'+b,0,0,p),mkW(W+b,W+'_'+b,0,0,p));elem(b,'_'+b);return}
  const kids=n.slice(1),S=s===''?'':'_'+s,id=c=>nid(c);if(s!==''){const w=leaves(n).join(L2),wa=leaves(n).join(' و ');vars.push(mkB(B+s,B+S,(cap?'Capacitance of ':'Resistance of ')+w+' together',(cap?'السعة المكافئة لـ ':'المقاومة المكافئة لـ ')+wa,MORE),vV('V'+s,'V'+S,'Voltage across '+w+' together','فرق الجهد على '+wa+' معًا',MORE),mkA(A+s,A+S,(cap?'Charge of ':'Current through ')+w+' together',(cap?'شحنة ':'التيار المار في ')+wa+' معًا',MORE));eqs.push(prod2(s,S))}
  const ser=n[0]==='s',k=x=>kids.map(c=>[x+id(c),1,x+'_'+id(c)]);
  if(ser){kids.forEach(c=>eqs.push(same(A+id(c),A+'_'+id(c),A+s,A+S)));eqs.push(cap?recip(B+s,B+S,k(B).map(t=>[t[0],t[2]]),BIGC):sum(B+s,B+S,k(B)));last.push(sum('V'+s,'V'+S,k('V')))}
  else{kids.forEach(c=>eqs.push(same('V'+id(c),'V_'+id(c),'V'+s,'V'+S)));eqs.push(cap?sum(B+s,B+S,k(B)):recip(B+s,B+S,k(B).map(t=>[t[0],t[2]]),BIGP));last.push(sum(A+s,A+S,k(A)))}
  kids.forEach(c=>walk(c,id(c)))};
 const L2=' and ',prod2=(b,S)=>cap?prod('Q'+b,'Q'+S,'C'+b,'C'+S,'V'+b,'V'+S):prod('V'+b,'V'+S,'I'+b,'I'+S,'R'+b,'R'+S);
 const elem=(b,S)=>{eqs.push(prod2(b,S));if(cap)eqs.push(half('U'+b,'U'+S,'C'+b,'C'+S,'V'+b,'V'+S),lin(`U${S} = ½Q${S}V${S}`,['U'+b,'Q'+b,'V'+b],k=>[k['U'+b],.5*k['Q'+b]*k['V'+b]],{['U'+b]:[`½Q${S}V${S}`,`½ × {Q${b}} × {V${b}}`,k=>.5*k['Q'+b]*k['V'+b]],['Q'+b]:[`2U${S} ÷ V${S}`,`2 × {U${b}} ÷ {V${b}}`,k=>2*k['U'+b]/k['V'+b]],['V'+b]:[`2U${S} ÷ Q${S}`,`2 × {U${b}} ÷ {Q${b}}`,k=>2*k['U'+b]/k['Q'+b]]}),
   lin(`U${S} = Q${S}² ÷ (2C${S})`,['U'+b,'Q'+b,'C'+b],k=>[k['U'+b],k['Q'+b]**2/(2*k['C'+b])],{['U'+b]:[`Q${S}² ÷ (2C${S})`,`{Q${b}}² ÷ (2 × {C${b}})`,k=>k['Q'+b]**2/(2*k['C'+b])],['Q'+b]:[`√(2C${S}U${S})`,`√(2 × {C${b}} × {U${b}})`,k=>Math.sqrt(2*k['C'+b]*k['U'+b])],['C'+b]:[`Q${S}² ÷ (2U${S})`,`{Q${b}}² ÷ (2 × {U${b}})`,k=>k['Q'+b]**2/(2*k['U'+b])]}));
  else eqs.push(prod('P'+b,'P'+S,'I'+b,'I'+S,'V'+b,'V'+S),sq('P'+b,'P'+S,'I'+b,'I'+S,'R'+b,'R'+S),sq('P'+b,'P'+S,'V'+b,'V'+S,'R'+b,'R'+S,1))};
 elem('','');walk(tree,'');const many=Array.isArray(tree);if(many)last.push(sum(W,W,leaves(tree).map(b=>[W+b,1,W+'_'+b])));
 return {vars,eqs:eqs.concat(last)}}
const NEGR=ids=>[k=>Object.keys(k).some(i=>/^[RCr]\w*$/.test(i)&&!['Rt'].includes(i)&&neg(k[i])),'One value would be negative. The total and the parts do not fit together. Check your numbers.','تصبح إحدى القيم سالبة. المجموع والأجزاء لا تتفق معًا. راجع الأعداد.'],
 NEGV=[k=>Object.keys(k).some(i=>/^[VIPQU]\w*$/.test(i)&&neg(k[i])),'One part would be bigger than the total. Check your numbers.','يصبح أحد الأجزاء أكبر من الكل. راجع الأعداد.'],
 TNEG=[k=>neg(k.t)||neg(k.n),'The time would be negative. Check your numbers.','يصبح الزمن سالبًا. راجع الأعداد.'];
/* two resistors in series and only V, one resistance and the power of the other one: a quadratic with two answers */
const loadEq=(E,Es,r,rs,P,Ps,I,Is)=>({t:`${Es}${Is} = ${Is}²${rs} + ${Ps}`,late:1,v:[E,r,P,I],r:k=>[k[E]*k[I],k[I]*k[I]*k[r]+k[P]],s:{
 [I]:(k,N)=>{if(!k[r])return null;const d=k[E]*k[E]-4*k[r]*k[P];if(d<-1e-9*k[E]*k[E])return {v:[],no:{en:`The biggest possible power here is ${xN(k[E]*k[E]/4/k[r])} W.`,ar:`أكبر قدرة ممكنة هنا هي ${xN(k[E]*k[E]/4/k[r])} W.`}};const q=SolvePhys.sqr0(d,k[E]*k[E]);return {f:`(${Es} ± √(${Es}² − 4${rs}${Ps})) ÷ (2${rs})`,n:`(${N(E)} ± √(${N(E)}² − 4 × ${N(r)} × ${N(P)})) ÷ (2 × ${N(r)})`,v:[(k[E]-q)/(2*k[r]),(k[E]+q)/(2*k[r])]}}}});
function netSetup(o){const c=o.c||'s2',T=TREE[c]||TREE.s2,g=gen(T),n=leaves(T).length,real=o.bat==='real',vars=[vV('V','V',real?'Voltage of the battery at its ends':'Voltage of the battery',real?'فرق الجهد بين طرفي البطارية':'جهد البطارية'),vR('R','R','Total (equivalent) resistance','المقاومة المكافئة'),vI('I','I','Total current','التيار الكلي'),vP('P','P','Total power','القدرة الكلية')],eqs=g.eqs;
 if(real){vars.unshift(vV('E','ε','EMF of the battery','القوة الدافعة الكهربائية للبطارية'),vR('r','r','Internal resistance','المقاومة الداخلية'));eqs.push(...cellEqs(0))}
 if(T[0]==='s'&&!T.slice(1).some(Array.isArray)&&n===2)eqs.push(loadEq('V','V','R1','R_1','P2','P_2','I','I'),loadEq('V','V','R2','R_2','P1','P_1','I','I'));
 return {vars:vars.concat(g.vars),eqs,cfg:{c,T,real,n},...rules(NEGR(),NEGV)}}
/* ε = V + Ir for a battery that gives current. ch: current goes into it (charging, or a motor) */
function cellEqs(ch,b,skip){const s=b?'_'+b:'',V='V'+(b||''),I='I'+(b||''),R='R'+(b||'');const e=lin(ch?`V${s} = ε + I${s}r`:`ε = V${s} + I${s}r`,['E',V,I,'r'],k=>[k.E,ch?k[V]-k[I]*k.r:k[V]+k[I]*k.r,Math.abs(k[V])],ch?{[V]:[`ε + I${s}r`,`{E} + {${I}} × {r}`,k=>k.E+k[I]*k.r],E:[`V${s} − I${s}r`,`{${V}} − {${I}} × {r}`,k=>k[V]-k[I]*k.r],[I]:[`(V${s} − ε) ÷ r`,`({${V}} − {E}) ÷ {r}`,k=>(k[V]-k.E)/k.r],r:[`(V${s} − ε) ÷ I${s}`,`({${V}} − {E}) ÷ {${I}}`,k=>(k[V]-k.E)/k[I]]}:
  {E:[`V${s} + I${s}r`,`{${V}} + {${I}} × {r}`,k=>k[V]+k[I]*k.r],[V]:[`ε − I${s}r`,`{E} − {${I}} × {r}`,k=>k.E-k[I]*k.r],[I]:[`(ε − V${s}) ÷ r`,`({E} − {${V}}) ÷ {r}`,k=>(k.E-k[V])/k.r],r:[`(ε − V${s}) ÷ I${s}`,`({E} − {${V}}) ÷ {${I}}`,k=>(k.E-k[V])/k[I]]});
 if(ch)return [e];
 return [e,lin(`ε = I${s}(R${s} + r)`,['E',I,R,'r'],k=>[k.E,k[I]*(k[R]+k.r)],{E:[`I${s}(R${s} + r)`,`{${I}} × ({${R}} + {r})`,k=>k[I]*(k[R]+k.r)],[I]:[`ε ÷ (R${s} + r)`,`{E} ÷ ({${R}} + {r})`,k=>k.E/(k[R]+k.r)],[R]:[`ε ÷ I${s} − r`,`{E} ÷ {${I}} − {r}`,k=>k.E/k[I]-k.r],r:[`ε ÷ I${s} − R${s}`,`{E} ÷ {${I}} − {${R}}`,k=>k.E/k[I]-k[R]]}),
  ...skip?[]:[lin(`V${s} = εR${s} ÷ (R${s} + r)`,[V,'E',R,'r'],k=>[k[V],k.E*k[R]/(k[R]+k.r)],{[R]:[`V${s}r ÷ (ε − V${s})`,`{${V}} × {r} ÷ ({E} − {${V}})`,k=>k[V]*k.r/(k.E-k[V])],E:[`V${s}(R${s} + r) ÷ R${s}`,`{${V}} × ({${R}} + {r}) ÷ {${R}}`,k=>k[V]*(k[R]+k.r)/k[R]],r:[`R${s}(ε − V${s}) ÷ V${s}`,`{${R}} × ({E} − {${V}}) ÷ {${V}}`,k=>k[R]*(k.E-k[V])/k[V]]},{late:1})]]}
function cellSetup(o){const w=o.w||'one';
 if(w==='two'||w==='two2'){const ch=w==='two2',vars=[vV('E','ε',ch?'EMF of the motor or cell (its back EMF)':'EMF of the battery',ch?'القوة الدافعة للمحرك أو الخلية (العكسية)':'القوة الدافعة الكهربائية للبطارية'),vR('r','r','Internal resistance','المقاومة الداخلية')],eqs=[];
  [1,2].forEach(b=>{const p={part:b};vars.push(vV('V'+b,'V_'+b,0,0,p),vI('I'+b,'I_'+b,0,0,p));if(!ch){vars.push(vR('R'+b,'R_'+b,'Resistance connected','المقاومة الموصولة',p));eqs.push(prod('V'+b,'V_'+b,'I'+b,'I_'+b,'R'+b,'R_'+b))}eqs.push(...cellEqs(ch,b,1))});
  const a=ch?['V2','V1']:['V1','V2'],f=ch?'(V_2 − V_1) ÷ (I_2 − I_1)':'(V_1 − V_2) ÷ (I_2 − I_1)';eqs.push(lin('r = '+f,['r','V1','V2','I1','I2'],k=>[k.r*(k.I2-k.I1),k[a[0]]-k[a[1]],Math.abs(k.V1)],{r:[f,`({${a[0]}} − {${a[1]}}) ÷ ({I2} − {I1})`,k=>(k[a[0]]-k[a[1]])/(k.I2-k.I1),{en:'The two currents must be different.',ar:'يجب أن يختلف التياران.'}]}));
  return {vars,eqs,find:'r',cfg:{w,ch},...rules([k=>neg(k.r)||neg(k.E),ch?'Here V must grow when the current grows. Check the two measurements.':'The voltage of a battery must drop when the current grows. Check the two measurements.',ch?'يجب أن يزداد V هنا عندما يزداد التيار. راجع القياسين.':'يجب أن ينخفض جهد البطارية عندما يزداد التيار. راجع القياسين.'],NEGR(),NEGV)}}
 const ch=w==='charge',vars=[vV('E','ε',ch?'EMF of the cell or motor':'EMF of the battery',ch?'القوة الدافعة للخلية أو المحرك':'القوة الدافعة الكهربائية للبطارية'),vR('r','r','Internal resistance','المقاومة الداخلية'),vV('V','V','Voltage at its ends (terminal)','فرق الجهد بين الطرفين'),vI('I','I')],eqs=cellEqs(ch);
 if(!ch)vars.push(vR('R','R','Resistance connected (load)','المقاومة الموصولة (الحمل)'));
 vars.push(vP('P','P',ch?'Power it takes in':'Power given to the load',ch?'القدرة التي يأخذها':'القدرة التي يأخذها الحمل',MORE),vP('Pr','P_r','Power lost inside (heat)','القدرة الضائعة في الداخل (حرارة)',MORE),vP('Pe','P_ε',ch?'Useful power':'Total power of the battery',ch?'القدرة المفيدة':'القدرة الكلية للبطارية',MORE),V_('ef','η','Efficiency in %','الكفاءة بالنسبة المئوية %','',{...P0,...MORE}));
 eqs.push(prod('P','P','I','I','V','V'),sq('Pr','P_r','I','I','r','r'),prod('Pe','P_ε','I','I','E','ε'),ch?sum('P','P',[['Pe',1,'P_ε'],['Pr',1,'P_r']]):sum('Pe','P_ε',[['P',1,'P'],['Pr',1,'P_r']]));
 if(ch)eqs.push({t:'P = εI + I²r',late:1,v:['P','E','r','I'],r:k=>[k.P,k.E*k.I+k.I*k.I*k.r],s:{I:(k,N)=>k.r?{f:'(√(ε² + 4rP) − ε) ÷ (2r)',n:`(√(${N('E')}² + 4 × ${N('r')} × ${N('P')}) − ${N('E')}) ÷ (2 × ${N('r')})`,v:[(Math.sqrt(k.E*k.E+4*k.r*k.P)-k.E)/(2*k.r)]}:null}});
 (ch?[['E','V','ε','V'],['Pe','P','P_ε','P']]:[['V','E','V','ε'],['P','Pe','P','P_ε']]).forEach(([t,b,ts,bs])=>eqs.push(lin(`η = ${ts} ÷ ${bs} × 100`,['ef',t,b],k=>[k.ef,k[t]/k[b]*100],{ef:[`${ts} ÷ ${bs} × 100`,`{${t}} ÷ {${b}} × 100`,k=>k[t]/k[b]*100],[t]:[`η${bs} ÷ 100`,`{ef} × {${b}} ÷ 100`,k=>k.ef*k[b]/100],[b]:[`100${ts} ÷ η`,`100 × {${t}} ÷ {ef}`,k=>100*k[t]/k.ef]})));
 if(!ch){vars.push(vI('Is','I_sc','Short-circuit current','تيار القصر',MORE));eqs.push(sq('P','P','I','I','R','R'),prod('V','V','I','I','R','R'),prod('E','ε','Is','I_sc','r','r',null,' × '),loadEq('E','ε','r','r','P','P','I','I'))}
 return {vars,eqs,find:ch?'V':'I',cfg:{w,ch},...rules([k=>k.E!==undefined&&k.V!==undefined&&(ch?k.V<k.E:k.V>k.E)*Math.abs(k.V-k.E)>1e-9*k.E,ch?'While it takes current, V must be bigger than ε.':'A battery that gives current has V smaller than ε.',ch?'أثناء استقبال التيار يجب أن يكون V أكبر من ε.':'عندما تعطي البطارية تيارًا يكون V أصغر من ε.'],NEGR(),NEGV)}}
/* one resistor, and the energy that it uses */
const ohmVars=()=>[vV('V','V'),vI('I','I'),vR('R','R'),vP('P','P')],ohmEqs=()=>[prod('V','V','I','I','R','R'),prod('P','P','I','I','V','V'),sq('P','P','I','I','R','R'),sq('P','P','V','V','R','R',1)];
const KWH={en:'1 kWh = 3.6 × 10⁶ J',ar:'1 kWh = 3.6 × 10⁶ J'},kw=k=>SolveKit.fmt(k.E/3.6e6)+' kWh';
const costEq={t:'cost = E × c',v:['cost','E','c'],r:k=>[k.cost,k.E/3.6e6*k.c],s:{cost:(k,N)=>({f:'E × c',mid:KWH,n:`${kw(k)} × ${N('c')}`,v:[k.E/3.6e6*k.c]}),c:(k,N)=>k.E?{f:'cost ÷ E',mid:KWH,n:`${N('cost')} ÷ ${kw(k)}`,v:[k.cost/(k.E/3.6e6)]}:null,E:(k,N)=>k.c?{f:'cost ÷ c',mid:KWH,n:`${N('cost')} ÷ ${N('c')} × 3.6 × 10⁶`,v:[k.cost/k.c*3.6e6]}:null}};
function wireSetup(o){const M={cu:1.68e-8,al:2.65e-8,ag:1.59e-8,w:5.6e-8,ni:1.10e-6}[o.mat];return {cfg:{},vars:[vR('R','R','Resistance of the wire','مقاومة السلك'),V_('rho','ρ','Resistivity of the metal','المقاومية النوعية للفلز','rho',P0),V_('L','L','Length','الطول','len',P0),q_('A','A','Area of the cross-section','مساحة المقطع','area',{...P0,u:'mm²'}),V_('d','d','Diameter','القطر','len',{...P0,u:'mm'}),vV('V','V',0,0,MORE),vI('I','I',0,0,MORE),vP('P','P',0,0,MORE)],
 eqs:[lin('R = ρL ÷ A',['R','rho','L','A'],k=>[k.R,k.rho*k.L/k.A],{R:['ρL ÷ A','{rho} × {L} ÷ {A}',k=>k.rho*k.L/k.A],rho:['RA ÷ L','{R} × {A} ÷ {L}',k=>k.R*k.A/k.L],L:['RA ÷ ρ','{R} × {A} ÷ {rho}',k=>k.R*k.A/k.rho],A:['ρL ÷ R','{rho} × {L} ÷ {R}',k=>k.rho*k.L/k.R]}),lin('A = πd² ÷ 4',['A','d'],k=>[k.A,Math.PI*k.d*k.d/4],{A:['πd² ÷ 4','π × {d}² ÷ 4',k=>Math.PI*k.d*k.d/4],d:['√(4A ÷ π)','√(4 × {A} ÷ π)',k=>Math.sqrt(4*k.A/Math.PI)]}),...ohmEqs()],...rules(NEGR())}}
const RHO=v=>({rho:v+' Ω·m'});
/* many equal devices */
function manySetup(o){const s=(o.c||'s')==='s',vars=[V_('n','n','How many','العدد','',P0),vV('V','V','Total voltage','فرق الجهد الكلي'),vI('I','I','Total current','التيار الكلي'),vR('R','R','Total resistance','المقاومة المكافئة'),vP('P','P','Total power','القدرة الكلية'),vV('V1','V_1','Voltage of each one','فرق الجهد لكل واحدة'),vI('I1','I_1','Current in each one','التيار في كل واحدة'),vR('R1','R_1','Resistance of each one','مقاومة كل واحدة'),vP('P1','P_1','Power of each one','قدرة كل واحدة')];
 return {vars,cfg:{s},eqs:[s?same('I1','I_1','I','I'):same('V1','V_1','V','V'),s?prod('V','V','n','n','V1','V_1',null,''):prod('I','I','n','n','I1','I_1'),s?prod('R','R','n','n','R1','R_1'):lin('R = R_1 ÷ n',['R','R1','n'],k=>[k.R,k.R1/k.n],{R:['R_1 ÷ n','{R1} ÷ {n}',k=>k.R1/k.n],R1:['nR','{n} × {R}',k=>k.n*k.R],n:['R_1 ÷ R','{R1} ÷ {R}',k=>k.R1/k.R]}),prod('P','P','n','n','P1','P_1'),prod('V1','V_1','I1','I_1','R1','R_1'),prod('P1','P_1','I1','I_1','V1','V_1'),sq('P1','P_1','I1','I_1','R1','R_1'),sq('P1','P_1','V1','V_1','R1','R_1',1),prod('V','V','I','I','R','R'),prod('P','P','I','I','V','V'),sq('P','P','I','I','R','R'),sq('P','P','V','V','R','R',1)],...rules(NEGR())}}
/* two batteries, two loops: the voltage across the middle first */
function loopSetup(){const G='(1/R_1 + 1/R_2 + 1/R_3)',Gn='(1/{R1} + 1/{R2} + 1/{R3})',gg=k=>1/k.R1+1/k.R2+1/k.R3,num=k=>k.E1/k.R1+k.E2/k.R2,vars=[],S={min0:false};
 [1,2].forEach(b=>vars.push(vV('E'+b,'ε_'+b,'Battery','جهد البطارية',{part:b,...S}),vR('R'+b,'R_'+b,0,0,{part:b}),vI('I'+b,'I_'+b,0,0,{part:b,...S})));vars.push(vR('R3','R_3','Resistance','المقاومة',{part:3}),vI('I3','I_3',0,0,{part:3,...S}),vV('V','V','Voltage across the middle','فرق الجهد على الفرع الأوسط',{part:3,...S}));
 const br=b=>lin(`ε_${b} = V + I_${b}R_${b}`,['E'+b,'V','I'+b,'R'+b],k=>[k['E'+b],k.V+k['I'+b]*k['R'+b],Math.abs(k.V)],{['E'+b]:[`V + I_${b}R_${b}`,`{V} + {I${b}} × {R${b}}`,k=>k.V+k['I'+b]*k['R'+b]],V:[`ε_${b} − I_${b}R_${b}`,`{E${b}} − {I${b}} × {R${b}}`,k=>k['E'+b]-k['I'+b]*k['R'+b]],['I'+b]:[`(ε_${b} − V) ÷ R_${b}`,`({E${b}} − {V}) ÷ {R${b}}`,k=>(k['E'+b]-k.V)/k['R'+b]],['R'+b]:[`(ε_${b} − V) ÷ I_${b}`,`({E${b}} − {V}) ÷ {I${b}}`,k=>(k['E'+b]-k.V)/k['I'+b]]});
 return {vars,find:'I3',cfg:{},eqs:[sum('I3','I_3',[['I1',1,'I_1'],['I2',1,'I_2']]),prod('V','V','I3','I_3','R3','R_3'),br(1),br(2),
  lin(`V = (ε_1/R_1 + ε_2/R_2) ÷ ${G}`,['V','E1','E2','R1','R2','R3'],k=>[k.V*gg(k),num(k),Math.abs(k.E1/k.R1)+Math.abs(k.E2/k.R2)],{V:[`(ε_1/R_1 + ε_2/R_2) ÷ ${G}`,`({E1}/{R1} + {E2}/{R2}) ÷ ${Gn}`,k=>num(k)/gg(k)],E1:[`R_1(V${G} − ε_2/R_2)`,`{R1} × ({V} × ${Gn} − {E2}/{R2})`,k=>k.R1*(k.V*gg(k)-k.E2/k.R2)],E2:[`R_2(V${G} − ε_1/R_1)`,`{R2} × ({V} × ${Gn} − {E1}/{R1})`,k=>k.R2*(k.V*gg(k)-k.E1/k.R1)]}),
  ...[[1,2],[2,1]].map(([a,b])=>lin(`V = (ε_${a}/R_${a} + I_${b}) ÷ (1/R_${a} + 1/R_3)`,['V','E'+a,'I'+b,'R'+a,'R3'],k=>[k.V*(1/k['R'+a]+1/k.R3),k['E'+a]/k['R'+a]+k['I'+b],Math.abs(k['I'+b])],{V:[`(ε_${a}/R_${a} + I_${b}) ÷ (1/R_${a} + 1/R_3)`,`({E${a}}/{R${a}} + {I${b}}) ÷ (1/{R${a}} + 1/{R3})`,k=>(k['E'+a]/k['R'+a]+k['I'+b])/(1/k['R'+a]+1/k.R3)]},{late:1})),
  lin('V = (ε_1/R_1 + ε_2/R_2 − I_3) ÷ (1/R_1 + 1/R_2)',['V','E1','E2','I3','R1','R2'],k=>[k.V*(1/k.R1+1/k.R2),num(k)-k.I3,Math.abs(k.I3)],{V:['(ε_1/R_1 + ε_2/R_2 − I_3) ÷ (1/R_1 + 1/R_2)','({E1}/{R1} + {E2}/{R2} − {I3}) ÷ (1/{R1} + 1/{R2})',k=>(num(k)-k.I3)/(1/k.R1+1/k.R2)]},{late:1})],...rules([k=>['R1','R2','R3'].some(i=>neg(k[i])),'A resistance would be negative. Check the numbers and the signs.','تصبح إحدى المقاومات سالبة. راجع الأعداد والإشارات.'])}}
function capSetup(o){const c=o.c||'one',T=TREE[c]||1,g=gen(T,1),vars=[vC('C','C',c==='one'?0:'Total (equivalent) capacitance',c==='one'?0:'السعة المكافئة'),vV('V','V',c==='one'?0:'Voltage of the battery',c==='one'?0:'جهد البطارية'),vQ('Q','Q',c==='one'?0:'Total charge',c==='one'?0:'الشحنة الكلية'),vU('U','U',c==='one'?0:'Total stored energy',c==='one'?0:'الطاقة المخزنة الكلية')];
 if(c==='one'){vars.push(V_('d','d','Distance between the plates','المسافة بين اللوحين','len',{...P0,...MORE,u:'mm'}),V_('A','A','Area of one plate','مساحة اللوح','area',{...P0,...MORE}),V_('kp','κ','Dielectric constant (air = 1)','ثابت العزل (الهواء = 1)','',{...P0,...MORE,val:'1'}),V_('F','E','Electric field between the plates','المجال الكهربائي بين اللوحين','field',{...P0,...MORE}));
  g.eqs.push(lin('C = κε_0A ÷ d',['C','kp','A','d'],k=>[k.C,k.kp*K0*k.A/k.d],{C:['κε_0A ÷ d','{kp} × 8.854 × 10⁻¹² × {A} ÷ {d}',k=>k.kp*K0*k.A/k.d],A:['Cd ÷ (κε_0)','{C} × {d} ÷ ({kp} × 8.854 × 10⁻¹²)',k=>k.C*k.d/(k.kp*K0)],d:['κε_0A ÷ C','{kp} × 8.854 × 10⁻¹² × {A} ÷ {C}',k=>k.kp*K0*k.A/k.C],kp:['Cd ÷ (ε_0A)','{C} × {d} ÷ (8.854 × 10⁻¹² × {A})',k=>k.C*k.d/(K0*k.A)]}),prod('V','V','F','E','d','d'))}
 return {vars:vars.concat(g.vars),eqs:g.eqs,find:'C',cfg:{c,T},...rules(NEGR(),NEGV)}}
/* two charged capacitors are joined, + to + */
function shareSetup(){const S={min0:false},vars=[];[1,2].forEach(b=>vars.push(vC('C'+b,'C_'+b,0,0,{part:b}),vV('V'+b,'V_'+b,'Voltage at the start','فرق الجهد في البداية',{part:b,...(b===2?S:{})}),vQ('Q'+b,'Q_'+b,'Charge at the start','الشحنة في البداية',{part:b,...(b===2?S:{})}),vQ('q'+b,'q_'+b,'Charge at the end','الشحنة في النهاية',{part:b,...S})));
 vars.push(vV('V','V_f','Voltage of both at the end','فرق الجهد المشترك في النهاية',S),vQ('Q','Q','Total charge','الشحنة الكلية',S),vU('U1','U_i','Stored energy at the start','الطاقة المخزنة في البداية'),vU('U2','U_f','Stored energy at the end','الطاقة المخزنة في النهاية'),vU('W','ΔU','Energy lost (heat)','الطاقة الضائعة (حرارة)'));
 return {vars,find:'V',cfg:{},eqs:[prod('Q1','Q_1','C1','C_1','V1','V_1'),prod('Q2','Q_2','C2','C_2','V2','V_2'),sum('Q','Q',[['Q1',1,'Q_1'],['Q2',1,'Q_2']]),lin('V_f = Q ÷ (C_1 + C_2)',['V','Q','C1','C2'],k=>[k.V*(k.C1+k.C2),k.Q],{V:['Q ÷ (C_1 + C_2)','{Q} ÷ ({C1} + {C2})',k=>k.Q/(k.C1+k.C2)],Q:['V_f(C_1 + C_2)','{V} × ({C1} + {C2})',k=>k.V*(k.C1+k.C2)],C1:['Q ÷ V_f − C_2','{Q} ÷ {V} − {C2}',k=>k.Q/k.V-k.C2],C2:['Q ÷ V_f − C_1','{Q} ÷ {V} − {C1}',k=>k.Q/k.V-k.C1]}),
   lin('C_1(V_1 − V_f) = C_2(V_f − V_2)',['C1','V1','V','C2','V2'],k=>[k.C1*(k.V1-k.V),k.C2*(k.V-k.V2)],{C1:['C_2(V_f − V_2) ÷ (V_1 − V_f)','{C2} × ({V} − {V2}) ÷ ({V1} − {V})',k=>k.C2*(k.V-k.V2)/(k.V1-k.V)],C2:['C_1(V_1 − V_f) ÷ (V_f − V_2)','{C1} × ({V1} − {V}) ÷ ({V} − {V2})',k=>k.C1*(k.V1-k.V)/(k.V-k.V2)]},{late:1}),
   prod('q1','q_1','C1','C_1','V','V_f'),prod('q2','q_2','C2','C_2','V','V_f'),sum('Q','Q',[['q1',1,'q_1'],['q2',1,'q_2']]),
   lin('U_i = ½C_1V_1² + ½C_2V_2²',['U1','C1','V1','C2','V2'],k=>[k.U1,.5*k.C1*k.V1**2+.5*k.C2*k.V2**2],{U1:['½C_1V_1² + ½C_2V_2²','½ × {C1} × {V1}² + ½ × {C2} × {V2}²',k=>.5*k.C1*k.V1**2+.5*k.C2*k.V2**2]}),lin('U_f = ½(C_1 + C_2)V_f²',['U2','C1','C2','V'],k=>[k.U2,.5*(k.C1+k.C2)*k.V**2],{U2:['½(C_1 + C_2)V_f²','½ × ({C1} + {C2}) × {V}²',k=>.5*(k.C1+k.C2)*k.V**2]}),sum('W','ΔU',[['U1',1,'U_i'],['U2',-1,'U_f']])],
  assume:[{id:'V2',v:0,if:k=>k.Q2===undefined&&k.q2===undefined,why:{en:'We take capacitor 2 as empty at the start:',ar:'نعتبر المكثف 2 فارغًا في البداية:'}}],...rules(NEGR())}}
/* e⁻ⁿ: n = t ÷ τ is the number of time constants. up: grows towards the end value */
const LOST={en:'It never gets that far. The value must be between the start and the end value.',ar:'لا يصل إلى هذه القيمة. يجب أن تكون القيمة بين البداية والنهاية.'};
function grow_(y,ys,m,ms,up){const f=n=>up?-Math.expm1(-n):Math.exp(-n),b=up?'(1 − e⁻ⁿ)':'e⁻ⁿ',bn=N=>up?`(1 − e^(−${N('n')}))`:`e^(−${N('n')})`;return {t:`${ys} = ${ms}${b}`,v:[y,m,'n'],r:k=>[k[y],k[m]*f(k.n),k[m]*.02],s:{[y]:(k,N)=>({f:ms+b,n:`${N(m)} × ${bn(N)}`,v:[k[m]*f(k.n)]}),[m]:(k,N)=>f(k.n)>0?{f:`${ys} ÷ ${b}`,n:`${N(y)} ÷ ${bn(N)}`,v:[k[y]/f(k.n)]}:null,
  n:(k,N)=>{if(!k[m])return null;const q=up?1-k[y]/k[m]:k[y]/k[m];return q<=0||q>1+1e-9?{v:[],no:LOST}:{f:up?`−ln(1 − ${ys} ÷ ${ms})`:`ln(${ms} ÷ ${ys})`,n:up?`−ln(1 − ${N(y)} ÷ ${N(m)})`:`ln(${N(m)} ÷ ${N(y)})`,v:[Math.max(0,-Math.log(q))]}}}}}
const pct=(up,ys,en)=>({t:up?'p = 100(1 − e⁻ⁿ)':'p = 100e⁻ⁿ',v:['p','n'],r:k=>[k.p,100*(up?-Math.expm1(-k.n):Math.exp(-k.n)),2],s:{p:(k,N)=>({f:up?'100(1 − e⁻ⁿ)':'100e⁻ⁿ',n:up?`100 × (1 − e^(−${N('n')}))`:`100 × e^(−${N('n')})`,v:[100*(up?-Math.expm1(-k.n):Math.exp(-k.n))]}),n:(k,N)=>{const q=up?1-k.p/100:k.p/100;return q<=0||q>1+1e-9?{v:[],no:LOST}:{f:up?'−ln(1 − p ÷ 100)':'ln(100 ÷ p)',n:up?`−ln(1 − ${N('p')} ÷ 100)`:`ln(100 ÷ ${N('p')})`,v:[Math.max(0,-Math.log(q))]}}}});
const nEq=()=>lin('n = t ÷ τ',['n','t','T'],k=>[k.n,k.t/k.T],{n:['t ÷ τ','{t} ÷ {T}',k=>k.t/k.T],t:['nτ','{n} × {T}',k=>k.n*k.T],T:['t ÷ n','{t} ÷ {n}',k=>k.t/k.n]});
const five=()=>lin('t_5 = 5τ',['t5','T'],k=>[k.t5,5*k.T],{t5:['5τ','5 × {T}',k=>5*k.T],T:['t_5 ÷ 5','{t5} ÷ 5',k=>k.t5/5]});
/* the energy goes with the square: U = U_0(e⁻ⁿ)² */
const energyN=(ms,up)=>({t:up?`U = ${ms}(1 − e⁻ⁿ)²`:`U = ${ms}(e⁻ⁿ)²`,late:1,v:['U','U0','n'],r:k=>[k.U,k.U0*(up?-Math.expm1(-k.n):Math.exp(-k.n))**2,k.U0*.02],s:{U:(k,N)=>({f:up?`${ms}(1 − e⁻ⁿ)²`:`${ms}(e⁻ⁿ)²`,n:`${N('U0')} × (${up?'1 − ':''}e^(−${N('n')}))²`,v:[k.U0*(up?-Math.expm1(-k.n):Math.exp(-k.n))**2]}),U0:(k,N)=>k.n||!up?{f:up?'U ÷ (1 − e⁻ⁿ)²':'U ÷ (e⁻ⁿ)²',n:`${N('U')} ÷ (${up?'1 − ':''}e^(−${N('n')}))²`,v:[k.U/(up?-Math.expm1(-k.n):Math.exp(-k.n))**2]}:null,
 n:(k,N)=>{if(!k.U0)return null;const w=Math.sqrt(k.U/k.U0),q=up?1-w:w;return q<=0||q>1+1e-9?{v:[],no:LOST}:{f:up?`−ln(1 − √(U ÷ ${ms}))`:`½ ln(${ms} ÷ U)`,n:up?`−ln(1 − √(${N('U')} ÷ ${N('U0')}))`:`½ × ln(${N('U0')} ÷ ${N('U')})`,v:[Math.max(0,-Math.log(q))]}}}});
const vN=()=>V_('n','n','Number of time constants (t ÷ τ)','عدد الثوابت الزمنية (t ÷ τ)','',P0),v5=()=>vt_('t5','t_5','Time until (almost) finished, 5τ','زمن الاكتمال تقريبًا، 5τ',MORE),vTau=()=>vt_('T','τ','Time constant','الثابت الزمني'),vtt=(en,ar)=>vt_('t','t',en,ar);
function rcSetup(o){const w=o.w||'up',up=w==='up',base=[vR('R','R'),vC('C','C')];
 if(w==='con')return {find:'V',cfg:{w},vars:[...base,vI('I','I','Constant current','تيار ثابت'),vtt('Time','الزمن'),vQ('q','q','Charge at time t','الشحنة عند الزمن t'),vV('V','V_C','Voltage of the capacitor at time t','جهد المكثف عند الزمن t'),vV('VR','V_R','Voltage of the resistor','جهد المقاومة',MORE),vU('U','U','Stored energy at time t','الطاقة المخزنة عند الزمن t',MORE)],eqs:[prod('q','q','I','I','t','t'),prod('q','q','C','C','V','V_C'),lin('V_C = It ÷ C',['V','I','t','C'],k=>[k.V,k.I*k.t/k.C],{V:['It ÷ C','{I} × {t} ÷ {C}',k=>k.I*k.t/k.C],I:['CV_C ÷ t','{C} × {V} ÷ {t}',k=>k.C*k.V/k.t],t:['CV_C ÷ I','{C} × {V} ÷ {I}',k=>k.C*k.V/k.I],C:['It ÷ V_C','{I} × {t} ÷ {V}',k=>k.I*k.t/k.V]},{late:1}),prod('VR','V_R','I','I','R','R'),half('U','U','C','C','V','V_C'),lin('U = ½qV_C',['U','q','V'],k=>[k.U,.5*k.q*k.V],{U:['½qV_C','½ × {q} × {V}',k=>.5*k.q*k.V],q:['2U ÷ V_C','2 × {U} ÷ {V}',k=>2*k.U/k.V],V:['2U ÷ q','2 × {U} ÷ {q}',k=>2*k.U/k.q]})],...rules(TNEG,NEGR())};
 const e=up?'ε':'V_0',vars=[...base,vTau(),vV('E',e,up?'Voltage of the battery':'Voltage at the start',up?'جهد البطارية':'فرق الجهد في البداية'),vtt(up?'Time after the switch closes':'Time after the discharge starts',up?'الزمن بعد إغلاق المفتاح':'الزمن بعد بدء التفريغ'),vV('V','V_C','Voltage of the capacitor at time t','جهد المكثف عند الزمن t'),vI('i','i','Current at time t','التيار عند الزمن t'),vQ('q','q','Charge at time t','الشحنة عند الزمن t'),vN(),V_('p','p',up?'Percent charged':'Percent left',up?'نسبة الشحن %':'النسبة المتبقية %','',P0),
  ...(up?[vV('VR','V_R','Voltage of the resistor at time t','جهد المقاومة عند الزمن t',MORE)]:[]),vI('I0','I_0','Current at the start','التيار في البداية',MORE),vQ('Q0',up?'Q_max':'Q_0',up?'Full charge':'Charge at the start',up?'الشحنة العظمى':'الشحنة في البداية',MORE),vU('U','U','Stored energy at time t','الطاقة المخزنة عند الزمن t',MORE),vU('U0',up?'U_max':'U_0',up?'Energy when full':'Energy at the start',up?'الطاقة عند اكتمال الشحن':'الطاقة في البداية',MORE),...(up?[]:[vU('W','ΔU','Energy lost so far (heat)','الطاقة الضائعة حتى الآن (حرارة)',MORE)]),v5()];
 const Qm=up?'Q_max':'Q_0',eqs=[prod('T','τ','R','R','C','C'),nEq(),grow_('V','V_C','E',e,up),prod('E',e,'I0','I_0','R','R'),grow_('i','i','I0','I_0',0),prod('Q0',Qm,'C','C','E',e),grow_('q','q','Q0',Qm,up),prod('q','q','C','C','V','V_C'),pct(up),half('U','U','C','C','V','V_C'),half('U0',up?'U_max':'U_0','C','C','E',e),energyN(up?'U_max':'U_0',up),{...prod('Q0',Qm,'I0','I_0','T','τ'),late:1},five()];
 if(up)eqs.push(grow_('VR','V_R','E',e,0),prod('VR','V_R','i','i','R','R'),sum('E',e,[['V',1,'V_C'],['VR',1,'V_R']]));else eqs.push(prod('V','V_C','i','i','R','R'),sum('W','ΔU',[['U0',1,'U_0'],['U',-1,'U']]));
 return {vars,eqs,cfg:{w},find:up?'V':'V',...rules([k=>k.p>100+1e-9,'The percent must be between 0 and 100.','يجب أن تكون النسبة بين 0 و 100.'],[k=>k.V!==undefined&&k.E!==undefined&&k.V>k.E*(1+1e-9),up?'The capacitor cannot have more voltage than the battery.':'The voltage can only go down here.',up?'لا يمكن أن يزيد جهد المكثف على جهد البطارية.':'لا يمكن إلا أن ينخفض الجهد هنا.'],TNEG,NEGR(),NEGV),early:true}}
function rlSetup(o){const up=(o.w||'up')==='up',vars=[q_('L','L','Inductance of the coil','معامل الحث للملف','ind',{...P0,u:'mH'}),vR('R','R','Resistance in series','المقاومة على التوالي'),vR('r','r','Resistance of the coil','مقاومة الملف'),vTau(),vV('E','ε','Voltage of the battery','جهد البطارية'),vI('I0','I_0',up?'Final (steady) current':'Current at the start',up?'التيار النهائي (الثابت)':'التيار في البداية'),vtt(up?'Time after the switch closes':'Time after the battery is removed',up?'الزمن بعد إغلاق المفتاح':'الزمن بعد فصل البطارية'),vI('i','i','Current at time t','التيار عند الزمن t'),vN(),V_('p','p',up?'Percent of the final current':'Percent left',up?'النسبة من التيار النهائي %':'النسبة المتبقية %','',P0),vR('Rt','R_t','Total resistance R + r','المقاومة الكلية R + r',MORE),vV('VR','V_R','Voltage of the resistor R at time t','جهد المقاومة R عند الزمن t',MORE),vV('VL','V_L',up?'Voltage of the coil at time t':'Voltage of the coil at time t (size)',up?'جهد الملف عند الزمن t':'مقدار جهد الملف عند الزمن t',MORE),vU('U','U','Stored energy at time t','الطاقة المخزنة عند الزمن t',MORE),vU('U0',up?'U_max':'U_0',up?'Energy at the steady current':'Energy at the start',up?'الطاقة عند التيار النهائي':'الطاقة في البداية',MORE),v5()];
 const eqs=[sum('Rt','R_t',[['R',1,'R'],['r',1,'r']]),prod('L','L','T','τ','Rt','R_t'),prod('E','ε','I0','I_0','Rt','R_t'),nEq(),grow_('i','i','I0','I_0',up),pct(up),prod('VR','V_R','i','i','R','R'),half('U','U','L','L','i','i'),half('U0',up?'U_max':'U_0','L','L','I0','I_0'),energyN(up?'U_max':'U_0',up),five()];
 eqs[1]=lin('τ = L ÷ R_t',['T','L','Rt'],k=>[k.T*k.Rt,k.L],{T:['L ÷ R_t','{L} ÷ {Rt}',k=>k.L/k.Rt],L:['τR_t','{T} × {Rt}',k=>k.T*k.Rt],Rt:['L ÷ τ','{L} ÷ {T}',k=>k.L/k.T]});eqs.push(up?sum('E','ε',[['VR',1,'V_R'],['VL',1,'V_L']]):same('VL','V_L','VR','V_R'));
 return {vars,eqs,cfg:{up},find:up?'i':'i',assume:[{id:'r',v:0,if:(k,t)=>true,why:{en:'No coil resistance is given, so we use',ar:'لم تُعطَ مقاومة الملف، لذلك نستخدم'}}],...rules([k=>k.p>100+1e-9,'The percent must be between 0 and 100.','يجب أن تكون النسبة بين 0 و 100.'],[k=>k.i!==undefined&&k.I0!==undefined&&k.i>k.I0*(1+1e-9),up?'The current cannot pass its final value.':'The current can only go down here.',up?'لا يمكن أن يتجاوز التيار قيمته النهائية.':'لا يمكن إلا أن ينخفض التيار هنا.'],TNEG,NEGR(),NEGV),early:true}}

/* a device with "60 W, 220 V" written on it, on another voltage */
function rateSetup(){return {cfg:{},vars:[vP('Pr','P_r','Power written on it (rated)','القدرة المكتوبة على الجهاز (الاسمية)'),vV('Vr','V_r','Voltage written on it (rated)','الجهد المكتوب على الجهاز (الاسمي)'),vI('Ir','I_r','Normal (rated) current','التيار الاسمي'),vR('R','R'),vV('V','V','Voltage that it really gets','الجهد الذي يصل إليه فعلًا'),vI('I','I','Current that it really takes','التيار المار فيه فعلًا'),vP('P','P','Power that it really uses','القدرة التي يستهلكها فعلًا')],
 eqs:[prod('Pr','P_r','Ir','I_r','Vr','V_r',null,' × '),sq('Pr','P_r','Vr','V_r','R','R',1),prod('Vr','V_r','Ir','I_r','R','R',null,' × '),...ohmEqs()],...rules(NEGR())}}
const RES=(p,L)=>(L==='ar'?'المقاومة ':'Resistor ')+p,CAPN=(p,L)=>(L==='ar'?'المكثف ':'Capacitor ')+p,AR=L=>L==='ar',one=(S,f)=>S[S.length-1].k;
const EXK=[
 {id:'ohm',name:{en:'One device: V, I, R, power, energy, cost',ar:'جهاز واحد: V و I و R والقدرة والطاقة والتكلفة'},find:'I',moreName:{en:'Charge, cost and hours each day',ar:'الشحنة والتكلفة وساعات التشغيل اليومية'},
  vars:[...ohmVars(),vt_('t','t','Time','الزمن'),q_('E','E','Energy used','الطاقة المستهلكة','en',P0),vQ('Q','Q','Charge that passes','الشحنة المارة',MORE),V_('N','N','Number of electrons','عدد الإلكترونات','',{...P0,...MORE}),V_('c','c','Price of 1 kWh','سعر 1 kWh','',{...P0,...MORE}),V_('cost','cost','Cost','التكلفة','',{...P0,...MORE}),vt_('td','t_d','Time each day','زمن التشغيل في اليوم',{...MORE,u:'h'}),V_('nd','n_d','Number of days','عدد الأيام','',{...P0,...MORE})],
  eqs:[...ohmEqs(),prod('E','E','P','P','t','t'),prod('Q','Q','I','I','t','t'),prod('E','E','Q','Q','V','V'),lin('N = Q ÷ e',['N','Q'],k=>[k.N,k.Q/QE],{N:['Q ÷ e','{Q} ÷ (1.602 × 10⁻¹⁹)',k=>k.Q/QE],Q:['Ne','{N} × 1.602 × 10⁻¹⁹',k=>k.N*QE]}),costEq,prod('t','t','td','t_d','nd','n_d',null,' × ')],
  hint:{en:'P is the power. For the cost, type the price of 1 kWh.',ar:'P هي القدرة. لحساب التكلفة اكتب سعر 1 kWh.'},...rules(NEGR()),
  note:(S,L,f)=>{const k=one(S),o=[];if(/^(E|cost)$/.test(f)&&k.E>=3.6e4&&k.E<3.6e12)o.push(AR(L)?`الطاقة ${xN(k.E/3.6e6)} kWh.`:`The energy is ${xN(k.E/3.6e6)} kWh.`);return o},
  eg:[{story:{en:'A lamp has a resistance of 48 Ω. It is joined to a 12 V battery. Find the current.',ar:'مصباح مقاومته 48 Ω موصول ببطارية جهدها 12 V. أوجد التيار.'},v:{V:'12 V',R:'48 Ω'},find:'I'},
   {story:{en:'An electric kettle takes 9.0 A from a 220 V supply. Find its power.',ar:'تسحب غلاية كهربائية تيارًا 9.0 A من مصدر جهده 220 V. أوجد قدرتها.'},v:{I:'9.0 A',V:'220 V'},find:'P'},
   {story:{en:'A 1500 W heater runs 4 h each day for 30 days. 1 kWh costs 0.18. Find the cost.',ar:'تعمل مدفأة قدرتها 1500 W لمدة 4 h كل يوم خلال 30 يومًا. سعر 1 kWh هو 0.18. أوجد التكلفة.'},v:{P:'1500 W',td:'4 h',nd:'30',c:'0.18'},find:'cost'},
   {story:{en:'A resistor of 25 Ω uses 4.0 W. Find the current.',ar:'مقاومة 25 Ω تستهلك قدرة 4.0 W. أوجد التيار.'},v:{R:'25 Ω',P:'4.0 W'},find:'I'},
   {story:{en:'A current of 40 mA flows for 2 min. How many electrons pass?',ar:'يمر تيار 40 mA لمدة 2 min. كم إلكترونًا يمر؟'},v:{I:'40 mA',t:'2 min'},find:'N'}]},
 {id:'rate',name:{en:'A rated device on another voltage',ar:'جهاز اسمي على جهد مختلف'},find:'P',vars:[],eqs:[],setup:rateSetup,
  hint:{en:'“60 W, 220 V” means that it uses 60 W when it gets 220 V. We take R as constant.',ar:'العبارة «60 W, 220 V» تعني أنه يستهلك 60 W عندما يصل إليه 220 V. نعتبر R ثابتة.'},
  note:(S,L)=>{const k=one(S);return k.P!==undefined&&k.Pr!==undefined&&k.P>k.Pr*1.1?[AR(L)?'القدرة أكبر من القيمة المكتوبة. قد يحترق الجهاز.':'This is more than the power written on it. The device can burn out.']:[]},
  eg:[{story:{en:'A lamp is marked 60 W, 220 V. It is joined to 110 V. Which power does it use now?',ar:'مصباح مكتوب عليه 60 W, 220 V. وُصل بجهد 110 V. ما القدرة التي يستهلكها الآن؟'},v:{Pr:'60 W',Vr:'220 V',V:'110 V'},find:'P'},
   {story:{en:'A heater is marked 2000 W, 230 V. Find its resistance.',ar:'مدفأة مكتوب عليها 2000 W, 230 V. أوجد مقاومتها.'},v:{Pr:'2000 W',Vr:'230 V'},find:'R'}]},
 {id:'net',name:{en:'Resistors in series and parallel',ar:'مقاومات على التوالي والتوازي'},find:'I',vars:[],eqs:[],setup:netSetup,partName:RES,moreName:{en:'Groups of resistors',ar:'مجموعات المقاومات'},
  hint:{en:'V, R, I and P are for the whole circuit. V_1, I_1 and P_1 are for resistor 1.',ar:'V و R و I و P للدائرة كلها. أما V_1 و I_1 و P_1 فللمقاومة 1.'},
  opts:[{id:'c',name:{en:'The circuit',ar:'الدائرة'},list:LAYOUT(['مقاومتان','ثلاث مقاومات','أربع مقاومات'],'resistors')},{id:'bat',name:{en:'The battery',ar:'البطارية'},list:[['ideal',{en:'No internal resistance',ar:'من دون مقاومة داخلية'}],['real',{en:'With internal resistance r',ar:'لها مقاومة داخلية r'}]]}],
  note:(S,L,f,K)=>{const k=one(S),T=K.cfg.T,o=[];if(!T.slice(1).some(Array.isArray)&&S.length<2)o.push(T[0]==='s'?(AR(L)?'على التوالي: التيار نفسه يمر في كل مقاومة.':'In series: the same current goes through every resistor.'):(AR(L)?'على التوازي: فرق الجهد نفسه على كل مقاومة.':'In parallel: every resistor gets the same voltage.'));return o},
  eg:[{story:{en:'A 6 Ω and an 18 Ω resistor are in series with a 12 V battery. Find the voltage across the 18 Ω resistor.',ar:'مقاومتان 6 Ω و 18 Ω على التوالي مع بطارية جهدها 12 V. أوجد فرق الجهد على المقاومة 18 Ω.'},v:{V:'12 V',R1:'6 Ω',R2:'18 Ω'},find:'V2'},
   {story:{en:'Resistors of 20 Ω, 30 Ω and 60 Ω are in parallel with a 30 V battery. Find the total current.',ar:'مقاومات 20 Ω و 30 Ω و 60 Ω على التوازي مع بطارية جهدها 30 V. أوجد التيار الكلي.'},o:{c:'p3'},v:{V:'30 V',R1:'20 Ω',R2:'30 Ω',R3:'60 Ω'},find:'I'},
   {story:{en:'R_1 = 4 Ω is in series with R_2 = 6 Ω and R_3 = 12 Ω, which are parallel. The battery gives 24 V. Find the current in R_3.',ar:'المقاومة R_1 = 4 Ω على التوالي مع R_2 = 6 Ω و R_3 = 12 Ω الموصولتين على التوازي. جهد البطارية 24 V. أوجد التيار في R_3.'},o:{c:'sp'},v:{V:'24 V',R1:'4 Ω',R2:'6 Ω',R3:'12 Ω'},find:'I3'},
   {story:{en:'Two resistors in parallel have a total resistance of 8 Ω. One is 24 Ω. Find the other one.',ar:'المقاومة المكافئة لمقاومتين على التوازي هي 8 Ω. إحداهما 24 Ω. أوجد الأخرى.'},o:{c:'p2'},v:{R:'8 Ω',R1:'24 Ω'},find:'R2'}]},
 {id:'many',name:{en:'Many equal devices',ar:'أجهزة كثيرة متماثلة'},find:'I',vars:[],eqs:[],setup:manySetup,opts:[{id:'c',name:{en:'They are joined',ar:'طريقة التوصيل'},list:[['s',{en:'In series',ar:'على التوالي'}],['p',{en:'In parallel',ar:'على التوازي'}]]}],
  note:(S,L,f)=>{const k=one(S),d=k.n-Math.floor(k.n+1e-9);return f==='n'&&d>1e-6?[AR(L)?`لا يمكن أن يكون العدد كسرًا: ${Math.floor(k.n)} على الأكثر.`:`You cannot have a part of a device: at most ${Math.floor(k.n)}.`]:[]},
  eg:[{story:{en:'40 equal lamps are in series on 220 V. Each lamp has 20 Ω. Find the current.',ar:'40 مصباحًا متماثلًا على التوالي مع مصدر جهده 220 V. مقاومة كل مصباح 20 Ω. أوجد التيار.'},v:{n:'40',V:'220 V',R1:'20 Ω'},find:'I'},
   {story:{en:'How many 60 W lamps can work in parallel on 120 V if the fuse lets 15 A pass?',ar:'كم مصباحًا قدرته 60 W يمكن تشغيله على التوازي بجهد 120 V إذا كان المصهر يسمح بمرور 15 A؟'},o:{c:'p'},v:{P1:'60 W',V:'120 V',I:'15 A'},find:'n'}]},
 {id:'cell',name:{en:'A real battery: EMF and internal resistance',ar:'بطارية حقيقية: القوة الدافعة والمقاومة الداخلية'},find:'I',vars:[],eqs:[],setup:cellSetup,partName:(p,L)=>(AR(L)?'القياس ':'Measurement ')+p,moreName:{en:'Power and efficiency',ar:'القدرة والكفاءة'},
  opts:[{id:'w',name:{en:'What happens',ar:'ماذا يحدث'},list:[['one',{en:'The battery gives current to a load',ar:'تعطي البطارية تيارًا لحمل'}],['two',{en:'Two measurements on one battery',ar:'قياسان على بطارية واحدة'}],['charge',{en:'It takes current: charging, or a motor',ar:'تأخذ تيارًا: شحن أو محرك'}],['two2',{en:'Two measurements, it takes current',ar:'قياسان وهي تأخذ تيارًا'}]]}],
  eg:[{story:{en:'A battery has an EMF of 9.0 V and an internal resistance of 0.50 Ω. It feeds a 4.0 Ω lamp. Find the current.',ar:'بطارية قوتها الدافعة 9.0 V ومقاومتها الداخلية 0.50 Ω تغذي مصباحًا مقاومته 4.0 Ω. أوجد التيار.'},v:{E:'9.0 V',r:'0.50 Ω',R:'4.0 Ω'},find:'I'},
   {story:{en:'The voltage of a battery is 11 V at 2 A and 9.5 V at 5 A. Find its internal resistance.',ar:'جهد بطارية 11 V عند 2 A و 9.5 V عند 5 A. أوجد مقاومتها الداخلية.'},o:{w:'two'},v:{V1:'11 V',I1:'2 A',V2:'9.5 V',I2:'5 A'},find:'r'},
   {story:{en:'A 12 V car battery with r = 0.05 Ω is charged with 10 A. Which voltage does the charger need?',ar:'تُشحن بطارية سيارة 12 V لها r = 0.05 Ω بتيار 10 A. ما الجهد الذي يحتاجه الشاحن؟'},o:{w:'charge'},v:{E:'12 V',r:'0.05 Ω',I:'10 A'},find:'V'}]},
 {id:'loop',name:{en:'Two batteries, two loops (Kirchhoff)',ar:'بطاريتان وحلقتان (كيرشوف)'},find:'I3',vars:[],eqs:[],setup:loopSetup,partName:(p,L)=>(AR(L)?'الفرع ':'Branch ')+p,
  hint:{en:'Battery 1 with R_1 on the left, battery 2 with R_2 on the right, R_3 in the middle. Both + sides are up. If a battery is the other way round, type its voltage with a minus sign.',ar:'البطارية 1 مع R_1 على اليسار، والبطارية 2 مع R_2 على اليمين، و R_3 في الوسط. القطب الموجب إلى أعلى في البطاريتين. إذا كانت إحداهما معكوسة فاكتب جهدها بإشارة سالبة.'},
  note:(S,L)=>{const k=one(S),o=[];[1,2].forEach(b=>{if(neg(k['I'+b]))o.push(AR(L)?`I_${b} سالب: يمر التيار في البطارية ${b} بالعكس، أي أنها تُشحن أو أنها معكوسة.`:`I_${b} is negative: the current in branch ${b} goes the other way.`)});return o},
  eg:[{story:{en:'Battery 1 is 12 V with R_1 = 2 Ω. Battery 2 is 6 V with R_2 = 3 Ω. Both feed R_3 = 6 Ω. Find the current in R_3.',ar:'البطارية 1 جهدها 12 V مع R_1 = 2 Ω، والبطارية 2 جهدها 6 V مع R_2 = 3 Ω. تغذي الاثنتان R_3 = 6 Ω. أوجد التيار في R_3.'},v:{E1:'12 V',R1:'2 Ω',E2:'6 V',R2:'3 Ω',R3:'6 Ω'},find:'I3'}]},
 {id:'wire',name:{en:'Resistance of a wire',ar:'مقاومة سلك'},find:'R',vars:[],eqs:[],setup:wireSetup,moreName:{en:'Voltage, current and power',ar:'الجهد والتيار والقدرة'},
  opts:[{id:'mat',name:{en:'The metal',ar:'الفلز'},list:[['own',{en:'I type ρ, or it is not known',ar:'أكتب ρ أو أنها غير معروفة'},{}],['cu',{en:'Copper',ar:'نحاس'},RHO('1.68e-8')],['al',{en:'Aluminium',ar:'ألومنيوم'},RHO('2.65e-8')],['ag',{en:'Silver',ar:'فضة'},RHO('1.59e-8')],['w',{en:'Tungsten',ar:'تنجستن'},RHO('5.6e-8')],['ni',{en:'Nichrome',ar:'نيكروم'},RHO('1.10e-6')]]}],
  hint:{en:'ρ is for about 20 °C. If your book gives another ρ, type it.',ar:'قيمة ρ عند نحو 20 °C. إذا أعطى كتابك قيمة أخرى فاكتبها.'},
  eg:[{story:{en:'A copper wire is 50 m long and has a cross-section of 1.5 mm². Find its resistance.',ar:'سلك نحاسي طوله 50 m ومساحة مقطعه 1.5 mm². أوجد مقاومته.'},o:{mat:'cu'},v:{rho:'1.68e-8 Ω·m',L:'50 m',A:'1.5 mm²'},find:'R'},
   {story:{en:'A wire of 2.0 m with a diameter of 0.40 mm has 17.5 Ω. Find the resistivity of the metal.',ar:'سلك طوله 2.0 m وقطره 0.40 mm ومقاومته 17.5 Ω. أوجد المقاومية النوعية للفلز.'},v:{L:'2.0 m',d:'0.40 mm',R:'17.5 Ω'},find:'rho'}]},
 {id:'cap',name:{en:'Capacitors: charge and energy',ar:'المكثفات: الشحنة والطاقة'},find:'Q',vars:[],eqs:[],setup:capSetup,partName:CAPN,moreName:{en:'More quantities',ar:'كميات أخرى'},
  opts:[{id:'c',name:{en:'The circuit',ar:'الدائرة'},list:[['one',{en:'One capacitor',ar:'مكثف واحد'}],...LAYOUT(['مكثفان','ثلاثة مكثفات','أربعة مكثفات'],'capacitors')]}],
  note:(S,L,f,K)=>{const T=K.cfg.T;return Array.isArray(T)&&!T.slice(1).some(Array.isArray)?[T[0]==='s'?(AR(L)?'على التوالي: الشحنة نفسها على كل مكثف.':'In series: every capacitor has the same charge.'):(AR(L)?'على التوازي: فرق الجهد نفسه على كل مكثف.':'In parallel: every capacitor has the same voltage.')]:[]},
  eg:[{story:{en:'A 47 μF capacitor is charged to 9.0 V. Find the energy that it stores.',ar:'مكثف سعته 47 μF شُحن إلى 9.0 V. أوجد الطاقة التي يخزنها.'},v:{C:'47 μF',V:'9.0 V'},find:'U'},
   {story:{en:'Capacitors of 3 μF and 6 μF are in series with a 12 V battery. Find the charge on each one.',ar:'مكثفان 3 μF و 6 μF على التوالي مع بطارية جهدها 12 V. أوجد شحنة كل منهما.'},o:{c:'s2'},v:{C1:'3 μF',C2:'6 μF',V:'12 V'},find:'Q1'},
   {story:{en:'A capacitor has plates of 0.020 m², 1.0 mm apart, in air. Find its capacitance.',ar:'مكثف مساحة لوحه 0.020 m² والمسافة بين لوحيه 1.0 mm في الهواء. أوجد سعته.'},v:{A:'0.020 m²',d:'1.0 mm',kp:'1'},find:'C'}]},
 {id:'share',name:{en:'Two charged capacitors joined together',ar:'وصل مكثفين مشحونين معًا'},find:'V',vars:[],eqs:[],setup:shareSetup,partName:CAPN,
  hint:{en:'+ is joined to +. If + is joined to −, type V_2 with a minus sign.',ar:'القطب + موصول بالقطب +. إذا وُصل + مع − فاكتب V_2 بإشارة سالبة.'},
  note:(S,L)=>{const k=one(S);return k.W>0?[AR(L)?'لا تضيع أي شحنة، لكن جزءًا من الطاقة يتحول إلى حرارة.':'No charge is lost, but some energy becomes heat.']:[]},
  eg:[{story:{en:'A 4 μF capacitor is charged to 30 V. Then it is joined to an empty 6 μF capacitor. Find the final voltage.',ar:'مكثف سعته 4 μF شُحن إلى 30 V ثم وُصل بمكثف فارغ سعته 6 μF. أوجد فرق الجهد النهائي.'},v:{C1:'4 μF',V1:'30 V',C2:'6 μF',V2:'0 V'},find:'V'}]},
 {id:'rc',name:{en:'Resistor and capacitor in time (RC)',ar:'مقاومة ومكثف مع الزمن (RC)'},find:'V',vars:[],eqs:[],setup:rcSetup,moreName:{en:'More: start and end values, energy',ar:'المزيد: قيم البداية والنهاية والطاقة'},
  hint:{en:'n = 1 means after one time constant τ. e is 2.718.',ar:'n = 1 تعني بعد ثابت زمني واحد τ. قيمة e هي 2.718.'},
  opts:[{id:'w',name:{en:'What happens',ar:'ماذا يحدث'},list:[['up',{en:'It charges, from empty',ar:'يُشحن من الصفر'}],['down',{en:'It discharges',ar:'يُفرّغ'}],['con',{en:'It charges with a constant current',ar:'يُشحن بتيار ثابت'}]]}],
  eg:[{story:{en:'A 100 μF capacitor charges through 20 kΩ from a 12 V battery. Find its voltage after 3 s.',ar:'يُشحن مكثف سعته 100 μF عبر مقاومة 20 kΩ من بطارية جهدها 12 V. أوجد فرق جهده بعد 3 s.'},v:{C:'100 μF',R:'20 kΩ',E:'12 V',t:'3 s'},find:'V'},
   {story:{en:'A 50 μF capacitor at 40 V discharges through 10 kΩ. When is its voltage 10 V?',ar:'يُفرّغ مكثف سعته 50 μF وجهده 40 V عبر مقاومة 10 kΩ. متى يصبح جهده 10 V؟'},o:{w:'down'},v:{C:'50 μF',E:'40 V',R:'10 kΩ',V:'10 V'},find:'t'},
   {story:{en:'A capacitor reaches 90 % of its full charge in 4.6 s through 200 kΩ. Find its capacitance.',ar:'يصل مكثف إلى 90 % من شحنته العظمى خلال 4.6 s عبر مقاومة 200 kΩ. أوجد سعته.'},v:{p:'90',t:'4.6 s',R:'200 kΩ'},find:'C'},
   {story:{en:'A constant current of 0.2 mA charges an empty 50 μF capacitor. Find its voltage after 4 s.',ar:'يشحن تيار ثابت 0.2 mA مكثفًا فارغًا سعته 50 μF. أوجد فرق جهده بعد 4 s.'},o:{w:'con'},v:{I:'0.2 mA',C:'50 μF',t:'4 s'},find:'V'}]},
 {id:'rl',name:{en:'Resistor and coil in time (RL)',ar:'مقاومة وملف مع الزمن (RL)'},find:'i',vars:[],eqs:[],setup:rlSetup,moreName:{en:'More: voltages and energy',ar:'المزيد: الجهود والطاقة'},
  hint:{en:'n = 1 means after one time constant τ. e is 2.718.',ar:'n = 1 تعني بعد ثابت زمني واحد τ. قيمة e هي 2.718.'},
  opts:[{id:'w',name:{en:'What happens',ar:'ماذا يحدث'},list:[['up',{en:'The switch closes: the current grows',ar:'يُغلق المفتاح: يزداد التيار'}],['down',{en:'The battery is removed: the current falls',ar:'تُفصل البطارية: ينخفض التيار'}]]}],
  eg:[{story:{en:'A 200 mH coil is in series with 50 Ω and a 10 V battery. Find the current 5 ms after the switch closes.',ar:'ملف معامل حثه 200 mH على التوالي مع مقاومة 50 Ω وبطارية جهدها 10 V. أوجد التيار بعد 5 ms من إغلاق المفتاح.'},v:{L:'200 mH',R:'50 Ω',r:'0 Ω',E:'10 V',t:'5 ms'},find:'i'},
   {story:{en:'A 12 V battery feeds a 20 Ω resistor and a coil in series. The steady current is 0.5 A. Find the resistance of the coil.',ar:'تغذي بطارية جهدها 12 V مقاومة 20 Ω وملفًا على التوالي. التيار الثابت 0.5 A. أوجد مقاومة الملف.'},v:{E:'12 V',R:'20 Ω',I0:'0.5 A'},find:'r'}]}];

/* THE PICTURE: an SVG drawing made from the numbers. It uses the same tree as the equations. */
const has=v=>v!==undefined&&v!==null&&isFinite(v),low=s=>String(s).replace(/_(\d+|[A-Za-z][A-Za-z0-9]*)/g,'<tspan class="lo" dy="5">$1</tspan><tspan dy="-5">\u200b</tspan>');
const eng=(v,q)=>{if(!has(v))return '';const U=(AU[q]||[]).map(u=>[u,SolveKit.units[q].find(x=>x[0]===u)[1]]).sort((a,b)=>b[1]-a[1]),a=Math.abs(v),b=U.find(u=>a/u[1]>=.9995)||(a?U[U.length-1]:U.find(u=>u[1]===1));return b?xN(v/b[1])+' '+b[0]:xN(v)};
const tx=(x,y,t,c='',a='middle')=>t===''?'':`<text x="${x}" y="${y}" class="${c}" style="text-anchor:${a}">${t}</text>`,dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/>`;
let XF=null,anim=0,t0=0,clock=0;
/* a wire with moving dots. i = its current, X.im = the biggest current: more current, faster dots */
function wr(d,i){const r=XF.im>0&&has(i)?Math.abs(i)/XF.im:0;return `<path class="wire" d="${d}"/>`+(r>1e-6?`<path class="flow${i<0?' back':''}${XF.once?' once':''}" d="${d}" style="animation-duration:${Math.max(.7,Math.min(6,.7/r)).toFixed(2)}s"/>`:'')}
const glow=(k,i)=>{const p=k['P'+i];return has(p)&&XF.pm>0?Math.sqrt(p/XF.pm):0};
function resist(x,y,g){return `<g transform="translate(${x} ${y})"><ellipse rx="66" ry="32" fill="var(--c-ochre)" opacity="${(.5*g).toFixed(2)}"/><rect x="-46" y="-14" width="92" height="28" rx="7" fill="var(--surface)" stroke="var(--c-teal)" stroke-width="4"/><path d="M-38 0h7l7 -7 12 14L0 -7 12 7 24 -7 31 0h7" stroke="var(--c-teal)" stroke-width="3.5" fill="none"/></g>`}
function lamp(x,y,g){return `<g transform="translate(${x} ${y})"><circle r="46" fill="var(--c-ochre)" opacity="${(.5*g).toFixed(2)}"/><circle r="25" fill="var(--surface)" stroke="var(--c-teal)" stroke-width="4"/><path d="M-17 -17L17 17M17 -17L-17 17" stroke="var(--c-teal)" stroke-width="4"/></g>`}
function plates(x,y,q,flip){const s=flip?-1:1;return `<g transform="translate(${x} ${y})"><rect x="-10" y="-8" width="20" height="16" fill="var(--stage)"/><path d="M-9 -27V27M9 -27V27" stroke="var(--c-teal)" stroke-width="6" stroke-linecap="round"/>${q?`<text x="${-26*s}" y="-13" class="hot">+</text><text x="${26*s}" y="-13">−</text>`:''}</g>`}
/* the size of a part of the circuit */
const CW=192,CH=112;
function size(n){if(!Array.isArray(n))return [CW,CH];const S=n.slice(1).map(size);return n[0]==='s'?[S.reduce((a,b)=>a+b[0],0),Math.max(...S.map(b=>b[1]))]:[Math.max(...S.map(b=>b[0]))+44,S.reduce((a,b)=>a+b[1],0)]}
/* draw it with its middle line on y, from x to x + w. dir −1: the current goes to the left */
function net(n,x,y,w,dir,cur){const k=XF.k,cap=XF.cap;if(!Array.isArray(n)){const m=x+w/2,b=XF.name(n),s=XF.leaf(n);return wr(dir>0?`M${x} ${y}H${x+w}`:`M${x+w} ${y}H${x}`,cur(n))+(s==='dots'?`<rect x="${m-52}" y="${y-14}" width="104" height="28" fill="var(--stage)"/>`+tx(m,y+7,'• • •'):(cap?plates(m,y,k[(n===1&&XF.one?'Q':'Q'+n)]>0,dir<0):s==='lamp'?lamp(m,y,glow(k,b[2])):resist(m,y,glow(k,b[2])))+tx(m,y-(s==='lamp'?34:cap?38:26),b[0])+tx(m,y+(s==='lamp'?50:cap?50:40),b[1],'reading'))}
 const K=n.slice(1),S=K.map(size);if(n[0]==='s'){const tot=S.reduce((a,b)=>a+b[0],0);let a=dir>0?x:x+w,o='';K.forEach((c,i)=>{const cw=S[i][0]/tot*w;o+=net(c,dir>0?a:a-cw,y,cw,dir,cur);a+=dir*cw});return o}
 const H=S.reduce((a,b)=>a+b[1],0),xa=x+16,xb=x+w-16;let at=y-H/2,o='',ys=[];K.forEach((c,i)=>{ys.push(at+S[i][1]/2);at+=S[i][1]});const I=K.map(cur),tot=I.every(has)?I.reduce((a,b)=>a+b,0):undefined;
 o+=wr(dir>0?`M${x} ${y}H${xa}`:`M${x+w} ${y}H${xb}`,tot)+wr(dir>0?`M${xb} ${y}H${x+w}`:`M${xa} ${y}H${x}`,tot);
 /* the rails: each piece carries the current of the branches behind it */
 const pts=ys.concat(y).sort((a,b)=>a-b),rail=(X,out)=>{let r='';for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];if(q-p<.5)continue;const up=p<y,ii=tot===undefined?undefined:ys.reduce((s,yy,j)=>s+((up?yy<=p+.1:yy>=q-.1)?I[j]:0),0);r+=wr((up!==out)?`M${X} ${q}V${p}`:`M${X} ${p}V${q}`,ii)}return r};
 o+=rail(dir>0?xa:xb,false)+rail(dir>0?xb:xa,true)+dot(xa,y)+dot(xb,y);K.forEach((c,i)=>{o+=net(c,xa,ys[i],xb-xa,dir,cur)});return o}
/* the loop: battery on the left, parts on the top line and, if there are many, on the bottom line */
function loopPic(T,cur,Itot,batt,mid){let top=[T],bot=[];if(Array.isArray(T)&&T[0]==='s'){const K=T.slice(1);let w=0;top=[];K.forEach(c=>{const s=size(c)[0];if(!bot.length&&(!top.length||w+s<=440)){top.push(c);w+=s}else bot.push(c)})}
 const sz=a=>a.length?size(a.length>1?['s',...a]:a[0]):[0,40],A=sz(top),B=sz(bot),w=Math.max(A[0],B[0],XF.real?380:300),x0=70,x1=x0+30+w+20,yT=A[1]/2+8,gap=XF.real?232:140,side=Array.isArray(top[0])&&top[0][0]==='p',yB=yT+Math.max(gap,A[1]/2+B[1]/2+(mid.length?50:24),side?A[1]/2+(XF.real?146:50):0),H=yB+B[1]/2+(bot.length?8:0),ym=side?yT+A[1]/2+(XF.real?68:16):(yT+yB)/2;let o='';
 const node=a=>a.length>1?['s',...a]:a[0];
 o+=wr(`M${x0} ${ym-(XF.real?64:14)}V${yT}H${x0+30}`,Itot)+net(node(top),x0+30,yT,w,1,cur)+wr(`M${x0+30+w} ${yT}H${x1}V${yB}H${bot.length?x0+30+w:x0+30}`,Itot);
 if(bot.length)o+=net(node(bot),x0+30,yB,w,-1,cur);o+=wr(`M${x0+30} ${yB}H${x0}V${ym+(XF.real?66:14)}`,Itot);
 o+=batt(x0,ym);const my=(yT+A[1]/2+yB-B[1]/2)/2,cx=x0+30+w/2+36;mid.forEach((m,i)=>{o+=tx(cx,my+8+(i-(mid.length-1)/2)*30,m,'reading')});return {w:x1+24,h:Math.max(H,yB+24),o}}
const cellSym=(x,y,v,rev)=>`<rect x="${x-20}" y="${y-14}" width="40" height="28" fill="var(--stage)"/><path class="wire" d="M${x-27} ${y-(rev?-11:11)}H${x+27}M${x-14} ${y+(rev?-11:11)}H${x+14}"/>`+tx(x-34,y+(rev?28:-14),'+','hot')+tx(x+36,y+8,v,'reading','start');
const batt=(v)=>(x,y)=>cellSym(x,y,v),battR=(e,r)=>(x,y)=>`<rect x="${x-48}" y="${y-64}" width="180" height="130" rx="14" class="box"/>`+wr(`M${x} ${y+66}V${y-64}`,XF.k.I*(XF.rev?-1:1))+cellSym(x,y-28,e)+`<g transform="translate(${x} ${y+30}) rotate(90) scale(.55)">${resist(0,0,0)}</g>`+tx(x+36,y+38,r,'reading','start');
const lab2=(s,v)=>low(s)+(v?' '+v:''),bits=(...a)=>a.filter(Boolean).join(' · ');
/* a graph. c = [{f(x), col}], pts = [[x, y, label]] */
function graph(x,y,w,h,o){const X=v=>x+v/o.X*w,Y=v=>y+h-v/o.Y*h;let s=`<path class="axis" d="M${x} ${y-14}V${y+h}H${x+w+12}"/>`+tx(x+8,y-8,o.yn,'','start')+tx(x+w+12,y+h+26,o.xn,'','end');(o.h||[]).forEach(q=>{s+=`<path class="dash" d="M${x} ${Y(q[0])}H${x+w}"/>`+tx(x+w,Y(q[0])-8,q[1],'reading','end')});(o.v||[]).forEach(q=>{s+=`<path class="dash" d="M${X(q[0])} ${Y(q[1])}V${y+h}"/>`+tx(X(q[0]),y+h+26,q[2])});
 o.c.forEach(c=>{let d='';for(let i=0;i<=80;i++){const v=(c.a||0)+(o.X-(c.a||0))*i/80;d+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(c.f(v)).toFixed(1)}s+=`<path class="curve" d="${d}" style="stroke:var(${c.col})"/>`});(o.p||[]).forEach(q=>{s+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="8" fill="var(--c-terra)"/>`+(q[2]?tx(X(q[0])+(q[3]||0),Y(q[1])+(q[4]||-16),q[2],'reading',q[5]||'middle'):'')});XF.at=o.move?v=>[X(v),Y(o.c[0].f(v))]:null;if(o.move)s+=`<circle class="runner" r="9" cx="${X(0)}" cy="${Y(o.c[0].f(0))}"/>`;return s}
function exScene(kind,sols,K){
 const k=sols[sols.length-1].k,id=kind.id,cfg=K.cfg||{},X=XF={id,k,cfg,im:0,pm:0,once:false,name:n=>['','',n],leaf:()=>'r',T:null,M:[],title:null};const cur=n=>k['I'+nid(n)],M=(s,v,q)=>{if(has(v))X.M.push([s,q?eng(v,q):xN(v)])};let P;
 const ps=Object.keys(k).filter(i=>/^P\d?$/.test(i)).map(i=>k[i]).filter(has);X.pm=Math.max(0,...ps);
 if(id==='ohm'||id==='rate'){X.im=k.I||0;X.name=()=>[lab2('R',eng(k.R,'res')),bits(eng(k.I,'cur'),eng(k.P,'pow')),''];X.leaf=()=>'lamp';if(id==='rate'){X.pm=Math.max(k.P||0,k.Pr||0);M('P_r',k.Pr,'pow');M('V_r',k.Vr,'volt')}P=loopPic(1,()=>k.I,k.I,batt(eng(k.V,'volt')||'V'),[]);M('V',k.V,'volt');M('I',k.I,'cur');M('P',k.P,'pow');if(id==='ohm'){M('E',k.E,'en');if(has(k.cost))X.M.push(['cost',xN(k.cost)])}}
 else if(id==='net'){X.im=k.I||0;X.real=cfg.real;X.pm=Math.max(0,...leaves(cfg.T).map(i=>k['P'+i]||0));X.name=n=>[lab2('R_'+n,eng(k['R'+n],'res')),bits(eng(k['V'+n],'volt'),eng(k['I'+n],'cur')),n];P=loopPic(cfg.T,cur,k.I,cfg.real?battR(eng(k.E,'volt')||'ε',eng(k.r,'res')||'r'):batt(eng(k.V,'volt')||'V'),[has(k.I)?'I = '+eng(k.I,'cur'):'',has(k.R)?'R = '+eng(k.R,'res'):''].filter(Boolean));M('R',k.R,'res');M('I',k.I,'cur');M('V',k.V,'volt');M('P',k.P,'pow')}
 else if(id==='many'){X.im=k.I||0;X.pm=k.P1||0;const n=Math.round(k.n)||9,T=n<=1?1:n===2?[cfg.s?'s':'p',1,2]:n===3?[cfg.s?'s':'p',1,2,3]:[cfg.s?'s':'p',1,'dots',3];X.leaf=q=>q==='dots'?'dots':'lamp';k.P2=k.P3=k.P1;X.name=()=>['',bits(eng(k.V1,'volt'),eng(k.I1,'cur')),1];P=loopPic(T,q=>q==='dots'&&!cfg.s?(has(k.I)?k.I-2*k.I1:undefined):k.I1,k.I,batt(eng(k.V,'volt')||'V'),[has(k.n)?'n = '+xN(k.n):'',has(k.R1)?low('R_1')+' = '+eng(k.R1,'res'):''].filter(Boolean));M('I',k.I,'cur');M('R',k.R,'res');M('P',k.P,'pow');M('P_1',k.P1,'pow')}
 else if(id==='cell'&&/^two/.test(cfg.w)){const I=Math.max(k.I1||0,k.I2||0)||1,full=has(k.E)&&has(k.r),mx=full?Math.max(k.E,k.V1||0,k.V2||0,cfg.ch?k.E+I*1.25*k.r:0):Math.max(k.V1||0,k.V2||0,1),two=[[k.I1,k.V1],[k.I2,k.V2]].filter(q=>has(q[0])&&has(q[1]));P={w:640,h:400,o:graph(80,60,500,270,{X:I*1.25,Y:mx*1.15,yn:'V',xn:'I',h:full?[[k.E,'ε = '+eng(k.E,'volt')]]:[],c:full?[{f:i=>Math.max(0,cfg.ch?k.E+i*k.r:k.E-i*k.r),col:'--c-teal'}]:[],p:two.map((q,i)=>[q[0],q[1],bits(eng(q[0],'cur'),eng(q[1],'volt')),q[0]>I?-20:0,cfg.ch?-18:34,q[0]>.8*I?'end':'middle'])})};M('ε',k.E,'volt');M('r',k.r,'res')}
 else if(id==='cell'){X.real=true;X.im=k.I||0;X.rev=cfg.ch;const i=cfg.ch&&has(k.I)?-k.I:k.I;if(cfg.ch){X.leaf=()=>'src';X.name=()=>['','',''];P=loopPic(1,()=>i,i,battR(eng(k.E,'volt')||'ε',eng(k.r,'res')||'r'),[has(k.I)?'I = '+eng(k.I,'cur'):''].filter(Boolean));const m=70+30+150,y=CH/2+8;P.o=P.o.replace(resist(m,y,0),`<rect x="${m-60}" y="${y-26}" width="120" height="52" rx="10" fill="var(--surface)" stroke="var(--c-teal)" stroke-width="4"/>`+tx(m,y+8,eng(k.V,'volt')||'V','reading')+tx(m-76,y-16,'+','hot'))}else{X.leaf=()=>'lamp';X.pm=k.Pe||0;X.name=()=>[lab2('R',eng(k.R,'res')),bits(eng(k.V,'volt'),eng(k.P,'pow')),''];P=loopPic(1,()=>i,i,battR(eng(k.E,'volt')||'ε',eng(k.r,'res')||'r'),[has(k.I)?'I = '+eng(k.I,'cur'):''].filter(Boolean))}M('V',k.V,'volt');M('I',k.I,'cur');M('P_r',k.Pr,'pow');if(has(k.ef))X.M.push(['η',xN(k.ef)+' %'])}
 else if(id==='loop'){X.im=Math.max(...[1,2,3].map(b=>Math.abs(k['I'+b]||0)));const xs=[90,300,510],yT=40,yB=360,br=(x,b)=>{const bat=b<3,i=k['I'+b],up=bat;const d=up?`M${x} ${yB}V${yT}`:`M${x} ${yT}V${yB}`;return wr(d,i)+(bat?cellSym(x,265,eng(k['E'+b],'volt')||low('ε_'+b),k['E'+b]<0):'')+`<g transform="translate(${x} ${bat?150:200}) rotate(90)">${resist(0,0,0)}</g>`+tx(x+30,(bat?150:200)-8,low('R_'+b)+(has(k['R'+b])?' '+eng(k['R'+b],'res'):''),'','start')+tx(x+30,(bat?150:200)+22,has(i)?(Math.abs(i)<1e-12?'':up===i>0?'↑ ':'↓ ')+eng(Math.abs(i),'cur'):'','reading','start')};
  P={w:672,h:400,o:wr(`M${xs[0]} ${yT}H${xs[1]}`,k.I1)+wr(`M${xs[2]} ${yT}H${xs[1]}`,k.I2)+wr(`M${xs[1]} ${yB}H${xs[0]}`,k.I1)+wr(`M${xs[1]} ${yB}H${xs[2]}`,k.I2)+br(xs[0],1)+br(xs[2],2)+br(xs[1],3)+dot(xs[1],yT)+dot(xs[1],yB)};[1,2,3].forEach(b=>M('I_'+b,k['I'+b],'cur'));M('V',k.V,'volt')}
 else if(id==='wire'){const th=has(k.d)?Math.max(14,Math.min(64,20+14*Math.log10(k.d/1e-4))):36;P={w:640,h:300,o:`<path d="M80 ${150-th/2}H540a${th*.3} ${th/2} 0 0 1 0 ${th}H80z" fill="var(--c-ochre)" stroke="var(--ink)" stroke-width="3"/><ellipse cx="80" cy="150" rx="${th*.3}" ry="${th/2}" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><path class="axis" d="M80 ${190+th/2}H540M80 ${182+th/2}v16M540 ${182+th/2}v16"/>`+tx(310,222+th/2,has(k.L)?'L = '+(k.L>=1e3?xN(k.L/1e3)+' km':k.L>=1?xN(k.L)+' m':xN(k.L*100)+' cm'):'L','reading')+tx(80,110-th/2,has(k.d)?'d = '+xN(k.d*1e3)+' mm':has(k.A)?'A = '+xN(k.A*1e6)+' mm²':'','reading')+tx(400,110-th/2,has(k.R)?'R = '+eng(k.R,'res'):'','reading')};M('R',k.R,'res');if(has(k.A))X.M.push(['A',xN(k.A*1e6)+' mm²']);M('I',k.I,'cur');M('P',k.P,'pow')}
 else if(id==='cap'){X.cap=true;X.one=cfg.c==='one';X.once=true;X.im=has(k.Q)&&k.Q>0?1:0;const s=n=>X.one?'':nid(n);X.name=n=>[lab2(X.one?'C':'C_'+n,eng(k['C'+s(n)],'cap')),bits(eng(k['V'+s(n)],'volt'),eng(k['Q'+s(n)],'chg')),''];const q=n=>has(k['Q'+s(n)])&&k.Q?k['Q'+s(n)]/k.Q:undefined;P=loopPic(cfg.T,q,has(k.Q)?1:undefined,batt(eng(k.V,'volt')||'V'),X.one?[]:[has(k.C)?'C = '+eng(k.C,'cap'):'']);M('C',k.C,'cap');M('Q',k.Q,'chg');M('V',k.V,'volt');M('U',k.U,'en')}
 else if(id==='share'){X.cap=true;X.once=true;const dq=has(k.Q1)&&has(k.q1)?k.Q1-k.q1:0;X.im=Math.abs(dq);const ar_=(a,b,q)=>{const p=eng(a,q),r=eng(b,q);return p&&r?p+' → '+r:p||r};X.im=X.im||1;const c=(y,b,v,q)=>plates(320,y,q!==0,q<0)+tx(320,y-40,lab2('C_'+b,eng(k['C'+b],'cap')))+tx(320,y+52,ar_(v,k.V,'volt'),'reading')+tx(320,y+80,ar_(k['Q'+b],k['q'+b],'chg'),'reading');
  P={w:640,h:440,o:wr('M320 300H90V90H320',-dq)+wr('M320 90H550V300H320',-dq)+c(90,1,k.V1,k.q1===undefined?1:k.q1)+c(300,2,k.V2,k.q2===undefined?1:k.q2)};M('V_f',k.V,'volt');M('U_i',k.U1,'en');M('U_f',k.U2,'en');M('ΔU',k.W,'en')}
 else{const rc=id==='rc',con=cfg.w==='con',up=con||cfg.w==='up'||cfg.up,y=rc?'V':'i',m=rc?'E':'I0',q=rc?'volt':'cur',ms=rc?(up?'ε':'V_0'):'I_0',ys=rc?'V_C':'i',abs=con?has(k.V)&&has(k.t):has(k[m]),tk=con?has(k.t):has(k.T),n=has(k.n)?k.n:null;
  const W=640,top=170,g={x:80,y:236,w:510,h:190};X.im=1;X.fall=true;const sy=(x,yy)=>rc?plates(x,yy,true):`<g transform="translate(${x} ${yy})"><rect x="-46" y="-6" width="92" height="12" fill="var(--stage)"/><path d="M-46 0c0 -26 23 -26 23 0c0 -26 23 -26 23 0c0 -26 23 -26 23 0c0 -26 23 -26 23 0" fill="none" stroke="var(--c-teal)" stroke-width="4"/></g>`;
  const src=con||up,sg=rc&&!up?-1:1;let o=wr(`M90 100V34H550V146H90${con?'V121':src?'V108':'V100'}`,sg)+resist(230,34,0)+tx(230,78,rc?eng(k.R,'res')||'R':(has(k.r)&&k.r>0&&has(k.R)?eng(k.R,'res'):eng(k.Rt,'res')||'R'),'reading')+sy(420,34)+tx(420,rc?85:78,rc?eng(k.C,'cap')||'C':(eng(k.L,'ind')||'L')+(k.r>0?', '+eng(k.r,'res'):''),'reading')+(src?con?`<circle cx="90" cy="96" r="24" fill="var(--surface)" class="wire"/><path class="wire" d="M90 108V84M82 91l8 -8 8 8"/>`+tx(126,104,eng(k.I,'cur')||'I','reading','start'):cellSym(90,96,eng(k.E,'volt')||'ε'):'');
  if(con){const Tm=(tk?k.t:1)*1.25,Ym=(abs?k.V:1)*1.25;o+=graph(g.x,g.y,g.w,g.h,{X:Tm,Y:Ym*1.1,yn:low('V_C'),xn:'t',c:[{f:v=>v/Tm*Ym,col:'--c-teal'}],v:tk&&abs?[[k.t,k.V,eng(k.t,'etime')]]:[],p:tk&&abs?[[k.t,k.V,eng(k.V,'volt'),-14,-12,'end']]:[],move:true});X.dur=Tm;X.f=v=>v/Tm*Ym;X.show=v=>[tk?eng(v,'etime'):'',abs?eng(X.f(v),'volt'):'']}
  else{const Nm=Math.max(5,(n||0)*1.15),A=abs?k[m]:100,f=v=>A*(up?1-Math.exp(-v):Math.exp(-v)),lt=v=>tk?eng(v*k.T,'etime'):xN(v)+' τ',ly=v=>abs?eng(v,q):xN(v)+' %',close=n!==null&&Math.abs(n-1)<.9;o+=graph(g.x,g.y,g.w,g.h,{X:Nm,Y:A*1.15,yn:low(ys)+(abs?'':' %'),xn:'t',h:[[A,abs?low(ms)+' = '+eng(A,q):'100 %']],c:[{f,col:'--c-teal'}],v:[...(close?[]:[[1,f(1),tk?'τ = '+eng(k.T,'etime'):'τ']]),...(n!==null?[[n,f(n),lt(n)]]:[])],p:n!==null?[[n,f(n),ly(f(n)),n>Nm*.75?-14:14,up?28:-8,n>Nm*.75?'end':'start']]:[],move:true});X.dur=Nm;X.f=f;X.show=v=>[lt(v),ly(f(v))]}
  P={w:W,h:488,o:`<g transform="translate(0 14)">${o}</g>`};if(!con)M('τ',k.T,'etime');M(rc?'V_C':'i',k[y],q);if(rc&&!con)M('i',k.i,'cur');M('U',k.U,'en');M('t',k.t,'etime')}
 X.P=P;return X}
/* one still picture; the graphs of RC and RL also have a point that runs along the curve */
function draw(){const h=$('#p-ex'),s=h&&h.querySelector('.apparatus');if(!s||!XF)return;const P=XF.P,wide=innerWidth>=860,w=wide?Math.max(P.w,620):P.w,hh=wide?Math.max(P.h,380):P.h;s.setAttribute('viewBox',`${(P.w-w)/2} ${(P.h-hh)/2} ${w} ${hh}`);s.innerHTML=P.o;s.style.setProperty('--ex-ratio',(P.w/P.h).toFixed(3));{const sc=wide?0:s.clientWidth/w;s.style.setProperty('--ex-font',(sc&&22*sc<13.5?13.5/sc:22).toFixed(1)+'px')}
 h.querySelector('.meters').innerHTML=XF.M.slice(0,wide?5:4).map(([a,b])=>`<div class="meter"><dt><bdi dir="ltr">${String(a).replace(/_(\w+)/,'<sub>$1</sub>')}</bdi></dt><dd><bdi dir="ltr">${b}</bdi></dd></div>`).join('');place(clock)}
const RUN=6;   // seconds for one run of the graph
function place(c){const s=$('#p-ex'),r=s&&s.querySelector('.runner');if(!r||!XF.at)return;const v=Math.min(1,c/RUN)*XF.dur,p=XF.at(v),w=XF.show(v);r.setAttribute('cx',p[0]);r.setAttribute('cy',p[1]);const o=s.querySelector('.ex-live');if(o)o.innerHTML=w.some(Boolean)?`<bdi dir="ltr">${w.filter(Boolean).join(' · ')}</bdi>`:'';s.querySelectorAll('.flow').forEach(f=>{const d=XF.cfg.w==='con'?1:XF.id==='rl'&&XF.cfg.up?1-Math.exp(-v):Math.exp(-v);f.style.opacity=d.toFixed(2)})}
function tick(n){anim=0;if(!on||!XF||!XF.at)return;if(!paused)clock+=Math.min(.1,(n-t0)/1e3);t0=n;place(clock);if(clock<RUN)anim=requestAnimationFrame(tick)}
let on=false;function run(){clock=reduced.matches?RUN:0;const s=$('#p-ex').querySelector('.ex-live');if(s)s.innerHTML='';draw();cancelAnimationFrame(anim);anim=0;t0=performance.now();if(XF&&XF.at)anim=requestAnimationFrame(tick)}
const kit=SolveKit.create({id:'pw',kinds:EXK,onIdle(kind,sols,K){if(!sols.length)return;exScene(kind,sols,K);clock=RUN;if(on)draw()},onSolve(kind,sols,K){exScene(kind,sols,K);run()},onWatch(){run();if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'})}});
return {kit,hide(){on=false;cancelAnimationFrame(anim);anim=0},show(){on=true;const area=host(),help=area.querySelector('.panel > .lg-help');area.dir=lang==='ar'?'rtl':'ltr';area.lang=lang;
 area.innerHTML=`<div class="play"><div class="scene"><h2>${tr('Your circuit','دائرتك')} <span class="ex-live"></span></h2><svg class="apparatus" role="img" aria-label="${tr('Drawing of your circuit','رسم دائرتك')}" dir="ltr"></svg><dl class="meters"></dl></div>
 <div class="transport">${reduced.matches?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}${button('language',tr('العربية','English'))}</div></div><aside class="panel"></aside>`;
 kit.render(area.querySelector('.panel'),lang);if(help)area.querySelector('.panel').prepend(help);draw()}}})();

function drawAll(){
 circuitBench.detach();
 EXL.hide();
 if(tab==='ex'){EXL.show();return}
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
 else if(tab==='ex')EXL.kit.example();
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
