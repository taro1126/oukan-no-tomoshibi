
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const root={innerHTML:'',addEventListener(){},querySelector(){return null}},db=new Map();
const c=vm.createContext({assert,console,root,document:{getElementById:()=>root},localStorage:{getItem:k=>db.get(k)??null,setItem(k,v){db.set(k,v)},removeItem:k=>db.delete(k)}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','catalog-lore.js','rumor-fragments.js','save-slots-v56.js','battle-result-ui.js','true-battle.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
const files=vm.runInContext(`
assert.equal(Object.keys(cardPortraits).length,allMonsters.length);
assert.equal(cardPortraits['ore-mimic'][2],128);
const files=[];
for(const [i,f] of allMonsters.entries()){
 const key=spriteData.figures[enemySprites[f.name]].split('/').at(-1).split('.')[0];
 assert.ok(Object.hasOwn(cardPortraits,key),f.name);
 for(const mode of ['catalog-art','catalog-large-art','altar-card','battle-card-icon','battle-loot-card']){
  const html=sealedCardArt(i,mode);
  if(key==='kijin-odd')assert.ok(html.includes((mode==='catalog-large-art'?'assets/cards/sprites/':'assets/enemies/')+'kijin-odd.webp?v=20261223a'));
  const [x,y,z]=cardPortraits[key];
  assert.ok(html.includes('--portrait-x:-'+x+'%;--portrait-y:-'+y+'%;--portrait-scale:'+z+'%'));
  if([...frostRoster,...lateUnderworldRoster].some(([,asset])=>asset===key))assert.ok(!html.includes('<source'),key+' should use existing original');
  files.push(...[...html.matchAll(/src(?:set)?="(assets\\/[^"?]+)(?:\\?[^"]*)?"/g)].map(m=>m[1]));
 }
}
progress=normalProgress({xp:9,best:{[FINAL_DUEL]:1},story:{ending:'seen',trueStage:'seal'}});
showTrueRoute();assert.match(root.innerHTML,/裂け目だけを閉じる/);assert.match(root.innerHTML,/拠点へ戻る/);
[...new Set(files)]
`,c);
for(const file of files)assert.ok(fs.existsSync(file),'missing image '+file);
assert.doesNotMatch(fs.readFileSync('style.css','utf8'),/\.story-leaf>button\+button\{margin-left/);
console.log('PASS 42 portrait points, five card contexts, no missing image, and story navigation regression');
