/* =========================================================
   입덕 계기 페이지: LP 플레이어
   - 팬 한 명의 입덕 이야기 = 곡 하나. 모든 이야기가 오른쪽 '트랙 목록'에 쭉 있어요.
   - ▶ 재생: 레코드가 돌고 바늘이 내려오며, 한 곡(이야기)이 끝나면 다음 곡으로 자동으로 넘어가요.
     ❚❚ 정지 · ⏮ 이전 · ⏭ 다음 · 목록에서 곡을 눌러 바로 듣기
   - 곡 길이는 이야기 길이에 맞춰 정해져요. (긴 이야기 = 긴 곡 → 읽을 시간이 넉넉하게)
   - 위쪽 '입덕 포인트' 버튼을 누르면 그 포인트로 입덕한 이야기만 모아 들어요.
   (참고: Saviom 음악 스트리밍 시안 — 왼쪽 반쯤 보이는 레코드 + 오른쪽 큰 제목과 트랙 목록)
   ========================================================= */

// ★ 바꿔볼 수 있는 값
const AUTOPLAY = true;        // 들어오자마자 자동 재생할지 (움직임 줄이기를 켠 사람은 자동 재생 안 해요)
const SEC_BASE = 6;           // 곡 길이 = 6초 + 글자 수 × 0.08초 (최대 18초)
const SEC_PER_CHAR = 0.08;
const SEC_MAX = 18;
const COVER_COLORS = ['#ffd76a', '#b5dc63', '#ffb867', '#ffe9a8', '#9db6ff', '#c7e48a'];

const calmV = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1) 곡 목록 만들기 (입덕 시기 순서로) ---------- */
const allTracks = LETTERS.map((item, i) => ({ ...item, i }))
  .filter(t => t.story)                                       // 입덕 계기가 있는 팬만
  .sort((a, b) => (a.since || '').localeCompare(b.since || ''));
let list = allTracks;          // 지금 재생 목록 (분류를 고르면 바뀜)
let now = 0;                   // 지금 곡 번호 (list 안에서)
let playing = false;
let elapsed = 0;               // 지금 곡을 몇 초 들었는지
let last = 0;

const lenOf = t => Math.min(SEC_MAX, SEC_BASE + t.story.length * SEC_PER_CHAR);
const mmss = sec => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');

const turntable = document.getElementById('turntable');
const tracksEl = document.getElementById('tracks');
const playBtn = document.getElementById('lp-play');
document.getElementById('lp-sub').textContent = '재현이에게 빠진 순간들 · ' + allTracks.length + ' tracks';

/* ---------- 2) 입덕 포인트 분류 버튼 ---------- */
const pointsEl = document.getElementById('lp-points');
const counts = {};
allTracks.forEach(t => { const p = t.point || '기타'; counts[p] = (counts[p] || 0) + 1; });
const chips = [['전체', allTracks.length], ...Object.entries(counts).sort((a, b) => b[1] - a[1])];   // 많은 순서
chips.forEach(([name, n], k) => {
  const b = document.createElement('button');
  b.className = 'chip' + (k === 0 ? ' on' : '');
  b.textContent = name + ' ' + n;
  b.addEventListener('click', () => {
    pointsEl.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
    list = k === 0 ? allTracks : allTracks.filter(t => (t.point || '기타') === name);
    buildTracks();
    select(0, playing);
  });
  pointsEl.appendChild(b);
});

/* ---------- 3) 트랙 목록 ---------- */
function buildTracks() {
  tracksEl.innerHTML = '';
  list.forEach((t, k) => {
    const li = document.createElement('li');
    const row = document.createElement('button');
    row.className = 'track';
    const no = document.createElement('span'); no.className = 'no'; no.textContent = String(k + 1).padStart(2, '0');
    const cover = document.createElement('span'); cover.className = 'cover';
    cover.style.background = COVER_COLORS[t.i % COVER_COLORS.length];
    cover.textContent = t.name.slice(0, 1);                      // 앨범 커버 대신 닉네임 첫 글자
    const text = document.createElement('span'); text.className = 'tx';
    const title = document.createElement('b'); title.textContent = t.point || '입덕 이야기';
    const meta = document.createElement('span'); meta.textContent = t.name + ' · since ' + t.since;
    text.append(title, meta);
    const len = document.createElement('span'); len.className = 'len'; len.textContent = mmss(lenOf(t));
    row.append(no, cover, text, len);
    row.addEventListener('click', () => select(k, true));
    li.appendChild(row);
    tracksEl.appendChild(li);
  });
}

/* ---------- 4) 곡 고르기 · 재생 · 정지 ---------- */
function select(k, autoplay) {
  if (!list.length) return;
  now = (k + list.length) % list.length;                       // 끝에서 다음 → 처음으로
  elapsed = 0;
  const t = list[now];
  [...tracksEl.children].forEach((li, j) => li.firstChild.classList.toggle('on', j === now));
  // 목록 '안에서만' 지금 곡이 보이게 스크롤 (scrollIntoView 는 페이지 전체가 움직여서 안 써요)
  const row = tracksEl.children[now];
  if (row) tracksEl.scrollTo({ top: row.offsetTop - 40, behavior: calmV ? 'auto' : 'smooth' });
  document.getElementById('rl-no').textContent = String(now + 1).padStart(2, '0');
  document.getElementById('rl-title').textContent = t.point || '';
  document.getElementById('np-title').textContent = t.point || '입덕 이야기';
  document.getElementById('np-meta').textContent = 'From. ' + t.name + ' · since ' + t.since;
  document.getElementById('np-text').textContent = t.story;
  document.getElementById('record').style.setProperty('--label', COVER_COLORS[t.i % COVER_COLORS.length]);
  updateTime();
  // 새 곡: 글이 아래에서 살짝 올라오며 바뀌기
  if (!calmV) document.getElementById('lp-now').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
  setPlaying(autoplay);
}

function setPlaying(on) {
  playing = on;
  turntable.classList.toggle('playing', on);                    // CSS: 레코드 회전 + 바늘 내려옴
  playBtn.textContent = on ? '❚❚' : '▶';
  playBtn.setAttribute('aria-label', on ? '정지' : '재생');
  last = performance.now();
}

function updateTime() {
  const len = lenOf(list[now]);
  document.getElementById('lp-bar').style.transform = `scaleX(${elapsed / len})`;
  document.getElementById('lp-time').textContent = mmss(elapsed) + ' / ' + mmss(len);
}

function loop(t) {
  if (playing) {
    elapsed += (t - last) / 1000;
    if (elapsed >= lenOf(list[now])) select(now + 1, true);    // 한 곡 끝 → 다음 곡 자동으로
    else updateTime();
  }
  last = t;
  requestAnimationFrame(loop);
}

playBtn.addEventListener('click', () => setPlaying(!playing));
document.getElementById('lp-prev').addEventListener('click', () => select(now - 1, playing));
document.getElementById('lp-next').addEventListener('click', () => select(now + 1, playing));
document.getElementById('np-open').addEventListener('click', () => openLetter(list[now].i, document.getElementById('lp-now')));
document.addEventListener('keydown', e => {
  if (dialog.open) return;
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPlaying(!playing); }   // 스페이스바 = 재생/정지
  if (e.key === 'ArrowRight') select(now + 1, playing);
  if (e.key === 'ArrowLeft') select(now - 1, playing);
});

/* ---------- 시작 ---------- */
buildTracks();
select(0, false);
if (AUTOPLAY && !calmV) setTimeout(() => setPlaying(true), 800);
requestAnimationFrame(loop);
