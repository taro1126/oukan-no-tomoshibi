'use strict';
(() => {
 const html=document.documentElement,splash=document.getElementById('launch-splash');
 if(!splash||!html.classList.contains('app-cold-start'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,started=Number(html.dataset.launchStart)||performance.now();
 const art=document.querySelector('.opening-screen .title-gate-detail');
 let artReady=false;
 const fallback=()=>{if(art&&!artReady){art.hidden=true;art.style.display='none';art.parentElement.classList.add('use-launch-fallback')}};
 const gateReady=art?art.decode().then(()=>{if(!art.hidden)artReady=art.naturalWidth>0},fallback):Promise.resolve();
 const backdrop=new Image();backdrop.src='assets/stages/endless.webp';
 const prepared=Promise.allSettled([gateReady,backdrop.decode(),document.fonts?.ready]);
 const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 Promise.all([timeout(reduced?0:Math.max(0,340-(performance.now()-started))),Promise.race([prepared,timeout(950)])]).then(async()=>{
  if(!html.classList.contains('app-cold-start'))return;
  if(!artReady)fallback();
  if(!reduced){splash.classList.add('is-ember');await timeout(270);}
  splash.classList.add('is-ready');
  setTimeout(()=>html.classList.remove('app-cold-start'),reduced?0:580);
 });
})();
