globalThis.oukanStoryMessages = {
 caveAfter: [
  ['','梁の下で、男が片膝をついていた。傍らには、足を痛めた若い職人がいる。','坑道の外'],
  ['ガレス','俺はガレス。そこの子を先に頼む。','坑道の外'],
  ['','ユアンがトビンを支えて外へ出ると、オルドが駆け寄った。ガレスも救助に来た人たちと梁を固定し、坑道を出た。','坑道の外'],
  ['ガレス','名前を聞いてなかったな。','坑道の外'],
  ['ガレス','……ユアンか。覚えとく。','坑道の外'],
  ['オルド','助かった。トビンは俺が連れて帰る。','坑道の外'],
  ['オルド','街に戻ったら、道具屋の軒先にいる布商人に話を聞いてみな。あの日、門の向こうからこっちへ避難してきた人だ。姉さんを見ているかもしれねえ。','坑道の外']
 ],
 forest: [
  ['','森の休み小屋で、イネスがセラを見つけて声をかけた。','森の休み小屋'],
  ['イネス','セラ、森の道じゃよく会うけど、街で顔を合わせるのは久しぶりだね。','森の休み小屋'],
  ['セラ','荷車の護衛で街まで来てたんだ。ロデンとも、門前で何度か顔を合わせてる。閉門の日は、ちょうど荷車を送り届けた帰りだった。','森の休み小屋'],
  ['イネス','あの晩、私は門のそばで避難を手伝ってた。ランタンを積んだ荷車の女商人も覚えてる。','森の休み小屋'],
  ['ユアン','その人が姉かもしれない。向こうへ戻れたんでしょうか？','森の休み小屋'],
  ['イネス','無事に着いたかまでは分からないよ。工房のオルドなら、預かったランタンのことを覚えてるはずだ。','森の休み小屋'],
  ['','ユアンは街へ戻り、工房を訪ねた。','街の工房'],
  ['オルド','いらっしゃい。刃の手入れか？','街の工房'],
  ['ユアン','それも頼みたいんだけど……イネスさんから、姉が持ち込んだランタンのことを聞けるかもしれないって。','街の工房'],
  ['オルド','姉さん？　名前を聞いてもいいか。','街の工房'],
  ['ユアン','ユアン・ベルン。姉はマレナです。','街の工房'],
  ['オルド','ベルン……マレナ・ベルンの弟か！　あいつは自分で直せるものは直してた。ここに持ち込むのは、金具が割れたり、油漏れが止まらなかったり、工房の道具が要る修理ばかりだったよ。','街の工房'],
  ['ユアン','直せないものだけ、ここに預けていたんですね。','街の工房'],
  ['オルド','最後に来たときも、暗い帰り道で火が消えないように、念入りに直していった。あの晩から、まだ顔を見せてねえ。','街の工房'],
  ['','オルドは作業台の引き出しから、一枚の絵札を取り出した。','街の工房'],
  ['オルド','門番の絵札だ。昔は森へ出るやつに、無事に帰れって渡したもんだ。持っていきな。姉さんを迎えに行くんだろう？','街の工房']
 ]
};

// Shared message window for story passages.
globalThis.oukanMessageWindow = (() => {
 let dialog, pages = [], index = 0, finish;
 function split(text) {
  const chunks = [];
  let rest = String(text || '');
  while (rest.length > 90) {
   let cut = Math.max(...['。','！','？','\n'].map(c => rest.lastIndexOf(c, 89))) + 1;
   if (cut < 25) cut = 90;
   while (cut < rest.length && '」』）】'.includes(rest[cut])) cut++;
   if (cut < rest.length && '「『（【'.includes(rest[cut-1])) cut--;
   chunks.push(rest.slice(0, cut));
   rest = rest.slice(cut);
  }
  if (rest) chunks.push(rest);
  return chunks;
 }
 function close() {
  const callback = finish;
  finish = null;
  dialog.close();
  callback?.();
 }
 function render() {
  const [speaker, line, place, visuals] = pages[index];
  dialog.querySelector('.message-place').textContent = place || '往還の灯火';
  dialog.querySelector('.message-speaker').textContent = speaker || '語り';
  dialog.querySelector('.message-line').textContent = line;
  dialog.querySelector('.message-count').textContent = (index + 1) + ' / ' + pages.length;
  const portrait = dialog.querySelector('.message-portrait');
  const names = visuals || [speaker];
  const images = [portrait, dialog.querySelector('.message-portrait-secondary')];
  images.forEach((img, i) => {
   const src = names[i] && globalThis.storyMessagePortrait?.(names[i]) || '';
   img.hidden = !src;
   if (src) img.src = src;
   else img.removeAttribute('src');
  });
  dialog.querySelector('.message-portraits').hidden = images.every(img => img.hidden);
  dialog.querySelector('.message-hint').textContent = index === pages.length - 1 ? 'タップして閉じる' : 'タップして読み進める ▸';
 }
 function open(lines, onFinish) {
  if (!dialog) {
   dialog = document.createElement('dialog');
   dialog.className = 'story-message-window';
   dialog.setAttribute('aria-label', '物語のメッセージ');
   dialog.innerHTML = '<div class="message-sheet" tabindex="0" role="group" aria-label="タップして読み進める"><div class="message-heading"><p class="message-speaker"></p><p class="message-place"></p></div><div class="message-content"><div class="message-portraits" hidden><img class="message-portrait" alt="" hidden><img class="message-portrait message-portrait-secondary" alt="" hidden></div><div class="message-copy"><p class="message-line" aria-live="polite"></p></div></div><div class="message-controls"><small class="message-count"></small><button type="button" data-message-skip aria-label="会話をスキップ">SKIP</button><span class="message-hint"></span><span class="message-indicator" aria-hidden="true">▼</span></div></div>';
   document.body.append(dialog);
   const advance = () => {
    if (index >= pages.length - 1) close();
    else { index++; render(); }
   };
   dialog.querySelector('.message-sheet').addEventListener('click', e => {
    if (!e.target.closest('button')) advance();
   });
   dialog.querySelector('.message-sheet').addEventListener('keydown', e => {
    if (e.target.closest('button') || !['Enter',' '].includes(e.key)) return;
    e.preventDefault(); advance();
   });
   dialog.querySelector('[data-message-skip]').addEventListener('click', close);
   dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  }
  pages = lines.flatMap(([speaker, line, place, visuals]) => {
   const prefix = speaker && String(line).startsWith(speaker+'「');
   const clean = prefix && String(line).endsWith('」') ? String(line).slice(speaker.length+1,-1) : line;
   return split(clean).map(part => [speaker, part, place, visuals]);
  });
  if (!pages.length) { onFinish?.(); return; }
  index = 0;
  finish = onFinish;
  render();
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.message-sheet').focus();
 }
 document.addEventListener('click', e => {
  const button = e.target.closest('[data-story-read]');
  if (!button) return;
  try { open(JSON.parse(decodeURIComponent(button.dataset.storyRead))); } catch (_) {}
 });
 return {open};
})();
