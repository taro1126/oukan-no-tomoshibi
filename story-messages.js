globalThis.oukanStoryMessages = {
 caveAfter: [
  ['','梁の下で、男が片膝をついていた。傍らには、足を痛めた若い職人がいる。','坑道の外'],
  ['ガレス','俺はガレス。そこの子を先に頼む。','坑道の外'],
  ['','ユアンがトビンを支えて外へ出ると、オルドが駆け寄った。ガレスも救助に来た人たちと梁を固定し、坑道を出た。','坑道の外'],
  ['ガレス','名前を聞いてなかったな。ユアンか。覚えとく。','坑道の外'],
  ['オルド','助かった。トビンは俺が連れて帰る。','坑道の外'],
  ['オルド','街に戻ったら、道具屋の軒先にいる布商人を訪ねな。閉門の晩のことで、何か聞いたらしい。姉さんのことを尋ねてみるといい。','坑道の外']
 ],
 forest: [
  ['イネス','私はイネス・フェルン。森の道標の灯りを預かってる。閉門の晩なら、ランタンをいくつも積んだ荷車を覚えてるよ。女の行商人が連れていたんだ。'],
  ['イネス','怪物が街側への道を塞いでね。あの人は荷車を置いて、後ろにいた人たちを連れて向こうの門へ引き返したんだ。'],
  ['ユアン','ランタンを積んだ行商人……。姉さんかもしれない。そのあと、どうなったんですか？'],
  ['イネス','向こうの門まで無事に着いたかは、私にも分からないよ。'],
  ['イネス','あの人、よく客から預かったランタンを工房に持ち込んでいたから、オルドとは顔なじみのはずだよ。街に戻ったら、聞いてみたらどうだい？'],
  ['ユアン','ありがとう。工房へ寄ってみるよ'],
  ['オルド','いらっしゃい。刃の手入れか？'],
  ['ユアン','それも頼みたいんだけど……イネスさんに、ここなら姉のことを知っているかもしれないって'],
  ['オルド','姉さん？　名前を聞いてもいいか'],
  ['ユアン','ユアン・ベルン。姉はマレナといいます'],
  ['オルド','ベルン……マレナ・ベルンの弟か！　そりゃ気づかなかったな'],
  ['オルド','あいつなら、よく客から預かったランタンを持ってきたよ。自分じゃ直せないものがあると、次の便までに直してくれってな'],
  ['ユアン','そうだったんですか。姉さんがここに通っていたとは……'],
  ['オルド','ああ。最後に来たときも、修理したランタンを荷車に積んで出ていったよ。あの晩から、まだ顔を見せてねえ'],
  ['','オルドは作業台の引き出しから、一枚の絵札を取り出した。'],
  ['オルド','門番の絵札だ。昔は森へ出るやつに、無事に帰れって渡したもんだよ。持っていきな。姉さんを迎えに行くんだろう？']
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
