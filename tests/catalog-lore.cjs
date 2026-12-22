const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),base=path.resolve(__dirname,'..');
const dialog={open:false,dataset:{},innerHTML:'',querySelector(){return null},showModal(){this.open=true}};
const root={innerHTML:'',addEventListener(){},querySelector(s){return s==='#catalog-detail'?dialog:null}};
const c=vm.createContext({assert,console,document:{getElementById:()=>root},window:{scrollTo(){}},localStorage:{getItem(){return null},setItem(){}}});
const files=['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','story.js','save-slots-v56.js','battle-result-ui.js','catalog-lore.js','game.js'];
for(const f of files)vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),c);
vm.runInContext(`
 progress=normalProgress({xp:0,best:{},loot:{},cards:{}});
 const data=oukanCatalogLore;
 const entries={hero:heroes,weapon:blades,armor:armors,enemy:allMonsters,card:allMonsters};
 const texts=[];
 assert.match(data.armor["奇人の面影衣"],/渡り門を預かるラウルが着ている/);
 assert.match(data.armor["奇人の面影衣"],/当番札を付ける/);
 assert.doesNotMatch(data.armor["奇人の面影衣"],/昔|日焼け/);
 assert.match(data.card["ラウル"],/最後の旅人が渡りきったことを確かめる/);
 assert.doesNotMatch(data.card["ラウル"],/旅人に下げた手/);
 for(const [kind,list] of Object.entries(entries)){
  assert.equal(Object.keys(data[kind]).length,list.length,kind);
  for(const x of list){
   const lore=data[kind][x.name];
   assert.ok(typeof lore==='string'&&lore.length>=18&&lore.length<=130,kind+':'+x.name);
   assert.doesNotMatch(lore,/[<>]/);
   texts.push(lore);
  }
  for(const x of catalogEntries(kind))assert.ok(x.lore,kind+':'+x.name);
 }
 assert.equal(texts.length,137);assert.equal(new Set(texts).size,texts.length);
 const spoiler=/ラウル・セヴラン|ラウルの/;
 for(const [kind,list] of Object.entries(data))for(const [name,lore] of Object.entries(list)){
  if(name!=='ラウル')assert.doesNotMatch(lore,spoiler,kind+':'+name);
 }
 progress=normalProgress({xp:0,best:{},loot:{},cards:{}});
 for(const kind of catalogKeys){
  showCatalog(kind);
  assert.doesNotMatch(root.innerHTML,/世界の断片|ラウル|奇人/);
  const locked=catalogDisplay(kind).flatMap(g=>g.items).find(x=>!x.known);
  assert.ok(locked,kind);
  const box=root.querySelector('#catalog-detail');box.innerHTML='';box.open=false;
  showCatalogDetail(locked.id);
  assert.equal(box.innerHTML,'');assert.equal(box.open,false);
 }
 for(let i=0;i<foes.length;i++)progress.best[i]=3;
 for(let i=0;i<wild.length;i++)progress.wildWins[i]=1;
 for(let i=0;i<heroes.length;i++)progress.heroUnlocks[i]=true;
 for(let i=0;i<trail.length;i++)progress.trailWins[i]=1;
 for(const id of ['forest','cave','underworld'])progress.dungeonClears[id]=1;
 for(let i=0;i<allMonsters.length;i++)if(i!==ODD_CATALOG_ID)progress.cards[i]=1;
 for(let i=0;i<blades.length;i++)if(i!==ODD_BLADE)progress.loot['b'+i]=true;
 for(let i=0;i<armors.length;i++)if(i!==ODD_ARMOR)progress.loot['a'+i]=true;
 progress.xp=levels.at(-1);
 let shown=0;
 for(const kind of catalogKeys){
  showCatalog(kind);const box=root.querySelector('#catalog-detail');
  for(const item of catalogDisplay(kind).flatMap(x=>x.items)){
   assert.ok(item.known,kind+':'+item.name);
   showCatalogDetail(item.id);
   assert.ok(box.innerHTML.includes(item.lore),kind+':'+item.name);
   assert.match(box.innerHTML,/世界の断片/);
   shown++;
  }
 }
 assert.equal(shown,134);
 showRift();
 assert.match(root.innerHTML,/ラウル・セヴラン/);
 assert.doesNotMatch(root.innerHTML,/試し斬りの跡|日焼けしなかった四角い跡|旅人に下げた手/);
 progress.best[ODD_DUEL]=0;progress.duelSeen[ODD_DUEL]=true;
 showRift();
 assert.doesNotMatch(root.innerHTML,/ラウル・セヴラン/);
 progress.best[ODD_DUEL]=1;progress.cards[ODD_CATALOG_ID]=1;progress.loot['b'+ODD_BLADE]=true;progress.loot['a'+ODD_ARMOR]=true;
 for(const [tab,id,line] of [['weapon',ODD_BLADE,data.weapon[blades[ODD_BLADE].name]],['armor',ODD_ARMOR,data.armor[armors[ODD_ARMOR].name]],['card',ODD_CATALOG_ID,data.card[foes[ODD_DUEL].name]]]){
  showCatalog(tab);showCatalogDetail(id);assert.ok(root.querySelector('#catalog-detail').innerHTML.includes(line));
  assert.doesNotMatch(root.innerHTML,/data-rift-enter|data-rift-battle/);
 }
 const addenda=oukanCatalogAddenda;
 const notes=Object.entries(addenda).flatMap(([kind,rows])=>Object.entries(rows).map(([name,[milestone,line]])=>({kind,name,milestone,line})));
 assert.equal(notes.length,10);assert.equal(new Set(notes.map(n=>n.line)).size,10);
 for(const {kind,name,milestone,line} of notes){
  assert.ok(data[kind][name]);assert.doesNotMatch(line,/[<>]/);
  progress=normalProgress({xp:0});
  assert.equal(catalogAddendum(kind,name),'');
  assert.doesNotMatch(catalogFragment(kind,name),/追記/);
  if(milestone==='ending')progress.story={ending:'pending'};
  else if(milestone==='odd')progress.duelSeen[ODD_DUEL]=true;
  else progress.dungeonClears[milestone]=0;
  assert.equal(catalogAddendum(kind,name),'');
  if(milestone==='ending')progress.story={ending:'seen'};
  else if(milestone==='odd')progress.best[ODD_DUEL]=1;
  else progress.dungeonClears[milestone]=1;
  assert.equal(catalogAddendum(kind,name),line);
  assert.ok(catalogFragment(kind,name).includes(data[kind][name]));
  assert.ok(catalogFragment(kind,name).includes('<p class="kicker">追記</p><p>'+line));
 }
 progress=normalProgress({xp:0,dungeonClears:{forest:1}});
 showCatalog('card');
 const lockedCard=catalogDisplay('card').flatMap(s=>s.items).find(x=>x.cardId===0);
 const box=root.querySelector('#catalog-detail');box.innerHTML='';box.open=false;
 showCatalogDetail(lockedCard.id);assert.equal(box.innerHTML,'');
 progress.cards[0]=1;showCatalogDetail(lockedCard.id);
 assert.ok(box.innerHTML.includes(addenda.card['灰盾の番兵'][1]));
 console.log('10 original addenda: all five progression gates verified, including no locked card leak');
 progress=normalProgress({xp:0});
 assert.equal(catalogHome().includes('新着'),false);
 assert.equal(progress.catalogRead,null);
 baselineCatalogRead();
 assert.deepEqual(Object.fromEntries(Object.entries(progress.catalogRead)),{'hero:0':1,'weapon:21':1,'armor:0':1});
 assert.equal(catalogHome().includes('新着'),false);
 progress=normalProgress(blankProgress());
 assert.equal(catalogNewCounts().hero,1);assert.equal(catalogNewCounts().weapon,1);assert.equal(catalogNewCounts().armor,1);
 assert.match(catalogHome(),/新着 3件/);
 showCatalog('hero');
 assert.match(root.innerHTML,/data-catalog-tab-new="hero">新着 1件/);
 assert.match(root.innerHTML,/data-catalog-item="0".*aria-label="新着">NEW/);
 assert.doesNotMatch(root.innerHTML,/class="catalog-tile is-locked"[^<]*[>][^<]*NEW/);
 showCatalogDetail(1);
 assert.equal(catalogNewCounts().hero,1);
 showCatalogDetail(0);
 assert.equal(catalogNewCounts().hero,0);assert.equal(catalogNewCounts().weapon,1);
 progress=normalProgress(JSON.parse(JSON.stringify(progress)));
 assert.equal(catalogNewCounts().hero,0);
 progress.best[0]=1;
 assert.equal(catalogNewCounts().hero,1);
 showCatalog('hero');showCatalogDetail(1);
 assert.ok(root.querySelector('#catalog-detail').innerHTML.includes(kijinStory.rumors[1][0]));
 assert.doesNotMatch(root.querySelector('#catalog-detail').innerHTML,/第一試合に勝つ/);
 assert.doesNotMatch(recruitHints(),/No. 002/);
 progress.dungeonClears.forest=1;
 assert.equal(catalogNewCounts().hero,2);
 showCatalogDetail(0);assert.equal(catalogNewCounts().hero,1);
 progress.dungeonClears.cave=1;
 assert.equal(catalogNewCounts().hero,2);
 showCatalogDetail(0);
 assert.equal((root.querySelector('#catalog-detail').innerHTML.match(/>追記</g)||[]).length,2);
 assert.equal(catalogNewCounts().hero,1);
 progress.story={ending:'seen'};
 assert.equal(catalogNewCounts().hero,1); // Shield already unread; its second note does not double the count.
 showCatalogDetail(1);
 assert.equal(catalogNewCounts().hero,0);
 assert.equal((root.querySelector('#catalog-detail').innerHTML.match(/>追記</g)||[]).length,2);
 progress.heroUnlocks={2:true,3:true,4:true};assert.equal(recruitHints(),'');
 assert.equal(catalogNewCounts().hero,3);
 const imported=normalProgress({xp:0,catalogRead:{'hero:0':3,'hero:100':1,'enemy:32':1,'hero:1':64,'weapon:22':1,garbage:1}});
 assert.deepEqual(imported.catalogRead,{'hero:0':3});
 assert.equal(normalProgress({xp:0,catalogRead:null}).catalogRead,null);
 console.log('Per-save NEW: fresh, legacy, locked, multiple milestones, one item count, saved reload, rumor archive');
 console.log('137 unique fragments; 134 catalog detail screens and spoiler-gated encounter records passed');
`,c);
const out=process.argv[2];
if(out){
 const sections=vm.runInContext(`[
  ...catalogKeys.map(kind=>[catalogTabs[kind],catalogDisplay(kind).flatMap(s=>s.items).map(x=>[x.name,x.lore])]),
  ['図鑑外（ネタバレ）',[
   [foes[ODD_DUEL].name,catalogLore('enemy',foes[ODD_DUEL].name)],
   [cardName(ODD_CATALOG_ID),catalogLore('card',foes[ODD_DUEL].name)],
   [blades[ODD_BLADE].name,catalogLore('weapon',blades[ODD_BLADE].name)],
   [armors[ODD_ARMOR].name,catalogLore('armor',armors[ODD_ARMOR].name)]
  ]]
 ]`,c);
 fs.writeFileSync(out,'# 『往還の灯火』図鑑：世界の断片\n\n試作に収録した全116件の項目名と本文。末尾の「図鑑外」にはネタバレがあります。\n\n'+sections.map(([section,rows])=>'## '+section+'（'+rows.length+'件）\n\n'+rows.map(([name,lore])=>'### '+name+'\n\n'+lore).join('\n\n')).join('\n\n')+'\n','utf8');
}

