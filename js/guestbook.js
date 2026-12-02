/* =========================================================
   방명록: Firebase(구글 무료 데이터베이스)에 메시지 저장·불러오기
   + 움직임 (스타버스트 컨셉)
     · 첫 부분: 가운데 '재현이 별' 둘레를 방명록 칩들이 두 개의 궤도로 공전해요
       (마우스를 올려도 멈추지 않아요. 뒤쪽을 지나는 칩은 별 뒤로 숨어요)
     · 재현이 별을 누르면 별 속으로 빨려 들어가듯 확대되며 '세부 내용(방명록 전체)'으로 넘어가요
     · '축하 한마디 남기기' 알약 버튼이 그대로 커져서 쓰기 창이 돼요 (모양이 바뀌는 카드)
     · 보내면 별이 날아가고, 메시지는 유리 카드로 붙어요
   ※ Firebase 연결 전에는 '예시 메시지'를 보여줘서 움직임을 미리 볼 수 있어요.
   ========================================================= */

// ★ 8교시에서 Firebase 콘솔에서 복사한 내용으로 이 부분을 통째로 바꿔요
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "000000000000",
  appId: "YOUR_APP_ID"
};

const PAGE_SIZE = 40;          // 한 번에 불러올(보여줄) 메시지 개수
const NAME_MAX = 20;           // 이름 최대 글자 수
const MSG_MAX = 300;           // 메시지 최대 글자 수
const WAIT_SECONDS = 30;       // 연속으로 글 못 쓰게 기다리는 시간 (도배 방지)
const FIREBASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
const ORBIT_SPEED = 7;         // ★ 궤도가 도는 빠르기 (1초에 몇 도). 0이면 멈춰요
const ORBITS = [               // ★ 궤도: [별 개수, 가로 반지름(무대의 몇 %), 세로 반지름, 방향(1 = 시계, -1 = 반시계)]
  [50, 0.28, 0.17, 1],         //   방명록 하나 = 작은 별 하나. 궤도가 다 차면 더 늘지 않아요
  [80, 0.4, 0.25, -1],
  [130, 0.52, 0.35, 1],
];
const NOTE_COLORS = ['#ffe07a', '#b9e86a', '#8fc7ff', '#5fd6ff', '#b9a6ff', '#ffc38a', '#9ff0d4', '#fff4d6'];   // ★ 궤도 별 색 (차례대로)

// Firebase 연결 전 미리보기용 예시 메시지 (연결하면 자동으로 안 보여요)
const DEMO = [
  { name: '예시1', message: '재현아 생일 축하해! Firebase 를 연결하기 전에는 이런 예시 메시지가 보여요.' },
  { name: '예시2', message: '올해도 행복한 일만 가득하길 ✦' },
  { name: '예시3', message: '긴 메시지도 괜찮아요. 줄이 길어지면 카드가 알아서 길어져요. 300자까지 쓸 수 있어요.' },
];
// ⬇ 예시를 450개로 늘려서 많을 때 어떻게 보이는지 미리 봐요 (Firebase 를 연결하면 자동으로 안 보여요)
for (let i = 4; i <= 450; i++) DEMO.push({ name: '원도어' + i, message: ['생일 축하해!', '사랑은 넘쳐야 해 ✦', '태어나줘서 고마워', '오늘은 재현이의 날!', '항상 응원할게, 재현아', '12월 4일을 축하해요'][i % 6] });

const form = document.getElementById('gb-form');
const nameInput = document.getElementById('gb-name');
const msgInput = document.getElementById('gb-msg');
const countEl = document.getElementById('gb-count');
const statusEl = document.getElementById('gb-status');
const submitBtn = document.getElementById('gb-submit');
const listEl = document.getElementById('gb-list');
const moreBtn = document.getElementById('gb-more');
const meter = document.getElementById('gb-meter');
const sheet = document.getElementById('gb-sheet');
const openBtn = document.getElementById('gb-open');
const orbit = document.getElementById('gb-orbit');
const listStatus = document.getElementById('gb-status-list');
const calmG = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let noteCount = 0;             // 지금까지 붙인 포스트잇 수 (색·기울기·순서에 써요)

