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
progress.best={0:3,1:3};progress.dungeonClears.forest=1;progress.dungeonClears.cave=1;
progress.cards[0]=1;
assert.ok(dungeonOpen(dungeonById.frost)&&!duelOpen(3)&&!duelOpen(4));
click({dungeons:'frost'},'data-dungeons');
assert.match(rootMock.innerHTML,/霜の峠.*7連戦.*duel-pass\.svg.*吹雪で立ち往生した荷車/);
click({start:'frost'},'data-start');
assert.equal(run.def.id,'frost');
assert.equal(decodeCheckpoint(encodeCheckpoint()).run.def.id,'frost');
let carry;
for(let turn=0;turn<7;turn++){
 assert.equal(run.round,turn);
 const finish=turn===6;
 const [first]=run.options;
 assert.equal(run.options.length,finish?1:2);
 assert.equal(trail[1].rank,'common');
 if(globalThis.kijinStory?.frostFirst?.[turn])assert.ok(rootMock.innerHTML.includes(globalThis.kijinStory.frostFirst[turn][1]));
 click({trail:String(first)});
 assert.equal(g.depthZone,'frost');
 assert.equal(decodeCheckpoint(encodeCheckpoint()).g.depthZone,'frost');
 assert.match(rootMock.innerHTML,/theme-frost/);
 assert.match(rootMock.innerHTML,/trail-faceoff/);
 if(carry){assert.equal(g.hp,carry.hp);assert.equal(g.mp,carry.mp);}
 else {g.hp-=2;g.mp=5;}
 if(finish){
  assert.equal(foeOf(g),trail[1]);
  assert.equal(combatFoe(g).hp,46);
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
assert.equal(slotRead(activeSlot).progress.dungeonClears.frost,1);
assert.ok(duelOpen(3)&&!duelOpen(4));
assert.ok(!ownedCardCount()||allMonsters.length===33);
assert.ok(g.drops.every(x=>x.kind!=='slotKey'));
assert.equal(g.modeUnlock,'霜面の剣客シグルとの手合わせ');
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
assert.equal(allMonsters.length,33);
console.log('PASS frost: seven actual rounds, first rescue, replay, checkpoint, Sigul, independent main route, unchanged catalog and no key drop');
`,ctx);
