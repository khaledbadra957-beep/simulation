// Numerical string model copied from wave-speed-lab.html on acbb40c.
(()=>{
const TAU=Math.PI*2, MU=2.5, LEN=8;
const TENS=[10,22.5,40,62.5,90];
class Str{
 constructor(n=160){this.n=n;this.y=new Float64Array(n+1);this.p=new Float64Array(n+1);this.q=new Float64Array(n+1);this.r2=new Float64Array(n+1).fill(1);this.mu=MU;this.mu2=null;this.rk='';this.ti=2;this.end='none';this.mode='osc';
  this.amp=.2;this.f=1;this.pw=.5;this.damp=0;this.t=0;this.acc=0;this.pulseAt=null;this.hand=0;this.handT=0;this.steps=0;this.arrived=null;this.watch=null}
 get v(){return Math.sqrt(TENS[this.ti]/this.mu)}                           // speed on the first (driven) rope
 get v2(){return this.mu2?Math.sqrt(TENS[this.ti]/this.mu2):this.v}           // speed on the second rope, if one is joined at the middle
 get vmax(){return Math.max(this.v,this.v2)} get dt(){return LEN/this.n/this.vmax}
 /* r² = (v_i Δt / Δx)² at each bead. One rope: r = 1 everywhere, which is exact. Two ropes: Δt is set by the faster rope,
    and the slower one has r < 1. Same tension, so at the knot the wave is partly reflected and partly carried on. */
 ropes(){const k=this.mu+'|'+this.mu2+'|'+this.ti;if(k===this.rk)return;this.rk=k;const n=this.n,j=n>>1,vm=this.vmax;
  for(let i=0;i<=n;i++){const mu=!this.mu2||i<j?this.mu:i>j?this.mu2:(this.mu+this.mu2)/2;this.r2[i]=TENS[this.ti]/mu/(vm*vm)}}
 reset(){this.y.fill(0);this.p.fill(0);this.t=0;this.acc=0;this.pulseAt=null;this.steps=0;this.arrived=null;this.hand=0;this.handT=0}
 drive(t){if(this.mode==='osc')return this.amp*Math.sin(TAU*this.f*t);
  if(this.mode==='pulse'){if(this.pulseAt===null)return 0;const s=t-this.pulseAt;return s>=0&&s<=this.pw?this.amp*Math.sin(Math.PI*s/this.pw):0}
  this.hand+= (this.handT-this.hand)*.35;return this.hand}
 step(){this.ropes();const n=this.n,y=this.y,p=this.p,q=this.q,r2=this.r2,dt=this.dt,b=this.damp*1.2*dt/2;this.t+=dt;this.steps++;
  q[0]=this.drive(this.t);for(let i=1;i<n;i++)q[i]=(2*y[i]-(1-b)*p[i]+r2[i]*(y[i+1]-2*y[i]+y[i-1]))/(1+b);
  const rn=Math.sqrt(r2[n]);q[n]=this.end==='fixed'?0:this.end==='loose'?q[n-1]:y[n-1]+(rn-1)/(rn+1)*(q[n-1]-y[n]);   // no end: the wave leaves (exact when r = 1)
  this.p=y;this.y=q;this.q=p;
  if(this.arrived===null&&this.pulseAt!==null&&Math.abs(this.y[n-1])>1e-7)this.arrived=this.t-this.pulseAt}
 advance(sec){this.acc+=sec;let k=0;const dt=this.dt;while(this.acc>=dt&&k<600){this.step();this.acc-=dt;k++}if(k>=600)this.acc=0}
 at(i){const f=Math.min(1,this.acc/this.dt);return this.p[i]+(this.y[i]-this.p[i])*f}
 pulse(){this.pulseAt=this.t+this.dt;this.arrived=null}
}

// Same model and initial conditions as the String lab; the display samples its actual beads.
const string = new Str(), canvas = document.querySelector('#rope'), ctx = canvas.getContext('2d');
const media = matchMedia('(prefers-reduced-motion:reduce)'), pause = document.querySelector('#motion');
let playing = !media.matches, visible = true, frame = 0, last = 0;
function settle() { string.reset(); string.advance(LEN/string.v + 1/string.f); }
function draw() {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || !h) return;
  const dpr=Math.min(devicePixelRatio,1.5);
  if (canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const css=getComputedStyle(document.documentElement),color=k=>css.getPropertyValue('--'+k).trim();
  const x0=36, span=w-62, mid=h*.49, scale=h/(string.amp*4.5);
  const px=i=>x0+span*i/string.n, py=i=>mid-scale*string.at(i);
  function line(x,y,X,Y,col,width=1){ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
  for(let i=0;i<=LEN;i++){const x=x0+span*i/LEN;line(x,15,x,h-36,color('line'));if(i%2===0){ctx.fillStyle=color('muted');ctx.textAlign='center';ctx.direction='ltr';ctx.font='13px '+color('data');ctx.fillText(i+' m',x,h-12)}}
  line(x0,mid,w-24,mid,color('border-strong'));line(x0,mid-scale*string.amp,x0,mid+scale*string.amp,color('border-strong'),5);
  ctx.beginPath();ctx.strokeStyle=color('accent');ctx.lineWidth=3;for(let i=0;i<=string.n;i++)i?ctx.lineTo(px(i),py(i)):ctx.moveTo(px(i),py(i));ctx.stroke();
  for(let i=0;i<=string.n;i+=4){ctx.beginPath();ctx.fillStyle=color(i===0?'orange-graphic':'accent');ctx.arc(px(i),py(i),i===0?7:3,0,TAU);ctx.fill()}
}
function wavelength(){document.querySelector('#wavelength').textContent='λ = '+(string.v/string.f).toFixed(2)+' m'}
function label(){pause.textContent=playing?T('Pause','إيقاف مؤقت'):T('Play','تشغيل');pause.setAttribute('aria-pressed',String(!playing))}
function run(ts){frame=0;if(!playing||!visible||document.hidden)return;string.advance(last?Math.min(.05,(ts-last)/1000):0);last=ts;draw();frame=requestAnimationFrame(run)}
function start(){cancelAnimationFrame(frame);last=0;if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(run);label()}
pause.onclick=()=>{playing=!playing;start()};
for(const b of document.querySelectorAll('[data-hz]'))b.onclick=()=>{string.f=Number(b.dataset.hz);wavelength();if(!playing)settle();for(const c of document.querySelectorAll('[data-hz]'))c.setAttribute('aria-pressed',String(c===b));draw()};
media.addEventListener('change',()=>{playing=!media.matches;start()});document.addEventListener('visibilitychange',start);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas);
new ResizeObserver(draw).observe(canvas);new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',draw);
document.addEventListener('site-lang',label);settle();wavelength();draw();start();


})();
