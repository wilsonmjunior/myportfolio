const query=new URLSearchParams(location.search);
document.body.classList.toggle('dark',query.get('theme')==='dark');
const $=selector=>document.querySelector(selector);
const main=$('main'), statusLine=$('footer'), owner='wilsonmjunior';
const user='users/'+owner, origin='https://github.com/'+owner;
const snapshot=fetch('public.json').then(r=>r.json()).catch(()=>({}));
const cache=new Map(), historyStack=[];
let current, revision=0;
function el(tag,text,cls){
  const item=document.createElement(tag);
  if(text!=null)item.textContent=text;
  if(cls)item.className=cls;
  return item;
}
function row(name,desc,meta,action,file=false){
  const button=el('button',null,'row');
  const label=el('div');
  label.append(el('b',name));
  if(desc)label.append(el('small',desc));
  button.append(el('i',null,'icon'+(file?' file':'')),label,el('small',meta,'meta'));
  button.onclick=()=>{
    current.index=[...main.querySelectorAll('.row')].indexOf(button);
    action();
  };
  return button;
}
async function api(key,raw=false){
  if(cache.has(key))return cache.get(key);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6500);
  try{
    const response=await fetch('https://api.github.com/'+key,{signal:controller.signal,headers:{Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'}});
    if(!response.ok)throw Error();
    const result=raw?await response.text():await response.json();
    cache.set(key,result);
    return result;
  }finally{clearTimeout(timeout)}
}
const encodePath=path=>path.split('/').map(encodeURIComponent).join('/');
function display(view,remember=true){
  if(current&&remember){
    current.scroll=main.scrollTop;
    historyStack.push(current);
  }
  current=view;
  const id=++revision;
  const {repo,path='',branch='HEAD',file}=view;
  const url=origin+(repo?'/'+encodeURIComponent(repo):'')+(path?'/'+(file?'blob':'tree')+'/'+encodePath(branch)+'/'+encodePath(path):'');
  $('#back').disabled=!historyStack.length;
  $('#home').disabled=!repo;
  $('#external').href=url;
  $('#address').textContent=url.slice(8);
  $('#address').title=url;
  main.replaceChildren(el('p','Carregando…'));
  statusLine.textContent='Conectando ao GitHub…';
  async function render(load,offline){
    const block=el('div');
    if(!repo){
      const profile=el('div',null,'profile');
      const avatar=el('img');avatar.src='../assets/wilson.webp';avatar.alt='';
      const identity=el('div');
      const [person,list]=await Promise.all([load(user),load(user+'/repos?per_page=100&sort=updated&page=1')]);
      const repos=list.slice();
      for(let page=2;repos.length<person.public_repos&&repos.length===(page-1)*100;page++)
        repos.push(...await load(user+'/repos?per_page=100&sort=updated&page='+page));
      identity.append(el('h1',person.name),el('div','@'+owner),el('small',person.followers+' seguidores · '+person.following+' seguindo'));
      profile.append(avatar,identity);
      const search=el('input');search.type='search';search.placeholder='Buscar repositório';search.setAttribute('aria-label',search.placeholder);search.value=view.filter||'';
      const results=el('div');
      function filter(){
        if(view.filter!==search.value)view.index=0;view.filter=search.value;
        const matches=repos.filter(r=>(r.name+' '+(r.description||'')+' '+(r.language||'')).toLowerCase().includes(search.value.trim().toLowerCase()));
        results.replaceChildren(...matches.map(r=>row(r.name,r.description,[r.language,'★ '+r.stargazers_count].filter(Boolean).join(' · '),()=>display({repo:r.name,branch:r.default_branch}))));
        results.querySelector(".row")?.classList.add("selected");
        if(!matches.length)results.append(el('p','Nenhum repositório encontrado.'));
      }
      search.oninput=filter;filter();
      block.append(profile,el('h2','Repositórios públicos ('+repos.length+')'),search,results);
    }else{
      const base='repos/'+owner+'/'+encodeURIComponent(repo);
      const key=base+'/contents'+(path?'/'+encodePath(path):'');
      block.append(el('h1',repo),el('p',path||'@'+owner,'info'));
      if(file){
        if(view.size>400000||/\.(png|jpe?g|gif|ico|pdf|webp|zip|ttf|woff2?|mp[34]|mov|lockb)$/i.test(path))throw Error();
        const source=await load(key,true);
        if(typeof source!=='string'||source.includes('\0'))throw Error();
        block.append(el('pre',source));
      }else{
        const entries=await load(key);
        const project=(await snapshot)[user+'/repos?per_page=100&sort=updated&page=1']?.find(r=>r.name===repo);
        if(!path&&project?.description)block.append(el('p',project.description));
        const files=el('section');
        files.append(el('h2','Arquivos'));
        entries.slice().sort((a,b)=>Number(b.type==='dir')-Number(a.type==='dir')||a.name.localeCompare(b.name)).forEach(entry=>{
          const isFile=entry.type!=='dir';
          files.append(row(entry.name,null,isFile?Math.ceil(entry.size/1024)+' KB':'Pasta',()=>display({repo,branch:project?.default_branch||branch,path:entry.path,file:isFile,size:entry.size}),isFile));
        });
        block.append(files);
        if(!path&&entries.some(e=>/^readme(\.md)?$/i.test(e.name))){
          const readme=el('section');readme.append(el('h2','README'));
          try{readme.append(el('pre',await load(base+'/readme',true)));block.append(readme)}catch{}
        }
      }
    }
    if(id!==revision)return;
    main.replaceChildren(block);
    main.scrollTop=view.scroll||0;
    const items=main.querySelectorAll('.row');
    if(items.length){
      items[0].classList.remove('selected');
      (items[view.index]||items[0]).classList.add('selected');
    }
    if(view.focusSearch){main.querySelector('input')?.focus();view.focusSearch=false;}
    statusLine.textContent=offline?'Cópia local · Dados públicos salvos':'GitHub · Dados públicos';
  }
  render(api,false).catch(async()=>{
    if(id!==revision)return;
    const saved=await snapshot;
    try{
      await render(async key=>{if(!(key in saved))throw Error();return saved[key]},true);
    }catch{
      if(id!==revision)return;
      const link=el('a','Abrir no GitHub');link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      main.replaceChildren(el('h1',path||repo||owner),el('p','Não foi possível visualizar este conteúdo aqui.','info'),link);
      statusLine.textContent='Prévia indisponível';
    }
  });
}
$('#back').onclick=()=>{if(historyStack.length)display(historyStack.pop(),false)};
$('#home').onclick=()=>display({});
document.addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('close-finder',location.origin)});
const initial=query.get('repo');
display(['nftsapp','heracles-app'].includes(initial)?{repo:initial}:{});

