// Paint the scenery at a low, viewport-dependent resolution. No continuous render loop.
(()=>{
 const canvas=document.querySelector('.scenery');
 const hero=canvas.parentElement;
 const ctx=canvas.getContext('2d');
 function paint(){
  const dark=document.documentElement.dataset.theme==='dark';
  const narrow=innerWidth<=720;
  const unit=Math.max(3,Math.round(hero.offsetWidth/395));
  const w=canvas.width=Math.ceil(hero.offsetWidth/unit),h=canvas.height=Math.ceil(hero.offsetHeight/unit);
  let seed=375;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const rect=(x,y,a,b,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
  const sky=ctx.createLinearGradient(0,0,0,h);
  const colors=dark?['#0b1029','#22225c','#5946a1','#ee8293']:['#9bccff','#c5eaff','#fff3d6','#ffcf99'];
  [0,.45,.72,.9].forEach((v,i)=>sky.addColorStop(v,colors[i]));
  rect(0,0,w,h,sky);
  const horizon=Math.floor(h*.89);
  const right=w*.925;
  if(dark)for(let i=0;i<w*.63;i++){
   const x=Math.floor(w*rnd()),y=Math.floor(h*.71*rnd());
   rect(x,y,1,1,i%4?'#ffffff80':'#fff5bf');
   if(i%21===0){rect(x-1,y,3,1,'#ffec9e');rect(x,y-1,1,3,'#ffec9e')}
  }
  const disc=(x,y,r,color)=>{
   for(let j=-r;j<=r;j++){
    const a=Math.round(Math.sqrt(r*r-j*j));
    rect(x-a,y+j,2*a+1,1,color)
   }
  };
  const radius=Math.max(5,Math.min(15,Math.round(w*.035))),cy=h*(narrow?.54:.18);
  disc(right,cy,radius+4,'#fff5ba22');disc(right,cy,radius+2,'#fff8c536');
  disc(right,cy,radius,dark?'#fff6c1':'#fff9bf');
  if(dark)disc(right+radius*.48,cy-radius*.33,radius-2,'#171c47');
  for(let i=0;i<15;i++){
   const x=Math.round(rnd()*w),y=Math.round(h*(.06+rnd()*.62));
   const cloud=dark?'#c2b5ff29':'#ffffffbd';
   const size=Math.ceil(rnd()*3);
   rect(x-5,y,11*size,2,cloud);
   rect(x,y-2,7*size,2,cloud);rect(x+3,y-4,4*size,2,cloud);
   rect(x+5,y-5,2*size,1,cloud);rect(x+7,y+3,7*size,1,cloud)
  }
  const depth=Math.min(h*(narrow?.33:.55),w*.66);
  function pine(x,y,size,c){
   rect(x,y-size,1,size,c);
   for(let j=2;j<size-1;j++){
    const a=Math.floor((j+(j%5)-1)*.22);
    rect(x-a,y-size+j,2*a+1,1,c);
   }
  }
  const mountains=dark?['#7962ad','#544896','#353576','#202758','#111936']:['#b2bcdf','#8eadd6','#558cc0','#30799b','#145375'];
  for(let k=0;k<5;k++){
   let offset=0;
   for(let x=0;x<w;x++){
    const u=x/w;
    offset=offset*.89+rnd()*2-1;
    const peak=Math.abs(Math.sin(u*10+k*2.4))*.32 + Math.abs(Math.sin(u*23+k))*.12;
    const amp=.58+Math.abs(u-.55)*.9;
    const y=Math.round(horizon-depth*(1-k*.19)*amp*(.42+peak)+offset);
    rect(x,y,1,horizon-y+1,mountains[k]);
    if(k>=3&&rnd()>.6)pine(x,y+2,Math.floor(rnd()*6)+4,mountains[k]);
   }
  }
  rect(0,horizon,w,h-horizon,dark?'#353477':'#469dc4');
  for(let i=0;i<Math.floor(w*(h-horizon)/18);i++){
    const x=rnd()*w;
    rect(x,horizon+rnd()*(h-horizon),1+rnd()*8,1,rnd()>.45?'#ffe8bb66':'#15296744');
  }
  for(let x=0;x<w;x++){
   const u=x/w;
   const y=h-Math.floor(depth*(Math.max(0,.18-u)*.85+Math.max(0,u-.74)*.9)+2+Math.sin(u*17));
   const col=dark?'#0c112a':'#133e5d';
   rect(x,y,1,h-y,col);
   if((u<.14||u>.81)&&rnd()>.57)pine(x,y+3,Math.floor((.03+rnd()*.18)*depth),col)
  }
 }
 new ResizeObserver(paint).observe(hero);
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 paint();
})();
