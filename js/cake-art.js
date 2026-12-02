/* =========================================================
   빈티지 생일 케이크 그림 (SVG) 만들기
   - 생크림 조개 짜기(셸 파이핑) · 리본처럼 늘어진 크림 장식(갈런드) · 체리 · 유리 케이크 스탠드
   - vintageCake({ candle: true }) 를 부르면 케이크 그림(글자)을 돌려줘요.
     홈의 촛불 화면이 이 그림을 써요.
   ★ 아래 CAKE_ART 의 색만 바꿔도 케이크 분위기가 바뀌어요.
   ========================================================= */
const CAKE_ART = {
  cream: ['#efe4d2', '#fffaf1', '#fffdf8', '#f1e6d4'],   // 크림 몸통 (왼쪽 그림자 → 가운데 밝게 → 오른쪽 그림자)
  shell: '#fffaf0',          // 조개 모양 생크림
  garland1: '#a9c3ff',       // 아래층 늘어진 장식 (파스텔 하늘색)
  garland2: '#c7e48a',       // 위층 늘어진 장식 (연두)
  dragee: '#ffd76a',         // 장식 사이 작은 설탕 구슬 (노랑)
  cherry: '#d42a44',         // 체리 (케이크 위 과일만은 빨간색이 예뻐요)
  candle: ['#ffffff', '#b5dc63'],   // 초 줄무늬
};

