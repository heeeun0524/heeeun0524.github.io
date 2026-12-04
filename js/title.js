/* =========================================================
   맨 처음 화면: 게임 타이틀 (처음부터 / 이어서 하기 / 메인 메뉴 / 방명록 / 설정)
   - 마우스로 고르거나 ↑ ↓ 로 고르고 Enter.
   - 이번 방문에서 한 번 고르면 다시 나오지 않아요 (메뉴에서 돌아올 때도 안 나와요).
   ========================================================= */

(function () {
  const ts = document.getElementById('title-screen');
  if (!ts) return;
  const html = document.documentElement;
  if (html.classList.contains('title-seen')) {             // 이미 봤거나 메뉴로 돌아온 경우
    try { sessionStorage.setItem('titleSeen', '1'); } catch (e) {}
    ts.remove();
    return;
  }
  html.classList.add('title-on');

  const items = [...ts.querySelectorAll('.ts-item')];
  let cur = 0;

  // '이어서 하기': 지난번에 마지막으로 본 방. 처음 온 사람은 흐리게
  let last = null;
  try { last = localStorage.getItem('lastRoom'); } catch (e) {}
  const lastName = last && (PAGES.find(p => p[1] === last) || [])[0];
  const cont = ts.querySelector('[data-act="continue"]');
  if (lastName) document.getElementById('ts-last').textContent = lastName;
  else { cont.disabled = true; cont.setAttribute('aria-disabled', 'true'); }

  function select(i, focus = true, dir = 1) {
    const n = items.length;
    cur = (i % n + n) % n;
    let guard = n;
    while (items[cur].disabled && guard--) cur = (cur + dir + n) % n;   // 흐린 칸은 건너뛰어요
    items.forEach((b, j) => b.classList.toggle('on', j === cur));
    if (focus) items[cur].focus({ preventScroll: true });
  }
  items.forEach((b, i) => {
    b.addEventListener('mouseenter', () => { if (!b.disabled) select(i, false); });
    b.addEventListener('click', () => act(b.dataset.act, b));
  });

  // 타이틀 닫기 (아래 화면이 드러나요)
  function close(then) {
    try { sessionStorage.setItem('titleSeen', '1'); } catch (e) {}
    const done = () => { ts.remove(); html.classList.remove('title-on'); then && then(); };
    if (CALM) return done();
    ts.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.04)', filter: 'blur(6px)' }], { duration: 600, easing: 'ease', fill: 'forwards' }).finished.then(done);
  }

  // 다이어리·촛불을 건너뛰고 바로 메인 메뉴
  function skipToMenu() {
    try { sessionStorage.setItem('introSeen', '1'); sessionStorage.setItem('lightsOn', '1'); } catch (e) {}
    document.getElementById('intro')?.remove();
    document.getElementById('lights')?.remove();
    html.classList.remove('intro-on', 'lights-off');
    html.classList.add('intro-seen', 'lights-seen', 'lights-on');
    window.dispatchEvent(new Event('lights-on'));          // 메뉴 버튼이 톡톡 나타나고, 유리병에 별이 쌓이기 시작해요
    document.getElementById('hub')?.scrollIntoView();
  }

  function act(what, btn) {
    if (btn && btn.disabled) return;
    try { playSound('sounds/pop.wav', 0.3); } catch (e) {}
    if (btn) { const r = btn.getBoundingClientRect(); starBurst(r.left + r.width / 2, r.top + r.height / 2, { count: 14 }); }
    if (what === 'start') {
      if (document.getElementById('intro') || document.getElementById('lights')) close();   // 바로 뒤에 다이어리·촛불이 기다리고 있어요
      else {                                               // 이번 방문에서 이미 했으면 처음부터 다시
        try { sessionStorage.removeItem('introSeen'); sessionStorage.removeItem('lightsOn'); sessionStorage.setItem('titleSeen', '1'); } catch (e) {}
        location.reload();
      }
    } else if (what === 'continue' && last) {
      close(() => goToPage(last));
    } else if (what === 'menu') {
      skipToMenu(); close();
    } else if (what === 'guestbook') {
      try { sessionStorage.setItem('titleSeen', '1'); } catch (e) {}
      goToPage('guestbook.html');
    } else if (what === 'settings') {
      openSettings();
    }
  }

  // ---- 설정 창: 효과음 · 반짝이는 별 ----
  const win = document.getElementById('ts-settings');
  const soundBtn = document.getElementById('ts-sound');
  const fxBtn = document.getElementById('ts-fx');
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  function paint() {
    const s = get('sound', 'on') !== 'off', f = get('fx', 'on') !== 'off';
    soundBtn.textContent = s ? 'ON' : 'OFF'; soundBtn.setAttribute('aria-pressed', s);
    fxBtn.textContent = f ? 'ON' : 'OFF'; fxBtn.setAttribute('aria-pressed', f);
  }
  soundBtn.addEventListener('click', () => {
    try { localStorage.setItem('sound', get('sound', 'on') === 'off' ? 'on' : 'off'); } catch (e) {}
    paint(); playSound('sounds/pop.wav', 0.3);
  });
  fxBtn.addEventListener('click', () => {
    const t = document.querySelector('.fx-toggle');
    if (t) t.click();                                      // 메뉴의 '별 끄기' 버튼과 같은 일을 해요
    else try { localStorage.setItem('fx', get('fx', 'on') === 'off' ? 'on' : 'off'); } catch (e) {}
    paint();
  });
  function openSettings() { paint(); win.hidden = false; soundBtn.focus(); }
  function closeSettings() { win.hidden = true; select(cur); }
  win.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeSettings));

  // ---- 키보드 ----
  document.addEventListener('keydown', e => {
    if (!ts.isConnected || html.classList.contains('locked')) return;
    if (!win.hidden) { if (e.key === 'Escape') closeSettings(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1, true, -1); }
    else if (e.key === 'Enter' && document.activeElement && !document.activeElement.classList.contains('ts-item')) { e.preventDefault(); act(items[cur].dataset.act, items[cur]); }
  });

  select(0, false);
  if (!CALM) items.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 500 + i * 90, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }));
})();
