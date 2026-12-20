const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',addEventListener(){},querySelector(){return null}};
const c=vm.createContext({console,assert,document:{getElementById:()=>root},localStorage:{getItem:()=>null,setItem(){}}});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file});;
vm.runInContext("("+(()=>{

 progress=normalProgress({xp:800,best:{0:1,1:1,3:1},dungeonClears:{forest:1,cave:1,frost:1,underworld:1}});
 const fight=(zone,i,extra={})=>{
  const f=trailCombatFoe(i,zone==='forest',zone);
  return {...fresh(0,0,0,20),e:i,run:true,forestRules:zone==='forest',depthZone:zone,foe:f.hp,hp:99,max:99,mp:6,...extra};
 };
 let cave=fight('cave',5,{turn:1});
 assert.equal(planIntent(cave,()=>.5),'jab');assert.equal(planIntent({...cave,chargeStreak:1},()=>.5),'heavy');
 assert.match(enemyOmen(cave,'heavy',10),/毒針突き/);
 assert.equal(planIntent({...cave,turn:2,chargeStreak:2},()=>.5),'wall');
 let mimic=fight('cave',11,{turn:0});
 assert.equal(planIntent(mimic,()=>.5),'wall');assert.equal(planIntent({...mimic,foe:1},()=>.5),'heavy');
 assert.equal(planIntent({...mimic,run:false,depthZone:null,targeted:true,huntIndex:allMonsters.indexOf(trail[11]),foe:1},()=>.5),'heavy');
 const ghostId=trail.findIndex(f=>f.name==='虚ろ灯'),ghost=fight('underworld',ghostId,{turn:1,nextMove:'heavy'});
 assert.match(enemyOmen(ghost,'heavy',10),/残り火の逆流.*気力−1/);
 assert.equal(step(ghost,'attack',()=>.5).mp,5);
 assert.equal(step(ghost,'guard',()=>.5).mp,6);
 assert.equal(step({...ghost,foe:1},'attack',()=>.5).mp,6);
 for(const i of dungeonById.underworld.bosses){
  const g=fight('underworld',i),f=combatFoe(g),on={...g,foe:Math.floor(f.hp/2)};
  const pattern=s=>Array.from({length:5},(_,turn)=>planIntent({...s,turn},()=>.5)).join(',');
  assert.notEqual(pattern(g),pattern(on),f.name);
  const edge=step({...on,foe:Math.floor(f.hp/2)+1,nextMove:'jab'},'attack',()=>.5);
  assert.match(edge.logs[0],/覆いを振り捨てた|櫂を逆手|両翼を大きく開いた/);
 }
 const forest=fight('forest',2,{turn:1,lastAction:'attack'});
 assert.equal(planIntent(forest,()=>.5),'wall');
 assert.match(enemyOmen(forest,'wall',0),/古盾の受け/);
 const endurance={...ghost,run:false,depthZone:null,endless:{foe:trail[ghostId],wins:12},nextMove:'heavy'};
 assert.doesNotMatch(step(endurance,'attack',()=>.5).logs[0],/残り火で気力/);
 console.log('PASS surface/cave/underworld choice changes, visible tells, one-point drain, phase announcements, and endless isolation');

}).toString()+")()",c);
