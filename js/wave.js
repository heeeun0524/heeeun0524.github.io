/* =========================================================
   화면 전환: 파스텔 물결이 밀려와 화면을 휩쓸고 지나가요
   - window.waveGo(콜백) : 물결로 덮은 뒤 콜백 → 다시 걷혀요 (같은 페이지 안 장면 바꿀 때)
   - window.waveTo(주소)  : 물결로 덮은 뒤 그 페이지로 이동 (새 페이지는 물결이 걷히며 열려요)
   - 다른 페이지로 가는 <a> 링크는 자동으로 물결이 쳐요
   ★ 색은 아래 COLORS, 속도는 SPEED 에서 바꿔요
   ========================================================= */
(() => {
  const COLORS = ['#c4f3ff', '#ffd6ea', '#fff3b3'];   // 하늘 · 분홍 · 노랑 물결
  const SPEED = 620;                                    // 물결이 덮는 시간(ms)
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .wave-wrap{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden}
  .wave-wrap.on{pointer-events:auto}
  .wave-layer{position:absolute;top:-10vh;height:120vh;width:150vw;left:0;transform:translateX(-160vw)}
  .wave-layer svg{position:absolute;inset:0;width:100%;height:100%}
  .wave-layer .bob{position:absolute;inset:0;animation:wave-bob .9s ease-in-out infinite alternate}
  .wave-bubble{position:absolute;border-radius:50%;background:rgba(255,255,255,.75);border:3px solid rgba(255,255,255,.95);
    box-shadow:inset -6px -6px 0 rgba(160,220,255,.35);animation:wave-rise 1.2s ease-in-out infinite alternate}
  .wave-wrap.in .wave-layer{animation:wave-in var(--sp) cubic-bezier(.55,.05,.35,1) forwards}
  .wave-wrap.out .wave-layer{transform:translateX(0);animation:wave-out var(--sp) cubic-bezier(.55,.05,.35,1) forwards}
  .wave-swept{animation:wave-swept var(--sp) cubic-bezier(.5,0,.4,1) forwards}
  @keyframes wave-in{0%{transform:translateX(-160vw)}100%{transform:translateX(-25vw)}}
  @keyframes wave-out{0%{transform:translateX(-25vw)}100%{transform:translateX(110vw)}}
  @keyframes wave-bob{0%{transform:translateY(-2.5vh) rotate(-1deg)}100%{transform:translateY(2.5vh) rotate(1deg)}}
  @keyframes wave-rise{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-30px) scale(1.12)}}
  @keyframes wave-swept{0%{transform:none}35%{transform:translateX(-1.5%) rotate(-1deg)}100%{transform:translateX(9%) translateY(-2%) rotate(4deg) scale(.96);filter:blur(2px)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* 양쪽 가장자리가 물결 모양인 긴 띠 */
  const edge = 'M14,0 C24,6 4,12 14,18 C24,24 4,30 14,36 C24,42 4,48 14,54 C24,60 4,66 14,72 C24,78 4,84 14,90 C24,96 4,100 14,100 ' +
               'L186,100 C196,96 176,90 186,84 C196,78 176,72 186,66 C196,60 176,54 186,48 C196,42 176,36 186,30 C196,24 176,18 186,12 C196,6 176,2 186,0 Z';
  const wrap = document.createElement('div');
  wrap.className = 'wave-wrap'; wrap.setAttribute('aria-hidden', 'true');
  wrap.style.setProperty('--sp', SPEED + 'ms');
  COLORS.forEach((c, i) => {
    const l = document.createElement('div'); l.className = 'wave-layer';
    l.style.animationDelay = (i * 90) + 'ms';
    l.innerHTML = `<div class="bob" style="animation-delay:${-i * .3}s"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="${edge}" fill="${c}"/></svg></div>`;
    if (i === COLORS.length - 1) {
      for (let k = 0; k < 14; k++) {
        const b = document.createElement('i'); b.className = 'wave-bubble';
        const sz = 18 + Math.random() * 46;
        b.style.cssText = `width:${sz}px;height:${sz}px;left:${10 + Math.random() * 80}%;top:${10 + Math.random() * 80}%;animation-delay:${-Math.random()}s`;
        l.appendChild(b);
      }
    }
    wrap.appendChild(l);
  });
  document.body.appendChild(wrap);

  const total = SPEED + (COLORS.length - 1) * 90;
  const scene = () => document.querySelector('.stage > .scene:not([hidden])');

  function cover(cb) {
    if (CALM) return cb();
    wrap.className = 'wave-wrap on in';
    const sc = scene(); if (sc) sc.classList.add('wave-swept');
    setTimeout(cb, total);
  }
  function uncover() {
    document.querySelectorAll('.wave-swept').forEach((e) => e.classList.remove('wave-swept'));
    if (CALM) { wrap.className = 'wave-wrap'; return; }
    wrap.className = 'wave-wrap on out';
    setTimeout(() => { wrap.className = 'wave-wrap'; }, total + 50);
  }

  window.waveGo = (cb) => cover(() => { cb(); setTimeout(uncover, 80); });
  window.waveTo = (href) => cover(() => {
    try { sessionStorage.setItem('waveIn', '1'); } catch (e) {}
    location.href = href;
  });

  /* 이 페이지가 물결을 타고 들어왔으면 물결이 걷히며 열려요 */
  let came = false;
  try { came = sessionStorage.getItem('waveIn') === '1'; sessionStorage.removeItem('waveIn'); } catch (e) {}
  if (came && !CALM) { wrap.className = 'wave-wrap on out'; setTimeout(() => { wrap.className = 'wave-wrap'; }, total + 50); }
  /* 뒤로 가기로 돌아왔을 때 물결이 남아 있지 않게 */
  addEventListener('pageshow', (e) => { if (e.persisted) { wrap.className = 'wave-wrap'; document.querySelectorAll('.wave-swept').forEach((x) => x.classList.remove('wave-swept')); } });

  /* 다른 페이지로 가는 링크는 자동으로 물결 */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^https?:/.test(href) || href.startsWith('mailto:')) return;
    e.preventDefault();
    window.waveTo(href);
  });
})();
