/* Real elapsed time, started on the prologue's journey button. No pause. */
const kijinRTA=(()=>{
 const key='oukan-no-tomoshibi:rta-bests-v1', preferenceKey='oukan-no-tomoshibi:rta-display-v1', maxTime=8640000000000000;
 const units=['off','days','hours','minutes','seconds'];
 function readPreference(){
  try{const saved=JSON.parse(localStorage.getItem(preferenceKey)),unit=units.includes(saved?.unit)?saved.unit:saved?.visible===true?'seconds':'off';return {unit,answered:saved?.answered===true||unit!=='off'}}
  catch{return {unit:'off',answered:false}}
 }
 let preference=readPreference();
 function renderPreference(){
  if(typeof document==='undefined')return;
  document.documentElement?.classList.toggle('rta-display-on',preference.unit!=='off');
  document.documentElement?.classList.toggle('rta-guide-answered',preference.answered);
  const select=document.getElementById?.('rta-display');if(select)select.value=preference.unit;
 }
 function setDisplay(unit,answered=false){
  if(!units.includes(unit))return false;
  preference={unit,answered:preference.answered||answered===true||unit!=='off'};
  renderPreference();tick();
  try{localStorage.setItem(preferenceKey,JSON.stringify(preference));return true}catch{return false}
 }
 function guide(p,ready){
  if(!ready||!p?.rta||p.rta.invalid||preference.answered)return '';
  return '<section class="card rta-guide" aria-labelledby="rta-guide-title"><h3 id="rta-guide-title">宿の帳簿</h3><div class="btnrow"><button type="button" data-rta-guide="show">この街で過ごした日数を見る</button><button type="button" data-rta-guide="skip">今は見ない</button></div></section>';
 }
 const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=maxTime;
 const race=name=>name==='gate'||name==='odd';
 const valid=e=>time(e)&&e>0;
 const bestShape=x=>({god:time(x?.god)?x.god:null,gate:time(x?.gate)?x.gate:null,odd:time(x?.odd)?x.odd:null});
 function normalize(x){
  if(!x||x.version!==1||!valid(x.started)||!valid(x.lastAt)||x.lastAt<x.started)return null;
  const elapsed=x.lastAt-x.started;
  const god=time(x.god)&&x.god<=elapsed?x.god:null;
  const gate=time(x.gate)&&x.gate<=elapsed?x.gate:null;
  // Old records measured the duel, not the gate. Keep them separate.
  const prerequisite=gate??god;
  const odd=prerequisite!==null&&time(x.odd)&&x.odd>=prerequisite&&x.odd<=elapsed?x.odd:null;
  return {version:1,started:x.started,lastAt:x.lastAt,god,gate,odd,invalid:x.invalid===true};
 }
 function start(p,now=Date.now()){
  if(!p||p.rta||!valid(now))return false;
  p.rta={version:1,started:now,lastAt:now,god:null,gate:null,odd:null,invalid:false};return true;
 }
 function observe(p,now=Date.now()){
  const r=p?.rta;if(!r||r.invalid||r.odd!==null)return r;
  if(!valid(now)||now<r.lastAt){r.invalid=true;return r}
  r.lastAt=now;return r;
 }
 function finish(p,name,now=Date.now()){
  if(!race(name))return null;
  const r=observe(p,now);
  if(!r||r.invalid||r[name]!=null||name==='odd'&&r.gate==null&&r.god==null)return null;
  r[name]=now-r.started;return r[name];
 }
 function stored(){
  try{return bestShape(JSON.parse(localStorage.getItem(key)))}catch{return bestShape(null)}
 }
 function bests(list=[]){
  const out=stored();
  for(const p of list){
   const r=normalize(p?.rta);if(!r)continue;
   for(const name of ['god','gate','odd'])if(r[name]!==null&&(out[name]===null||r[name]<out[name]))out[name]=r[name];
  }
  return out;
 }
 function commit(p){
  const r=p?.rta;if(!r||r.gate==null&&r.god==null)return;
  const a=stored(),b=bests([p]);
  if(a.god===b.god&&a.gate===b.gate&&a.odd===b.odd)return;
  try{localStorage.setItem(key,JSON.stringify(b))}catch{/* scores are still in the saved slot */}
 }
 function format(ms){
  if(!time(ms))return '—';
  const seconds=Math.floor(ms/1000),part=n=>String(n).padStart(2,'0');
  return part(Math.floor(seconds/3600))+':'+part(Math.floor(seconds/60)%60)+':'+part(seconds%60);
 }
 function formatElapsed(ms,unit=preference.unit){
  if(!time(ms)||unit==='off')return '—';
  if(unit==='seconds')return format(ms);
  const d=Math.floor(ms/86400000),h=Math.floor(ms/3600000)%24,m=Math.floor(ms/60000)%60;
  if(unit==='days')return d?d+'日':'1日未満';
  if(unit==='hours'&&!d&&!h)return '1時間未満';
  if(unit==='minutes'&&!d&&!h&&!m)return '1分未満';
  return (d?d+'日 ':'')+(h||d||unit==='hours'?h+'時間':'')+(unit==='minutes'?(h||d?' ':'')+m+'分':'');
 }
 function records(times,revealOdd){
  const row=(label,ms)=>'<div class="rta-record"><dt>'+label+'</dt><dd><strong>'+format(ms)+'</strong></dd></div>';
  return '<dl class="rta-records">'+row('開門RTA',times.gate)+(revealOdd||times.odd!==null?row('ラウルRTA',times.odd):'')+'</dl>';
 }
 function track(p,revealOdd=false,now=Date.now()){
  const r=p?.rta;if(!r)return '';
  const cleared=r.gate!=null||r.odd!=null;
  const opened=cleared||p.story?.ending==='seen'||(p.story?.ending==='pending'&&p.story.endingBeat&&p.story.endingBeat!=='ending');
  const elapsed=r.invalid?'時刻が戻ったため、以後の計測は無効です。':opened?'計測完了':'この街に来てから <strong data-rta-clock="'+r.started+'">'+formatElapsed(Math.max(0,now-r.started))+'</strong>';
  return '<section class="card rta-track" aria-label="宿の帳簿">'+
    (cleared?'<p class="kicker rta-ledger-heading">宿の帳簿</p>':'')+
    '<p>'+elapsed+'</p>'+
    (cleared?records(r,revealOdd):'')+
    '</section>';
 }
 function board(list=[],revealOdd=false){
  const b=bests(list);
  if(b.gate===null&&b.odd===null)return '';
  return '<details class="card rta-board"><summary>RTAの自己ベスト</summary>'+records(b,revealOdd)+
    '<small>新しいセーブは、序幕で「旅を始める」を押すと計測開始。開門RTAは「こちらの灯りをともす」で終了。アプリを閉じている時間も含みます。自己ベストはこのブラウザに保存します。</small></details>';
 }
 if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  renderPreference();
  document.addEventListener('change',e=>{
   if(e.target?.id!=='rta-display')return;
   const ok=setDisplay(e.target.value),status=document.getElementById('rta-display-status');
   if(status)status.textContent=ok?'':'設定を保存できませんでした。このページを閉じるまでは反映されます。';
  });
  document.addEventListener('click',e=>{
   const target=e.target?.closest?.('button[data-rta-guide]');if(!target)return;
   const ok=setDisplay(target.dataset.rtaGuide==='show'?'days':'off',true);
   const status=document.getElementById('rta-display-status');
   if(status)status.textContent=ok?'':'設定を保存できませんでした。このページを閉じるまでは反映されます。';
   document.querySelector('.save-bar [data-settings]')?.focus({preventScroll:true});
  });
 }
 // Rerender safely updates any current clocks, including after returning from background.
 const tick=()=>{if(preference.unit==='off'||typeof document==='undefined'||!document.querySelectorAll)return;document.querySelectorAll('[data-rta-clock]').forEach(el=>{
  const next=formatElapsed(Math.max(0,Date.now()-Number(el.dataset.rtaClock)));
  if(el.textContent!==next)el.textContent=next;
 })};
 if(typeof document!=='undefined'&&typeof setInterval==='function'&&document.querySelectorAll){
  setInterval(()=>{if(!document.hidden)tick()},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 }
 return {normalize,start,observe,finish,commit,bests,format,formatElapsed,track,board,guide,setDisplay,get displayVisible(){return preference.unit!=='off'}};
})();
globalThis.kijinRTA=kijinRTA;