// 글자 수 세기 + 막대 채우기 (90%를 넘으면 분홍색으로 '거의 다 찼어요' 알려주기)
function updateCount() {
  const n = msgInput.value.length;
  countEl.textContent = n + ' / ' + MSG_MAX;
  meter.style.width = (n / MSG_MAX * 100) + '%';
  meter.classList.toggle('full', n > MSG_MAX * 0.9);
}
msgInput.addEventListener('input', updateCount);

/* ---------- 궤도: 재현이 별 둘레를 도는 방명록 칩 ---------- */
const orbitChips = [];         // { el, ring, slot }
let orbitAngle = 0;
function addOrbitName(name, message) {             // 방명록 하나가 들어오면 → 궤도에 작은 별 하나 (글은 보여주지 않아요)
  let ring = ORBITS.findIndex((o, i) => orbitChips.filter(c => c.ring === i).length < o[0]);
  if (ring < 0) return;                              // 궤도가 꽉 차면 더 안 넣어요
  const n = orbitChips.length;
  const chip = document.createElement('span');
  chip.className = 'orbit-star';
  const size = 7 + (n * 37 % 11);                    // 별 크기 7~17px
  chip.style.cssText = `width:${size}px;height:${size}px;color:${NOTE_COLORS[n % NOTE_COLORS.length]};--tw:${(n * 0.37) % 3}s`;
  chip.innerHTML = `<svg viewBox="0 0 24 24"><path d="${starPathD(randomStar())}" fill="currentColor"/></svg>`;
  orbit.appendChild(chip);
  orbitChips.push({ el: chip, ring, slot: orbitChips.filter(c => c.ring === ring).length, jit: ((n * 53) % 21 - 10) / 100 });
}
function drawOrbit() {
  const W = orbit.clientWidth, H = orbit.clientHeight;
  orbitChips.forEach(c => {
    const [count, rx, ry, dir] = ORBITS[c.ring];
    const a = (dir * orbitAngle + c.slot * 360 / count + c.ring * 15) * Math.PI / 180;
    const x = Math.cos(a) * W * rx * (1 + c.jit), y = Math.sin(a) * H * ry * (1 + c.jit);   // 살짝 흩어진 띠처럼
    const front = Math.sin(a);                      // 1 = 앞쪽(아래), -1 = 뒤쪽(위)
    const s = 0.78 + (front + 1) * 0.14;            // 앞쪽일수록 크게 = 입체감
    c.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
    c.el.style.zIndex = front > 0 ? 3 : 1;          // 뒤쪽을 지날 땐 별(2) 뒤로
    c.el.style.opacity = (0.55 + (front + 1) * 0.225).toFixed(2);
  });
}
let lastTime = performance.now();
function orbitLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!calmG) orbitAngle += ORBIT_SPEED * dt;       // 마우스를 올려도 멈추지 않아요
  drawOrbit();
  requestAnimationFrame(orbitLoop);
}
requestAnimationFrame(orbitLoop);

/* ---------- 재현이 별을 누르면: 별 속으로 빨려 들어가며(줌인) 방명록 전체 보기 ---------- */
const hero = document.getElementById('gb-hero');
const detail = document.getElementById('gb-detail');
const jhStar = document.getElementById('jh-star');
jhStar.addEventListener('click', () => {
  const r = jhStar.getBoundingClientRect();
  const done = () => {
    hero.hidden = true; detail.hidden = false; scrollTo(0, 0);
    if (!calmG) detail.animate([{ opacity: 0, transform: 'scale(1.15)', filter: 'blur(14px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  if (calmG) return done();
  starBurst(r.left + r.width / 2, r.top + r.height / 2, { count: 30, spread: 1.6 });
  const flash = document.createElement('div');
  flash.className = 'zoom-flash';
  document.body.appendChild(flash);
  flash.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }, { opacity: 0 }], { duration: 1300, easing: 'ease-in-out' }).finished.then(() => flash.remove());
  jhStar.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(28) rotate(40deg)' }], { duration: 850, easing: 'cubic-bezier(.7,0,.3,1)' });
  orbit.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(2.4)' }], { duration: 700, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
  setTimeout(() => { done(); orbit.getAnimations().forEach(a => a.cancel()); }, 830);
});
document.getElementById('gb-back').addEventListener('click', () => {
  const done = () => { detail.hidden = true; hero.hidden = false; scrollTo(0, 0); };
  if (calmG) return done();
  detail.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.9)', filter: 'blur(10px)' }], { duration: 450, easing: 'ease' }).finished.then(() => {
    done();
    jhStar.animate([{ transform: 'scale(6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' });
  });
});