const addendaOut=process.argv[3];
if(addendaOut){
 const rows=vm.runInContext(`[...Object.entries(oukanCatalogAddenda).flatMap(([kind,records])=>
  Object.entries(records).map(([name,[at,line]])=>[catalogTabs[kind],kind==='card'?name+'のカード':name,at,line])),
  ...Object.entries(oukanCatalogLater).flatMap(([kind,records])=>Object.entries(records).flatMap(([name,notes])=>notes.map(([at,line])=>[catalogTabs[kind],name,at,line])))].sort((a,b)=>Number(a[2]==='odd')-Number(b[2]==='odd'))`,c);
 const unlocked={forest:'森の初クリア後',cave:'洞窟の初クリア後',underworld:'冥界の初クリア後',ending:'本編エンディングを見終えた後',odd:'ラウルを初めて倒した後'};
 fs.writeFileSync(addendaOut,'# 『往還の灯火』図鑑：進行で増える追記\n\n元の本文はそのまま。下記の進行条件と、該当項目の登録・入手条件を満たすと「追記」が出ます。末尾に裏ボスのネタバレがあります。\n\n'+rows.map(([kind,name,at,line])=>'## '+name+'（'+kind+'）\n\n表示条件：'+unlocked[at]+'\n\n'+line).join('\n\n')+'\n','utf8');
}
