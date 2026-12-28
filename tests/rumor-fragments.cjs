
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const db=new Map(),box={open:false,innerHTML:'',dataset:{},showModal(){this.open=true},querySelector(s){return s==='.catalog-detail-body'?{scrollTop:0}:null}};
const root={innerHTML:'',listeners:{},querySelector(s){return s==='#catalog-detail'?box:null},addEventListener(k,f){const prior=this.listeners[k];this.listeners[k]=e=>{prior?.(e);f(e)}}};
const c=vm.createContext({assert,console,root,box,localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},document:{getElementById:()=>root}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','rumor-fragments.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
vm.runInContext(String.raw`
assert.equal(catalogLabels().enemy,'遭遇記録');
assert.equal(heroDisplayName(0),'護衛剣士 ユアン');
assert.equal(catalogEntries('hero')[0].name,'護衛剣士 ユアン');
assert.match(catalogEntries('hero')[0].lore,/リュノ村.*荷馬車の護衛.*初めてのヴェルナ/);
const rows=oukanRumorFragments;
assert.match(rows[1].text,/マレナは南のヴェルナへ、ユアンは北の街道へ/);
assert.match(rows[7].text,/渡し場の石段に落ちていた通行札/);assert.equal(rows[7].title,'渡し場の拾得記録');assert.equal(rows[7].form,'ledger');
assert.doesNotMatch(rows.map(x=>x.text).join(" "),/姉さんは北街道ばかり|冥界の川からアステラへ渡れる/);
for(const form of ['memo','letter','ledger','tag','diary'])for(const cls of ['catalog-art','catalog-large-art','battle-loot-material']){
 const html=rumorArt(form,cls);
 assert.ok(html.startsWith('<img ')&&html.includes(cls)&&html.includes('assets/items/rumor-'+form+'.webp'));
}
assert.equal(rumorArt('unexpected','catalog-art'),'');
assert.equal(rows.length,43);assert.equal(new Set(rows.map(x=>x.title)).size,43);assert.equal(new Set(rows.map(x=>x.form)).size,5);
assert.ok(rows.every(x=>x.text.length>=20&&x.text.length<=145&&!/[<>]/.test(x.title+x.text)));
openSlotAtTitle(0);
progress=normalProgress({xp:4,best:{0:1}});
const win={end:'win'};
assert.match(catalogLabels().rumor,/うわさの断片/);
showCatalog('rumor');assert.match(root.innerHTML,/0 \/ 43/);assert.doesNotMatch(root.innerHTML,/青い|買い出し|ラウル/);
assert.doesNotMatch(catalogHome(),/0 \/ 43/);
assert.equal(oukanRumorDrop.rate,.02);assert.equal(oukanRumorDrop.guaranteedWin,40);
assert.ok(awardRumor(win,()=>.0199));
assert.equal(awardRumor(win,()=>.02),null);
for(let i=1;i<39;i++)assert.equal(awardRumor(win,()=>.99),null);
assert.equal(progress.rumorMisses,39);
const item=awardRumor(win,()=>.99);assert.ok(item);assert.equal(progress.rumorMisses,0);
assert.match(dropResult({drops:[item]}),/No\. \d+.*うわさの断片/);
assert.equal(catalogNewCounts().rumor,2);
showCatalog('rumor');assert.match(root.innerHTML,/2 \/ 43/);assert.match(root.innerHTML,/NEW/);
const id=Number(Object.keys(progress.rumorClippings)[0]);
showCatalogDetail(id);assert.match(box.innerHTML,/rumor-text/);assert.equal(catalogNewCounts().rumor,1);
const archived=normalProgress(progress);assert.equal(archived.rumorClippings[id],true);assert.equal(archived.catalogRead['rumor:'+id],1);
assert.equal(normalProgress({xp:0}).rumorMisses,0);assert.equal(normalProgress({xp:0,rumorMisses:7}).rumorMisses,7);assert.equal(normalProgress({xp:0,rumorMisses:998,rumorClippings:{0:true,99:true}}).rumorMisses,39);assert.equal(normalProgress({xp:0,rumorMisses:15}).rumorMisses,15);
assert.ok(!Object.hasOwn(normalProgress({xp:0,rumorClippings:{99:true}}).rumorClippings,99));
const early=rows.filter(r=>r.stage===0).length;
for(let j=2;j<early;j++)assert.ok(awardRumor(win,()=>0));assert.equal(awardRumor(win,()=>0),null);
assert.equal(Object.keys(progress.rumorClippings).length,early);
assert.equal(awardRumor({end:'loss'},()=>0),null);assert.equal(awardRumor({...win,endless:true},()=>0),null);assert.equal(awardRumor({...win,rift:true},()=>0),null);
progress.story={ending:'seen'};
assert.equal(rumorEntries().length,50);
assert.equal(rumorEntries().filter(x=>x.gateRecord&&x.known).length,6);
assert.equal(rumorEntries().find(x=>x.id===33).known,false);showCatalog('rumor');assert.doesNotMatch(root.innerHTML,/エドレンの手紙/);showCatalogDetail(33);assert.ok(!progress.catalogRead?.['rumor:33']);
progress.heroUnlocks[4]=true;assert.equal(rumorEntries().filter(x=>x.gateRecord&&x.known).length,7);showCatalog('rumor');assert.match(root.innerHTML,/エドレンの手紙/);showCatalogDetail(33);assert.equal(progress.catalogRead['rumor:33'],1);
progress.heroUnlocks[4]=false;
assert.equal(gateCluesRead(),false);
// All previous gate journal read IDs remain unchanged, even with new loot fragments.
assert.deepEqual(gateClueIds(),[32,36]);
assert.ok(rows[35].stage===5&&rows[35].text.includes('ラウル'));
const old=normalProgress({xp:4,best:{0:1},story:{ending:'seen'},rumorClippings:{0:true,29:true,30:true},catalogRead:{'rumor:0':1,'rumor:29':1,'rumor:32':1,'rumor:36':1}});
const prev=progress;progress=old;assert.ok(gateCluesRead());
const allRows=catalogDisplay('rumor').flatMap(x=>x.items);
assert.equal(new Set(allRows.map(x=>x.id)).size,50);
assert.equal(allRows.find(x=>x.id===32).name,'ヴァルドの当番帳');
assert.equal(allRows.find(x=>x.id===36).name,'石の回廊の点検記録');
const added=allRows.find(x=>x.id===37);assert.equal(added.name,rows[30].title);assert.equal(added.number,'38');assert.ok(catalogUnread('rumor',added));
showCatalogDetail(37);assert.equal(progress.catalogRead['rumor:37'],1);assert.ok(gateCluesRead());
progress=prev;
progress.catalogRead=null;baselineCatalogRead();assert.equal(gateCluesRead(),false);
assert.ok(awardRumor(win,()=>0));
while(awardRumor(win,()=>0)){}
assert.equal(Object.keys(progress.rumorClippings).length,rows.filter(x=>x.stage<6).length);
progress.story={ending:'seen',trueStage:'seen'};
while(awardRumor(win,()=>0)){}
assert.equal(Object.keys(progress.rumorClippings).length,43);
assert.equal(catalogComplete(),false);
progress=normalProgress({xp:4,best:{0:1},rumorMisses:39});
begin(0);g.foe=1;g.nextMove='jab';
root.listeners.click({target:{closest:()=>({dataset:{act:'attack'},hasAttribute:()=>false})}});
assert.equal(g.end,'win');assert.ok(g.drops.some(d=>d.kind==='rumor'));assert.equal(Object.keys(progress.rumorClippings).length,1);
assert.equal(Object.keys(slotRead(activeSlot).progress.rumorClippings).length,1);
console.log('PASS 43 loot fragments and 7 records; spoiler gates, duplicate prevention, dry streak, real victory save, catalog/read and exclusion from main completion');
`,c);

for(const id of ['memo','letter','ledger','tag','diary']){
 const image=fs.readFileSync('assets/items/rumor-'+id+'.webp');
 assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
}
