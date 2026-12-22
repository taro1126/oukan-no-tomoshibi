(() => {
 'use strict';
 const shortPath = (raw) => {
  const result=[];
  if(Array.isArray(raw))for(const part of raw.slice(0,3)){
   if(!Number.isInteger(part)||part<0||part>2)break;
   result.push(part);
  }
  return result.join('');
 };
 // [plate, framing, subject, nearest speaker, optional witness, whether the response happens later]
 const branches = {
  '':['corridor','wide','遠い灯りをたどる石の回廊。ヴァルドが先を見張る','vald'],
  '0':['scar','wall','石壁に刻まれた爪痕と折れた刃'],
  '1':['signal','lamp','向こうの門の脇で応える二つ目の灯り','yuan'],
  '2':['watch','side','閉門の晩を語り始めるヴァルド','vald'],
  '00':['footing','edge','崩れた壁からのぞく、底の見えない狭間'],
  '01':['blade','steel','折れた刃に目を落とすヴァルド','vald','edren'],
  '02':['echo','side','壊れた壁の向こうを見つめるユアン','yuan'],
  '10':['threshold','distance','返された灯りの向こうに見える門'],
  '11':['signal','distance','呼び声に応える、向こうの門の灯り','yuan'],
  '12':['footing','low','人が行き交うには危うい回廊の足場'],
  '20':['echo','lamp','あの晩に灯りが隠れた場所','vald'],
  '21':['blade','side','最後の番が残した戦いの痕跡','vald'],
  '22':['watch','close','いま門を開けた理由を語るヴァルド','vald'],
  '000':['scar','edge','爪痕が途切れた崩れ壁'],
  '001':['blade','steel','折れた刃の根元に残る研ぎ跡',null,'edren'],
  '002':['signal','distance','マレナを呼ぶ声に揺れた遠くの灯り','yuan'],
  '010':['watch','wall','自分が押し返された場所を振り返るヴァルド','vald'],
  '011':['echo','close','ラウルの名と最後の言葉を語るヴァルド','vald','sera'],
  '012':['footing','edge','崩れた足場の前で剣を納めずに立つヴァルド','vald'],
  '020':['signal','side','姉が引き返した道を思うユアン','yuan','ines'],
  '021':['scar','lamp','帰りに姉へ見せるため、もう一度覚えておく壁の傷','yuan',null,'reunion'],
  '022':['threshold','distance','壊れた壁をあとにして、向こうの門へ急ぐユアン','yuan'],
  '100':['signal','wide','向こうの門で灯りが増えるのを待つ',null,null,'arrival'],
  '101':['watch','distance','広場の柵の向こうから手を振るサフィア','saphia'],
  '102':['footing','lamp','あとで灯りを置ける、端の欠けた石床'],
  '110':['threshold','side','迎えに来たと伝えるため、向こうの門へ向かうユアン','yuan',null,'arrival'],
  '111':['threshold','lamp','姉に聞きたいことを胸に、門の灯りへ進むユアン','yuan',null,'arrival'],
  '112':['threshold','low','言葉のかわりに手を差し出そうとするユアン','yuan',null,'arrival'],
  '120':['threshold','wide','帰りを待つ人と荷物のある向こうの門',null,null,'reunion'],
  '121':['signal','low','帰る人の足元を照らす場所を探すユアン','yuan',null,'reunion'],
  '122':['watch','distance','最後の一人が渡るまでを考えるユアン','yuan',null,'reunion'],
  '200':['watch','lamp','あの晩、イネスが隠した火のことを語るヴァルド','vald','ines'],
  '201':['watch','close','最後の火を消したセラのことを語るヴァルド','vald','sera'],
  '202':['signal','distance','消えずに残っていた、向こうの門のぼんやりした灯り'],
  '210':['echo','close','最後の番、ラウル・セヴランの名を語るヴァルド','vald'],
  '211':['scar','edge','ヴァルドが最後にラウルを見た、爪痕の先','vald'],
  '212':['footing','edge','魔物へ向き直ったラウルの行方を思うヴァルド','vald'],
  '220':['blade','steel','決闘だけで開門を決めたのではないと話すヴァルド','vald'],
  '221':['echo','side','門番を引き継いだ頃を語るヴァルド','vald','edren'],
  '222':['threshold','wide','迎えに来たユアンへ道を譲るヴァルド','vald','yuan']
 };
 const names={yuan:'ユアン',vald:'ヴァルド',sera:'セラ',ines:'イネス',gareth:'ガレス',edren:'エドレン',malena:'マレナ',saphia:'サフィア'};
 const present=(id,party)=>!['sera','ines','gareth','edren'].includes(id)||Boolean(party[id]);
 const stages={
  aftermath:['scar','wide','三本の爪痕の先、狭間に残る細い裂け目'],
  returning:['footing','edge','欠けた石床を確かめながら街側へ戻るユアンたち','vald','yuan'],
  bells:['signal','lamp','向こうから鐘の返事が届き、広場の柵が開く','saphia'],
  reunion:['return','wide','最後の人を見送った石の回廊で向き合うユアンとマレナ','yuan','malena']
 };
 function describe(which,raw,party={}){
  const path=shortPath(raw);
  let entry;
  if(which==='choice'){
   entry=branches[path]||branches[''];
   if(path==='211'&&party.edren)entry=['echo','side','ラウルを思い出す騎士エドレン','edren','vald'];
  }else if(which==='arrival'){
   entry=['threshold',branches[path]?.[0]==='threshold'?'close':'wide','向こうの門の灯りの中に、マレナが立っている','malena','yuan'];
  }else entry=stages[which];
  if(!entry)return null;
  let [plate,framing,subject,primary,witness,deferred]=entry;
  if(which==='reunion'){
   if(path==='021')[plate,framing,subject]=['scar','lamp','壁の傷を見て帰る人の足元を気遣うマレナ'];
   if(path==='120')[plate,framing,subject]=['return','low','渡り終えた旅人から荷を預かるユアン'];
   if(path==='121')[plate,framing,subject]=['return','lamp','ユアンから帰る人たちへ広がる灯り'];
   if(path==='122')[plate,framing,subject]=['return','close','最後の人を見届け、ユアンにただいまと告げるマレナ'];
  }
  return {
   path,plate,framing,subject,deferred,
   portraits:[primary,witness].filter((id)=>id&&present(id,party)),
   image:plate==='corridor'?'assets/ui/gate-corridor.webp?v=1':`assets/story/finale/${plate}.webp`
  };
 }
 const escape=(value)=>String(value).replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 function art(which,raw,party={},assets={}){
  const cut=describe(which,raw,party);
  if(!cut)return '';
  const portraits=cut.portraits.filter((id)=>typeof assets[id]==='string'&&assets[id]).map((id,i)=>
   `<img class="ending-illustration-portrait ending-illustration-portrait-${i+1}" data-ending-speaker="${id}" src="${escape(assets[id])}" alt="" decoding="async">`).join('');
  const rift=which==='aftermath'?'<svg class="ending-rift-light" viewBox="0 0 1000 465" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ending-rift-gradient" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#b99aff" stop-opacity="0"/><stop offset=".28" stop-color="#a78bfa" stop-opacity=".66"/><stop offset=".54" stop-color="#dfcaff"/><stop offset=".82" stop-color="#8265ca" stop-opacity=".6"/><stop offset="1" stop-color="#9c7be8" stop-opacity="0"/></linearGradient><filter id="ending-rift-halo"><feGaussianBlur stdDeviation="5"/></filter></defs><path d="M687 291 Q714 276 731 256 T758 235 L771 218 Q793 211 806 197 L814 184 Q834 177 846 162 L865 141" fill="none" stroke="#8d70dd" stroke-width="10" filter="url(#ending-rift-halo)" opacity=".66"/><path d="M687 291 Q714 276 731 256 T758 235 L771 218 Q793 211 806 197 L814 184 Q834 177 846 162 L865 141" fill="none" stroke="url(#ending-rift-gradient)" stroke-width="2" stroke-linecap="round"/></svg>':'';
  return `<figure class="ending-illustration" data-ending-scene="${which}" data-ending-path="${cut.path}" data-ending-plate="${cut.plate}" data-ending-frame="${cut.framing}"${cut.deferred?` data-ending-deferred="${cut.deferred}"`:''}><img class="ending-illustration-plate" src="${cut.image}" alt="${escape(cut.subject)}" decoding="async">${rift}${portraits}</figure>`;
 }
 globalThis.oukanEndingIllustration=Object.freeze({art,describe});
})();
