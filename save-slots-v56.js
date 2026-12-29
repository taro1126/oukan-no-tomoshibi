
const slotStorageKeys=[1,2,3].map(n=>'oukan-no-tomoshibi:slot:'+n);
let activeRaw=null, saveFailure=null;
const slotFormat='tame-no-itte-save';
let activeSlot=null, importSlot=null, pendingDeletion=null;
function blankProgress(){
 return {xp:0,gold:0,bossTickets:0,tutorialRead:false,gearRecipeRevision:1,endlessRecords:[],breakthroughs:{},godEngravings:{},breakSeals:0,oddWins:0,rareMisses:{forest:0,cave:0,underworld:0,frost:0,roam:0,invasion:0},supplies:{heal:0,ki:0,mark:0,incense:0,talisman:1},materialMarks:{},best:{},wildWins:{},seen:{},weapon:STARTER_BLADE,armor:0,hero:0,heroUnlocks:{},loot:{},trailSeen:{},trailWins:{},duelSeen:{},clears:0,dungeonClears:null,materials:{},cards:{},rumorClippings:{},rumorMisses:0,cardShards:0,cardEquip:[],openedCardSlots:0,dropSeen:{},catalogRead:{},weaponSort:'catalog',weaponAcquisition:[STARTER_BLADE],armorSort:'catalog',armorAcquisition:[0]};
}
const countValue=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1000000000):0;
function validCardEquipment(source,size,counts){
 const used=new Set();
 return Array.from({length:size},(_,i)=>{
  const id=source?.[i];
  if(!Number.isInteger(id)||id<0||!counts[id]||used.has(id))return -1;
  used.add(id);return id;
 });
}
function rankEndlessRecords(records){
 if(!Array.isArray(records))return [];
 return records.filter(x=>x&&Number.isSafeInteger(x.wins)&&x.wins>0&&Number.isInteger(x.hero)&&x.hero>=0&&x.hero<heroes.length)
  .map(({wins,hero})=>({wins:countValue(wins),hero})).sort((a,b)=>b.wins-a.wins).slice(0,5);
}
function normalProgress(v){
 if(!v||typeof v!=='object'||!Number.isSafeInteger(v.xp)||v.xp<0)return null;
 const out=blankProgress();
 out.xp=Math.min(levels.at(-1),v.xp);
 out.gold=countValue(v.gold);
 out.bossTickets=Math.min(BOSS_TICKET_MAX,countValue(v.bossTickets));
 out.tutorialRead=v.tutorialRead===true;
 if(v.underworldEntered===true)out.underworldEntered=true;
 out.endlessRecords=rankEndlessRecords(v.endlessRecords);
 for(const zone of Object.keys(out.rareMisses)){
  out.rareMisses[zone]=Math.min(zone==='roam'?ROAM_RARE_LIMIT-1:zone==='invasion'?INVASION_RARE_LIMIT-1:TRAIL_RARE_LIMIT-1,countValue(v.rareMisses?.[zone]));
 }
 for(const item of goods.filter(x=>!x.gear))out.supplies[item.id]=Math.min(item.id==='mark'?1000000:item.max,countValue(v.supplies?.[item.id]));
 out.materialMarks={};
 if(v.materialMarks&&typeof v.materialMarks==='object'){
  for(let i=0;i<allMonsters.length;i++){
   const qty=Math.min(1000000,countValue(v.materialMarks[i]));
   if(qty)out.materialMarks[i]=qty;
  }
 }else if(Number.isInteger(v.materialTarget)&&v.materialTarget>=0&&v.materialTarget<allMonsters.length)out.materialMarks[v.materialTarget]=1;
 const ints=(source,n,limit=1000000000)=>
  Object.fromEntries(Array.from({length:n},(_,i)=>[i,Math.min(limit,countValue(source?.[i]))]).filter(([,x])=>x>0));
 const flags=(source,keys)=>Object.fromEntries(keys.filter(i=>source?.[i]===true).map(i=>[i,true]));
 const range=n=>Array.from({length:n},(_,i)=>i);
 const gearKeys=blades.map((_,i)=>'b'+i).concat(armors.map((_,i)=>'a'+i));
 out.best=ints(v.best,foes.length,3);
 out.wildWins=ints(v.wildWins,wild.length);out.trailWins=ints(v.trailWins,trail.length);
 out.seen=flags(v.seen,range(wild.length));out.trailSeen=flags(v.trailSeen,range(trail.length));out.duelSeen=flags(v.duelSeen,range(foes.length));
 out.loot=flags(v.loot,gearKeys);
 if(out.best[FINAL_DUEL])out.godEngravings=flags(v.godEngravings,["b18","a18"]);
 if(out.best[ODD_DUEL]){
  out.breakthroughs=flags(v.breakthroughs,range(blades.length));
  out.oddWins=Math.max(1,countValue(v.oddWins));
  out.breakSeals=v.oddWins===undefined?1:countValue(v.breakSeals);
 }
 out.weapon=Number.isInteger(v.weapon)&&v.weapon>=0&&v.weapon<blades.length?v.weapon:STARTER_BLADE;
 // Weapon 0 was always owned by earlier saves; preserve it if it was equipped.
 if(v.weapon===0)out.loot.b0=true;
 out.armor=countValue(v.armor)<armors.length?countValue(v.armor):0;
 out.hero=countValue(v.hero)<heroes.length?countValue(v.hero):0;
 out.clears=countValue(v.clears);
 out.heroUnlocks=flags(v.heroUnlocks,[2,3,4]);
 // Earlier releases derived unlocks from clear counts; keep earned heroes in the same save slots.
 if(v.heroUnlocks===undefined){
  if(out.clears>=1)out.heroUnlocks[2]=true;
  if(out.clears>=3)out.heroUnlocks[3]=true;
 }
 const ds=v.dungeonClears;
 out.dungeonClears=ds&&typeof ds==='object'&&!Array.isArray(ds)?
  {forest:countValue(ds.forest),cave:countValue(ds.cave),underworld:countValue(ds.underworld),frost:countValue(ds.frost)}
  :{forest:0,cave:0,underworld:0,frost:0};
 // Preserve the two old clear-unlocked blades for saves made before they became craftable.
 if(v.gearRecipeRevision===undefined){
  if(out.dungeonClears.forest)out.loot.b1=true;
  if(out.dungeonClears.cave)out.loot.b2=true;
 }
 out.gearRecipeRevision=1;
 out.weaponSort=['catalog','power','acquired'].includes(v.weaponSort)?v.weaponSort:'catalog';
 out.weaponAcquisition=Array.isArray(v.weaponAcquisition)?[...new Set(v.weaponAcquisition.slice(0,blades.length*2).filter(i=>Number.isInteger(i)&&bladeOwnedBy(i,out)))]:[];
 out.armorSort=['catalog','hp','defense','acquired'].includes(v.armorSort)?v.armorSort:'catalog';
 out.armorAcquisition=Array.isArray(v.armorAcquisition)?[...new Set(v.armorAcquisition.slice(0,armors.length*2).filter(i=>Number.isInteger(i)&&armorOwnedBy(i,out)))]:[];
 out.materials=ints(v.materials,allMonsters.length);
 const copies=ints(v.cards,allMonsters.length);
 out.cards=Object.fromEntries(Object.keys(copies).map(id=>[id,1]));
 out.rumorClippings=flags(v.rumorClippings,range(globalThis.oukanRumorFragments?.length||0));
 out.rumorMisses=Math.min((globalThis.oukanRumorDrop?.guaranteedWin??40)-1,countValue(v.rumorMisses));
 out.cardShards=Math.min(1000000000,countValue(v.cardShards)+Object.values(copies).reduce((n,c)=>n+c-1,0));
 const slotRules=globalThis.kijinSlotKeys;
 out.openedCardSlots=Math.min(slotRules?.maxSlots??3,countValue(v.openedCardSlots));
 if(slotRules){
  out.cardSlotRules=slotRules.latestSchema;
  out.slotKeys=slotRules.restore(v,out.openedCardSlots);
 }
 out.cardEquip=validCardEquipment(v.cardEquip,out.openedCardSlots,out.cards);
 const monsterKeys=range(allMonsters.length);
 out.dropSeen=flags(v.dropSeen,gearKeys.map(k=>'gear:'+k).concat(monsterKeys.flatMap(i=>['material:'+i,'card:'+i])));
 out.catalogRead=v.catalogRead==null?null:{};
 if(v.catalogRead&&typeof v.catalogRead==='object'&&!Array.isArray(v.catalogRead)){
  const limits={hero:heroes.length,weapon:blades.length,armor:armors.length,enemy:allMonsters.length,card:allMonsters.length,special:12,rumor:(globalThis.oukanRumorFragments?.length||0)+(globalThis.kijinStory?.gateJournal?.length||0)};
  for(const [kind,n] of Object.entries(limits))for(let i=0;i<n;i++){
   if(kind==='weapon'&&i===ODD_BLADE||kind==='armor'&&i===ODD_ARMOR||(kind==='enemy'||kind==='card')&&i===ODD_CATALOG_ID)continue;
   const key=kind+':'+i,mask=v.catalogRead[key];
   if(Number.isInteger(mask)&&mask>0&&mask<=63)out.catalogRead[key]=mask;
  }
  const beastKey='enemy:'+TRUE_BEAST_CATALOG_ID,beastMask=v.catalogRead[beastKey];
  if(['seal','seen'].includes(globalThis.kijinStory?.normalize(v.story)?.trueStage)&&Number.isInteger(beastMask)&&beastMask>0&&beastMask<=63)out.catalogRead[beastKey]=beastMask;
 }
 const race=globalThis.kijinRTA?.normalize(v.rta);if(race)out.rta=race;
 if(globalThis.kijinStory&&v.story)out.story=globalThis.kijinStory.normalize(v.story);
 if(['seal','seen'].includes(out.story?.trueStage))out.cards[RIFT_CARD_ID]=1;
 return out;
}
function slotState(i){
 const key=slotStorageKeys[i];if(!key)return {kind:'unavailable'};
 let raw;try{raw=localStorage.getItem(key)}catch{return {kind:'unavailable'}}
 if(raw===null)return {kind:'empty',raw};
 try{
  const rec=JSON.parse(raw),p=normalProgress(rec?.progress);
  if(p){
   const checkpoint=rec.checkpoint==null?null:decodeCheckpoint(rec.checkpoint);
   if(checkpoint?.g?.trueBossReplay&&!(p.story?.ending==='seen'&&p.story?.trueStage==='seen'&&p.best[FINAL_DUEL]))return {kind:'damaged',raw};
   if(checkpoint?.run?.def.id==='underworld')p.underworldEntered=true;
   if(checkpoint?.run?.def.id==='frost'&&globalThis.kijinStory)p.story={...globalThis.kijinStory.normalize(p.story),saphiaLeadSeen:true,cedricLeadSeen:true};
   if(rec.checkpoint==null||checkpoint)return {kind:'ready',raw,progress:p,checkpoint,at:typeof rec.at==='string'?rec.at:null};
  }
 }catch{}
 return {kind:'damaged',raw};
}
function slotRead(i){const record=slotState(i);return record.kind==='ready'?record:null}
function setSaveFailure(reason){
 saveFailure=reason;saved=!reason;
 const box=document.getElementById('save-warning');
 if(!box?.querySelector)return;
 box.hidden=!reason;
 const label=box.querySelector('span');if(!label)return;
 label.textContent=reason==='changed'?'別の画面でセーブが更新されたため、上書きしていません。':'保存できませんでした。閉じる前にセーブを書き出してください。';
}
function slotWrite(i,p,at=new Date().toISOString(),checkpoint=null,expected=null){
 const key=slotStorageKeys[i];if(!key)return false;
 try{
  if(localStorage.getItem(key)!==expected){setSaveFailure('changed');return false}
  let weaponAcquisition=p.weaponAcquisition||[],armorAcquisition=p.armorAcquisition||[];
  if(expected!==null){
   const prior=JSON.parse(expected).progress;
   const added=weaponCatalogIds().filter(i=>bladeOwnedBy(i,p)&&!weaponAcquisition.includes(i)&&!bladeOwnedBy(i,prior)&&!(i===0&&prior?.weapon===0));
   if(added.length)weaponAcquisition=[...weaponAcquisition,...added];
   const addedArmor=armorCatalogIds().filter(i=>armorOwnedBy(i,p)&&!armorAcquisition.includes(i)&&!armorOwnedBy(i,prior));
   if(addedArmor.length)armorAcquisition=[...armorAcquisition,...addedArmor];
  }
  const raw=JSON.stringify({progress:{...p,weaponAcquisition,armorAcquisition},at,checkpoint});
  localStorage.setItem(key,raw);p.weaponAcquisition=weaponAcquisition;p.armorAcquisition=armorAcquisition;globalThis.kijinRTA?.commit(p);
  if(i===activeSlot)activeRaw=raw;
  setSaveFailure(null);return true;
 }catch{setSaveFailure('storage');return false}
}
function save(){
 globalThis.kijinRTA?.observe(progress);
 return activeSlot===null||slotWrite(activeSlot,progress,new Date().toISOString(),encodeCheckpoint(),activeRaw);
}
function openSlotAtTitle(i){
 if(activeSlot!==null||!slotStorageKeys[i])return false;
 const original=slotState(i);
 if(original.kind!=='ready'&&original.kind!=='empty'){showTitle();return false}
 g=null;run=null;progress=original.progress||normalProgress(blankProgress());
 activeSlot=i;activeRaw=original.raw;setSaveFailure(null);
 if(typeof baselineCatalogRead==='function')baselineCatalogRead();
 if(original.kind==='empty'&&globalThis.kijinStory)progress.story={introPending:true,ending:null};
 if(original.kind==='empty'&&!save()){showTitle('新しいセーブを作成できませんでした。');return false}
 if(original.checkpoint){({g,run}=original.checkpoint);if(g)fight();else pickTrail("",false);return true}
 if(progress.story?.introPending&&globalThis.kijinStory){showCampaignStory('intro');return true}
 home();return true;
}
function prettySaveDate(at){
 if(!at)return '';
 const value=new Date(at);
 return Number.isNaN(value.getTime())?'':new Intl.DateTimeFormat('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(value);
}
function homeNavigation(){
 return '<div class="save-bar"><span>セーブ '+(activeSlot===null?'—':activeSlot+1)+' ・ '+goldText()+'</span><div class="save-bar-tools"><button type="button" data-settings>設定</button><button type="button" data-title>タイトルへ</button></div></div>'+(globalThis.kijinRTA?.track(progress,Boolean(progress.duelSeen[ODD_DUEL]))||'');
}
function showTitle(notice='',deletion=null){
 activeSlot=null;activeRaw=null;g=null;run=null;importSlot=null;pendingDeletion=deletion;
 const raceSlots=slotStorageKeys.map((_,i)=>slotRead(i)?.progress);
 root.innerHTML='<section class="card title-screen" aria-labelledby="save-title"><header class="save-screen-header"><img src="assets/ui/okan-emblem.svg?v=122" alt="" width="80" height="80"><div><p class="kicker">旅の記録</p><h2 id="save-title">セーブデータを選ぶ</h2></div><button type="button" data-settings>設定</button></header>'+
 (notice?'<p role="status" class="gold">'+notice+'</p>':'')+(!saved?'<p role="status" class="gold">ブラウザに保存できなかった。ページを閉じる前にセーブを書き出してね。</p>':'')+
 '<div class="save-grid">'+slotStorageKeys.map((_,i)=>{
  const data=slotState(i),d=data.progress,date=prettySaveDate(data.at);
  const iLabel=String(i+1).padStart(2,'0'),hero=d?Math.min(Math.max(d.hero,0),heroes.length-1):0;
  const state=data.checkpoint?'paused':data.kind,label={paused:'中断中',ready:'記録あり',empty:'空き枠',damaged:'復旧用',unavailable:'保存先に接続できない'}[state];
  const summary=d?(data.checkpoint?'<span class="save-slot-place">'+(data.checkpoint.run?.def.name||'戦闘')+'を中断</span>':'<span class="save-slot-place">'+(d.best[FINAL_DUEL]?'本編クリア':'連戦クリア '+d.clears+'回')+'</span>')+(date?'<span class="save-slot-date">最終保存 '+date+'</span>':''):data.kind==='damaged'?'読み込めない枠。上書きできません。':data.kind==='unavailable'?'保存先にアクセスできません。':'まだ記録がありません。';
  const portrait=d?art('figures',heroSprite(hero),'save-slot-sprite'):'<img src="assets/ui/okan-emblem.svg?v=122" alt="" width="54" height="54">';
  return '<article class="save-tile save-slot-'+state+'" aria-labelledby="save-slot-title-'+i+'"><div class="save-slot-main"><div class="save-slot-portrait" aria-hidden="true">'+portrait+'</div><div class="save-slot-copy"><div class="save-heading"><h3 id="save-slot-title-'+i+'">記録 '+iLabel+'</h3><span class="save-slot-marker">'+label+'</span></div>'+
   (d?'<p class="save-slot-hero">'+heroDisplayName(hero)+' <strong>Lv. '+level(d.xp)+'</strong></p>':'')+'<p class="save-slot-summary">'+summary+'</p></div></div>'+
   (deletion?.i===i
    ?'<div class="save-delete-confirm" role="group" aria-label="セーブ '+(i+1)+' の削除確認"><p role="status">セーブ '+(i+1)+' を削除しますか？ この操作は元に戻せません。</p>'+
     '<div class="save-actions"><button type="button" data-save-cancel>やめる</button><button type="button" class="save-delete-final" data-save-confirm="'+i+'">削除する</button></div></div>'
    :'<div class="save-actions">'+
     (d||data.kind==='empty'?'<button type="button" class="save-slot-primary" data-save-slot="'+i+'">'+(data.checkpoint?'中断から再開':d?'つづきから':'はじめから')+'</button>':'')+
     (d||data.kind==='damaged'?'<button type="button" class="save-secondary" data-save-export="'+i+'">'+(d?'書き出す':'復旧用に書き出す')+'</button><button type="button" class="save-delete" data-save-delete="'+i+'" aria-label="セーブ '+(i+1)+' を削除">削除</button>'
       :data.kind==='empty'?'<button type="button" class="save-secondary" data-save-import="'+i+'">読み込む</button>':'')+'</div>')+'</article>';
 }).join('')+'</div><details class="save-slot-help"><summary>セーブの引き継ぎについて</summary><p>選んだ枠に自動保存します。別の機種で続けるときは、書き出したファイルを空き枠に読み込んでください。中断中の戦闘は同じブラウザにだけ残ります。</p></details>'+(globalThis.kijinRTA?.board(raceSlots,raceSlots.some(p=>p?.duelSeen[ODD_DUEL]))||'')+
 '<input type="file" id="save-import-file" accept=".json,application/json" hidden></section>';
}
function requestSlotDeletion(i){
 const key=slotStorageKeys[i];
 const state=slotState(i);
 if(activeSlot!==null||!key||!['ready','damaged'].includes(state.kind))return;
 try{
  showTitle('',{i,raw:state.raw});
  root.querySelector('[data-save-cancel]')?.focus();
 }catch{showTitle('セーブデータを確認できなかった。削除はしていません。')}
}
function cancelSlotDeletion(){
 if(!pendingDeletion)return;
 const {i}=pendingDeletion;
 showTitle();
 root.querySelector('[data-save-delete="'+i+'"]')?.focus();
}
function confirmSlotDeletion(i){
 const key=slotStorageKeys[i];
 if(activeSlot!==null||!key||pendingDeletion?.i!==i)return;
 try{
  if(localStorage.getItem(key)!==pendingDeletion.raw){
   showTitle('セーブ '+(i+1)+' が更新されたため、削除しませんでした。');
   return;
  }
  localStorage.removeItem(key);
 }catch{showTitle('セーブ '+(i+1)+' を削除できなかった。');return}
 showTitle('セーブ '+(i+1)+' を削除した。');
 root.querySelector('[data-save-slot="'+i+'"]')?.focus();
}
function downloadSave(raw,name){
 const blob=new Blob([raw],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportSlot(i){
 const rec=slotState(i);
 if(i===activeSlot||rec.kind==='ready'){const transferable=i===activeSlot?progress:rec.progress;downloadSave(JSON.stringify({format:slotFormat,version:1,progress:transferable},null,2),'oukan-no-tomoshibi-save-'+(i+1)+'.json')}
 else if(rec.kind==='damaged')downloadSave(rec.raw,'oukan-no-tomoshibi-recovery-'+(i+1)+'.json');
}
function importedProgress(raw){
 try{
  const obj=JSON.parse(raw);
  const p=obj?.format===slotFormat&&obj.version===1?normalProgress(obj.progress):null;
  return p;
 }catch{return null}
}
async function importToSlot(i,file){
 if(!file||activeSlot!==null||slotState(i).kind!=='empty')return;
 try{
  const p=file.size<=2000000?importedProgress(await file.text()):null;
  if(!p){showTitle('セーブファイルを読み込めなかった。');return}
  if(activeSlot!==null)return;
  if(slotState(i).kind!=='empty'){showTitle('この枠は使用中。空き枠を選んでね。');return}
  saved=slotWrite(i,p);showTitle(saved?'セーブ '+(i+1)+' に読み込んだ。':'ブラウザに保存できなかった。このページを開いている間は遊べる。');
 }catch{showTitle('セーブファイルを読み込めなかった。')}
}
function initSaveSlots(){
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-title')){if(!saved&&activeSlot!==null)return;showTitle();return}
  if(b.hasAttribute('data-suspend')){if(save())showTitle('中断しました。同じ枠から再開できます。');return}
  if(b.hasAttribute('data-save-cancel')){cancelSlotDeletion();return}
  if(b.dataset.saveDelete!==undefined){requestSlotDeletion(Number(b.dataset.saveDelete));return}
  if(b.dataset.saveConfirm!==undefined){confirmSlotDeletion(Number(b.dataset.saveConfirm));return}
  if(b.dataset.saveSlot!==undefined){openSlotAtTitle(Number(b.dataset.saveSlot));return}
  if(b.dataset.saveExport!==undefined){exportSlot(Number(b.dataset.saveExport));return}
  if(b.dataset.saveImport!==undefined){importSlot=Number(b.dataset.saveImport);root.querySelector('#save-import-file')?.click()}
 });
 root.addEventListener('change',e=>{
  if(e.target.id==='save-import-file'&&importSlot!==null){const i=importSlot;importSlot=null;importToSlot(i,e.target.files?.[0])}
 });
 globalThis.addEventListener?.('storage',e=>{
  if(e.storageArea!==localStorage)return;
  const i=slotStorageKeys.indexOf(e.key);
  if(i<0)return;
  if(activeSlot===i&&e.newValue!==activeRaw)setSaveFailure('changed');
  else if(activeSlot===null&&!pendingDeletion&&!root.querySelector('.opening-screen'))showTitle();
 });
 const warning=document.getElementById('save-warning');
 if(warning?.id==='save-warning')warning.addEventListener('click',e=>{if(activeSlot===null)return;if(e.target.closest('[data-rescue-save]'))exportSlot(activeSlot);else if(e.target.closest('[data-retry-save]'))save()});
 showTitle();
}
