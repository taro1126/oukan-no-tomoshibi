const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),base=path.resolve(__dirname,'..');
const fsVerifiedWeaponArt='assets/forge/b24.webp';
const box={open:false,innerHTML:'',showModal(){this.open=true},querySelector(){return null}};
const root={innerHTML:'',addEventListener(){},querySelector(s){return s==='#forge-detail'?box:null}};
const c=vm.createContext({assert,console,box,fsVerifiedWeaponArt,document:{getElementById:()=>root},window:{scrollTo(){}},localStorage:{getItem(){return null},setItem(){}}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','game.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),c);
vm.runInContext(`
 progress=normalProgress({xp:0,gold:2000});
 const byGear=id=>forgeRecipes.find(x=>x.id===id);
 const total=i=>forgeRecipes.flatMap(x=>x.recipe).filter(([id])=>i===id).reduce((a,[,n])=>a+n,0);
 assert.equal(forgeRecipes.length,20);
 assert.equal(total(15),1); // Golem core
 assert.equal(total(16),4); // Shadow-King crystal
 assert.equal(total(25),4); // Ferryman coin
 assert.equal(total(34),2);assert.equal(total(19),7);assert.equal(total(18),5);assert.equal(total(1),2);assert.equal(total(22),2); assert.equal(total(38),1); // Optional frost weapon
 assert.equal(total(26),4); // Dragon horn
 assert.equal(total(20),1); // Centipede plate
 assert.equal(total(32),22); // Prestige materials retained
 for(const f of allMonsters){
  const i=allMonsters.indexOf(f),growth=monsterDropTable(f).find(x=>x.kind==='material');
  assert.ok(growth&&growth.key===i&&growth.rate===(f.frostBoss?1:.8));
  assert.ok(total(i)>0||Object.keys(supplyRecipes).some(id=>supplyMaterialFits(id,i))||i===godMaterialId,'unused material '+growth.name);
  assert.ok(Object.keys(supplyRecipes).filter(id=>supplyMaterialFits(id,i)).length<=1,'overlapping consumable '+growth.name);
  if(supplyMaterialFits('heal',i)||supplyMaterialFits('ki',i))assert.equal(f.rank,'common');
  if(supplyMaterialFits('mark',i)||supplyMaterialFits('incense',i))assert.equal(f.rank,'uncommon');
  if(supplyMaterialFits('frostSalve',i))assert.ok(frostCatalogIds.includes(i));
 }
 assert.equal(byGear('b10').recipe.map(row=>row.join(':')).join(','),'16:2,15:1,18:2,19:3');
 assert.equal(byGear('a10').recipe.map(row=>row.join(':')).join(','),'16:2,20:1,21:2,11:3');
 assert.equal(byGear('b22').recipe.map(row=>row.join(':')).join(','),'32:10,31:3,25:2,18:3');
 const cleaver=byGear('b24'),spear=blades[23];
 assert.equal(cleaver.recipe.map(row=>row.join(':')).join(','),'38:1,34:2,19:2');
 assert.equal(cleaver.price,220);
 progress.materials[38]=1;progress.materials[34]=2;progress.materials[19]=2;
 assert.equal(forgeRecipeVisible(cleaver),false);assert.equal(forge('b24'),false);
 progress.dungeonClears.frost=1;assert.equal(forgeRecipeVisible(cleaver),true);
 assert.match(gearSources('b',24),/工房で作成（霜の峠クリア後）/);
 assert.match(gearStats('b',blades[24]),/ため中の追加被ダメージ−2/);
 assert.equal(weaponAttack(blades[24]),9);assert.equal(weaponAttack(spear),10);
 assert.equal(blades[24].spell,12);assert.equal(weaponCost(blades[24]),3);assert.equal(spear.afterHeavyGuard,4);
 const beforeCleaver=progress.gold;assert.ok(forge('b24'));assert.equal(progress.gold,beforeCleaver-220);
 assert.equal(progress.materials[38],0);assert.equal(progress.materials[34],0);assert.equal(progress.materials[19],0);assert.ok(eligibleBlade(24));assert.ok(!forge('b24'));
 const trial={...fresh(1,24,2,10,false,3),hp:35,foe:35,nextMove:'heavy'};
 const risk=move=>step({...trial,nextMove:move},'charge',()=>.5).turnDamage.received;
 const beforeRisk=move=>step({...trial,b:23,nextMove:move},'charge',()=>.5).turnDamage.received;
 assert.equal(beforeRisk('heavy')-risk('heavy'),2);assert.equal(risk('wall'),0);
 assert.equal(chargeRisk({...trial,perks:{risk:100}}),0);
 assert.equal(normalProgress({...progress,weapon:24}).weapon,24);
 assert.equal(fsVerifiedWeaponArt,gearImagePath('b',24));
 const previous=normalProgress({xp:4,weapon:23,loot:{b23:true,b22:true},materials:{16:6,25:2}});
 assert.equal(previous.weapon,23);assert.ok(previous.loot.b22);assert.equal(previous.materials[16],6);assert.equal(previous.materials[25],2);
 assert.equal(forge('a10'),false);
 for(const [i,n] of byGear('a10').recipe)progress.materials[i]=n;
 const gold=progress.gold;
 assert.equal(forge('a10'),true);assert.equal(progress.gold,gold-byGear('a10').price);
 assert.ok(byGear('a10').recipe.every(([i])=>progress.materials[i]===0));
 assert.equal(forge('a10'),false);
 progress.materials[28]=2;progress.materials[29]=4;
 assert.equal(supplyMaterialQuantity('talisman',28),2);
 assert.equal(supplyMaterialQuantity('talisman',29),4);
 assert.equal(supplyMaterialQuantity('talisman',15),0);
 assert.equal(canCraftSupply('talisman',28),false);
 progress.dungeonClears.underworld=1;
 assert.equal(showSupplyRecipe('talisman'),true);
 assert.match(box.innerHTML,/蝕陽の徽章 × 2 で作る/);
 assert.match(box.innerHTML,/晶角の原石 × 4 で作る/);
 assert.equal(craftSupply('talisman',28),true);
 assert.equal(progress.materials[28],0);
 assert.equal(craftSupply('talisman',29),true);
 assert.equal(progress.materials[29],0);
 assert.equal(progress.supplies.talisman,2);
 assert.equal(craftSupply('talisman',28),false);
 console.log('PASS 42 materials, 20 forge recipes, 4/4/4 Underworld demand, frost weapon unlock/crafting/charging, old saves and unchanged drop rates');
`,c);
const file=process.argv[2];
if(file){
 const result=vm.runInContext(`allMonsters.map((f,i)=>({
  name:cardRows[i][0],source:dropLocation(f)+'：'+f.name,rank:f.rank,
  gear:forgeRecipes.flatMap(r=>r.recipe.filter(([j])=>i===j).map(([,n])=>[itemFor(r.id).name,n])),
  consumables:Object.keys(supplyRecipes).filter(id=>supplyMaterialFits(id,i)).map(id=>supplyFor(id).name+'×'+supplyMaterialQuantity(id,i)),
  engraving:i===godMaterialId
 }))`,c);
 const summary=`# 『往還の灯火』素材バランス点検
　
武器・防具の工房レシピ20件、消耗品レシピ6種、鬼神の刻印、素材39種を現在の実装から確認。図鑑外の装備・素材名が含まれます（ネタバレ注意）。

## 偏りと変更
- **ゴーレムの核：計5→1個。** 影晶の大剣で2→1、影晶の重鎧からは外し、同じ洞窟の大百足の鎧片を1個使う。
- **影王の結晶：計6→4個。** 奇人の残響刀の結晶×2を渡し守の古銭×2に変更し、結晶・古銭・骸冠竜の角は各4個に。雪山では氷殻の山鉈に厚皮×1と霜牙×2を使用。
- **骸冠竜の角：計6→4個。** 奇人の面影衣で4→2。骸冠の大剣の2個は維持。
- 影晶の大剣に晶翼の欠片×2、影晶の重鎧に骸骨の肋骨×2。これら道中素材はもともと道具作成でのみ消費できた。
- 調整前に完全に使い道がなかったのは、大百足の鎧片と蝕陽の徽章の2種。大百足の鎧片は上記の防具に使用。蝕陽の徽章×2を身代わり札の選択肢に追加（従来のレア素材×4も可）。調整後は全33種に最低一つの使い道がある。
- 古兵の樹皮・鎧虫の甲殻・守護岩は装備を全て揃えると各6個。道中・遠征で拾えるため、今回は据え置き。後で優先してプレイ感を確認する候補。
- 奇人装備は仮面片10個／12個とゴールドを維持。鬼神の刻印は角片3個×2部位。角片は奇人装備にも各3個使うため、全部入りでは12個になる。

## 手間の目安
通常の素材は1回の対象勝利につき80％で1個。最初からその対象を狙えるとして、平均の勝利数は必要数÷0.8（他の敵、解放、目印などは含まない）。核は6.25→1.25勝、結晶は7.5→5勝、竜の角は7.5→5勝。連戦のみだと洞窟はボス2種、冥界は3種の抽選なのでさらに長い。冥界クリア・遭遇条件を満たして指名した場合、目印付きの対象勝利は素材が確定で2個。鍵の確率・天井、素材自体のドロップ率、敵の強さ・報酬価格はこの調整では変更していない。平均値はテストプレイの実測値ではない。

## 全素材の使い道（調整後）
| 素材 | 主な入手先 | 装備の必要数（合計） | 消耗品など |
|---|---|---|---|
`;
 fs.writeFileSync(file,summary+result.map(r=>'| '+[r.name,r.source,r.gear.length?r.gear.map(([n,q])=>n+'×'+q).join('、')+'（計'+r.gear.reduce((a,[,q])=>a+q,0)+'）':'なし',[...r.consumables,...(r.engraving?['鬼神の刻印×3（各部位）']:[])].join('、')||'なし'].join(' | ')+' |').join('\n')+'\n','utf8');
}
