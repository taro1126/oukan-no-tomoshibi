const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const base=process.argv[2]||path.resolve(__dirname,'..'),patch=process.argv[3]||base;
const storage=new Map(),db={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const ctrl={focus(){},scrollIntoView(){}};
const box={open:false,dataset:{},classList:{toggle(){}},showModal(){this.open=true},querySelector(){return ctrl},close(){this.open=false},innerHTML:''};
const root={innerHTML:'',addEventListener(){},querySelector:s=>s==='#equip-picker'?box:null};
const ctx=vm.createContext({assert,box,db,console,document:{getElementById:()=>root},window:{scrollTo(){}},localStorage:db});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','save-slots-v56.js','battle-result-ui.js','game.js']){
 const dir=/^(save-slots|game\.js)/.test(file)?patch:base;
 vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),ctx,{filename:file});
}
vm.runInContext(`
 progress=normalProgress(blankProgress());activeSlot=0;activeRaw=null;
 assert.ok(save());
 assert.deepEqual(equipmentChoices('armor'),[0]);
 progress.loot.a20=true;assert.ok(save());
 progress.loot.a19=true;assert.ok(save());
 progress.xp=12;progress.dungeonClears.forest=1;assert.ok(save());
 progress.dungeonClears.cave=1;assert.ok(save());
 progress.best[FINAL_DUEL]=1;assert.ok(save());
 assert.deepEqual(progress.armorAcquisition,[0,20,19,1,2,17,18]);
 openEquip('armor');
 assert.match(box.innerHTML,/data-armor-sort="catalog" aria-pressed="true"/);
 for(const [mode,stat] of [['hp','max'],['defense','flat']]){
  assert.ok(tapLoadout({dataset:{armorSort:mode}}));
  assert.match(box.innerHTML,new RegExp('data-armor-sort="'+mode+'" aria-pressed="true"'));
  const ids=equipmentChoices('armor');
  assert.ok(ids.every((id,i)=>!i||armors[ids[i-1]][stat]>=armors[id][stat]));
 }
 assert.ok(tapLoadout({dataset:{armorSort:'acquired'}}));
 assert.deepEqual(equipmentChoices('armor'),[0,20,19,1,2,17,18]);
 assert.equal(slotState(0).progress.armorSort,'acquired');
 assert.equal(progress.armor,0);assert.equal(progress.weaponSort,'catalog');assert.equal(box.open,true);
 const legacy=normalProgress({xp:0,loot:{a19:true,a20:true},armorSort:'acquired'});
 progress=legacy;
 assert.deepEqual(equipmentChoices('armor'),[0,19,20]);
 openEquip('armor');assert.match(box.innerHTML,/記録前/);
 const malformed=normalProgress({xp:0,armorSort:'toString',armorAcquisition:[0,0,-1,999,20,'0']});
 assert.equal(malformed.armorSort,'catalog');assert.deepEqual(malformed.armorAcquisition,[0]);
 activeRaw=null;
 assert.ok(tapLoadout({dataset:{armorSort:'defense'}}));
 assert.equal(progress.armorSort,'acquired','stale save prevents writing sort');
 assert.equal(slotState(0).progress.armorSort,'acquired');
 console.log('PASS armor picker sorting, acquisition on rewards, legacy fallback, and conflict protection');
`,ctx);
