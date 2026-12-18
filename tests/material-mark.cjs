const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..');
let fail=false;const store=new Map();
const box={open:false,innerHTML:'',querySelector(){return null},showModal(){this.open=true}};
const root={innerHTML:'',addEventListener(){},querySelector(s){return s==='#material-mark-detail'?box:null}};
const c=vm.createContext({assert,console,document:{getElementById:()=>root},window:{scrollTo(){}},
 localStorage:{getItem(k){return store.get(k)||null},setItem(k,v){if(fail)throw Error('read-only');store.set(k,v)}},
 failWrites(v){fail=v}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','catalog-lore.js','game.js'])
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),c);
vm.runInContext(`
 progress=normalProgress({xp:0,supplies:{mark:2},best:{0:1},cards:{0:1}});
 assert.equal(materialMarkPanel('home'),'');
 assert.equal(showMaterialMarks('home'),false);
 progress.dungeonClears.forest=1;progress.trailSeen[dungeonById.forest.normal[0]]=true;
 activeSlot=0;activeRaw=null;assert.ok(save());
 const m=trail[dungeonById.forest.normal[0]],i=allMonsters.indexOf(m);
 assert.match(materialMarkPanel('home'),/data-material-marks="home"/);
 assert.match(materialMarkPanel(),/data-material-marks="shop"/);
 assert.equal(showMaterialMarks('home'),true);
 assert.ok(root.innerHTML.includes(m.name));assert.ok(root.innerHTML.includes(cardRows[i][0]));
 assert.match(root.innerHTML,/assets\\/materials\\/[^"]+\\.svg/);
 assert.match(root.innerHTML,/data-mark-zone="forest"/);
 assert.match(root.innerHTML,/data-mark-zone="arena"/);
 assert.doesNotMatch(root.innerHTML,/data-mark-zone="cave"|空間の狭間|奇人/);
 assert.equal(progress.supplies.mark,2);assert.equal(progress.materialTarget,null);
 assert.ok(showMaterialMarkDetail(i));assert.equal(progress.supplies.mark,2);
 assert.match(root.querySelector("#material-mark-detail").innerHTML,/所持 2 → 1個/);
 assert.equal(showMaterialMarkDetail(ODD_CATALOG_ID),false);
 assert.equal(markMaterial(ODD_CATALOG_ID),false);
 failWrites(true);assert.equal(markMaterial(i),false);
 assert.equal(progress.supplies.mark,2);assert.equal(progress.materialTarget,null);
 failWrites(false);assert.ok(markMaterial(i));assert.equal(progress.supplies.mark,1);
 assert.equal(markMaterial(i),false);assert.equal(progress.materialTarget,i);
 const old=slotState(0).progress;
 assert.equal(old.materialTarget,i);assert.equal(old.supplies.mark,1);
 assert.match(materialMarkPanel('home'),/設定中/);
 assert.ok(!collectMonsterDrops(m,()=>.9999,{b:progress.weapon,a:progress.armor,endless:true}).some(x=>x.marked));
 assert.equal(progress.materialTarget,i);
 const result=collectMonsterDrops(m,()=>.9999,{b:progress.weapon,a:progress.armor});
 assert.equal(result.find(x=>x.kind==='material').qty,2);assert.equal(progress.materials[i],2);
 assert.equal(progress.materialTarget,null);
 assert.ok(!collectMonsterDrops(m,()=>.9999,{b:progress.weapon,a:progress.armor}).some(x=>x.marked));
 for(let j=0;j<foes.length;j++)progress.duelSeen[j]=true;
 for(let j=0;j<trackCount();j++)progress.trailSeen[j]=true;
 for(let j=0;j<wild.length;j++)progress.seen[j]=true;
 assert.equal(materialMarkGroups().flatMap(g=>g.ids).length,allMonsters.length);
 assert.equal(new Set(materialMarkGroups().flatMap(g=>g.ids)).size,allMonsters.length);
 function trackCount(){return trail.length}
 console.log('Material picker: area grouping and spoiler gates; stock, save rollback, and normal/Endless drop behavior verified');
`,c);