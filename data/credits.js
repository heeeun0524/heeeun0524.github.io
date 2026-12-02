/* =========================================================
   크레딧 (Recap) 내용
   - 화면 가운데 사수자리(재현이의 별자리, 12월 4일생)의 별 12개가 왼쪽부터 하나씩 반짝이며
     섹션 하나씩 유리 창에 나타나요.  sections 의 { } 하나 = 별 하나.
   - 사수자리의 주요 별은 12개라서 섹션도 12개예요.
     섹션을 늘리거나 줄이면 별자리 모양도 바뀌니, 12개를 유지하는 걸 추천해요.
     (필요 없는 섹션은 지우지 말고 이름만 바꿔서 쓰세요)
   - 이름은 따옴표("")로 감싸고 쉼표(,)로 구분해요.
   - 닉네임만 적어주세요. 트위터 아이디 같은 정보는 본인 동의가 있을 때만!
   ※ 아래 이름은 모두 샘플이에요.
   ========================================================= */

const CREDITS = {
  title: "Thanks to",
  subtitle: "Recap",
  sections: [
    { star: "π", title: "PROJECT DIRECTOR", ko: "기획 · 총괄", names: ["기획자 닉네임"] },
    { star: "ο", title: "PRODUCER", ko: "운영 · 일정 관리", names: ["운영 닉네임1", "운영 닉네임2"] },
    { star: "ξ", title: "ART DIRECTION", ko: "디자인 · 컬러", names: ["디자인 닉네임"] },
    { star: "σ", title: "ILLUSTRATION", ko: "일러스트 · 스티커", names: ["그림 닉네임1", "그림 닉네임2"] },
    { star: "τ", title: "WEB DEVELOPMENT", ko: "사이트 제작", names: ["만든 사람 닉네임"] },
    { star: "ζ", title: "MOTION", ko: "모션 · 인터랙션", names: ["모션 닉네임"] },
    { star: "φ", title: "QUOTE ARCHIVE", ko: "어록 아카이브", names: ["정리 담당1", "정리 담당2", "정리 담당3"] },
    { star: "λ", title: "TRANSLATION", ko: "번역", names: ["번역 닉네임 (EN)", "번역 닉네임 (JP)"] },
    { star: "δ", title: "BIRTHDAY FILM", ko: "생일 영상", names: ["영상 닉네임"] },
    { star: "ε", title: "WITH ONEDOOR", ko: "폼에 참여해 준 원도어", names: "FORM" },   // "FORM" = 아래 참여자 목록을 써요
    { star: "μ", title: "SPECIAL THANKS", ko: "함께 도와주신 분들", names: ["도움 주신 분1", "도움 주신 분2", "생일카페 사장님", "응원해 준 모든 원도어"] },
    { star: "γ", title: "HAPPY BIRTHDAY", ko: "오늘의 주인공", names: ["명재현 MYUNG JAEHYUN"], message: "태어나 줘서 고마워. 사랑은 넘쳐야 해 — 생일 축하해, 재현아!" }
  ],

  // 폼 참여자 (위에서 names: "FORM" 인 섹션에 들어가요)
  form: []
};

/* ---------- ⬇ 샘플 늘리기 (연습용): 참여자 460명 ----------
   진짜 명단을 form: [ ] 안에 넣었으면 아래 줄을 지우세요. */
for (let i = 1; i <= 460; i++) CREDITS.form.push("참여자" + String(i).padStart(3, "0"));
