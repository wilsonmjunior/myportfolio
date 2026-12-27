const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const targets = document.querySelectorAll('.section h2, .card, .experience, .education, .contact');
const animations = new Set();

function enter(element, offset = 16, duration = 420) {
  const animation = element.animate(
    [{ opacity: .72, translate: '0 ' + offset + 'px' }, { opacity: 1, translate: '0 0' }],
    { duration, easing: 'cubic-bezier(.2,.65,.3,1)' },
  );
  animations.add(animation);
  animation.addEventListener('finish', () => animations.delete(animation), { once: true });
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    if (!reducedMotion.matches) enter(entry.target);
  }
}, { threshold: .12 });

function syncMotion() {
  if (reducedMotion.matches) {
    observer.disconnect();
    for (const animation of animations) animation.cancel();
    animations.clear();
    return;
  }

  for (const target of targets) {
    if (target.getBoundingClientRect().top >= innerHeight) observer.observe(target);
  }
}

if (!reducedMotion.matches && scrollY < 40) enter(document.querySelector('.intro'), 12, 560);
reducedMotion.addEventListener('change', syncMotion);
syncMotion();
const consoleButton=document.querySelector('.machine');
// Rounded cross sections share the front panel's outline as the case tilts.
const shell=consoleButton.querySelector('.shell');
for(let n=30;n>0;n--){
  const slice=document.createElement('i');
  const bevel=Math.max(0,n-25);
  slice.style.transform='translateZ('+(-n*.53)+'em)';
  slice.style.inset=(bevel*bevel*.05)+'em';
  slice.style.setProperty('--shade', n===10 || n===11 ? 46 : n===9 ? 96 : 82-n*.52-bevel*2);
  shell.append(slice);
}
consoleButton.onclick=()=>{
  consoleButton.setAttribute('aria-pressed',consoleButton.getAttribute('aria-pressed')!=='true');
  if(!reducedMotion.matches)consoleButton.querySelector('.screen').animate([
    {transform:'scaleY(.05)',filter:'brightness(3)'},{transform:'scaleY(1)',filter:'brightness(1)'}
  ],{duration:320,easing:'ease-out'});
};
const stage=consoleButton.parentElement;
stage.onpointermove=e=>{
  if(reducedMotion.matches||e.pointerType!=='mouse')return;
  const r=stage.getBoundingClientRect();
  consoleButton.style.setProperty('--x',(0.5-(e.clientY-r.top)/r.height)*10+'deg');
  consoleButton.style.setProperty('--y',((e.clientX-r.left)/r.width-.5)*16+'deg');
};
stage.onpointerleave=()=>consoleButton.removeAttribute('style');
consoleButton.addEventListener('click',()=>{
  if(reducedMotion.matches)return;
  const colors=['#ff5046','#ffbe16','#21b56e','#3455fe'];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    const pixel=document.createElement('i');
    pixel.style.cssText='position:absolute;pointer-events:none;width:1.45%;aspect-ratio:1;background:'+colors[i%4];
    stage.append(pixel);
    const radial=r=>'translate('+Math.cos(a)*r+'cqw,'+Math.sin(a)*r+'cqw)';
    pixel.animate([{transform:radial(28),opacity:0},{opacity:1,offset:.2},{transform:radial(44+i%3*3)+' rotate(90deg) scale(.4)',opacity:0}],{duration:650, easing:'ease-out'}).onfinish=()=>pixel.remove();
  }
});

const themeButton = document.querySelector('.theme');
function applyTheme() {
  const theme = currentTheme();
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Ativar tema claro' : 'Ativar tema escuro';
  consoleButton.setAttribute('aria-pressed', String(dark));
}
themeButton.addEventListener('click', () => {
  chosenTheme = currentTheme() === 'light' ? 'dark' : 'light';
  applyTheme();
  try { localStorage.setItem('wm-theme', chosenTheme); } catch {}
});
systemDark.addEventListener('change', () => { if (!chosenTheme) applyTheme(); });
applyTheme();