/* ---------- 쓰기 창: 알약 버튼이 그대로 커지기 ---------- */
// FLIP: 창을 버튼 자리·크기에서 출발시켜 제자리로. 동그란 모서리도 같이 풀려요
function morph(from, to, reverse) {
  const t = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  const frames = [
    { transform: t, borderRadius: '999px', opacity: 0.7 },
    { transform: 'none', borderRadius: '18px', opacity: 1 }
  ];
  return sheet.animate(reverse ? frames.reverse() : frames,
    { duration: reverse ? 380 : 560, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: reverse ? 'forwards' : 'none' });
}
openBtn.addEventListener('click', () => {
  sheet.showModal();
  nameInput.focus();
  if (calmG) return;
  const from = openBtn.getBoundingClientRect();
  morph(from, sheet.getBoundingClientRect(), false);
  openBtn.style.visibility = 'hidden';
  sheet.querySelectorAll('.gb-form > *').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: 400, delay: 200 + k * 40, easing: 'ease-out', fill: 'backwards' }));
});
function closeSheet() {
  if (!sheet.open) return;
  const done = () => { sheet.close(); openBtn.style.visibility = ''; sheet.getAnimations().forEach(a => a.cancel()); };
  if (calmG) return done();
  morph(openBtn.getBoundingClientRect(), sheet.getBoundingClientRect(), true).finished.then(done);
}
document.getElementById('gb-close').addEventListener('click', closeSheet);
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });

// 보내기 성공: 별이 오른쪽 위로 날아가요 (재현이 별에게)
function flyPlane() {
  if (calmG) return;
  submitBtn.querySelector('.plane').animate([
    { transform: 'none', opacity: 1 },
    { transform: 'translate(10px, -6px) rotate(-12deg)', opacity: 1, offset: 0.3 },
    { transform: 'translate(160px, -120px) rotate(180deg) scale(0.6)', opacity: 0 }
  ], { duration: 800, easing: 'cubic-bezier(.5, 0, .7, 1)' });
}

function setStatus(text) { statusEl.textContent = text; }

// 메시지 한 개를 포스트잇으로 붙이기 (textContent 를 써야 이상한 코드가 실행되지 않아 안전해요)
function render(data, atTop) {
  const item = document.createElement('article');
  item.className = 'gb-note';
  const tilt = ((Math.random() * 2 - 1) * 1.5).toFixed(1) + 'deg';   // 아주 살짝만 기울어진 유리 카드
  item.style.setProperty('--tilt', tilt);
  item.style.setProperty('--accent', ['var(--star)', 'var(--leaf)', 'var(--honey)', 'var(--sky)'][noteCount % 4]);

  const msg = document.createElement('p');
  msg.className = 'msg';
  msg.textContent = data.message;

  const who = document.createElement('div');
  who.className = 'who';
  const name = document.createElement('span');
  name.textContent = 'From. ' + data.name;
  const when = document.createElement('span');
  const d = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate() : new Date();
  when.textContent = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  who.append(name, when);

  item.append(msg, who);
  if (atTop) {
    listEl.prepend(item);
    // 방금 쓴 메시지: 위에서 '탁' 하고 도장 찍듯 붙기
    if (!calmG) item.animate([
      { transform: 'translateY(-40px) rotate(-8deg) scale(1.15)', opacity: 0 },
      { transform: `rotate(${tilt}) scale(0.96)`, opacity: 1, offset: 0.7 },
      { transform: `rotate(${tilt}) scale(1)`, opacity: 1 }
    ], { duration: 600, easing: 'cubic-bezier(.3, 1.4, .5, 1)' });
  } else {
    listEl.appendChild(item);
    reveal(item, noteCount);                         // 화면에 들어오면 차례로 나타나기 (common.js)
  }
  noteCount++;
  addOrbitName(data.name, data.message);
  document.getElementById('gb-total').textContent = noteCount.toLocaleString();
  document.getElementById('gb-count-hero').textContent = noteCount.toLocaleString();
}

