const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root={innerHTML:'',querySelector(){return null},addEventListener(){}};
const context=vm.createContext({assert,document:{getElementById:()=>root,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}}});
for(const file of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','story-messages.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
vm.runInContext(`
assert.equal(guardDamage(16,4,3),6);
assert.equal(guardDamage(16,4,0),4);
assert.equal(duelBalance[5].hp,115);
assert.ok(storyMessagePortrait('マレナ'));
assert.ok(storyMessagePortrait('セラ'));
assert.ok(storyMessagePortrait('オルド'));
assert.ok(storyMessagePortrait('ガレス'));
assert.ok(storyMessagePortrait('ロデン'));
assert.deepEqual(kijinStory.gateIntroDialogue.map(x=>x[0]),['','ロデン','ユアン','ロデン']);
assert.equal(kijinStory.normalize({gateIntroSeen:true}).gateIntroSeen,true);
assert.equal(goods.find(x=>x.id==='heal').price,12);
progress=normalProgress(blankProgress());
progress.cards[0]=1;
assert.equal(forestTalkSeen(),false);
assert.equal(forestForgeSeen(),false);
progress.story={forestTalkSeen:true};
assert.equal(forestTalkSeen(),true);
assert.equal(forestForgeSeen(),false);
const future=forgeRecipes.find(x=>x.recipe.some(([i])=>i>20));
if(future)assert.equal(forgeRecipeVisible(future),false);
const forest=dungeonById.forest;
assert.ok(forest.normal.includes(0)&&forest.normal.includes(1));
assert.equal(trail[0].name,'沼地のスライム');
assert.equal(trail[1].name,'草原の突進獣');
assert.ok(forest.normal.includes(2));
assert.equal(trail[2].name,'森の古兵');
let seed=123;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const seen=new Set();
for(let i=0;i<500;i++){
 const choices=optionsFor(forest,1,[0],random,false);
 assert.equal(new Set(choices).size,2);
 choices.forEach(x=>seen.add(x));
}
assert.deepEqual([...seen].sort((a,b)=>a-b),[...forest.normal].sort((a,b)=>a-b));
`,context);
console.log('PASS story portraits, guard, forge visibility and prices');
