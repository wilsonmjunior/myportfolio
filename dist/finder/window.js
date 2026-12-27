(()=>{
  const win=document.querySelector('.webview');
  const frame=win.querySelector('iframe');
  const [close,zoom]=win.querySelectorAll('button');
  const maximize=big=>{
    win.classList.toggle('big',big);
    zoom.setAttribute('aria-pressed',big);
    zoom.setAttribute('aria-label',big?'Restaurar':'Maximizar');
  };
  document.querySelectorAll('a[href^="https://github.com/wilsonmjunior"]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!win.showModal)return;
      event.preventDefault();
      const repo=link.pathname.split('/')[2]||'';
      frame.src='finder/?theme='+document.documentElement.dataset.theme+'&repo='+encodeURIComponent(repo);
      win.showModal();
    });
  });
  close.onclick=()=>win.close();
  zoom.onclick=()=>maximize(!win.classList.contains('big'));
  win.addEventListener('click',e=>{if(e.target===win){
    const r=win.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)win.close();
  }});
  win.onclose=()=>{frame.removeAttribute('src');maximize(false)};
  window.addEventListener('message',e=>{
    if(e.origin===location.origin && e.source===frame.contentWindow && e.data==='close-finder')win.close();
  });
})();
document.querySelectorAll('.gamepad button').forEach(button=>{
  button.onclick=()=>document.querySelector('.webview iframe').contentWindow.postMessage({pad:button.dataset.key},location.origin);
});
document.querySelector('.webview').addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'open',b:'back'}[e.key];
  if(key){
    e.preventDefault();
    document.querySelector('.gamepad [data-key="'+key+'"]').click();
  }
});
