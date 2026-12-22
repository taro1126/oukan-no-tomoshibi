const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',listeners:{},querySelector(){return null},addEventListener(name,f){const previous=this.listeners[name];this.listeners[name]=event=>{previous?.(event);f(event);}}};
const mem=new Map();
const ctx=vm.createContext({assert,console,rootMock:root,document:{getElementById:()=>root},localStorage:{getItem:key=>mem.get(key)??null,setItem:(key,value)=>mem.set(key,value),removeItem:key=>mem.delete(key)}});
const sources=['slot-keys.js','story.js','rta.js','loot-data.js','dungeon-data.js','save-slots-v56.js','battle-result-ui.js','game.js'];
vm.runInContext(sources.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n'+String.raw`
const click=(dataset={},...attrs)=>rootMock.listeners.click({target:{closest:()=>({dataset,hasAttribute:key=>attrs.includes(key)})}});
assert.ok(openSlotAtTitle(0));
assert.ok(!dungeonOpen(dungeonById.frost)&&!duelOpen(3)&&!startTrail('frost'));
click({},'data-dungeons');
assert.match(rootMock.innerHTML,/theme-forest.*theme-cave.*theme-frost.*theme-underworld/);
assert.match(rootMock.innerHTML,/霜の峠.*7連戦.*晶石の洞窟をクリアすると解放.*data-start="frost" disabled/);
progress.best={0:3,1:3};progress.dungeonClears.forest=1;progress.dungeonClears.cave=1;
progress.cards[0]=1;progress.story={saphiaLeadSeen:true,cedricLeadSeen:true};
assert.ok(dungeonOpen(dungeonById.frost)&&!duelOpen(3)&&!duelOpen(4));
click({dungeons:'frost'},'data-dungeons');
assert.match(rootMock.innerHTML,/霜の峠.*7連戦.*frost-pass\.webp.*峠の見張り小屋/);
click({start:'frost'},'data-start');
assert.equal(run.def.id,'frost');
assert.equal(decodeCheckpoint(encodeCheckpoint()).run.def.id,'frost');
assert.equal(run.contentRevision,2);
const legacy=encodeCheckpoint();delete legacy.run.contentRevision;delete legacy.run.frostBossId;legacy.run.options=[2,3];
assert.equal(decodeCheckpoint(legacy).run.def,legacyFrostPass);
assert.equal(decodeCheckpoint({...legacy,run:{...legacy.run,contentRevision:3}}),null);
const legacyFight={...legacy,run:{...legacy.run,round:6,options:[1]},g:{...fresh(0),run:true,wild:false,e:1,depthZone:'frost',rng:123,nextMove:'heavy',foe:46}};
assert.ok(decodeCheckpoint(legacyFight));
assert.equal(combatFoe(decodeCheckpoint(legacyFight).g).name,'草原の突進獣');
let carry;
for(let turn=0;turn<7;turn++){
 assert.equal(run.round,turn);
 const finish=turn===6;
 const [first]=run.options;
 assert.equal(run.options.length,finish?1:2);
 assert.ok(run.options.every(i=>frostTrailIds.includes(i)));
 assert.equal(trail[1].rank,'common');
 if(globalThis.kijinStory?.frostFirst?.[turn])assert.ok(rootMock.innerHTML.includes(globalThis.kijinStory.frostFirst[turn][1]));
 click({trail:String(first)});
 assert.equal(g.depthZone,'frost');
 assert.equal(decodeCheckpoint(encodeCheckpoint()).g.depthZone,'frost');
 assert.match(rootMock.innerHTML,/theme-frost/);
 assert.match(rootMock.innerHTML,/trail-faceoff/);
 if(carry){assert.equal(g.hp,carry.hp);assert.equal(g.mp,Math.min(MP_MAX,carry.mp+1));}
 else {g.hp-=2;g.mp=5;}
 if(finish){
  progress.slotKeys.misses[first]=4;
  assert.equal(foeOf(g).name,'雪崩の大猪');
  assert.equal(combatFoe(g).hp,66);
  assert.equal(planIntent({...g,foe:23,turn:0}),'heavy');
  assert.ok(isBoss(combatFoe(g)));
  assert.match(rootMock.innerHTML,/data-music="boss"/);
 }
 g.foe=1;g.nextMove='wall';
 click({act:'spell'});
 if(g.end!=='win'){g.nextMove='jab';click({act:'attack'});}
 assert.equal(g.end,'win');
 carry=g;
 if(!finish){assert.equal(dungeonClearCount('frost'),0);assert.ok(!duelOpen(3));click({},'data-next');}
}
assert.equal(dungeonClearCount('frost'),1);
assert.equal(g.shopUnlock,'雪路膏');assert.match(shopControls(),/雪路膏.*data-buy="frostSalve"/);
const priorGold=progress.gold;progress.gold=200;progress.supplies.frostSalve=0;
assert.equal(buyFromShop('frostSalve'),'雪路膏');assert.equal(progress.gold,145);assert.equal(progress.supplies.frostSalve,1);
assert.ok(buyFromShop('frostSalve'));assert.ok(buyFromShop('frostSalve'));assert.equal(progress.supplies.frostSalve,3);assert.ok(!buyFromShop('frostSalve'));progress.gold=priorGold;progress.supplies.frostSalve=0;
assert.equal(slotRead(activeSlot).progress.dungeonClears.frost,1);
assert.ok(duelOpen(3)&&!duelOpen(4));
assert.equal(allMonsters.length,42);
assert.equal(allMonsters[32],foes[ODD_DUEL]);
assert.ok(g.drops.some(x=>x.key===37&&x.name==='雪崩猪の大牙'));
assert.equal(g.gearReward,'雪踏みの外套');
assert.ok(eligibleArmor(22));assert.ok(!eligibleBlade(23));
progress.gold=Math.max(progress.gold,180);progress.materials[3]=2;assert.ok(forge('b23'));assert.equal(progress.materials[37],0);
assert.ok(eligibleBlade(23));
const bat=allMonsters.findIndex(f=>f.name==='晶翼コウモリ'),owl=allMonsters.findIndex(f=>f.name==='吹雪梟');
const base=fresh(0,STARTER_BLADE,0,10,false,1),owlState=fresh(0,STARTER_BLADE,0,10,false,1,[owl]),batState=fresh(0,STARTER_BLADE,0,10,false,1,[bat]);
assert.equal(owlState.mp,base.mp);assert.equal(batState.mp,0);assert.equal(fresh(0,STARTER_BLADE,0,10,false,0,[bat]).mp,fresh(0,STARTER_BLADE,0,10,false,0).mp+1);
assert.match(cardRows[owl][3],/大振り.*気力＋1/);
for(const nextMove of ['jab','wall','heavy']){
 const state={...owlState,nextMove,mp:3},control={...base,nextMove,mp:3};
 const guarded=step(state,'guard',()=>.5),ordinary=step(control,'guard',()=>.5);
 assert.equal(guarded.mp-ordinary.mp,nextMove==='heavy'?1:0);
 assert.equal(guarded.logs[0].includes('吹雪梟'),nextMove==='heavy');
 assert.equal(step(state,'attack',()=>.5).mp,step(control,'attack',()=>.5).mp);
}
assert.equal(guardGain(owlState,true,'bearSlam')-guardGain(base,true,'bearSlam'),1);
const forecast=hidden=>turnControls({...owlState,nextMove:'heavy',mp:0},10,hidden).match(/data-act="guard".*?<small>([^<]+)<[/]small>/)[1];
assert.equal(forecast(false),'気力 ＋2');assert.equal(forecast(true),'気力 ＋1〜2');
assert.equal(step({...owlState,nextMove:'heavy',mp:12},'guard',()=>.5).mp,12);
assert.doesNotMatch(step({...owlState,nextMove:'heavy',mp:12},'guard',()=>.5).logs[0],/吹雪梟/);

assert.ok(g.drops.some(x=>x.kind==='slotKey'&&x.keyId===25));
assert.equal(g.modeUnlock,'峠の見張り小屋へ');
assert.ok(!dungeonOpen(dungeonById.underworld));
assert.match(rootMock.innerHTML,/霜の峠・7連戦クリア/);
assert.match(rootMock.innerHTML,/見張り小屋へ/);
click({start:'frost'},'data-start');
assert.doesNotMatch(rootMock.innerHTML,/立ち往生した荷車/);
if(globalThis.kijinStory?.frostFirst?.[0])assert.ok(!rootMock.innerHTML.includes(globalThis.kijinStory.frostFirst[0][1]));
progress=normalProgress({xp:20,best:{0:2,1:2,2:2,3:2,4:2},dungeonClears:{forest:1,cave:1,underworld:1}});
assert.equal(dungeonClearCount('frost'),0);
assert.ok(duelOpen(3)&&duelOpen(4)&&duelOpen(5));
delete progress.best[3];delete progress.best[4];
assert.ok(!duelOpen(3)&&duelOpen(4)&&!duelOpen(5));
assert.match(campaignHome(),/旧闘技場へ/);
delete progress.best[2];
assert.ok(dungeonOpen(dungeonById.underworld)&&!eligibleHero(4));
assert.equal(allMonsters.length,42);
assert.deepEqual(frostCatalogIds,[33,34,35,36,37,38,39,40]);
assert.ok(!catalogEntries('enemy').some(x=>x.monsterId===32));
assert.equal(catalogDisplay('card').at(-2).items[0].id,33);
progress.trailSeen[frostTrailIds[0]]=true;progress.materials[33]=2;
assert.equal(supplyMaterialQuantity('frostSalve',33),2);
assert.ok(craftSupply('frostSalve',33));assert.ok(!buyFromShop('frostSalve'));assert.doesNotMatch(shopControls(),/data-buy="frostSalve"/);
const salve=goods.find(x=>x.id==='frostSalve');assert.deepEqual([1,8,20,60].map(lv=>supplyAmount(salve,lv)),[10,14,22,49]);assert.match(supplyDescription(salve),/HPを.*気力を3回復/);
startTrail('frost');run.round=1;run.lv=20;run.hp=run.max-12;run.mp=8;assert.match(supplyPanel(),/frostSalve.svg.*雪路膏 <b>×1<\/b>.*HP＋12.*気力＋3/);
assert.ok(useSupply('frostSalve'));assert.equal(run.hp,run.max);assert.equal(run.mp,11);assert.ok(!useSupply('frostSalve'));
progress.supplies.frostSalve=3;run.supplyUsed=false;run.hp=run.max;run.mp=11;assert.ok(useSupply('frostSalve'));assert.equal(run.hp,run.max);assert.equal(run.mp,12);assert.equal(progress.supplies.frostSalve,2);
run.supplyUsed=false;assert.equal(useSupply('frostSalve'),false);assert.equal(progress.supplies.frostSalve,2);run.hp=run.max-2;assert.ok(useSupply('frostSalve'));assert.equal(run.hp,run.max);assert.equal(run.mp,12);assert.equal(progress.supplies.frostSalve,1);
const state={...fresh(0,23,22,8,false,1,[]),hp:15,foe:47,run:true,depthZone:'frost',e:frostTrailIds[4],nextMove:'heavy'};
const guard=step(state,'guard',()=>.5);assert.equal(guard.lastGuardedHeavy,true);assert.match(guard.logs[0],/雪踏みの外套/);
const after=step({...guard,nextMove:'jab'},'attack',()=>.5);assert.match(after.logs[0],/踏み返し/);
assert.equal(after.turnDamage.dealt-step({...guard,lastGuardedHeavy:false,nextMove:'jab'},'attack',()=>.5).turnDamage.dealt,4);
console.log('PASS frost: seven actual rounds, first rescue, replay, checkpoint, Sigul, independent main route, stable catalog and boar key drop');
`,ctx);
