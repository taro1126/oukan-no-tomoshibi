const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root={innerHTML:'',querySelector(){return null},addEventListener(){}};
const c=vm.createContext({assert,document:{getElementById:()=>root},localStorage:{getItem:()=>null,setItem(){}}});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file});
vm.runInContext(`
progress=normalProgress(blankProgress());
const forest=dungeonById.forest,room={def:forest,round:1,rareRoom:1,history:[]};
for(let i=0;i<4;i++)assert.ok(trailOptionsFor(room,()=>0).some(x=>forest.rare.includes(x)));
assert.equal(progress.rareMisses.forest,4);
assert.ok(trailOptionsFor(room,()=>.99).some(x=>forest.rare.includes(x)));
const boss={...fresh(0,STARTER_BLADE,0,3,true),targeted:true,expedition:'boss',huntIndex:allMonsters.indexOf(trail[7]),end:'win',perks:{}};
for(let i=0;i<6;i++)assert.equal(rollInvasion(boss,()=>.99),null);
assert.equal(progress.rareMisses.invasion,6);
assert.ok(Number.isInteger(rollInvasion(boss,()=>.99)));
assert.ok(Number.isInteger(rollInvasion(boss,()=>.99)));
assert.equal(rollInvasion({...boss,expedition:'direct'},()=>0),null);
assert.equal(normalProgress(progress).rareMisses.invasion,6);
`,c);
console.log('PASS rare offers, boss invasions and persistent pity');
