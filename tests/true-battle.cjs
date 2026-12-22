const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const global=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'true-battle.js'),'utf8'),global);
const battle=global.oukanTrueBattle;
assert.equal(battle.foe.name,'裂界の魔獣');
assert.ok(fs.existsSync(path.join(root,battle.sprite)));
assert.equal(battle.legacyFoe.hp,168);assert.equal(battle.foe.hp,300);
assert.equal(battle.foeFor({balanceVersion:2}).hp,300);assert.equal(battle.damageFor(battle.foe,'riftClaw'),24);assert.equal(battle.damageFor(battle.foe,'riftClaw',15),28);assert.equal(battle.damageFor(battle.legacyFoe,'riftClaw',15),13);
assert.equal(battle.finalPhase({trueBoss:true,balanceVersion:2,foe:150}),true);assert.equal(battle.finalPhase({trueBoss:true,balanceVersion:2,foe:151}),false);
for(const hp of [168,85,84,1]){
 for(let turn=0;turn<16;turn++){
  const state={trueBoss:true,turn,foe:hp,end:null};
  const intent=battle.planIntent(state);
  assert.ok(Object.hasOwn(battle.moves,intent));
  assert.ok(['jab','wall','heavy'].includes(battle.moves[intent].base));
  const covered=turn%4===3;
  assert.equal(battle.isCover(state,intent),covered);
  assert.equal(battle.coverDamage(state,intent,12),covered?0:12);
  assert.equal(battle.coverLine(state,intent).includes('次は僕が受ける'),covered);
  assert.equal(battle.isCover({...state,trueBoss:false},intent),false);
  assert.equal(battle.isCover({...state,end:'win'},intent),false);
 }
}
assert.equal(battle.planIntent({turn:3,foe:85}),'riftCrash');
assert.equal(battle.planIntent({turn:3,foe:84}),'riftSurge');
assert.equal(battle.isCover({trueBoss:true,turn:3,foe:84},'riftCoil'),false);
assert.equal(battle.planIntent({turn:1,foe:85}),'riftCoil');
assert.equal(battle.planIntent({turn:1,foe:84}),'riftHunt');
assert.equal(battle.finalPhase({trueBoss:true,foe:84}),true);
assert.equal(battle.finalPhase({trueBoss:true,foe:85}),false);
assert.equal(battle.kiLoss('riftHunt','attack',9,12),2);
assert.equal(battle.kiLoss('riftHunt','charge',9,1),1);
assert.equal(battle.kiLoss('riftHunt','guard',3,12),0);
assert.equal(battle.kiLoss('riftHunt','spell',0,12),0);
assert.equal(battle.kiLoss('riftClaw','attack',9,12),0);
console.log('PASS Rift World beast: deterministic attack cadence, stronger second phase, announced cover and valid asset');
