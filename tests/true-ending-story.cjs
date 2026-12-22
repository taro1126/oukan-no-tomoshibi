const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const c=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','story.js'),'utf8'),c);
const s=c.kijinStory,e=s.trueEnding;
const dialogue=stage=>e[stage].lines.flat().join(' ');
assert.ok(Object.isFrozen(e));
assert.equal(e.monsterName,'裂界の魔獣');
for(const stage of ['lesson','practice','search','enter','trace','raul','monster','seal','seen']){
  assert.equal(s.normalize({ending:'seen',trueStage:stage}).trueStage,stage);
  assert.ok(Object.isFrozen(e[stage]));
  assert.ok(e[stage].heading&&e[stage].action);
  assert.ok(e[stage].lines.every(line=>Array.isArray(line)&&line.length===2&&line.every(x=>typeof x==='string'&&x.trim())));
}
assert.equal(s.normalize({trueStage:'pending'}).trueStage,null);
assert.equal(s.normalize({trueStage:true}).trueStage,null);
assert.equal(s.normalize({trueStage:['seen']}).trueStage,null);
assert.match(dialogue('lesson'),/ラウル.*どちらの門にも戻っていない.*三本の爪痕.*通行札/);
assert.match(dialogue('practice'),/荷車の荷を縛る縄.*結び目.*ランタンはここに置いたまま.*同じ縄/);
assert.match(dialogue('search'),/もう一度開くと.*同じ縄.*マレナの灯り.*ラウルの通行札/);
assert.match(dialogue('enter'),/裂け目.*壊れた階段.*マレナのランタン.*札.*光が強くなる/);
assert.match(dialogue('trace'),/足場.*通行札の光.*靴音.*人の影/);
assert.match(dialogue('raul'),/入口も出口もない.*開けてきた.*門じゃない.*石の回廊で落とした.*あいつが出てきた裂け目.*冥界の渡し場.*落ちる先は選べない.*剣を受けてみろ/);
assert.match(dialogue('monster'),/二人が石の回廊に戻[るり].*通行札で開いた口を閉じた.*傷の奥.*壁を打ち破った.*折れた爪.*札のときと同じ光.*僕が受ける/);
assert.match(dialogue('seal'),/二人ともこっち.*順を逆.*門の火には触るな/);
assert.equal(e.seal.action,'裂け目だけを閉じる');
assert.match(dialogue('seen'),/門はどちらも開いたまま.*灯りも消えていない.*今日は、何時に閉める.*鐘が二つ.*荷馬車がすれ違う.*護衛はもう、ついていなかった/);
assert.match(s.gateJournal.flat().join(''),/風がやんでも.*影が揺れている/);
assert.doesNotMatch(JSON.stringify(s.scenes),/裂界の魔獣|TRUE END/);
console.log('true ending story and clue continuity verified');
