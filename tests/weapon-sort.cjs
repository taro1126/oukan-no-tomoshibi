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
 assert.equal(save(),true);
 assert.equal(equipmentChoices('weapon').join(),String(STARTER_BLADE));
 progress.loot.b20=true;assert.equal(save(),true);  // Shop purchase / forge / battle loot ownership.
 progress.loot.b5=true;assert.equal(save(),true);
 progress.best[0]=3;assert.equal(save(),true); // Automatic story prize without explicit loot entry.
 progress.dungeonClears.forest=1;assert.equal(save(),true); // Zone clear without direct loot entry.
 progress.best[FINAL_DUEL]=3;assert.equal(save(),true); // Boss prize.
 const reloaded=slotState(0);
 assert.equal(reloaded.kind,'ready');
 progress=reloaded.progress;activeRaw=reloaded.raw;
 assert.equal(progress.weaponAcquisition.join(),[STARTER_BLADE,20,5,0,1,GOD_BLADE].join());
 assert.equal(equipmentChoices('weapon').join(),[STARTER_BLADE,0,5,1,GOD_BLADE,20].join());
 assert.doesNotMatch(breakList(),/data-break-preview=/);
 progress.best[ODD_DUEL]=1;
 assert.deepEqual([...breakList().matchAll(/data-break-preview="([0-9]+)"/g)].map(m=>+m[1]),equipmentChoices('weapon').filter(i=>i!==GOD_BLADE));
 assert.match(breakList(),/data-engrave-preview="b18"/);
 delete progress.best[ODD_DUEL];
 openEquip('weapon',20);
 assert.match(box.innerHTML,/data-weapon-sort="catalog" aria-pressed="true"/);
 assert.match(box.innerHTML,/is-trade-gear" data-equip-choice="20"/);
 assert.equal(tapLoadout({dataset:{weaponSort:'acquired'}}),true);
 assert.match(box.innerHTML,/data-weapon-sort="acquired" aria-pressed="true"/);
 assert.equal(equipmentChoices('weapon').join(),[STARTER_BLADE,20,5,0,1,GOD_BLADE].join());
 assert.equal(slotRead(0).progress.weaponSort,'acquired');
 progress.breakthroughs[STARTER_BLADE]=true;
 tapLoadout({dataset:{weaponSort:'power'}});
 const power=equipmentChoices('weapon');
 for(let i=1;i<power.length;i++){
  const a=effectiveWeapon(power[i-1]),b=effectiveWeapon(power[i]);
  assert.ok(weaponAttack(a)>weaponAttack(b)||weaponAttack(a)===weaponAttack(b)&&a.spell>=b.spell);
 }
 assert.equal(progress.weapon,STARTER_BLADE);assert.equal(box.open,true);
 const pending=normalProgress({xp:0,weapon:0,loot:{b20:true,b5:true},weaponSort:'acquired'});
 activeSlot=1;activeRaw=JSON.stringify({progress:{xp:0,weapon:0,loot:{b20:true,b5:true}}});db.setItem(slotStorageKeys[1],activeRaw);
 progress=pending;assert.equal(equipmentChoices('weapon').join(),[STARTER_BLADE,0,5,20].join());
 openEquip('weapon');assert.match(box.innerHTML,/記録前/);
 progress.loot.b19=true;assert.equal(save(),true);
 assert.equal(progress.weaponAcquisition.join(),'19');
 assert.equal(equipmentChoices('weapon').join(),[STARTER_BLADE,0,5,20,19].join());
 const malformed=normalProgress({xp:0,weaponAcquisition:[STARTER_BLADE,STARTER_BLADE,100,'20',19],weaponSort:'wat'});
 assert.equal(malformed.weaponAcquisition.join(),String(STARTER_BLADE));
 assert.equal(malformed.weaponSort,'catalog');
 db.setItem(slotStorageKeys[1],JSON.stringify({progress:{xp:0}}));
 progress.loot.b12=true;assert.equal(save(),false);
 assert.equal(progress.weaponAcquisition.join(),'19');
 assert.equal(slotRead(1).progress.xp,0);
 progress=normalProgress({xp:0,best:{[ODD_DUEL]:1},dungeonClears:{forest:1,cave:1,frost:1,underworld:1}});
 for(const [tab,order] of [['b',weaponCatalogIds()],['a',armorCatalogIds()]]){forgeTab=tab;const ids=[...forgeList().matchAll(/data-forge-detail="[ab]([0-9]+)"/g)].map(m=>+m[1]);assert.deepEqual(ids,order.filter(i=>forgeRecipes.some(e=>e.id===tab+i&&forgeRecipeVisible(e))));if(tab==='b'){for(const snow of [23,24])assert.ok(ids.includes(snow)&&ids.indexOf(snow)<ids.indexOf(15));}}
 console.log('PASS weapon picker catalog/strength/acquisition order, forge catalog order, owned gear and rewards, legacy fallback, refresh, save conflict');
`,ctx);
