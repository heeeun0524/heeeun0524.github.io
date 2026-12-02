/* =========================================================
   홈 케이크 캘린더의 칸 목록 (빈티지 4단 케이크 — 단 자체가 열려요)
   { } 하나가 케이크 조각 하나 = 페이지 하나예요.
   tier : 몇 번째 단에 놓을지 (1 = 맨 위 작은 단 … 4 = 맨 아래 큰 단)
          같은 단에 두 개를 적으면 그 단이 두 조각으로 나뉘어요. (적은 순서대로 왼쪽부터)
   label: 케이크 앞면에 생크림으로 쓴 것처럼 보일 짧은 이름 (영어 대문자 추천)
   title: 단을 열면 보이는 제목
   desc : 짧은 소개 (한두 줄)
   href : 열린 단을 한 번 더 누르면 선물 상자가 열리며 이 페이지로 이동해요
   icon : 선물 상자에서 튀어나올 그림 → 'record' 'bouquet' 'book' 'mailbox' 'star' 'constellation'
   color: 선물 상자·포인트 색 (따뜻한 노랑·초록 계열 추천)
   ========================================================= */
const ADVENT = [
  { tier: 1, label: 'STORY',     title: '입덕 계기',       desc: '팬들이 재현이에게 빠진 순간을 LP로 틀어보세요.', href: 'story.html',     icon: 'record',        color: '#ffd76a' },
  { tier: 2, label: 'TO ME',     title: '나에게 재현이란', desc: '한 사람의 마음이 안개꽃 한 송이가 돼요.',        href: 'letters.html',   icon: 'bouquet',       color: '#b5dc63' },
  { tier: 3, label: 'QUOTES',    title: '어록',            desc: '연도별 책장에서 한 권을 꺼내 읽어보세요.',       href: 'quotes.html',    icon: 'book',          color: '#ffb867' },
  { tier: 3, label: 'MESSAGES',  title: '생일 축하 메시지', desc: '우체통에 별 모양 쪽지가 가득 찼어요.',          href: 'messages.html',  icon: 'mailbox',       color: '#ffe9a8' },
  { tier: 4, label: 'GUESTBOOK', title: '방명록',          desc: '재현이 별 주위를 도는 한마디를 남겨주세요.',     href: 'guestbook.html', icon: 'star',          color: '#c7e48a' },
  { tier: 4, label: 'CREDITS',   title: '크레딧',          desc: '사수자리 별이 하나씩 켜지며 고마운 이름이 나와요.', href: 'credits.html',   icon: 'constellation', color: '#ffd76a' },
];

// ★ 케이크 단의 폭 (케이크 전체의 몇 %), 위에서부터 1~4단
const CAKE_TIERS = [46, 62, 81, 100];
