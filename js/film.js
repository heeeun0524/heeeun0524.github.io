/* =========================================================
   홈 화면 생일 영상
   - 처음엔 큰 사진(포스터) + 유리 재생 버튼만 보여요. (사이트가 빨라요)
   - 재생 버튼을 누르는 순간 유튜브 플레이어(또는 영상 파일)로 바뀌어요.
   (설정은 data/film.js 에 있어요)
   ========================================================= */

const frame = document.getElementById('film-frame');

// 유튜브 주소에서 영상 번호(11글자)만 뽑아내기
// watch?v=번호, youtu.be/번호, shorts/번호, embed/번호 모두 OK
function youtubeId(url) {
  const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m ? m[1] : (/^[\w-]{11}$/.test(url) ? url : '');
}

const id = youtubeId(FILM.youtube);

if (!id && !FILM.file) {
  // 아직 영상이 없을 때
  frame.classList.add('soon');
  frame.innerHTML = '<p class="tiny">Coming soon</p><p class="serif film-soon">The film arrives <em>12.04</em></p>';
} else {
  // 포스터 + 재생 버튼 만들기
  const poster = FILM.poster || (id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : '');
  frame.innerHTML = `
    <img class="film-poster" src="${poster}" alt="">
    <button class="film-play" aria-label="생일 영상 재생">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
    </button>
    <div class="film-caption">
      <p class="serif film-title"></p>
      <p class="tiny film-credit"></p>
    </div>`;
  frame.querySelector('.film-title').textContent = FILM.title;     // 글자는 textContent로 안전하게
  frame.querySelector('.film-credit').textContent = FILM.credit;

  frame.querySelector('.film-play').addEventListener('click', play);
}

// 재생: 포스터 자리를 실제 플레이어로 바꾸기
function play() {
  frame.classList.add('playing');
  if (id) {
    const iframe = document.createElement('iframe');
    // youtube-nocookie = 개인정보를 덜 남기는 유튜브 주소, autoplay=1 = 바로 재생, rel=0 = 끝나고 다른 채널 추천 줄이기
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = FILM.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
  } else {
    const video = document.createElement('video');
    video.src = FILM.file;
    video.controls = true;          // 재생바, 소리, 전체화면 버튼
    video.playsInline = true;       // 아이폰에서 바로 전체화면으로 튀지 않게
    video.poster = FILM.poster;
    frame.replaceChildren(video);
    video.play();
  }
}
