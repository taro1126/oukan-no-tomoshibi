const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',addEventListener(){},querySelector(){return null}};
const c=vm.createContext({console,assert,document:{getElementById:()=>root},localStorage:{getItem:()=>null,setItem(){}}});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file});;
vm.runInContext("("+(()=>{


 const hollowCard=30;
 assert.equal(allMonsters[hollowCard].name,'虚ろ灯');
 const ready={...fresh(0,0,0,1,false,0,[hollowCard]),nextMove:'jab',foe:1,hp:5,max:50};
 assert.equal(ready.perks.winHeal,3);
 assert.match(cardRows[hollowCard][3],/連戦・無限連戦.*HP＋3.*侵食/);
 const win=extra=>step({...ready,...extra},'attack',()=>.5);
 const endless=wins=>({foe:trail[0],wins});
 for(const [extra,gain] of [
  [{run:true},3],
  [{endless:endless(0)},3],
  [{endless:endless(14)},2],
  [{endless:endless(22)},1],
  [{endless:endless(37)},0],
  [{endless:endless(0),hp:49},1],
  [{endless:endless(0),hp:50},0],
  [{endless:endless(0),perks:{}},0],
  [{},0],
  [{isWild:true},0]
 ]){
  const result=win(extra);
  assert.equal(result.end,'win');
  assert.equal(result.cardWinHeal||0,gain);
  assert.equal(result.hp,(extra.hp??ready.hp)+gain);
  assert.equal(result.logs[0].includes('虚ろ灯でHP＋'),gain>0);
 }
 const noWin=win({endless:endless(0),foe:999,hp:50});
 assert.notEqual(noWin.end,'win');
 assert.equal(noWin.cardWinHeal||0,0);
 console.log('PASS Hollow Lantern: series and endless wins, erosion, cap, and exclusions');
}).toString()+")()",c);
