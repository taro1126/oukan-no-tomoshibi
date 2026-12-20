
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',addEventListener(){},querySelector(){return null}},db=new Map();
const c=vm.createContext({assert,console,root,document:{getElementById:()=>root},localStorage:{getItem:k=>db.get(k)??null,setItem(k,v){db.set(k,v)},removeItem:k=>db.delete(k)}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','rumor-fragments.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
vm.runInContext(String.raw`
(()=> {
 const ids=[39,40,41];
 const expected=[['雪角ヤギ','雪角ヤギの冬毛','reward',1,'frost',27],['氷甲トカゲ','氷甲の鱗','firstHeavy',2,'frost',28],['鎖引きの亡者','亡者の鎖片','wallCharge',2,'underworld',29]];
 const lineup=()=>normalProgress({xp:95,best:{0:3,1:3,3:1},dungeonClears:{forest:1,cave:1,frost:1,underworld:1},cards:{0:1,37:1,38:1},openedCardSlots:2,cardEquip:[37,38]});
 progress=lineup();
 assert.deepEqual(dungeonRoute.map(d=>[d.id,d.normal.length]),[['forest',3],['cave',4],['frost',5],['underworld',6]]);
 assert.deepEqual(frostPass.bosses,[25,26]);
 assert.deepEqual(dungeonById.underworld.bosses,[8,17,18]);
 assert.deepEqual(frostPass.rare,[24]);assert.deepEqual(dungeonById.underworld.rare,[20]);
 assert.equal(allMonsters[32],foes[ODD_DUEL]);assert.equal(allMonsters[37],trail[25]);assert.equal(allMonsters[38],trail[26]);
 assert.deepEqual(progress.cardEquip,[37,38]);
 for(let i=0;i<ids.length;i++){
  const id=ids[i], f=allMonsters[id], [name,material,stat,value,zone,trailId]=expected[i], def=dungeonById[zone];
  assert.equal(trail[trailId],f);assert.equal(f.name,name);assert.ok(['common','uncommon'].includes(f.rank));
  assert.equal(dungeonForEnemy(f),def);assert.ok(def.normal.includes(trailId));assert.ok(depthProfiles[zone][trailId]);
  assert.deepEqual(cardRows[id].slice(0,3),[material,stat,value]);
  assert.equal(monsterDropTable(f).find(drop=>drop.kind==='material').name,material);
  assert.equal(cardDropRate(f),zone==='underworld'?.017:i===0?.029:.019);
  assert.ok(Object.keys(supplyRecipes).some(key=>supplyMaterialFits(key,id)));
  if(zone==='frost')assert.equal(supplyMaterialQuantity('frostSalve',id),2);
  progress.trailSeen[trailId]=true;progress.cards[id]=1;
  assert.ok(directedHuntGroups().find(g=>g.label===def.name).targets.includes(id));
  assert.ok(materialMarkGroups().find(g=>g.id===zone).ids.includes(id));
  assert.ok(catalogDisplay('enemy').find(g=>g.label===def.name).items.some(x=>x.id===id&&x.known&&x.lore));
  assert.ok(catalogDisplay('card').find(g=>g.label===def.name).items.some(x=>x.id===id&&x.known&&x.lore));
  const choices=optionsFor(def,def.normal.length-1,def.normal.filter(x=>x!==trailId),()=>.51,false);
  assert.ok(choices.includes(trailId),'new foe must be offered before repeated enemies');
  assert.ok(startTrail(zone));run.options=[trailId];beginTrail(trailId);
  assert.equal(foeOf(g),f);
  assert.equal(decodeCheckpoint(encodeCheckpoint()).g.e,trailId);
 }
 // Existing stage choices and boss/revision information are retained across the roster expansion.
 for(const [zone,options] of [['frost',[21,22]],['underworld',[4,13]]]){
  progress=lineup();assert.ok(startTrail(zone));run.options=options;beginTrail(options[0]);
  const old=JSON.parse(JSON.stringify(encodeCheckpoint()));
  const resumed=decodeCheckpoint(old);
  assert.ok(resumed);assert.deepEqual(resumed.run.options,options);assert.equal(resumed.g.e,options[0]);
  assert.equal(resumed.g.depthZone,zone);assert.deepEqual(resumed.g.cards,[37,38]);
  if(zone==='frost')assert.equal(resumed.run.contentRevision,2);
 }
 const initial=fresh(0,STARTER_BLADE,0,10,false,1,[]);
 const skink={...initial,perks:cardBoost([40]),cards:[40],nextMove:'heavy'};
 const first=step(skink,'charge',()=>.5);
 assert.equal(step({...initial,nextMove:'heavy'},'charge',()=>.5).turnDamage.received-first.turnDamage.received,2);
 assert.match(first.logs[0],/氷甲トカゲ/);
 const haunt={...initial,perks:cardBoost([41]),cards:[41],mp:0,nextMove:'wall'};
 const charge=step(haunt,'charge',()=>.5);
 assert.equal(charge.mp-step({...initial,mp:0,nextMove:'wall'},'charge',()=>.5).mp,2);
 assert.match(charge.logs[0],/鎖引きの亡者/);
 console.log('PASS distinct 3/4/5/6 rosters, new loot/card/material/lore, expanded options, old and new combat checkpoints');
})()
`,c);