function moveSelection(delta){
  const items=[...main.querySelectorAll('.row')];
  if(!items.length){
    main.scrollBy(0,delta*main.clientHeight*.65);
    return;
  }
  const index=items.findIndex(item=>item.classList.contains('selected'));
  const next=items[Math.max(0,Math.min(items.length-1,index+delta))];
  items[index]?.classList.remove('selected');
  next.classList.add('selected');
  current.index=items.indexOf(next);
  next.scrollIntoView({block:'nearest'});
}
function control(key){
  switch(key){
    case 'home': $('#home').click();break;
    case 'back': $('#back').click();break;
    case 'search':
      if(current.repo)display({focusSearch:true});
      else main.querySelector('input')?.focus();
      break;
    case 'open': (main.querySelector('.selected')||main.querySelector('.row')||main.querySelector('a'))?.click();break;
    case 'up':moveSelection(-1);break;
    case 'down':moveSelection(1);break;
    case 'left':moveSelection(-Math.max(1,Math.floor(main.clientHeight/60)));break;
    case 'right':moveSelection(Math.max(1,Math.floor(main.clientHeight/60)));break;
  }
}
window.addEventListener('message',event=>{
  if(event.source===parent&&event.origin===location.origin)control(event.data?.pad);
});
document.addEventListener('keydown',event=>{
  if(event.target.matches('input')||event.metaKey||event.altKey||event.ctrlKey)return;
  const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'open',b:'back'}[event.key];
  if(key){event.preventDefault();control(key)}
});