function vintageCake(opt = {}) {
  const C = CAKE_ART;
  const ell = (cx, cy, rx, ry, t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];   // 타원 위의 한 점
  let s = '';

  // 조개 모양 생크림 한 줄 (타원의 앞쪽 반바퀴를 따라)
  const shells = (cx, cy, rx, ry, n, r, back) => {
    let out = '';
    for (let i = 0; i <= n; i++) {
      const t = back ? Math.PI + Math.PI * i / n : Math.PI * i / n;
      const [x, y] = ell(cx, cy, rx, ry, t);
      out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r}" ry="${(r * 0.78).toFixed(1)}" fill="url(#shell)"/>` +
             `<path d="M${(x - r * 0.5).toFixed(1)} ${(y + 1).toFixed(1)} q${(r * 0.5).toFixed(1)} ${(-r * 0.8).toFixed(1)} ${r.toFixed(1)} 0" stroke="#e9dcc6" stroke-width="1" fill="none"/>`;
    }
    return out;
  };
  // 늘어진 크림 장식 (원기둥의 앞면이라 양 끝으로 갈수록 촘촘해 보여요)
  const garland = (cx, cy, rx, ry, n, dip, color) => {
    let out = '', dots = '';
    for (let i = 0; i < n; i++) {
      const [x1, y1] = ell(cx, cy, rx, ry, Math.PI - Math.PI * i / n);
      const [x2, y2] = ell(cx, cy, rx, ry, Math.PI - Math.PI * (i + 1) / n);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + dip * Math.sin(Math.PI * (i + 0.5) / n);
      out += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${(my + dip * 0.4).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${color}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
             `<path d="M${x1.toFixed(1)} ${(y1 - 1.5).toFixed(1)} Q${mx.toFixed(1)} ${(my + dip * 0.4 - 1.5).toFixed(1)} ${x2.toFixed(1)} ${(y2 - 1.5).toFixed(1)}" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none"/>`;
      dots += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.2" fill="${C.dragee}"/><circle cx="${(x2 - 1.2).toFixed(1)}" cy="${(y2 - 1.4).toFixed(1)}" r="1.4" fill="#fff"/>`;
    }
    return out + dots;
  };
  const cherry = (x, y) => `<path d="M${x} ${y - 8} q4 -14 12 -18" stroke="#5b3a1f" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y}" r="9" fill="url(#cherry)"/><ellipse cx="${x - 3}" cy="${y - 3.5}" rx="2.6" ry="1.8" fill="#fff" opacity=".8"/>`;

  s += `<defs>
    <linearGradient id="cream" x1="0" x2="1"><stop offset="0" stop-color="${C.cream[0]}"/><stop offset=".35" stop-color="${C.cream[1]}"/><stop offset=".55" stop-color="${C.cream[2]}"/><stop offset="1" stop-color="${C.cream[3]}"/></linearGradient>
    <radialGradient id="shell" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="${C.shell}"/><stop offset="1" stop-color="#eadfca"/></radialGradient>
    <radialGradient id="cherry" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ff6b7d"/><stop offset=".6" stop-color="${C.cherry}"/><stop offset="1" stop-color="#8f1428"/></radialGradient>
    <linearGradient id="plate" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d9ccb2"/></linearGradient>
    <pattern id="stripe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="10" height="10" fill="${C.candle[0]}"/><rect width="4" height="10" fill="${C.candle[1]}"/></pattern>
    <radialGradient id="flame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#ffd76a"/><stop offset="1" stop-color="#ffb867"/></radialGradient>
  </defs>`;

  // 크림색 도자기 케이크 스탠드
  s += `<g class="stand"><path d="M176 330 L184 360 H216 L224 330Z" fill="url(#plate)"/><ellipse cx="200" cy="364" rx="58" ry="8" fill="#d9ccb2"/>
        <ellipse cx="200" cy="324" rx="172" ry="24" fill="#c9b998"/><ellipse cx="200" cy="318" rx="172" ry="24" fill="url(#plate)"/><ellipse cx="200" cy="314" rx="150" ry="16" fill="#fffdf6"/></g>`;
  // 아래층
  s += `<path d="M58 212 V304 A142 14 0 0 0 342 304 V212Z" fill="url(#cream)"/>`;
  s += garland(200, 238, 142, 15, 5, 22, C.garland1);
  s += `<g opacity=".9">${Array.from({ length: 9 }, (_, i) => { const [x, y] = ell(200, 286, 142, 14, Math.PI * (i + 0.5) / 9); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#f2e3c8"/>`; }).join('')}</g>`;
  s += shells(200, 304, 142, 14, 22, 9, false);
  s += `<ellipse cx="200" cy="212" rx="142" ry="16" fill="#fffdf8"/>`;
  s += shells(200, 212, 142, 16, 20, 6, true);
  // 위층
  s += `<path d="M112 132 V206 A88 10 0 0 0 288 206 V132Z" fill="url(#cream)"/>`;
  s += garland(200, 154, 88, 10, 4, 16, C.garland2);
  s += shells(200, 206, 88, 10, 14, 7, false);
  s += shells(200, 212, 142, 16, 22, 7, false);
  s += `<ellipse cx="200" cy="132" rx="88" ry="11" fill="#fffdf8"/>`;
  s += shells(200, 132, 88, 11, 12, 5, true);
  // 체리: 아래층 테두리
  [0.12, 0.27, 0.73, 0.88].forEach(f => { const [x, y] = ell(200, 212, 142, 16, Math.PI * f); s += cherry(x.toFixed(1), (y - 6).toFixed(1)); });
  // 초
  if (opt.candle) {
    s += `<g class="candle" id="candle">
      <rect x="193" y="54" width="14" height="78" rx="3" fill="url(#stripe)"/>
      <rect x="193" y="54" width="5" height="78" rx="2" fill="#fff" opacity=".35"/>
      <path d="M200 54 V45" stroke="#3b2a1e" stroke-width="2" stroke-linecap="round"/>
      <g class="flame"><circle cx="200" cy="34" r="26" fill="#ffd76a" opacity=".18"/><path d="M200 12 C209 24 211 32 206 40 C203 44 197 44 194 40 C189 32 191 24 200 12Z" fill="url(#flame)"/><path d="M200 26 C204 31 204 36 200 40 C196 36 196 31 200 26Z" fill="#fffef6"/></g>
      <g class="smoke" fill="none" stroke="rgba(228,236,255,.7)" stroke-width="2.4" stroke-linecap="round"><path d="M200 44 C192 34 208 26 200 14 C194 6 204 -2 200 -10"/><path d="M203 42 C210 34 198 28 206 18" opacity=".6"/></g>
    </g>`;
  }
  // 위층 테두리 체리 (초 앞쪽)
  [0.2, 0.4, 0.6, 0.8].forEach(f => { const [x, y] = ell(200, 132, 88, 11, Math.PI * f); s += cherry(x.toFixed(1), (y - 6).toFixed(1)); });
  s += shells(200, 132, 88, 11, 12, 6, false);

  return `<svg class="vintage-cake" viewBox="0 -14 400 392" role="img" aria-label="생크림과 체리로 장식한 빈티지 생일 케이크">${s}</svg>`;
}
