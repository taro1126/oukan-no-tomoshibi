const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const db=new Map(),root={innerHTML:'',listeners:{},querySelector(){return null},addEventListener(k,f){const prior=this.listeners[k];this.listeners[k]=e=>{prior?.(e);f(e)}}};
const context=vm.createContext({assert,console,root,localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},document:{getElementById:()=>root}});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
vm.runInContext(String.raw`
const click=(dataset={},...attrs)=>root.listeners.click({target:{closest:()=>({dataset,hasAttribute:key=>attrs.includes(key)})}});
const finish=()=>{g.foe=1;g.nextMove='jab';click({act:'attack'});assert.equal(g.end,'win')};
const clear=(zone,count)=>{
 click({start:zone},'data-start');
 for(let i=0;i<count;i++){
  assert.equal(run.round,i);
  click({trail:String(run.options[0])});finish();
  if(i<count-1)click({},'data-next');
 }
};
openSlotAtTitle(0);
const oldBase={xp:45,best:{0:3,1:3},cards:{0:1},dungeonClears:{forest:1,cave:1}};
progress=normalProgress({...oldBase,dungeonClears:{forest:1,cave:0}});
home();
assert.equal(campaignNext().key,'cave');
showArena();assert.doesNotMatch(root.innerHTML,/data-arena="1"/);showDungeons('cave');assert.match(root.innerHTML,/theme-cave.*旧採掘場への坂道.*data-arena="1".*坂道へ.*theme-frost/);click({arena:'1'},'data-arena');assert.match(root.innerHTML,/data-dungeons="cave".*← 洞窟.*data-enemy="1"/);home();
assert.doesNotMatch(root.innerHTML,/閉門の晩、冥界の渡し場に見慣れない荷/);
clear('cave',5);
assert.equal(g.modeUnlock,undefined);
assert.match(root.innerHTML,/布商人を訪ねな.*story-person-gareth.*assets\/characters\/edgeblade\.webp/);
assert.doesNotMatch(root.innerHTML,/霜の峠へ向かう|冥界の渡し場|板張りの稽古場/);
assert.equal(campaignNext().key,'saphia');assert.ok(!dungeonOpen(dungeonById.frost));
click({},'data-saphia-visit');assert.match(root.innerHTML,/サフィア・ルクス.*冥界の渡し場.*data-saphia-heard/);
click({},'data-saphia-heard');assert.equal(campaignNext().key,'cedric');assert.match(root.innerHTML,/セドリク・ヴェイル.*霜の峠.*見張り小屋/);assert.ok(!dungeonOpen(dungeonById.frost));
assert.ok(slotState(0).progress.story.saphiaLeadSeen);click({},'data-cedric-return');assert.ok(slotState(0).progress.story.cedricLeadSeen);assert.equal(campaignNext().key,'frost');assert.ok(dungeonOpen(dungeonById.frost));
assert.equal(dungeonOpen(dungeonById.underworld),false);
showDungeons('frost');
assert.match(root.innerHTML,/data-start="underworld"\s+disabled/);
assert.doesNotMatch(root.innerHTML,/閉門の晩、冥界の渡し場に見慣れない荷/);
assert.match(root.innerHTML,/冥界への古い道.*峠の見張り小屋/);
click({start:'underworld'},'data-start');assert.equal(run,null);
click({enemy:'3'});assert.equal(g,null);
clear('frost',7);
assert.equal(campaignNext().key,'sigul');
assert.equal(g.modeUnlock,'峠の見張り小屋へ');
assert.match(root.innerHTML,/荷主と馬を中へ/);assert.match(root.innerHTML,/story-person-sigul.*シグル・ヴァン/);assert.ok(root.innerHTML.includes('src="'+spriteData.figures[enemySprites[foes[3].name]]+'"'));
assert.equal(g.gearReward,'雪踏みの外套');
assert.equal(dungeonOpen(dungeonById.underworld),false);
showDungeons('underworld');
assert.match(root.innerHTML,/見張り小屋でシグルに勝つと解放/);
click({arena:'3'},'data-arena');
assert.match(root.innerHTML,/二度滑った/);
click({enemy:'3'});assert.match(root.innerHTML,/相手が動いてから/);
g.hp=1;g.nextMove='heavy';click({act:'charge'});assert.equal(g.end,'loss');
assert.equal(dungeonOpen(dungeonById.underworld),false);
showArena(3);click({enemy:'3'});finish();
assert.equal(g.modeUnlock,'冥界・10連戦');assert.equal(campaignNext().key,'underworld');
assert.equal(g.gearReward,'絶霜の剣');
assert.match(root.innerHTML,/杭が二本並ぶところは左.*俺はここに残る/);
assert.match(root.innerHTML,/冥界への道をたどる/);
assert.ok(!progress.best[2]&&!eligibleHero(2)&&!eligibleHero(3)&&!eligibleHero(4));
showArena(3);click({enemy:'3'});finish();assert.equal(g.gearReward,undefined);assert.equal(g.storyDescent,undefined);
clear('frost',7);assert.equal(g.gearReward,undefined);assert.equal(progress.dungeonClears.frost,2);
assert.ok(startTrail('frost'));const oldFrostCheckpoint=encodeCheckpoint();localStorage.setItem(slotStorageKeys[2],JSON.stringify({progress:oldBase,checkpoint:oldFrostCheckpoint}));assert.ok(slotState(2).progress.story.cedricLeadSeen);assert.ok(slotState(2).progress.story.saphiaLeadSeen);assert.equal(slotState(2).checkpoint.run.def.id,'frost');
showDungeons('underworld');assert.match(root.innerHTML,/data-start="underworld" >/);
click({start:'underworld'},'data-start');assert.equal(run.def.id,'underworld');assert.equal(progress.underworldEntered,true);
// An older save paused on the very first route-choice screen hadn't encountered an enemy.
const checkpoint=encodeCheckpoint();
localStorage.setItem(slotStorageKeys[1],JSON.stringify({progress:oldBase,checkpoint}));
assert.equal(slotState(1).progress.underworldEntered,true);
assert.equal(slotState(1).checkpoint.run.def.id,'underworld');
showTitle();assert.ok(openSlotAtTitle(1));assert.equal(run.def.id,'underworld');assert.equal(run.round,0);
assert.ok(dungeonOpen(dungeonById.underworld));assert.equal(campaignNext().key,'underworld');
home();assert.ok(save());assert.equal(slotState(1).progress.underworldEntered,true);
for(const evidence of [
 {trailSeen:{[dungeonById.underworld.normal[0]]:true}},
 {trailWins:{[dungeonById.underworld.bosses[0]]:1}},
 {dungeonClears:{forest:1,cave:1,underworld:1}},
 {best:{0:3,1:3,4:1}},
 {heroUnlocks:{4:true}}
]){
 progress=normalProgress({...oldBase,...evidence});assert.ok(dungeonOpen(dungeonById.underworld));
}
progress=normalProgress({...oldBase,trailSeen:{[frostPass.bosses[0]]:true}});
assert.ok(!dungeonOpen(dungeonById.underworld));
progress=normalProgress({...oldBase,loot:{b16:true},dungeonClears:{forest:1,cave:1,frost:1}});
showArena(3);click({enemy:'3'});finish();
assert.equal(g.gearReward,undefined);assert.ok(g.storyDescent);assert.ok(dungeonOpen(dungeonById.underworld));
console.log('PASS campaign Frost rescue as main route, Sigul victory gate, optional characters unneeded, reward idempotence, old Underworld saves and first-pick checkpoint immune');
`,context,{filename:'frost-campaign-check'});
