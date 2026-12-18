'use strict';
(() => {
 const html=document.documentElement,splash=document.getElementById('launch-splash');
 if(!splash||!html.classList.contains('app-cold-start'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,started=Number(html.dataset.launchStart)||performance.now();
 const art=document.querySelector('.opening-screen .title-gate-detail');
 if(art)art.addEventListener('error',()=>{const frame=art.previousElementSibling;if(frame)frame.src='assets/ui/okan-emblem.svg?v=122';art.style.display='none'},{once:true});
 const backdrop=new Image();backdrop.src='assets/stages/endless.webp';
 const prepared=Promise.allSettled([art?.decode(),backdrop.decode(),document.fonts?.ready]);
 const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 Promise.all([timeout(reduced?0:Math.max(0,340-(performance.now()-started))),Promise.race([prepared,timeout(950)])]).then(async()=>{
  if(!html.classList.contains('app-cold-start'))return;
  if(!reduced){splash.classList.add('is-ember');await timeout(270);}
  splash.classList.add('is-ready');
  setTimeout(()=>html.classList.remove('app-cold-start'),reduced?0:580);
 });
})();
