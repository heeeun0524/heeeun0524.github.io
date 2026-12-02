/* =========================================================
   홈 촛불 화면: 깜깜한 방 → 촛불을 끄면 불이 켜지며 사이트가 보여요
   - 다이어리를 덮으면 바로 이 화면이에요. (처음부터 다이어리 '뒤'에 깔려 있어서 깜빡임이 없어요)
   - 케이크 아래 힌트: "초를 클릭해 보세요"
   - 초를 누르면: 불꽃이 꺼지고 연기 → 꺼진 심지에서 별이 '펑' 터지며 → 불이 켜져요
   - 이번 방문에서 이미 껐으면 다시 보여주지 않아요.
   ========================================================= */

const LIGHTS_DELAY = 800;    // ★ 촛불이 꺼지고 나서 불이 켜지기까지 (1000 = 1초)
const LIGHT_STARS = 70;      // ★ 불이 켜질 때 터지는 별 개수

const lights = document.getElementById('lights');
document.getElementById('cake-art').innerHTML = vintageCake({ candle: true });   // js/cake-art.js 가 그린 케이크
const candleHit = document.getElementById('candle-hit');
document.getElementById('cake-art').appendChild(candleHit);   // 투명 버튼을 케이크 그림 위 '초' 자리에 겹쳐요

function showLights() {
  let blown = false;
  try { blown = sessionStorage.getItem('lightsOn') === '1'; } catch (e) {}
  if (blown) { lights.remove(); return; }
  document.documentElement.classList.add('lights-off');   // 깜깜한 동안 스크롤 막기
  lights.classList.add('ready');                          // 힌트 문구가 천천히 나타나요
}

function blowOut() {
  if (lights.classList.contains('blown')) return;
  lights.classList.add('blown');                          // CSS: 불꽃이 사라지고 연기가 피어올라요
  playSound('sounds/pop.wav', 0.25);
  setTimeout(lightsOn, CALM ? 0 : LIGHTS_DELAY);
}

function lightsOn() {
  try { sessionStorage.setItem('lightsOn', '1'); } catch (e) {}
  const r = candleHit.getBoundingClientRect();
  starBurst(r.left + r.width / 2, r.top + r.height * 0.15, { count: LIGHT_STARS, spread: 2.2, size: 18 });   // 꺼진 심지에서 별이 펑!
  lights.classList.add('done');                           // CSS: 방이 서서히 밝아지며 사라짐
  document.documentElement.classList.remove('lights-off');
  document.documentElement.classList.add('lights-on');    // 이 이름표로 '불 켜진 뒤' 효과를 CSS 에 더할 수 있어요 (홈 첫 화면 별 쌓기가 시작돼요)
  window.dispatchEvent(new Event('lights-on'));
  setTimeout(() => lights.remove(), 1400);
}

candleHit.addEventListener('click', blowOut);

/* ---------- 시작 ---------- */
// 다이어리 화면이 떠 있으면 → 다이어리를 덮은 뒤에, 아니면 → 바로
if (document.getElementById('intro')) window.addEventListener('intro-done', showLights, { once: true });
else showLights();
