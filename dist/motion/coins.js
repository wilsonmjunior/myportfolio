(()=>{
const coin='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#3e2639" d="M5 0h6v1h2v2h1v2h1v6h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V5h1V3h1V1h2Z"/><path fill="#f18b11" d="M5 1h6v1h2v3h1v6h-1v2h-2v2H5v-2H3v-2H2V5h1V3h2z"/><path fill="#ffda27" d="M5 1h6v2h1v2h1v6h-2v2H5v-2H3V5h1V3h1Z"/><path fill="#fff7a4" d="M5 2h5v1H6v2H4V3h1zM3 5h1v4H3zM9 5h1v6H9z"/><path fill="#bd5c09" d="M6 5h1V4h2v7H8v1H6z"/><path fill="#ffac0d" d="M7 5h1v6H7z"/></svg>';
const trophy='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#422338" d="M3 0h10v2h3v5h-2v2h-3v2H9v1h4v4H3v-4h4v-1H5V9H2V7H0V2h3Z"/><path fill="#ffae18" d="M4 1h8v6h-1v2H9v1H7V9H5V7H4zM1 3h2v1H2v2h2v2H3V7H1zm12 0h2v4h-2v1h-1V6h2V4h-1zM7 10h2v3H7zM4 13h8v2H4z"/><path fill="#ffdf36" d="M4 1h7v6H9v2H6V7H4z"/><path fill="#fff" d="M5 2h4v1H6v3H5z"/></svg>';
const tick='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" d="M1 7h3v2h2V7h2V5h2V3h2V1h3v4h-2v2h-2v2H9v2H7v2H4v-2H2V9H1z"/></svg>';
const inventory=document.querySelector('.inventory');
const sets=[];
function updateScore(){
 const items=sets.flat();
 const left=items.filter(item=>item.getAttribute('aria-disabled')==='false');
 inventory.innerHTML=(left.length?coin:trophy)+'<span>'+(items.length-left.length)+' / '+items.length+'</span>';
 inventory.title=left.length?'Ir para a próxima moeda':'Ver conquistas';
 inventory.setAttribute('aria-label', (items.length-left.length)+' de '+items.length+' moedas. '+inventory.title);
 inventory.hidden=false;
 inventory.onclick=()=>{
   const next=left.find(item=>item.getBoundingClientRect().top>100)||left[0]||document.querySelector('.quest.complete button');
   next.scrollIntoView({block:'center'});
   next.focus({preventScroll:true});
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)next.animate([{scale:1},{scale:1.28},{scale:1}],{delay:450,duration:500});
 };
}
for(const [id,selector] of [['projetos','.card-body'],['experiencia','.job']]){
 const section=document.getElementById(id);
 const cards=[...section.querySelectorAll(selector)];
 const panel=document.createElement('div');
 panel.className='quest';
 panel.innerHTML='<span class="score"></span><div class="meter" aria-hidden="true">'+cards.map(()=>'<i></i>').join('')+'</div><span class="hint" role="status"></span><button type="button" hidden>Jogar de novo</button>';
 section.querySelector(id==='projetos'?'h2':'.timeline-heading').after(panel);
 const key='wm-coins-'+id;
 let won=new Set();
 try{won=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 const names=cards.map(c=>c.querySelector('h3').textContent);
 const controls=cards.map((card,i)=>{
   const button=document.createElement('button');
   button.type='button';
   button.className='collect';
   button.onclick=()=>{
     if(won.has(names[i]))return;
     won.add(names[i]);
     paint();
     if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
       const pop=document.createElement('span');
       pop.className='points';pop.textContent=won.size+' / '+cards.length;
       pop.setAttribute('aria-hidden','true');
       card.append(pop);
       pop.animate([{transform:'translateY(0)'},{transform:'translateY(-32px)',opacity:1,offset:.7},{transform:'translateY(-48px)',opacity:0}],{duration:950}).onfinish=()=>pop.remove();
     }
   };
   card.prepend(button);
   if(id==='experiencia'){
     const stage=document.createElement('span');
     stage.className='level';stage.textContent='Fase '+(i+1);
     card.querySelector('.period').prepend(stage);
   }
   return button;
 });
 function paint(){
   const n=names.filter(name=>won.has(name)).length;
   const complete=n===cards.length;
   panel.querySelector('.score').innerHTML=(complete?trophy:coin)+n+' / '+cards.length;
   panel.querySelector('.hint').textContent=complete?(id==='projetos'?'Projetos completos!':'Todas as fases completas!'):n===0?'Toque nas moedas para coletar':(cards.length-n===1?'Falta uma moeda':'Faltam '+(cards.length-n)+' moedas');
   panel.querySelector('button').hidden=!complete;
   panel.classList.toggle('complete',complete);
   controls.forEach((button,i)=>{
     const collected=won.has(names[i]);
     const label=(collected?'Moeda coletada em ':'Coletar moeda de ')+names[i];
     button.setAttribute('aria-label',label);button.title=label;
     button.setAttribute('aria-disabled',String(collected));
     button.innerHTML=collected?tick:coin;
     panel.querySelectorAll('i')[i].classList.toggle('lit',collected);
   });
   updateScore();
   try{localStorage.setItem(key,JSON.stringify([...won]))}catch{}
 }
 sets.push(controls);
 panel.querySelector('button').onclick=()=>{won.clear();paint();controls[0].focus({preventScroll:true})};
 paint();
}
})();
