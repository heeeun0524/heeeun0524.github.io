/* =========================================================
   어록 데이터
   { } 하나가 어록 하나예요. 한 줄씩 복사해서 늘리면 돼요.
   어록 페이지는 date 의 앞 4글자(연도)로 자동으로 묶어요.
     → 연도 하나 = 책장의 책 한 권. 어록이 많은 해일수록 책등이 두꺼워져요.
     → 아무 순서로 적어도 날짜순으로 정렬돼요.

   text    : 어록
   date    : 날짜 "2025.03.12" 모양으로 (연도.월.일)
   source  : 출처 (방송, 라이브, 인터뷰 등)
   reasons : 팬들이 이 어록을 좋아하는 이유 목록 (없으면 [] 로 두세요)
             { name: "닉네임", text: "이유" } 를 쉼표로 이어서 여러 개 넣을 수 있어요

   주의: 각 { } 뒤에 쉼표(,)를 꼭 붙이세요. 내용 안에 큰따옴표(")는 \" 로 써요.
   ========================================================= */
const QUOTES = [
  { text: "여기에 첫 번째 진짜 어록을 적어주세요. 길어도 괜찮아요, 책 한 쪽에 예쁘게 들어가요.", date: "2023.05.30", source: "Debut showcase", reasons: [{ name: "별빛우편", text: "이 어록을 좋아하는 이유를 여기에 적어요." }] },
  { text: "두 번째 어록 샘플이에요.", date: "2023.06.12", source: "Weverse Live", reasons: [] },
  { text: "세 번째 어록 샘플이에요. 출처와 날짜도 함께 적어주세요.", date: "2024.02.03", source: "Radio", reasons: [{ name: "익명", text: "들을 때마다 힘이 나요." }, { name: "옆집문지기", text: "두 번째 이유도 이렇게 이어서 적어요." }] },
  { text: "네 번째 어록 샘플이에요.", date: "2025.04.21", source: "Interview", reasons: [] },
  { text: "다섯 번째 어록 샘플이에요.", date: "2026.06.08", source: "Album showcase", reasons: [] },
];

/* ---------- ⬇ 샘플 늘리기 (연습용) ----------
   진짜 어록을 위에 다 옮겼으면 아래 'fillQuotes(...)' 한 줄을 지우세요.
   연도마다 개수를 다르게 채워서, 책등 두께가 달라지는 걸 미리 볼 수 있어요. */
function fillQuotes(list, perYear) {
  const sources = ["Weverse Live", "Music show", "Variety", "Radio", "Interview", "Fan meeting", "Concert", "Vlog", "Magazine"];
  const lines = [
    "어록 샘플 문장이에요. 여기에 진짜 어록을 적어주세요.",
    "짧은 어록도 괜찮아요.",
    "조금 긴 어록 샘플이에요. 두 줄, 세 줄이 넘어가도 책 한 쪽 안에 가운데 정렬로 들어가요.",
    "원도어에게 한 말, 무대 위에서 한 말, 라이브에서 지나가듯 한 말 모두 어록이 될 수 있어요."
  ];
  const names = ["원도어7", "별빛우편", "옆집문지기", "익명", "케이크한조각", "반짝눈", "겨울햇살", "작은별"];
  const why = [
    "이 말을 들은 날 하루 종일 웃었어요.",
    "힘들 때마다 다시 꺼내 보는 말이에요. 재현이 목소리로 자동 재생돼요.",
    "무대 위에서는 멋있는데 이런 말은 너무 다정해서 좋아요.",
    "원도어를 생각해 주는 마음이 느껴져서요.",
    "짧은 말인데 오래 남아요.",
    "이 말 듣고 입덕했어요!"
  ];
  let seed = 11;
  const rnd = n => { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
  Object.entries(perYear).forEach(([year, count]) => {
    const have = list.filter(q => q.date.startsWith(year)).length;
    for (let i = have; i < count; i++) {
      const m = String(1 + rnd(12)).padStart(2, "0"), d = String(1 + rnd(28)).padStart(2, "0");
      list.push({
        text: lines[rnd(lines.length)],
        date: year + "." + m + "." + d,
        source: sources[rnd(sources.length)],
        reasons: Array.from({ length: 1 + rnd(4) }, () => ({ name: names[rnd(names.length)], text: why[rnd(why.length)] }))   // 이유 1~4개
      });
    }
  });
}
fillQuotes(QUOTES, { "2023": 64, "2024": 148, "2025": 186, "2026": 82 });   // 합계 480개
