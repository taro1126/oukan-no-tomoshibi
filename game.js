
const blades=[{name:'火紋の剣',spell:9,need:0,pierce:true,tip:'盾構えには必殺が通る。'},{name:'霜の剣',spell:8,need:1,interrupt:true,interruptFx:'frost',tip:'敵の大技に合わせると強い。'},{name:'月喰いの剣',spell:8,need:2,heal:3,tip:'減ったHPを取り返せる。'}];
const ABSOLUTE_FROST_BLADE=16,GOD_BLADE=18,GOD_ARMOR=18,ODD_BLADE=22,ODD_ARMOR=21;
const STARTER_BLADE=21; // Appended so existing weapon IDs and upgrade flags stay intact.
const foes=[
{name:'灰盾の番兵',rank:'common',symbol:'盾',hp:12,quote:'「構えたらためる。盾を下ろしたら攻める。それだけだ」',script:['wall','jab','jab','wall','jab']},
{name:'白角の魔獣',rank:'uncommon',symbol:'角',hp:23,quote:'身を低くした。踏ん張った脚が床を削る。',script:['heavy','jab','jab','wall']},
{name:'鏡の剣士',rank:'uncommon',symbol:'鏡',hp:26,quote:'こちらの構えを、鏡写しに真似ている。',script:['wall','heavy','jab','wall','jab']},
 {name:'霜面の剣客',rank:'uncommon',symbol:'霜',hp:48,masked:true,reactive:true,jabBonus:2,heavyBonus:4,pressure:9,xp:12,repeatXp:5,script:['jab','wall','heavy','jab','wall']},
 {name:'蝕陽の闘王',rank:'boss',symbol:'蝕',hp:65,jabBonus:3,heavyBonus:6,pressure:7,xp:18,repeatXp:8,script:['heavy','wall','jab','heavy','wall','jab']},
 {name:'渡り門の金剛神',rank:'legend',symbol:'鉄',hp:108,quote:'「行く覚悟は分かった。俺は、無事に戻ってこられるかを聞いている」',reactive:true,jabBonus:5,heavyBonus:9,pressure:8,xp:28,repeatXp:10,script:['wall','heavy','jab','wall','heavy','jab']},
 {name:'ラウル',rank:'legend',symbol:'剣',hp:126,quote:'「ヴァルドが道を譲ったそうだね。では、僕の剣を受けてみるかい？」',masked:true,randomMoves:true,reactive:true,jabBonus:6,heavyBonus:11,pressure:7,xp:36,repeatXp:14,script:['jab','wall','heavy']}];
const CORE_DUELS=3, FINAL_DUEL=5, ODD_DUEL=6;
const forestMoves={windup:{label:'踏ん張り',detail:'攻撃なし。次の手は強い突進。',damage:0},rush:{label:'猛突進',detail:'踏ん張りからの突進。',damage:11},roots:{label:'絡み根',detail:'攻撃なし。次は必殺「巨樹の震撃」。まもり不可。',damage:0,base:'wall'},rootJab:{label:'必殺・巨樹の震撃',detail:'絡み根で、この手はまもり不可。',damage:13,base:'heavy'}};
const frostBearMoves=Object.freeze({bearBrace:{label:'氷殻を構える',detail:'攻撃なし。通常攻撃を軽減する。',damage:0,base:'wall'},bearSlam:{label:'氷床砕き',detail:'強い攻撃。まもりで軽減できる。',damage:17,base:'heavy'},bearRecover:{label:'前脚を引き抜く',detail:'攻撃なし。通常攻撃は軽減されない。',damage:0,base:'jab'}});
const moves={...forestMoves,...frostBearMoves,...globalThis.oukanTrueBattle?.moves,jab:{label:'牽制',detail:'軽い攻撃 · 3ダメージ',damage:3},wall:{label:'盾構え',detail:'普通の斬撃を軽減する。攻撃は来ない。',damage:0},heavy:{label:'大振り',detail:'強い攻撃 · 8ダメージ',damage:8}};
const armors=[
{name:'旅の服',level:1,mp:2,flat:0,charge:4,block:4,max:0},
{name:'革の胸当て',level:2,mp:1,flat:0,charge:2,block:4,max:2},
{name:'鉄の鎧',level:4,mp:1,flat:1,charge:4,block:4,max:4,gain:1}];
const wild=[
{name:'苔むす番人',rank:'common',symbol:'苔',hp:17,quote:'苔のついた盾の向こうから、丸い目がのぞく。',script:['wall','jab','jab','heavy'],xp:3},
{name:'風切りイタチ',rank:'common',symbol:'風',hp:19,quote:'足元を駆け回り、隙を探している。',script:['jab','jab','heavy','wall'],xp:3},
{name:'遠吠えの狼',rank:'uncommon',symbol:'狼',hp:22,quote:'鼻を鳴らし、少し離れて足を止めた。',script:['wall','heavy','jab','jab'],xp:4},
{name:'石の守護者',rank:'uncommon',symbol:'石',hp:32,jabBonus:1,heavyBonus:2,quote:'石の腕がゆっくりと動く。',script:['wall','heavy','wall','jab','heavy'],xp:5},
{name:'金色の影',rank:'rare',symbol:'金',hp:36,jabBonus:2,heavyBonus:3,quote:'暗がりから、金色の瞳がこちらを見ている。',script:['heavy','wall','jab','heavy','wall'],xp:8}];
const levels=[0,3,7,12,19,28,39,52,67,84,103,124];
// Preserve the original XP thresholds through Lv.12.
const LEVEL_MAX=60;
for(let lv=13;lv<=LEVEL_MAX;lv++)levels.push(levels.at(-1)+24+(lv-13)*3);
const SPECIAL_ATTACK_EDGE=3;
const MP_MAX=12, weaponCost=b=>b.cost||3, spellCost=g=>Math.max(1,weaponCost(blades[g.b])-(g.perks?.spellDiscount||0));
const weaponAttack=b=>5+(b.attack||0);
const weaponSpell=b=>Math.max(b.spell,weaponAttack(b)+SPECIAL_ATTACK_EDGE);
// Historic Odd sword seals still count as spent, but the bonus is now built in.
const breakBonus=i=>i!==ODD_BLADE&&progress.breakthroughs[i]===true?1:0;
const BREAK_ATTACK=5,BREAK_SPELL=9,GOD_ENGRAVE_ATTACK=2,GOD_ENGRAVE_SPELL=4;
function effectiveWeapon(i){
 const base=blades[i],cardRate=gearCardRate('b',base),blade=base.cardRate&&base.cardRate!==cardRate?{...base,cardRate}:base;
 if(breakBonus(i))return {...blade,attack:(blade.attack||0)+BREAK_ATTACK,spell:blade.spell+BREAK_SPELL,limitBroken:true};
 if(i===GOD_BLADE&&hasGodEngraving('b18'))return {...blade,attack:(blade.attack||0)+GOD_ENGRAVE_ATTACK,spell:blade.spell+GOD_ENGRAVE_SPELL,engravedBoost:true};
 return blade;
}
const armorGain=a=>a.gain??2;
const isLegend=f=>f.rank==='legend';
const isBoss=f=>f.rank==='boss'||isLegend(f), isRare=f=>f.rank==='rare';
const attackGrowth=lv=>Math.floor(Math.min(12,lv)/2)+Math.floor(Math.max(0,Math.min(lv,40)-12)/4)+Math.floor(Math.max(0,lv-40)/6);
const hpGrowth=lv=>2*(Math.min(20,lv)-1)+Math.max(0,lv-20);
const rageBoost=(f,turn)=>f.pressure&&turn>=f.pressure?2+2*Math.floor((turn-f.pressure)/3):0;
const foeDamage=(f,m,turn=0)=>globalThis.oukanTrueBattle&&(f===globalThis.oukanTrueBattle.foe||f===globalThis.oukanTrueBattle.legacyFoe)&&Object.hasOwn(globalThis.oukanTrueBattle.moves,m)?globalThis.oukanTrueBattle.damageFor(f,m,turn):Object.hasOwn(forestMoves,m)?(f[m+'Damage']??forestMoves[m].damage):Object.hasOwn(frostBearMoves,m)?frostBearMoves[m].damage:m==='wall'?0:moves[m].damage+(m==='jab'?(f.jabBonus||0):(f.heavyBonus||0))+rageBoost(f,turn);
const heroes=[
 {name:'ユアン',hint:'最初から',desc:'戦闘開始時に気力＋1。連戦の2戦目以降は、持ち越した気力に＋1。'},
 {name:'盾守',hint:'決闘で1勝',desc:'最大HP＋12％。「まもり」で気力がさらに＋1。開始気力は装備に関わらず0。連戦の2戦目以降はそのまま持ち越す。'},
 {name:'灯り番',desc:'最大HP−4％。開始気力＋1、必殺ダメージ＋20％（最低＋3）。必殺は敵の盾構えで半減されない。連戦の開始気力は最初のみ。'},
 {name:'剣鬼',desc:'最大HP−15％。「ため」で気力がさらに＋1、ため中は受ける攻撃の20％分だけ追加で被弾（最低＋3）。気力満タンからの必殺「渾身」はダメージ＋50％（最低＋12）。'},
 {name:'冥灯の騎士',desc:'最大HP＋8％。通常攻撃を通すたび、同じ戦闘中の通常攻撃＋12％（最大2段階、1段階につき最低＋2）。まもっても維持。HP半分以下なら被ダメージ−20％（侵食を除く）。'}
];
const role=g=>heroes[g.c]||heroes[0];
const HERO_HP_RATES=[0,.12,-.04,-.15,.08];
const GARETH_FULL_POWER=12,EDREN_EDGE_STEP=2,EDREN_EDGE_MAX=4;
const edrenEdge=g=>g.c===4&&[EDREN_EDGE_STEP,EDREN_EDGE_MAX].includes(g.edrenEdge)?g.edrenEdge:0;
const garethFull=g=>g.c===3&&g.mp===MP_MAX;
const edrenEdgeUnit=g=>Math.max(2,Math.round((weaponAttack(effectiveWeapon(g.b))+attackGrowth(g.lv))*.12));
const edrenDamage=g=>edrenEdge(g)/EDREN_EDGE_STEP*edrenEdgeUnit(g);
function heroSpellBonus(g){
 const base=weaponSpell(effectiveWeapon(g.b))+attackGrowth(g.lv);
 return g.c===2?Math.max(3,Math.round(base*.20)):garethFull(g)?Math.max(GARETH_FULL_POWER,Math.round(base*.50)):0;
}
const openingKi=(armor,c,perks)=>c===1?0:Math.min(MP_MAX,armor.mp+((c===0||c===2)?1:0)+(perks.start||0));
const carryKi=(mp,c)=>Math.min(MP_MAX,mp+(c===0?1:0));
const chargeRisk=g=>Math.max(0,armors[g.a].charge-(g.perks?.risk||0)-(blades[g.b]?.chargeCover||0));
const chargeExtra=(g,d)=>chargeRisk(g)+(g.c===3?Math.max(3,Math.round(d*.20)):0);
const chargeRiskText=g=>'＋'+chargeRisk(g)+(g.c===3?' ＋ 攻撃の20％（最低3）':'');
function level(xp){return levels.filter(n=>n<=xp).length}
const ROAM_RARE_CHANCE=.15,ROAM_RARE_LIMIT=7,TRAIL_RARE_LIMIT=5,INVASION_RARE_LIMIT=7;
function encounter(lv,rand=Math.random,force=false,perks={}){
 const n=lv>=2?4:3,rareChance=lv>=3?rareEncounterRate(ROAM_RARE_CHANCE,perks):0,roll=rand();
 if(lv>=3&&(force||roll<rareChance))return 4;
 return Math.min(n-1,Math.floor((roll-rareChance)/(1-rareChance)*n));
}
function roamEncounter(rand=Math.random){
 const lv=level(progress.xp),misses=progress.rareMisses.roam;
 const i=encounter(lv,rand,misses>=ROAM_RARE_LIMIT-1,cardBoost(loadoutCards()));
 if(lv>=3)progress.rareMisses.roam=isRare(wild[i])?0:misses+1;
 return i;
}
function foeOf(g){return g.trueBoss&&globalThis.oukanTrueBattle?globalThis.oukanTrueBattle.foeFor(g):g.flickFoe||(g.endless?g.endless.foe:g.targeted?allMonsters[g.huntIndex]:(g.run?trail:g.wild?wild:foes)[g.e])}
const vanillaCombatFoeBeforeCave=g=>g.run&&(g.forestRules||g.depthZone||g.balanceVersion===2)?trailCombatFoe(g.e,g.forestRules,g.depthZone,g.balanceVersion):g.balanceVersion===2&&!g.wild&&!g.targeted&&!g.endless&&!g.trueBoss&&!g.flickFoe?duelBalance[g.e]||foeOf(g):foeOf(g);
const goldShadowForLevel=(f,lv)=>{
 const steps=Math.min(5,Math.max(0,Math.floor((lv-3)/5)));
 return steps?{...f,hp:f.hp+steps*7,jabBonus:(f.jabBonus||0)+steps,heavyBonus:(f.heavyBonus||0)+steps}:f;
};
const combatFoe=g=>{const base=vanillaCombatFoeBeforeCave(g),i=trail.indexOf(foeOf(g));const f=g.zone&&i>=0?trailCombatFoe(i,g.zone==='forest',g.zone,2):base;const tactics=g.targeted?caveTactics[i]:null;const resolved=tactics?{...f,...tactics}:f;return g.wild&&resolved.name==='金色の影'?goldShadowForLevel(resolved,g.lv):resolved};
function rollDamage(base,rand){return base>0?Math.max(1,base+Math.floor(rand()*3)-1):0}
function fresh(e,b=0,a=0,lv=1,isWild=false,c=0,cards=[]){
 const armor=armors[a], foe=(isWild?wild:foes)[e];const perks=cardBoost(cards),baseHp=23+hpGrowth(lv)+armor.max,max=baseHp+Math.round(baseHp*(HERO_HP_RATES[c]||0))+(perks.hp||0);
 return {e,b,a,lv,c,wild:isWild,turn:0,hp:max,max,foe:foe.hp,mp:openingKi(armor,c,perks),perks,cards,logs:[],end:null};
}
// Unique decisions for ordinary encounters; endless keeps the established climb.
const surfaceOmens={
 '灰盾の番兵':{wall:['灰盾の構え','攻撃なし。灰盾で普通の斬撃を受け止める。'],jab:['番兵の突き','盾を開いて短く突く。']},
 '白角の魔獣':{wall:['踏み直し','攻撃なし。前脚を引いて次に備える。'],jab:['角の横払い','頭を振って間合いを払いのける。'],heavy:['白角の跳ね上げ','体を低くしてから、角で突き上げる。']},
 '鏡の剣士':{wall:['鏡構え','攻撃なし。こちらの斬撃を鏡写しに受け流す。'],jab:['返し突き','鏡のように素早く型を反す。'],heavy:['合わせ斬り','こちらの間合いに合わせ、一気に踏み込む。']},
 '霜面の剣客':{wall:['雪上のすり足','攻撃なし。足を止めず、普通の斬撃をかわす。'],jab:['雪踏みの突き','軸足を崩さず、短く突く。'],heavy:['霜面の抜き打ち','踏み込む足を替え、一息に斬り抜ける。']},
 '蝕陽の闘王':{wall:['蝕陽の盾','攻撃なし。大盾の陰に身を置く。'],jab:['盾縁打ち','盾の縁をぶつけ、間合いを押す。'],heavy:['蝕陽の断ち割り','大盾を引き、重い斬撃を落とす。']},
 '渡り門の金剛神':{wall:['鉄門の構え','攻撃なし。大剣を立て、普通の斬撃を止める。'],jab:['石敷きの踏み込み','石を踏み締めて、短い剣筋で迫る。'],heavy:['金剛の門落とし','両手で剣を振り上げ、門を下ろすように叩きつける。']},
 'ラウル':{wall:['空の構え','攻撃なし。剣を下ろしたまま普通の斬撃を外す。'],jab:['遅れ突き','歩幅を外し、剣先だけを差し込む。'],heavy:['裏拍子の斬り','一拍外してから深く踏み込む。']},
 '苔むす番人':{wall:['苔盾の引き寄せ','攻撃なし。苔むした盾を体ごと構える。'],jab:['木槌の小突き','盾の脇から枝を振る。'],heavy:['根締めの打撃','踏ん張ったまま木槌を振り下ろす。']},
 '風切りイタチ':{wall:['草陰へ','攻撃なし。身を低くするので普通の斬撃が当たりにくい。'],jab:['足首かすめ','足元を走り抜けざまにかすめる。'],heavy:['風切り返し','一度通り過ぎてから、向きを変えて飛び戻る。']},
 '遠吠えの狼':{wall:['遠吠え','攻撃なし。間合いを外して次の跳躍に備える。'],jab:['探り噛み','低く走って牙をかすめる。'],heavy:['追い牙','下がった間合いを飛び越え、牙で食いつく。']},
 '石の守護者':{wall:['石腕を重ねる','攻撃なし。石の腕を重ねて斬撃を受ける。'],jab:['岩肘で押す','片腕だけで距離を押し戻す。'],heavy:['石腕振り落とし','組んだ腕を持ち上げて叩きつける。']},
 '金色の影':{wall:['金毛の残像','攻撃なし。残像を残して斬撃をかわす。'],jab:['金線の爪','金色の軌跡を引いて引っかく。'],heavy:['金閃の飛び込み','離れた位置から、一息に間合いを詰める。']},
 '沼地のスライム':{wall:['粘膜を丸める','攻撃なし。固めた粘膜で普通の斬撃を受け流す。'],jab:['泥しぶき','柔らかく広がり、泥を跳ね上げる。']},
 '草原の突進獣':{jab:['角先で払う','踏ん張る前に、小さく角を振る。'],wall:['足場を探す','攻撃なし。足元を確かめる。']},
 '森の古兵':{wall:['古盾の受け','攻撃なし。連続した斬撃を古盾で止める。'],jab:['柄打ち','柄を前に出し、短く打つ。'],heavy:['古兵の大槌','武器を頭上へ回してから振り下ろす。']},
 '幻灯の狐':{wall:['狐火の残像','攻撃なし。普通の斬撃が残像をすり抜ける。'],jab:['灯の脇を駆ける','残光を引きながら足元を払う。'],heavy:['消え際の飛びつき','幻の明かりが消えるのと同時に飛びかかる。']},
 '森哭きの巨樹':{wall:['枝の垣根','攻撃なし。枝を交差させて普通の斬撃を防ぐ。'],jab:['しなる枝','枝先をしならせて打つ。'],heavy:['大枝落とし','太い枝を持ち上げて落とす。']}
};
function surfaceIntent(g,f){
 if(g.endless||g.trueBoss)return null;
 const afterHalf=g.foe*2<=f.hp, t=g.turn;
 switch(f.name){
  case '森の古兵':return t===0?'heavy':afterHalf?['jab','heavy','wall','jab'][t%4]:t%2===1&&g.lastAction==='attack'?'wall':null;
  case '幻灯の狐':return t%3===1?null:afterHalf&&t%3===2?'heavy':g.lastAction==='spell'?'wall':null;
  case '苔むす番人':return t%3===1&&g.lastAction==='attack'?'wall':null;
  case '風切りイタチ':return t%3===2&&g.lastAction==='charge'?'heavy':t%3===1&&g.lastAction==='guard'?'wall':null;
  case '遠吠えの狼':return t%4===1?'heavy':t%4===2?'jab':t%4===0?'wall':null;
  case '石の守護者':return t%4===1?'heavy':t%4===2?'jab':t%4===0?'wall':null;
  case '金色の影':return afterHalf?['jab','heavy','wall','jab'][t%4]:t>0&&t%2===0&&g.lastAction==='spell'?'wall':null;
  case '白角の魔獣':return t===0?null:afterHalf?['heavy','jab','wall','jab'][t%4]:null;
  case '鏡の剣士':return t%3===1&&g.lastAction==='attack'?'wall':t%3===2&&g.lastAction==='charge'?'heavy':null;
  case '霜面の剣客':return !isHidden(g)&&afterHalf?['jab','heavy','wall','jab'][t%4]:null;
  case '蝕陽の闘王':return afterHalf?['heavy','jab','heavy','wall'][t%4]:null;
  case '渡り門の金剛神':return afterHalf?['jab','heavy','wall','jab'][t%4]:null;
  default:return null;
 }
}
function reacting(g){return (g.endless||(!combatFoe(g).underworldTactics&&!combatFoe(g).cavePlan))&&foeOf(g).reactive===true&&g.chargeStreak>=2}
function planIntent(g,rand=Math.random){
 if(g.trueBoss&&globalThis.oukanTrueBattle)return globalThis.oukanTrueBattle.planIntent(g);
 const f=combatFoe(g);
 if(g.run&&g.forestRules){
  if(g.e===0)return g.forestLast==='wall'||rand()<.49?'jab':'wall';
  if(g.e===1)return g.forestLast==='windup'?'rush':g.turn%3===1?'windup':'jab';
  if(g.e===9){
   if(g.forestLast==='roots')return 'rootJab';
   if(g.foe*2<=f.hp&&!g.forestRootUsed)return 'roots';
   if(g.foe*2<=f.hp)return ['jab','heavy','wall','jab'][g.turn%4];
  }
 }
 if(f.underworldTactics&&!g.endless)return planUnderworldIntent(g,f);
 if(f.frostBear){
  if(g.endless)return ['wall','heavy','jab','heavy'][g.turn%4];
  return g.foe*2<=f.hp?['bearBrace','bearSlam','bearRecover','heavy'][g.turn%4]:f.script[g.turn%4];
 }
 if(f.frostBoss&&!g.endless&&g.foe*2<=f.hp)return ['heavy','jab','heavy','wall'][g.turn%4];
 const surface=surfaceIntent(g,f);if(surface)return surface;
 const cavePlan=!g.endless&&(g.depthZone==='cave'?f.cavePlan:g.targeted?f.cavePlan:null);
 if(cavePlan)return cavePlan(g,f);
 if(reacting(g))return 'heavy';
 if(f.randomMoves){const x=rand();return x<.45?'jab':x<.75?'wall':'heavy'}
 if(isHidden(g))return ['jab','wall','heavy'][Math.floor(rand()*3)];
 return f.script[g.turn%f.script.length]
}
function intent(g){return g.nextMove||planIntent(g)}
const bladeProcMap=Object.freeze({
 0:{spellPierce:'flame'},2:{heal:'moon'},3:{surge:'thunder'},4:{heal:'mend'},
 5:{charged:'charge-leaf'},6:{chargeHit:'fang'},7:{riposte:'spear'},8:{chip:'chip-steel'},
 9:{guardKi:'guard-ghost'},10:{heal:'drain'},11:{chain:'chain'},12:{finish:'finish'},
 13:{guardKi:'guard-wood'},14:{spellPierce:'pierce-crystal'},15:{spellPierce:'pierce-bone'},
 17:{attackPierce:'pierce-rapier'},19:{charged:'charge-wind'},20:{chip:'chip-hammer'},22:{echo:'echo'}
});
function step(g,a,rand=Math.random){
 if(g.end||(!['attack','charge','guard','spell'].includes(a)&&!(a==='wait'&&g.flickFoe))||(a==='spell'&&g.mp<spellCost(g)))return g;
 const move=g.nextMove||planIntent(g,rand);
 const covered=Boolean(g.trueBoss&&globalThis.oukanTrueBattle?.isCover(g,move));
 if(a==='guard'&&move==='rootJab')return g;
 const n={...g,logs:[...g.logs],gearProc:null}, m=moves[move]?.base||move, raw=foeDamage(combatFoe(g),move,g.turn), armor=armors[g.a];
 const d=rollDamage(raw,rand),atk=attackGrowth(g.lv),perks=g.perks||{},blade=effectiveWeapon(g.b);
 let msg=a==='wait'?'時間切れ。':'',hit=0,hurt=d;
 const markProc=kind=>{const spec=bladeProcMap[g.b]?.[kind];if(spec&&!n.gearProc)n.gearProc=spec;};
 const addKi=(amount)=>{const before=n.mp;n.mp=Math.min(MP_MAX,before+amount);return n.mp-before};
 const endurance=g.endless?endlessPressure(g.endless.wins+1):null;
 const healHp=(amount)=>{
  const before=n.hp;
  if(endurance&&amount>0&&before<g.max){
   const tenths=amount*endurance.heal+(n.healRemainder||0);
   amount=Math.floor(tenths/10);n.healRemainder=tenths%10;
  }
  n.hp=Math.min(g.max,before+amount);return n.hp-before
 };
 if(a==='attack'){
  const attackPierce=Boolean(blade.attackPierce||perks.attackPierce);
  const openHit=m!=='wall'||attackPierce;
  const oldEdge=openHit?edrenEdge(g):0,swordEdge=openHit?edrenDamage(g):0;
  const chain=m!=='wall'&&g.attackStreak?(blade.attackChain||0):0;
  const finish=m!=='wall'&&g.foe*3<=combatFoe(g).hp?(blade.finisher||0):0;
  const charged=m!=='wall'&&g.chargeStreak?(blade.afterCharge||0):0;
  const echo=m!=='wall'&&g.lastAction==='spell'?(blade.afterSpell||0):0;
  const counterGap=m!=='wall'&&g.lastGuardedHeavy?(blade.afterHeavyGuard||0):0;
  const firstAttack=(!g.firstAttackProc&&openHit)?(perks.firstAtk||0):0;
  hit=m==='wall'&&!attackPierce?1+(blade.chip||0):rollDamage(weaponAttack(blade)+atk+(perks.atk||0)+swordEdge+chain+finish+charged+echo+counterGap+firstAttack,rand);
  msg='こうげき：'+hit+'ダメージ。'+(swordEdge?' 剣勢でダメージ＋'+swordEdge+'。':'')+(chain?' 連撃！':'')+(finish?' 追い打ち！':'')+(charged?' ため斬り！':'')+(echo?' 残響斬り！':'')+(counterGap?' 踏み返し！':'');
  if(hit>0){
   if(openHit){
    n.firstAttackProc=true;
    if(g.c===4){n.edrenEdge=Math.min(EDREN_EDGE_MAX,oldEdge+EDREN_EDGE_STEP);if(n.edrenEdge>oldEdge&&hit<g.foe)msg+=' 剣勢が上がった（次の通常攻撃＋'+edrenDamage(n)+'）。';}
   }
   if(firstAttack)msg+=' 岩尾のサソリでダメージ＋'+firstAttack+'。';
   if(m==='wall'){
    if(attackPierce){if(blade.attackPierce)markProc('attackPierce');msg+=' 盾を貫通！';}
    else if(blade.chip){markProc('chip');msg+=' 盾越しに打ち込んだ。';}
   }else if(echo)markProc('echo');
   else if(finish)markProc('finish');
   else if(chain)markProc('chain');
   else if(charged)markProc('charged');
  }
  if(blade.attackKi&&m!=='wall'){const gained=addKi(blade.attackKi);if(gained){markProc('chargeHit');msg+=' 気力＋'+gained+'。'}}
 }
 if(a==='charge'){
  const baseKi=chargeGain(g),gained=addKi(chargeGain(g,m==='wall'));n.firstChargeProc=true;hurt=d?d+chargeExtra(g,d):0;
  const heal=m==='wall'?healHp(armor.chargeWallHeal||0):0;
  msg='ため：気力＋'+gained+(gained>baseKi?'（'+perkCardLabel(g,'wallCharge','霞の獣')+' ＋'+(gained-baseKi)+'）':'')+'。'+(d&&!covered?' 無防備で被ダメージ＋'+chargeExtra(g,d)+'。':'')+(heal?' HP＋'+heal+'。':'');
 }
 if(a==='guard'){
  hurt=guardDamage(d,armor.block,armor.flat)-(perks.guard||0);msg='まもり：被ダメージを抑えた。';
  const owl=heavyGuardKi(g,Boolean(d),move),guardPower=guardGain(g,Boolean(d),move),gained=addKi(guardPower);
  if(gained)msg+=' 気力＋'+gained+(owl&&gained>guardPower-owl?'（吹雪梟）':'')+'。';
  if(d&&blade.guardKi&&gained>guardPower-blade.guardKi)markProc('guardKi');
  if(d){
   hit=(blade.riposte||0)+(armor.riposte||0);
   if(hit){if(blade.riposte)markProc('riposte');msg+=' 反撃：'+hit+'ダメージ。';}
  }
 }
 if(a==='spell'){
  n.mp-=spellCost(g);
  const boost=heroSpellBonus(g), surge=blade.surge&&g.mp>=blade.surge.at?blade.surge.bonus:0;
  hit=rollDamage(weaponSpell(blade)+atk+(perks.atk||0)+boost+surge+(perks.spell||0),rand);
  const slippedShield=m==='wall'&&g.c===2&&!blade.pierce;
  if(m==='wall'&&!blade.pierce&&!slippedShield)hit=Math.ceil(hit/2);
  const stopped=Boolean(blade.interrupt&&m==='heavy'&&d&&hit<g.foe);
  if(stopped)hurt=0;
  if(stopped&&blade.interruptFx)n.gearProc=blade.interruptFx;
  const weaponHeal=(blade.heal||0)+(blade.drain?Math.floor(Math.min(hit,g.foe)/2):0);
  const heal=healHp(weaponHeal+(perks.heal||0)),pierced=m==='wall'&&blade.pierce&&hit>0;
  const spellKi=hit>0&&armor.spellHitKi?addKi(armor.spellHitKi):0;
  if(pierced)markProc('spellPierce');
  if(surge&&hit>0)markProc('surge');
  if(weaponHeal>0&&heal>0)markProc('heal');
  msg='必殺・'+blade.name+'：'+hit+'ダメージ。'+(garethFull(g)?' 渾身の一撃！':'')+(surge?' 過充電！':'')+(pierced?' 盾を貫通！':slippedShield?' 盾の隙を突いた！':'')+(stopped?' 敵の攻撃を止めた。':'')+(heal?' HP＋'+heal+'。':'')+(spellKi?' '+armor.name+'で気力＋'+spellKi+'。':'');
 }
 const lastStand=g.hp*2<=g.max?(armor.lastStand||0):0;
 hurt=Math.max((a==='charge'&&d&&chargeRisk(g)>0)?1:0,hurt-armor.flat-lastStand-(perks.def||0));
 if(a==='guard'&&d&&armor.flat>=2)hurt=Math.max(hurt,Math.ceil(d*.15));
 if(g.c===4&&g.hp*2<=g.max&&hurt>0){const relief=Math.min(hurt,Math.max(1,Math.round(hurt*.20)));hurt-=relief;msg+=' 踏ん張りで被ダメージ−'+relief+'。';}
 n.foe=Math.max(0,g.foe-hit);
 if(n.foe&&a==='spell'&&perks.spellDef&&hurt>0){const reduced=Math.min(hurt,perks.spellDef);hurt-=reduced;msg+=' 骸冠の竜で被ダメージ−'+reduced+'。';}
 if(n.foe&&m==='heavy'&&d&&!g.firstHeavyProc){n.firstHeavyProc=true;if(perks.firstHeavy&&hurt>0){const reduced=Math.min(hurt,perks.firstHeavy);hurt-=reduced;msg+=' '+perkCardLabel(g,'firstHeavy','蝕陽の闘王')+'で被ダメージ−'+reduced+'。';}}
 if(covered&&n.foe&&hurt>0){
  const left=globalThis.oukanTrueBattle.coverDamage(g,move,hurt);
  if(left<hurt)msg+=' '+globalThis.oukanTrueBattle.coverLog;
  hurt=left;
 }
 if(combatFoe(g).frostBoss&&!g.endless&&n.foe&&g.foe*2>combatFoe(g).hp&&n.foe*2<=combatFoe(g).hp)msg+=' 大猪が斜面を蹴り、突進の間隔を詰めた。';
 const erosion=n.foe?(endurance?.damage||0):0;
 const received=n.foe?hurt+erosion:0;
 const underworldTactic=!g.endless&&combatFoe(g).underworldTactics;
 if(underworldTactic){
  if(underworldTactic.phase&&n.foe&&g.foe*2>combatFoe(g).hp&&n.foe*2<=combatFoe(g).hp)msg+=' '+underworldTactic.phaseLine;
  if(underworldTactic.drainHeavy&&m==='heavy'&&a!=='guard'&&received&&hurt&&n.mp>0){n.mp--;msg+=' 残り火で気力−1。';}
 }
 if(g.trueBoss){
  const battle=globalThis.oukanTrueBattle;
  const lost=battle.kiLoss?.(move,a,received,n.mp)||0;
  if(lost){n.mp-=lost;msg+=' 灯喰いで気力−'+lost+'。';}
  if(n.foe&&g.foe*2>battle.foeFor(g).hp&&n.foe*2<=battle.foeFor(g).hp&&battle.phaseLine)msg+=' '+battle.phaseLine;
 }
 n.talismanSpent=false;
 if(received){n.hp=Math.max(0,n.hp-received);if(hurt)msg+=' '+hurt+'ダメージを受けた。';if(erosion)msg+=' 侵食でHP−'+erosion+'。'}
 if(!n.hp&&g.run&&!g.endless&&g.talismanReady){
  n.hp=1;n.talismanReady=false;n.talismanSpent=true;msg+=' 身代わり札でHP1で踏みとどまった！';
 }
 n.turnDamage={dealt:hit,received};
 if(a==='guard'&&m==='wall'&&armor.wallGuardHeal&&n.hp>0){const healed=healHp(armor.wallGuardHeal);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(a==='guard'&&d&&armor.guardHeal&&n.hp>0&&!n.talismanSpent){const healed=healHp(armor.guardHeal);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(a==='guard'&&m==='heavy'&&d&&armor.guardHeavyHeal&&n.hp>0&&!n.talismanSpent){const healed=healHp(armor.guardHeavyHeal);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。';}
 if(a==='guard'&&d&&n.hp>0&&!n.talismanSpent){
  if(!g.firstGuardProc){n.firstGuardProc=true;const healed=healHp(perks.firstGuardHeal||0);if(healed)msg+=' 骸骨衛兵でHP＋'+healed+'。';}
  if(m==='heavy'&&n.foe){const healed=healHp(perks.heavyGuardHeal||0);if(healed)msg+=' 雪崩の大猪でHP＋'+healed+'。';}
 }
 if(armor.regen&&n.hp>0&&!n.talismanSpent){const healed=healHp(armor.regen);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(g.forestRules){
  n.forestLast=move;
  if(n.foe>0&&move==='windup')msg+=' 突進獣が踏ん張った。次は強い突進。';
  if(n.foe>0&&move==='roots'){n.forestRootUsed=true;msg+=' 足元に根が絡んだ。次は必殺「巨樹の震撃」。まもり不可。';}
  if(n.foe>0&&move==='rootJab')msg+=' 絡み根がほどけた。';
  if(g.e===9&&n.foe>0&&g.foe*2>combatFoe(g).hp&&n.foe*2<=combatFoe(g).hp)msg+=' 巨樹が根を張り、動きが変わった。';
 }
 n.lastGuardedHeavy=a==='guard'&&m==='heavy'&&d>0;n.attackStreak=a==='attack'&&m!=='wall';n.turn++;n.chargeStreak=a==='charge'?(g.chargeStreak||0)+1:0;n.end=n.foe===0?'win':n.hp===0?'loss':null;n.nextMove=n.end?null:planIntent(n,rand);n.lastAction=a;
 if(n.end==='win'&&(g.run||g.endless)){n.cardWinHeal=healHp(perks.winHeal||0);if(n.cardWinHeal)msg+=' 虚ろ灯でHP＋'+n.cardWinHeal+'。';}
 n.logs.unshift(msg);return n;
}
function medal(g){return g.end==='win'?1+(g.turn<=7?1:0)+(g.hp>=Math.ceil(g.max*.4)?1:0):0}
function victories(p){return Object.values(p).filter(v=>Number(v)>0).length}

blades.push(
 {name:'雷鳴の剣',spell:15,cost:5,drop:true,tip:'敵の盾が下がった手を狙おう。'},
 {name:'宵月の剣',spell:8,heal:6,drop:true,tip:'必殺で連戦中の体力を立て直せる。'});
armors.push(
 {name:'毛皮の外套',drop:true,mp:1,flat:0,charge:1,block:5,max:1},
 {name:'黒曜の鎧',drop:true,mp:1,flat:2,charge:4,block:4,max:3,gain:1});
const trail=[
 {name:'沼地のスライム',rank:'common',symbol:'沼',hp:13,style:'守り多め',script:['wall','jab','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'草原の突進獣',rank:'common',symbol:'牙',hp:15,style:'攻め多め',script:['jab','heavy','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'森の古兵',rank:'uncommon',symbol:'森',hp:17,style:'最初に大振り',script:['heavy','wall','jab','wall'],xp:3,tier:0},
 {name:'洞窟の鎧虫',rank:'common',symbol:'甲',hp:20,style:'盾で粘る',script:['wall','jab','wall','heavy'],xp:3,tier:1,loot:'a3'},
 {name:'霞の獣',rank:'uncommon',symbol:'霞',hp:19,style:'ときどき予告不能',script:['wall','jab','wall','jab'],xp:4,tier:1,masked:true},
 {name:'岩尾のサソリ',rank:'uncommon',symbol:'尾',hp:21,style:'毎ターン行動を抽選',randomMoves:true,script:['jab'],xp:4,tier:1},
 {name:'幻灯の狐',rank:'rare',symbol:'幻',hp:20,style:'レア・ときどき予告不能',script:['wall','jab','wall','jab'],xp:6,tier:1,loot:'b4',masked:true},
 {name:'鉱脈ゴーレム',rank:'boss',symbol:'鉱',hp:25,style:'ためを見て鉱石の腕で反撃',reactive:true,script:['wall','jab','wall','jab','heavy'],xp:6,tier:2,loot:'a4'},
 {name:'影喰いの王',rank:'boss',symbol:'王',hp:24,style:'ときどき予告不能',script:['wall','jab','wall','heavy'],xp:6,tier:2,loot:'b4',masked:true}
];
for(const [monster] of dungeonData.additions)trail.push(monster);
const legacyTrailLength=trail.length;
for(const [monster] of frostRoster)trail.push(monster);
const lateUnderworldTrailIds=lateUnderworldRoster.map((_,i)=>trail.length+i);
for(const [monster] of lateUnderworldRoster)trail.push(monster);
const underworldDef=dungeonData.dungeons.find(d=>d.id==='underworld');
underworldDef.normal.push(...lateUnderworldTrailIds);
const underworldTactics={
 '霞の獣':{
  style:'霞に伏せ、気力をため続ける相手には飛びかかる',
  script:['wall','jab','jab','heavy'], punishCharge:true,
  omens:{wall:['霞伏せ','攻撃なし。低い霞に姿を沈める。'],jab:['霞走り','霞の縁から横へ回り込み、浅く爪を走らせる。'],heavy:['霞裂き','霞を割って、全身で飛びかかる。']}
 },
 '骸骨衛兵':{
  style:'槍で牽制し、盾の裏で握り直してから突く',
  script:['jab','wall','heavy','jab','wall'],
  omens:{wall:['盾裏の持ち替え','攻撃なし。盾で隠しながら、槍を深く握り直す。'],jab:['足止めの石突き','槍の石突きで足元を狙う。'],heavy:['骨まで穿つ','盾を横へどけ、握り直した槍で強く突く。']}
 },
 '骨羽の鴉':{
  style:'二度続けてついばみ、高みに逃れてから急降下する',
  script:['jab','jab','wall','heavy','jab'],
  omens:{wall:['骨羽の舞い上がり','攻撃なし。頭上に逃れて斬撃の届きにくい高さを取る。'],jab:['返り嘴','かすめるように飛び、すれ違いざまに嘴で突く。'],heavy:['骨羽の墜撃','高く取った位置から体ごと落ちてくる。']}
 },
 '火車の亡霊':{
  style:'重い轍を刻んでから勢いを落とし、次の突進に備える',
  script:['heavy','jab','wall','heavy','wall'],
  omens:{wall:['車輪の空回り','攻撃なし。空回りする車輪の向きを立て直す。'],jab:['煤はね','車輪の縁が跳ね、横から打ちつける。'],heavy:['焼けた轍','車輪が地を噛み、重い車軸ごと突っ込む。']}
 },
 '墓守の冥犬':{
  style:'先に強く噛みつき、息を整えてから低く狙い直す',
  script:['heavy','wall','jab','jab','wall'],
  omens:{wall:['墓石の陰','攻撃なし。墓石の陰に引いて息を整える。'],jab:['足狙いの牙','頭を低くして足首を狙う。'],heavy:['墓守の喰らいつき','前足を踏み込み、顎を大きく開く。']}
 },
 '鎖引きの亡者':{
  style:'鎖をたぐって間合いを変える。ため続けると長い鎖が伸びてくる',
  script:['wall','jab','heavy','wall','jab'], punishCharge:true,
  omens:{wall:['鎖をたぐる','攻撃なし。鎖を胸の前に束ね、長さを測っている。'],jab:['枷の引き戻し','たるんだ鎖を引いて、足元を払う。'],heavy:['鎖の振り抜き','鎖をいっぱいまで伸ばして、遠間を叩きつける。']}
 },
 '虚ろ灯':{
  style:'灯を閉じてから残り火を吐く。残り火をまもらずに受けると気力を失う',
  script:['wall','heavy','jab','jab','wall'], drainHeavy:true,
  omens:{wall:['灯を伏せる','攻撃なし。覆いの奥に残り火をため込む。'],jab:['迷い火','散った火が足元を追ってくる。'],heavy:['残り火の逆流','まもらずにダメージを受けると気力−1。']}
 },
 '影喰いの王':{
  style:'影を閉じてから噛みつく。半分を切ると覆いを捨て、間合いを詰める',
  script:['wall','heavy','jab','wall','jab'], phase:['jab','heavy','jab','heavy','wall'],
  phaseLine:'影喰いの王が影の覆いを振り捨てた。攻撃の間隔が詰まる。',
  omens:{wall:['影の覆い','攻撃なし。垂れた影で身体を覆う。'],jab:['足下の影牙','伸びた影が足元に食らいつく。'],heavy:['影喰い','影が口を開け、正面から身体ごと呑み込もうとする。']}
 },
 '冥府の渡し守':{
  style:'櫂で前を塞ぎ、無防備なためを見逃さない。半分を切ると櫂を持ち替える',
  script:['wall','jab','wall','heavy','jab'], phase:['jab','wall','heavy','jab','heavy'], punishCharge:true,
  phaseLine:'渡し守が櫂を逆手に持った。次から、横薙ぎを交えながら打ち込んでくる。',
  omens:{wall:['櫂の横構え','攻撃なし。櫂を横に寝かせ、通り道を塞ぐ。'],jab:['渡し場の石突き','櫂の柄を短く持ち、先端だけで間を突く。'],heavy:['逆波の横薙ぎ','櫂を長く取って振る。ためを続けた相手には、牽制の手でもこれを選ぶ。']}
 },
 '骸冠の竜':{
  style:'骨翼を畳んで顎を守る。半分を切ると骨翼を開いて連続で襲う',
  script:['jab','wall','heavy','jab','wall'], phase:['heavy','jab','heavy','wall','jab'],
  phaseLine:'骸冠の竜が両翼を大きく開いた。顎と尾を交互に振りながら迫る。',
  omens:{wall:['骨翼の傘','攻撃なし。骨の翼を畳んで顎を隠す。'],jab:['骨尾打ち','尾の先だけが素早く横から走る。'],heavy:['骸冠の咬砕','冠を振り上げ、硬い顎で足場ごと噛み砕く。']}
 }
};
for(const i of [...underworldDef.normal,...underworldDef.rare,...underworldDef.bosses]){
 const foe=trail[i], tactics=underworldTactics[foe.name];
 if(tactics)Object.assign(foe,{underworldTactics:tactics,style:tactics.style,omens:tactics.omens});
}
function planUnderworldIntent(g,f){
 const tactic=f.underworldTactics;
 const pattern=tactic.phase&&g.foe*2<=f.hp?tactic.phase:tactic.script;
 const next=pattern[g.turn%pattern.length];
 // Punish only the first reserved jab in the cycle: guarding/charging windows are never replaced.
 return tactic.punishCharge&&g.chargeStreak>=2&&next==='jab'&&g.turn%pattern.length===pattern.indexOf('jab')?'heavy':next;
}
// Tuned after the starter forest: more HP and dangerous openings deeper down.
const trailTuning={
 3:{hp:24,heavyBonus:2},5:{hp:25,heavyBonus:2},10:{hp:22,jabBonus:1},11:{hp:25,heavyBonus:2},
 7:{hp:34,jabBonus:1,heavyBonus:3},12:{hp:38,jabBonus:1,heavyBonus:3},
 4:{hp:26,jabBonus:1,heavyBonus:3,script:['wall','jab','heavy','jab']},
 13:{hp:26,jabBonus:2,heavyBonus:3,script:['wall','jab','heavy','jab']},
 14:{hp:24,jabBonus:2,heavyBonus:3,script:['jab','wall','heavy','jab']},
 15:{hp:29,jabBonus:1,heavyBonus:3},16:{hp:29,jabBonus:1,heavyBonus:3},
 8:{hp:38,jabBonus:2,heavyBonus:4},17:{hp:44,jabBonus:2,heavyBonus:4},18:{hp:48,jabBonus:2,heavyBonus:4}
};
for(const [i,tuning] of Object.entries(trailTuning))Object.assign(trail[i],tuning,{pressure:[3,5,7,10,11,12].includes(Number(i))?10:8});
// Apply only to new encounters in Forest; keep existing battles, hunts and other zones intact.
const forestProfiles={0:{...trail[0],hp:15,jabBonus:0},1:{...trail[1],hp:17,jabBonus:1},9:{...trail[9],hp:25,jabBonus:0,heavyBonus:0}};
function forestTrailFoe(id,enabled){return enabled&&Object.hasOwn(forestProfiles,id)?forestProfiles[id]:trail[id]}
const depthProfiles=Object.fromEntries(['cave','underworld'].map(zone=>{
 const def=dungeonData.dungeons.find(d=>d.id===zone),deep=zone==='underworld';
 return [zone,Object.fromEntries([...def.normal,...def.rare,...def.bosses].map(i=>{
  const foe=trail[i],boss=def.bosses.includes(i);
  return [i,{...foe,hp:Math.round(foe.hp*(deep?(boss?1.18:1.12):(boss?1.11:1.10))),
   jabBonus:(foe.jabBonus||0)+(deep||boss?1:0),heavyBonus:(foe.heavyBonus||0)+(deep?(boss?3:2):1)}];
 }))];
}));

const caveTactics={
 3:{
  style:'連続で斬り込む相手には甲殻を閉じる',
  cavePlan:g=>g.turn===0?'wall':g.turn%4===3?'heavy':g.turn%4===2&&g.attackStreak?'wall':'jab',
  omens:{jab:['鉤脚返し','甲殻のすき間から前脚を振る。'],wall:['甲殻閉じ','攻撃なし。甲殻を閉じて通常攻撃を防ぐ。'],heavy:['甲殻押し','前脚を踏ん張って、硬い甲殻ごと押し込む。']}
 },
 5:{
  style:'ためを見て尾を振り上げる。尾を振ったあとは一度身を縮める',
  cavePlan:g=>g.turn%3===2?'wall':g.turn%3===1?(g.chargeStreak?'heavy':'jab'):'jab',
  omens:{jab:['鋏の間合い','鋏で牽制し、ための隙をうかがう。'],wall:['尾を引く','攻撃なし。尾を戻して体を縮める。'],heavy:['毒針突き','尾を高く掲げてから足元へ突き下ろす。']}
 },
 10:{
  style:'低空を二度かすめ、天井へ上がってから急降下する',
  cavePlan:g=>['jab','jab','wall','heavy','wall'][g.turn%5],
  omens:{jab:['晶翼かすめ','水晶の翼で低空から斬りつける。'],wall:['天井へ退く','攻撃なし。天井近くへ飛んで斬撃を避ける。'],heavy:['落晶の急降下','翼を畳み、真上から勢いよく突っ込む。']}
 },
 11:{
  style:'箱を閉じて待ち伏せる。HPが半分以下になると、蓋を開いて続けて噛みつく',
  cavePlan:(g,f)=>g.foe*2<=f.hp?['heavy','jab','jab','wall'][g.turn%4]:['wall','heavy','wall','jab'][g.turn%4],
  omens:{jab:['留め金噛み','蓋の縁を噛み合わせる。'],wall:['鉱箱のふり','攻撃なし。蓋を閉じて刃を弾く。'],heavy:['箱ごとの飛びつき','蓋を大きく開き、箱ごと跳ねて噛みつく。']}
 },
 19:{
  style:'地中で間合いを詰め、岩盤を割って飛び出す。着地後にもう一度角を振る',
  cavePlan:g=>['wall','heavy','jab','jab'][g.turn%4],
  omens:{jab:['晶角すくい','地表すれすれから角で足元を払う。'],wall:['岩盤潜り','攻撃なし。地面に潜るので通常攻撃が届きにくい。'],heavy:['岩盤割り','足元の岩を割って晶角から突き上げる。']}
 },
 7:{
  style:'ため続けると岩腕を振り下ろす。岩腕で打つ間には必ず立て直しがある',
  cavePlan:g=>g.turn===0||g.turn%4===3?'wall':g.turn%4===1?(g.chargeStreak>=1?'heavy':'jab'):'jab',
  omens:{jab:['鉱腕の横打ち','鉱石の腕を横に振る。'],wall:['鉱脈の盾','攻撃なし。両腕を胸に重ねて刃を防ぐ。'],heavy:['坑道砕き','ために反応して、岩の腕を頭上から振り下ろす。']}
 },
 12:{
  style:'胴を丸めて長い体を一気に伸ばす。HPが半分以下になると足払いを織り交ぜる',
  cavePlan:(g,f)=>g.foe*2<=f.hp?['jab','jab','heavy','wall'][g.turn%4]:['wall','heavy','jab','heavy','wall'][g.turn%5],
  omens:{jab:['節脚払い','胴をくねらせ、多数の脚で素早く足元を打つ。'],wall:['晶殻巻き','攻撃なし。体を丸めて硬い殻を外側に向ける。'],heavy:['百節の押し波','長い胴を一気に伸ばして押し潰しに来る。まもりで軽減できる。']}
 }
};
for(const [id,tactics] of Object.entries(caveTactics)){
 const foe=depthProfiles.cave[id];
 if(!foe||!trail[id])throw Error('Missing cave tactic foe: '+id);
 Object.assign(foe,tactics);

}

const legacyFrostPass={id:'frost',name:'霜の峠',title:'霜の峠',rounds:7,level:8,normal:[2,3,5,10,11],rare:[6],bosses:[1],rareRate:.17,text:'北街道の坂を登り、吹きさらしの峠を越える。'};
const ODD_CATALOG_ID=32;
const frostCatalogIds=frostRoster.map((_,i)=>ODD_CATALOG_ID+1+i);
const frostTrailIds=frostRoster.map((_,i)=>legacyTrailLength+i);
const lateUnderworldCatalogIds=lateUnderworldRoster.map((_,i)=>ODD_CATALOG_ID+1+frostRoster.length+i);
const frostPass={...legacyFrostPass,text:'街道宿へ向かう雪道。見張り小屋を越えた峠の奥に、冥界の渡し場へ下る古い道がある。',revision:2,normal:[...frostTrailIds.slice(0,3),...frostTrailIds.slice(6)],rare:[frostTrailIds[3]],bosses:frostTrailIds.slice(4,6)};
depthProfiles.frost=Object.fromEntries([...legacyFrostPass.normal,...legacyFrostPass.rare,...legacyFrostPass.bosses,...frostTrailIds].map(i=>{
 const f=trail[i];
 if(i>=legacyTrailLength)return [i,f];
 return [i,i===1?{...f,hp:46,rank:'boss',jabBonus:2,heavyBonus:4,pressure:9,script:['heavy','jab','wall','heavy','jab']}:{...f,hp:Math.max(24,f.hp+4),jabBonus:(f.jabBonus||0)+1,heavyBonus:(f.heavyBonus||0)+1}];
}));
// New routes have their own tuned profiles; a paused older run keeps its original profile.
const campaignTrailProfiles={forest:{
 0:{...forestProfiles[0],hp:18,jabBonus:1,pressure:9},1:{...forestProfiles[1],hp:21,jabBonus:2,pressure:9},
 2:{...trail[2],hp:21,jabBonus:1,heavyBonus:1,pressure:9},6:{...trail[6],hp:26,jabBonus:1,heavyBonus:2,pressure:9},
 9:{...forestProfiles[9],hp:34,jabBonus:1,heavyBonus:2,pressure:9}
}};
for(const [zone,ratio,jab,heavy] of [['cave',1.25,1,2],['frost',1.4,3,4],['underworld',1.48,3,4]]){
 campaignTrailProfiles[zone]=Object.fromEntries(Object.entries(depthProfiles[zone]).map(([i,f])=>[i,{...f,hp:Math.ceil(f.hp*ratio),jabBonus:(f.jabBonus||0)+jab,heavyBonus:(f.heavyBonus||0)+heavy,pressure:f.pressure||10}]));
}
// Current campaign tuning. Older checkpoints keep the version-2 profiles above.
const campaignTrailProfilesV3={forest:{
 0:{...trail[0],hp:10,jabBonus:0,pressure:9},1:{...trail[1],hp:12,jabBonus:0,pressure:9},
 2:{...trail[2],hp:14,jabBonus:0,heavyBonus:1,pressure:9},6:{...trail[6],hp:19,jabBonus:0,heavyBonus:1,pressure:9},
 9:{...trail[9],hp:21,jabBonus:0,heavyBonus:1,rushDamage:7,rootJabDamage:7,pressure:9}
}};
for(const [zone,ratio,jab,heavy] of [['cave',1.10,0,1],['frost',1.48,4,4],['underworld',1.40,4,4]]){
 campaignTrailProfilesV3[zone]=Object.fromEntries(Object.entries(depthProfiles[zone]).map(([i,f])=>[i,{...f,hp:Math.ceil(f.hp*ratio),jabBonus:(f.jabBonus||0)+jab,heavyBonus:(f.heavyBonus||0)+heavy,pressure:f.pressure||10}]));
}
const duelBalance=Object.fromEntries([[1,42,3,4],[2,34,1,1],[3,60,1,2],[4,82,1,2],[5,115,1,3],[6,150,1,2]].map(([i,hp,jab,heavy])=>[i,{...foes[i],hp,jabBonus:(foes[i].jabBonus||0)+jab,heavyBonus:(foes[i].heavyBonus||0)+heavy,...(i===1?{pressure:9}:{})}]));
function trailCombatFoe(id,forestRules,zone,balanceVersion){
 if(balanceVersion===3&&campaignTrailProfilesV3[zone||'forest']?.[id])return campaignTrailProfilesV3[zone||'forest'][id];
 if(balanceVersion===2&&campaignTrailProfiles[zone||'forest']?.[id])return campaignTrailProfiles[zone||'forest'][id];
 return (zone&&Object.hasOwn(depthProfiles,zone)?depthProfiles[zone][id]:null)||forestTrailFoe(id,forestRules);
}
function isHidden(g){return Boolean((g.endless||!combatFoe(g).underworldTactics)&&foeOf(g).masked&&g.turn%3===1)}
function chargeGain(g,enemyGuards=false){return armorGain(armors[g.a])+(g.c===3?1:0)+(enemyGuards?(g.perks?.wallCharge||0):0)+(!g.firstChargeProc?(g.perks?.firstCharge||0):0)}
const heavyGuardKi=(g,isAttack,move)=>isAttack&&(moves[move]?.base||move)==='heavy'?(g.perks?.heavyGuardKi||0):0;
function guardGain(g,isAttack,move){
 const w=effectiveWeapon(g.b),a=armors[g.a];
 return (g.c===1?1:0)+(g.perks?.guardKi||0)+heavyGuardKi(g,isAttack,move)+(isAttack?((w.guardKi||0)+(a.guardKi||0)):(a.wallGuardKi||0));
}
function guardDamage(d,block,flat){return flat>=2?Math.ceil(d*(1/3+Math.max(0,5-block)*.035)):Math.ceil(d/block)}
function armorHelp(x=armors[0]){
 const d=8,def=x.flat,guard=guardDamage(d,x.block,def);
 return '<details class="game-explain armor-help"><summary>防具の数値を詳しく見る</summary><dl>'+
 '<dt>防御力 '+def+'</dt><dd>受けるダメージから引く固定値。たとえば8ダメージなら '+d+' → '+Math.max(0,d-def)+'。</dd>'+
 '<dt>まもり</dt><dd>防具の軽減率で切り上げた後に防御力を引く。防御力2以上では元のダメージの15%以上を受ける。この防具で8ダメージをまもると、8 → '+guard+' → '+Math.max(def>=2?Math.ceil(d*.15):0,guard-def)+'。</dd>'+
 '<dt>ため</dt><dd>気力＋'+armorGain(x)+'。ため中に攻撃を受けたときだけ、軽減前のダメージに＋'+x.charge+'。敵が盾を構えた手なら攻撃は来ない。</dd>'+
 '<dt>最大HP ＋'+x.max+' ・ 開始気力 '+x.mp+'</dt><dd>HPはキャラの最大値に加算。開始気力は連戦の最初だけで、次の相手には残りを持ち越す。</dd>'+
 '</dl><small>表示は防具だけの例。キャラやカードの効果、特殊な敵・連戦の侵食は別に反映される。</small></details>';
}
const itemFor=id=>({b:blades,a:armors}[id[0]][Number(id.slice(1))]);
function gearStats(type,x){
 const weapon=type==='b',metrics=weapon?
  [['通常攻撃',weaponAttack(x)],['必殺攻撃',weaponSpell(x),'気力 '+weaponCost(x)]] :
  [['最大HP','＋'+x.max],['防御力',x.flat]];
 const effects=weapon?[
  x.attackPierce&&'通常攻撃が盾を貫通',x.pierce&&'必殺が盾を貫通',x.interrupt&&'必殺で敵の大振りを止める',x.heal&&'必殺でHP＋'+x.heal,
  x.drain&&'必殺で与ダメの半分を吸収',x.surge&&'気力'+x.surge.at+'以上で必殺＋'+x.surge.bonus,
  x.attackKi&&'通常攻撃が盾に当たらなければ気力＋'+x.attackKi,
  x.chargeCover&&'ため中の追加被ダメージ−'+x.chargeCover,
  x.afterHeavyGuard&&'強い攻撃をまもった直後、盾を構えていない敵への通常攻撃＋'+x.afterHeavyGuard,
  x.afterCharge&&'ための直後の通常攻撃＋'+x.afterCharge,x.afterSpell&&'必殺の直後、盾を構えていない敵への通常攻撃＋'+x.afterSpell,
  x.attackChain&&'通常攻撃を連続で当てると＋'+x.attackChain,x.finisher&&'残りHPが1/3以下の敵に通常攻撃＋'+x.finisher,
  x.guardKi&&'攻撃をまもると気力＋'+x.guardKi,
  x.riposte&&'攻撃をまもると反撃 '+x.riposte,x.chip&&'盾にも通常攻撃 '+(1+x.chip)
 ]:[
  x.mp>1&&'開始気力 '+x.mp,x.block!==4&&'まもりで被ダメ約1/'+x.block,x.regen&&'毎ターン終了時 HP＋'+x.regen,
  x.guardKi&&'攻撃をまもると気力＋'+x.guardKi,x.spellHitKi&&'必殺が命中すると気力＋'+x.spellHitKi,x.wallGuardKi&&'敵の盾構えにまもりで気力＋'+x.wallGuardKi,
  x.chargeWallHeal&&'敵の盾構えにためを合わせるとHP＋'+x.chargeWallHeal,
  x.guardHeavyHeal&&'敵の強い攻撃をまもるとHP＋'+x.guardHeavyHeal,x.guardHeal&&'敵の攻撃をまもるとHP＋'+x.guardHeal,x.wallGuardHeal&&'敵の盾構えにまもりを合わせるとHP＋'+x.wallGuardHeal,
  x.lastStand&&'ターン開始時、HP半分以下で被ダメ−'+x.lastStand,x.riposte&&'攻撃をまもると反撃 '+x.riposte
 ];
 const cardRate=gearCardRate(type,x);
 const chips=[...effects,cardRate>1&&'カードドロップ率 ×'+cardRate,x.limitBroken&&'限界突破済み',x.engravedBoost&&'鬼神の刻印で強化済み',x.completeBlade&&'限界突破不可'].filter(Boolean);
 return '<span class="gear-stats gear-stats-'+type+'"><span class="gear-metrics">'+metrics.map(([label,value,note])=>
  '<span class="gear-metric"><small>'+label+'</small><strong>'+value+'</strong>'+(note?'<small class="gear-cost">'+note+'</small>':'')+'</span>'
 ).join('')+'</span>'+
 (weapon?'':'<span class="gear-charge"><small>ため</small><span>気力 <b>＋'+armorGain(x)+'</b></span><span>被弾 <b>＋'+x.charge+'</b></span></span>')+
 '<span class="gear-effects"><small>特殊効果</small>'+(chips.length?chips.map(s=>'<span class="gear-effect">'+s+'</span>').join(''):'<span class="gear-effect is-none">なし</span>')+'</span></span>';
}


const spriteData={"figures":["assets/characters/traveler.webp","assets/characters/shield-warden.webp","assets/characters/lamplighter-ines.webp","assets/characters/edgeblade.webp","assets/enemies/gate-golem.webp?v=24","assets/enemies/shadow-king.webp","assets/enemies/ghost-fox.webp","assets/enemies/golden-shadow.webp","assets/enemies/ash-guard.webp","assets/enemies/whitehorn.webp","assets/enemies/mirror-knight.webp","assets/enemies/moss-sentinel.webp","assets/enemies/wind-weasel.webp","assets/enemies/howling-wolf.webp","assets/enemies/stone-guardian.webp","assets/enemies/swamp-slime.webp","assets/enemies/grassland-charger.webp","assets/enemies/forest-veteran.webp","assets/enemies/armored-beetle.webp","assets/enemies/mist-beast.webp","assets/enemies/rocktail-scorpion.webp"],"gear":["assets/weapons/fire-rune-sword.webp","assets/weapons/frost-sword.webp","assets/weapons/moon-eater-sword.webp","assets/weapons/thunder-sword.webp","assets/weapons/twilight-sword.webp","assets/armor/traveler-clothes.webp","assets/armor/leather-breastplate.webp","assets/armor/iron-armor.webp","assets/armor/fur-mantle.webp","assets/armor/obsidian-armor.webp"]};
const enemySprites={'鉱脈ゴーレム':4,'影喰いの王':5,'幻灯の狐':6,'金色の影':7,'灰盾の番兵':8,'白角の魔獣':9,'鏡の剣士':10,'苔むす番人':11,'風切りイタチ':12,'遠吠えの狼':13,'石の守護者':14,'沼地のスライム':15,'草原の突進獣':16,'森の古兵':17,'洞窟の鎧虫':18,'霞の獣':19,'岩尾のサソリ':20};
for(const [monster,asset] of [...dungeonData.additions,...frostRoster,...lateUnderworldRoster]){enemySprites[monster.name]=spriteData.figures.length;spriteData.figures.push('assets/enemies/'+asset+'.webp');}
for(const [i,asset] of [[3,'frost-mask'],[4,'eclipse-champion'],[5,'kijin-god'],[6,'kijin-odd']]){
 enemySprites[foes[i].name]=spriteData.figures.push('assets/enemies/'+asset+'.webp')-1;
}
const refinedEnemyArt=new Set(["wind-weasel","whitehorn","frost-mask","grave-hound","weeping-tree","gate-golem","crystal-centipede","shadow-king","ferryman","bone-crown-dragon","ash-guard","mirror-knight","eclipse-champion","kijin-god","kijin-odd","bone-raven","hollow-lantern","spectral-wheels","skeletal-sentry","rocktail-scorpion","prism-mole","ore-mimic","swamp-slime","armored-beetle","crystal-bat","grassland-charger","howling-wolf","mist-beast","golden-shadow","ghost-fox","stone-guardian","moss-sentinel","forest-veteran"]);
for(const [i,src] of spriteData.figures.entries()){
 const stem=src.split('/').at(-1).split('.')[0];
 if(src.startsWith('assets/enemies/')&&refinedEnemyArt.has(stem))spriteData.figures[i]=src.split('?')[0]+(stem==='crystal-centipede'?'?v=20261222d':stem==='kijin-odd'?'?v=20261223a':'?v=20261220c');
}
const lanternKnightSprite=spriteData.figures.push('assets/characters/lantern-knight.webp')-1;
const refinedHeroArt=new Set(["traveler","shield-warden","edgeblade","lantern-knight"]);
for(const [i,src] of spriteData.figures.entries())if(src.startsWith('assets/characters/')&&refinedHeroArt.has(src.split('/').at(-1).split('.')[0]))spriteData.figures[i]=src+'?v=20261221a';
const heroSprite=i=>i===4?lanternKnightSprite:i;
function art(set,i,extra='',suffix=''){
 const asset=spriteData[set][i];
 return asset?'<img alt="" class="'+extra+'" src="'+asset+suffix+'">':'';
}
function displayArt(set,i,label){return '<figure class="sprite-card">'+art(set,i,set==='gear'?'is-gear':'')+'<figcaption>'+label+'</figcaption></figure>'}
function damagePop(value,kind){
 return value>0?'<span class="damage-pop damage-'+kind+'">−'+value+'</span>':'';
}
function gearProcArt(proc){
 if(proc==='frost')return '<svg class="gear-proc gear-proc-frost" viewBox="0 0 150 44" aria-hidden="true" focusable="false">'+
 '<defs><linearGradient id="frost-ground" x2="0" y2="1"><stop stop-color="#307399" stop-opacity=".23"/><stop offset=".62" stop-color="#86d4f2" stop-opacity=".83"/><stop offset="1" stop-color="#367fa8" stop-opacity=".49"/></linearGradient>'+
 '<linearGradient id="frost-facet" x2=".9" y2="1"><stop stop-color="#f1fdff"/><stop offset=".38" stop-color="#a3eaff"/><stop offset="1" stop-color="#468eb9"/></linearGradient></defs>'+
 '<g class="frost-sheet"><path fill="url(#frost-ground)" stroke="#a2e5f5" stroke-opacity=".58" stroke-width=".68" d="M4 34 15 31 11 29l19-2 10-6 14 2 13-5 12 4 12-3 11 6 13-2 7 5 17 1-6 3 13 3-16 3-9 4-17-2-17 2-14-3-16 3-19-3-15 1-8-4Z"/> '+
 '<path fill="#d9f6ff" fill-opacity=".34" d="m14 33 21-3 18 1 11-7 11 5 14-4 12 5 22 2-17 3-9 3-17-2-12 3-17-3-13 2-13-2z"/>'+
 '<path fill="none" stroke="#e5faff" stroke-width=".9" stroke-linejoin="bevel" d="M7 34 33 32l12 3 15-4 11 3 15-4 10 3 15-2 18 4 13 1M45 35l-7 4-11-1m44-4-4 6m30-7 6 5 12-1m-30-7 10-5"/></g>'+
 '<g class="frost-crystals" stroke="#b8efff" stroke-width=".7" stroke-linejoin="round"><path fill="url(#frost-facet)" d="m17 31 5-8 5 1 2 8-8 2zm13 0 6-14 5 5 1 9-7 4zm13 2 7-18 5 7 1 10-6 4zm12-2 10-26 6 7-1 20-9 4zm12 2 4-15 5-5 7 20-8 5zm14 1 8-20 6 5-3 16-7 3zm16 0 3-16 6 6 3 11-7 3zm13-2 6-10 5 5 1 7-6 2zm12 4 4-8 7 5-3 4z"/>'+
 '<path fill="#55a5cf" stroke="none" d="m35 35 6-13 1 9zm15 1 5-14 1 10zm11 0 10-24-1 20zm14 2 1-25 7 20zm10 0 10-19-3 16zm17 0 4-14 3 11z"/>'+
 '<path fill="none" stroke="#f4fdff" stroke-width="1" d="m38 19-5 12m31-23-6 20m18-12-6 14m20-14-6 15m18-11-2 10"/></g>'+
 '<g class="frost-snow" fill="#e4faff"><path d="M21 17h2v2h-2zm24-6h2v2h-2zm39-6h2v2h-2zm25 7h2v2h-2zm25 10h2v2h-2z"/><path opacity=".7" d="M33 24h1v1h-1zm19-17h1v1h-1zm22 3h1v1h-1zm24 2h1v1h-1zm17 4h1v1h-1z"/></g></svg>';
 if(proc==='echo')return '<svg class="gear-proc gear-proc-echo" viewBox="0 0 130 95" aria-hidden="true" focusable="false"><path class="echo-cut" d="M18 77Q52 59 113 15 74 64 18 77Z"/><path class="echo-trail" d="M14 82Q53 66 110 25 68 69 14 82Z"/></svg>';
 return globalThis.kijinElementFx?.render(proc)||globalThis.kijinTraitFx?.render(proc)||'';
}
const heroWeaponProcs=new Set(['moon','mend','guard-wood','guard-ghost']);
function godEngravingArt(kind){
 if(!kind)return '';
 if(kind!=='special')return '<span class="god-engraving-flash '+kind+'"></span>';
 return '<svg class="god-engraving-special" viewBox="0 0 120 104" aria-hidden="true" focusable="false">'+
  '<g class="god-special-sigil"><circle cx="58" cy="55" r="33" fill="#8e1b23" fill-opacity=".19" stroke="#e36c4d" stroke-width="1.5"/>'+
  '<circle cx="58" cy="55" r="28" fill="none" stroke="#f8b465" stroke-width=".9" stroke-dasharray="2 3"/>'+
  '<path fill="none" stroke="#f8a265" stroke-width="1.3" d="m58 19 4 7-4 5-4-5zm0 62 4 5-4 7-4-7zM22 55l6-4 4 4-4 4zm62 0 4-4 6 4-6 4zM36 56l22-22 22 22-22 22Z"/></g>'+
  '<g class="god-special-edge"><path fill="#732027" stroke="#e35346" stroke-width="1.5" d="M7 93Q49 66 118 7C100 42 70 80 7 93Z"/>'+
  '<path fill="#ffc78c" d="M14 87Q55 63 113 14 92 54 14 87Z"/><path fill="#ffefcb" d="M24 83Q62 58 109 21 79 57 24 83Z"/>'+
  '<path fill="#e36f52" d="m83 30 4-9 5-2zm16 10 11-4-5 5zM36 85l-13 6 7-6z"/></g></svg>';
}
const heroNames=[['ユアン','ユアン・ベルン'],['セラ','セラ・ハルト'],['イネス','イネス・フェルン'],['ガレス','ガレス・ローク'],['エドレン','エドレン・ノルド']];
function heroDisplayName(i){if(i===0)return '護衛剣士 '+heroNames[0][0];const role=heroes[i]?.name||heroes[0].name;return Number.isInteger(i)&&i>0&&heroNames[i]?role+' '+heroNames[i][0]:role}
function faceoff(g,f,animateGear=false){
 const flash=g.turnDamage&&(g.lastAction==='guard'&&g.a===GOD_ARMOR&&hasGodEngraving('a18')?'ward':(g.lastAction==='attack'||g.lastAction==='spell')&&g.b===GOD_BLADE&&hasGodEngraving('b18')?(g.lastAction==='spell'?'special':'slash'):'');
 const arena=!g.run&&!g.wild&&!g.rift&&!g.endless&&!g.targeted&&!g.flickFoe;
 const tide=g.trueBoss&&g.foe*2<=f.hp;
 const backdrop=g.trueBoss?' true-faceoff'+(tide?' true-faceoff-rupture':''):g.rift?' rift-faceoff':arena?' arena-faceoff'+(duelPlaces[g.e]?' '+duelPlaces[g.e].stage:''):
  g.run&&run?.def?' trail-faceoff':'';
 const sprite=(g.trueBoss?'<img class="foe-sprite" src="'+globalThis.oukanTrueBattle.sprite+'" alt="">':art('figures',enemySprites[f.name],'foe-sprite'+(foes.some((person,i)=>i!==1&&person.name===f.name)?' human-sprite':'')))||'<span class="badge" aria-hidden="true">'+f.symbol+'</span>';
 const raul=g.trueBoss?'<span class="true-raul'+(globalThis.oukanTrueBattle.isCover(g,g.nextMove)?' true-raul-ready':'')+'">'+art('figures',enemySprites[foes[ODD_DUEL].name],'true-raul-sprite human-sprite')+'</span>':'';
 const proc=animateGear?g.gearProc:null,heroFx=heroWeaponProcs.has(proc)?gearProcArt(proc):'',foeFx=proc&&proc!=='frost'&&!heroFx?gearProcArt(proc):'';
 return '<div class="faceoff'+backdrop+'" aria-hidden="true"><figure class="duelist '+(g.end==='loss'?'is-defeated':'')+'">'+'<div class="duelist-portrait">'+raul+art('figures',heroSprite(g.c??0),'human-sprite')+heroFx+'</div>'+
 godEngravingArt(flash)+damagePop(g.turnDamage?.received,'received')+'<figcaption><span class="battle-player-caption">'+heroDisplayName(g.c??0)+(Number.isInteger(g.lv)?'<span class="battle-player-level">Lv. '+g.lv+'</span>':'')+'</span>'+(g.trueBoss?' <span class="battle-partner-name">＋ ラウル</span>':'')+'</figcaption></figure><figure class="duelist foe-duelist'+(isBoss(f)?' boss-duelist':'')+'"><div class="duelist-portrait">'+sprite+
 (proc==='frost'?gearProcArt('frost'):proc==='echo'?'':foeFx)+'</div>'+(proc==='echo'?foeFx:'')+
 damagePop(g.turnDamage?.dealt,'dealt')+'<figcaption>'+f.name+'</figcaption></figure></div>';
}
function defeatBanner(g){
 if(g.end!=='loss')return '';
 const detail=g.run?run.def.name+'の連戦はここまで。':g.wild?'遠征はここまで。':g.trueBossReplay?'狭間の記憶から何度でも再挑戦できる。':g.trueBoss?'魔獣戦の手前から再挑戦できる。':'決闘に敗れた。';
 return '<div class="defeat-banner" tabindex="-1" aria-labelledby="defeat-title"><h3 id="defeat-title">GAME OVER</h3><p>'+detail+'</p></div>';
}
const root=document.getElementById('screen');
let progress=blankProgress(),saved=true,g=null,run=null;
function pendingRecruits(state){
 return state?.end==='win'&&!state.recruitsSeen&&Array.isArray(state.unlocked)
  ? [...new Set(state.unlocked)].map(name=>heroes.findIndex(hero=>hero.name===name)).filter(i=>i>0):[];
}
function encodeCheckpoint(){
 const joins=pendingRecruits(g).length>0;
 const forestPending=run?.def.id==='forest'&&run.round===run.def.rounds-1&&g?.end==='win'&&!forestTalkSeen();
 const stage=run&&(!g||!g.end||(g.end==='win'&&(joins||forestPending||run.round<run.def.rounds-1)));
 const combat=g&&(!g.end||(g.end==='win'&&(stage||joins||g.endless||Number.isInteger(g.intruder))));
 if(!stage&&!combat)return null;
 const player=combat?{...g,logs:g.logs.slice(0,24)}:null;
 if(player)delete player.gearProc;
 if(player?.endless){
  const {wins,previous,previousBoss}=g.endless;
  player.endless={wins,previous:allMonsters.indexOf(previous),previousBoss:allMonsters.indexOf(previousBoss)};
 }
 return {version:1,run:stage?{...run,def:run.def.id}:null,g:player};
}
function decodeCheckpoint(record){
 const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 if(record?.version!==1||(!record.run&&!record.g))return null;
 const clean=v=>{
  if(typeof v==='string')return v.replace(/[<>]/g,x=>x==='<'?'＜':'＞').slice(0,1000);
  if(Array.isArray(v))return v.slice(0,60).map(clean);
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,x])=>[k,clean(x)]));
  return v;
 };
 const player=x=>x&&integer(x.b,0,blades.length-1)&&integer(x.a,0,armors.length-1)&&integer(x.c,0,heroes.length-1)&&integer(x.lv,1,60)&&
  integer(x.max,1,100000)&&integer(x.hp,1,x.max)&&integer(x.mp,0,MP_MAX)&&Array.isArray(x.cards)&&x.cards.length<=maxCardSlots()&&x.cards.every(i=>integer(i,0,allMonsters.length-1));
 const stage=record.run?clean(record.run):null;
 if(stage){
  if(!Object.hasOwn(dungeonById,stage.def)||!player(stage))return null;
  if(stage.def==='frost'&&stage.contentRevision!==undefined&&stage.contentRevision!==frostPass.revision)return null;
  stage.def=stage.def==='frost'&&stage.contentRevision===undefined?legacyFrostPass:dungeonById[stage.def];
  if(stage.frostBossId!==undefined&&(stage.def.id!=='frost'||!stage.def.bosses.includes(stage.frostBossId)))return null;
  const finalPool=stage.frostBossId===undefined?stage.def.bosses:[stage.frostBossId];
  const pool=stage.round===stage.def.rounds-1?finalPool:[...stage.def.normal,...stage.def.rare,...(stage.def.id==='forest'?[0,1,2]:[])];
  if(!integer(stage.round,0,stage.def.rounds-1)||!Array.isArray(stage.history)||!Array.isArray(stage.options)||stage.options.length<1||stage.options.length>2||
    !stage.options.every(i=>pool.includes(i))||!stage.history.every(i=>integer(i,0,trail.length-1)))return null;
  stage.perks=cardBoost(stage.cards);
 }
 const battle=record.g?clean(record.g):null;
  if(battle){
   if(battle.trueBossReplay!==undefined&&(battle.trueBossReplay!==true||battle.trueBoss!==true))return null;
   if((battle.trueBoss||battle.trueRaul)&&(stage||battle.endless||battle.targeted||battle.wild||!battle.rift||battle.e!==ODD_DUEL||battle.trueBoss&&battle.trueRaul||battle.trueBoss&&!globalThis.oukanTrueBattle))return null;
   if(!player(battle)||!integer(battle.turn,0,100000)||!integer(battle.rng,0,0xffffffff)||!Array.isArray(battle.logs)||!battle.logs.every(x=>typeof x==='string')||
   (battle.end!==null&&battle.end!=='win')||(!battle.end&&!Object.hasOwn(moves,battle.nextMove))||
   !integer(battle.foe,battle.end?0:1,1000000)||Boolean(battle.run)!==Boolean(stage)||
   (battle.drops!==undefined&&(!Array.isArray(battle.drops)||battle.drops.some(x=>!x||typeof x.name!=='string')))||
   (battle.unlocked!==undefined&&(!Array.isArray(battle.unlocked)||battle.unlocked.some(x=>typeof x!=='string'))))return null;
  battle.perks=cardBoost(battle.cards);
  battle.edrenEdge=edrenEdge(battle);
  if(battle.endless){
   const x=battle.endless,base=allMonsters[x.previous];
   if(!integer(x.wins,0,10000)||!integer(x.previous,0,allMonsters.length-1)||!integer(x.previousBoss,-1,allMonsters.length-1))return null;
   battle.endless={wins:x.wins,previous:base,previousBoss:allMonsters[x.previousBoss],foe:endlessScaledFoe(base,x.wins+(battle.end?0:1))};
  }else if(battle.targeted?!integer(battle.huntIndex,0,allMonsters.length-1):!integer(battle.e,0,(stage?trail:battle.wild?wild:foes).length-1))return null;
  if(battle.forestRules===true&&(stage?.def.id!=='forest'||!Object.hasOwn(forestProfiles,battle.e)))return null;
  if(Object.hasOwn(forestMoves,battle.nextMove)&&battle.forestRules!==true)return null;
  if(Object.hasOwn(frostBearMoves,battle.nextMove)&&(!foeOf(battle)?.frostBear||battle.endless))return null;
  if(battle.depthZone&&(stage?.depthRules!==true||stage.def.id!==battle.depthZone||!Object.hasOwn(depthProfiles,battle.depthZone)||!Object.hasOwn(depthProfiles[battle.depthZone],battle.e)))return null;
  if(battle.intruder!=null&&!integer(battle.intruder,0,allMonsters.length-1))return null;
 }
 return {run:stage,g:battle};
}
const battleSeed=()=>Math.floor(Math.random()*0x100000000);
function turnRandom(seed){
 let x=seed>>>0;
 const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/0x100000000};
 next.seed=()=>x;
 return next;
}
function startIntent(state){state.rng=battleSeed();if(state.forestRules){const rand=turnRandom(state.rng);state.nextMove=planIntent(state,rand);state.rng=rand.seed()}else state.nextMove=planIntent(state)}

const count=()=>victories(progress.best);
function eligibleHero(i){return Boolean(heroes[i])&&(i===0||i===1&&count()>=1||i>=2&&progress.heroUnlocks[i]===true)}
const recruitRumors=[{i:2,zone:"forest",hero:1,armor:5},{i:3,zone:"cave",hero:2,blade:13},{i:4,zone:"underworld",hero:3,blade:14}];
function unlockFromTrail(id,state){
 for(const r of recruitRumors){
  if(r.i===2)continue;
  if(id===r.zone&&state.c===r.hero&&(r.armor===undefined||state.a===r.armor)&&(r.blade===undefined||state.b===r.blade)){
   progress.heroUnlocks[r.i]=true;
  }
 }
}
function visibleRecruitRumors(){
 return [{i:1},...recruitRumors.filter(r=>dungeonOpen(dungeonById[r.zone])&&eligibleHero(r.hero))].filter(({i})=>!eligibleHero(i));
}
function recruitRumorLine(i,venue){
 const story=globalThis.kijinStory,voices=story?.merchantRumors;
 if(i===3&&dungeonClearCount('cave'))return voices?.afterCave?.[venue]||voices?.afterCave?.general||story?.rumors[i]?.[0]||'';
 return voices?.[venue]?.[i]||story?.rumors[i]?.[0]||'';
}
function recruitHints(venue=false){
 const story=globalThis.kijinStory;
 const rumors=visibleRecruitRumors();
 if(!story||!rumors.length)return '';
 return '<details class="recruit-rumors'+(venue?' merchant-rumors':'')+'"><summary>仲間のうわさ</summary><ul>'+rumors.map(({i})=>{
  const line=recruitRumorLine(i,venue);
  return '<li><strong>No. '+String(i+1).padStart(3,'0')+' ／ '+heroes[i].name+'</strong><p>'+line+'</p></li>';
 }).join('')+'</ul></details>';
}
function merchantWelcome(venue,ordinary){
 const story=globalThis.kijinStory, prior=progress.story;
 const next=story?.normalize(prior);
 const rumor=next&&visibleRecruitRumors().find(({i})=>!next.rumorsHeard.includes(i));
 if(rumor){
  next.rumorsHeard.push(rumor.i);
  progress.story=next;
  if(!save())progress.story=prior;
 }
 return merchantScene(venue,rumor?(venue==='shop'&&rumor.i!==3?'いらっしゃい！ ':'')+recruitRumorLine(rumor.i,venue):ordinary)+recruitHints(venue);
}
const storyPeopleArt=Object.freeze({malena:'assets/story/finale/malena.webp',saphia:'assets/story/finale/saphia.webp',ines:spriteData.figures[heroSprite(2)],gareth:spriteData.figures[heroSprite(3)],sigul:spriteData.figures[enemySprites[foes[3].name]]});
function storyPerson(id,role,name,quote=''){
 return '<figure class="story-person story-person-'+id+'"><img src="'+storyPeopleArt[id]+'" alt="" decoding="async"><figcaption><span>'+role+'</span><strong>'+name+'</strong>'+(quote?'<span class="story-person-quote">'+quote+'</span>':'')+'</figcaption></figure>';
}
function clothMerchantStory(){
 if(!dungeonClearCount('cave')||!globalThis.kijinStory||progress.story?.ending==='seen'||progress.story?.endingBeat==='aftermath')return '';
 const lines=globalThis.kijinStory.saphiaLead||[];
 return '<details class="story-note cloth-merchant" open><summary>'+storyPerson('saphia','軒先の布商人','サフィア・ルクス')+'<span class="cloth-merchant-arrow" aria-hidden="true">⌄</span></summary><p>閉門の晩、門の向こうからこちらへ避難してきた布商人。</p><button type="button" data-saphia-heard>話を聞く</button></details>';
}
function bladeOwnedBy(i,state){
 const b=blades[i];if(!b||!state)return false;
 const d=state.dungeonClears;
 return Boolean(b.godReward?state.best?.[FINAL_DUEL]:b.drop?state.loot?.['b'+i]:
  state.loot?.['b'+i]||i===STARTER_BLADE||i===0&&(state.loot?.b0||state.best?.[0]||d?.forest>0));
}
function eligibleBlade(i){return bladeOwnedBy(i,progress)}
function armorOwnedBy(i,state){
 const a=armors[i];if(!a||!state)return false;
 const d=state.dungeonClears;
 return Boolean(a.godReward?state.best?.[FINAL_DUEL]:a.drop?state.loot?.['a'+i]||i===17&&d?.cave>0:a.level<=level(state.xp)&&(i!==2||d?.forest>0));
}
function eligibleArmor(i){return armorOwnedBy(i,progress)}
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const equipmentGroups={
 hero:{name:'キャラクター',get items(){return heroes},eligible:eligibleHero,draw:i=>art('figures',heroSprite(i),'equip-art')},
 weapon:{name:'武器',get items(){return blades},eligible:eligibleBlade,draw:i=>gearArt('b',i,'equip-art')},
 armor:{name:'防具',get items(){return armors},eligible:eligibleArmor,draw:i=>gearArt('a',i,'equip-art')}
};
const equipSlotName=key=>equipmentGroups[key]?.name||'カード '+(Number(key.slice(1))+1);
const equipCurrent=key=>equipmentGroups[key]?progress[key]:progress.cardEquip[Number(key.slice(1))]??-1;
function equipEntry(key,i){
 const group=equipmentGroups[key], item=group?.items[i];
 if(item)return {name:key==='hero'?heroDisplayName(i):item.name,desc:item.desc,lore:key==='hero'?globalThis.kijinStory?.heroLore[i]:'',stats:key==='weapon'?gearStats('b',effectiveWeapon(i)):key==='armor'?gearStats('a',item):'',image:group.draw(i)};
 return i<0?{name:'なし',desc:'この枠からカードを外す。',image:'<span class="equip-empty" aria-hidden="true">＋</span>'}:
  {name:cardName(i),desc:cardRows[i][3],image:sealedCardArt(i,'equip-art')};
}
const weaponSortNames={catalog:'図鑑順',power:'強い順',acquired:'入手順'};
function weaponCatalogIds(){
 const preset=catalogSections.weapon.flatMap(([,ids])=>ids);
 return [...new Set([...preset,...blades.map((_,i)=>i)])];
}
function sortedWeaponIds(owned,mode=progress.weaponSort){
 const ordered=weaponCatalogIds().filter(i=>owned.includes(i));
 if(mode==='power')return ordered.sort((a,b)=>{
  const x=effectiveWeapon(a),y=effectiveWeapon(b);
  return weaponAttack(y)-weaponAttack(x)||weaponSpell(y)-weaponSpell(x);
 });
 if(mode==='acquired'){
  const logged=(progress.weaponAcquisition||[]).filter(i=>ordered.includes(i));
  return [...ordered.filter(i=>!logged.includes(i)),...logged];
 }
 return ordered;
}
function weaponSortControls(choices){
 const current=progress.weaponSort||'catalog';
 const label=current==='power'?'装備の通常攻撃が高い順。同値なら必殺攻撃で比較。':current==='acquired'&&choices.some(i=>!progress.weaponAcquisition?.includes(i))?'記録前に入手した武器は、先頭に図鑑順で表示。':current==='acquired'?'古く入手した武器から表示。':'';
 return '<div class="weapon-sort" role="group" aria-label="武器の並び替え"><span>並び替え</span>'+
   Object.entries(weaponSortNames).map(([id,name])=>'<button type="button" data-weapon-sort="'+id+'" aria-pressed="'+(id===current)+'">'+name+'</button>').join('')+
   '</div>'+(label?'<p class="weapon-sort-note">'+label+'</p>':'');
}
const armorSortNames={catalog:'図鑑順',hp:'HP順',defense:'防御力順',acquired:'入手順'};
function armorCatalogIds(){
 const preset=catalogSections.armor.flatMap(([,ids])=>ids);
 return [...new Set([...preset,...armors.map((_,i)=>i)])];
}
function sortedArmorIds(owned,mode=progress.armorSort){
 const ordered=armorCatalogIds().filter(i=>owned.includes(i));
 if(mode==='hp'||mode==='defense'){
  const stat=mode==='hp'?'max':'flat';
  return ordered.sort((a,b)=>armors[b][stat]-armors[a][stat]);
 }
 if(mode==='acquired'){
  const logged=(progress.armorAcquisition||[]).filter(i=>ordered.includes(i));
  return [...ordered.filter(i=>!logged.includes(i)),...logged];
 }
 return ordered;
}
function armorSortControls(choices){
 const current=progress.armorSort||'catalog';
 const label=current==='hp'?'最大HPの加算が高い順。':current==='defense'?'表示上の防御力が高い順。':current==='acquired'?(choices.some(i=>!progress.armorAcquisition?.includes(i))?'記録前の防具は先頭に図鑑順。以降は古く入手した順。':'古く入手した防具から表示。'):'';
 return '<div class="weapon-sort armor-sort" role="group" aria-label="防具の並び替え"><span>並び替え</span>'+
  Object.entries(armorSortNames).map(([id,name])=>'<button type="button" data-armor-sort="'+id+'" aria-pressed="'+(id===current)+'">'+name+'</button>').join('')+
  '</div>'+(label?'<p class="weapon-sort-note">'+label+'</p>':'');
}
function equipmentChoices(key){
 const group=equipmentGroups[key];
 if(group){
  const owned=group.items.flatMap((_,i)=>group.eligible(i)?[i]:[]);
  return key==='weapon'?sortedWeaponIds(owned):key==='armor'?sortedArmorIds(owned):owned;
 }
 if(!/^c\d$/.test(key)||Number(key[1])>=cardSlots())return [];
 const owned=allMonsters.flatMap((_,i)=>cardOwned(i)?[i]:[]);
 owned.sort((a,b)=>cardEquipRanks.indexOf(cardRank(allMonsters[a]))-cardEquipRanks.indexOf(cardRank(allMonsters[b]))||a-b);
 return [...owned,-1];
}
function equipButton(key){
 const x=equipEntry(key,equipCurrent(key)),label=equipSlotName(key),broken=key==='weapon'&&breakBonus(equipCurrent(key));
 return '<button type="button" class="gear-dock dock-'+key+(broken?' has-breakthrough':'')+'" data-equip-open="'+key+'" aria-haspopup="dialog" aria-label="'+label+'を変更：'+x.name+(broken?'、限界突破済み':'')+'"><span class="dock-art">'+x.image+(broken?breakthroughMark():'')+'</span><span class="dock-caption gear-plaque"><small>'+(broken?'限界突破':key==='hero'?'キャラ':label)+'</small><strong>'+x.name+'</strong></span></button>';
}
function loadoutScene(){
 const slots=loadoutCards();
 return '<span class="loadout-scene'+(slots.length?' has-cards':'')+(slots.length===4?' has-four-cards':'')+'" aria-hidden="true">'+
  '<span class="loadout-orbit"></span><span class="loadout-relic loadout-relic-weapon">'+gearArt('b',progress.weapon,'loadout-relic-art')+(breakBonus(progress.weapon)?breakthroughMark():'')+'</span>'+
  '<span class="loadout-hero">'+art('figures',heroSprite(progress.hero),'loadout-hero-art')+'</span>'+
  '<span class="loadout-relic loadout-relic-armor">'+gearArt('a',progress.armor,'loadout-relic-art')+'</span>'+
  (slots.length?'<span class="loadout-hand">'+slots.map(i=>sealedCardArt(i,'loadout-hand-card')).join('')+'</span>':'')+'</span>';
}
function loadoutDoor(){
 return '<button type="button" class="loadout-door" data-loadout-open>'+loadoutScene()+
 '<span class="room-caption"><strong>成長と装備</strong><small>Lv. '+level(progress.xp)+' ・ '+heroDisplayName(progress.hero)+'</small><span class="loadout-chevron" aria-hidden="true">›</span></span></button>';
}
function showLoadout(){
 root.innerHTML='<section class="card loadout" id="loadout"><div class="catalog-top"><button type="button" data-loadout-back>← 拠点</button><h2>成長と装備</h2><button type="button" class="loadout-status-open" data-loadout-status aria-haspopup="dialog">ステータス</button></div>'+
 '<div id="loadout-content">'+loadoutContent()+'</div>'+
 '<p class="visually-hidden" id="equip-notice" role="status"></p><dialog class="equip-sheet" id="equip-picker" aria-labelledby="equip-picker-title"></dialog><dialog class="battle-panel loadout-status-panel" id="loadout-status" aria-labelledby="loadout-status-title"></dialog></section>';
 const back=root.querySelector('[data-loadout-back]');
 back.focus({preventScroll:true});
 back.closest('.card').scrollIntoView({block:'start',behavior:'instant'});
}
function showLoadoutStatus(){
 const box=root.querySelector('#loadout-status');if(!box||box.open)return;
 const state=fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 const metrics=[['最大HP',state.max],['開始気力',state.mp+' / '+MP_MAX],['ための気力','＋'+chargeGain(state)],['ため中の被弾',chargeRiskText(state)]];
 box.innerHTML='<div class="loadout-status-head"><div><p class="kicker">Lv. '+state.lv+' · '+heroDisplayName(state.c)+'</p><h3 id="loadout-status-title">装備とステータス</h3></div><form method="dialog"><button type="submit" aria-label="閉じる" autofocus>✕</button></form></div>'+
  '<dl class="loadout-metrics">'+metrics.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+battleGear(state,true)+armorHelp(armors[state.a]);
 box.showModal();box.scrollTop=0;
}
function loadoutContent(){
 const lv=level(progress.xp),next=levels[lv],start=levels[lv-1],c=loadoutCards();
 return '<div class="loadout-heading"><div><p class="kicker">レベル</p><h2>Lv. '+lv+' <small>/ '+LEVEL_MAX+'</small></h2></div><span class="loadout-stats"><span>HP <strong>'+fresh(0,progress.weapon,progress.armor,lv,false,progress.hero,c).max+'</strong></span><span>攻撃補正 <strong>＋'+(attackGrowth(lv)+(effectiveWeapon(progress.weapon).attack||0)+(cardBoost(c).atk||0))+'</strong></span></span></div>'+
 '<div class="loadout-xp"><span>'+(next===undefined?'最大レベル':'次のレベルまで '+(next-progress.xp)+' XP')+'</span>'+fill(next===undefined?1:progress.xp-start,next===undefined?1:next-start)+'</div>'+
 '<div class="gear-sanctum" aria-label="キャラと装備">'+['weapon','hero','armor'].map(equipButton).join('')+'</div>'+cardsHome();
}
function openEquip(key,highlight=null){
 const choices=equipmentChoices(key),dialog=root.querySelector('#equip-picker');
 if(!choices.length||!dialog)return;
 dialog.dataset.key=key;
 const isCard=!equipmentGroups[key];
 const equipped=isCard?validCardEquipment(progress.cardEquip,cardSlots(),progress.cards):[];
 dialog.classList.toggle('card-picker',isCard);
 dialog.innerHTML='<div class="equip-sheet-head"><div><p class="kicker">装備</p><h2 id="equip-picker-title">'+equipSlotName(key)+'を選ぶ</h2></div><button type="button" data-equip-close aria-label="閉じる" autofocus>✕</button></div>'+
 '<p class="equip-instruction">画像をタップすると切り替わる。'+(key==='weapon'||key==='armor'?' 数値は装備の基礎値。':isCard?' 別の枠に装備中のカードを選ぶと、枠を入れ替える。':'')+'</p>'+(key==='armor'?armorHelp(armors[progress.armor]):'')+(key==='hero'?recruitHints():'')+(key==='weapon'?weaponSortControls(choices):key==='armor'?armorSortControls(choices):'')+'<div class="equip-grid">'+choices.map(i=>{
  const x=equipEntry(key,i),selected=i===equipCurrent(key),broken=key==='weapon'&&breakBonus(i);
  const otherSlot=i>=0&&!selected?equipped.indexOf(i):-1;
  const equippedNote=otherSlot>=0?'<span class="equip-other-slot">枠'+(otherSlot+1)+'に装備中</span>':'';
  return '<button type="button" class="equip-choice'+(broken?' has-breakthrough':'')+(i===highlight?' is-trade-gear':'')+'" data-equip-choice="'+i+'" aria-pressed="'+selected+'"><span class="equip-choice-image">'+x.image+(broken?breakthroughMark():'')+(selected?'<span class="equip-checked">'+(i<0?'選択中':key==='hero'?'✓ 選択中':'✓ 装備中')+'</span>':'')+'</span><strong>'+x.name+'</strong>'+equippedNote+(x.stats||'<small>'+x.desc+'</small>')+(x.lore?'<small class="hero-story-lore">'+x.lore+'</small>':'')+'</button>';
 }).join('')+'</div>';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 const highlighted=highlight===null?null:dialog.querySelector('[data-equip-choice="'+highlight+'"]');
 if(highlighted){highlighted.focus({preventScroll:true});highlighted.scrollIntoView({block:'nearest',behavior:'instant'});}
}
function tapLoadout(b){
 const armorSort=b.dataset.armorSort;
 if(armorSort!==undefined){
  const dialog=root.querySelector('#equip-picker');
  if(dialog?.open&&dialog.dataset.key==='armor'&&Object.hasOwn(armorSortNames,armorSort)&&progress.armorSort!==armorSort){
   const old=progress.armorSort;progress.armorSort=armorSort;
   if(!save()){progress.armorSort=old;return true}
   openEquip('armor');dialog.querySelector('[data-armor-sort="'+armorSort+'"]')?.focus({preventScroll:true});
  }
  return true;
 }
 const sort=b.dataset.weaponSort;
 if(sort!==undefined){
  const dialog=root.querySelector('#equip-picker');
  if(dialog?.open&&dialog.dataset.key==='weapon'&&Object.hasOwn(weaponSortNames,sort)&&progress.weaponSort!==sort){
   progress.weaponSort=sort;save();openEquip('weapon');
   dialog.querySelector('[data-weapon-sort="'+sort+'"]')?.focus({preventScroll:true});
  }
  return true;
 }
 if(b.dataset.equipOpen!==undefined){openEquip(b.dataset.equipOpen);return true}
 if(b.dataset.equipChoice===undefined&&!b.hasAttribute('data-equip-close'))return false;
 const dialog=root.querySelector('#equip-picker');if(!dialog?.open)return true;
 if(b.hasAttribute('data-equip-close')){dialog.close();return true}
 const key=dialog.dataset.key,i=Number(b.dataset.equipChoice);
 if(!equipmentChoices(key).includes(i))return true;
 if(equipmentGroups[key]){progress[key]=i;save()}else if(!setCard(Number(key[1]),i))return true;
 dialog.close();
 const zone=root.querySelector('#loadout-content');
 if(zone){
  zone.innerHTML=loadoutContent();
  zone.querySelector('[data-equip-open="'+key+'"]')?.focus({preventScroll:true});
  root.querySelector('#equip-notice').textContent=i<0?'カードを外した。':equipEntry(key,i).name+(key==='hero'?'を選択。':'を装備。');
 }
 return true;
}
let replayEnding=false, replayGatePath=[], storyDisplayed=null, replayBladeNew=false, storyIntroRead=false;
function gateParty(){return {sera:eligibleHero(1),ines:eligibleHero(2)||Number(progress.dungeonClears?.forest)>0,inesPresent:eligibleHero(2),gareth:eligibleHero(3),edren:eligibleHero(4)}}
function showCampaignStory(which){
 const story=globalThis.kijinStory;
 if(!story||!story.scenes[which]||which!=='intro'&&!progress.best[FINAL_DUEL])return;
 if(which==='intro'&&storyDisplayed!=='intro')storyIntroRead=false;
 if(which==='ending'&&!replayEnding&&progress.story?.ending==='pending')which=story.normalize(progress.story).endingBeat||'ending';
 storyDisplayed=which;
 const s=story.scenes[which],path=story.gatePath(replayEnding?replayGatePath:progress.story?.endingChoices),party=gateParty();
 const memory=story.gateChoice(path,party), menu=which==='choice'?story.gateMenu(path,party):[];
 const lines=[...s.lines];let title=s.heading;
 if(which==='ending'){
  const inside=[party.gareth&&'ガレス',party.edren&&'エドレン'].filter(Boolean);
  const outside=[party.sera&&'セラが門',party.inesPresent&&'イネスが灯り'].filter(Boolean);
  lines.splice(1,0,inside.length?inside.join('と')+'がユアンたちの後ろにつく。':'ユアンとヴァルドが並んだ。');
  lines[2]=outside.length?outside.join('、')+'を預かり、足りない持ち場には街の番が入る。ロデンは広場の入口へ。ヴァルドは街側の閂に手をかけ、火が入るのを待った。':'街の番が門と灯りに立ち、ロデンは広場の入口へ。ヴァルドは街側の閂に手をかけ、火が入るのを待った。';
 }
 if(which==='choice'){
  title=['石の回廊の入口','石の回廊の途中','向こうの灯りのそば','向こうの門へ'][path.length];
  lines.push(...(path.length===0?['街側の閂を離れたヴァルドが、ユアンと並んで回廊へ入った。街の番が灯りを守り、仲間たちはその後ろを進む。壁が崩れたところまで、あと少しだ。']:memory.at==='choice'?memory.lines:['向こうの門が近い。人の気配がする。']));
 }else if(which==='arrival'&&memory.at==='arrival')lines.splice(2,0,...memory.lines);
 else if(which==='reunion'&&memory.at==='reunion')lines.splice(2,0,...memory.lines);
 const actorArt=(i)=>spriteData.figures[heroSprite(i)];
 const illustrated=globalThis.oukanEndingIllustration?.art(which,path,{...party,ines:party.inesPresent},{yuan:actorArt(0),sera:actorArt(1),ines:actorArt(2),gareth:actorArt(3),edren:actorArt(4),vald:spriteData.figures[enemySprites[foes[FINAL_DUEL].name]],...storyPeopleArt})||'';
 const filmPath='assets/ui/gate-opening';
 const still=which==='crossing'&&(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||globalThis.document?.documentElement?.classList.contains('reduce-effects'));
 const film=which!=='crossing'?'':still?'<img class="gate-film-still" src="'+filmPath+'-poster.webp?v=7" alt="">':
  '<video class="gate-film" src="'+filmPath+'.mp4?v=11" preload="auto" muted autoplay playsinline webkit-playsinline disablepictureinpicture tabindex="-1"></video>';
 const art=illustrated||(which==='intro'?'<img src="assets/locations/gate-square.webp" alt=""><span class="story-light"></span>':
  ['choice','returning'].includes(which)?'<img class="story-corridor-still" src="assets/ui/gate-corridor.webp?v=1" alt="">':
  '<div class="story-crossing'+(which==='crossing'?' gate-reveal':'')+'"><span class="story-near-halo"></span><span class="story-stone-span"></span><span class="story-rail story-rail-left"></span><span class="story-rail story-rail-right"></span><img src="assets/ui/okan-title-gate.webp" alt=""><span class="story-light"></span><span class="story-travelers"></span>'+film+'</div>');
 const bladePickup=which==='choice'&&path.join('')==='001'?'<figure class="story-item-acquired" role="status">'+specialCatalogArt({icon:'blade'},'story-item-icon')+'<figcaption><small>大切なもの</small><strong>折れた刃</strong><span class="gold">'+(replayEnding&&!replayBladeNew?'入手済み':'入手')+'</span></figcaption></figure>':'';
 const controls=menu.length?'<div class="story-decisions" role="group" aria-label="行動を選ぶ">'+menu.map((label,i)=>'<button type="button" data-gate-choice="'+i+'">'+label+'</button>').join('')+'</div>':
  '<button type="button" data-story-continue="'+which+'">'+(s.action||'向こうの門へ進む')+'</button>';
 const messageLines=lines.map((line,i)=>{
  if(which==='intro')return ['ユアンの語り',line,title,i===0?['ユアン','マレナ']:i===2?['ユアン']:[]];
  const named=line.match(/^(ユアン|マレナ|ヴァルド|ロデン|サフィア|イネス|セラ|ガレス|エドレン)「([^」]+)」$/);
  if(named)return [named[1],named[2],title];
  if(line==='「帰ろう、姉さん」')return ['ユアン','帰ろう、姉さん',title];
  return ['',line,title];
 });
 const introReading=which==='intro'&&!storyIntroRead;
 root.innerHTML='<section class="card campaign-story story-'+s.theme+(introReading?' story-intro-reading':'')+'" aria-labelledby="campaign-story-title"><div class="story-gate'+(illustrated?' story-gate-illustrated':'')+'"'+(illustrated?'':' aria-hidden="true"')+'>'+art+'</div>'+
  (introReading?'':'<div class="story-leaf"><p class="kicker">'+story.title+(which==='aftermath'?'':' ／ ')+(which==='intro'?'序幕':which==='aftermath'?'':'終幕')+(which==='choice'&&path.length<3?' ・ '+(path.length+1)+' / 3':'')+'</p><h2 id="campaign-story-title" tabindex="-1">'+title+'</h2>' +(which==='intro'?'':storyReadButton('場面の文章',messageLines))+bladePickup+controls+'</div>')+'</section>';
 if(which==='crossing'&&!replayEnding&&globalThis.kijinRTA?.displayVisible&&progress.rta?.gate!=null){
  root.querySelector('#campaign-story-title')?.insertAdjacentHTML?.('afterend','<p class="gold" role="status">開門RTA：'+globalThis.kijinRTA.format(progress.rta.gate)+'</p>');
 }
 const movie=root.querySelector('.gate-film');
 if(movie){
  movie.muted=true;movie.addEventListener('playing',()=>movie.classList.add('is-playing'),{once:true});
  movie.addEventListener('error',()=>movie.remove(),{once:true});
  movie.play()?.catch(()=>{});
 }
 const poster=root.querySelector('.gate-film-still');poster?.addEventListener('error',()=>poster.remove(),{once:true});
 globalThis.scrollTo?.(0,0);root.querySelector('#campaign-story-title')?.focus({preventScroll:true});
 if(introReading)globalThis.oukanMessageWindow?.open(messageLines,()=>{storyIntroRead=true;showCampaignStory('intro')});
 else if(which!=='intro')globalThis.oukanMessageWindow?.open(messageLines);
}
function continueCampaignStory(which,selection){
 const story=globalThis.kijinStory;
 if(!story?.scenes[which]||which!==storyDisplayed||which!=='intro'&&!progress.best[FINAL_DUEL])return;
 const prior=progress.story,next=story.normalize(prior),path=replayEnding?replayGatePath.slice():next.endingChoices.slice();
 let nextBeat=story.endingOrder[story.endingOrder.indexOf(which)+1];
 if(which==='choice'&&path.length<3){
  if(!Number.isInteger(selection)||selection<0||selection>2)return;
  path.push(selection);nextBeat='choice';
 }else if(selection!==undefined)return;
 function advance(){
  if(which!=='intro'&&nextBeat){showCampaignStory(nextBeat);if(nextBeat==='returning')playGameSound('gateBell');if(nextBeat==='bells')playGameSound('gateBellAnswer')}
  else {storyDisplayed=null;home()}
 }
 const picksUpBlade=which==='choice'&&path.join('')==='001';
 if(replayEnding&&which!=='intro'){
  replayBladeNew=false;
  if(picksUpBlade&&!story.normalize(prior).bladeRecovered){progress.story={...story.normalize(prior),bladeRecovered:true};if(!save()){progress.story=prior;return}replayBladeNew=true;}
  replayGatePath=nextBeat?path:[];if(!nextBeat)replayEnding=false;
  advance();return;
 }
 const beginJourney=which==='intro'&&next.introPending,openingGate=which==='ending'&&next.ending==='pending'&&(!next.endingBeat||next.endingBeat==='ending'),raceBefore=progress.rta;
 if(openingGate&&raceBefore){progress.rta={...raceBefore};globalThis.kijinRTA?.finish(progress,'gate')}
 // Old releases stamped pending prologues at slot creation; start those runs here too.
 if(beginJourney&&raceBefore&&raceBefore.god===null&&raceBefore.gate==null&&raceBefore.odd===null)delete progress.rta;
 if(beginJourney)globalThis.kijinRTA?.start(progress);
 if(which==='intro')next.introPending=false;
 else if(nextBeat){next.ending='pending';next.endingBeat=nextBeat;next.endingChoices=path}
 else {next.ending='seen';next.endingBeat=null;next.endingChoices=path}
 if(picksUpBlade)next.bladeRecovered=true;
 progress.story=next;
 if(!save()){progress.story=prior;if(beginJourney||openingGate){if(raceBefore)progress.rta=raceBefore;else delete progress.rta;}return}
 advance();
}
function showGateJournal(){
 if(progress.story?.ending==='seen'&&globalThis.oukanRumorFragments?.length)showCatalog('rumor');
}
const trueStage=()=>progress.story?.trueStage||null;
function trueAvailable(){
 return progress.story?.ending==='seen'&&Boolean(progress.best[FINAL_DUEL])&&Boolean(globalThis.kijinStory?.trueEnding)&&Boolean(globalThis.oukanTrueBattle);
}
// Seven story records are granted at the normal ending; only two need to be read.
const gateClueIds=()=>[2,6].map(i=>(globalThis.oukanRumorCatalog?.gateStart??30)+i);
function gateCluesRead(){return Boolean(globalThis.oukanRumorFragments?.length)&&gateClueIds().every(i=>((progress.catalogRead?.['rumor:'+i]||0)&1)!==0)}
function trueRouteUnlocked(){return trueAvailable()&&(Boolean(trueStage())||gateCluesRead())}
function gateForgeHint(){
 if(!trueAvailable())return '';
 const needsClues=!trueStage()&&!gateCluesRead(),missedBlade=!globalThis.kijinStory.normalize(progress.story).bladeRecovered;
 if(!needsClues&&!missedBlade)return '';
 const clues=needsClues?'<p>門番のヴァルドから、回廊の修繕を頼まれた。だが崩れた壁のそばだけ灯りの影が妙に揺れるんだ。あいつの当番帳と回廊の点検記録の写しが図鑑にある。『うわさの断片』で読んでみな。何か分かるかもしれん。</p><button type="button" data-catalog-tab="rumor">うわさの断片を読む</button>':'';
 const recovered=['monster','seal','seen'].includes(trueStage());
 const blade=missedBlade?'<p>'+(recovered?'石の回廊にはあの晩の戦いの跡が残ってたろう。気になるものはなかったか？':'向こうの門番がまだ戻ってねえらしい。石の回廊に、何か手がかりが残ってないか、もう一度調べてみな。')+'</p><button type="button" data-story-ending>終幕を読み返す</button>':'';
 return '<aside class="story-note"><p class="kicker">オルド</p>'+clues+blade+'</aside>';
}
function writeTrueStage(stage){
 const prior=progress.story,priorCards=progress.cards;
 progress.story={...globalThis.kijinStory.normalize(prior),trueStage:stage};
 if(stage==='seal')progress.cards={...progress.cards,[RIFT_CARD_ID]:1};
 if(save())return true;
 progress.story=prior;progress.cards=priorCards;return false;
}
function openTrueRoute(){
 if(!trueRouteUnlocked())return;
 if(!trueStage()&&!writeTrueStage('lesson'))return;
 showTrueRoute();
}
function trueClueArt(stage){
 const clue=['practice','search','enter','trace'].includes(stage)?{icon:'pass',name:'通行札'}:stage==='monster'?{icon:'claw',name:'爪の欠片'}:null;
 if(!clue)return '';
 return '<figure class="rift-resonance true-clue-card" aria-label="'+clue.name+'が裂け目と同じ光を放つ">'+specialCatalogArt(clue,'rift-resonance-item')+
  '<figcaption><strong>'+clue.name+'</strong><small>裂け目と同じ光が揺れている</small></figcaption></figure>';
}
function trueRouteArt(stage){
 const plates={lesson:'scar',practice:'scar',search:'scar',enter:'rift-entry',trace:'rift-depth',raul:'rift-depth',monster:'scar',seal:'scar',seen:'return'};
 const plate=plates[stage]||'scar';
 const picture='<img class="true-route-plate" src="assets/story/finale/'+plate+'.webp" alt="">';
 // Reuse the exact three-claw still and its moving rift highlight while examining the breach.
 const open=['practice','search','monster'].includes(stage)&&globalThis.oukanEndingIllustration?.art;
 const art=open?globalThis.oukanEndingIllustration.art('aftermath',[],{},{}):picture;
 const actors=stage==='raul'?artForTrueActor('yuan',spriteData.figures[heroSprite(0)])+artForTrueActor('raul',spriteData.figures[enemySprites[foes[ODD_DUEL].name]]):stage==='practice'?artForTrueActor('malena',storyPeopleArt.malena):'';
 return '<div class="story-gate true-route-art" data-true-art="'+stage+'" aria-hidden="true">'+art+actors+'</div>';
}
function artForTrueActor(id,src){
 return '<img class="true-route-actor" data-true-actor="'+id+'" src="'+src+'" alt="">';
}
function showTrueRoute(){
 if(!trueAvailable()||!trueStage())return;
 const stage=trueStage(),scene=globalThis.kijinStory.trueEnding[stage];
 if(!scene)return;
 g=null;run=null;
 root.innerHTML='<section class="card campaign-story true-route '+(stage==='seen'?'true-complete':'')+'">'+trueRouteArt(stage)+'<div class="story-leaf"><p class="kicker">'+(stage==='seen'?'TRUE END':'往還の灯火 ／ 渡り門の記録')+'</p><h2 tabindex="-1">'+scene.heading+'</h2>'+
  storyReadButton('場面の会話',scene.lines)+trueClueArt(stage)+
  (stage==='seen'?'<p class="gold">解放：無限連戦（連戦の入口）</p><button data-home>拠点へ戻る</button>':'<button type="button" data-true-step="'+stage+'">'+scene.action+'</button><button type="button" data-home>拠点へ戻る</button>')+'</div></section>';
 globalThis.scrollTo?.(0,0);root.querySelector('h2')?.focus({preventScroll:true});
 oukanMessageWindow.open(scene.lines.map(([speaker,line])=>[speaker,line,scene.heading]));
}
function advanceTrueRoute(stage){
 if(!trueAvailable()||trueStage()!==stage||g&&!g.end)return;
 if(stage==='lesson'){if(writeTrueStage('practice'))showTrueRoute();return}
 if(stage==='practice'){if(writeTrueStage('search'))showTrueRoute();return}
 if(stage==='search'){if(writeTrueStage('enter'))showTrueRoute();return}
 if(stage==='enter'){if(writeTrueStage('trace'))showTrueRoute();return}
 if(stage==='trace'){if(writeTrueStage('raul'))showTrueRoute();return}
 if(stage==='raul'){begin(ODD_DUEL,false,true,true);return}
 if(stage==='monster'){beginTrueBoss();return}
 if(stage==='seal'&&writeTrueStage('seen')){playGameSound('gateBell');showTrueRoute()}
}
function trueBossReplayOpen(){return trueAvailable()&&trueStage()==='seen'}
const TRUE_BEAST_CATALOG_ID=1000; // Encounter-only entry; never a card, material, or monster-pool ID.
function trueBossRecorded(){return trueAvailable()&&['seal','seen'].includes(trueStage())}
function beginTrueBoss(replay=false){
 if(replay?!trueBossReplayOpen():!trueAvailable()||trueStage()!=='monster')return;
 run=null;g=fresh(ODD_DUEL,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 g.rift=true;g.trueBoss=true;if(replay)g.trueBossReplay=true;g.balanceVersion=2;g.foe=globalThis.oukanTrueBattle.foe.hp;
 startIntent(g);save();fight('attack');
}
function memoryReplayCard(action,kind,title,detail,scene,portrait=''){
 const aria=title+(detail?'（'+detail+'）':'');
 return '<button type="button" class="story-replay memory-card memory-'+kind+'" data-'+action+' aria-label="'+aria+'"><span class="memory-art" aria-hidden="true"><img class="memory-scene" src="assets/story/finale/'+scene+'.webp" alt="" width="1000" height="465">'+(portrait?'<img class="memory-person" src="'+portrait+'" alt="">':'')+'</span><span class="memory-copy"><strong>'+title+'</strong><small>'+detail+'</small></span><span class="memory-arrow" aria-hidden="true">›</span></button>';
}
function trueHomeDoor(){
 if(!trueRouteUnlocked())return '';
 if(trueStage()==='seen')return memoryReplayCard('true-route','true','真の終幕を読み返す','灯りがつなぐ帰り道','return');
 return '<nav class="hub-tools catalog-door corridor-door" aria-label="石の回廊">'+roomButton('corridor',!trueStage()?'石の回廊へ':'狭間の調査を続ける',!trueStage()?'崩れた壁の傷を調べる':'帰り道を確かめる','true-route')+'</nav>';
}
function campaignStoryNote(heading,line){
 if(typeof line==='string'&&line.length>100)return storyReadButton(heading,[[heading,line]]);
 return line?'<aside class="story-note"><p class="kicker">'+heading+'</p><p>'+line+'</p></aside>':'';
}
function storyReadButton(heading,lines,subtle=false){
 const data=encodeURIComponent(JSON.stringify(lines)).replace(/"/g,'%22');
 return '<button type="button" class="story-read-button'+(subtle?' story-read-subtle':'')+'" data-story-read="'+data+'">'+heading+'を読む ▸</button>';
}
function campaignEncounterLine(state,f){
 const story=globalThis.kijinStory;
 if(!story||state.run||state.wild||state.endless||state.targeted)return f.quote;
 if(state.trueBoss)return state.trueBossReplay?'狭間での戦いを思い返す。あのときと同じように、ラウルが隣に立った。':'欠けた爪が、足元で揺らぐ空間を探る。かすかな灯りに、片角の頭が向いた。';
 if(state.trueRaul)return '「どこへでも行けることと、二人で帰ってこられることは違う」';
 if(state.rift)return trueStage()==='seen'?'「また剣を交えるのかい。今度は、帰り道を心配せずに済むね」':story.oddLine;
 if(state.e===1&&!progress.best[1])return '';
 if(state.e===FINAL_DUEL&&!progress.best[FINAL_DUEL]){
  const c=Number.isInteger(state.c)&&story.heroChallenge[state.c]?state.c:0;
  return heroNames[c][0]+' '+story.heroChallenge[c]+'　ヴァルド '+(story.godReplies?.[c]||story.godLine);
 }
 const named=story.duelNames?.[f.name];
 return named&&!progress.best[state.e]?named:f.quote;
}
function home({afterRecruit=false}={}){
 g=null;run=null;if(!eligibleHero(progress.hero))progress.hero=0;if(!eligibleBlade(progress.weapon))progress.weapon=STARTER_BLADE;
 if(!eligibleArmor(progress.armor))progress.armor=0;
 if(progress.story?.ending==='pending'&&progress.best[FINAL_DUEL]&&globalThis.kijinStory){showCampaignStory('ending');return}
 root.innerHTML=homeNavigation()+campaignHome()+(globalThis.kijinRTA?.guide(progress,duelOpen(FINAL_DUEL)&&!progress.best[FINAL_DUEL])||'')+loadoutDoor()+
 '<nav class="hub-tools" aria-label="冒険の支度">'+roomButton('shop','道具屋','回復・買い物')+roomButton('forge','工房','作成・カード枠')+'</nav>'+materialMarkPanel('home')+
 adventureHome()+catalogHome()+homeStoryDoors();
}
function forestCardPending(){return dungeonClearCount('forest')>0&&!cardOwned(0)}
function merchantScene(venue,quote,{gift=false}={}){
 const forge=venue==='forge',speaker=forge?'工房の店主 オルド':'道具屋の店員 ニナ・メルツ';
 const art=forge?'<img class="merchant-backdrop" src="assets/locations/'+(gift?'forge-card-handover':'forge-with-keeper')+'.webp" alt="" decoding="async">':roomArt(venue,'merchant-backdrop');
 return '<section class="merchant-scene merchant-scene-'+venue+(forge&&gift?' merchant-scene-handover':'')+'" aria-label="'+speaker+'の一言">'+art+
  '<div class="merchant-dialogue"><p class="merchant-speaker">'+speaker+'</p><blockquote>'+quote+'</blockquote></div></section>';
}
function showForestCard(){
 const lines=globalThis.oukanStoryMessages?.forest;
 if(!lines){showForestCardReward();return}
 oukanMessageWindow.open(lines.slice(6).map(([speaker,line])=>[speaker,line,'街の工房']),()=>{
  const prior=progress.story;
  progress.story={...globalThis.kijinStory.normalize(prior),forestForgeSeen:true};
  if(!save()){progress.story=prior;return}
  if(forestCardPending())showForestCardReward();
  else showForge();
 });
}
function forestTalkSeen(){return Boolean(progress.story?.forestTalkSeen||progress.best[1])}
function forestHutInvitation(state){
 if(state?.end!=='win'||!state.run||forestTalkSeen()||!dungeonClearCount('forest')||pendingRecruits(state).length)return '';
 if(state.storyTrail!=='forest'&&!(run?.def.id==='forest'&&run.round===run.def.rounds-1))return '';
 return '<section class="card campaign-next" aria-label="森の小さな小屋"><div><p class="kicker">森からの帰還</p><h2>森の小さな小屋</h2><p>灯り番のイネスが待っている。</p></div><button type="button" data-forest-hut>森の小さな小屋へ</button></section>';
}
function forestForgeSeen(){return Boolean(progress.story?.forestForgeSeen||progress.best[1])}
function showForestHut(){
 if(!dungeonClearCount('forest')){showDungeons();return}
 g=null;run=null;
 const recruited=Boolean(progress.heroUnlocks?.[2]);
 root.innerHTML='<section class="card venue forest-hut">'+regionNavigationHeader('森の小さな小屋','data-roam-zone="forest"','木漏れ日の森へ')+roomArt('forest-hut','room-banner')+
  storyPerson('ines','灯り番','イネス・フェルン',recruited?'道標の灯りは整えてあるよ。':'小屋の灯りが、森道の先まで届いている。')+
  '<p>'+(recruited?'イネスは道標の灯りを整えている。':'小屋では、森道の灯りを預かるイネスが待っている。')+'</p><button type="button" data-forest-talk>'+(recruited?'イネスと話す':'イネスに話しかける')+'</button></section>';
 root.querySelector('[data-forest-talk]')?.focus({preventScroll:true});
}
function showForestTalk(){
 const lines=globalThis.oukanStoryMessages?.forest;
 if(!lines)return;
 const firstVisit=!forestTalkSeen(),recruited=Boolean(progress.heroUnlocks?.[2]);
 const hasWardenGarment=progress.loot.a5===true&&progress.armor===5;
 const joinLine='その苔色の肩衣、セラが森道で着ているものと同じ仕立てだね。森を越えて先へ進む準備ができたんだ。姉さんの行方を追うなら、私も行くよ。閉門の晩、私は避難する人たちを広場まで案内した。その先で何があったのか、今度は自分の目で確かめたい。小屋の灯り番は交代で守っているから、出発の間は任せられる。私が道標を案内するよ。';
 const hintLine='そういえば、森の獣が苔色の肩衣を持っているという話を聞いたよ。セラが森道で着ているものと同じ仕立てらしい。この先へ進むなら、役に立つかもしれないね。';
 const visitLines=firstVisit
  ?[...lines.slice(0,6),['イネス',hasWardenGarment?joinLine:hintLine,'森の小さな小屋']]
  :recruited
   ?[['セラ','森道の灯り、変わりない？','森の小さな小屋'],['イネス','うん。道標は整えてあるよ。次に進むときも、必要なら案内する。','森の小さな小屋']]
   :hasWardenGarment
    ?[['セラ','森の獣から、森道の盾守が使う苔色の肩衣を見つけたよ。','森の小さな小屋'],['イネス','よく見つけたね。これを着て森を越えたなら、先へ進むつもりなんだろう。姉さんを探すユアンを、私も手伝わせて。道標の当番には話を通せる。私が森道の先を案内するよ。','森の小さな小屋']]
    :[['イネス','また来たね。森の先を調べる準備をしてるのかい？ あの苔色の肩衣なら、森道を歩く盾守の装備と同じ仕立てらしいよ。見かけたら、作りを確かめてみるといい。','森の小さな小屋']];
 oukanMessageWindow.open(visitLines,()=>{
  const prior=progress.story,oldUnlocks=progress.heroUnlocks,firstUnlock=hasWardenGarment&&!recruited;
  progress.story={...globalThis.kijinStory.normalize(prior),forestTalkSeen:true};
  if(hasWardenGarment)progress.heroUnlocks={...progress.heroUnlocks,2:true};
  if(!save()){progress.story=prior;progress.heroUnlocks=oldUnlocks;return}
  if(firstUnlock){g={end:'win',unlocked:['灯り番']};showRecruitScene();return}
  showForestHut();
 });
}
function storyMessagePortrait(speaker){
 const ids={'ユアン':heroSprite(0),'イネス':heroSprite(2),'セラ':heroSprite(1)};
 if(Object.hasOwn(ids,speaker))return spriteData.figures[ids[speaker]];
 if(speaker==='マレナ')return storyPeopleArt.malena;
 if(speaker==='サフィア')return storyPeopleArt.saphia;
 if(speaker==='オルド')return 'assets/characters/forgekeeper.webp';
 if(speaker==='シグル')return storyPeopleArt.sigul;
 if(speaker==='ガレス')return storyPeopleArt.gareth;
 if(speaker==='ロデン')return 'assets/cards/sprites/ash-guard.webp';
 if(speaker==='ドラガン'||speaker==='ドラガン・クロウ')return spriteData.figures[enemySprites[foes[4].name]];
 if(speaker==='ラウル')return spriteData.figures[enemySprites[foes[ODD_DUEL].name]];
 if(speaker==='ヴァルド')return spriteData.figures[enemySprites[foes[FINAL_DUEL].name]];
 return '';
}
function showForestCardReward(){
 root.innerHTML=homeNavigation()+'<section class="card forest-card-event" aria-labelledby="forest-card-title"><p class="kicker forest-card-kicker">森からの帰還 ／ 工房</p>'+
 '<h2 id="forest-card-title">最初の一枚</h2>'+
 '<figure>'+sealedCardArt(0,'forest-card-art')+'<figcaption><strong>'+cardName(0)+'</strong><small>'+cardRows[0][3]+'</small></figcaption></figure>'+
 '<button type="button" data-forest-card>カードを受け取る</button></section>';
 root.querySelector('[data-forest-card]')?.focus({preventScroll:true});
 globalThis.window?.scrollTo(0,0);
}
function claimForestCard(){
 if(!forestCardPending())return false;
 progress.cards[0]=1;
 if(!save()){delete progress.cards[0];return false}
 return true;
}
function fill(cur,max){return '<div class="bar" aria-hidden="true"><span style="width:'+Math.round(cur/max*100)+'%"></span></div>'}
const firstDuel=g=>!g.endless&&!g.run&&!g.wild&&g.e===0;
function battleKiGauge(g){
 const cost=spellCost(g),needed=Math.max(0,cost-g.mp);
 return '<div class="battle-ki'+(needed?'':' is-ready')+'"><div class="battle-ki-head"><strong>気力 <b>'+g.mp+'</b><small> / '+MP_MAX+'</small></strong>'+
  '<span>'+(needed?'必殺まであと '+needed:'必殺 使用可')+'</span></div><div class="battle-ki-track" role="meter" aria-label="気力" aria-valuemin="0" aria-valuenow="'+g.mp+'" aria-valuemax="'+MP_MAX+'">'+
  Array.from({length:MP_MAX},(_,i)=>'<span aria-hidden="true" class="ki-pip'+(i<g.mp?' is-filled':'')+(i===cost-1?' is-threshold':'')+'"></span>').join('')+'</div></div>';
}
function battleOverview(g){
 const held=[gearArt('b',g.b,'battle-icon'),gearArt('a',g.a,'battle-icon'),...(g.cards||[]).map(i=>sealedCardArt(i,'battle-card-icon'))];
 return '<div class="battle-overview">'+battleKiGauge(g)+
  '<button type="button" class="battle-loadout" data-battle-panel="gear" aria-haspopup="dialog" aria-label="装備の詳細">'+held.join('')+'</button>'+
  (firstDuel(g)&&!g.end?'<button type="button" class="battle-help" data-battle-panel="tutorial" aria-haspopup="dialog">戦い方</button>':'')+'</div>';
}
function battleGear(g,expanded=false){
 const tile=(image,name,broken=false)=>'<figure class="'+(broken?'has-breakthrough':'')+'">'+image+(broken?breakthroughMark():'')+'<figcaption>'+name+'</figcaption></figure>';
 return '<div class="battle-gear-grid">'+tile(gearArt('b',g.b,'battle-detail-icon'),blades[g.b].name,breakBonus(g.b))+tile(gearArt('a',g.a,'battle-detail-icon'),armors[g.a].name)+
  (g.cards||[]).map(i=>tile(sealedCardArt(i,'battle-detail-card'),cardName(i))).join('')+'</div>'+
  '<details class="battle-gear-effects"'+(expanded?' open':'')+'><summary>'+(expanded?'装備の効果':'効果を見る')+'</summary>'+
  (expanded?'<h4>武器 · '+blades[g.b].name+'</h4>':'')+gearStats('b',effectiveWeapon(g.b))+
  (expanded?'<h4>防具 · '+armors[g.a].name+'</h4>':'')+gearStats('a',armors[g.a])+
   ((g.cards||[]).length?(expanded?'<h4>カード</h4>':'')+'<ul>'+[...new Set(g.cards)].map(i=>'<li>'+cardName(i)+(expanded?'':' ×'+g.cards.filter(id=>id===i).length)+'：'+cardRows[i][3]+'</li>').join('')+'</ul>':'')+'</details>';
}
function showBattlePanel(kind){
 const box=root.querySelector('#battle-panel');if(!box||!g||box.open)return false;
 const tutorial=kind==='tutorial';
 if(!tutorial&&kind!=='gear'&&kind!=='log')return false;
 box.innerHTML=(tutorial?
  '<p class="kicker">戦い方</p><h3 id="battle-panel-title">最初の決闘</h3><p>敵の予告を見て、一手を選ぼう。</p>'+
   '<dl class="battle-tutorial-steps"><div><dt>盾構え</dt><dd>攻撃が来ない。ためて気力を増やす。</dd></div>'+
   '<div><dt>盾を下ろしたら</dt><dd>こうげき。気力が足りれば必殺も使える。</dd></div>'+
   '<div><dt>大振り</dt><dd>まもりでしのぐ。ため中に食らうと大ダメージ。</dd></div></dl>':
  kind==='log'?battleLogPanel(g):'<h3 id="battle-panel-title">戦闘中の装備</h3>'+battleGear(g))+
  '<form method="dialog"><button type="submit" autofocus>'+(tutorial?'戦闘へ':'閉じる')+'</button></form>';
 box.showModal();return true;
}
function battleQuit(g){
 return '<button type="button" data-suspend>中断してタイトルへ</button><button type="button" data-abandon>戦いをやめる</button>';
}
function leaveChallengeDialog(source){
 const box=root.querySelector('#battle-panel');if(!box||box.querySelector('[data-confirm-challenge-leave]'))return;
 const endless=Boolean(g?.endless),trailRun=Boolean(run);
 const heading=endless?'無限連戦をやめますか？':trailRun?'連戦をやめますか？':'戦いをやめますか？';
 const note=endless?'今回の無限連戦は記録に残りません。':trailRun?'現在の連戦は最初からになります。獲得済みの報酬は残ります。':'この戦いの中断記録は消えます。';
 box.innerHTML='<h3 id="battle-panel-title">'+heading+'</h3><p>'+note+'</p><div class="btnrow"><button type="button" data-confirm-challenge-leave disabled>やめて拠点へ</button><form method="dialog"><button autofocus>続ける</button></form></div>';
 const yes=box.querySelector('[data-confirm-challenge-leave]');
 box.addEventListener('close',()=>{box.innerHTML='';if(source.isConnected)source.focus({preventScroll:true})},{once:true});
 if(!box.open)box.showModal();
 box.querySelector('[autofocus]')?.focus({preventScroll:true});
 setTimeout(()=>{if(box.open&&yes.isConnected)yes.disabled=false},650);
}
function leaveToHome(){const abandoned=encodeCheckpoint();home();if(abandoned)save();root.querySelector('[data-loadout-open]')?.focus()}
function battleRisk(g){
 return '<p class="battle-risk">ため中の被弾 <strong>'+chargeRiskText(g)+'</strong>'+(garethFull(g)?' ・ 渾身 <strong>＋'+heroSpellBonus(g)+'</strong>':'')+'</p>';
}
function battleLogPanel(g){
 const f=foeOf(g),recent=g.logs.slice(0,18);
 return '<h3 id="battle-panel-title">戦闘ログ</h3>'+
  (f.quote?'<p class="muted">'+f.quote+'</p>':'')+
  (recent.length?'<ol class="log">'+recent.map(line=>'<li>'+line+'</li>').join('')+'</ol>':'<p class="muted">まだ行動していない。</p>')+
  battleRisk(g)+(g.endless?endlessPressureText(g.endless.wins+1):'')+'<div class="battle-log-leave">'+battleQuit(g)+'</div>';
}
function playGameSound(kind){globalThis.gameAudio?.effect(kind)}
 const battleGlyphs={
  attack:'<path fill="#3a2322" stroke="#f5a878" stroke-width="1.8" d="m10 28 5 5-7 8-5-5z"/><path fill="#fff3d2" stroke="#ec996e" stroke-width="1.8" d="m34 5 8-1-1 9-23 22-7-8z"/><path stroke="#bf6b57" stroke-width="2" d="M19 28 37 10"/><path d="m7 24 14 14" stroke="#ffcb7c" stroke-width="4" stroke-linecap="round"/>',
  guard:'<path fill="#225349" stroke="#a8edd3" stroke-width="2" d="M24 4c4 4 10 6 17 7v11c0 10-8 17-17 22-9-5-17-12-17-22V11c7-1 13-3 17-7Z"/><path fill="#5ca99b" d="M24 10c4 3 8 4 12 5v7c0 7-5 12-12 16Z"/><path fill="none" stroke="#d5ffee" stroke-width="1.7" d="M24 10c-4 3-8 4-12 5v7c0 7 5 12 12 16 7-4 12-9 12-16v-7c-4-1-8-2-12-5Z"/><path fill="#cefff0" d="m24 15 6 9-6 9-6-9Z"/>',
  charge:'<path fill="#486295" stroke="#adccff" stroke-width="1.8" d="M24 4 36 20l-4 10-8 7-8-7-4-10Z"/><path fill="#b5dbff" d="M24 5v31l-6-9-2-6Z"/><path fill="none" stroke="#93d7ff" stroke-width="2" stroke-linecap="round" d="M6 20v11m-3-8 3-3 3 3m33-3v11m-3-8 3-3 3 3M16 39l8 5 8-5"/><circle cx="10" cy="11" r="1.8" fill="#d8efff"/><circle cx="38" cy="11" r="1.8" fill="#d8efff"/>',
  spell:'<path fill="#773fc2" stroke="#d8a9ff" stroke-width="1.8" d="M23 3c1 12 3 17 17 20-13 2-16 5-17 20-2-14-5-17-19-20 14-3 17-7 19-20Z"/><path fill="#fff1ff" d="m24 11 3 10 11 3-11 3-3 10-3-10-11-3 11-3Z"/><path stroke="#efc3ff" stroke-width="2.2" stroke-linecap="round" d="m33 14 7-6m-1 5 4-1M14 33l-7 7m3-7-4 1"/>'
 };
 function battleCommandIcon(id){return '<svg class="flick-icon" viewBox="0 0 48 48" width="31" height="31" aria-hidden="true" focusable="false">'+battleGlyphs[id]+'</svg>'}

const flickCommands=[
 ['spell','up','↑','必殺'],['guard','left','←','まもり'],['attack','right','→','こうげき'],['charge','down','↓','ため']
];
function tutorialMove(state,base){
 if(!firstDuel(state)||progress.best[0]||state.end||state.turn>3)return null;
 if(base===0)return ['charge','盾を構えた。攻撃されない手で気力をためよう。'];
 if(state.lastAction==='charge'||state.mp<spellCost(state)&&state.lastAction!=='guard')return ['guard','敵が攻めてくる。まもりでダメージを減らそう。'];
 if(state.mp>=spellCost(state))return ['spell','気力が足りている。盾を下ろした今が必殺の好機。'];
 return ['attack','盾を下ろした。こうげきは気力を使わない。'];
}
function tutorialPrompt(state,base){
 const next=tutorialMove(state,base);
 return next?'<p class="battle-coach" role="status"><strong>指南</strong> '+next[1]+'</p>':'';
}
function turnControls(g,base,hidden){
 const room=Math.max(0,MP_MAX-g.mp),cap=x=>Math.min(room,x);
 const guards=hidden?[cap(guardGain(g,false)),cap(guardGain(g,true,'heavy'))]:[cap(guardGain(g,base>0,g.nextMove))];
 const lo=Math.min(...guards),hi=Math.max(...guards),cost=spellCost(g);
 const locked=g.nextMove==='rootJab',move=g.nextMove;
 const chargeMin=cap(chargeGain(g,!hidden&&(move==='wall'||move==='roots'||move==='bearBrace'||!move&&base===0))),chargeMax=hidden?cap(chargeGain(g,true)):chargeMin;
 const detail={spell:(garethFull(g)?'渾身 ・ ':'')+'気力 −'+cost,attack:g.c===4?(edrenEdge(g)?'剣勢 ＋'+edrenDamage(g):'命中で剣勢＋'+edrenEdgeUnit(g)):'',guard:locked?'絡み根で使えない':'気力 ＋'+lo+(hi!==lo?'〜'+hi:''),charge:'気力 ＋'+chargeMin+(chargeMax!==chargeMin?'〜'+chargeMax:'')};
 return '<div class="turn-pad" data-turn-pad role="group" aria-label="4つの技：タップまたはフリック">'+flickCommands.map(([id,dir,arrow,label])=>{
  const disabled=id==='spell'&&g.mp<cost||id==='guard'&&locked, recommended=tutorialMove(g,base)?.[0]===id;
  return '<button type="button" class="turn-command turn-'+id+(recommended?' is-recommended':'')+'" data-act="'+id+'" data-turn-dir="'+dir+'" data-turn-label="'+label+'" '+(disabled?'disabled':'')+'><span class="turn-glyph">'+battleCommandIcon(id)+'</span><span class="turn-label">'+
   '<span class="turn-arrow" aria-hidden="true">'+arrow+'</span> '+label+'</span>'+(detail[id]?'<small>'+detail[id]+'</small>':'')+'</button>';
 }).join('')+'<span class="turn-center" data-turn-center aria-hidden="true"><span>◇</span></span><strong class="turn-confirm" data-turn-confirm role="status" hidden></strong></div>'+
 '<p class="turn-hint">中央からフリック、または技をタップ</p>';
}
function enemyOmen(g,move,base){
 const enemy=combatFoe(g),omen=enemy.omens?.[move]||surfaceOmens[enemy.name]?.[move];
 const hidden=isHidden(g),name=hidden?'？？？ 予測不能':(omen?.[0]||moves[move].label);
 const mark=hidden?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 39 20 20 39 1 20Z" fill="#38224f" stroke="#dfb6ff"/><path d="M8 24c4-8 20-10 24-3M8 18c6-6 20-9 24 0" fill="none" stroke="#b78beb" stroke-opacity=".56"/><path d="M15 15a5.5 5.5 0 1 1 8 5c-1.9 1.1-2.6 2-2.6 4" fill="none" stroke="#fff0fa" stroke-width="2.4" stroke-linecap="round"/><circle cx="20.4" cy="28.4" r="1.4" fill="#fff0fa"/></svg>':
 battleCommandIcon(moves[move]?.base==='wall'||move==='wall'||move==='roots'?'guard':move==='windup'?'charge':moves[move]?.base==='heavy'||move==='heavy'||move==='rush'||move==='rootJab'?'spell':'attack');
 const covered=Boolean(g.trueBoss&&globalThis.oukanTrueBattle?.isCover(g,move));
 const damage=hidden?'ダメージ予想：不明':covered?'被ダメージ予想：0（ラウルの援護）':base?'ダメージ予想：'+Math.max(1,base-1)+'〜'+(base+1)+(g.endless?'（軽減・侵食前）':'（軽減前）'):omen?omen[1]:moves[move].detail.startsWith('攻撃なし')?moves[move].detail:'このターンは攻撃してこない。';
 return '<div class="intent turn-omen'+(hidden?' is-unknown':'')+'"><span class="turn-omen-art">'+mark+'</span><div><strong class="gold">敵の予告：'+name+'</strong><br><span>'+damage+'</span>'+
  (g.trueBoss&&globalThis.oukanTrueBattle.moves[move]?'<p class="true-intent-detail">'+globalThis.oukanTrueBattle.moves[move].detail+'</p>':'')+
  (g.trueBoss&&globalThis.oukanTrueBattle.coverLine(g,move)?'<p class="turn-enemy-message true-cover">'+globalThis.oukanTrueBattle.coverLine(g,move)+'</p>':'')+
  (!hidden&&omen&&base?'<p class="true-intent-detail">'+omen[1]+'</p>':'')+
  (move==='rootJab'?'<p class="turn-enemy-message">この手だけ、まもり不可。次の手で戻る。</p>':'')+
  (reacting(g)?'<p class="turn-enemy-message">連続でためるのを見て、敵が大振りに切り替えた。</p>':'')+
  (rageBoost(foeOf(g),g.turn)?'<p class="turn-enemy-message">長期戦で敵の攻撃が激化。</p>':'')+'</div></div>';
}
function lastTurnLabel(g){
 const label=flickCommands.find(([id])=>id===g.lastAction)?.[3];
 return label?'<p class="turn-last-action"><small>選んだ技</small> '+label+'</p>':'';
}
function inlineBattleLog(g){
 if(!g.logs.length)return '';
 const older=g.logs.slice(1,4);
 return '<section class="battle-feed" aria-label="直近の戦闘ログ" tabindex="0">'+
  '<div class="battle-feed-current"><div class="battle-feed-meta"><span>第 '+g.turn+' 手</span>'+lastTurnLabel(g)+'</div>'+
  '<p id="result" role="status" class="battle-feed-message">'+g.logs[0]+'</p></div>'+
  (older.length?'<ol class="battle-feed-history">'+older.map((line,i)=>'<li><small>第 '+(g.turn-i-1)+' 手</small><span>'+line+'</span></li>').join('')+'</ol>':'')+'</section>';
}
function battleResultTablet(state,enemy){
 if(!state.end||state.endless)return '';
 const events=[],unlocks=[],won=state.end==='win';
 const loot=won&&!state.trueBossReplay?[{label:'ゴールド',value:(state.gold??0)+' G'},{label:'経験値',value:state.reward?'＋'+state.reward:progress.xp>=levels.at(-1)?'上限':'＋0'}]:[];
 if(state.modeUnlock&&state.modeUnlock!=='無限連戦')unlocks.push({kind:'mode',label:'行き先・機能',text:state.modeUnlock});
 if(state.cardWinHeal)events.push({kind:'notice',label:'カード効果',text:'虚ろ灯で HP＋'+state.cardWinHeal});
 if(state.shopUnlock)unlocks.push({kind:'shop',label:'道具屋の品ぞろえ',text:state.shopUnlock,art:state.shopUnlock.split('・').flatMap(name=>goods.filter(x=>!x.gear&&x.name===name).map(x=>'assets/items/'+x.id+'.svg'))});
 if(state.firstCard)unlocks.push({kind:'mode',label:'初カード',text:'工房のカード枠拡張・カード交換'});
 if(state.rtaFinish&&globalThis.kijinRTA?.displayVisible)events.push({kind:'rta',text:state.rtaFinish});
 if(state.breakRoll!==undefined)events.push({kind:'seal',text:'限界突破の印（'+percent.format(state.breakRoll)+'）：'+(state.breakAward?'獲得！':'今回は落ちなかった')});
 const openingWin=!state.run&&!state.wild&&state.e===0&&state.end==='win'&&state.gearReward&&state.modeUnlock;
 const forestReturn=state.storyTrail==='forest'&&state.run&&state.end==='win'&&run?.def.id==='forest'&&run.round===run.def.rounds-1&&!forestTalkSeen();
 const story=globalThis.kijinStory;
 const clue=['forest','cave'].includes(state.storyTrail)?null:story?.firstClear[state.storyTrail];
 const clear=state.run&&won&&run.round===run.def.rounds-1;
 const cleared=clear?'<h3 class="gold trail-clear-title">'+run.def.title+'を踏破！</h3>':'';
 const dialogue=state.finale&&globalThis.oukanMessageWindow?'':state.finale||(openingWin?'閉門の晩のことなら、盾守のセラが知っている。街の番兵詰所に行ってみるといい。':forestReturn?'森の小さな小屋に、灯り番のイネスがいる。':'');
 const gearNames=won?[...new Set([...(state.gearReward||'').split('・'),...(state.drops||[]).filter(x=>x.kind==='gear').map(x=>x.name)].filter(Boolean))]:[];
 const gearNotice=gearNames.length?'<aside class="gear-acquired" role="status"><strong>装備を入手</strong><div class="gear-acquired-items">'+gearNames.map(name=>{
  const b=blades.findIndex(x=>x.name===name),a=armors.findIndex(x=>x.name===name);
  const image=b>=0?gearArt('b',b):a>=0?gearArt('a',a):'';
  return '<figure>'+image+'<figcaption>'+name+'</figcaption></figure>';
 }).join('')+'</div></aside>':'';
 return gearNotice+globalThis.kijinResultUI.render({won:state.end==='win',dialogue,speaker:openingWin?enemy.name:forestReturn?'森からの帰還':state.storySpeaker,events,loot,levelUp:state.levelUp,levelDeferred:state.run})+cleared+forestHutInvitation(state)+dropResult(state)+globalThis.kijinResultUI.render({events:unlocks,separated:true})+(clue?campaignStoryNote(clue[0],clue[1])+(state.storyTrail==='frost'?storyPerson('sigul','峠の小屋番','シグル・ヴァン'):''):'');
}
let recruitSceneIndex=0;
function showRecruitScene(index=0){
 const queue=pendingRecruits(g),i=queue[index];
 if(i===undefined)return;
 recruitSceneIndex=index;
 const name=heroes[i].name;
 root.innerHTML=globalThis.kijinResultUI.recruit({name:heroDisplayName(i),fullName:heroNames[i]?.[1],spokenName:heroNames[i]?.[0],art:spriteData.figures[heroSprite(i)],line:globalThis.kijinStory?.recruits[name],place:globalThis.kijinStory?.recruitPlaces[name],more:index+1<queue.length});
 playGameSound('recruit');
 globalThis.scrollTo?.(0,0);root.querySelector('#recruit-title')?.focus({preventScroll:true});
}
function nextRecruitScene(){
 if(!root.querySelector('.recruit-scene')||!pendingRecruits(g).length)return;
 const queue=pendingRecruits(g),next=recruitSceneIndex+1;
 if(next<queue.length){showRecruitScene(next);return}
 if(g.run&&run?.def.id==='forest'&&run.round===run.def.rounds-1&&!forestTalkSeen()){
  g.recruitsSeen=true;
  if(!save()){g.recruitsSeen=false;return}
  fight();return;
 }
 const priorBattle=g,priorRun=run;g=null;run=null;
 if(!save()){g=priorBattle;run=priorRun;return}
 home({afterRecruit:true});root.querySelector('.campaign-next button')?.focus({preventScroll:true});
}
function recruitResult(state){
 const ids=pendingRecruits(state);
 return globalThis.kijinResultUI.recruitNotice(ids.map(i=>({name:heroDisplayName(i),art:spriteData.figures[heroSprite(i)]})))+
  globalThis.kijinResultUI.actions([resultAction('data-recruit-open','加入イベントを見る',true)]);
}
const resultAction=(target,label,primary=false,value)=>({target,label,primary,value});
function fight(focus,animateGear=false){
 const entering=!root.querySelector?.('.battle-screen');
 const f=combatFoe(g), move=intent(g), m=moves[move], base=foeDamage(f,move,g.turn);
 const title=g.end==='win'?'勝利'+(g.endless||g.run||g.wild||g.trueBoss?'':' '+stars(medal(g))):g.end==='loss'?'敗北':'第 '+(g.turn+1)+' 手';
 const encounterLine=g.turn===0?campaignEncounterLine(g,f):'';
 const foeTitle=g.trueRaul?'ラウル・セヴラン':g.trueBoss&&g.turn===0?'<ruby>裂界<rt>れっかい</rt></ruby>の魔獣':f.name;
 const soundtrack=g.end?'':(g.rift||g.endless||isBoss(f)||isLegend(f)?'boss':'battle');
 root.innerHTML='<section data-music="'+soundtrack+'" class="card battle-screen '+(g.end?'':'battle-live ')+(g.trueBoss?'rift-battle true-boss-screen':g.rift?'rift-battle':g.endless?'dungeon-pick theme-underworld':g.run?'dungeon-pick theme-'+run.def.id:'')+'">'+(g.end?'':'<div class="battle-stage">')+'<div class="encounter-top"><p class="kicker">'+(g.endless?'無限連戦 ・ 第'+(g.endless.wins+(g.end==='win'?0:1))+'戦 ・ ':g.run?run.def.name+' '+(run.round+1)+' / '+run.def.rounds+' ・ ':g.wild?(g.expedition==='boss'?'討伐遠征 / ':g.expedition==='invasion'?'レア乱入 / ':'遠征 / '):g.trueBossReplay?'再戦 ・ 狭間の記憶 / ':g.trueBoss?'終戦 ・ 空間の狭間 / ':g.rift?'空間の狭間 / ':duelPlaceName(g.e)+' / ')+title+'</p><div class="encounter-tools">'+(g.end?'':'<button type="button" data-battle-panel="log" aria-haspopup="dialog" aria-label="戦闘ログ・中断">ログ</button>')+'<button type="button" class="encounter-audio" data-game-audio aria-label="ゲーム全体の音" aria-pressed="false">音 OFF</button></div></div><div class="encounter-name"><h2>'+foeTitle+'</h2>'+(isLegend(f)?'<span class="legend-badge">レジェンド</span>':'')+'</div>'+(encounterLine?'<p class="muted encounter-line">'+encounterLine+'</p>':'')+defeatBanner(g) +faceoff(g,f,animateGear)+'<div class="stats"><div><div class="battle-player-stats" aria-label="自分のHP '+g.hp+' / '+g.max+(Number.isInteger(g.lv)?'、レベル '+g.lv:'')+'"><strong>自分のHP '+g.hp+' / '+g.max+'</strong></div>'+fill(g.hp,g.max)+'</div><div class="foe"><strong>敵 HP '+g.foe+' / '+f.hp+'</strong>'+fill(g.foe,f.hp)+'</div></div>'+battleOverview(g)+(g.talismanSpent?'<p class="gold" role="status">身代わり札でHP1で踏みとどまった！</p>':'')+(g.endless&&!g.end?endlessPressureText(g.endless.wins+1):'')+
 battleResultTablet(g,f)+
 (g.end?(g.endless?endlessResult(g):pendingRecruits(g).length?recruitResult(g):forestHutInvitation(g)?'':g.run?trailResult():g.wild?expeditionResult(g):duelResultControls(g)):enemyOmen(g,move,base)+tutorialPrompt(g,base)+inlineBattleLog(g)+'</div><div class="battle-tray">'+turnControls(g,base,isHidden(g))+'</div>')+
 (g.end&&g.logs.length?'<details class="battle-result-log"><summary>戦闘ログ</summary>'+lastTurnLabel(g)+'<p id="result" class="muted">'+g.logs[0]+'</p>'+
  (g.logs.length>1?'<ol class="log">'+g.logs.slice(1,4).map(l=>'<li>'+l+'</li>').join('')+'</ol>':'')+'</details>':'')+
 '<dialog class="battle-panel" id="battle-panel" aria-labelledby="battle-panel-title"></dialog></section>';
 if(entering&&!g.end)globalThis.scrollTo?.(0,0);
 if(entering&&g.end)root.querySelector?.('.battle-screen')?.scrollIntoView?.({block:'start',behavior:'instant'});
 if(g.end==='loss'){
  const banner=root.querySelector('.defeat-banner');
  banner?.focus({preventScroll:true});
  banner?.scrollIntoView({block:'nearest'});
 }else if(focus)(root.querySelector('[data-act="'+focus+'"]:not([disabled])')||root.querySelector('[data-next], [data-endless-next], [data-start], [data-roam], [data-retry], [data-home], [data-recruit-open]')||root.querySelector('[data-act="attack"]'))?.focus({preventScroll:true})
 if(g.end==='win'&&g.storyTrail==='cave'&&!g.caveMessageShown&&globalThis.oukanMessageWindow){
  g.caveMessageShown=true;
  oukanMessageWindow.open(globalThis.oukanStoryMessages.caveAfter);
 }
 if(g.end==='win'&&g.finale&&!g.messageShown&&globalThis.oukanMessageWindow){
  g.messageShown=true;
  const speaker=['シグル','ヴァルド','セラ','ラウル','オルド','イネス','ガレス'].find(name=>g.storySpeaker?.includes(name))||'';
  const story=globalThis.kijinStory;
  const lines=g.storyDescent&&story?.sigulDescent?
   [[speaker,story.sigulDescent,'峠の見張り小屋'],...(g.gearReward&&story.sigulReward?[[speaker,story.sigulReward,'峠の見張り小屋']]:[])]:
   [[speaker,g.finale,g.storySpeaker||'戦いのあと']];
  oukanMessageWindow.open(lines);
 }
}
function duelResultControls(state){
 if(state.trueBossReplay)return globalThis.kijinResultUI.actions([resultAction('data-rift-beast','もう一度挑む',true),resultAction('data-rift-enter','狭間の記憶へ戻る'),resultAction('data-home','拠点へ')]);
 if(state.trueBoss||state.trueRaul){
  const label=state.end==='win'?(state.trueBoss?'二人で石の回廊へ帰る':'ラウルと石の回廊へ戻る'):(state.trueBoss?'魔獣戦の手前へ戻る':'ラウル戦の手前へ戻る');
  return globalThis.kijinResultUI.actions([resultAction('data-true-route',label,true),resultAction('data-home','拠点へ')]);
 }
 if(state.storyDescent&&state.end==='win'&&dungeonOpen(dungeonById.underworld)){
  return globalThis.kijinResultUI.actions([{...resultAction('data-dungeons','冥界への道をたどる',true,'underworld'),icon:'arrow'},resultAction('data-home','拠点で準備する')]);
 }
 if(state.storyTrail==='forest'&&state.end==='win'){
  return globalThis.kijinResultUI.actions([resultAction('data-forest-hut','森の小さな小屋へ',true),resultAction('data-home','拠点へ')]);
 }
 if(state.storyRoad&&state.end==='win'){
  return globalThis.kijinResultUI.actions([{...resultAction('data-start','洞窟の救出へ',true,'cave'),icon:'arrow'},resultAction('data-home','拠点で準備する')]);
 }
 const rows=[resultAction('data-retry','もう一戦'),state.rift?resultAction('data-rift-enter','狭間へ戻る'):resultAction('data-arena',state.e===3?'見張り小屋へ戻る':'現地へ戻る',false,state.e)];
 if(state.end==='win'&&state.rift)rows.push(resultAction('data-forge-limit','限界突破へ'));
 rows.push(resultAction('data-home',progress.story?.ending==='pending'&&state.e===FINAL_DUEL&&!state.rift?'門を見届ける':'拠点へ',true));
 return globalThis.kijinResultUI.actions(rows);
}
function begin(i,roam=false,rift=false,trueRaul=false){if(!roam&&i===ODD_DUEL&&(!rift||!riftOpen()))return;run=null;g=fresh(i,progress.weapon,progress.armor,level(progress.xp),roam,progress.hero,loadoutCards());if(rift)g.rift=true;if(trueRaul)g.trueRaul=true;if(!roam){g.balanceVersion=2;g.foe=combatFoe(g).hp;}else if(wild[i]?.name==='金色の影')g.foe=combatFoe(g).hp;const launch=()=>{startIntent(g);if(roam)progress.seen[i]=true;else progress.duelSeen[i]=true;save();fight('attack')};if(!roam&&i===1&&!progress.best[1]&&globalThis.oukanMessageWindow){root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/stages/forest.webp" alt=""></div></section>';globalThis.oukanMessageWindow.open([['','旧採掘場へ続く坂道は、崩れた岩と倒れた荷車で塞がれていた。','旧採掘場への坂道'],['','白い角がこちらを向いた。','旧採掘場への坂道']],launch);return}launch();
 if(firstDuel(g)&&!progress.best[0]&&!progress.tutorialRead&&showBattlePanel('tutorial')){progress.tutorialRead=true;save()}
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-recruit-open')){showRecruitScene();return}
 if(b.hasAttribute('data-recruit-next')){nextRecruitScene();return}
 if(tapLoadout(b))return;
 if(b.hasAttribute('data-true-route')){openTrueRoute();return}
 if(b.dataset.trueStep!==undefined){advanceTrueRoute(b.dataset.trueStep);return}
 if(b.dataset.gateChoice!==undefined){continueCampaignStory('choice',Number(b.dataset.gateChoice));return}
 if(b.dataset.storyContinue!==undefined){continueCampaignStory(b.dataset.storyContinue);return}
 if(b.hasAttribute('data-story-ending')){replayEnding=progress.story?.ending==='seen';replayGatePath=[];replayBladeNew=false;showCampaignStory('ending');return}
 if(b.hasAttribute('data-story-journal')){showGateJournal();return}
 if(b.hasAttribute('data-opening-start')){
  showTitle();window.scrollTo(0,0);root.querySelector('[data-save-slot]')?.focus({preventScroll:true});return;
 }
 if(b.hasAttribute('data-confirm-challenge-leave')){if(b.closest('dialog')?.open)leaveToHome();return}
 if(b.hasAttribute('data-abandon')){leaveChallengeDialog(b);return}
 if(b.hasAttribute('data-loadout-open')){showLoadout();return}
 if(b.hasAttribute('data-loadout-status')){showLoadoutStatus();return}
 if(b.hasAttribute('data-loadout-back')){home();root.querySelector('[data-loadout-open]')?.focus();return}
 if(b.hasAttribute('data-loadout-forge')){forgeTab='slots';showForge(true);return}
 if(b.dataset.battlePanel!==undefined){showBattlePanel(b.dataset.battlePanel);return}
 if(b.hasAttribute('data-buy-boss-tickets')){if(buyBossTickets()){playGameSound('buy');refreshBossTicketPanel();transactionNotice('討伐券を'+BOSS_TICKET_PACK+'枚購入。')}return}
 if(b.dataset.bossTicketZone!==undefined){beginBossHunt(b.dataset.bossTicketZone);return}
 if(b.hasAttribute('data-invasion')){acceptInvasion();return}
 if(b.hasAttribute('data-arena')){showArena(b.dataset.arena);return}
 if(b.hasAttribute('data-saphia-visit')){g=null;run=null;showShop();return}
 if(b.hasAttribute('data-saphia-heard')){showSaphiaLead();return}
 if(b.hasAttribute('data-sera-road')){showSeraRoad();return}
 if(b.hasAttribute('data-cedric-lead')){showCedricLead();return}
 if(b.hasAttribute('data-cedric-return')){
  const story=globalThis.kijinStory;
  if(duelOpen(2)&&story){const prior=progress.story;progress.story={...story.normalize(prior),cedricLeadSeen:true};if(!save()){progress.story=prior;return}}
  showArena(2);return;
 }
 if(b.hasAttribute('data-gate-duel-start')){
  if(duelOpen(FINAL_DUEL)&&!duelKnown(FINAL_DUEL))begin(FINAL_DUEL);
  return;
 }
 if(b.hasAttribute('data-endless')){showEndless();return}
 if(b.hasAttribute('data-endless-start')){startEndless();return}
 if(b.hasAttribute('data-endless-next')){nextEndless();return}
 if(b.hasAttribute('data-dungeons')){showDungeons(b.dataset.dungeons);return}
 if(b.hasAttribute('data-shop')){showShop();return}
 if(b.dataset.shopTab!==undefined){switchShop(b.dataset.shopTab);return}
 if(b.dataset.shopGear!==undefined){showShopGearDetail(b.dataset.shopGear);return}
 if(b.hasAttribute('data-shop-gear-close')){root.querySelector('#shop-gear-detail')?.close();return}
 if(b.dataset.shopGearBuy!==undefined){
  const id=b.dataset.shopGearBuy,item=goods.find(x=>x.id===id&&x.gear);
  if(item&&buyFromShop(id)){playGameSound('buy');refreshShop();showShopGearDetail(id,'購入しました。')}
  return;
 }
 if(b.dataset.tradeEquip!==undefined){openTradeEquip(b.dataset.tradeEquip);return}
 if(b.dataset.buy!==undefined){const item=buyFromShop(b.dataset.buy);if(item){playGameSound('buy');refreshShop();transactionNotice(item+'を購入。')}return}
 if(b.dataset.materialMarks!==undefined){showMaterialMarks(b.dataset.materialMarks);return}
 if(b.hasAttribute('data-material-mark-restock')){shopTab='item';showShop();root.querySelector('[data-buy="mark"]')?.focus();return}
 if(b.hasAttribute('data-material-marks-back')){
  if(markOrigin==='shop'){shopTab='item';showShop();}else home();
  root.querySelector('[data-material-marks]')?.focus({preventScroll:true});return
 }
 if(b.dataset.materialMarkArea!==undefined){
  const area=b.dataset.materialMarkArea;
  if(area==='all'||materialMarkGroups().some(g=>g.id===area)){markArea=area;showMaterialMarks(null,true)}
  return
 }
 if(b.dataset.materialMarkOpen!==undefined){showMaterialMarkDetail(Number(b.dataset.materialMarkOpen));return}
 if(b.hasAttribute('data-material-mark-close')){root.querySelector('#material-mark-detail')?.close();return}
 if(b.dataset.markMaterial!==undefined){
  const i=Number(b.dataset.markMaterial);
  if(root.querySelector('#material-mark-detail')?.open){
  const qty=Number(root.querySelector('[data-mark-quantity]')?.value||1);
  if(markMaterial(i,qty)){playGameSound('item');showMaterialMarks(null,true);showMaterialMarkDetail(i,'目印を設定した。');}
   else showMaterialMarkDetail(i,'目印を設定できなかった。セーブに失敗した場合、所持数は変わらない。');
  }
  return
 }
 if(b.dataset.unmarkMaterial!==undefined){
  const i=Number(b.dataset.unmarkMaterial),qty=Number(root.querySelector('[data-unmark-quantity]')?.value||1);
  if(unmarkMaterial(i,qty)){playGameSound('item');showMaterialMarks(null,true);showMaterialMarkDetail(i,'目印を回収した。');}
  return
 }
 if(b.dataset.moveMaterial!==undefined){
  const i=Number(b.dataset.moveMaterial),to=Number(root.querySelector('[data-mark-destination]')?.value);
  if(moveMaterialMark(i,to)){playGameSound('item');showMaterialMarks(null,true);showMaterialMarkDetail(to,'目印を移動した。');}
  return
 }
 if(b.dataset.supply!==undefined){useSupply(b.dataset.supply);return}
 if(b.hasAttribute('data-forest-hut')){showForestHut();return}
 if(b.hasAttribute('data-forest-talk')){if(dungeonClearCount('forest'))showForestTalk();else showDungeons();return}
 if(b.hasAttribute('data-forest-card-meet')){if(forestCardPending())showForestCard();return}
 if(b.hasAttribute('data-forest-card')){
  if(claimForestCard()){playGameSound('item');forgeTab='slots';showForge();transactionNotice('カードを受け取った。150 Gで第1枠を開けると装備できる。')}
  return;
 }
 if(b.hasAttribute('data-forge-limit')){forgeTab='limit';showForge();return}
 if(b.hasAttribute('data-forge-slots')){forgeTab='slots';showForge();return}
 if(b.hasAttribute('data-forge')){showForge();return}
 if(b.hasAttribute('data-slot-expand')){if(openSlot()){playGameSound('craft');refreshForge();transactionNotice('カード装備の第'+cardSlots()+'枠が開いた！')}return}
 if(b.dataset.forgeTab!==undefined){switchForge(b.dataset.forgeTab);return}
 if(b.hasAttribute('data-material-bag-open')){showMaterialBag();return}
 if(b.dataset.materialBagItem!==undefined){showMaterialBag(Number(b.dataset.materialBagItem));return}
 if(b.hasAttribute('data-material-bag-back')){showMaterialBag(null,true);return}
 if(b.hasAttribute('data-material-bag-close')){root.querySelector('#material-bag-dialog')?.close();return}
 if(b.dataset.supplyRecipe!==undefined){showSupplyRecipe(b.dataset.supplyRecipe);return}
 if(b.dataset.craftSupply!==undefined){const id=b.dataset.craftSupply,i=Number(b.dataset.craftMaterial);if(craftSupply(id,i)){playGameSound('craft');refreshForge();showSupplyRecipe(id,'作成した！')}return}
 if(b.dataset.engravePreview!==undefined){showEngraving(b.dataset.engravePreview);return}
 if(b.dataset.engraveGear!==undefined){const id=b.dataset.engraveGear;if(engraveGodGear(id)){playGameSound('craft');refreshForge();showEngraving(id,'刻印を施した！')}return}
 if(b.dataset.cardExchangePreview!==undefined){showCardExchange(Number(b.dataset.cardExchangePreview));return}
 if(b.dataset.cardExchange!==undefined){const i=Number(b.dataset.cardExchange);if(exchangeCard(i)){playGameSound('craft');refreshForge();showCardExchange(i,'カードを交換した！')}return}
 if(b.dataset.breakPreview!==undefined){showBreakDetail(Number(b.dataset.breakPreview));return}
 if(b.dataset.breakWeapon!==undefined){const i=Number(b.dataset.breakWeapon);if(breakWeapon(i)){playGameSound('craft');refreshForge();showBreakDetail(i,'限界突破した！')}return}
 if(b.dataset.forgeDetail!==undefined){showForgeDetail(b.dataset.forgeDetail);return}
 if(b.hasAttribute('data-forge-close')){root.querySelector('#forge-detail')?.close();return}
 if(b.dataset.forgeCraft!==undefined){
  const id=b.dataset.forgeCraft;
  if(forge(id)){playGameSound('craft');refreshForge();showForgeDetail(id,'作成しました。')}
  return;
 }
 if(b.hasAttribute('data-rift-enter')){showRift(true);return}
 if(b.hasAttribute('data-rift-beast')){beginTrueBoss(true);return}
 if(b.hasAttribute('data-rift-battle')){if(trueAvailable()&&trueStage()!=='seen'){openTrueRoute();return}if(riftOpen())begin(ODD_DUEL,false,true);return}
 if(b.hasAttribute('data-catalog-open')){showCatalog();return}
 if(b.dataset.catalogTab!==undefined){showCatalog(b.dataset.catalogTab);return}
 if(b.dataset.catalogItem!==undefined){showCatalogDetail(Number(b.dataset.catalogItem));return}
 if(b.dataset.catalogStep!==undefined){moveCatalogDetail(Number(b.dataset.catalogStep));return}
 if(b.dataset.incenseStart!==undefined){startTrail(b.dataset.incenseStart,true);return}
 if(b.hasAttribute('data-start')){startTrail(b.dataset.start);return}
 if(b.dataset.trail!==undefined){beginTrail(Number(b.dataset.trail));return}
 if(b.hasAttribute('data-next')){if(!g||g.end!=='win'||!run||run.round>=run.def.rounds-1)return;run.round++;run.supplyUsed=false;run.options=trailOptionsFor(run);pickTrail();return}
 if(b.dataset.enemy!==undefined){
  const i=Number(b.dataset.enemy);if(!duelOpen(i))return;
  if(i===4&&!progress.story?.draganPreludeSeen&&globalThis.kijinStory?.draganPrelude?.length){showDraganPrelude();return}
  if(i===FINAL_DUEL&&!duelKnown(i)&&globalThis.kijinStory?.beforeGateDuel?.length){showGateDuelPrelude();return}
  begin(i)
 }
 else if(b.dataset.roamZone!==undefined)showRoam(b.dataset.roamZone);
 else if(b.dataset.regionBuyTickets!==undefined){if(buyBossTickets()){playGameSound('buy');showRoam(b.dataset.regionBuyTickets);transactionNotice('討伐券を'+BOSS_TICKET_PACK+'枚購入。')}}
 else if(b.dataset.regionExplore!==undefined)beginRegionExplore(b.dataset.regionExplore);
 else if(b.dataset.regionTarget!==undefined){
  const zone=b.dataset.zone,i=Number(b.dataset.regionTarget),boss=b.dataset.boss==='1';
  if(regionTargets(zone,boss).includes(i)&&(!boss||progress.bossTickets>0)){
   if(boss)progress.bossTickets--;
   startSpecialRoam(i,boss?'boss':'direct',null,zone);
  }
 }
 else if(b.hasAttribute('data-roam-open'))showRoam(g?.zone||null);
 else if(b.dataset.hunt!==undefined){const i=Number(b.dataset.hunt),allowBeforeUnlock=g?.end==='win'&&g?.expedition==='direct'&&g?.huntIndex===i;beginHunt(i,allowBeforeUnlock)}
 else if(b.hasAttribute('data-roam')&&count()>0)begin(roamEncounter(),true);
 else if(b.hasAttribute('data-home')){if((run||g?.endless)&&encodeCheckpoint())leaveChallengeDialog(b);else leaveToHome()}
 else if(b.hasAttribute('data-retry')&&g?.end)begin(g.e,false,g.rift);
 else if(b.dataset.act&&g){const rand=turnRandom(g.rng??battleSeed());const n=step(g,b.dataset.act,rand);if(n===g)return;g=n;g.lastAction=b.dataset.act;g.rng=rand.seed();
  playGameSound(b.dataset.act);
  if(g.end)playGameSound(g.end);
  else if(g.talismanSpent)playGameSound('item');
  else if(g.turnDamage.received>0&&b.dataset.act!=='guard')playGameSound('hit');
  if(g.talismanSpent){run.talismanUsed=true;progress.supplies.talisman--}
   if(g.trueBoss){
    if(g.end==='win'){g.gold=0;g.reward=0;if(g.trueBossReplay){g.finale='ラウルと共に、狭間での戦いを思い返した。';save();}else{g.finale='ラウルと共に魔獣を倒した。灯りが見えるうちに、石の回廊へ戻ろう。';writeTrueStage('seal');}}
    else save();
    fight(b.dataset.act,true);return;
   }
   if(g.endless){
    if(g.end==='win')g.endless.wins++;
   if(g.end==='loss')finishEndless(g);
   save();fight(b.dataset.act,true);return;
 }if(g.end==='win'){
   g.gold=earnGold(g);
   const before=heroes.map((_,i)=>eligibleHero(i));const beforeStep=campaignNext().key;let xp;if(g.run){xp=winTrail()}else if(g.targeted){xp=foeOf(g).xp||2}else if(g.wild){progress.wildWins[g.e]=(progress.wildWins[g.e]||0)+1;xp=wild[g.e].xp}
   else {
    const rematchWin=Boolean(progress.best[g.e]);xp=rematchWin?(foeOf(g).repeatXp||2):(foeOf(g).xp||3);
    progress.best[g.e]=Math.max(progress.best[g.e]||0,medal(g));
    if(!rematchWin&&g.e===ODD_DUEL){
     const elapsed=globalThis.kijinRTA?.finish(progress,'odd');
     if(elapsed!=null)g.rtaFinish='ラウルRTA：'+globalThis.kijinRTA.format(elapsed);
    }
    if(!rematchWin&&g.e===0&&!progress.loot.b0){
     progress.loot.b0=true;g.gearReward=blades[0].name;
    }
    if(g.e===3&&!progress.loot.b16){progress.loot.b16=true;g.gearReward=blades[16].name;}
    if(g.e===3&&!rematchWin){
     g.storyDescent=true;
     g.finale=globalThis.kijinStory?.sigulDescent||'見張り小屋を越えた峠の奥に古い道がある。そこを下りれば冥界の渡し場だ。';
     if(g.gearReward&&globalThis.kijinStory?.sigulReward)g.finale+=' '+globalThis.kijinStory.sigulReward;
     g.storySpeaker='霜面の剣客 シグル';
    }
    if(!rematchWin&&g.e===1){
      g.storyRoad=true;g.finale=globalThis.kijinStory?.caveRoadWin||'坂道が空いた。救助の声がする坑道へ急ごう。';
      g.storySpeaker='旧採掘場への坂道';
     }
     if(!rematchWin&&g.e===FINAL_DUEL-1){
     g.modeUnlock='渡り門の前';
     if(globalThis.kijinStory?.beforeGod){g.finale=globalThis.kijinStory.beforeGod;g.storySpeaker=heroDisplayName(1);}
    }
    if(!rematchWin&&g.e===FINAL_DUEL){
     g.gearReward=blades[18].name+'・'+armors[18].name;
     if(globalThis.kijinStory){
      progress.story={...globalThis.kijinStory.normalize(progress.story),ending:'pending',endingBeat:null,endingChoices:[]};
      g.finale=globalThis.kijinStory.gateDecision||'俺も行く。門の先を、確かめよう。';g.storySpeaker='渡り門の金剛神 ヴァルド';
     }else g.finale='渡り門が開いた。その先を確かめよう。';
    }
    if(g.rift)rollBreakSeal(g,rand);
    if(!rematchWin&&g.e===ODD_DUEL&&!g.trueRaul){g.finale=globalThis.kijinStory?.riftLine||'渡り門の金剛神を越え、ラウルの一手を読み切った。';g.storySpeaker='ラウル';g.modeUnlock='武器の限界突破';}
   }
   const next=campaignNext();if(next.key!==beforeStep&&next.key!=='saphia')g.modeUnlock=next.title;
   const firstCard=ownedCardCount()===0;g.drops=collectMonsterDrops(foeOf(g),rand,g);g.firstCard=firstCard&&ownedCardCount()>0;
   const route=g.run?'trail':g.expedition==='boss'?'bossHunt':null;
   const key=route&&globalThis.kijinSlotKeys?.roll(progress,g.run?g.e:trail.indexOf(foeOf(g)),route,rand);
   if(key)g.drops.push({kind:'slotKey',keyId:key.id,name:key.name,qty:1});
   progress.gold=Math.min(1000000000,progress.gold+g.gold);
   xp+=g.perks?.reward||0;
   g.intruder=rollInvasion(g,rand);
   const prev=progress.xp;progress.xp=Math.min(levels.at(-1),prev+(xp>0&&!g.endless?Math.max(1,Math.round(xp*.7)):xp));g.reward=progress.xp-prev;
   if(level(progress.xp)>level(prev))g.levelUp=level(progress.xp);g.unlocked=heroes.filter((_,i)=>!before[i]&&eligibleHero(i)).map(x=>x.name);
    if(g.trueRaul)progress.story={...progress.story,trueStage:'monster'};
   const rumor=awardRumor(g,turnRandom((rand.seed()^0x2df4718b)>>>0));if(rumor)g.drops.push(rumor);
 }g.rng=rand.seed();save();fight(b.dataset.act,true)}
});


const catalogTabs={hero:'キャラ',weapon:'武器',armor:'防具',enemy:'遭遇記録',card:'カード'};
let catalogTab='hero',catalogTouch=null;
const catalogKeys=Object.keys(catalogTabs);
const catalogLabels=()=>({...catalogTabs,...(specialCatalogEntries().length?{special:'大切なもの'}:{}),...(globalThis.oukanRumorFragments?.length?{rumor:'うわさの断片'}:{})});
function adjacentCatalogTab(kind,dir){const keys=Object.keys(catalogLabels());const i=keys.indexOf(kind);return i<0?undefined:keys[i+dir]}
function adjacentCatalogEntry(entries,i,dir){
 if(dir!==1&&dir!==-1)return -1;
 for(let j=i+dir;j>=0&&j<entries.length;j+=dir)if(entries[j].known)return j;
 return -1;
}
function catalogSwipeDirection(dx,dy){
 return Math.abs(dx)>=54&&Math.abs(dx)>1.45*Math.abs(dy)?(dx<0?1:-1):0;
}
function moveCatalogTab(dir){
 const next=adjacentCatalogTab(catalogTab,dir);
 if(!next)return;
 showCatalog(next,false);
 const tabs=root.querySelector('.catalog-tabs');
 if(tabs?.getBoundingClientRect().top<0)tabs.scrollIntoView({block:'start'});
}
function moveCatalogDetail(dir){
 const box=root.querySelector('#catalog-detail[open]');
 if(!box)return;
 const order=catalogDisplay(catalogTab).flatMap(s=>s.items),position=order.findIndex(x=>x.id===Number(box.dataset.entry));
 if(position<0)return;
 const next=adjacentCatalogEntry(order,position,dir);
 if(next>=0)showCatalogDetail(order[next].id);
}
let catalogIgnoreClick=false;
root.addEventListener('pointerdown',e=>{
 catalogIgnoreClick=false;
 const area=e.target.closest('.catalog');
 if(!area||!e.isPrimary||e.pointerType!=='touch'){catalogTouch=null;return}
 const box=e.target.closest('#catalog-detail[open]');
 if(area.querySelector('#catalog-detail[open]')&&!box){catalogTouch=null;return}
 catalogTouch={id:e.pointerId,x:e.clientX,y:e.clientY,area,box,button:e.target.closest("button")};
});
root.addEventListener('pointercancel',()=>{catalogTouch=null});
root.addEventListener('pointerup',e=>{
 const s=catalogTouch;catalogTouch=null;
 if(!s?.area.isConnected||s.id!==e.pointerId)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y,dir=catalogSwipeDirection(dx,dy);
 if(!dir){
  if(Math.hypot(dx,dy)<12&&s.button&&!s.button.disabled&&s.button===e.target.closest('button')){
   catalogIgnoreClick=true;s.button.click();
  }
  return;
 }
 catalogIgnoreClick=true;
 if(s.box?.open)moveCatalogDetail(dir);
 else if(!s.box)moveCatalogTab(dir);
});
root.addEventListener('click',e=>{
 if(!catalogIgnoreClick||!e.detail)return;
 catalogIgnoreClick=false;e.preventDefault();e.stopImmediatePropagation();
},true);
function catalogLore(kind,name){return globalThis.oukanCatalogLore?.[kind]?.[name]}
const catalogMilestones=['forest','cave','underworld','ending','odd'];
function catalogAddenda(kind,name){
 const original=globalThis.oukanCatalogAddenda?.[kind]?.[name];
 const later=globalThis.oukanCatalogLater?.[kind]?.[name]||[];
 return [...(original?[original]:[]),...later].sort((a,b)=>catalogMilestones.indexOf(a[0])-catalogMilestones.indexOf(b[0])).filter(([milestone])=>
  milestone==='ending'?progress.story?.ending==='seen':milestone==='odd'?Boolean(progress.best[ODD_DUEL]):Boolean(progress.dungeonClears?.[milestone]));
}
function catalogAddendum(kind,name){return catalogAddenda(kind,name).map(([,line])=>line).join(' ')}
function catalogFragment(kind,name){
 return campaignStoryNote('世界の断片',catalogLore(kind,name))+catalogAddenda(kind,name).map(([,line])=>campaignStoryNote('追記',line)).join('');
}
const catalogLoreName=(kind,x)=>kind==='card'?allMonsters[x.cardId].name:(x.originalName||x.name);
const catalogReadKey=(kind,id)=>kind+':'+id;
const catalogReadBits=(kind,x)=>kind==='special'?(x.revealed?3:1):1|catalogAddenda(kind,catalogLoreName(kind,x)).reduce((bits,[m])=>bits|(2<<catalogMilestones.indexOf(m)),0);
function catalogUnread(kind,x){
 if(!x.known)return false;
 const read=progress.catalogRead===null?(x.gateRecord||x.secretRecord?0:1):progress.catalogRead?.[catalogReadKey(kind,x.id)]||0;
 return (read&catalogReadBits(kind,x))!==catalogReadBits(kind,x);
}
function catalogNewCounts(){
 return Object.fromEntries(Object.keys(catalogLabels()).map(k=>[k,catalogDisplay(k).flatMap(g=>g.items).filter(x=>catalogUnread(k,x)).length]));
}
function baselineCatalogRead(){
 if(progress.catalogRead!==null)return;
 progress.catalogRead=Object.fromEntries(Object.keys(catalogLabels()).flatMap(k=>catalogDisplay(k).flatMap(g=>g.items).filter(x=>x.known&&!x.gateRecord&&!x.secretRecord).map(x=>[catalogReadKey(k,x.id),1])));
}
function readCatalogEntry(kind,x){
 if(!catalogUnread(kind,x))return;
 baselineCatalogRead();
 const key=catalogReadKey(kind,x.id),old=progress.catalogRead;
 progress.catalogRead={...old,[key]:(old?.[key]||0)|catalogReadBits(kind,x)};
 if(!save())progress.catalogRead=old;
 const counters=catalogNewCounts();
 const tab=root.querySelector('[data-catalog-tab-new="'+kind+'"]');
 if(tab){tab.hidden=!counters[kind];tab.textContent=counters[kind]?'新着 '+counters[kind]+'件':'';}
 const badge=root.querySelector('[data-catalog-item="'+x.id+'"] .catalog-item-new');
 if(badge)badge.hidden=catalogUnread(kind,x)===false;
}
function catalogRumor(i){
 return eligibleHero(i)?campaignStoryNote('加入前のうわさ',globalThis.kijinStory?.rumors[i]?.[0]):'';
}
function specialCatalogEntries(){
 const stage=progress.story?.trueStage;
 const prepared=['search','enter','trace','raul','monster','seal','seen'].includes(stage),revealed=['monster','seal','seen'].includes(stage),finished=stage==='seen';
 const rows=[
  {id:8,known:progress.dungeonClears?.forest>0||prepared,name:'イネスの覆い布',icon:'cover',revealed:progress.story?.ending==='seen',desc:'イネスが腰に下げている煤けた布。ランタンにかぶせると、火を消さずに光だけを隠せる。',lore:progress.story?.ending==='seen'?'閉門の夜、イネスは火を消さず、外から見える光をこの布で隠した。怪物の足が止まった間に、人々は門へ退いた。':''},
  {id:0,known:progress.dungeonClears?.underworld>0||prepared,name:'通行札',revealed,icon:'pass',desc:'冥界の渡し場に落ちていた古い通行札。水に滲んだ印は、渡り門のものと重なる。',lore:revealed?'札の持ち主は、向こうの門を守っていたラウル。ラウルが石の回廊で落とした札。魔獣が現れた裂け目を通って、冥界の渡し場に落ちた。':''},
  {id:11,known:Boolean(progress.story?.bladeRecovered||globalThis.kijinStory?.gatePath(progress.story?.endingChoices).join('')==='001'),name:'折れた刃',icon:'blade',revealed,desc:'石の回廊の三本の爪痕のそばから回収された折れた剣の刃。根元には研ぎ跡が残っている。',lore:revealed?'閉門の晩、ラウルが振るった剣の一部。あの夜、彼が最後まで石の回廊に残って戦っていたことを物語る。':''},
  {id:1,known:prepared,name:'マレナのランタン',icon:'lantern',revealed:finished,desc:'手入れを重ねたランタン。狭間の奥へ進むとき、帰る方角を見失わないために借りた。',lore:finished?'マレナが回廊側に置いて、帰りを待ちながら火を守り続けた灯り。裂け目を開く力はない。ユアンとラウルが戻るための目印になった。':''},
  {id:2,known:revealed,name:'爪の欠片',icon:'claw',revealed:finished,desc:'石の回廊で打ち破られた壁の傷に挟まっていた爪。裂け目にかざすと、通行札と同じ光を放つ。',lore:finished?'裂界の魔獣が、もともとあった揺らぎを爪で引き裂いた痕跡。通行札と同じように裂け目に反応し、魔獣のいる狭間を探す手がかりとなった。':''}
 ];
 const keys=globalThis.kijinSlotKeys;
 for(const [slot,group] of Object.entries(keys?.config||{}))for(const key of group.keys){
  const index=key.catalog,used=Number(progress.openedCardSlots||0)>=Number(slot);
  if(keys.has(progress,key.id))rows.push({id:index,known:true,name:key.name,keyId:key.id,group:used?'使用済み':'所持中',desc:'カード装備の第'+slot+'枠を開ける鍵。'+(used?'':'同じ枠の鍵を揃えると、工房で使える。')});
 }
 return rows.filter(x=>x.known);
}
const storyPropArt={pass:'pass',cover:'cover',lantern:'lantern',claw:'claw',blade:'blade'};
function specialCatalogArt(entry,extra){
 if(Object.hasOwn(storyPropArt,entry.icon))return '<img class="special-catalog-art story-prop-art '+extra+'" src="assets/items/story-'+storyPropArt[entry.icon]+'.webp" alt="" decoding="async">';
 if(entry.keyId!==undefined)return '<span class="special-catalog-art '+extra+'">'+slotKeyIcon(entry.keyId)+'</span>';
 return '';
}

const rumorForms={memo:'走り書き',letter:'手紙',ledger:'帳面',tag:'荷札',diary:'日記'};
function rumorStage(p){
 const ds=p.dungeonClears||{},story=p.story||{};
 return story.trueStage==='seen'?6:story.ending==='seen'?5:ds.underworld?4:ds.frost?3:ds.cave?2:ds.forest?1:0;
}
function rumorEntries(){
 const existing=(globalThis.oukanRumorFragments||[]).map((row,i)=>({id:globalThis.oukanRumorCatalog?.fragmentId(i)??i,known:progress.rumorClippings?.[i]===true,name:row.title,desc:row.text,rumorForm:row.form,group:rumorForms[row.form]}));
 if(progress.story?.ending!=='seen'||!globalThis.oukanRumorFragments?.length)return existing;
 const forms=['memo','diary','ledger','letter','ledger','memo','memo'];
 return existing.concat((globalThis.kijinStory?.gateJournal||[]).map(([name,desc],i)=>({id:(globalThis.oukanRumorCatalog?.gateStart??30)+i,known:i!==3||eligibleHero(4),name,desc,rumorForm:forms[i]||'memo',group:rumorForms[forms[i]||'memo'],gateRecord:true})));
}
function awardRumor(state,rand){
 if(!state||state.end!=='win'||state.trueRaul||state.trueBoss||state.endless||state.rift)return null;
 const stage=rumorStage(progress),pool=(globalThis.oukanRumorFragments||[]).flatMap((r,i)=>r.stage<=stage&&!progress.rumorClippings?.[i]?[i]:[]);
 if(!pool.length)return null;
 const misses=progress.rumorMisses||0;
 const {rate,guaranteedWin}=globalThis.oukanRumorDrop??{rate:.02,guaranteedWin:40};
 if(misses<guaranteedWin-1&&rand()>=rate){progress.rumorMisses=misses+1;return null;}
 const id=pool[Math.floor(rand()*pool.length)],row=globalThis.oukanRumorFragments[id];
 baselineCatalogRead();
 progress.rumorClippings={...progress.rumorClippings,[id]:true};progress.rumorMisses=0;
 return {kind:'rumor',name:'No. '+String((globalThis.oukanRumorCatalog?.fragmentId(id)??id)+1).padStart(2,'0')+'　'+row.title,rumorForm:row.form};
}
const rumorArtwork=new Set(['memo','letter','ledger','tag','diary']);
function rumorArt(form,cls){
 if(!rumorArtwork.has(form))return '';
 return '<img class="rumor-paper '+cls+'" src="assets/items/rumor-'+form+'.webp" width="384" height="384" alt="" decoding="async">';
}
function catalogEntries(kind){
 if(kind==='rumor')return rumorEntries();
 if(kind==='special')return specialCatalogEntries();
 const equip=(set,type,eligible)=>set.map((x,i)=>({...x,lore:catalogLore(kind,x.name),known:eligible(i),gear:type,sprite:i}));
 if(kind==='hero')return heroes.map((x,i)=>({...x,name:typeof heroDisplayName==='function'?heroDisplayName(i):x.name,originalName:x.name,lore:catalogLore(kind,x.name),known:eligibleHero(i),set:'figures',sprite:heroSprite(i)}));
 if(kind==='weapon')return equip(blades,'b',eligibleBlade).filter(x=>x.sprite!==ODD_BLADE||x.known);
 if(kind==='armor')return equip(armors,'a',eligibleArmor).filter(x=>x.sprite!==ODD_ARMOR||x.known);
 if(kind==='card')return allMonsters.filter((_,i)=>(i!==ODD_CATALOG_ID&&i!==RIFT_CARD_ID)||cardOwned(i)).map(f=>{const i=allMonsters.indexOf(f);return {name:cardName(i),lore:catalogLore('card',f.name),known:cardOwned(i),cardId:i,group:cardRankNames[cardRank(f)],desc:cardRows[i][3]+(i===0?" ／ 入手：森の初クリア後、工房 ／ "+duelPlaceName(0):" ／ 入手："+(i===RIFT_CARD_ID?'裂界の魔獣を初回撃破':i===ODD_CATALOG_ID?'空間の狭間':dungeonForEnemy(f)?.name||(wild.includes(f)?"遠征の探索":duelPlaceName(foes.indexOf(f)))))}});
 const enemy=(f,known,group,record)=>({f,monsterId:allMonsters.indexOf(f),name:f.name,known,group:isLegend(f)?'レジェンド':isBoss(f)?'ボス':isRare(f)?'レア':group,
   lore:catalogLore('enemy',f.name),desc:(f.quote||((progress.trailWins[trail.indexOf(f)]||0)>0?f.style:'')||'')+' HP '+(duelBalance[foes.indexOf(f)]?.hp||f.hp)+' ・'+record+(f===foes[ODD_DUEL]?' ／ 出現：空間の狭間':dungeonForEnemy(f)?' ／ 出現：'+dungeonForEnemy(f).name:wild.includes(f)?' ／ 出現：遠征':foes.includes(f)?' ／ 出現：'+duelPlaceName(foes.indexOf(f)):''),set:'figures',sprite:enemySprites[f.name]});
 const records=allMonsters.filter((_,i)=>i!==RIFT_CARD_ID&&(i!==ODD_CATALOG_ID||Boolean(progress.best[ODD_DUEL]))).map(f=>{
  let i=foes.indexOf(f);
  if(i>=0)return enemy(f,duelKnown(i),'決闘',progress.best[i]?stars(progress.best[i]):'遭遇済み');
  i=wild.indexOf(f);
  if(i>=0)return enemy(f,Boolean(progress.seen[i]||progress.wildWins[i]),'遠征','勝利 '+(progress.wildWins[i]||0)+'回');
  i=trail.indexOf(f);
  return enemy(f,Boolean(progress.trailSeen[i]||progress.trailWins[i]),dungeonForEnemy(f)?.name||'連戦','勝利 '+(progress.trailWins[i]||0)+'回');
 });
 if(trueBossRecorded()){const boss=globalThis.oukanTrueBattle;records.push({monsterId:TRUE_BEAST_CATALOG_ID,name:boss.foe.name,known:true,group:'レジェンド',secretRecord:true,artPath:boss.sprite,desc:'HP '+boss.foe.hp+' ・ 撃破済み ／ 出現：空間の狭間',lore:'石の回廊の壁を破り、裂け目を広げた魔獣。狭間でラウルと共に倒した。二人が回廊に戻るまで、マレナはランタンの灯りを絶やさず待っていた。'});}
 return records;
}
const catalogNumber=i=>String(i+1).padStart(3,'0');
// These are display positions only. Saves, drops, gear and encounter IDs are unchanged.
const monsterSections=[
 ['街',[0,1,2,27,28,31],'arena'],['森',[8,9,10,14,17,3,4,5],'forest'],
 ['洞窟',[18,11,13,19,29,15,20,6],'cave'],['霜の峠',[frostCatalogIds[0],frostCatalogIds[6],...frostCatalogIds.slice(1,3),frostCatalogIds[7],...frostCatalogIds.slice(3,6)],'frost'],['冥界',[22,21,12,23,24,...lateUnderworldCatalogIds,30,16,25,26],'underworld'],
 ['特殊遭遇',[7],'roam']
];
const catalogRankOrder={common:0,uncommon:1,rare:2,boss:3,legend:4};
function regionalMonsterIds(ids){
 return [...ids].sort((a,b)=>(catalogRankOrder[allMonsters[a]?.rank]??5)-(catalogRankOrder[allMonsters[b]?.rank]??5)||a-b);
}
function regionalCardIds(ids){
 return [...ids].sort((a,b)=>(catalogRankOrder[cardRank(allMonsters[a])]??5)-(catalogRankOrder[cardRank(allMonsters[b])]??5)||a-b);
}
const catalogSections={
 weapon:[['旅立ち・遠征',[STARTER_BLADE,0,5,6]],['森',[1,13]],
  ['洞窟',[3,17,8,9,14,2,12]],['霜の峠',[23,24]],['冥界',[4,10,15]],['街と街道',[11,7,16,18]],['道具屋',[19,20]],['空間の狭間',[ODD_BLADE]]],
 armor:[['旅立ち',[0,1,11,3]],['森',[5,6,2,16,13]],
  ['洞窟',[7,8,12,17,14]],['霜の峠',[22]],['冥界',[4,9,10,15]],['街と街道',[18,23]],['道具屋',[19,20]],['空間の狭間',[ODD_ARMOR]]],
 enemy:[...monsterSections,['空間の狭間',[ODD_CATALOG_ID,TRUE_BEAST_CATALOG_ID]]],card:[...monsterSections,['空間の狭間',[ODD_CATALOG_ID]]]
};
function cardCatalogSections(){
 return catalogSections.card.map(([label,ids])=>[label,label==='空間の狭間'?[...ids,RIFT_CARD_ID]:ids]);
}
function catalogDisplay(kind,entries=catalogEntries(kind)){
 if(kind==='special')return [['物語の品',false],['カード枠の鍵',true]].map(([label,key])=>({label,items:entries.filter(x=>(x.keyId!==undefined)===key).map(x=>({...x,number:catalogNumber(x.id)}))})).filter(x=>x.items.length);
 const byId=new Map(entries.map((entry,i)=>[entry.gear?entry.sprite:entry.cardId??entry.monsterId??(kind==='rumor'?entry.id:i),entry]));
 const used=new Set(),result=[];let cursor=0;
 const add=(label,ids)=>{
  const items=ids.filter(id=>byId.has(id)&&!used.has(id)).map(id=>{
   used.add(id);return {...byId.get(id),id,number:kind==='rumor'?String(id+1).padStart(2,'0'):catalogNumber(cursor++)};
  });
  if(items.length)result.push({label,items});
 };
 if(kind==='rumor'){add('',[...byId.keys()].sort((a,b)=>a-b));return result;}
 (kind==='card'?cardCatalogSections():catalogSections[kind]||[]).forEach(([label,ids])=>add(label,kind==='card'?regionalCardIds(ids):kind==='enemy'?regionalMonsterIds(ids):ids));
 add(catalogSections[kind]?'その他':'',[...byId.keys()]);
 return result;
}
function catalogGrids(kind,entries){
 return catalogDisplay(kind,entries).map(({label,items})=>
   (label?'<h3 class="catalog-section">'+label+'</h3>':'')+
   '<ul class="catalog-grid'+(kind==='card'?' is-cards':kind==='rumor'?' is-rumors':'')+'" aria-label="'+(label||catalogLabels()[kind])+'">'+items.map(x=>
    '<li>'+(x.known?'<button type="button" class="catalog-tile is-known cat-'+kind+(kind==='weapon'&&breakBonus(x.sprite)?' has-breakthrough':'')+'" data-catalog-item="'+x.id+'"><span class="catalog-id">'+(kind==='special'?'保管記録':x.number)+'</span>'+catalogArt(x,'catalog-art')+(kind==='weapon'&&breakBonus(x.sprite)?breakthroughMark():'')+'<span class="catalog-label">'+(kind==='card'?x.name.replace(/のカード$/,''):x.name)+'</span><span class="catalog-item-new" aria-label="新着"'+(catalogUnread(kind,x)?'':' hidden')+'>NEW</span></button>':
      '<div class="catalog-tile is-locked" aria-label="番号 '+x.number+'、未登録">'+x.number+'</div>')+'</li>').join('')+'</ul>'
 ).join('');
}
function isFrostCatalog(kind,x){return frostCatalogIds.includes(x.monsterId??x.cardId)||kind==='weapon'&&(x.sprite===23||x.sprite===24)||kind==='armor'&&x.sprite===22}
function catalogComplete(){return catalogKeys.every(k=>catalogEntries(k).every(x=>x.known||isFrostCatalog(k,x)))}
function riftOpen(){
 if(globalThis.kijinStory?.trueEnding&&globalThis.oukanTrueBattle){
  return trueAvailable()&&['search','enter','trace','raul','monster','seal','seen'].includes(trueStage());
 }
 return progress.best[FINAL_DUEL]===3&&(duelKnown(ODD_DUEL)||catalogComplete());
}
function riftDoor(){
 const replay=trueStage()==='seen';
 return memoryReplayCard('rift-enter','rift',replay?'狭間の記憶':'空間の狭間へ',replay?(trueBossReplayOpen()?'ラウル・魔獣に再挑戦':'ラウルに再挑戦'):'気配をたどる','rift-depth',replay||duelKnown(ODD_DUEL)?spriteData.figures[enemySprites[foes[ODD_DUEL].name]]:'');
}
function homeStoryDoors(){
 const seen=trueStage()==='seen',route=trueHomeDoor();
 const memories=(seen?route:'')+((seen||!trueAvailable())&&riftOpen()?riftDoor():'')+(globalThis.kijinStory&&progress.best[FINAL_DUEL]?memoryReplayCard('story-ending','ending','終幕を読み返す','開門と再会の物語','threshold',storyPeopleArt.malena):'');
 return (seen?'':route)+(memories?'<section class="memory-home" aria-labelledby="memory-home-title"><h2 id="memory-home-title">旅の記憶</h2><nav class="memory-grid" aria-label="旅の記憶">'+memories+'</nav></section>':'');
}
function showRift(reveal=false){
 if(!riftOpen())return;
 if(trueAvailable()&&trueStage()!=='seen'){openTrueRoute();return}
 g=null;run=null;
 const seen=duelKnown(ODD_DUEL),f=foes[ODD_DUEL];
 if(trueBossReplayOpen()){
  const raulDetail=progress.oddWins?'限界突破の印：'+percent.format(breakSealRate(breakSealsEarned(progress))):'もう一度、剣を交える';
  root.innerHTML='<section class="card rift-battle rift-chamber" data-music=""><div class="catalog-top"><button data-home>← 拠点</button><h2>狭間の記憶</h2><span></span></div>'+
   '<p class="rift-flavor">裂け目はもう閉じている。あの狭間での戦いを思い返す。</p><nav class="memory-grid" aria-label="再戦相手">'+
   memoryReplayCard('rift-battle','rift','ラウルに再挑戦',raulDetail,'rift-depth',spriteData.figures[enemySprites[f.name]])+
   memoryReplayCard('rift-beast','rift','裂界の魔獣に再挑戦','ラウルと共闘・報酬なし','rift-depth',globalThis.oukanTrueBattle.sprite)+'</nav>'+
   '<details class="story-note"><summary>ラウルの記録</summary>'+catalogFragment('enemy',f.name)+campaignStoryNote('名のない通行札',globalThis.kijinStory.riftRecord)+'</details></section>';
  globalThis.scrollTo?.(0,0);root.querySelector('[data-rift-battle]')?.focus({preventScroll:true});return;
 }
 root.innerHTML='<section class="card rift-battle rift-chamber'+(reveal?' rift-arrival':'')+'"><div class="catalog-top"><button data-home>← 拠点</button><h2>空間の狭間</h2><span></span></div>'+
 '<div class="rift-tableau"><img class="rift-landscape" src="assets/story/finale/rift-depth.webp" width="900" height="510" alt="">'+
 '<strong class="rift-number">石の回廊の向こう</strong>'+art('figures',enemySprites[f.name],'rift-figure'+(seen?'':' is-unknown'))+
 '<div class="rift-inscription"><p class="kicker">'+(trueStage()==='seen'?'狭間の記憶':'空間の狭間')+'</p><h3>'+(seen?f.name:'誰かがいる')+'</h3></div></div>'+
 '<p class="rift-flavor">'+(trueStage()==='seen'?'裂け目はもう閉じている。あの狭間での戦いを思い返す。':'灯りの届かない場所に、人の気配がある。')+'</p>'+
 (progress.best[ODD_DUEL]?catalogFragment('enemy',f.name):'')+
 (progress.best[ODD_DUEL]&&globalThis.kijinStory&&(!trueAvailable()||['monster','seal','seen'].includes(trueStage()))?campaignStoryNote('名のない通行札',globalThis.kijinStory.riftRecord):'')+
 (progress.oddWins?'<p class="rift-odds gold">次の勝利で限界突破の印：'+percent.format(breakSealRate(breakSealsEarned(progress)))+'</p>':'')+
 '<button type="button" class="rift-challenge" data-rift-battle>'+(seen?'ラウルに再挑戦':'気配の方へ進む')+'</button>'+'</section>';
 const button=root.querySelector('[data-rift-battle]');
 if(reveal)button?.closest('.rift-chamber')?.scrollIntoView({block:'start',behavior:'instant'});
 button?.focus({preventScroll:true});
}
function catalogHome(){
 const counts=Object.keys(catalogLabels()).map(k=>catalogEntries(k).filter(x=>!isFrostCatalog(k,x)));
 const have=counts.reduce((n,items)=>n+items.filter(x=>x.known).length,0);
 const total=counts.reduce((n,items)=>n+items.length,0),fresh=Object.values(catalogNewCounts()).reduce((n,x)=>n+x,0);
 return '<nav class="hub-tools catalog-door" aria-label="図鑑">'+roomButton('archive','図鑑',have+' / '+total+' 登録'+(fresh?' <span class="catalog-home-new">新着 '+fresh+'件</span>':''),'catalog-open')+'</nav>';
}
function showCatalog(kind=catalogTab,focus=true){
 const tabs=catalogLabels();
 if(!Object.hasOwn(tabs,kind))kind='hero';
 catalogTab=kind;
 const entries=catalogEntries(kind),core=entries.filter(x=>!isFrostCatalog(kind,x)),frost=entries.filter(x=>isFrostCatalog(kind,x)),known=core.filter(x=>x.known).length,fresh=catalogNewCounts();
 const entering=!root.querySelector('.catalog');
 root.innerHTML='<section class="card catalog"><div class="catalog-top"><button type="button" data-home>← 拠点</button><h2>図鑑</h2><span class="gold" role="status">'+known+' / '+core.length+(frost.length&&dungeonOpen(frostPass)?' <small>峠 '+frost.filter(x=>x.known).length+' / '+frost.length+'</small>':'')+'</span></div>'+roomArt('archive','room-banner')+
  '<nav class="catalog-tabs'+(Object.hasOwn(tabs,'special')?' has-special':'')+(Object.hasOwn(tabs,'rumor')?' has-rumors':'')+'" aria-label="図鑑カテゴリ">'+Object.entries(tabs).map(([k,text])=>'<button type="button" data-catalog-tab="'+k+'" aria-pressed="'+(k===kind)+'">'+text+'<small class="catalog-tab-new" data-catalog-tab-new="'+k+'"'+(fresh[k]?'':' hidden')+'>'+(fresh[k]?'新着 '+fresh[k]+'件':'')+'</small></button>').join('')+'</nav>'+
  '<p class="catalog-swipe-hint">‹　左右にスワイプでカテゴリ切替　›</p>'+(kind==='rumor'?'<p class="muted">旅の途中で拾った、名もない書き残し。どの断片からでも読める。</p>':'')+catalogGrids(kind,entries)+
  '<dialog id="catalog-detail" class="catalog-detail" aria-labelledby="catalog-detail-title"></dialog></section>';
 if(focus)(root.querySelector(entering?'[data-home]':'[data-catalog-tab="'+kind+'"]'))?.focus();
}
function showCatalogDetail(i){
 const entries=catalogDisplay(catalogTab).flatMap(s=>s.items),position=entries.findIndex(x=>x.id===i),entry=entries[position],box=root.querySelector('#catalog-detail');
 if(!entry?.known||!box)return;
 box.dataset.entry=i;
 box.innerHTML='<div class="catalog-detail-head"><p class="kicker">'+(catalogTab==='special'?(entry.keyId===undefined?'物語の品':'カード枠の鍵'):'No. '+entry.number)+(entry.group?' ・'+entry.group:'')+'</p>'+
 '<h2 id="catalog-detail-title">'+entry.name+'</h2>'+catalogArt(entry,'catalog-large-art')+'</div><div class="catalog-detail-body">'+(entry.gear==='b'&&breakBonus(entry.sprite)?'<p class="break-detail-tag">'+breakthroughMark()+'限界突破済み</p>':'')+(entry.gear?gearStats(entry.gear,entry.gear==='b'?effectiveWeapon(entry.sprite):armors[entry.sprite]):catalogTab==='rumor'?'<p class="rumor-text">'+entry.desc+'</p>':'<p>'+entry.desc+'</p>')+(entry.gear?gearSources(entry.gear,entry.sprite):'')+dropDetails(entry.f)+(catalogTab==='special'||entry.secretRecord?campaignStoryNote('世界の断片',entry.lore):catalogFragment(catalogTab,catalogLoreName(catalogTab,entry)))+(catalogTab==='hero'?catalogRumor(entry.id):'')+'</div>'+
 '<div class="catalog-page-nav"><button type="button" data-catalog-step="-1" '+(adjacentCatalogEntry(entries,position,-1)<0?'disabled':'')+' aria-label="前の登録済み項目">← 前へ</button>'+
 '<form method="dialog"><button type="submit" autofocus>閉じる</button></form>'+
 '<button type="button" data-catalog-step="1" '+(adjacentCatalogEntry(entries,position,1)<0?'disabled':'')+' aria-label="次の登録済み項目">次へ →</button></div>';
 if(!box.open)box.showModal();
 else box.querySelector('form button')?.focus({preventScroll:true});
 box.querySelector('.catalog-detail-body').scrollTop=0;
 readCatalogEntry(catalogTab,entry);
}


const duelPlaces=[
 {name:'門前広場の入口',activity:'番兵に話を通す',stage:'ward-gate'},
 {name:'旧採掘場への坂道',activity:'救助に向かう',stage:'quarry-road'},
 {name:'板張りの稽古場',activity:'稽古場で手合わせする',stage:'arena-approach duel-training'},
 {name:'霜の峠',activity:'古道を知るシグルを訪ねる',stage:'duel-pass'},
 {name:'旧闘技場',activity:'闘技場を預かるドラガンに会う',stage:'duel-old-arena'},
 {name:'渡り門の前',activity:'門を預かる者に会う',stage:'arena-threshold'}
];
const townDuelPlaces=[0,2,4,5];
const duelVenueArt=['assets/locations/gate-square.webp','assets/stages/forest.webp','assets/stages/duel-training.webp','assets/stages/frost-pass.webp','assets/locations/arena.webp','assets/locations/gate-square.webp'];
const duelPlaceName=i=>duelPlaces[i]?.name||(i===ODD_DUEL?'空間の狭間':'決闘');
const duelKnown=i=>Boolean(progress.duelSeen[i]||progress.best[i]);
function duelRequirement(i){return ['','森クリアで解放','洞窟クリアで解放','霜の峠を越えると解放','冥界クリアで解放','旧闘技場で勝利すると解放'][i]||''}
function duelOpen(i){
 if(!foes[i]||i>=ODD_DUEL)return false;
 if(i===0)return true;
 if(i===1)return Boolean(progress.best[0]&&dungeonClearCount('forest')&&forestForgeSeen()&&(progress.story?.caveLeadSeen||progress.best[1]));
 if(i===2)return Boolean(dungeonClearCount('cave'));
 if(i===3)return Boolean(dungeonClearCount('frost')||duelKnown(i));
 return Boolean(dungeonClearCount('underworld')&&(i===4||progress.best[4]));
}
function campaignNext(){
 if(!progress.best[0])return {key:'duel1',title:'ヴェルナの閉ざされた門',attr:'data-arena="0"',desc:'門を開けてもらい、向こうの世界へ姉を迎えに行く。'};
 if(!dungeonClearCount('forest'))return {key:'forest',title:'森',attr:'data-dungeons="forest"',desc:'閉門の晩に何があったのか、森の小さな小屋にいる灯り番に聞きに行く。'};
 if(!forestTalkSeen())return {key:'forest-talk',title:'森の小さな小屋へ',attr:'data-forest-hut',desc:'森の道標を預かるイネスを訪ねよう。'};
 if(!progress.heroUnlocks?.[2])return {key:'forest-gear',title:'森道の装備を確かめる',attr:'data-forest-hut',desc:'イネスは、森の獣が持つ苔色の肩衣について話していた。'};
 if(!forestForgeSeen())return {key:'forest-forge',title:'街の工房へ',attr:'data-forge',desc:'イネスに聞いた行商人のことを、オルドに尋ねよう。'};
 if(!progress.best[1])return {key:'duel2',title:'門前広場に戻る',attr:'data-arena',desc:'イネスから聞いたことをロデンに伝え、渡り門を預かる番兵の長に会う。'};
 if(!dungeonClearCount('cave'))return {key:'cave',title:'旧採掘場の洞窟へ',attr:'data-dungeons="cave"',desc:'オルドに頼まれた弟子のトビンを迎えに行く。救助に入った腕利きも、まだ戻っていない。'};
 if(!dungeonOpen(dungeonById.underworld)){
  if(!dungeonClearCount('frost')){
   if(!saphiaRouteKnown()&&!progress.story?.cedricLeadSeen)return {key:'saphia',title:'布商人に話を聞く',attr:'data-saphia-visit',desc:'あの日、門の向こうから避難してきたサフィアを訪ねよう。'};
   if(!progress.story?.seraRoadSeen&&!progress.story?.cedricLeadSeen)return {key:'sera-road',title:'セラに話を聞く',attr:'data-sera-road',desc:'サフィアから聞いた魔獣と冥界の噂を、セラに尋ねよう。'};
   if(!progress.story?.cedricLeadSeen)return {key:'cedric',title:'板張りの稽古場へ',attr:'data-cedric-lead',desc:'セラに聞いた、峠に詳しいセドリクを訪ねよう。'};
   if(!duelKnown(2))return {key:'cedric-duel',title:'セドリクと手合わせ',attr:'data-arena="2"',desc:'峠へ出る前に、護衛の足運びを稽古場で確かめてもらおう。'};
   return {key:'frost',title:'霜の峠へ',attr:'data-dungeons="frost"',desc:'セドリクに教わった道をたどり、見張り小屋を目指す。'};
  }
  return {key:'sigul',title:'峠の見張り小屋へ',attr:'data-arena="3"',desc:'雪に取り残された荷主と馬を小屋へ送り届けた。小屋番のシグルに、冥界へ下る古い道を聞く。'};
 }
 if(!dungeonClearCount('underworld'))return {key:'underworld',title:'冥界の渡し場へ',attr:'data-dungeons="underworld"',desc:progress.best[3]?'シグルに教わった古い道を下り、閉門の晩の手がかりを捜す。':'冥界の渡し場で、閉門の晩の手がかりを捜す。'};
 return {key:'hunt',title:'指名遠征',attr:'data-roam-open',desc:'図鑑で見つけた敵と再戦して、素材やカードを狙える。'};
}
function campaignHome(){
 if(trueAvailable()&&!trueStage()&&!gateCluesRead())return '<section class="card campaign-next"><div><p class="kicker">クリア後の目標</p><h2>石の回廊の再調査</h2><p>工房のオルドに話を聞き、図鑑の「うわさの断片」で回廊の手がかりを読もう。</p></div><button data-forge>工房へ</button></section>';
 if(trueAvailable()&&!trueStage()&&gateCluesRead())return '<section class="card campaign-next"><div><p class="kicker">クリア後の目標</p><h2>石の回廊の再調査</h2><p>門前広場の石の回廊で、崩れた壁の傷を調べよう。</p></div><button data-true-route>石の回廊へ</button></section>';
 let n=campaignNext();
 if(n.key==='hunt'){
  const next=foes.findIndex((_,i)=>i>=4&&i<=FINAL_DUEL&&!progress.best[i]);
  if(next<0)return '';
  n={title:duelPlaceName(next)+'へ',attr:'data-arena="'+next+'"',desc:({4:'冥界から戻ったユアンは、閉門の晩に避難した人たちが旧闘技場に集まっていると聞く。彼らを受け入れたドラガンを訪ねよう。',5:'街の門に灯りを戻すため、渡り門を預かるヴァルドに会う。'})[next]};
 }
 const goalTitle=n.key==='duel1'?'ヴェルナの<span class="goal-phrase">閉ざされた門</span>':n.title;
 return '<section class="card campaign-next"><div><p class="kicker">次の目標</p><h2>'+goalTitle+'</h2><p>'+n.desc+'</p></div><button '+n.attr+'>進む</button></section>';
}
const BOSS_TICKET_PRICE=180,BOSS_TICKET_PACK=3,BOSS_TICKET_MAX=99,INVASION_RATE=.06;
function expeditionsUnlocked(){return dungeonClearCount('underworld')>0}
function huntSeen(f){
 const duel=foes.indexOf(f),roam=wild.indexOf(f),room=trail.indexOf(f);
 if(duel>=0)return duelKnown(duel);
 if(roam>=0)return Boolean(progress.seen[roam]||progress.wildWins[roam]);
 return room>=0&&Boolean(progress.trailSeen[room]||progress.trailWins[room]);
}
function canHunt(i,allowBeforeUnlock=false){
 const f=Number.isInteger(i)?allMonsters[i]:null;
 return Boolean((expeditionsUnlocked()||allowBeforeUnlock)&&f&&!isBoss(f)&&!isRare(f)&&huntSeen(f));
}
function startSpecialRoam(i,mode,parent=null,zone=null){
 const f=allMonsters[i],a=parent||{b:progress.weapon,a:progress.armor,c:progress.hero,lv:level(progress.xp),cards:loadoutCards()};
 run=null;g=fresh(0,a.b,a.a,a.lv,true,a.c,a.cards);
 Object.assign(g,{targeted:true,huntIndex:i,foe:f.hp,expedition:mode});
 if(zone)g.zone=zone;
 if(zone)g.foe=combatFoe(g).hp;
 if(parent)Object.assign(g,{hp:parent.hp,mp:carryKi(parent.mp,g.c),max:parent.max});
 const wildIndex=wild.indexOf(f);if(wildIndex>=0)progress.seen[wildIndex]=true;
 const trailIndex=trail.indexOf(f);if(trailIndex>=0)progress.trailSeen[trailIndex]=true;
 startIntent(g);save();fight('attack');return true;
}
function beginHunt(i,allowBeforeUnlock=false){
 if(!canHunt(i,allowBeforeUnlock))return false;
 return startSpecialRoam(i,'direct');
}
function bossHuntPool(zone){
 if(!bossHuntsUnlocked()||!expeditionsUnlocked()||!Object.hasOwn(dungeonById,zone))return [];
 return dungeonById[zone].bosses.map(i=>trail[i]).filter(huntSeen).map(f=>allMonsters.indexOf(f));
}
function bossHuntsUnlocked(){return Boolean(progress.best[FINAL_DUEL]&&progress.story?.ending==='seen')}
function canBuyBossTickets(){
 return bossHuntsUnlocked()&&expeditionsUnlocked()&&progress.gold>=BOSS_TICKET_PRICE&&progress.bossTickets<=BOSS_TICKET_MAX-BOSS_TICKET_PACK;
}
function buyBossTickets(){
 if(!canBuyBossTickets())return false;
 progress.gold-=BOSS_TICKET_PRICE;progress.bossTickets+=BOSS_TICKET_PACK;save();return true;
}
function beginBossHunt(zone,rand=Math.random){
 const pool=bossHuntPool(zone);
 if(!pool.length||progress.bossTickets<=0)return false;
 const i=pool[Math.floor(rand()*pool.length)];
 progress.bossTickets--;
 return startSpecialRoam(i,'boss');
}
function rareEncounterRate(base,perks){return Math.min(.95,base+(perks?.rareFind||0)/100)}
function rollInvasion(state,rand=Math.random){
 const clearedRun=state.run&&run&&run.round===run.def.rounds-1;
 const bossHunt=state.targeted&&state.expedition==='boss';
 if((!state.wild&&!clearedRun&&!bossHunt)||(state.targeted&&!bossHunt)||state.end!=='win'||state.lv<3||isRare(foeOf(state)))return null;
 const bossAfter=Boolean(clearedRun||bossHunt);
 const pool=allMonsters.flatMap((f,i)=>isRare(f)&&!frostCatalogIds.includes(i)&&(!bossAfter||f.name==='金色の影')&&(wild.includes(f)||huntSeen(f))?[i]:[]);
 if(!pool.length)return null;
 const misses=progress.rareMisses.invasion||0;
 const offered=misses>=INVASION_RARE_LIMIT-1||rand()<rareEncounterRate(INVASION_RATE,state.perks);
 progress.rareMisses.invasion=Math.min(INVASION_RARE_LIMIT-1,misses+1);
 if(!offered)return null;
 return pool[Math.floor(rand()*pool.length)];
}
function acceptInvasion(){
 const i=g?.intruder;
 const bossHunt=g?.targeted&&g.expedition==='boss';
 if(!Number.isInteger(i)||g.end!=='win'||(!g.wild&&!g.run&&!bossHunt)||(g.targeted&&!bossHunt)||!isRare(allMonsters[i]))return false;
 progress.rareMisses.invasion=0;
 return startSpecialRoam(i,'invasion',g);
}
function expeditionResult(g){
 if(Number.isInteger(g.intruder)){
  const f=allMonsters[g.intruder];
  return '<section class="roam-panel invasion-panel"><h3>レア敵が乱入！</h3><p class="enemy-option">'+art('figures',enemySprites[f.name])+f.name+
    '</p><p>残りHPと気力を持ち越して戦う。帰っても今の報酬はそのまま。</p><div class="btnrow"><button data-invasion>戦う</button><button data-roam-open>帰る</button></div></section>';
 }
 const rows=[];
 if(g.expedition==='direct')rows.push(resultAction('data-hunt','同じ敵を狙う',false,g.huntIndex));
 else if(!g.expedition)rows.push(resultAction('data-roam','もう一度探索'));
 rows.push(resultAction('data-roam-open','遠征メニュー'),resultAction('data-home','拠点へ',true));
 return globalThis.kijinResultUI.actions(rows);
}
function bossTicketPanel(){
 if(!bossHuntsUnlocked()||!expeditionsUnlocked())return '';
 const zones=dungeonRoute.filter(def=>def.id!=='frost'||dungeonClearCount('frost')).map(def=>{
  const n=bossHuntPool(def.id).length;
  return '<button type="button" data-boss-ticket-zone="'+def.id+'" '+(n&&progress.bossTickets?'':'disabled')+'>'+def.name+' <small>'+(n?n+'体から抽選':'遭遇済みなし')+'</small></button>';
 }).join('');
 return '<div class="roam-panel boss-ticket-panel"><div class="boss-ticket-heading"><h3>討伐券</h3><strong class="gold">所持 '+progress.bossTickets+'枚</strong></div>'+
  '<p>1枚で、選んだ場所の遭遇済みボスからランダムに1戦。HPは満タンから。</p>'+
  '<div class="boss-ticket-zones">'+zones+'</div><p class="purse">'+goldText()+'</p>'+
  '<button type="button" data-buy-boss-tickets '+(canBuyBossTickets()?'':'disabled')+'>'+BOSS_TICKET_PRICE+' Gで'+BOSS_TICKET_PACK+'枚買う</button></div>';
}
function refreshBossTicketPanel(){
 const box=root.querySelector('#boss-ticket-panel');if(box)box.innerHTML=bossTicketPanel();
}

function adventureHome(){
 return '<section class="adventure-home" aria-labelledby="adventure-title"><h2 id="adventure-title">冒険に出る</h2><nav class="hub-tools adventure-places" aria-label="冒険の行き先">'+
  roomButton('arena','街','門前広場・各地の決闘')+roomButton('dungeons','各地への道','森・洞窟・峠・冥界','dungeons',!dungeonOpen(dungeonById.forest))+'</nav></section>';
}
function venueHeader(title,id){
 return '<div class="catalog-top"><button data-home>← 拠点</button><h2>'+title+'</h2><span></span></div>'+roomArt(id,'room-banner');
}
function regionBackButton(action,label){
 return '<button type="button" class="region-back" '+action+'><span class="region-back-icon" aria-hidden="true">←</span><span>'+label+'</span></button>';
}
function regionWayButton(action,title,detail,image){
 return '<button type="button" class="region-way" '+action+'><img src="'+image+'" alt="" loading="lazy"><span><strong>'+title+'</strong><small>'+detail+'</small></span><b aria-hidden="true">›</b></button>';
}
function regionNavigationHeader(title,action,label){
 return '<div class="region-page-head">'+regionBackButton(action,label)+'<h2>'+title+'</h2></div>';
}
function duelVenueHeader(i){
 const pass=i===3,quarry=i===1,label=pass?'峠へ戻る':quarry?'洞窟へ戻る':'街と街道へ',back=pass?'data-dungeons="frost"':quarry?'data-dungeons="cave"':'data-arena',title=pass?'峠の見張り小屋':duelPlaceName(i);
 return regionNavigationHeader(title,back,label)+'<img class="room-banner" src="'+duelVenueArt[i]+'" alt="" width="720" height="230">';
}
function duelStoryScene(attr,title,lines,actions,i,afterRead){
 g=null;run=null;
 const introduction=i===2?'<figure class="gate-intro-person">'+art('figures',enemySprites[foes[i].name],'gate-intro-portrait')+'<figcaption><span>稽古場で剣を教える剣士</span><strong>セドリク・ヴェイル</strong></figcaption></figure>':'';
 const messageLines=lines.map(entry=>{const [speaker,line]=Array.isArray(entry)?entry:['',entry];return [speaker,line,title]});
 root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="'+duelVenueArt[i]+'" alt=""></div></section>';
 globalThis.oukanMessageWindow.open(messageLines,()=>afterRead?afterRead(render):render());
 function render(){
 root.innerHTML='<section class="card venue arena" '+attr+'>'+duelVenueHeader(i)+introduction+
  '<button type="button" class="story-read-button story-read-subtle" data-story-read="'+encodeURIComponent(JSON.stringify(messageLines))+'">会話を読み返す ▸</button>'+
  globalThis.kijinResultUI.actions(actions)+'</section>';
 globalThis.scrollTo?.(0,0);
 const heading=root.querySelector('.catalog-top h2');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});
 }
}
function showSaphiaLead(){
 const lines=globalThis.kijinStory?.saphiaLead;
 if(!dungeonClearCount('cave')||!lines?.length)return;
 root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/locations/gate-square.webp" alt=""></div></section>';
 oukanMessageWindow.open(lines.map(([speaker,line])=>[speaker,line,'道具屋の軒先']),()=>{
  const prior=progress.story;progress.story={...globalThis.kijinStory.normalize(prior),saphiaLeadSeen:true};
  if(!save()){progress.story=prior;return}home();
 });
}
function showSeraRoad(){
 const lines=globalThis.kijinStory?.seraRoad;
 if(!dungeonClearCount('cave')||!saphiaRouteKnown()||!lines?.length)return;
 root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/locations/gate-square.webp" alt=""></div></section>';
 oukanMessageWindow.open(lines.map(([speaker,line])=>[speaker,line,'ヴェルナ']),()=>{
  const prior=progress.story;progress.story={...globalThis.kijinStory.normalize(prior),seraRoadSeen:true};
  if(!save()){progress.story=prior;return}home();
 });
}
function showCedricLead(){
 const lines=globalThis.kijinStory?.cedricLead;
 if(!duelOpen(2)||!lines?.length)return;
 duelStoryScene('data-cedric-scene','板張りの稽古場',lines,[resultAction('data-cedric-return','セドリクと手合わせ',true)],2);
}
function showDraganPrelude(){
 const lines=globalThis.kijinStory?.draganPrelude;
 if(!duelOpen(4)||!lines?.length)return;
 duelStoryScene('data-dragan-scene','旧闘技場',lines,[resultAction('data-enemy','ドラガンと手合わせ',true,4)],4,render=>{
  const prior=progress.story;progress.story={...globalThis.kijinStory.normalize(prior),draganPreludeSeen:true};
  if(!save()){progress.story=prior;return}render();
 });
}
function showGateDuelPrelude(){
 const source=globalThis.kijinStory?.beforeGateDuel;
 if(!duelOpen(FINAL_DUEL)||!source?.length)return;
 const name=heroNames[progress.hero]?.[0]||heroNames[0][0];
 const lines=source.map(([speaker,line],i)=>[speaker,i===source.length-1?line.replace('ユアン、お前',name+'、お前'):line]);
 duelStoryScene('data-gate-prelude','渡り門の前',lines,[resultAction('data-gate-duel-start','ヴァルドに挑む',true),resultAction('data-arena','渡り門の前へ',false,FINAL_DUEL)],FINAL_DUEL);
}
const gateReturnIntro=story=>{
 const [roden,vald]=story.gateReturn;
 return storyReadButton('門前広場での話',[['ロデン',roden,'門前広場'],['ヴァルド',vald,'渡り門の前']],true);
};
function showCaveRescueLead(){
 const story=globalThis.kijinStory,lines=story?.gateReturn;
 if(!lines||progress.story?.caveLeadSeen)return;
 const messages=[['オルド',lines[2],'門前広場を出たところ'],['ユアン',lines[3],'旧採掘場へ向かう道']];
 root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/locations/gate-square.webp" alt=""></div></section>';
 oukanMessageWindow.open(messages,()=>{
  const prior=progress.story;progress.story={...story.normalize(prior),caveLeadSeen:true};
  if(!save()){progress.story=prior;return}showArena();
 });
}
function showArena(goal){
 g=null;run=null;
 if(String(goal??'')==='2'&&dungeonClearCount('cave')&&!progress.story?.cedricLeadSeen){showCedricLead();return}
 if(dungeonClearCount('forest')&&(!forestTalkSeen()||!forestForgeSeen())){
  root.innerHTML='<section class="card campaign-next"><h2>門前広場へ向かう前に</h2><p>'+(forestTalkSeen()?'まず工房のオルドに、行商人のことを尋ねよう。':'森の小さな小屋でイネスに会おう。')+'</p><button '+(forestTalkSeen()?'data-forge':'data-forest-hut')+'>'+(forestTalkSeen()?'工房へ':'森の小さな小屋へ')+'</button><button data-home>拠点へ戻る</button></section>';
  return;
 }
 const gate=!duelKnown(0)&&globalThis.kijinStory?.atTheGate;
 const returned=Boolean(progress.best[0]&&dungeonClearCount('forest')&&!progress.best[1]);
 const meeting=returned&&!String(goal??'').match(/^[0-5]$/)?globalThis.kijinStory:null;
 if(meeting&&!progress.story?.gateReturnSeen){
  const [roden,vald]=meeting.gateReturn;
  root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/locations/gate-square.webp" alt=""></div></section>';
  oukanMessageWindow.open([['ロデン',roden,'門前広場'],['ヴァルド',vald,'渡り門の前']],()=>{
   const prior=progress.story;progress.story={...meeting.normalize(prior),gateReturnSeen:true};
   if(!save()){progress.story=prior;return}showCaveRescueLead();
  });
  return;
 }
 if(meeting&&!progress.story?.caveLeadSeen){showCaveRescueLead();return}
 const introduction=meeting?gateReturnIntro(meeting):gate?storyReadButton('門前広場での出会い',globalThis.kijinStory.gateIntroDialogue):'<p>街の中で、行き先を選ぶ。</p>';
 const cedric=duelOpen(2)&&globalThis.kijinStory?.cedricLead?.length?(!progress.story?.cedricLeadSeen?'<div class="story-note"><p>峠のことを知る剣士がいる。</p><button type="button" data-cedric-lead>セドリクに道を尋ねる</button></div>':storyReadButton('セドリクとの話',globalThis.kijinStory.cedricLead,true)):'<p>剣の稽古をしている男がいる。</p>';
 const i=String(goal??'').match(/^[0-5]$/)?Number(goal):-1;
 const f=foes[i],p=duelPlaces[i],nextLocked=duelPlaces.findLastIndex((_,i)=>duelOpen(i))+1;
 if(p&&duelOpen(i)){
  const firstVisit=!progress.best[i];
  const detail=i===0?storyReadButton('門前での会話',globalThis.kijinStory.gateIntroDialogue,true):i===3?(firstVisit?campaignStoryNote('峠の見張り小屋',globalThis.kijinStory?.sigulVisit):'<p>峠を預かるシグルが、いつもの場所で稽古を続けている。</p>'):i===2?cedric:i===1?'<p>旧採掘場への坂道。崩れた坑道から、まだ助けを待つ声がする。</p>':i===4?'<p>閉門の晩に避難した人たちが、今も旧闘技場に身を寄せている。</p>':i===5?'<p>渡り門の前には、門を預かるヴァルドが立っている。</p>':'<p>街の中で、行き先を選ぶ。</p>';
  const title=duelKnown(i)?f.name:i===3?'シグルと手合わせする':p.activity;
  const portrait=duelKnown(i)?art('figures',enemySprites[f.name]):'';
  root.innerHTML='<section class="card venue arena duel-location" data-duel-location="'+i+'">'+duelVenueHeader(i)+detail+'<div class="stack"><button data-enemy="'+i+'" class="challenge venue-choice"><span class="enemy-option">'+portrait+'<strong>'+title+'</strong></span><span class="gold">'+stars(progress.best[i]||0)+'</span></button></div>'+(!saved?'<p class="muted">このブラウザでは記録を保存できません。</p>':'')+'</section>';
  globalThis.scrollTo?.(0,0);
  ((i===2&&!progress.story?.cedricLeadSeen&&root.querySelector('[data-cedric-lead]'))||root.querySelector('[data-enemy="'+i+'"]'))?.focus({preventScroll:true});
  if(i===0&&!progress.best[0]&&!progress.story?.gateIntroSeen&&globalThis.oukanMessageWindow){
   root.innerHTML='<section class="card campaign-story story-night message-only-scene"><div class="story-gate"><img src="assets/locations/gate-square.webp" alt=""></div></section>';
   globalThis.oukanMessageWindow.open(globalThis.kijinStory.gateIntroDialogue,()=>{const prior=progress.story;progress.story={...globalThis.kijinStory.normalize(prior),gateIntroSeen:true};if(!save()){progress.story=prior;return}showArena('0')});
  }
  return;
 }
 root.innerHTML='<section class="card venue arena">'+venueHeader(meeting?'門前広場':'街と街道','arena')+introduction+(meeting&&progress.story?.caveLeadSeen?regionWayButton('data-arena="1"','旧採掘場への坂道へ','坑道へ続く道を進む','assets/stages/forest.webp'):'')+'<div class="stack">'+townDuelPlaces.map(j=>{
  if(!duelOpen(j)&&j!==nextLocked)return '<button type="button" class="challenge venue-choice" disabled><strong>？？？</strong></button>';
  const place=duelPlaces[j],person=foes[j];
  const portrait=duelKnown(j)?art('figures',enemySprites[person.name]):'';
  const label=duelKnown(j)?person.name:place.activity;
  return '<button data-arena="'+j+'" class="challenge venue-choice" '+(duelOpen(j)?'':'disabled')+'><span class="enemy-option">'+portrait+'<span><strong>'+place.name+'</strong>'+(duelOpen(j)?'<small>'+label+'</small>':'')+'</span></span><span class="gold">'+(duelOpen(j)?'›':duelRequirement(j))+'</span></button>';
 }).join('')+'</div>'+(!saved?'<p class="muted">このブラウザでは記録を保存できません。</p>':'')+'</section>';
 globalThis.scrollTo?.(0,0);root.querySelector('[data-arena]:not(:disabled),[data-home]')?.focus({preventScroll:true});
}
function directedHuntGroups(){
 return monsterSections.flatMap(([label,ids])=>{
  const targets=regionalMonsterIds(ids).filter(canHunt);
  return targets.length?[{label,targets}]:[];
 });
}
function directedHuntList(){
 const groups=directedHuntGroups();
 if(!groups.length)return '<p class="muted">指名できる敵がいない。</p>';
 return groups.map(({label,targets})=>'<section data-hunt-group="'+label+'" aria-label="'+label+'"><h4 class="catalog-section">'+label+'</h4><div class="stack">'+targets.map(i=>{
  const f=allMonsters[i];
  return '<button class="challenge" data-hunt="'+i+'"><span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span>'+f.name+'</span></span><small class="gold">'+monsterDropTable(f)[0].name+' ×'+(progress.materials[i]||0)+'所持</small></button>';
 }).join('')+'</div></section>').join('');
}
function regionWild(zone){return zone==='forest'?wild.slice(0,3):zone==='cave'?[wild[3]]:[]}
function regionPool(zone){
 const def=dungeonById[zone];if(!def)return [];
 return [...new Set([...regionWild(zone),...def.normal.map(i=>trail[i])])];
}
function regionKnown(zone){return Boolean(dungeonById[zone]&&dungeonClearCount(zone)>0)}
function beginRegionExplore(zone,rand=Math.random){
 if(!regionKnown(zone))return false;
 return startTrail(zone);
}
function regionTargets(zone,boss=false){
 if(!regionKnown(zone))return [];
 if(boss&&!bossHuntsUnlocked())return [];
 const def=dungeonById[zone],pool=boss?def.bosses.map(i=>trail[i]):regionPool(zone);
 return pool.filter(f=>huntSeen(f)&&(boss?isBoss(f):!isRare(f)&&!isBoss(f))).map(f=>allMonsters.indexOf(f));
}
function showRoam(zone=null){
 if(!regionKnown(zone)){showDungeons();return}
 const abandoned=encodeCheckpoint();if(abandoned){g=null;run=null;save()}
 g=null;run=null;
 const def=dungeonById[zone];
 const targets=boss=>regionTargets(zone,boss).map(i=>{
  const f=allMonsters[i];
  return '<button type="button" class="region-target" data-region-target="'+i+'" data-zone="'+zone+'" data-boss="'+(boss?'1':'0')+'" '+(boss&&!progress.bossTickets?'disabled':'')+'><span class="region-target-art">'+art('figures',enemySprites[f.name],'region-foe-art')+'</span><strong>'+f.name+'</strong></button>';
 }).join('');
 const ticketAction=bossHuntsUnlocked()&&expeditionsUnlocked()?'<button type="button" class="region-utility-action" data-region-buy-tickets="'+zone+'" '+(canBuyBossTickets()?'':'disabled')+'>'+supplyArt('boss-ticket')+'<span><strong>討伐券を購入</strong><small>'+BOSS_TICKET_PRICE+' Gで'+BOSS_TICKET_PACK+'枚 ・ 所持 '+progress.bossTickets+'枚</small></span><b aria-hidden="true">›</b></button>':'';
 const incenseAction=progress.supplies.incense?'<button type="button" class="region-utility-action" data-incense-start="'+zone+'">'+supplyArt('incense')+'<span><strong>誘い香を使って出発</strong><small>レア遭遇率＋15ポイント ・ 所持 '+progress.supplies.incense+'個</small></span><b aria-hidden="true">›</b></button>':'';
 const bossSection=bossHuntsUnlocked()?'<section class="region-section"><div class="region-section-head"><h3>討伐</h3><small>討伐券 '+progress.bossTickets+'枚</small></div><div class="region-target-grid">'+(targets(true)||'<p class="muted">まだ討伐できる相手がいない。</p>')+'</div></section>':'';
 root.innerHTML='<section class="region-page card venue">'+regionNavigationHeader(def.name,'data-dungeons','各地への道')+
  '<button type="button" class="region-landscape" data-region-explore="'+zone+'">'+stageArt(zone)+'<span><strong>探索</strong><small>道を進む</small></span><b aria-hidden="true">›</b></button>'+
  (ticketAction||incenseAction?'<div class="region-utility-actions">'+ticketAction+incenseAction+'</div>':'')+
  '<section class="region-section"><h3>気配を追う</h3><div class="region-target-grid">'+(targets(false)||'<p class="muted">まだ遭遇した相手がいない。</p>')+'</div></section>'+bossSection+'</section>';
 root.querySelector('.region-back')?.focus({preventScroll:true});
}
const dungeonById=Object.fromEntries([...dungeonData.dungeons,frostPass].map(d=>[d.id,d]));
for(const [id,lv] of Object.entries({forest:4,cave:8,frost:13,underworld:20}))dungeonById[id].level=lv;
const dungeonRoute=['forest','cave','frost','underworld'].map(id=>dungeonById[id]);
const dungeonRewards={forest:['a5'],cave:['b14','a17'],frost:['a22'],underworld:['a15']};
function dungeonClearCount(id){return progress.dungeonClears[id]||0}
function hasEnteredUnderworld(p=progress){
 const area=dungeonById.underworld;
 return Boolean(p?.underworldEntered||p?.dungeonClears?.underworld||p?.heroUnlocks?.[4]||p?.best?.[4]||p?.best?.[5]||p?.best?.[6]||
  [...area.normal,...area.rare,...area.bosses].some(i=>p?.trailSeen?.[i]||p?.trailWins?.[i]));
}
function frostRouteKnown(){
 return Boolean(progress.story?.cedricLeadSeen&&duelKnown(2)||dungeonClearCount('frost')||duelKnown(3)||hasEnteredUnderworld()||[...frostPass.normal,...frostPass.rare,...frostPass.bosses].some(i=>progress.trailSeen?.[i]||progress.trailWins?.[i]));
}
function saphiaRouteKnown(){return Boolean(progress.story?.saphiaLeadSeen||frostRouteKnown())}
function dungeonOpen(def){
 if(!def)return false;
 if(def.id==='forest')return Boolean(progress.best[0]);
 if(def.id==='cave')return Boolean(progress.best[1]&&dungeonClearCount('forest'));
 if(def.id==='underworld')return hasEnteredUnderworld()||Boolean(dungeonClearCount('frost')&&progress.best[3]);
 if(def.id==='frost')return Boolean((dungeonClearCount('cave')||dungeonClearCount('frost')||duelKnown(3)||hasEnteredUnderworld())&&frostRouteKnown());
 return false;
}
function shuffleChoices(list,rand){
 const bag=[...list];
 for(let j=bag.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[bag[j],bag[k]]=[bag[k],bag[j]]}
 return bag;
}
function optionsFor(def,round,history=[],rand=Math.random,rareOffer=null){
 if(round===def.rounds-1)return [def.bosses.length===1?def.bosses[0]:def.bosses[Math.floor(rand()*def.bosses.length)]];
 const times=i=>history.filter(j=>i===j).length, last=history.at(-1);
 const pool=def.id==='forest'
  ?shuffleChoices(def.normal,rand)
  :shuffleChoices(def.normal.filter(i=>i!==last),rand).sort((a,b)=>times(a)-times(b));
 const rares=def.rare.filter(i=>i!==last&&times(i)===0);
 if(round>0&&rares.length&&(rareOffer??rand()<def.rareRate))return [pool[0],rares[Math.floor(rand()*rares.length)]];
 return pool.slice(0,2);
}
function rareRoom(def,rand=Math.random){
 return def.rare.length?1+Math.floor(rand()*(def.rounds-2)):-1;
}
function trailOptionsFor(state,rand=Math.random){
 const {def,round,history}=state;
 if(def.id==='frost'&&round===def.rounds-1)return [state.frostBossId??def.bosses[0]];
 if(def.id==='underworld'&&round===def.rounds-1){
  const weighted=def.bosses.map(i=>[i,progress.trailSeen[i]||progress.trailWins[i]?1:4]);
  let roll=rand()*weighted.reduce((n,[,weight])=>n+weight,0);
  for(const [i,weight] of weighted){if(roll<weight)return [i];roll-=weight}
  return [def.bosses.at(-1)];
 }
 if(round!==state.rareRoom||round===def.rounds-1)return optionsFor(def,round,history,rand,false);
 const misses=progress.rareMisses[def.id]||0;
 const offered=misses>=TRAIL_RARE_LIMIT-1||rand()<rareEncounterRate(def.rareRate+(state.incense?INCENSE_BONUS:0),state.perks);
 const choices=optionsFor(def,round,history,rand,offered);
 progress.rareMisses[def.id]=Math.min(TRAIL_RARE_LIMIT-1,misses+1);
 return choices;
}
function dungeonForEnemy(f){
 const i=trail.indexOf(f);
 return [...dungeonData.dungeons,frostPass].find(d=>[...d.normal,...d.rare,...d.bosses].includes(i));
}
const stageRuneMarks=[
 'M57 12v9m0-8 5 2-5 3','M57 12l4 9m0-9-4 9','M57 12v9m0-7 5-2m-5 6 5-2','M57 12l5 4-5 5z',
 'M62 12h-5v9m0-4h4','M57 13l5 3-5 5m5-5v5','M57 12v9m0-4 5-4m-5 4 5 4','M57 12h5v9m-5-4h5'
];
function stageSealingArt(){
 const chains=[1,-1].map(side=>{
  const strand=Array.from({length:25},(_,i)=>{
   const x=(i-12)*28, slope=side*.385, bow=20*(1-(x/336)**2);
   const y=Math.round(120+slope*x+bow),angle=Math.atan(slope-40*x/336**2)*180/Math.PI;
   const edge=i%2===1;
   const d=edge?'M-18-1Q0-5 18-1Q20 0 18 1Q0 4-18 1Q-20 0-18-1Z':'M-9-7H9C16-7 21-4 21 0S16 7 9 7H-9C-16 7-21 4-21 0S-16-7-9-7Z';
   const glint=edge?'M-13-2Q0-4 11-2':'M-15-5Q-12-7-7-7H7M13-6l3 2';
   return '<g class="stage-chain-link '+(edge?'edge':'face')+'" transform="translate('+(320+x)+' '+y+') rotate('+angle.toFixed(1)+')">'+
    '<path class="chain-shadow" d="'+d+'"/><path class="chain-iron" d="'+d+'"/><path class="chain-glint" d="'+glint+'"/>'+
    (!edge&&i%4===0?'<path class="chain-wear" d="M-15 4l3 1m15 2 4-1"/>':'')+'</g>';
  });
  return strand.filter((_,i)=>i%2===0).join('')+strand.filter((_,i)=>i%2===1).join('');
 }).join('');
 const marks=stageRuneMarks.map((mark,i)=>'<path transform="rotate('+(i*45)+' 60 60)" d="'+mark+'"/>').join('');
 const corners=Array.from({length:4},(_,i)=>'<path transform="rotate('+(i*90)+' 60 60)" d="M56 5l4-4 4 4-4 5ZM55 31l5-4 5 4M60 33v6"/>').join('');
 return '<div class="stage-seal" aria-hidden="true"><svg class="stage-chain" viewBox="0 0 640 240" preserveAspectRatio="none" focusable="false">'+chains+'</svg>'+
  '<svg class="stage-rune" viewBox="0 0 120 120" focusable="false"><circle class="stage-rune-core" cx="60" cy="60" r="51"/>'+
   '<g class="stage-rune-trace" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="60" r="51" stroke-width="1.5"/><circle cx="60" cy="60" r="34" stroke-width=".9" stroke-dasharray="18 3 1 3"/>'+
    '<path opacity=".58" d="M60 28 92 60 60 92 28 60Z M43 43h34v34H43Z"/>'+
    '<g stroke-width="1.5">'+marks+corners+'</g><path stroke-width="2.1" d="M60 38 76 60 60 82 44 60Z M60 38v44M44 60h32"/>'+
    '<path class="stage-rune-point" stroke-width="1" d="M60 53l6 7-6 7-6-7Z"/></g></svg></div>';
}
const sealedStageArt=stageSealingArt();
function stageArt(id,locked=false){
 const art='<img class="dungeon-stage-art'+(locked?' is-locked':'')+'" src="assets/stages/'+(id==='frost'?'frost-pass.webp':id+'.webp')+'" alt="" width="640" height="240" loading="lazy" decoding="async">';
 return locked?'<div class="stage-locked-art">'+art+sealedStageArt+'</div>':art;
}
function showDungeons(goal){
 g=null;run=null;
 const descriptions={
  forest:'森の道標をたどり、休み小屋へ向かう。',
  cave:'旧採掘場の奥へ続く洞窟を進む。',
  frost:'雪に覆われた峠を越え、見張り小屋を目指す。',
  underworld:'峠の古い石段を下り、冥界の渡し場へ向かう。'
 };
 const cards=dungeonRoute.map(d=>{
  const opened=dungeonOpen(d),clear=dungeonClearCount(d.id);
  const key={forest:'門前広場の入口の番兵に勝つと解放',cave:dungeonClearCount('forest')?'旧採掘場への坂道を通れるようになると解放':'森をクリアすると解放',frost:dungeonClearCount('cave')?'街で峠への道を聞く':'晶石の洞窟をクリアすると解放',underworld:dungeonClearCount('frost')?'見張り小屋でシグルに勝つと解放':frostRouteKnown()?'霜の峠を越え、見張り小屋を訪ねると道が分かる':'未解放'}[d.id];
  const action=clear?'data-roam-zone="'+d.id+'"':'data-start="'+d.id+'"';
  const side=d.id==='forest'&&clear?regionWayButton('data-forest-hut','森の小さな小屋へ','道標の灯りを預かるイネスを訪ねる','assets/locations/forest-hut.jpg'):d.id==='cave'&&duelOpen(1)?regionWayButton('data-arena="1"','旧採掘場への坂道へ','坂道の現地へ移動','assets/stages/forest.webp'):d.id==='frost'&&duelOpen(3)?regionWayButton('data-arena="3"','見張り小屋へ','峠の小屋を訪ねる','assets/stages/frost-pass.webp'):'';
  return '<article class="region-route-card"><button type="button" class="region-landscape" '+action+' '+(opened?'':'disabled')+'>'+stageArt(d.id,!opened)+'<span><strong>'+d.title+'</strong><small>'+(opened?(clear?(bossHuntsUnlocked()?'探索・討伐へ':'探索へ'):'道を進む'):key)+'</small></span><b aria-hidden="true">›</b></button>'+
   '<p>'+descriptions[d.id]+'</p>'+(!clear&&opened&&progress.supplies.incense?'<button type="button" class="region-text-action" data-incense-start="'+d.id+'">誘い香を使って出発（'+progress.supplies.incense+'個）</button>':'')+side+'</article>';
 }).join('');
 root.innerHTML='<section class="card region-page venue">'+regionNavigationHeader('各地への道','data-home','拠点へ戻る')+'<div class="region-route-grid">'+cards+'</div>'+(endlessOpen()?endlessTile():'')+'</section>';
 if(goal)root.querySelector('[data-roam-zone="'+goal+'"],[data-start="'+goal+'"]')?.focus({preventScroll:true});
}
const INCENSE_BONUS=.15;
function frostBossChoice(def,replays,rand=Math.random){
 return replays>0&&def.bosses.length>1?def.bosses[Math.floor(rand()*def.bosses.length)]:def.bosses[0];
}
function startTrail(id='forest',incense=false){
 const def=dungeonById[id];
 if(!dungeonOpen(def)||incense&&!(progress.supplies.incense>0))return false;
 if(incense)progress.supplies.incense--;
 if(id==='underworld')progress.underworldEntered=true;
 const start=fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 run={def,balanceVersion:3,contentRevision:def.revision,...(id==='frost'?{frostBossId:frostBossChoice(def,dungeonClearCount(id))}:{}),depthRules:Object.hasOwn(depthProfiles,id),incense,talismanUsed:false,round:0,rareRoom:rareRoom(def),history:[],options:optionsFor(def,0,[],Math.random,false),hp:start.hp,max:start.max,mp:start.mp,b:start.b,a:start.a,c:start.c,lv:start.lv,cards:start.cards,perks:start.perks};pickTrail();return true
}
function pickTrail(notice='',persist=true){
 g=null;if(persist)save();
 const {def,round}=run,boss=round===def.rounds-1;
 const frostScene=def.id==='frost'&&!dungeonClearCount('frost')?globalThis.kijinStory?.[def.revision?'frostFirst':'frostLegacyFirst']?.[round]:null;
 root.innerHTML='<section class="card dungeon-pick theme-'+def.id+'">'+(def.id==='forest'?stageArt('forest'):'')+'<p class="kicker">'+def.title+' ・ '+(round+1)+' / '+def.rounds+'</p><h2>'+(boss?(def.id==='frost'?trail[run.options[0]].name+'が道を塞ぐ':'最奥のボスが現れた'):'どっちと戦う？')+'</h2>'+(frostScene?campaignStoryNote(...frostScene):'')+'<p>'+role(run).name+' ・ 残りHP '+run.hp+' / '+run.max+' ・ 気力 '+run.mp+' / '+MP_MAX+'</p>'+(run.incense?'<p class="gold">誘い香：この連戦のレア遭遇率＋15ポイント</p>':'')+(!run.talismanUsed&&progress.supplies.talisman?'<p class="muted">身代わり札：この連戦で一度だけ自動で発動</p>':'')+supplyPanel(notice)+'<div class="trail-portraits'+(boss?' trail-boss':'')+'">'+run.options.map(i=>{
  const f=trailCombatFoe(i,def.id==='forest',run.depthRules?def.id:null,run.balanceVersion),rank=isRare(f)?'レア':isBoss(f)?'ボス':'';
  return '<button type="button" class="trail-portrait" data-trail="'+i+'">'+art('figures',enemySprites[f.name],'trail-portrait-art')+
   '<strong class="trail-figure-name">'+f.name+'</strong><span class="trail-meta">'+(rank?'<span class="trail-rank">'+rank+'</span>':'')+'<span>HP '+f.hp+'</span></span></button>';
 }).join('')+'</div><div class="btnrow"><button data-suspend>中断してタイトルへ</button><button data-home aria-haspopup="dialog">連戦をやめる</button></div><dialog class="battle-panel" id="battle-panel" aria-labelledby="battle-panel-title"></dialog></section>';
 if(!notice)root.querySelector('[data-trail]')?.focus()
}
function beginTrail(i){
 if(!run||g||!run.options.includes(i))return;
 if(run.def.rare.includes(i))progress.rareMisses[run.def.id]=0;
 const forestRules=run.def.id==='forest'&&Object.hasOwn(forestProfiles,i),depthZone=run.depthRules&&Object.hasOwn(depthProfiles,run.def.id)?run.def.id:null,f=trailCombatFoe(i,forestRules,depthZone,run.balanceVersion);run.history.push(i);g={run:true,balanceVersion:run.balanceVersion,forestRules,depthZone,e:i,b:run.b,a:run.a,c:run.c,lv:run.lv,cards:run.cards,perks:run.perks,turn:0,hp:run.hp,max:run.max,mp:run.round>0?carryKi(run.mp,run.c):run.mp,foe:f.hp,logs:[],end:null};
 g.chargeStreak=0;g.talismanReady=!run.talismanUsed&&progress.supplies.talisman>0;startIntent(g);progress.trailSeen[i]=true;
 const wildIndex=wild.indexOf(trail[i]);if(wildIndex>=0)progress.seen[wildIndex]=true;
 save();fight('attack')
}
function winTrail(){
 const f=trail[g.e];run.hp=g.hp;run.mp=g.mp;
 progress.trailWins[g.e]=(progress.trailWins[g.e]||0)+1;
 if(run.round===run.def.rounds-1){
  const id=run.def.id;
  if(!dungeonClearCount(id)){g.storyTrail=id;g.shopUnlock=goods.filter(item=>item.trailUnlock===id&&!item.craftOnly).map(item=>item.name).join('・')}
  progress.clears++;progress.dungeonClears[id]=dungeonClearCount(id)+1;
  if(id==='frost'&&g.storyTrail==='frost'&&!duelKnown(3))g.modeUnlock='峠の見張り小屋へ';
  unlockFromTrail(id,g);
  const rewards=(dungeonRewards[id]||[]).filter(key=>!progress.loot[key]&&(key!=='a17'||dungeonClearCount(id)===1));
  for(const key of rewards)progress.loot[key]=true;
  if(rewards.length)g.gearReward=rewards.map(key=>itemFor(key).name).join('・');
 }
 return run.def.id==='frost'?Math.max(f.xp,run.round===run.def.rounds-1?9:4):f.xp
}
function trailResult(){
 const won=g.end==='win',clear=won&&run.round===run.def.rounds-1;
 const rows=won&&!clear?[resultAction('data-next','次の戦いへ',true),resultAction('data-suspend','中断してタイトルへ')]:[resultAction('data-start','もう一度挑む',false,run.def.id),resultAction('data-dungeons','連戦の入口へ')];
 if(clear&&run.def.id==='frost')rows.unshift(resultAction('data-arena','見張り小屋へ',true,3));
 const nextClue=clear&&run.def.id==='cave'&&g.storyTrail==='cave'&&campaignNext().key==='saphia';
 if(nextClue)rows.unshift(resultAction('data-saphia-visit','道具屋へ',true));
 rows.push(resultAction('data-home','拠点へ',!won||clear&&run.def.id!=='frost'&&!nextClue));
 const hint=g.end==='loss'&&run.def.id==='forest'&&!dungeonClearCount('forest')?'<p class="story-note">盾構えには火紋の剣の必殺が通る。拠点で盾守や革の胸当てを試すか、道具屋で傷薬を用意してみよう。</p>':'';
 const depthHint=g.end==='loss'&&run.depthRules&&run.def.id!=='frost'?'<p class="story-note">'+(run.def.id==='cave'?'森で手に入れた巨樹の枝剣は、攻撃をまもると気力が多くたまる。鉄の鎧や傷薬も試してみよう。':'晶鳴の胴鎧で被ダメージを抑え、晶洞の穿槍の必殺で盾構えを貫ける。道中の補給も忘れずに。')+'</p>':'';
 const invasion=clear&&Number.isInteger(g.intruder)?'<section class="roam-panel invasion-panel"><h3>レア敵が乱入！</h3><p class="enemy-option">'+art('figures',enemySprites[allMonsters[g.intruder].name])+allMonsters[g.intruder].name+'</p><p>残りHPと気力を持ち越して戦う。見送っても報酬はそのまま。</p><button data-invasion>戦う</button></section>':'';
 return hint+depthHint+invasion+globalThis.kijinResultUI.actions(rows);
}

// Endless scores are isolated from campaign wins, drops, XP and inventory.
const endlessOpen=()=>Boolean(progress.best[FINAL_DUEL]&&progress.story?.ending==='seen'&&trueStage()==='seen');
function endlessTile(){
 const best=progress.endlessRecords[0]?.wins||0;
 return '<article class="dungeon-tile theme-endless"><div class="dungeon-heading"><h3>無限連戦</h3><strong>自己ベスト '+best+'体</strong></div>'+stageArt('endless')+'<p>倒れるまで終わらない、最後の腕試し。</p><button data-endless>無限連戦へ</button></article>';
}
function showEndless(){
 if(!endlessOpen())return;
 g=null;run=null;
 const records=progress.endlessRecords;
 const rankings=records.length?'<ol class="endless-ranks">'+records.map((x,i)=>'<li><span class="endless-rank" aria-label="'+(i+1)+'位">'+String(i+1).padStart(2,'0')+'</span><span>'+heroDisplayName(x.hero)+'</span><strong>'+x.wins+' 体</strong></li>').join('')+'</ol>':'<p class="muted">まだ記録がない。最初の挑戦へ。</p>';
 root.innerHTML='<section class="card venue">'+venueHeader('無限連戦','dungeons')+'<p>HPと気力を引き継ぎ、戦闘不能まで戦う。5戦ごとにボスが現れ、先に進むほど敵が強くなる。</p><p class="muted">第11戦から「侵食」が始まる。深く進むほど回復効果が落ち、防げないダメージが増える。道具・戦利品・経験値はなし。途中で閉じても同じセーブ枠から再開できる。ランキングに載るのは敗北で終えた挑戦だけ。</p><div class="btnrow"><button data-endless-start>無限連戦に挑む</button><button data-dungeons>連戦の入口へ</button></div><h3>歴代ベスト 5</h3>'+rankings+'</section>';
 root.querySelector('[data-endless-start]')?.focus();
}
// Enemy HP keeps rising; eventually no loadout can one-shot a foe or heal through erosion.
const endlessPressure=round=>round<11?{heal:10,damage:0}:{heal:Math.max(0,9-Math.floor((round-11)/3)),damage:1+Math.floor((round-11)/8)};
function endlessPressureText(round){
 const rate=endlessPressure(round);
 return rate.damage?'<p class="endless-pressure">侵食：回復 <strong>'+rate.heal*10+'%</strong> ・ 非決着ターンにHP <strong>−'+rate.damage+'</strong></p>':'';
}
function endlessFoe(round,previous,previousBoss,rand=Math.random){
 const boss=round%5===0;
 const pool=allMonsters.filter(f=>f!==foes[ODD_DUEL]&&isBoss(f)===boss&&f!==(boss?previousBoss:previous));
 const f=pool[Math.floor(rand()*pool.length)];
 return {base:f,foe:endlessScaledFoe(f,round)};
}
function endlessScaledFoe(f,round){
 const boss=round%5===0;
 const hp=Math.max(f.hp,(boss?66+6*round:30+4*round));
 const jab=Math.max(f.jabBonus||0,3+Math.floor(round*.8)+(boss?2:0));
 const heavy=Math.max(f.heavyBonus||0,3+round+(boss?3:0));
 return {...f,hp,jabBonus:jab,heavyBonus:heavy,pressure:Math.min(f.pressure||8,8)};
}
function playEndless(player,state){
 const n=state.wins+1;
 const {base,foe}=endlessFoe(n,state.previous,state.previousBoss);
 state.previous=base;if(isBoss(base))state.previousBoss=base;state.foe=foe;
 g={...player,mp:state.wins>0?carryKi(player.mp,player.c):player.mp,endless:state,e:-1,turn:0,foe:foe.hp,logs:[],end:null,turnDamage:null,chargeStreak:0,attackStreak:false,healRemainder:0,lastAction:null,lastGuardedHeavy:false,edrenEdge:0,firstAttackProc:false,firstChargeProc:false,firstHeavyProc:false,firstGuardProc:false};
 startIntent(g);save();fight('attack');
}
function startEndless(){
 if(!endlessOpen())return;
 run=null;
 playEndless(fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards()),{wins:0});
}
function nextEndless(){
 if(g?.endless&&g.end==='win')playEndless(g,g.endless);
}
function finishEndless(state){
 const wins=state.endless.wins;
 if(!wins)return;
 state.newEndlessBest=wins>(progress.endlessRecords[0]?.wins||0);
 progress.endlessRecords=rankEndlessRecords([...progress.endlessRecords,{wins,hero:state.c}]);
}
function endlessResult(state){
 const wins=state.endless.wins,best=progress.endlessRecords[0]?.wins||0;
 return '<p class="gold" role="status">'+(state.newEndlessBest?'自己ベスト更新！ ・ ':'')+'撃破 '+wins+'体'+(state.end==='loss'?' ・ 自己ベスト '+best+'体':'')+'</p>'+
  '<div class="btnrow">'+(state.end==='win'?'<button data-endless-next>次の戦いへ</button><button data-suspend>中断してタイトルへ</button><button data-home>挑戦をやめる（記録なし）</button>':'<button data-endless>記録を見る</button><button data-endless-start>もう一度挑む</button>')+'</div>';
}

// Monsters/cards/materials use persistent IDs; append new rivals after existing records.
const PRE_RARE_TRAIL=19,PRE_RARE_ADDITIONS=10;
// Keep old encounter and card IDs stable while sharing the forest's regional monsters.
const regionalWildTrailIds=wild.slice(0,4).map(f=>{const id=trail.length;trail.push(f);return id});
dungeonData.dungeons.find(d=>d.id==='forest').normal=[0,1,2,...regionalWildTrailIds.slice(0,3)];
const stoneTrailId=regionalWildTrailIds[3],stoneBase=wild[3];
dungeonData.dungeons.find(d=>d.id==='cave').normal.push(stoneTrailId);
depthProfiles.cave[stoneTrailId]={...stoneBase,hp:Math.round(stoneBase.hp*1.10),jabBonus:(stoneBase.jabBonus||0)+1,heavyBonus:(stoneBase.heavyBonus||0)+1};
campaignTrailProfiles.cave[stoneTrailId]={...depthProfiles.cave[stoneTrailId],hp:Math.ceil(depthProfiles.cave[stoneTrailId].hp*1.25),jabBonus:depthProfiles.cave[stoneTrailId].jabBonus+1,heavyBonus:depthProfiles.cave[stoneTrailId].heavyBonus+2,pressure:10};
const allMonsters=[...foes.slice(0,CORE_DUELS),...wild,...trail.slice(0,PRE_RARE_TRAIL),...foes.slice(CORE_DUELS,5),...trail.slice(PRE_RARE_TRAIL,legacyTrailLength),...foes.slice(5),...trail.slice(legacyTrailLength).filter(f=>!wild.includes(f)),globalThis.oukanTrueBattle.foe];
const RIFT_CARD_ID=allMonsters.length-1;
enemySprites[allMonsters[RIFT_CARD_ID].name]=spriteData.figures.push(globalThis.oukanTrueBattle.sprite)-1;
const cardSourceRows=[...lootData.rows,...dungeonData.additions.slice(0,PRE_RARE_ADDITIONS).map(row=>row[2]),
 ['霜面の欠片','start',2,'開始時の気力＋2'],
 ['蝕陽の徽章','def',2,'受けるダメージ−2'],
 ...dungeonData.additions.slice(PRE_RARE_ADDITIONS).map(row=>row[2]),
 ['鬼神の角片','spell'],
 ['ラウルの仮面片','guardKi'],
 ...frostRoster.map(row=>row[2]),...lateUnderworldRoster.map(row=>row[2]),
 ['裂界の爪片','attackPierce',1]
];
const cardRankNames={common:'コモン',uncommon:'アンコモン',rare:'レア',boss:'ボス',legend:'レジェンド'};
const cardEquipRanks=['legend','boss','rare','uncommon','common'];
// Card rarity is independent of the monster's encounter and material classifications.
const cardRank=f=>f===trail[3]?'uncommon':f.rank;
const cardRebalances=Object.freeze({
 [RIFT_CARD_ID]:['attackPierce',1],
 3:['hp',2],5:['atk',1],10:['spell',1],11:['guard',2],13:['firstAtk',4],19:['gold',2],
 21:['firstGuardHeal',2],22:['materialExtra',25],23:['spell',3],25:['spellDiscount',1],26:['spellDef',3],
 28:['firstHeavy',5],30:['winHeal',3],33:['firstCharge',1],34:['atk',3],37:['heavyGuardHeal',2],
 [frostCatalogIds[7]]:['firstHeavy',2],[lateUnderworldCatalogIds[0]]:['wallCharge',2]
});
const specialCardText={
 attackPierce:()=> '通常攻撃が敵の盾構えを無視する',
 firstAtk:n=>'各戦闘で最初に通した通常攻撃のダメージ＋'+n,
 gold:n=>'通常連戦と通常・指名遠征の勝利ゴールド×'+n+'（連戦クリアボーナス・討伐遠征・レア乱入は対象外）',
 firstGuardHeal:n=>'各戦闘で最初に敵の攻撃をまもるとHP＋'+n,
 materialExtra:n=>'遠征で素材を拾うと'+n+'%でもう1個（鍵・装備・カードは対象外）',
 spellDiscount:n=>'必殺の消費気力−'+n+'（最低1）',
 spellDef:n=>'必殺を使った手の被ダメージ−'+n,
 firstHeavy:n=>'各戦闘で最初に受ける大振りのダメージ−'+n,
 winHeal:n=>'連戦・無限連戦で勝利時HP＋'+n+'（無限連戦では侵食で減少）',
 firstCharge:n=>'各戦闘で最初の「ため」の気力＋'+n,
 heavyGuardHeal:n=>'大振りをまもるとHP＋'+n
};
const cardTierEffects={
 common:  {rareFind:7,atk:1,spell:1,hp:3,start:1,def:1,risk:1,guard:1,heal:1,reward:1,guardKi:1},
 uncommon:{rareFind:12,atk:2,spell:2,hp:4,start:1,def:1,risk:2,guard:2,heal:2,reward:1,guardKi:1,heavyGuardKi:1},
 rare:    {rareFind:14,atk:3,spell:3,hp:5,start:2,def:1,risk:2,guard:2,heal:3,reward:2,guardKi:1},
 boss:    {rareFind:16,atk:4,spell:4,hp:6,start:3,def:2,risk:3,guard:3,heal:4,reward:3,guardKi:2},
 legend:  {rareFind:18,atk:5,spell:5,hp:8,start:4,def:3,risk:4,guard:4,heal:5,reward:4,guardKi:3}
};
const cardEffectsText={atk:'通常攻撃＋',spell:'必殺ダメージ＋',hp:'最大HP＋',start:'開始時の気力＋',def:'受けるダメージ−',
 risk:'ため中の追加ダメージ−',guard:'まもり時の被ダメージ−',heal:'必殺時のHP回復＋',reward:'勝利時の経験値＋',wallCharge:'敵の盾構えに「ため」を合わせると気力＋',guardKi:'まもりで気力＋',heavyGuardKi:'敵の大振りを「まもり」で受けると気力＋',rareFind:'レア遭遇率＋'};
const customCardEffects=new Set([foes[3],trail[4]]);
const cardRows=cardSourceRows.map(([material,stat,sourceValue,, ...drops],i)=>{
 // Named card variants use their explicit source value rather than the rank default.
 const [effect,value]=cardRebalances[i]||[stat,customCardEffects.has(allMonsters[i])?sourceValue:cardTierEffects[cardRank(allMonsters[i])][stat]];
 const desc=specialCardText[effect]?.(value)??(cardEffectsText[effect]+value+(effect==='rareFind'?'ポイント（遠征・乱入・連戦）':''));
 return [material,effect,value,desc,...drops];
});
for(const i of [2,6])delete trail[i].loot;
trail[7].loot=undefined;depthProfiles.cave[7].loot=undefined;campaignTrailProfiles.cave[7].loot=undefined;campaignTrailProfilesV3.cave[7].loot=undefined;
trail[12].loot='b3';trail[12].lootRate=.08;
for(const profile of [trail[17],depthProfiles.underworld[17],campaignTrailProfiles.underworld[17],campaignTrailProfilesV3.underworld[17]]){profile.loot='a4';profile.lootRate=.08}
const materialRate=.8;
const percent=new Intl.NumberFormat('ja-JP',{style:'percent',maximumFractionDigits:2});
function cardDropRate(f){
 if(isLegend(f))return .0075;
 if(isBoss(f))return .01;
 if(isRare(f))return .013;
 const zone=dungeonForEnemy(f)?.id||(wild.includes(f)||foes.indexOf(f)<2?'forest':'cave');
 const rates={common:{forest:.035,cave:.03,underworld:.025,frost:.029},uncommon:{forest:.023,cave:.02,underworld:.017,frost:.019}};
 return rates[f.rank][zone];
}

const forgeRecipes=[];
const forgePrices={b13:35,b14:65,b15:130,a5:18,a13:30,a14:60,a15:105};
const addedGear={b:[...lootData.b,...dungeonData.recipes.b],a:[...lootData.a,...dungeonData.recipes.a]};
Object.entries(addedGear).forEach(([type,rows])=>rows.forEach(([name,power,bonus,extra,recipe],j)=>{
 const i=j+5,id=type+i;
 if(type==='b')blades.push({name,attack:power,spell:bonus,cost:extra,drop:true,recipe,tip:'敵の盾が下がった手を狙おう。'});
 else armors.push({name,mp:1,flat:bonus,charge:extra,block:4,max:power,drop:true,recipe});
 if(recipe)forgeRecipes.push({id,recipe,price:forgePrices[id]??(type==='b'?12+power*9:12+power*6)});
}));
const frostBladeRecipe=[[frostCatalogIds[1],2],[frostCatalogIds[0],1]];
const moonBladeRecipe=[[11,2],[18,2]];
blades[1].recipe=frostBladeRecipe;blades[2].recipe=moonBladeRecipe;
forgeRecipes.push({id:'b1',recipe:frostBladeRecipe,price:70},{id:'b2',recipe:moonBladeRecipe,price:55});
// A guaranteed first-win reward from the fourth duel; append without changing weapon IDs.
blades.push({name:'絶霜の剣',attack:5,spell:14,cost:3,interrupt:true,interruptFx:'frost',drop:true,tip:'必殺の気力消費は3。敵の大振りを止めよう。'});
// The rapier's damage is unchanged by a shield on normal attacks only.
blades.push({name:'穿盾の細剣',attack:2,spell:8,cost:3,attackPierce:true,drop:true,tip:'敵の盾構えにも、通常攻撃がそのまま通る。'});
forgeRecipes.push({id:'b17',recipe:[[11,3],[19,2]],price:48});
// Existing IDs are stable, so these effects apply to existing saves as well.
Object.assign(blades[3],{surge:{at:9,bonus:5},tip:'気力9以上からの必殺は過充電で＋5。消費は5のまま。'});
Object.assign(blades[5],{afterCharge:1,tip:'ための直後、盾を構えていない敵への通常攻撃＋1。'});
Object.assign(blades[13],{attack:3,spell:11,guardKi:1,tip:'敵の攻撃をまもると気力＋1。'});
Object.assign(armors[13],{chargeWallHeal:1});
Object.assign(blades[6],{attackKi:1,tip:'攻撃が盾に当たらなければ気力＋1。'});
Object.assign(blades[7],{riposte:3,tip:'敵の攻撃に「まもり」を合わせると3ダメージで反撃。'});
Object.assign(blades[8],{chip:4,tip:'敵の盾構えには通常攻撃で5ダメージ。'});
Object.assign(blades[9],{guardKi:2,tip:'敵の攻撃に「まもり」を合わせると気力＋2。'});
Object.assign(blades[10],{drain:true,tip:'必殺で敵から奪ったHPの半分を回復（端数切り捨て）。'});
Object.assign(blades[14],{attack:5,spell:14,pierce:true,tip:'盾構えにも必殺がそのまま通る。'});
Object.assign(blades[15],{cost:8,spell:23,pierce:true,tip:'気力8を消費する大技。盾構えにも必殺がそのまま通る。'});
Object.assign(armors[5],{regen:1});
Object.assign(armors[15],{regen:2,flat:0});
Object.assign(armors.find(x=>x.name==='晶殻の鎧'),{spellHitKi:1});
Object.assign(blades.find(x=>x.name==='苔鉄の剣'),{attackKi:1,tip:'盾構えに当たらなかった通常攻撃で気力＋1。'});
Object.assign(blades.find(x=>x.name==='晶洞の穿槍'),{pierce:true,tip:'盾構えにも必殺がそのまま通る。'});
Object.assign(armors.find(x=>x.name==='毛皮の外套'),{max:3,chargeWallHeal:1});
Object.assign(armors.find(x=>x.name==='革の胸当て'),{max:3});
Object.assign(armors.find(x=>x.name==='灰盾の鎧'),{wallGuardKi:1});
for(const [id,armor,recipe,price] of [
 ['a16',{name:'返し棘の外套',mp:1,flat:0,charge:3,block:4,max:3,riposte:2},[[10,2],[8,2]],28],
 ['a17',{name:'晶鳴の胴鎧',mp:1,flat:3,charge:3,block:4,max:5,guardKi:1},[[18,2],[11,2]],42]
]){
 armors.push({...armor,recipe,drop:true});
 forgeRecipes.push({id,recipe,price});
}
blades.push({name:'鬼神の封剣',attack:4,spell:12,cost:3,godReward:true,cardRate:2});
armors.push({name:'鬼神の封鎧',mp:2,flat:2,charge:2,block:4,max:5,godReward:true,cardRate:2});
// Light armor keeps its utility; heavy armor trades portability for mitigation.
for(const [i,flat] of [[4,3],[8,2],[10,4],[12,2],[14,3]])armors[i].flat=flat;
// Existing equipment keeps its IDs and original drop routes.
for(const [id,effect,recipe,price] of [
 ['b11',{attackChain:3},[[1,3],[2,2]],40],
 ['b12',{finisher:5},[[7,2],[29,2]],80],
 ['a4',{lastStand:2},[[21,4],[22,3],[30,1]],58],
 ['a12',{wallGuardKi:2},[[27,3],[28,2]],90]
]){
 Object.assign(itemFor(id),effect,{recipe});
 forgeRecipes.push({id,recipe,price});
}
// New shop equipment is appended so existing equipment IDs stay stable.
blades.push(
 {name:'風渡りの刃',attack:3,spell:10,cost:3,afterCharge:3,drop:true},
 {name:'晶砕きの槌',attack:3,spell:12,cost:4,chip:7,drop:true},
 {name:'旅人の剣',spell:7,cost:3,tip:'飾り気のない、旅立ちの剣。'}
);
armors.push(
 {name:'風旅の軽衣',mp:1,flat:1,charge:2,block:4,max:4,chargeWallHeal:3,drop:true},
 {name:'星鉄の胸甲',mp:1,flat:2,charge:4,block:4,max:5,guardHeal:2,drop:true}
);
// Give authored equipment one primary path. Keep stable IDs and all existing ownership.
const dedicatedRewardGear=new Set(Object.values(dungeonRewards).flat());
const dedicatedDropGear=new Set(['b7','b9','b11','b12','b13','b15','a4','a5','a12','a14']);
const dedicatedShopGear=new Set(['a3']);
for(let j=forgeRecipes.length-1;j>=0;j--){
 const id=forgeRecipes[j].id;
 if(dedicatedRewardGear.has(id)||dedicatedDropGear.has(id)||dedicatedShopGear.has(id)){
  delete itemFor(id).recipe;forgeRecipes.splice(j,1);
 }
}
blades.push({name:'奇人の残響刀',attack:9,spell:21,cost:4,afterSpell:4,drop:true,completeBlade:true,tip:'必殺の直後に通常攻撃を重ねると残響が走る。'});
armors.push({name:'奇人の面影衣',mp:2,flat:2,charge:2,block:4,max:6,wallGuardHeal:2,drop:true});
for(const [id,recipe,price] of [
 ['b22',[[ODD_CATALOG_ID,10],[31,3],[25,2]],1200],
 ['a21',[[ODD_CATALOG_ID,12],[31,3],[26,2]],1500]
]){
 itemFor(id).recipe=recipe;
 forgeRecipes.push({id,recipe,price,odd:true});
}
// The original Gatekeeper Armor sets the reference angle; all other portraits match it.
const LEFT_FACING_ARMOR=new Set([12,21]);
const snowSpearRecipe=[[frostCatalogIds[4],1]];
blades.push({name:'雪杭の槍',attack:5,spell:12,cost:3,afterHeavyGuard:4,drop:true,recipe:snowSpearRecipe,tip:'敵の強い攻撃をまもり、次の手に踏み返そう。'});
armors.push({name:'雪踏みの外套',mp:2,flat:1,charge:2,block:4,max:6,guardHeavyHeal:2,drop:true});
forgeRecipes.push({id:'b23',recipe:snowSpearRecipe,price:48});
armors.push({name:'蝕陽の闘鎧',mp:1,flat:3,charge:3,block:4,max:6,guardKi:1,drop:true});
trail[6].lootRate=.66;
trail[9].loot='b13';trail[9].lootRate=1;
frostRoster[3][0].loot='b1';frostRoster[3][0].lootRate=.33;
frostRoster[4][0].loot='b23';frostRoster[4][0].lootRate=.08;
frostRoster[5][0].loot='b24';frostRoster[5][0].lootRate=.08;
foes[2].loot='b7';foes[2].lootRate=.08;
foes[3].loot='a22';foes[3].lootRate=.08;
foes[4].loot='a23';foes[4].lootRate=.08;
const boneCrownDragon=allMonsters.find(f=>f.name==='骸冠の竜');
if(boneCrownDragon){boneCrownDragon.loot='b15';boneCrownDragon.lootRate=.08;}
// Optional frost-pass sidegrade: trade the spear's follow-up for safer charging.
const bearCleaverRecipe=[[frostCatalogIds[5],1],[frostCatalogIds[1],2]];
blades.push({name:'氷殻の山鉈',attack:4,spell:12,cost:3,chargeCover:2,drop:true,recipe:bearCleaverRecipe,tip:'峰で身をかばい、ため中の追加ダメージを2減らす。'});
forgeRecipes.push({id:'b24',recipe:bearCleaverRecipe,price:58,after:'frost'});
// Reuse abundant early materials for handles, bindings, lining and reinforcement in later recipes.
// Rare boss materials remain the same, as do the initial craft unlocks and equipment rewards.
const forgeMaterialReuse={b8:[[1,2]],b10:[[19,3]],a10:[[11,3]],b15:[[10,2]],a15:[[9,3],[22,2]],b23:[[3,2]],b24:[[19,2]],b22:[[18,3]],a21:[[4,4]],a16:[[5,2]]};
for(const entry of forgeRecipes)if(forgeMaterialReuse[entry.id]){entry.recipe=[...entry.recipe,...forgeMaterialReuse[entry.id]];itemFor(entry.id).recipe=entry.recipe;}
const revisedForgeWeaponPrices={b5:55,b6:75,b7:100,b8:140,b10:250,b15:350,b17:140,b23:180,b24:220};
for(const recipe of forgeRecipes)if(Object.hasOwn(revisedForgeWeaponPrices,recipe.id))recipe.price=revisedForgeWeaponPrices[recipe.id];
const REDRAWN_ARMOR=new Set([0,1,2,3,4,5,6,7,8,9,10,11,13,14,15,18]);
function breakthroughMark(){return '<span class="break-medal" role="img" aria-label="限界突破済み"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2 22 12 12 22 2 12Z" fill="#472827" stroke="#ffdb8c" stroke-width="1.6"/><path d="m12 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe2a0"/><path d="m12 8 4 4-4 4-4-4z" fill="#ff9c6b"/></svg></span>'}
function gearImagePath(type,i){
 const suffix=type==='a'&&REDRAWN_ARMOR.has(i)?'?v=31':'';
 if(type==='b'&&i===STARTER_BLADE)return 'assets/weapons/traveler-sword.webp';
 if(type==='a'&&i===23)return 'assets/forge/a23.png';
 if(i<5)return spriteData.gear[i+(type==='a'?5:0)]+suffix;
 if(type==='a'&&(i===16||i===17||i===21))return 'assets/forge/a'+i+'-angled.webp';
 return 'assets/forge/'+type+i+'.webp'+suffix;
}
function gearArt(type,i,extra=''){
 const cls=(extra+(type==='a'&&LEFT_FACING_ARMOR.has(i)?' armor-face-right':'')+(type==='b'&&breakBonus(i)?' break-weapon-art':'')+(hasGodEngraving(type+i)?' god-engraved':'')).trim();
 return '<img alt="" class="'+cls+'" src="'+gearImagePath(type,i)+'">';
}
function gearFigure(type,i,name){return '<figure class="sprite-card">'+gearArt(type,i,'is-gear')+'<figcaption>'+name+'</figcaption></figure>'}
function cardName(i){return allMonsters[i].name+'のカード'}
const maxCardSlots=()=>globalThis.kijinSlotKeys?.maxSlots??3;
function cardSlots(){return Number.isInteger(progress.openedCardSlots)?Math.min(maxCardSlots(),Math.max(0,progress.openedCardSlots)):0}
function cardOwned(i){return Number.isInteger(i)&&Boolean(allMonsters[i])&&(progress.cards[i]||0)>0}
function loadoutCards(){return validCardEquipment(progress.cardEquip,cardSlots(),progress.cards).filter(i=>i>=0)}
function perkCardLabel(g,stat,fallback){
 return (g.cards||[]).filter(id=>cardRows[id]?.[1]===stat).map(id=>allMonsters[id].name).join('・')||fallback;
}
function cardBoost(ids=[]){const x={};for(const i of new Set(ids)){const [,stat,value]=cardRows[i];x[stat]=(x[stat]||0)+value}return x}
function setCard(slot,i){
 const slots=cardSlots();
 if(!Number.isInteger(slot)||slot<0||slot>=slots||(i!==-1&&!cardOwned(i)))return false;
 const old=progress.cardEquip,next=validCardEquipment(old,slots,progress.cards);
 const source=i<0?-1:next.indexOf(i);
 if(source>=0&&source!==slot)next[source]=next[slot];
 next[slot]=i;
 progress.cardEquip=next;
 if(save())return true;
 progress.cardEquip=old;return false;
}
function cardsHome(){
 if(!ownedCardCount())return '';
 const opened=cardSlots(),equipped=loadoutCards();
 return '<section class="card-slots"><div class="card-slots-head"><h3>カード装備 <small>'+equipped.length+' / '+opened+' 装備</small></h3>'+
  (opened<maxCardSlots()?'<button type="button" data-loadout-forge>枠を増やす</button>':'')+'</div>'+
  '<div class="card-altar" aria-label="カード装備枠">'+Array.from({length:maxCardSlots()},(_,i)=>{
   const key='c'+i,open=i<opened,id=open?equipCurrent(key):-1,name=!open?'未解放':id>=0?cardName(id):'空き';
   const inner='<span class="altar-art">'+(id>=0?sealedCardArt(id,'altar-card'):cardSlotSigil(open?'empty':'locked'))+
    '</span><span class="altar-name gear-plaque '+(id>=0?'seal-'+cardSealTone(allMonsters[id]):'')+'">'+(id>=0?name.replace(/のカード$/,''):name)+'</span>';
   return open?'<button type="button" data-equip-open="'+key+'" aria-haspopup="dialog" aria-label="カード '+(i+1)+' を変更：'+name+'" class="altar-tile '+(id>=0?'is-filled':'is-empty')+'">'+inner+'</button>':
    '<div class="altar-tile is-locked">'+inner+'</div>';
  }).join('')+'</div></section>';
}
function gearCardRate(type,item){return item?.godReward&&hasGodEngraving(type+(type==='b'?GOD_BLADE:GOD_ARMOR))?4:item?.cardRate||1}
function cardRateMultiplier(state){return gearCardRate('b',blades[state.b])*gearCardRate('a',armors[state.a])}
function monsterDropTable(f,multiplier=1){
 const i=allMonsters.indexOf(f),row=cardRows[i];
 return [
 {kind:'material',key:i,name:row[0],rate:f.frostBoss?1:materialRate},
 ...(f.loot&&!dedicatedShopGear.has(f.loot)?[{kind:'gear',key:f.loot,name:itemFor(f.loot).name,rate:f.lootRate??(isRare(f)?.7:isBoss(f)?.08:.25)}]:[]),
 ...(row[4]&&!dedicatedShopGear.has(row[4])?[{kind:'gear',key:row[4],name:itemFor(row[4]).name,rate:row[5],locked:row[4]==='b12'&&!dungeonClearCount('cave')}]:[]),
 {kind:'card',key:i,name:cardName(i),rate:Math.min(1,cardDropRate(f)*multiplier)}
 ];
}
function collectMonsterDrops(f,rand=Math.random,state={b:progress.weapon,a:progress.armor}){
 const items=[];
 for(const item of monsterDropTable(f,cardRateMultiplier(state))){
  const {kind,key}=item;
  const markCount=kind==='material'&&!state.endless?materialMarkCount(key):0,marked=markCount>0;
  if(kind==='card'&&!ownedCardCount())continue;
  if(item.locked||rand()>=(marked?1:item.rate)||kind==='gear'&&progress.loot[key])continue;
  const qty=1+markCount;
  if(kind==='material')progress.materials[key]=Math.min(1000000000,(progress.materials[key]||0)+qty);
  if(marked)delete progress.materialMarks[key];
  const duplicate=kind==='card'&&cardOwned(key);
  const shards=kind==='card'&&duplicate?1:0;
  if(shards)progress.cardShards=Math.min(1000000000,progress.cardShards+shards);
  if(kind==='card')progress.cards[key]=1;
  if(kind==='gear')progress.loot[key]=true;
  const record=kind+':'+key;progress.dropSeen[record]=true;
  items.push({...item,qty,marked,duplicate,shards});
 }
 const bonus=state.wild&&!state.endless?(state.perks?.materialExtra||0):0;
 const material=bonus&&items.find(item=>item.kind==='material');
 if(material&&rand()<bonus/100){
  material.qty++;material.cardBonus=true;
  progress.materials[material.key]=Math.min(1000000000,(progress.materials[material.key]||0)+1);
 }
 return items;
}
function dropWasSeen(item){
 return Boolean(progress.dropSeen[item.kind+':'+item.key]||(item.kind==='card'&&cardOwned(item.key))||
 (item.kind==='gear'&&progress.loot[item.key]&&!itemFor(item.key).recipe));
}
function dropDetails(f){
 return f?'<div class="drop-panel"><h3>ドロップアイテム</h3><ul>' +monsterDropTable(f).map(item=>'<li><span>'+item.name+'</span> <small>'+({material:'素材',gear:'装備',card:'カード'}[item.kind])+' ・ '+(item.kind==='gear'&&progress.loot[item.key]?'入手済み・再ドロップなし':(item.locked?'洞窟クリア後に解放':item.kind==='card'&&!ownedCardCount()?'森の初クリア後、工房で解放':(item.kind==='card'?'基本 ':'')+percent.format(item.rate))+' ・ '+(item.kind==='gear'?'未入手・初回のみ':dropWasSeen(item)?'入手済み':'未入手'))+'</small></li>').join('')+'</ul></div>':'';
}
// The categories follow stable material/drop IDs, not display names.
const materialArtKinds=Object.freeze([
 'metal','bone','metal','plant','fur','bone','stone','dust','slime','fur','plant',
 'shell','fur','bone','fur','crystal','crystal','plant','crystal','metal','shell','bone',
 'bone','ember','bone','coin','bone','shell','coin','stone','ember','bone','shell',
 'fur','bone','fur','bone','bone','fur','fur','shell','metal'
]);
function materialRewardArt(key){
 const kind=materialArtKinds[key]||'stone';
 return '<img class="battle-loot-material" src="assets/materials/'+kind+'.svg" alt="" width="34" height="34">';
}
function dropResult(state=g){
 if(!state)return '';
 const gear=[...blades.map((entry,i)=>[entry.name,'b'+i]),...armors.map((entry,i)=>[entry.name,'a'+i])];
 const rewards=typeof state.gearReward==='string'?state.gearReward.split('・').map(name=>({kind:'gear',name,key:gear.find(x=>x[0]===name)?.[1],clearReward:true})):[];
 const items=[...rewards,...(state.drops||[])];
 if(!items.length)return '';
 return '<section class="drop-panel battle-loot" aria-label="戦利品"><h3>戦利品</h3><ul>'+items.map(x=>{
  if(x.kind==='slotKey')return keyDropResult(x);
  const image=x.kind==='rumor'?rumorArt(x.rumorForm,'battle-loot-material'):x.kind==='card'&&allMonsters[x.key]?sealedCardArt(x.key,'battle-loot-card'):
   x.kind==='gear'&&typeof x.key==='string'&&/^[ab]\d+$/.test(x.key)&&itemFor(x.key)?gearArt(x.key[0],Number(x.key.slice(1)),'battle-loot-gear'):materialRewardArt(x.key);
  const note=x.clearReward?'攻略報酬':x.shards?'重複：カードの欠片 ＋'+x.shards:x.duplicate?'重複：'+x.salvage+' G に換金':x.kind==='gear'?'装備':x.kind==='card'?'カード':x.kind==='rumor'?'うわさの断片':'素材'+(x.marked?' ・ 素材の目印':'')+(x.cardBonus?' ・ 骨羽の鴉':'');
  return '<li><span class="battle-loot-art" aria-hidden="true">'+image+'</span><span class="battle-loot-label"><strong>'+x.name+(x.kind==='material'?' ×'+(x.qty||1):'')+'</strong><small>'+note+'</small></span></li>';
 }).join('')+'</ul></section>';
}
function hasForgeMaterials(entry){return entry.recipe.every(([i,n])=>(progress.materials[i]||0)>=n)}
const forgeRecipeZoneOrder={forest:0,cave:1,frost:2,underworld:3};
function forgeRecipeZone(entry){
 return entry?.recipe.map(([i])=>monsterSections.find(([,ids,zone])=>ids.includes(i)&&Object.hasOwn(forgeRecipeZoneOrder,zone))?.[2])
  .filter(Boolean).sort((a,b)=>forgeRecipeZoneOrder[a]-forgeRecipeZoneOrder[b]).at(-1)||null;
}
function forgeUnlockLabel(entry){
 if(entry?.odd)return 'ラウルに勝利で解放';
 if(entry?.after)return dungeonById[entry.after].name+'クリアで解放';
 const zone=forgeRecipeZone(entry);
 return zone?dungeonById[zone].name+'解放後':'初期解放';
}
const forgeRecipeVisible=entry=>Boolean(entry&&(progress.loot[entry.id]||((!entry.odd||progress.best[ODD_DUEL])&&
  (entry.after?dungeonClearCount(entry.after)>0:!forgeRecipeZone(entry)||dungeonOpen(dungeonById[forgeRecipeZone(entry)])))));
function canForge(entry){return Boolean(forgeRecipeVisible(entry)&&!progress.loot[entry.id]&&progress.gold>=entry.price&&hasForgeMaterials(entry))}
function forge(id){
 const entry=forgeRecipes.find(x=>x.id===id);
 if(!canForge(entry))return false;
 const gold=progress.gold,oldLoot=progress.loot,oldMaterials=progress.materials;
 progress.materials={...oldMaterials};
 for(const [i,n] of entry.recipe)progress.materials[i]-=n;
 progress.gold-=entry.price;
 progress.loot={...oldLoot,[id]:true};
 if(save())return true;
 progress.gold=gold;progress.loot=oldLoot;progress.materials=oldMaterials;return false;
}
const slotUnlocks=[{price:150},{keySlot:2},{keySlot:3},{keySlot:4,afterEnding:true}];
const canUseSlotCost=cost=>!cost.afterEnding||Boolean(progress.best[FINAL_DUEL]&&progress.story?.ending==='seen');
function ownedCardCount(){return allMonsters.filter((_,i)=>cardOwned(i)).length}
function slotRequirements(cost){
 if(cost.price)return [['所持金（G）',progress.gold,cost.price]];
 const group=globalThis.kijinSlotKeys.config[cost.keySlot];
 return [[group.label,globalThis.kijinSlotKeys.count(progress,cost.keySlot),group.keys.length]];
}
function canOpenSlot(){
 const cost=slotUnlocks[cardSlots()];
 return Boolean(ownedCardCount()>0&&cost&&canUseSlotCost(cost)&&(cost.price?progress.gold>=cost.price:globalThis.kijinSlotKeys.ready(progress,cost.keySlot)));
}
function openSlot(){
 if(!canOpenSlot())return false;
 const cost=slotUnlocks[cardSlots()];
 const oldSlots=cardSlots(),gold=progress.gold,keys=progress.slotKeys;
 if(cost.price)progress.gold-=cost.price;
 else if(!globalThis.kijinSlotKeys.consume(progress,cost.keySlot))return false;
 progress.openedCardSlots=oldSlots+1;
 if(save())return true;
 progress.gold=gold;progress.openedCardSlots=oldSlots;progress.slotKeys=keys;return false;
}
function keyDropResult(drop){
 const name=drop.name.replace('硝石','晶石');
 const id=drop.keyId??Object.values(globalThis.kijinSlotKeys.config).flatMap(g=>g.keys).find(k=>k.name===name)?.id;
 return '<li class="gold slot-key-drop">'+slotKeyIcon(id)+'<span><strong>'+name+'</strong><small>カード枠の鍵 ・ 工房 → カード枠</small></span></li>';
}
function extraSlotKeys(current){
 const state=globalThis.kijinSlotKeys.normalize(progress.slotKeys,cardSlots());
 const keys=Object.entries(globalThis.kijinSlotKeys.config).flatMap(([slot,group])=>Number(slot)===current?[]:group.keys.filter(key=>state.held[key.id]));
 return keys.length?'<section class="slot-key-stock"><h4>持っている鍵</h4><ul class="slot-forge-checks slot-key-list">'+keys.map(key=>'<li class="key-owned">'+slotKeyIcon(key.id)+'<span>'+key.name+'</span><strong>入手済み</strong></li>').join('')+'</ul></section>':'';
}
function slotKeyIcon(id){
 const entry=globalThis.kijinSlotKeys?.keyFor.get(id);
 return '<img alt="" class="slot-key-icon'+(entry?(entry.art?' is-frost-key frost-key-'+id:''):' is-mystery')+'" width="44" height="44" src="assets/keys/'+(entry?.art??entry?.id??7)+'.webp">';
}
function slotForgeArt(){
 return '<ol class="slot-forge-grid" aria-label="カード装備枠">'+slotUnlocks.map((_,index)=>{
  const opened=index<cardSlots(),next=index===cardSlots(),state=opened?'解放済み':next?'次に解放':'未解放';
  return '<li class="slot-forge-tile '+(opened?'is-open':next?'is-next':'is-locked')+'"'+(next?' aria-current="step"':'')+'>'+
   '<div class="slot-forge-art">'+cardSlotSigil(opened?'open':'locked')+'</div><strong>第'+(index+1)+'枠</strong><small>'+state+'</small></li>';
 }).join('')+'</ol>';
}
function cardSlotSigil(state){
 return '<svg class="slot-sigil" viewBox="0 0 64 80" aria-hidden="true" focusable="false">'+
 '<rect x="7" y="4" width="50" height="72" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>'+
 '<path d="M21 10h22l8 8v44l-8 8H21l-8-8V18Z" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".55"/>'+
 '<path d="M32 17 47 40 32 63 17 40Z" fill="none" stroke="currentColor" stroke-opacity=".48"/>'+
 '<circle cx="32" cy="40" r="12" fill="currentColor" fill-opacity=".18"/>'+
 (state==='open'?'<path d="m25 40 5 5 10-11" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/>':
 state==='locked'?'<rect x="25" y="38" width="14" height="10" rx="2" fill="currentColor"/><path d="M28 38v-4a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2"/>':
 '<path d="M26 40h12m-6-6v12" stroke="currentColor" stroke-opacity=".84" stroke-linecap="round" stroke-width="1.6"/>')+'</svg>';
}
function slotsForge(){
 if(!ownedCardCount())return '';
 const i=cardSlots(),cost=slotUnlocks[i];
 const head='<section class="slot-forge"><h3>カード枠の拡張 <small>'+i+' / '+maxCardSlots()+' 枠解放</small></h3>'+slotForgeArt()+extraSlotKeys(cost?.keySlot);
 if(!cost)return head+'<p class="gold">すべての枠を解放済み。</p></section>';
 if(!canUseSlotCost(cost))return head+'<p class="gold">第4枠は本編の終幕を見たあとに解放できる。</p></section>';
 const [label,cur,need]=slotRequirements(cost)[0];
 const end='<button type="button" data-slot-expand '+(canOpenSlot()?'':'disabled')+'>'+(cost.price?'150 Gで解放':'鍵を使って解放')+'</button></div></section>';
 const intro=head+'<div class="slot-forge-terms"><h4>第'+(i+1)+'枠を開ける</h4>';
 if(cost.price)return intro+'<div class="slot-forge-price"><span>費用 <strong>'+need+' G</strong></span><small'+(cur<need?' class="gold"':'')+'>所持 '+goldText()+(cur<need?' ・ 資金不足':'')+'</small></div>'+end;
 const group=globalThis.kijinSlotKeys.config[cost.keySlot], state=globalThis.kijinSlotKeys.normalize(progress.slotKeys,cardSlots());
 return intro+'<p class="gold slot-key-count">'+label+' <strong>'+cur+' / '+need+'</strong></p>'+
 '<ul class="slot-forge-checks slot-key-list" aria-label="鍵の入手状況">'+group.keys.map(key=>{
  const got=state.held[key.id]===true,known=got||progress.trailSeen[key.id]||progress.trailWins[key.id];
  return '<li class="'+(got?'key-owned':'')+'">'+slotKeyIcon(known?key.id:undefined)+'<span>'+(known?key.name:'未遭遇のボスが持つ鍵')+'</span><strong>'+(got?'入手済み':'未入手')+'</strong></li>';
 }).join('')+'</ul><p class="muted">'+group.region+'のボスが1体につき1種類の鍵を持つ。冥界クリア後は討伐遠征でも狙える。'+
 '</p><small>鍵だけを使用。お金・カード・素材は減らない。</small>'+end;
}
function roomArt(id,cls){
 return '<img class="'+cls+'" src="'+(id==='corridor'?'assets/story/finale/scar.webp':id==='arena'?'assets/locations/gate-square.webp':id==='forest-hut'?'assets/locations/forest-hut.jpg':'assets/locations/'+id+'.webp')+'" alt="" width="720" height="230">';
}
function lockGlyph(){
 return '<svg class="lock-glyph" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false"><rect x="5" y="10" width="14" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/></svg>';
}
function roomButton(id,title,detail,action=id,locked=false){
 return '<button type="button" data-'+action+(locked?' class="room-locked"':'')+'>'+roomArt(id,'room-thumb')+
  (locked?'<span class="room-lock">'+lockGlyph()+'</span>':'')+'<span class="room-caption"><strong>'+title+'</strong><small>'+(locked?'未開放':detail)+'</small></span></button>';
}
const forgeTabs={b:'武器',a:'防具',supplies:'道具作成',slots:'カード枠',exchange:'カード交換',limit:'限界突破'};
const regularBreakOpen=()=>Boolean(progress.best[ODD_DUEL]);
const godEngravingOpen=()=>Boolean(progress.best[FINAL_DUEL]);
const forgeTabOpen=tab=>tab==='slots'?Boolean(ownedCardCount()):tab==='exchange'?Boolean(ownedCardCount()||progress.cardShards):tab==='limit'?godEngravingOpen()||regularBreakOpen():true;
let forgeTab='b';
function forgeFlags(entry){
 if(progress.loot[entry.id])return '入手済み';
 const gold=progress.gold>=entry.price,materials=hasForgeMaterials(entry);
 return gold?(materials?'作成可':'素材不足'):(materials?'資金不足':'資金・素材不足');
}
// Each upgraded weapon has consumed exactly one seal, including in existing saves.
const breakSealsEarned=p=>p.breakSeals+Object.values(p.breakthroughs).filter(v=>v===true).length;
const breakSealRate=earned=>Math.max(.01,2**(-earned));
function rollBreakSeal(state,rand=Math.random){
 const rate=breakSealRate(breakSealsEarned(progress));
 progress.oddWins=Math.min(1000000000,progress.oddWins+1);
 state.breakRoll=rate;state.breakAward=rate===1||rand()<rate;
 if(state.breakAward)progress.breakSeals=Math.min(1000000000,progress.breakSeals+1);
}
function breakAllowed(i){return i!==GOD_BLADE&&i!==ODD_BLADE}
function breakWeapon(i){
 if(!regularBreakOpen()||!Number.isInteger(i)||!eligibleBlade(i)||!breakAllowed(i)||breakBonus(i)||!progress.breakSeals)return false;
 progress.breakthroughs[i]=true;progress.breakSeals--;save();return true;
}
function breakTileContent(i){
 const done=breakBonus(i);
 return '<span class="forge-break-art">'+gearArt('b',i,'forge-icon')+(done?breakthroughMark():'')+'</span>'+
  '<span class="forge-tile-text"><strong>'+blades[i].name+'</strong><small class="forge-break-status">'+(done?(!breakAllowed(i)?'旧仕様で突破済み':'突破済み'):!breakAllowed(i)?'限界突破不可':progress.breakSeals?'強化可能':'印が必要')+'</small></span>';
}
function breakList(){
 const regular=regularBreakOpen()?'<section><h3>武器</h3><p class="muted">対象の武器を各1回だけ強化。通常攻撃＋'+BREAK_ATTACK+'、必殺攻撃＋'+BREAK_SPELL+'。1本につき限界突破の印を1個使う。</p><p class="gold" data-break-stock>限界突破の印 '+progress.breakSeals+' 個</p><div class="forge-list">'+
 weaponCatalogIds().map(i=>i!==GOD_BLADE&&eligibleBlade(i)?'<button class="forge-tile forge-break-tile'+(breakBonus(i)?' is-broken':'')+'" data-break-preview="'+i+'" aria-haspopup="dialog">'+breakTileContent(i)+'</button>':'').join('')+'</div></section>':'';
 return (godEngravingOpen()?engravingList():'')+regular;
}
function showBreakDetail(i,notice=''){
 const dialog=root.querySelector('#forge-detail');
 if(!dialog||!regularBreakOpen()||i===GOD_BLADE||!eligibleBlade(i))return;
 const weapon=effectiveWeapon(i),done=breakBonus(i);
 dialog.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button>'+gearArt('b',i,'catalog-large-art')+
 '<h3 id="forge-detail-title">'+weapon.name+'</h3>'+gearStats('b',weapon)+
 '<p class="gold" role="status">'+notice+'</p>'+(done?'<p>'+(!breakAllowed(i)?'旧仕様の強化は維持されます。':'限界突破済み')+'</p>':!breakAllowed(i)?'<p>奇人の残響刀は作成時点で完成品です。限界突破できません。</p>':'<p>通常攻撃 '+weaponAttack(weapon)+' → '+(weaponAttack(weapon)+BREAK_ATTACK)+'<br>必殺攻撃 '+weaponSpell(weapon)+' → '+weaponSpell({...weapon,attack:(weapon.attack||0)+BREAK_ATTACK,spell:weapon.spell+BREAK_SPELL})+'</p><button data-break-weapon="'+i+'" '+(progress.breakSeals?'':'disabled')+'>'+(progress.breakSeals?'印を1個使って限界突破':'限界突破の印が必要')+'</button>');
 if(!dialog.open)dialog.showModal();else dialog.querySelector('[data-forge-close]')?.focus({preventScroll:true});
}
const cardShardCosts={common:5,uncommon:8,rare:12,boss:18,legend:25};
const exchangeCardVisible=i=>Number.isInteger(i)&&Boolean(allMonsters[i])&&huntSeen(allMonsters[i]);
const exchangeCost=i=>cardShardCosts[cardRank(allMonsters[i])];
const canExchangeCard=i=>forgeTabOpen('exchange')&&exchangeCardVisible(i)&&!cardOwned(i)&&progress.cardShards>=exchangeCost(i);
function exchangeCard(i){
 if(!canExchangeCard(i))return false;
 progress.cardShards-=exchangeCost(i);
 progress.cards[i]=1;save();return true;
}
const exchangeLabel=i=>cardOwned(i)?'✓ 入手済み':'欠片 '+exchangeCost(i)+'個';
function cardExchangeList(){
 const groups=cardCatalogSections().map(([section,ids])=>{
  const found=regionalCardIds(ids).filter(exchangeCardVisible);
  if(!found.length)return '';
  return '<section class="catalog-group"><h3 class="catalog-section">'+section+'</h3><div class="forge-list">'+found.map(i=>{
   const rank=cardRank(allMonsters[i]);
   return '<button type="button" class="forge-tile'+(cardOwned(i)?' is-owned':'')+'" data-card-exchange-preview="'+i+'" aria-haspopup="dialog">'+sealedCardArt(i,'forge-icon')+
   '<span class="forge-tile-text"><strong>'+cardName(i)+'</strong><small>'+cardRankNames[rank]+' ・ 欠片 '+cardShardCosts[rank]+'個</small><small data-exchange-state class="'+(canExchangeCard(i)?'ready':'')+'">'+exchangeLabel(i)+'</small></span></button>';
  }).join('')+'</div></section>';
 }).join('');
 return '<p class="muted">重複カード1枚が欠片1個になる。遭遇済みの敵の未所持カードと交換できる。</p><p class="gold" data-shard-stock>カードの欠片 '+progress.cardShards+' 個</p>'+
  (groups||'<p class="muted">まだ遭遇した敵がいない。</p>');
}
function showCardExchange(i,notice=''){
 const box=root.querySelector('#forge-detail');
 if(!box||!forgeTabOpen('exchange')||!exchangeCardVisible(i))return;
 const owned=cardOwned(i),cost=exchangeCost(i);
 box.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button>'+
 sealedCardArt(i,'catalog-large-art')+'<p class="kicker">'+cardRankNames[cardRank(allMonsters[i])]+'</p><h3 id="forge-detail-title">'+cardName(i)+'</h3><p>'+cardRows[i][3]+'</p>'+
 '<p>カードの欠片：所持 '+progress.cardShards+'個'+(owned?'':' ／ 必要 '+cost+'個')+'</p><p class="gold" role="status">'+notice+'</p>'+
 (owned?'<p>入手済み</p>':'<button type="button" data-card-exchange="'+i+'" '+(canExchangeCard(i)?'':'disabled')+'>'+(canExchangeCard(i)?'欠片 '+cost+'個で交換':'欠片が足りない')+'</button>');
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
}
function forgeList(){
 if(forgeTab==='exchange')return cardExchangeList();
 if(forgeTab==='slots')return slotsForge();
 if(forgeTab==='limit')return breakList();
 if(forgeTab==='supplies')return craftSupplyList();
 const order=forgeTab==='b'?weaponCatalogIds():armorCatalogIds();
 const byId=new Map(forgeRecipes.filter(e=>e.id.startsWith(forgeTab)&&forgeRecipeVisible(e)).map(e=>[Number(e.id.slice(1)),e]));
 return '<div class="forge-list">'+order.filter(i=>byId.has(i)).map(i=>byId.get(i)).map(e=>{
  const item=itemFor(e.id),status=forgeFlags(e),owned=Boolean(progress.loot[e.id]);
  return '<button type="button" class="forge-tile'+(owned?' is-owned':'')+'" data-forge-detail="'+e.id+'" aria-haspopup="dialog">'+
    gearArt(e.id[0],Number(e.id.slice(1)),'forge-icon')+
    '<span class="forge-tile-text"><strong>'+item.name+'</strong><span><small data-forge-price '+(owned?'hidden':'')+'>'+e.price+' G</small> <small data-forge-state class="'+(status==='作成可'?'ready':'')+'">'+(owned?'✓ ':'')+status+'</small></span></span></button>';
 }).join('')+'</div>';
}
const supplyRecipe=(label,ids,qty,extra={})=>({label,alternatives:{...Object.fromEntries(ids.map(i=>[i,qty])),...extra}});
// Each material belongs to at most one consumable recipe; equipment uses stay independent.
const supplyRecipes={
 heal:supplyRecipe('指定のコモン素材',[0,3,8,9,21],3),
 ki:supplyRecipe('指定のコモン素材',[4,11,18,22],4),
 mark:supplyRecipe('指定のアンコモン素材',[1,2,6,19,27,41],3),
 incense:supplyRecipe('指定のアンコモン素材',[5,10,12,13,23,24],3),
 talisman:supplyRecipe('指定のレア素材・蝕陽の徽章',[7,14,29,30],4,{28:2}),
 frostSalve:supplyRecipe('霜の峠の素材',frostCatalogIds,2,{[frostCatalogIds[3]]:1})
};
const supplyFor=id=>Object.hasOwn(supplyRecipes,id)?goods.find(x=>x.id===id):null;
function supplyMaterialQuantity(id,i){
 const recipe=supplyRecipes[id],f=allMonsters[i];
 if(!supplyFor(id)||!Number.isInteger(i)||!f)return 0;
 return recipe.alternatives[i]??0;
}
const supplyMaterialFits=(id,i)=>supplyMaterialQuantity(id,i)>0;
const supplyUnlocked=id=>Boolean(supplyFor(id)&&(id==='heal'||id==='ki'?dungeonClearCount('forest'):id==='frostSalve'?(dungeonClearCount('frost')||frostTrailIds.some(i=>progress.trailSeen[i]||progress.trailWins[i])):shopVisible(supplyFor(id))));
function canCraftSupply(id,i){
 const item=supplyFor(id);
 return Boolean(supplyUnlocked(id)&&supplyMaterialFits(id,i)&&shopOwned(item)<item.max&&(progress.materials[i]||0)>=supplyMaterialQuantity(id,i));
}
function craftSupply(id,i){
 if(!canCraftSupply(id,i))return false;
 progress.materials[i]-=supplyMaterialQuantity(id,i);
 progress.supplies[id]++;save();return true;
}
function supplyArt(id){return '<img class="supply-icon '+id+'" src="assets/items/'+id+'.svg" alt="" width="48" height="48">'}
function craftSupplyList(){
 return '<p class="muted">使う素材を1種類選んで作る。お金は不要。所持上限は道具屋と共通。</p><div class="forge-list">'+Object.keys(supplyRecipes).map(id=>{
  const item=supplyFor(id);
  return '<button type="button" class="forge-tile" data-supply-recipe="'+id+'" '+(supplyUnlocked(id)?'':'disabled')+'>'+supplyArt(id)+'<span class="forge-tile-text"><strong>'+item.name+'</strong><small>'+(supplyUnlocked(id)?'所持 '+shopOwned(item)+' / '+item.max:(id==='frostSalve'?'峠の探索で解放':({heal:'森',ki:'森',mark:'森',incense:'洞窟',talisman:'冥界'}[id])+'クリアで解放'))+'</small></span></button>';
 }).join('')+'</div>';
}
function showSupplyRecipe(id,notice=''){
 const box=root.querySelector('#forge-detail'),item=supplyFor(id);
 if(!box||!supplyUnlocked(id))return false;
 const recipe=supplyRecipes[id],choices=allMonsters.flatMap((_,i)=>supplyMaterialFits(id,i)&&(progress.materials[i]>0||huntSeen(allMonsters[i]))?[i]:[]);
 box.innerHTML='<button data-forge-close aria-label="閉じる" autofocus>✕</button>'+supplyArt(id)+'<h3 id="forge-detail-title">'+item.name+'</h3><p>'+supplyDescription(item)+'</p>'+
 '<p>'+recipe.label+'から1種類選ぶ。所持 '+shopOwned(item)+' / '+item.max+'</p><p class="gold" role="status">'+notice+'</p>'+
 (choices.length?'<div class="stack">'+choices.map(i=>'<button type="button" class="challenge" data-craft-supply="'+id+'" data-craft-material="'+i+'" '+(canCraftSupply(id,i)?'':'disabled')+'><span>'+cardRows[i][0]+' × '+supplyMaterialQuantity(id,i)+' で作る</span><small>残り '+(progress.materials[i]||0)+'個</small></button>').join('')+'</div>':'<p class="muted">対象の素材がまだ見つかっていない。</p>');
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
 return true;
}
const godMaterialId=31;
const godEngravingGear=['b18','a18'];
function hasGodEngraving(id){return progress.godEngravings?.[id]===true&&godEngravingGear.includes(id)}
function canEngraveGodGear(id){return godEngravingOpen()&&godEngravingGear.includes(id)&&!hasGodEngraving(id)&&(progress.materials[godMaterialId]||0)>=3}
function engraveGodGear(id){
 if(!canEngraveGodGear(id))return false;
 const qty=progress.materials[godMaterialId],prior=progress.godEngravings;
 progress.materials[godMaterialId]=qty-3;progress.godEngravings={...prior,[id]:true};
 if(!save()){progress.materials[godMaterialId]=qty;progress.godEngravings=prior;return false}
 return true;
}
function engravingList(){
 return '<section><h3>鬼神装備</h3><p class="gold">鬼神の角片 '+(progress.materials[godMaterialId]||0)+' 個</p><div class="forge-list">'+godEngravingGear.map(id=>
  '<button type="button" class="forge-tile'+(hasGodEngraving(id)?' is-broken':'')+'" data-engrave-preview="'+id+'" aria-haspopup="dialog">'+gearArt(id[0],18,'forge-icon')+'<span class="forge-tile-text"><strong>'+itemFor(id).name+'</strong><small>'+(hasGodEngraving(id)?'刻印済み ・ カード率 ×4':'カード率 ×2 → ×4</small><small>角片 ×3')+'</small></span></button>').join('')+'</div></section>';
}
function showEngraving(id,notice=''){
 const box=root.querySelector('#forge-detail');
 if(!box||!godEngravingOpen()||!godEngravingGear.includes(id))return false;
 const done=hasGodEngraving(id),isSword=id==='b18';
 const perk=!isSword?'防御力と最大HPは変わらない。':breakBonus(GOD_BLADE)?'旧仕様の限界突破済みのため、刻印による攻撃強化は重複しない。':'通常攻撃＋'+GOD_ENGRAVE_ATTACK+'、必殺攻撃＋'+GOD_ENGRAVE_SPELL+'。';
 box.innerHTML='<button data-forge-close aria-label="閉じる" autofocus>✕</button>'+gearArt(id[0],18,'catalog-large-art')+'<h3 id="forge-detail-title">'+itemFor(id).name+'：鬼神の刻印</h3>'+
 '<p>'+(id[0]==='b'?'こうげき・必殺':'まもり')+'のとき、鬼神の刻印が発光する。'+perk+'</p><p class="gold">カードドロップ率 '+(done?'×4（解放済み）':'×2 → ×4')+'</p>'+gearStats(id[0],isSword?effectiveWeapon(GOD_BLADE):armors[GOD_ARMOR])+'<p>鬼神の角片 '+(progress.materials[godMaterialId]||0)+' / 3</p><p class="gold" role="status">'+notice+'</p>'+
 '<button data-engrave-gear="'+id+'" '+(canEngraveGodGear(id)?'':'disabled')+'>'+(done?'刻印済み':'角片を3個使って刻印')+'</button>';
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
 return true;
}
function dropLocation(f){
 const room=dungeonForEnemy(f);
 return room?room.name+'・'+(isBoss(f)?'最奥のボス':isRare(f)?'レア遭遇':'道中'):wild.includes(f)?'遠征・探索':duelPlaceName(foes.indexOf(f));
}
function sourceEnemy(f){return huntSeen(f)?f.name:'未遭遇の敵'}
function materialSource(i,n=null){
 const f=allMonsters[i],name=cardRows[i][0],qty=progress.materials[i]||0;
 return '<details class="game-explain material-source"><summary>'+name+(n===null?' ×'+qty:' '+qty+' / '+n)+'</summary>'+
 '<p>入手：'+dropLocation(f)+' ／ '+sourceEnemy(f)+'</p>'+
 (huntSeen(f)&&canHunt(i)?'<small>冥界クリア後の「指名遠征」で狙える。</small>':'')+'</details>';
}
function gearSources(type,i){
 const id=type+i,item=itemFor(id),rows=[];
 if(id==='b'+STARTER_BLADE||id==='a0')rows.push('初期装備');
 else if(id==='b0')rows.push('門前広場の番兵に初勝利');
 else if(id==='b16')rows.push('霜の峠の見張り小屋でシグルに初勝利');
 else if(item.godReward)rows.push('渡り門の前で初勝利');
 else if(type==='a'&&!item.drop&&item.level)rows.push('Lv.'+item.level+(i===2?' ＋ 森クリア':'')+'で解放');
 for(const [zone,keys] of Object.entries(dungeonRewards))if(keys.includes(id))rows.push(dungeonById[zone].name+'の初クリア');
 const recipe=forgeRecipes.find(r=>r.id===id);
 if(recipe)rows.push('工房で作成（'+forgeUnlockLabel(recipe)+'）');
 const shop=goods.find(q=>q.gear&&q.id===id);
 if(shop){const zone=shop.trailUnlock||(shop.cave?'cave':null);rows.push('道具屋で購入（'+(zone?dungeonById[zone].name+'クリアで解放':'初期解放')+'）');}
 for(const f of allMonsters){
  if(f===foes[ODD_DUEL]&&!huntSeen(f))continue;
  const route=monsterDropTable(f).find(x=>x.kind==='gear'&&x.key===id);
  if(route)rows.push('ドロップ：'+dropLocation(f)+' ／ '+sourceEnemy(f)+(route.locked?'（洞窟クリアで解放）':''));
 }
 return rows.length?'<details class="game-explain"><summary>入手先</summary><ul>'+[...new Set(rows)].map(row=>'<li>'+row+'</li>').join('')+'</ul></details>':'';
}
function ownedMaterialIds(){
 return cardRows.flatMap((_,i)=>(progress.materials[i]||0)>0&&(i!==ODD_CATALOG_ID||progress.duelSeen[ODD_DUEL]||progress.best[ODD_DUEL])?[i]:[]);
}
function materialBagGroups(){
 const remaining=new Set(ownedMaterialIds()),groups=[];
 for(const [label,ids] of [...monsterSections,['狭間',[ODD_CATALOG_ID]]]){
  const owned=regionalMonsterIds(ids).filter(i=>remaining.delete(i));
  if(owned.length)groups.push([label,owned]);
 }
 if(remaining.size)groups.push(['その他',[...remaining]]);
 return groups;
}
function materialBagCount(){return '所持 '+ownedMaterialIds().length+'種'}
function materialBagEntry(){
 return '<button type="button" class="material-bag-entry" data-material-bag-open aria-haspopup="dialog"><span class="material-bag-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M11 5h10l-3 7c6 3 10 9 10 14 0 3-24 3-24 0 0-5 4-11 10-14L11 5Z" fill="#57402f"/><path d="M11 12h10M13 14l-2 6m8-6 2 6M15 7l1 4m1 9h3"/></svg></span><strong>素材袋</strong><small data-material-bag-stock>'+materialBagCount()+'</small><span aria-hidden="true">›</span></button>';
}
function materialList(){
 const groups=materialBagGroups();
 return groups.length?groups.map(([label,ids])=>'<section class="material-bag-zone"><h4>'+label+'</h4><div class="material-bag-grid">'+ids.map(i=>'<button type="button" class="material-bag-tile" data-material-bag-item="'+i+'">'+
  '<span class="material-bag-art">'+materialRewardArt(i)+'<span class="material-bag-qty">×'+progress.materials[i]+'</span></span><strong>'+cardRows[i][0]+'</strong></button>').join('')+'</div></section>').join(''):'<p class="material-bag-empty">まだ素材を持っていない。</p>';
}
function materialBagUses(i){
 const gear=forgeRecipes.filter(entry=>forgeRecipeVisible(entry)&&entry.recipe.some(([material])=>material===i)).map(entry=>({name:itemFor(entry.id).name,art:gearArt(entry.id[0],Number(entry.id.slice(1)))}));
 const consumables=Object.keys(supplyRecipes).filter(id=>supplyUnlocked(id)&&supplyMaterialFits(id,i)).map(id=>({name:supplyFor(id).name,art:supplyArt(id)}));
 if(i===godMaterialId&&godEngravingOpen())gear.push({name:'鬼神装備の限界突破',art:gearArt('b',18)});
 return [...gear,...consumables];
}
function materialBagDetail(i){
 const f=allMonsters[i],name=cardRows[i][0],known=huntSeen(f),uses=materialBagUses(i);
 return '<div class="material-bag-detail-hero"><span class="material-bag-art">'+materialRewardArt(i)+'</span><div><h3>'+name+'</h3><span class="gold">所持 '+progress.materials[i]+'個</span></div></div>'+
  '<h4 class="material-bag-label">入手先</h4><div class="material-bag-source">'+(known?art('figures',enemySprites[f.name]):'')+'<div><strong>'+sourceEnemy(f)+'</strong><small>'+dropLocation(f)+'</small>'+(known&&canHunt(i)?'<small>指名遠征で狙える</small>':'')+'</div></div>'+
  '<h4 class="material-bag-label">作成に使えるもの</h4>'+(uses.length?'<div class="material-bag-grid material-bag-uses">'+uses.map(x=>'<div class="material-bag-tile">'+
  '<span class="material-bag-art">'+x.art+'</span><strong>'+x.name+'</strong></div>').join('')+'</div>':'<p class="muted">現在使えるレシピなし</p>');
}
let bagListScroll=0,bagSelected=null;
function showMaterialBag(i=null,back=false){
 const dialog=root.querySelector('#material-bag-dialog');
 if(!dialog||(i!==null&&(!Number.isInteger(i)||!ownedMaterialIds().includes(i))))return false;
 const previous=dialog.querySelector('.material-bag-scroll');
 if(i!==null){bagListScroll=previous?.scrollTop||0;bagSelected=i}
 else if(!back){bagListScroll=0;bagSelected=null}
 dialog.innerHTML='<header class="material-bag-head">'+(i!==null?'<button type="button" data-material-bag-back aria-label="素材袋の一覧へ">← 一覧</button>':'')+
  '<div><h3 id="material-bag-title">素材袋</h3><small>'+materialBagCount()+'</small></div><button type="button" data-material-bag-close aria-label="閉じる">×</button></header><div class="material-bag-scroll">'+(i===null?materialList():materialBagDetail(i))+'</div>';
 if(!dialog.open)dialog.showModal();
 const scroll=dialog.querySelector('.material-bag-scroll');if(scroll)scroll.scrollTop=back?bagListScroll:0;
 const focus=back&&bagSelected!==null?dialog.querySelector('[data-material-bag-item="'+bagSelected+'"]'):dialog.querySelector(i===null?'[data-material-bag-close]':'[data-material-bag-back]');
 focus?.focus({preventScroll:true});
 return true;
}
function showForge(fromLoadout=false){
 if(dungeonClearCount('forest')&&forestTalkSeen()){
  if(!forestForgeSeen()){showForestCard();return}
  if(forestCardPending()){showForestCardReward();return}
 }
 if(!forgeTabOpen(forgeTab))forgeTab='b';
 root.innerHTML='<section class="card forge"><div class="catalog-top">'+(fromLoadout?'<button data-loadout-open>← 装備</button>':'<button data-home>← 拠点</button>')+'<h2>工房</h2><span class="purse">'+goldText()+'</span></div>'+merchantWelcome('forge','素材があるなら見せてみな。何が作れるか、見てやる。')+gateForgeHint()+
  '<nav class="forge-tabs" aria-label="工房のカテゴリ">'+Object.entries(forgeTabs).filter(([key])=>forgeTabOpen(key)).map(([key,label])=>
   '<button type="button" data-forge-tab="'+key+'" aria-pressed="'+(forgeTab===key)+'">'+label+'</button>'
  ).join('')+'</nav>'+materialBagEntry()+
  '<div id="forge-pane">'+forgeList()+'</div>'+transactionStatus()+'<dialog id="forge-detail" class="catalog-detail forge-detail" aria-labelledby="forge-detail-title"></dialog><dialog id="material-bag-dialog" class="material-bag-dialog" aria-labelledby="material-bag-title"></dialog></section>';
 root.querySelector('[data-home],[data-loadout-open]')?.focus({preventScroll:true});
 root.querySelector('.forge')?.scrollIntoView({block:'start'});
}
function switchForge(tab){
 if(!Object.hasOwn(forgeTabs,tab)||!forgeTabOpen(tab)||tab===forgeTab)return;
 const pane=root.querySelector('#forge-pane');if(!pane)return;
 forgeTab=tab;
 root.querySelectorAll('[data-forge-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.forgeTab===tab)));
 pane.innerHTML=forgeList();
}
function refreshForge(){
 const pane=root.querySelector('#forge-pane'),purse=root.querySelector('.forge .purse'),materials=root.querySelector('[data-material-bag-stock]');
 if(purse)purse.innerHTML=goldText();
 if(materials)materials.textContent=materialBagCount();
 if(!pane)return;
 if(forgeTab==='exchange'){
  pane.querySelector('[data-shard-stock]').textContent='カードの欠片 '+progress.cardShards+' 個';
  for(const b of pane.querySelectorAll('[data-card-exchange-preview]')){
   const i=Number(b.dataset.cardExchangePreview),label=b.querySelector('[data-exchange-state]');
   b.classList.toggle('is-owned',cardOwned(i));label.textContent=exchangeLabel(i);label.classList.toggle('ready',canExchangeCard(i));
  }
  return;
 }
 if(['supplies','slots','limit'].includes(forgeTab)){pane.innerHTML=forgeList();return}
 pane.querySelectorAll('[data-forge-detail]').forEach(button=>{
  const status=forgeFlags(forgeRecipes.find(e=>e.id===button.dataset.forgeDetail)),label=button.querySelector('[data-forge-state]');
  const owned=Boolean(progress.loot[button.dataset.forgeDetail]);
  button.classList.toggle('is-owned',owned);button.querySelector('[data-forge-price]').hidden=owned;
  label.textContent=(owned?'✓ ':'')+status;label.classList.toggle('ready',status==='作成可');
 });
}
function materialRecipeTiles(recipe,made){
 return '<section class="gear-trade-materials" aria-label="必要素材"><div class="gear-trade-label"><h4>必要素材</h4><small>素材をタップして入手先を見る</small></div><ul class="gear-recipe-list">'+recipe.map(([i,needed])=>{
  const have=progress.materials[i]||0,missing=Math.max(0,needed-have),f=allMonsters[i],known=have>0||Boolean(progress.dropSeen['material:'+i]);
  const art=known?materialRewardArt(i):'<span class="gear-recipe-unknown" aria-label="未発見素材">？</span>';
  return '<li><details class="gear-recipe-item'+(!made&&(!known||missing)?' needs-material':'')+'"><summary>'+
   '<span class="gear-recipe-art">'+art+'</span><span class="gear-recipe-copy"><strong>'+(known?cardRows[i][0]:'？？？')+'</strong>'+
   '<small>所持 '+have+' ／ 必要 '+needed+'</small></span><span class="gear-recipe-status">'+(made?'参考':!known?'未発見':missing?'あと '+missing+'個':'準備済み')+'</span></summary>'+
   (known?'<p>入手：'+dropLocation(f)+' ／ '+sourceEnemy(f)+'</p>'+(huntSeen(f)&&canHunt(i)?'<small class="gear-recipe-hint">「指名遠征」で狙える。</small>':''):'<p>素材を入手すると、名前と入手先が表示される。</p>')+'</details></li>';
 }).join('')+'</ul></section>';
}
function tradeGearHeader(id,title,section){
 const type=id[0],i=Number(id.slice(1)),item=itemFor(id);
 return '<header class="gear-trade-hero"><div class="gear-trade-art">'+gearArt(type,i,'catalog-large-art')+'</div>'+
  '<div class="gear-trade-title"><p class="kicker">'+section+' ／ '+(type==='b'?'武器':'防具')+'</p><h3 id="'+title+'">'+item.name+'</h3></div></header>'+
  '<div class="gear-trade-stats">'+gearStats(type,type==='b'?effectiveWeapon(i):item)+(type==='a'?armorHelp(item):'')+'</div>';
}
function tradeCoin(){
 return '<svg class="gear-trade-coin" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="currentColor" stroke-width="1.65"/></svg>';
}
function gearTradeCost(price,owned){
 return '<div class="gear-trade-cost">'+tradeCoin()+'<div><small>'+(owned?'状態':'代金')+'</small><strong>'+(owned?'入手済み':price.toLocaleString('ja-JP')+' G')+'</strong></div>'+
 '<div><small>所持金</small>'+goldText()+'</div>'+(!owned&&progress.gold<price?'<small class="gear-trade-shortage">あと '+(price-progress.gold).toLocaleString('ja-JP')+' G</small>':'')+'</div>';
}
function tradeEquipButton(id){
 return '<button type="button" class="gear-trade-action" data-trade-equip="'+id+'">装備を選ぶ <span aria-hidden="true">›</span></button>';
}
function openTradeEquip(id){
 if(!/^[ab]\d+$/.test(id))return;
 const type=id[0],i=Number(id.slice(1)),owned=type==='b'?eligibleBlade(i):eligibleArmor(i);
 if(!owned)return;
 (root.querySelector('#forge-detail[open]')||root.querySelector('#shop-gear-detail[open]'))?.close();
 showLoadout();
 openEquip(type==='b'?'weapon':'armor',i);
}
function showForgeDetail(id,notice=''){
 const entry=forgeRecipes.find(x=>x.id===id),dialog=root.querySelector('#forge-detail');
 if(!forgeRecipeVisible(entry)||!dialog)return;
 const {recipe,price}=entry,made=Boolean(progress.loot[id]);
 dialog.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button><div class="gear-trade-panel">'+
  tradeGearHeader(id,'forge-detail-title','工房')+materialRecipeTiles(recipe,made)+gearTradeCost(price,made)+
  (notice?'<p class="gold gear-trade-notice" role="status">'+notice+'</p>':'')+
  (made?tradeEquipButton(id):'<button type="button" class="gear-trade-action" data-forge-craft="'+id+'" '+(canForge(entry)?'':'disabled')+'>作る</button>')+'</div>';
 if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}
 else dialog.querySelector(notice?'[data-trade-equip]':'[data-forge-close]')?.focus({preventScroll:true});
}

const cardRankMarks={common:'●',uncommon:'■',rare:'◆',boss:'★',legend:'✦'};
// Focal point (x, y) and scale for each square enemy sprite; card framing never changes battle art.
const detailedCardArt=new Set(["wind-weasel","whitehorn","frost-mask","grave-hound","weeping-tree","gate-golem","crystal-centipede","shadow-king","ferryman","bone-crown-dragon","ash-guard","mirror-knight","eclipse-champion","kijin-god","kijin-odd","bone-raven","hollow-lantern","spectral-wheels","skeletal-sentry","rocktail-scorpion","prism-mole","ore-mimic","swamp-slime","armored-beetle","crystal-bat","grassland-charger","howling-wolf","mist-beast","golden-shadow","ghost-fox","stone-guardian","moss-sentinel","forest-veteran","frost-bear"]);
const cardPortraits={"armored-beetle":[30,43,155],"ash-guard":[53,19,195],"bone-crown-dragon":[15,37,161],"bone-raven":[39,53,122],"crystal-bat":[33,69,152],"crystal-centipede":[17,66,156],"eclipse-champion":[53,33,230],"ferryman":[47,29,189],"forest-veteran":[47,28,183],"frost-bear":[24,27,165],"frost-boar":[44,51,119],"frost-hare":[23,59,161],"frost-mask":[50,23,175],"frost-owl":[37,55,127],"frost-stag":[41,48,126],"frost-wolf":[43,51,128],"frost-ibex":[45,49,116],"frost-skink":[45,52,116],"chain-haunt":[47,44,124],"gate-golem":[47,27,174],"ghost-fox":[16,49,152],"golden-shadow":[40,47,116],"grassland-charger":[22,57,160],"grave-hound":[23,55,140],"hollow-lantern":[47,43,162],"howling-wolf":[16,27,168],"kijin-god":[54,21,225],"kijin-odd":[47,25,244],"mirror-knight":[59,17,192],"mist-beast":[43,51,116],"moss-sentinel":[42,42,164],"ore-mimic":[46,47,128],"prism-mole":[27,53,164],"rocktail-scorpion":[39,61,157],"shadow-king":[46,27,183],"skeletal-sentry":[43,23,186],"spectral-wheels":[28,29,157],"stone-guardian":[53,33,177],"swamp-slime":[45,54,155],"weeping-tree":[44,52,157],"whitehorn":[39,35,147],"wind-weasel":[40,51,130]};
// Portrait focus is in image percentages. Scale controls the card crop.
const cardPortraitAdjustments={
 'rift-beast':[16,55,280], 'mirror-knight':[56,20,192], 'swamp-slime':[45,54,145],
 'ghost-fox':[16,49,185], 'frost-wolf':[20,51,190], 'grave-hound':[23,55,155],
 'shadow-king':[46,27,195], 'frost-hare':[23,59,150]
};
const cardSealTone=f=>isLegend(f)?'legend':isBoss(f)?'royal':cardRank(f);
function sealedCardArt(i,extra){
 const f=allMonsters[i],tone=cardSealTone(f);
 const source=spriteData.figures[enemySprites[f.name]];
 const key=source?.split('/').at(-1).split('.')[0];
 const [x,y,zoom]=key==='crystal-centipede'?[40,40,175]:(cardPortraitAdjustments[key]||cardPortraits[key]||[50,48,155]);
 const focus='--portrait-x:'+(-x)+'%;--portrait-y:'+(-y)+'%;--portrait-scale:'+zoom+'%';
 const emblem=tone==='legend'?'<span class="visually-hidden">✦</span><svg class="legend-glyph" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 .8 12.6 7.4 19.2 10 12.6 12.6 10 19.2 7.4 12.6 .8 10 7.4 7.4Z" fill="currentColor"/><path d="m10 5 1.5 3.5L15 10l-3.5 1.5L10 15l-1.5-3.5L5 10l3.5-1.5z" fill="#fff4df"/></svg>':tone==='royal'&&(extra==='battle-card-icon'||extra==='battle-detail-card')?'<svg class="battle-boss-glyph" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 1l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L1 7.6l6.2-.9Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width=".6"/></svg>':cardRankMarks[cardRank(f)];
 const portrait=(extra==='catalog-large-art'||extra==='rift-card')&&detailedCardArt.has(key)
  ?'<img alt="" class="sealed-creature" decoding="async" src="assets/cards/sprites/'+key+'.webp?v='+(key==='crystal-centipede'?'20261222d':key==='kijin-odd'?'20261223a':'20261221a')+'">'
  :art('figures',enemySprites[f.name],'sealed-creature');
 return '<span aria-hidden="true" class="sealed-card seal-'+tone+' '+extra+'" style="'+focus+'"><span class="sealed-window">'+
 portrait+'</span><span class="seal-trim"></span><img class="seal-filigree" src="assets/ui/grimoire-frame.svg" alt=""><span class="seal-emblem">'+emblem+'</span></span>';
}
function catalogArt(entry,extra){
 if(entry.rumorForm)return rumorArt(entry.rumorForm,extra);
 if(entry.artPath)return '<img class="'+extra+'" src="'+entry.artPath+'" alt="" decoding="async">';
 return entry.icon||entry.keyId!==undefined?specialCatalogArt(entry,extra):entry.cardId!==undefined?sealedCardArt(entry.cardId,extra):entry.gear?gearArt(entry.gear,entry.sprite,extra):art(entry.set,entry.sprite,extra);
}

const goods=[
 {id:'heal',name:'傷薬',price:12,max:5,stat:'hp',amount:8},
 {id:'ki',name:'気力薬',price:22,max:5,stat:'mp',amount:3,desc:'連戦の戦闘間に気力を3回復。'},
 {id:'frostSalve',name:'雪路膏',price:55,max:3,stat:'hp',amount:10,mpAmount:3,trailUnlock:'frost'},
 {id:'a3',name:'毛皮の外套',price:32,gear:true},
 {id:'b19',name:'風渡りの刃',price:75,gear:true,trailUnlock:'forest'},
 {id:'b20',name:'晶砕きの槌',price:135,gear:true,trailUnlock:'cave'},
 {id:'a19',name:'風旅の軽衣',price:80,gear:true,trailUnlock:'forest'},
 {id:'a20',name:'星鉄の胸甲',price:220,gear:true,trailUnlock:'underworld'},
 {id:'mark',name:'素材の目印',price:30,max:10,trailUnlock:'forest',desc:'遭遇済みの敵に目印を設定。次の勝利で素材を1＋設定数個獲得。回収・移動もできる。'},
 {id:'incense',name:'誘い香',price:55,max:10,trailUnlock:'cave',desc:'連戦の入口で使うと、その1周だけレア遭遇率＋15ポイント。カードと併用可。'},
 {id:'talisman',name:'身代わり札',price:75,max:1,desc:'通常の連戦で戦闘不能になると自動消費してHP1で耐える。1周に1回まで。無限連戦では使えない。'}
];
const goldText=()=>'<strong>'+progress.gold.toLocaleString('ja-JP')+' G</strong>';
function earnGold(state){
 const f=state.run?combatFoe(state):foeOf(state);
 if(!state.run&&!state.wild)return progress.best[state.e]?([4,4,4,12,20,24,32][state.e]||4):([16,24,36,70,110,160,220][state.e]||16);
 const zone=(state.run?run.def:dungeonForEnemy(f))?.id;
 const standardExpedition=state.wild&&((!state.targeted&&!state.expedition)||state.expedition==='direct');
 const eligible=!state.endless&&!state.rift&&!state.trueBoss&&(state.run||standardExpedition);
 const multiplier=eligible?(state.perks?.gold||1):1;
 if(!zone)return (isRare(f)?18:6+(f.xp||0))*multiplier;
 const rates={forest:[8,20],cave:[13,35],underworld:[18,55],frost:[14,44]}[zone];
 const base=rates[isBoss(f)?1:0]+(isRare(f)?6:0);
 const clearBonus=state.run&&isBoss(f)?{forest:10,cave:20,underworld:35,frost:24}[zone]:0;
 return base*multiplier+clearBonus;
}
function shopVisible(item){const zone=item.trailUnlock||(item.cave?'cave':null);return !zone||dungeonClearCount(zone)>0}
function shopOwned(item){return item.gear?Number(Boolean(progress.loot[item.id])):(progress.supplies[item.id]||0)+(item.id==='mark'?assignedMarkTotal():0)}
function canBuy(item){return Boolean(item&&!item.craftOnly&&shopVisible(item)&&shopOwned(item)<(item.max||1)&&progress.gold>=item.price)}
function buyFromShop(id){
 const item=goods.find(x=>x.id===id);
 if(!canBuy(item))return null;
 const gold=progress.gold,oldLoot=progress.loot;
 progress.gold-=item.price;
 if(!item.gear){progress.supplies[id]=(progress.supplies[id]||0)+1;save();return item.name;}
 progress.loot={...oldLoot,[id]:true};
 if(save())return item.name;
 progress.gold=gold;progress.loot=oldLoot;return null;
}
function transactionStatus(){return '<p class="transaction-notice" role="status"></p>'}
let noticeTimer;
function transactionNotice(text){
 const region=root.querySelector('.transaction-notice');if(!region)return;
 clearTimeout(noticeTimer);region.textContent=text;
 noticeTimer=setTimeout(()=>{region.textContent=''},2000);
}
function shopLabel(item){
 return shopOwned(item)>=(item.max||1)?(item.gear?'入手済み':'所持上限'):(item.price+' G で買う');
}
let markOrigin='home',markArea='all';
const markIsAvailable=()=>shopVisible(goods.find(item=>item.id==='mark'));
function materialMarkCount(i){return progress.materialMarks?.[i]||0}
function assignedMarkTotal(){return Object.values(progress.materialMarks||{}).reduce((a,b)=>a+b,0)}
function changeMaterialMarks(change){
 const before=progress.materialMarks,stock=progress.supplies.mark||0;
 progress.materialMarks={...before};
 change();
 if(save())return true;
 progress.materialMarks=before;progress.supplies.mark=stock;return false;
}
function markMaterial(i,qty=1){
 if(!Number.isInteger(i)||!allMonsters[i]||!huntSeen(allMonsters[i])||!markIsAvailable()||
    !Number.isInteger(qty)||qty<1||qty>(progress.supplies.mark||0))return false;
 return changeMaterialMarks(()=>{progress.supplies.mark-=qty;progress.materialMarks[i]=materialMarkCount(i)+qty});
}
function unmarkMaterial(i,qty=materialMarkCount(i)){
 if(!Number.isInteger(i)||!Number.isInteger(qty)||qty<1||qty>materialMarkCount(i))return false;
 return changeMaterialMarks(()=>{
  progress.supplies.mark=(progress.supplies.mark||0)+qty;
  progress.materialMarks[i]-=qty;if(!progress.materialMarks[i])delete progress.materialMarks[i];
 });
}
function moveMaterialMark(from,to){
 if(from===to||!Number.isInteger(from)||!Number.isInteger(to)||!allMonsters[to]||!huntSeen(allMonsters[to])||!materialMarkCount(from))return false;
 return changeMaterialMarks(()=>{
  progress.materialMarks[to]=materialMarkCount(to)+materialMarkCount(from);delete progress.materialMarks[from];
 });
}
function materialMarkGroups(){
 return [...monsterSections.map(([label,ids,id])=>({id,label,ids})),
  {id:'rift',label:'空間の狭間',ids:[ODD_CATALOG_ID]}].flatMap(({id,label,ids})=>{
  const found=regionalMonsterIds(ids).filter(i=>allMonsters[i]&&huntSeen(allMonsters[i]));
  return found.length?[{id,label,ids:found}]:[];
 });
}
function materialMarkPanel(from='shop'){
 if(!markIsAvailable())return '';
 const active=assignedMarkTotal(),count=progress.supplies.mark||0;
 return '<button type="button" class="material-mark-entry" data-material-marks="'+from+'">'+supplyArt('mark')+
 '<span><strong>素材の目印</strong><small>未設定 '+count+'個'+(active?' ・ 設定中 '+active+'個':'')+'</small></span><span aria-hidden="true">›</span></button>';
}
function markLocation(f,i){return i===ODD_CATALOG_ID?'空間の狭間':dropLocation(f)}
function markTargetTile(i){
 const f=allMonsters[i],material=monsterDropTable(f)[0],active=materialMarkCount(i);
 return '<button type="button" class="material-mark-target'+(active?' is-marked':'')+'" data-material-mark-open="'+i+'" aria-haspopup="dialog">'+
  '<span class="material-mark-foe">'+art('figures',enemySprites[f.name])+'</span><span class="material-mark-target-text">'+
  '<strong>'+f.name+'</strong><small class="material-mark-source">'+markLocation(f,i)+(active?' ・ 目印 ×'+active:'')+'</small>'+
  '<span class="material-mark-loot">'+materialRewardArt(material.key)+'<span>'+material.name+'<small>所持 '+(progress.materials[i]||0)+'個</small></span></span></span>'+
  '<span class="material-mark-arrow" aria-hidden="true">›</span></button>';
}
function markInfo(){
 const active=assignedMarkTotal(),count=progress.supplies.mark||0;
 return '<div class="material-mark-info">'+supplyArt('mark')+'<div><p class="kicker">未設定 '+count+'個 ・ 設定中 '+active+'個</p>'+
  '<small>敵ごとに複数設定できます。次の勝利で設定数をすべて消費し、素材を「1＋設定数」個獲得します。設定は回収・移動できます。無限連戦は対象外。</small></div></div>';
}
function showMaterialMarks(from=null,focusArea=false){
 if(!markIsAvailable())return false;
 if(from==='shop'||from==='home'){markOrigin=from;markArea='all'}
 const groups=materialMarkGroups();
 if(!groups.some(g=>g.id===markArea))markArea='all';
 const shown=markArea==='all'?groups:groups.filter(g=>g.id===markArea);
 root.innerHTML='<section class="card material-mark-page" aria-labelledby="material-mark-title"><div class="material-mark-head">'+
  '<button type="button" data-material-marks-back>← '+(markOrigin==='shop'?'道具屋':'拠点')+'</button>'+
  '<h2 id="material-mark-title" tabindex="-1">素材の目印</h2></div>'+markInfo()+
  (progress.supplies.mark>0||markOrigin==='shop'?'':'<button type="button" class="material-mark-restock" data-material-mark-restock>道具屋で補充する</button>')+
  (groups.length?'<nav class="material-mark-tabs" aria-label="素材の入手先">'+[{id:'all',label:'すべて'},...groups].map(({id,label})=>
   '<button type="button" data-material-mark-area="'+id+'" aria-pressed="'+(markArea===id)+'">'+label+'</button>').join('')+'</nav>'+
   shown.map(({id,label,ids})=>'<section class="material-mark-zone" data-mark-zone="'+id+'" aria-labelledby="material-mark-zone-'+id+'">'+
    '<h3 id="material-mark-zone-'+id+'">'+label+' <small>'+ids.length+'件</small></h3><div class="material-mark-grid">'+ids.map(markTargetTile).join('')+'</div></section>').join(''):
   '<p class="muted">対象にできる敵がまだいない。敵に遭遇すると、ここに素材の入手先が増える。</p>')+
  '<dialog id="material-mark-detail" class="material-mark-detail" aria-labelledby="material-mark-detail-title"></dialog></section>';
 if(!focusArea)globalThis.scrollTo?.(0,0);
 root.querySelector(focusArea?'[data-material-mark-area="'+markArea+'"]':'#material-mark-title')?.focus({preventScroll:true});
 return true;
}
function showMaterialMarkDetail(i,notice=''){
 const f=allMonsters[i],dialog=root.querySelector('#material-mark-detail');
 if(!Number.isInteger(i)||!f||!huntSeen(f)||!dialog)return false;
 const material=monsterDropTable(f)[0],count=progress.supplies.mark||0,active=materialMarkCount(i);
 const destinations=allMonsters.flatMap((m,j)=>j!==i&&huntSeen(m)?['<option value="'+j+'">'+m.name+'</option>']:[]).join('');
 dialog.innerHTML='<button type="button" class="material-mark-close" data-material-mark-close aria-label="閉じる" autofocus>✕</button>'+
  '<div class="material-mark-detail-art">'+art('figures',enemySprites[f.name])+'</div>'+
  '<p class="kicker">'+markLocation(f,i)+'</p><h3 id="material-mark-detail-title">'+f.name+'</h3>'+
  '<div class="material-mark-detail-drop">'+materialRewardArt(material.key)+'<div><strong>'+material.name+'</strong><small>所持 '+(progress.materials[i]||0)+'個</small></div></div>'+
  (notice?'<p class="gold" role="status">'+notice+'</p>':'')+
  '<p>設定中 ×'+active+' ・ 次の勝利で素材 '+(1+active)+'個</p>'+
  (count?'<label class="mark-quantity">追加する数 <input type="number" min="1" max="'+count+'" value="1" data-mark-quantity></label>'+
   '<button type="button" class="material-mark-confirm" data-mark-material="'+i+'">目印を追加</button>':'<p>未設定の目印はありません。</p>')+
  (active?'<label class="mark-quantity">回収する数 <input type="number" min="1" max="'+active+'" value="'+active+'" data-unmark-quantity></label>'+
   '<button type="button" class="material-mark-confirm" data-unmark-material="'+i+'">目印を回収</button>'+
   (destinations?'<label class="mark-quantity">移動先 <select data-mark-destination>'+destinations+'</select></label><button type="button" class="material-mark-confirm" data-move-material="'+i+'">設定分を移動</button>':''):'');
 if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}
 else dialog.querySelector('[data-material-mark-close]')?.focus({preventScroll:true});
 return true;
}
function refreshShop(){
 const shop=root.querySelector('.shop');if(!shop)return;
 shop.querySelector('.purse').innerHTML=goldText();
 shop.querySelectorAll('[data-buy]').forEach(button=>{
  const item=goods.find(x=>x.id===button.dataset.buy),stock=shop.querySelector('[data-stock="'+item.id+'"]');
  if(stock)stock.textContent='所持 '+shopOwned(item)+' / '+item.max;
  button.textContent=shopLabel(item);
  button.disabled=!canBuy(item);
 });
 for(const label of shop.querySelectorAll('[data-shop-gear-state]')){
  const item=goods.find(x=>x.gear&&x.id===label.dataset.shopGearState);
  if(item){const owned=shopOwned(item);label.textContent=owned?'入手済み':item.price+' G';label.classList.toggle('is-owned',Boolean(owned));}
 }
 const marks=shop.querySelector('[data-mark-panel]');if(marks)marks.innerHTML=materialMarkPanel();
}
const shopTabs={item:'アイテム',b:'武器',a:'防具'};
let shopTab='item';
const belongsToShopTab=(item,tab)=>item.gear?item.id[0]===tab:tab==='item';
function showShopGearDetail(id,notice=''){
 const item=goods.find(x=>x.id===id&&x.gear),dialog=root.querySelector('#shop-gear-detail');
 if(!item||!shopVisible(item)||!dialog)return;
 const owned=Boolean(shopOwned(item));
 dialog.innerHTML='<button type="button" data-shop-gear-close aria-label="閉じる" autofocus>✕</button><div class="gear-trade-panel">'+
  tradeGearHeader(id,'shop-gear-detail-title','道具屋')+gearTradeCost(item.price,owned)+
  (notice?'<p class="gold gear-trade-notice" role="status">'+notice+'</p>':'')+
  (owned?tradeEquipButton(id):'<button type="button" class="gear-trade-action" data-shop-gear-buy="'+id+'" '+(canBuy(item)?'':'disabled')+'>買う</button>')+'</div>';
 if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}
 else dialog.querySelector(notice?'[data-trade-equip]':'[data-shop-gear-close]')?.focus({preventScroll:true});
}
function shopControls(){
 const items=goods.filter(item=>!item.craftOnly&&shopVisible(item)&&belongsToShopTab(item,shopTab));
 return (shopTab==='item'?'<div class="shop-mark-panel" data-mark-panel>'+materialMarkPanel()+'</div>':'')+(items.length?'<div class="shop-list">'+items.map(x=>{
  const owned=shopOwned(x),label=shopLabel(x);
  if(x.gear)return '<button type="button" class="forge-tile shop-gear-tile" data-shop-gear="'+x.id+'" aria-haspopup="dialog">'+gearArt(x.id[0],Number(x.id.slice(1)),'forge-icon')+
   '<span class="forge-tile-text"><strong>'+x.name+'</strong><small data-shop-gear-state="'+x.id+'"'+(owned?' class="is-owned"':'')+'>'+(owned?'入手済み':x.price+' G')+'</small></span><span aria-hidden="true">›</span></button>';
  return '<article class="shop-item">'+supplyArt(x.id)+
   '<div><h3>'+x.name+'</h3><p>'+supplyDescription(x)+'</p>'+(x.max?'<small data-stock="'+x.id+'">所持 '+owned+' / '+x.max+'</small>':'')+
   '<button type="button" data-buy="'+x.id+'" '+(canBuy(x)?'':'disabled')+'>'+label+'</button></div></article>';
 }).join('')+'</div>':'<p class="muted">まだ商品がない。ダンジョンをクリアすると入荷する。</p>');
}
function switchShop(tab){
 if(!Object.hasOwn(shopTabs,tab)||shopTab===tab)return;
 const pane=root.querySelector('#shop-pane');if(!pane)return;
 shopTab=tab;
 root.querySelectorAll('[data-shop-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shopTab===tab)));
 pane.innerHTML=shopControls();
}
function showShop(){
 root.innerHTML='<section class="card shop"><div class="catalog-top"><button data-home>← 拠点</button><h2>道具屋</h2><span class="purse">'+goldText()+'</span></div>'+merchantWelcome('shop','いらっしゃい！ 薬の支度はできてる？')+clothMerchantStory()+'<p class="merchant-help">冒険が進むと品ぞろえが増える。</p>'+
  '<nav class="forge-tabs" aria-label="道具屋のカテゴリ">'+Object.entries(shopTabs).map(([key,label])=>'<button type="button" data-shop-tab="'+key+'" aria-pressed="'+(shopTab===key)+'">'+label+'</button>').join('')+'</nav>'+
  transactionStatus()+'<div id="shop-pane">'+shopControls()+'</div><dialog id="shop-gear-detail" class="catalog-detail forge-detail" aria-labelledby="shop-gear-detail-title"></dialog></section>';
 root.querySelector('[data-home]')?.focus();
}
function supplyAmount(item,lv=level(progress.xp)){
 return item.id==='heal'||item.id==='frostSalve'?item.amount+Math.floor(2*(lv-1)/3):item.amount;
}
function supplyDescription(item){
 if(item.id==='frostSalve')return '連戦の戦闘間にHPを'+supplyAmount(item)+'、気力を'+item.mpAmount+'回復。HP回復量はレベルとともに増える。雪道の素材で作成でき、霜の峠クリア後は道具屋でも買える。';
 return item.id==='heal'?'連戦の戦闘間にHPを'+supplyAmount(item)+'回復。レベルが上がると回復量も増える。':item.desc;
}
function supplyGain(item,stage,stat=item.stat){
 const cap=stat==='hp'?stage.max:MP_MAX,amount=stat===item.stat?supplyAmount(item,stage.lv):stat==='mp'?item.mpAmount||0:0;
 return Math.min(amount,Math.max(0,cap-stage[stat]));
}
function availableSupply(item){return Boolean(run&&run.round>0&&!g&&!run.supplyUsed&&item?.stat&&shopOwned(item)>0&&(supplyGain(item,run)>0||(item.mpAmount&&supplyGain(item,run,'mp')>0)))}
function useSupply(id){
 const item=goods.find(x=>x.id===id);
 if(!availableSupply(item))return false;
 const gained=supplyGain(item,run),extra=item.mpAmount?supplyGain(item,run,'mp'):0;
 run[item.stat]+=gained;if(item.mpAmount)run.mp+=extra;
 run.supplyUsed=true;progress.supplies[id]--;playGameSound('item');
 const effects=[gained?(item.stat==='hp'?'HP':'気力')+'が'+gained+'回復':'',extra?'気力が'+extra+'回復':''].filter(Boolean);
 pickTrail(item.name+'を使用。'+effects.join('、')+'。');
 root.querySelector('[data-trail]')?.focus({preventScroll:true});
 return true;
}
function supplyTile(item){
 const owned=shopOwned(item),hp=item.stat==='hp'?supplyGain(item,run):0,mp=item.stat==='mp'||item.mpAmount?supplyGain(item,run,'mp'):0;
 const effects=(item.stat==='hp'?'<span class="supply-hp">HP＋'+hp+'</span>':'')+(item.stat==='mp'||item.mpAmount?'<span class="supply-ki">気力＋'+mp+'</span>':'');
 const label=item.name+' '+owned+'個'+(item.stat==='hp'?' HP '+hp+'回復':'')+(item.stat==='mp'||item.mpAmount?' 気力 '+mp+'回復':'');
 return '<button type="button" class="supply-tile" data-supply="'+item.id+'" aria-label="'+label+'" '+(availableSupply(item)?'':'disabled')+'>'+supplyArt(item.id)+'<span class="supply-tile-name">'+item.name+' <b>×'+owned+'</b></span><span class="supply-tile-effects">'+effects+'</span></button>';
}
function supplyPanel(notice){
 if(run.round===0)return '';
 if(run.supplyUsed)return '<p class="rest-supplies gold" role="status">'+notice+' 今回の補給は完了。</p>';
 return '<div class="rest-supplies"><strong>補給</strong><small>戦闘間に1つだけ。道具屋や工房で補充できる。</small><div>'+
  goods.filter(x=>x.stat&&((!x.craftOnly&&shopVisible(x))||shopOwned(x)>0)).map(supplyTile).join('')+'</div></div>';
}

function showOpening(){
 root.innerHTML='<section class="opening-screen title-screen" aria-labelledby="opening-title">'+
  '<button type="button" class="opening-audio" data-game-audio aria-label="ゲーム全体の音" aria-pressed="false">音 OFF</button>'+
  '<button type="button" class="opening-settings" data-settings>設定</button><div class="opening-content launch-aligned"><div class="title-lockup"><span class="title-gate"><img class="title-gate-frame" src="assets/ui/okan-title-halo.svg?v=125" width="512" height="512" alt=""><img class="title-gate-detail" src="assets/ui/okan-title-gate.webp?v=125" width="680" height="720" alt=""><svg class="title-lantern-fire" aria-hidden="true" viewBox="0 0 24 30" focusable="false"><ellipse class="title-flame-bed" cx="12" cy="16" rx="8" ry="13"/><g class="title-flame-tongue"><path fill="#fda343" d="M12 3c1 5 5 8 5 13 0 4-2 7-5 7s-5-3-5-6c0-4 3-7 5-14Z"/><path fill="#fff6c5" d="M12 9c0 4 3 5 3 8 0 2-1 4-3 4s-3-2-3-4c0-3 2-4 3-8Z"/></g></svg></span>'+
  '<h1 id="opening-title" class="grimoire-wordmark"><span>往還の灯火</span></h1><p class="opening-reading" aria-hidden="true">おうかんのともしび</p></div>'+
  '<div class="opening-rule" aria-hidden="true"></div>'+
  '<button type="button" class="opening-start" data-opening-start>冒険をはじめる <span class="arrow" aria-hidden="true">›</span></button></div></section>';
}
initSaveSlots();
showOpening();
