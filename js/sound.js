/* =========================================================
   효과음 + 배경 노래
   ★ 효과음: 버튼·편지·카드를 누를 때 sounds/pop.wav 가 '뽁' 하고 나요.
   ★ 배경 노래: sounds/bgm.mp3 파일을 올리면 오른쪽 아래 ♪ 버튼이 생겨요.
     누르면 노래가 켜지고/꺼져요. (브라우저 규칙상 자동 재생은 안 되고, 한 번 눌러야 나와요)
     켜 둔 상태는 다른 페이지로 넘어가도 기억해서, 페이지에 들어와 아무 데나 한 번 누르면 이어서 나와요.
   ========================================================= */
(() => {
  const SFX = 'sounds/pop.wav';    // 효과음 파일
  const SFX_VOLUME = 0.35;          // 효과음 크기 (0 ~ 1)
  const BGM = 'sounds/bgm.mp3';     // 배경 노래 파일 (없으면 ♪ 버튼이 안 보여요)
  const BGM_VOLUME = 0.4;           // 노래 크기 (0 ~ 1)

  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  /* ---------- 효과음 ---------- */
  const base = new Audio(SFX); base.preload = 'auto';
  function pop() {
    if (get('sound', 'on') === 'off') return;
    const a = base.cloneNode(); a.volume = SFX_VOLUME; a.play().catch(() => {});
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .letter, .card-btn, .chip, .track')) pop();
  }, true);

  /* ---------- 배경 노래 ---------- */
  const bgm = new Audio(BGM); bgm.loop = true; bgm.volume = BGM_VOLUME; bgm.preload = 'none';
  const btn = document.createElement('button');
  btn.className = 'bgm-btn'; btn.type = 'button'; btn.hidden = true;
  btn.setAttribute('aria-label', '배경 노래 켜기/끄기');
  btn.innerHTML = '<span aria-hidden="true">♪</span>';
  const st = document.createElement('style');
  st.textContent = `.bgm-btn{position:fixed;right:calc(24px*var(--s,1) + 8px);bottom:calc(24px*var(--s,1) + 8px);z-index:50;width:56px;height:56px;border:0;border-radius:50%;
    background:url("images/game/btn-round.webp") center/100% 100% no-repeat;color:#c23b86;font-size:28px;line-height:1;cursor:pointer;transition:transform .15s}
    .bgm-btn:hover{transform:scale(1.08)} .bgm-btn.on span{display:inline-block;animation:bgmspin 2s linear infinite}
    .bgm-btn:not(.on){opacity:.65} .bgm-btn[hidden]{display:none}
    @keyframes bgmspin{50%{transform:translateY(-4px) rotate(-10deg)}}`;
  document.head.appendChild(st);
  document.body.appendChild(btn);

  function play() { bgm.play().then(() => btn.classList.add('on')).catch(() => btn.classList.remove('on')); }
  function stop() { bgm.pause(); btn.classList.remove('on'); }
  btn.addEventListener('click', () => {
    if (bgm.paused) { set('bgm', 'on'); play(); } else { set('bgm', 'off'); stop(); }
  });
  /* 노래 파일이 있을 때만 버튼 보이기 */
  fetch(BGM, { method: 'HEAD' }).then((r) => { if (r.ok) btn.hidden = false; }).catch(() => {
    /* 내 컴퓨터에서 파일로 열면 확인이 안 돼서 그냥 보여줘요 */
    if (location.protocol === 'file:') btn.hidden = false;
  });
  /* 켜 둔 상태면 첫 클릭 때 이어서 재생 (이어 듣기 위치도 기억) */
  const at = parseFloat(get('bgm-at', '0')) || 0;
  if (get('bgm', 'off') === 'on') {
    const resume = (e) => { if (e.target.closest('.bgm-btn')) return; bgm.currentTime = at; play(); };
    document.addEventListener('pointerdown', resume, { once: true });
  }
  addEventListener('pagehide', () => { if (!bgm.paused) set('bgm-at', String(bgm.currentTime)); });
})();