// Measure each node in the local coordinate system so the graph follows reflow.
const timeline = document.querySelector('.timeline');
const routes = timeline.querySelector('.routes');
const replay = document.querySelector('.replay');
const stops = [...timeline.querySelectorAll('.milestone')].map(row => ({
  row, station: row.querySelector('.station'), job: row.querySelector('.job'),
  paths: []
}));
const graphMotion = new Set();
const toggleGraph = document.querySelector('.graph-toggle');
let pausedByUser = false;
let visibleGraph = false;
function syncPlayback() {
  const playing = visibleGraph && !document.hidden && !pausedByUser && !reducedMotion.matches;
  for (const animation of graphMotion) {
    if (playing) animation.play();
    else animation.pause();
  }
}
function animateGraph() {
  if (reducedMotion.matches) return;
  const duration = 6000;
  function loop(element, frames) {
    const animation = element.animate(frames, {duration, iterations:Infinity});
    graphMotion.add(animation);
  }
  stops.forEach((stop,i)=>{
    const t = i * .72 / Math.max(1, stops.length - 1);
    const arrival = t + .085;
    for (const path of stop.paths) {
      loop(path, [
        {strokeDashoffset:1,opacity:1,offset:0},
        {strokeDashoffset:1,opacity:1,offset:t},
        {strokeDashoffset:0,opacity:1,offset:arrival},
        {strokeDashoffset:0,opacity:1,offset:.88},
        {strokeDashoffset:0,opacity:0,offset:1}
      ]);
    }
    loop(stop.station.querySelector("svg"),[
      {transform:'translateY(0)',offset:0},{transform:'translateY(0)',offset:arrival-.025,easing:'steps(4)'},
      {transform:'translateY(-8px)',offset:arrival+.015,easing:'steps(4)'},
      {transform:'translateY(0)',offset:arrival+.08},{transform:'translateY(0)',offset:1}
    ]);
    const rest = "0 4px var(--edge)";
    loop(stop.job,[
      {boxShadow:rest,offset:0},{boxShadow:rest,offset:arrival},
      {boxShadow:rest+', 0 0 0 2px '+getComputedStyle(stop.row).getPropertyValue('--node'),offset:arrival+.04},
      {boxShadow:rest,offset:arrival+.16},{boxShadow:rest,offset:1}
    ]);
  });
  syncPlayback();
}
function drawGraph() {
  graphMotion.forEach(a=>a.cancel());
  graphMotion.clear();
  routes.replaceChildren();
  const origin = timeline.getBoundingClientRect();
  const points = stops.map(stop=>{
    stop.paths = [];
    const r=stop.station.getBoundingClientRect();
    return {x:r.left+r.width/2-origin.left,y:r.top+r.height/2-origin.top};
  });
  function line(stop,d,color) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    path.setAttribute('pathLength','1');
    path.setAttribute('stroke',color);
    path.setAttribute('stroke-dasharray','1 1');
    const base = path.cloneNode();
    base.setAttribute('stroke','var(--line)');

    routes.append(base,path);
    stop.paths.push(path);
  }
  stops.forEach((stop,i)=>{
    const {x,y}=points[i], main=points[0].x;
    const prev=points[i-1];
    const color=getComputedStyle(stop.row).getPropertyValue('--node').trim();
    if (getComputedStyle(timeline).display==='grid') {
      const box=stop.job.getBoundingClientRect();
      if(i===4){
        const edge=origin.width-5;
        const split=points[2];
        line(stop,'M'+split.x+' '+split.y+'H'+(edge-20)+'q20 0 20 20V'+(y-20)+'q0 20 -20 20H'+x,'var(--violet)');
        line(stop,'M'+prev.x+' '+prev.y+'H'+(edge-70)+'q40 0 70 25','#efaa18');
      } else if(i===3){
        line(stop,'M'+prev.x+' '+prev.y+'Q'+(prev.x+42)+' '+y+' '+(prev.x+100)+' '+y+'H'+x,'#efaa18');
      } else if(prev){
        line(stop,'M'+prev.x+' '+prev.y+'L'+x+' '+y,'var(--violet)');
      }
      line(stop,'M'+x+' '+y+'V'+(box.top-origin.top),color);
      return;
    }
    if (i) {
      line(stop,'M'+main+' '+prev.y+'V'+y,'var(--violet)');
      if(x!==main || prev.x!==main){
        const mid=(prev.y+y)/2;
        line(stop,'M'+prev.x+' '+prev.y+' C'+prev.x+' '+mid+' '+x+' '+mid+' '+x+' '+y,'#efaa18');
      }
    }
    const box=stop.job.getBoundingClientRect();
    const end=box.left-origin.left>x ? box.left-origin.left : box.right-origin.left;
    line(stop,'M'+x+' '+y+'H'+end,color);
  });
  animateGraph();
}
function setPaused(paused) {
  pausedByUser = paused;
  toggleGraph.querySelector('span').textContent = paused ? 'Continuar' : 'Pausar';
  toggleGraph.querySelector('path').setAttribute('d',paused ? 'M3 1h2v1h2v2h3v2h3v1h2v2h-2v1h-3v2H7v2H5v1H3z' : 'M3 2h4v12H3zM9 2h4v12H9z');
  syncPlayback();
}
new IntersectionObserver(([entry])=>{
  visibleGraph=entry.isIntersecting;
  syncPlayback();
}).observe(timeline);
new ResizeObserver(drawGraph).observe(timeline);
document.addEventListener('visibilitychange',syncPlayback);
reducedMotion.addEventListener('change',drawGraph);
toggleGraph.hidden=replay.hidden=false;
toggleGraph.addEventListener('click',()=>setPaused(!pausedByUser));
replay.addEventListener('click',()=>{
  graphMotion.forEach(a=>a.currentTime=0);
  setPaused(false);
});

const cvPicker=document.querySelector('.cv-picker');
document.addEventListener('click',event=>{
  if(!cvPicker.contains(event.target)||event.target.closest('a'))cvPicker.open=false;
});
cvPicker.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    cvPicker.open=false;
    cvPicker.querySelector('summary').focus();
  }
});
cvPicker.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!cvPicker.contains(event.relatedTarget))cvPicker.open=false;
});
