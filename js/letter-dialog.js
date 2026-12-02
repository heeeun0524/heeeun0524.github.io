/* =========================================================
   편지 창 (팬 한 명의 편지 전체 보기) — 세 페이지가 같이 써요
   - 나에게 재현이란(letters.html): 모자이크 글자를 누르면
   - 입덕 계기(story.html): 레코드판의 동그라미를 누르면
   - 생일 축하 메시지(messages.html): 카드를 누르면
   openLetter(번호, 누른요소) 를 부르면 누른 자리에서 창이 뒤집히며 커져요.
   (HTML 에 <dialog class="letter" id="letter"> 가 있어야 해요)
   ========================================================= */

const dialog = document.getElementById('letter');
const calmD = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let openedCard = null;

/* ---------- 편지 창 열기: 누른 자리에서 뒤집히며 커지기 ---------- */
function openLetter(i, card) {
  const item = LETTERS[i];
  document.getElementById('l-no').textContent = 'Letter ' + String(i + 1).padStart(3, '0');
  document.getElementById('l-keyword').textContent = item.answer || item.point || '';   // '나에게 재현이란' 답을 제목처럼 크게
  const since = document.getElementById('l-since');
  if (since) since.textContent = item.since ? 'Since ' + item.since : '';
  document.getElementById('l-name').textContent = 'From. ' + item.name;
  fill('l-story', item.story);
  fill('l-message', item.message);
  dialog.showModal();
  openedCard = card;
  if (calmD) return;

  // FLIP: 창을 카드 자리·크기에서 출발시켜, 반 바퀴(180도) 뒤집으며 제자리로
  const from = card.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  const move = `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  card.style.visibility = 'hidden';
  dialog.animate([
    { transform: move + ' rotateY(180deg)', opacity: 0.6 },
    { transform: 'rotateY(0deg)', opacity: 1 }
  ], { duration: 700, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  dialog.querySelectorAll('.letter-inner > *').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
    { duration: 500, delay: 350 + k * 60, easing: 'ease-out', fill: 'backwards' }));
}

// 내용이 비어 있으면 그 칸은 숨기기
function fill(id, value) {
  const box = document.getElementById(id);
  box.hidden = !value;
  box.querySelector('.body').textContent = value || '';
}

// 닫기: 다시 카드 자리로 줄어들며 뒤집히기
function closeLetter() {
  if (!dialog.open) return;
  const card = openedCard;
  const done = () => { dialog.close(); if (card) card.style.visibility = ''; };
  if (calmD || !card) return done();
  card.style.visibility = '';
  const from = card.getBoundingClientRect();
  card.style.visibility = 'hidden';
  const to = dialog.getBoundingClientRect();
  const move = `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  dialog.animate([
    { transform: 'rotateY(0deg)', opacity: 1 },
    { transform: move + ' rotateY(-180deg)', opacity: 0.4 }
  ], { duration: 450, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' })
    .finished.then(() => { done(); dialog.getAnimations().forEach(a => a.cancel()); });
}

// 닫기: X 버튼, 바깥 클릭, ESC 키
document.getElementById('l-close').addEventListener('click', closeLetter);
dialog.addEventListener('click', e => { if (e.target === dialog) closeLetter(); });
dialog.addEventListener('cancel', e => { e.preventDefault(); closeLetter(); });
