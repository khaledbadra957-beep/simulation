/* Primary controls for the two mechanics labs. The inputs remain sim-kit's native controls. */
window.MechanicsBench = {
 mount(host,spec,options){
  const kit=SimKit.mount(host,spec);
  if(!options)return kit;
  const scene=kit.el,play=scene.parentElement,panel=host.querySelector('.panel');
  const dock=document.createElement('section'),fields=document.createElement('div'),actions=document.createElement('div');
  dock.className='mechanics-dock';fields.className='mechanics-fields';actions.className='mechanics-actions';
  const prompt=document.createElement('div'),meter=document.createElement('output');
  prompt.className='mechanics-prompt';meter.className='mechanics-meter';
  meter.setAttribute('aria-live','off');dock.append(prompt,fields,actions,meter);scene.after(dock);
  function change(id,value){
   const input=fields.querySelector('#sk-'+spec.id+'-'+id);
   input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  let drawGauge,positionHandle;
  if(options.gauge){
   const cv=document.createElement('canvas');cv.width=330;cv.height=144;cv.className='tilt-gauge';
   cv.setAttribute('aria-hidden','true');prompt.after(cv);
   const ctx=cv.getContext('2d'),ox=24,oy=121,r=142;
   function point(deg,len){const rad=deg*Math.PI/180;return [ox+len*Math.cos(rad),oy-len*Math.sin(rad)]}
   function line(a,b,colour,width){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
   drawGauge=()=>{
    const angle=kit.P.angle,slip=kit.state.firstAngle;
    ctx.clearRect(0,0,330,144);ctx.direction='ltr';ctx.font='bold 17px system-ui,"Segoe UI",Tahoma,sans-serif';ctx.fillStyle='#d6ebed';
    for(let d=0;d<=50;d+=5){line(point(d,r-8),point(d,r),d%10?'#597d86':'#aec8cd',2);if(d%20===0)ctx.fillText(d+'°',...point(d,r+7))}
    line([ox,oy],point(0,r-15),'#728f98',2);
    if(slip!=null)line(point(slip,r-30),point(slip,r+2),'#ffc45f',4);
    const end=point(angle,r-15);line([ox,oy],end,'#71dbc9',7);ctx.beginPath();ctx.arc(...end,10,0,2*Math.PI);ctx.fillStyle='#c2fff2';ctx.fill();
    ctx.fillStyle='#f2faf9';ctx.font='bold 27px system-ui';ctx.fillText(angle.toFixed(1)+'°',231,93)
   };
   function tilt(e){const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*330/b.width,y=(e.clientY-b.top)*144/b.height;
    change('angle',Math.max(0,Math.min(50,Math.round(Math.atan2(oy-y,x-ox)*360/Math.PI)/2)));drawGauge()}
   const handle=document.createElement('span');handle.className='board-handle';handle.textContent='↕';handle.setAttribute('aria-hidden','true');scene.append(handle);
   let drag=null;
   positionHandle=()=>{
    const guide=options.guide(kit,scene.clientWidth,scene.clientHeight);
    handle.hidden=kit.camMode==='ride'||!guide||guide.x<0||guide.x>scene.clientWidth||guide.y<0||guide.y>scene.clientHeight;
    if(guide){handle.style.left=guide.x+'px';handle.style.top=Math.min(scene.clientHeight-24,guide.y+30)+'px'}
   };
   handle.onpointerdown=e=>{
    e.stopPropagation();e.preventDefault();
    drag={y:e.clientY,angle:kit.P.angle};handle.setPointerCapture(e.pointerId)
   };
   handle.onpointermove=e=>{
    if(!drag)return;
    const delta=(drag.y-e.clientY)*50/Math.max(120,scene.clientHeight*.65);
    change('angle',Math.min(50,Math.max(0,Math.round((drag.angle+delta)*2)/2)))
   };
   handle.onlostpointercapture=()=>{drag=null};
   cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);tilt(e)};
   cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))tilt(e)};
  }
  const originalSync=spec.module.sync;
  spec.module.sync=(s,p,set)=>{
   if(originalSync)originalSync(s,p,set);
   if(positionHandle)positionHandle();
   if(drawGauge){const value=p.angle+'/'+s.firstAngle;if(dock.dataset.angle!==value){drawGauge();dock.dataset.angle=value}}
   if(options.observe){
    const text=options.observe(s,p,panel.lang);if(meter.textContent!==text)meter.textContent=text;
   }
  };
  function layout(){
   // Only a rebuilt panel contains the original inputs. Keep the dock on unrelated mutations.
   if(!options.fields.some(id=>panel.querySelector('#sk-'+spec.id+'-'+id)))return;
   fields.replaceChildren();actions.replaceChildren();dock.lang=panel.lang;dock.dir=panel.dir;
   prompt.replaceChildren(...panel.querySelectorAll('.sk-cap,.sk-capt'));
   const ar=panel.lang==='ar';
   for(const id of options.fields){const input=panel.querySelector('#sk-'+spec.id+'-'+id);if(input)fields.append(input.closest('.field'))}
   const other=panel.querySelector('.field');
   if(other){
    const group=other.closest('.group'),details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=ar?'إعدادات التجربة':'Experiment settings';
    details.append(summary,...group.querySelectorAll('.field'));group.replaceChildren(details)
   }else{
    const controls=panel.querySelector('.group:nth-child(2)');if(controls)controls.hidden=true
   }
   for(const item of options.buttons||[]){
    const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=ar?item.ar:item.en;
    b.onclick=()=>{const value=typeof item.value==='function'?item.value(kit.P):item.value;change(item.id,value)};
    actions.append(b)
   }
   if(drawGauge)drawGauge()
  }
  layout();new MutationObserver(layout).observe(panel,{childList:true});
  // Replay a guided scene with its full preset. In free exploration Restart retains the chosen settings.
  const again=document.createElement('button');again.type='button';again.className='btn mechanics-replay';
  const restart=play.querySelector('.transport').children[1];restart.after(again);
  function replayUI(){
   const dot=panel.querySelector('.sk-dots [aria-current=true]');
   again.hidden=!dot;restart.hidden=!!dot;again.textContent=panel.lang==='ar'?'أعد المشهد':'Replay scene'
  }
  again.onclick=()=>{const dots=Array.from(panel.querySelectorAll('.sk-dots button'));const i=dots.findIndex(d=>d.getAttribute('aria-current')==='true');if(i>=0)kit.goBeat(i)};
  replayUI();new MutationObserver(replayUI).observe(panel,{attributes:true,attributeFilter:['aria-current','lang'],subtree:true,childList:false});
  // At phone widths keep the same live diagrams in a strip, clear of the apparatus.
  const hud=scene.querySelector('.sk-hud'),strip=document.createElement('div');strip.className='mechanics-plots';play.querySelector('.transport').after(strip);
  function fit(){if(!hud||!scene.clientWidth)return;
   if(scene.clientWidth<640){if(hud.parentNode!==strip)strip.append(hud);hud.style.height=scene.clientHeight+'px';strip.style.height=(35+Math.min(118,scene.clientHeight*.32))+'px'}
   else{if(hud.parentNode!==scene)scene.append(hud);hud.style.height='100%'}
  }
  new ResizeObserver(fit).observe(scene);fit();return kit
 }
};
