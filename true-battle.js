(() => {
 'use strict';
 const sprite='assets/enemies/rift-beast.webp';
 const foe=Object.freeze({
  name:'裂界の魔獣', rank:'legend', symbol:'裂', hp:168, xp:0, repeatXp:0,
  quote:'石の回廊を削った爪が、もう一度こちらの灯りを探り当てた。',
  script:Object.freeze(['riftClaw','riftCoil','riftClaw','riftCrash'])
 });
 const moves=Object.freeze({
  riftClaw:Object.freeze({label:'裂爪',detail:'裂け目から伸びた爪が足元を払う。',damage:13,base:'jab'}),
  riftCoil:Object.freeze({label:'狭間に潜る',detail:'攻撃なし。割れた足元へ身を沈める。',damage:0,base:'wall'}),
  riftCrash:Object.freeze({label:'石砕き',detail:'石壁を砕くほどの大振り。',damage:24,base:'heavy'}),
  riftHunt:Object.freeze({label:'灯喰い',detail:'攻撃を受けると気力−2。まもりで気力を失わない。',damage:19,base:'jab'}),
  riftSurge:Object.freeze({label:'裂界の猛撃',detail:'身を乗り出し、足場ごと叩き潰そうとする。',damage:34,base:'heavy'})
 });
 // Three actions to read and answer between each protected opening. No RNG:
 // a save restored immediately before a protected turn keeps the same promise.
 const first=['riftClaw','riftCoil','riftClaw','riftCrash'];
 const final=['riftClaw','riftHunt','riftCrash','riftSurge'];
 const phaseLine='魔獣が揺らぎに爪をかけた。空間が裂け、漏れた灯りへ顔を向ける。';
 function finalPhase(state){return Boolean(state?.trueBoss&&state.foe*2<=foe.hp)}
 function kiLoss(move,action,received,ki){return move==='riftHunt'&&action!=='guard'&&received>0?Math.min(2,Math.max(0,ki||0)):0}
 function planIntent(state){
  return (state.foe*2<=foe.hp?final:first)[state.turn%4];
 }
 function isCover(state,move=state?.nextMove){
  if(!state?.trueBoss||state.end||!Number.isInteger(state.turn)||state.turn<3||state.turn%4!==3)return false;
  return Number(moves[move||planIntent(state)]?.damage)>0;
 }
 function coverDamage(state,move,hurt){
  return isCover(state,move)?0:hurt;
 }
 function coverLine(state,move){
  return isCover(state,move)?'ラウル「次は僕が受ける。君は好きに動いてくれ」':'';
 }
 const coverLog='ラウルが魔獣の一撃を受け止めた。';
 globalThis.oukanTrueBattle=Object.freeze({foe,moves,planIntent,isCover,coverDamage,coverLine,coverLog,sprite,finalPhase,phaseLine,kiLoss});
})();
