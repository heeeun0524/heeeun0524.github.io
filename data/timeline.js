/* =========================================================
   홈 화면 맨 아래 '활동 연대기' 카드 데이터
   - 위에서부터 오래된 순서로 적어요. (맨 위 = 맨 앞 카드)
   - 칸 하나를 복사해서 붙여넣으면 카드가 하나 늘어요.
   - 쉼표(,)와 따옴표("")를 지우지 않게 조심하세요!

   date     : 날짜 (카드 오른쪽 위에 작게 보여요)
   title    : 큰 제목 (앨범 이름, 무대 이름 등)
   category : 분류. 오른쪽 아래 버튼으로 골라 볼 수 있어요.
              (같은 글자끼리 묶여요. 새 분류를 적으면 버튼도 자동으로 생겨요)
   image    : 사진 경로 (images 폴더에 넣은 사진)
   text     : 카드를 눌렀을 때 나오는 설명
   note     : 설명 아래 한 줄 메모 (없으면 "" 로 비워두기)

   ※ 아래 내용은 샘플이에요. 날짜·문구를 꼭 직접 확인하고 고쳐 주세요.
   ========================================================= */

const TIMELINE = [
  {
    date: "2023.05.30",
    title: "WHO!",
    category: "ALBUM",
    image: "images/photo1.jpg",
    text: "보이넥스트도어로 처음 인사한 날. 모든 이야기가 여기서 시작됐어요.",
    note: "데뷔 싱글"
  },
  {
    date: "2023.09.04",
    title: "WHY..",
    category: "ALBUM",
    image: "images/photo2.jpg",
    text: "여기에 이 시기의 기억에 남는 장면이나 팬들의 추억을 적어주세요.",
    note: "1st EP"
  },
  {
    date: "2024.04.15",
    title: "HOW?",
    category: "ALBUM",
    image: "images/photo3.jpg",
    text: "여기에 이 시기의 기억에 남는 장면이나 팬들의 추억을 적어주세요.",
    note: "2nd EP"
  },
  {
    date: "2024.09.09",
    title: "19.99",
    category: "ALBUM",
    image: "images/photo4.jpg",
    text: "여기에 이 시기의 기억에 남는 장면이나 팬들의 추억을 적어주세요.",
    note: "3rd EP"
  },
  {
    date: "2025.05.13",
    title: "No Genre",
    category: "ALBUM",
    image: "images/photo5.jpg",
    text: "여기에 이 시기의 기억에 남는 장면이나 팬들의 추억을 적어주세요.",
    note: "4th EP"
  },
  {
    date: "2025.10",
    title: "The Action",
    category: "ALBUM",
    image: "images/photo6.jpg",
    text: "여기에 이 시기의 기억에 남는 장면이나 팬들의 추억을 적어주세요.",
    note: "5th EP"
  },
  {
    date: "2026.12.04",
    title: "Happy Jaehyun Day",
    category: "MOMENT",
    image: "images/cover.jpg",
    text: "그리고 오늘, 우리가 모여 생일을 축하해요. 다음 장은 우리가 함께 써 내려갈 거예요.",
    note: "Birthday"
  }
];
