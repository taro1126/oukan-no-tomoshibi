const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const db=new Map(),root={innerHTML:'',addEventListener(){},querySelector(){return null}};
const c=vm.createContext({assert,console,localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},document:{getElementById:()=>root}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
vm.runInContext('('+(()=>{
 const ending={ending:'seen'};
 const raw={xp:10,openedCardSlots:3,cards:{0:1,1:1,2:1,3:1},cardEquip:[0,1,2],best:{0:1,[FINAL_DUEL]:1},story:ending};
 progress=normalProgress(raw);
 assert.equal(cardSlots(),3);assert.deepEqual(progress.cardEquip,[0,1,2]);
 assert.deepEqual(progress.slotKeys.held,{8:true,17:true,18:true});
 assert.ok(specialCatalogEntries().filter(x=>[8,17,18].includes(x.keyId)).every(x=>x.group==='所持中'));
 assert.ok(openSlot());assert.equal(cardSlots(),4);assert.ok(setCard(3,3));
 const updated=normalProgress(progress);assert.deepEqual(updated.cardEquip,[0,1,2,3]);assert.deepEqual(updated.slotKeys.held,{});
 progress=normalProgress({...raw,cardSlotRules:2,slotKeys:{held:{8:true}}});
 assert.deepEqual(progress.slotKeys.held,{8:true});assert.ok(!canOpenSlot());
 progress=updated;
 assert.ok(equipmentChoices('c0').includes(3),'a card equipped in another slot remains selectable');
 assert.ok(setCard(0,3));assert.deepEqual(progress.cardEquip,[3,1,2,0]);
 assert.ok(setCard(2,-1));assert.ok(setCard(2,3));assert.deepEqual(progress.cardEquip,[-1,1,3,0]);
 assert.ok(!setCard(4,1));assert.ok(!setCard(2,6));
 const prior=progress.cardEquip,write=save;
 save=()=>false;
 try{assert.ok(!setCard(1,0));assert.equal(progress.cardEquip,prior);assert.deepEqual(progress.cardEquip,[-1,1,3,0]);}finally{save=write}
 assert.ok(setCard(0,0));assert.ok(setCard(2,2));assert.ok(setCard(3,3));
 assert.deepEqual(progress.cardEquip,[0,1,2,3]);
 assert.ok(startTrail('forest'));beginTrail(run.options[0]);
 let checkpoint=decodeCheckpoint(encodeCheckpoint());assert.deepEqual(checkpoint.g.cards,[0,1,2,3]);assert.equal(checkpoint.g.perks.spell,2);
 assert.deepEqual(checkpoint.run.cards,[0,1,2,3]);
 const stats={};for(const [,stat,value] of cardRows)(stats[stat]??=[]).push(value);
 const caps={};for(const [stat,values] of Object.entries(stats)){values.sort((a,b)=>b-a);caps[stat]=[3,4].map(n=>values.slice(0,n).reduce((a,b)=>a+b,0))}
 assert.deepEqual(caps.guardKi,[5,5]);assert.deepEqual(caps.spell,[12,14]);assert.deepEqual(caps.def,[3,3]);assert.deepEqual(caps.heal,[5,5]);
 const worstCases=[[31,16,26,2],[28,38,6,19],[14,30,10,24],[32,25,15,31]];
 const sample=(lv,cards,hero,b,a,rngValue)=>{
  const init={...fresh(ODD_DUEL,b,a,lv,false,hero,cards),trueBoss:true,rift:true,balanceVersion:2,foe:globalThis.oukanTrueBattle.foe.hp};
  let beam=[init];
  for(let t=0;t<30;t++){
   const next=new Map();
   for(const g of beam){
    const ready={...g,nextMove:planIntent(g,()=>rngValue)};
    for(const act of ['attack','spell','guard','charge']){
     if(act==='spell'&&g.mp<spellCost(g))continue;
     const n=step(ready,act,()=>rngValue);
     if(n.end==='win')return t+1;
     if(n.hp<=0||n.end)continue;
     const key=[n.hp,n.mp,n.foe,n.attackStreak,n.chargeStreak,n.lastAction,n.lastGuardedHeavy].join('/');
     if(!next.has(key))next.set(key,n)
    }
   }
   const score=x=>x.hp-x.foe*.9+x.mp*.65;
   beam=[...next.values()].sort((x,y)=>score(y)-score(x)).slice(0,36);
   if(!beam.length)return null;
  }
  return null;
 };
 const trials=worstCases.map(cards=>[cards, [24,38].map(lv=>[sample(lv,cards.slice(0,3),3,16,17,.5),sample(lv,cards,3,16,17,.5)])]);
 for(const [cards,levels] of trials)for(const pair of levels){assert.ok(pair[1]===null||pair[1]>=4);if(pair.every(x=>x!==null))assert.ok(pair[0]-pair[1]<=4)}
 console.log('PASS legacy third slot, no new credit, fourth slot resume, max stack, sample 3/4-card turns: '+JSON.stringify(trials));
}).toString()+')()',c);
