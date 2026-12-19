const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const c=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','story.js'),'utf8'),c);
const s=c.kijinStory,e=s.trueEnding;
const dialogue=stage=>e[stage].lines.flat().join(' ');
assert.ok(Object.isFrozen(e));
assert.equal(e.monsterName,'裂界の魔獣');
for(const stage of ['lesson','practice','search','raul','monster','seal','seen']){
  assert.equal(s.normalize({ending:'seen',trueStage:stage}).trueStage,stage);
  assert.ok(Object.isFrozen(e[stage]));
  assert.ok(e[stage].heading&&e[stage].action);
  assert.ok(e[stage].lines.every(line=>Array.isArray(line)&&line.length===2&&line.every(x=>typeof x==='string'&&x.trim())));
}
assert.equal(s.normalize({trueStage:'pending'}).trueStage,null);
assert.equal(s.normalize({trueStage:true}).trueStage,null);
assert.equal(s.normalize({trueStage:['seen']}).trueStage,null);
assert.match(dialogue('lesson'),/両側の灯り.*石の回廊が戻った.*傷のそば/);
assert.match(dialogue('practice'),/まず縄だけ.*灯りは置いたまま.*同じ場所へ開けるか/);
assert.match(dialogue('search'),/開き直しても.*同じ縄が戻ってきた.*マレナの灯り.*通行札.*ラウル/);
assert.match(dialogue('raul'),/入口も出口もない.*開けてきた.*門じゃない.*石の回廊で落とした.*あいつが出てきた裂け目.*冥界の渡し場.*落ちる先は選べない.*剣を受けてみろ/);
assert.match(dialogue('monster'),/二人が石の回廊に戻[るり].*通行札で開いた口を閉じた.*傷の奥.*壁を打ち破った.*折れた爪.*札のときと同じ光.*僕が受ける/);
assert.match(dialogue('seal'),/二人ともこっち.*順を逆.*門の火には触るな/);
assert.equal(e.seal.action,'裂け目だけを閉じる');
assert.match(dialogue('seen'),/門はどちらも開いたまま.*灯りも消えていない.*今日は、何時に閉める.*鐘が二つ.*荷馬車がすれ違う.*護衛はもう、ついていなかった/);
assert.match(s.gateJournal.flat().join(''),/風がやんでも.*影が揺れている/);
assert.doesNotMatch(JSON.stringify(s.scenes),/裂界の魔獣|TRUE END/);
console.log('true ending story and clue continuity verified');
