const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',querySelector(){return null},addEventListener(){}};
const c=vm.createContext({console,assert,document:{getElementById:()=>root},localStorage:{getItem:()=>null,setItem(){}}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
vm.runInContext(String.raw`
progress=normalProgress({xp:3000});
function decide(s){
 const m=intent(s),cost=spellCost(s);
 return ['attack','charge','guard','spell'].filter(a=>!(a==='guard'&&m==='rootJab')&&!(a==='spell'&&s.mp<cost)).map(a=>{
  const n=step(s,a,()=>.5);let score=s.foe-n.foe-1.6*(s.hp-n.hp)+(n.mp-s.mp)*2.1;
  if(n.end==='win')score+=30;if(n.end==='loss')score-=1000;return [a,score]
 }).sort((a,b)=>b[1]-a[1])[0][0]
}
function encounterSim(state,rng){state.nextMove=planIntent(state,rng);for(let j=0;j<100&&!state.end;j++)state=step(state,decide(state),rng);return state}
function routeSim([zone,lv,b,a,c,heals],seed,rev){
 const def=dungeonById[zone],base=fresh(0,b,a,lv,false,c,[]),rng=turnRandom(seed);
 let hp=base.hp,mp=base.mp,h=heals,history=[];
 for(let round=0;round<def.rounds;round++){
  if(round&&h&&hp<=base.max-Math.min(8+supplyAmount(goods[0],lv),base.max/3)){hp=Math.min(base.max,hp+supplyAmount(goods[0],lv));h--}
  const depthZone=zone==='forest'?null:zone;
  const f=id=>trailCombatFoe(id,zone==='forest',depthZone,rev);
  const i=optionsFor(def,round,history,rng,false).sort((a,b)=>f(a).hp-f(b).hp)[0];history.push(i);
  const state=encounterSim({...base,balanceVersion:rev,run:true,depthZone,forestRules:zone==='forest'&&Object.hasOwn(forestProfiles,i),e:i,foe:f(i).hp,hp,mp:round?carryKi(mp,c):mp},rng);
  if(state.end!=='win')return {win:false,hp:0};hp=state.hp;mp=state.mp;
 }
 return {win:true,hp}
}
const sample=fn=>{const a=Array.from({length:100},(_,i)=>fn((i+1)*29311)),wins=a.filter(x=>x.win);return [wins.length,wins.length?Math.round(wins.reduce((s,x)=>s+x.hp,0)/wins.length):0]};
for(const kit of [['forest',2,21,0,0,0],['forest',3,21,0,0,0],['forest',4,0,1,0,2],['forest',4,0,5,1,2],['cave',7,0,1,0,2],['cave',7,13,5,1,2],['cave',10,13,7,1,3],['frost',12,14,17,1,2],['frost',16,13,5,1,0],['underworld',22,16,22,1,3],['underworld',26,13,5,1,0]]){
 const old=sample(seed=>routeSim(kit,seed,undefined)),prior=sample(seed=>routeSim(kit,seed,2)),now=sample(seed=>routeSim(kit,seed,3));console.log(kit.join(','),'old',old,'prior',prior,'current',now);
 if(kit[0]==='forest'&&kit[1]===2)assert.ok(now[0]>=50&&now[0]<=75);
 if(kit[0]==='forest'&&kit[2]===0)assert.ok(now[0]>=85);
 if(kit[0]==='cave'&&kit[1]===7&&kit[2]===0)assert.ok(now[0]>=60&&now[0]<=80);
 if(kit[0]==='frost'&&kit[1]===12)assert.ok(now[0]>=65&&now[0]<=85);
 if(kit[0]==='underworld'&&kit[1]===22)assert.ok(now[0]>=65&&now[0]<=85);
}
function duelSim([lv,b,a,c,cs],seed,boss,rev){
 const state={...fresh(6,b,a,lv,false,c,cs),balanceVersion:rev,rift:true,trueRaul:!boss,trueBoss:boss};
 state.foe=combatFoe(state).hp;const result=encounterSim(state,turnRandom(seed));return {win:result.end==='win',hp:result.hp};
}
for(const k of [[38,16,22,1,[]],[38,18,18,1,[]],[45,22,21,1,[0,26]],[45,16,10,1,[0,26]]]){
 const r=sample(seed=>duelSim(k,seed,false,2)),old=sample(seed=>duelSim(k,seed,true,undefined)),now=sample(seed=>duelSim(k,seed,true,2));console.log('boss',k.join(','),'Raul',r,'old beast',old,'new beast',now);
 if(k[1]===18){assert.ok(r[0]>now[0]);assert.ok(now[0]<50)}
}
const white=(kit,seed)=>{const [lv,b,a,c]=kit,state={...fresh(1,b,a,lv,false,c),balanceVersion:2,foe:duelBalance[1].hp};const r=encounterSim(state,turnRandom(seed));return {win:r.end==='win',hp:r.hp}};
const bareWhite=sample(seed=>white([5,21,0,0],seed)),preparedWhite=sample(seed=>white([5,13,5,1],seed));
console.log('whitehorn starter/prepared',bareWhite,preparedWhite);assert.ok(bareWhite[0]<=10&&preparedWhite[0]>=70);
assert.equal(trailCombatFoe(9,true,null,undefined).hp,25);assert.equal(trailCombatFoe(9,true,null,2).hp,34);
assert.equal(trailCombatFoe(9,true,null,3).hp,21);assert.equal(foeDamage(trailCombatFoe(9,true,null,3),'rootJab'),7);
assert.equal(trailCombatFoe(7,false,'cave',undefined).hp,38);assert.equal(trailCombatFoe(7,false,'cave',2).hp,48);
assert.equal(oukanTrueBattle.foeFor({}).hp,168);assert.equal(oukanTrueBattle.foeFor({balanceVersion:2}).hp,300);
console.log('PASS campaign difficulty: old checkpoints, first forest wall, stronger preparation, final boss gap');
`,c);