async function start() {
  // 아직 Firebase 설정 전이면 안내만 하고 멈춤
  if (firebaseConfig.apiKey.startsWith('YOUR')) {
    setStatus('아직 Firebase 연결 전이에요. (8교시에서 연결해요)');
    submitBtn.disabled = true;
    let shownDemo = 0;                              // 예시 메시지를 40개씩 붙이기 (더 보기 버튼)
    const more = () => {
      DEMO.slice(shownDemo, shownDemo + PAGE_SIZE).forEach(item => render(item, false));
      shownDemo += PAGE_SIZE;
      moreBtn.hidden = shownDemo >= DEMO.length;
      document.getElementById('gb-total').textContent = DEMO.length.toLocaleString();
      document.getElementById('gb-count-hero').textContent = DEMO.length.toLocaleString();
    };
    moreBtn.addEventListener('click', more);
    more();
    DEMO.slice(PAGE_SIZE).forEach(d => addOrbitName(d.name, d.message));   // 나머지 예시도 궤도 별로만
    return;
  }

  // Firebase 도구 불러오기
  const { initializeApp } = await import(FIREBASE + 'firebase-app.js');
  const fs = await import(FIREBASE + 'firebase-firestore.js');
  const db = fs.getFirestore(initializeApp(firebaseConfig));
  const col = fs.collection(db, 'guestbook');

  let lastDoc = null;   // 마지막으로 불러온 메시지 (다음 20개를 불러올 기준)

  // 최신 메시지부터 20개씩 불러오기
  async function loadMore() {
    moreBtn.disabled = true;
    const parts = [col, fs.orderBy('createdAt', 'desc'), fs.limit(PAGE_SIZE)];
    if (lastDoc) parts.splice(2, 0, fs.startAfter(lastDoc));
    const snap = await fs.getDocs(fs.query(...parts));
    snap.forEach(doc => render(doc.data(), false));
    if (snap.docs.length) lastDoc = snap.docs[snap.docs.length - 1];
    moreBtn.hidden = snap.docs.length < PAGE_SIZE;   // 더 없으면 버튼 숨김
    moreBtn.disabled = false;
    if (!listEl.children.length) listStatus.textContent = '첫 번째 메시지를 남겨주세요!';
  }
  moreBtn.addEventListener('click', loadMore);

  // 글 남기기
  form.addEventListener('submit', async e => {
    e.preventDefault();   // 페이지가 새로고침되지 않게
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();

    if (!name || !message) return setStatus('이름과 메시지를 모두 적어주세요.');
    if (name.length > NAME_MAX) return setStatus('이름은 ' + NAME_MAX + '자까지 쓸 수 있어요.');
    if (message.length > MSG_MAX) return setStatus('메시지는 ' + MSG_MAX + '자까지 쓸 수 있어요.');

    let last = 0;
    try { last = Number(localStorage.getItem('gb-last')) || 0; } catch (err) {}
    const wait = Math.ceil((last + WAIT_SECONDS * 1000 - Date.now()) / 1000);
    if (wait > 0) return setStatus(wait + '초 뒤에 다시 남길 수 있어요.');

    submitBtn.disabled = true;
    setStatus('보내는 중…');
    try {
      await fs.addDoc(col, { name, message, createdAt: fs.serverTimestamp() });
      flyPlane();
      form.reset();
      updateCount();
      setTimeout(() => { closeSheet(); render({ name, message }, true); }, 700);   // 비행기가 날아간 뒤 창 닫고 붙이기
      try { localStorage.setItem('gb-last', String(Date.now())); } catch (err) {}
      setStatus('메시지를 남겼어요. 고마워요!');
    } catch (err) {
      console.error(err);
      setStatus('저장하지 못했어요. 오픈 전이거나 글자 수를 넘었을 수 있어요.');
    }
    submitBtn.disabled = false;
  });

  try {
    await loadMore();
  } catch (err) {
    console.error(err);
    setStatus('메시지를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.');
  }
}

start().catch(err => {
  console.error(err);
  setStatus('방명록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');
});
