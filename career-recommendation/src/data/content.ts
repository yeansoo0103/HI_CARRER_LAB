export const HOME_FACTS = [
  { value: "54% → 38%", label: "SW 신입 구인 비중", source: "KOSIS 산업기술인력수급실태조사" },
  { value: "84%", label: "개발자 AI 도구 사용", source: "Stack Overflow Developer Survey 2025" },
  { value: "ρ = 0.00", label: "AI 노출도와 구인 변화의 관계", source: "ILO 노출도·KOSIS 직종 비교" },
]

// 홈 '숫자로 보는 근거' 카드를 눌렀을 때 보여 주는 해설(HOME_FACTS와 같은 순서). 출처: 팀 분석 리포트·발표 자료
export interface FactDetail { title: string; summary: string; points: string[]; caution: string; source: string }
export const HOME_FACT_DETAILS: FactDetail[] = [
  {
    title: "한국 SW 구인은 유지됐지만 신입 비중은 줄었어요",
    summary: "SW 직종 구인은 2022년 19,972명에서 2024년 22,365명으로 12% 늘었지만, 그중 신입 비중은 2018년 54%에서 2024년 38%로 낮아졌어요. 전체 직종은 45% 안팎을 유지해요.",
    points: [
      "SW 미충원율은 2024년 12.7%로 2018년 이후 가장 높아요. 자리는 있는데 ‘바로 일할 사람’을 원하는 채용으로 읽혀요.",
      "직무별로 달라요. 정보 보안(+174%)·데이터(+115%)·시스템 SW(+60%)는 늘고, 웹 개발(−20%)·응용 SW(−14%)는 줄었어요.",
    ],
    caution: "보안·데이터는 2022년 규모가 작아 증가율이 크게 보여요. 표본조사의 2개 연도 비교라 AI 때문이라는 인과는 말할 수 없어요.",
    source: "KOSIS 산업기술인력수급실태조사 · SW 11개 직종 합산, 10인 이상 사업체 · 2018~2024",
  },
  {
    title: "AI는 이미 개발 현장의 기본 도구예요",
    summary: "개발자 중 AI 도구를 쓰거나 쓸 계획인 비율은 2023년 70%, 2024년 76%, 2025년 84%로 매년 늘었어요. 2025년에는 전문 개발자의 50.6%가 AI를 매일 쓴다고 답했어요.",
    points: [
      "동시에 AI 결과의 정확도를 믿지 않는다는 응답도 31%(2024)에서 46%(2025)로 늘었어요. 쓰는 것보다 결과를 검증하는 능력이 차별점이 되고 있어요.",
      "미국 전체 채용공고 중 AI 관련 단어가 들어간 공고 비율은 2.3%(2022.11)에서 7.2%(2026.9)로 약 3배가 됐어요. ChatGPT 직후가 아니라 2024년부터 빠르게 늘었어요.",
    ],
    caution: "공고에 AI 단어가 늘었다는 것이 곧 채용이 늘었다는 뜻은 아니에요. 한국 데이터는 2024년까지라 이후 변화는 반영하지 못해요.",
    source: "Stack Overflow Developer Survey 2023~2025 · Indeed Hiring Lab AI Tracker(미국)",
  },
  {
    title: "AI 노출도가 높다고 덜 뽑지는 않았어요",
    summary: "KOSIS 직종 78개를 ILO 생성형 AI 노출도(2025)에 연결해 2022→2024 구인 변화율과 비교했더니 순위상관계수(스피어만 ρ)가 0.00이었어요. 노출도가 높은 직종일수록 구인이 줄었다는 근거는 나오지 않았어요.",
    points: [
      "노출도가 같은 0.57이어도 데이터 전문가는 +115%, 응용 SW는 −14%였어요. 노출도가 가장 높은 웹 개발(0.60)은 −20%였어요.",
      "일하는 사람 쪽도 비슷해요. 한국노동패널에서 고노출 직종의 직종 변경률은 저노출보다 0.81%p 더 올랐지만 통계적으로 유의하지 않았어요(p = 0.22).",
    ],
    caution: "‘차이가 없다’가 아니라 ‘유의한 차이를 확인하지 못했다’로 읽어야 해요. 직종 매칭은 수작업이라 오차가 있을 수 있고, 데이터는 2024년까지예요.",
    source: "KOSIS 산업기술인력수급실태조사 × ILO Working Paper 140(2025) · 한국노동패널 × Felten AIOE(팀 분석)",
  },
]

export const HOME_META = "8문항 · 약 3분 · 익명"
export const HOME_SOURCE = "출처: KOSIS 2024 · Stack Overflow Developer Survey 2025 · ILO 생성형 AI 직업 노출도"
export const FIRST_INDEX = 0
export const STEP_INCREMENT = 1
export const PERCENT_MAX = 100
export const TOP_COUNT = 3
export const FEEDBACK_RATINGS = [1, 2, 3, 4, 5]
export const MATCH_OPTIONS = [
  { id: "yes", label: "예", value: true },
  { id: "no", label: "아니오", value: false },
  { id: "unsure", label: "잘 모르겠어요", value: null },
] as const
export const SCORE_FOOTNOTE = "점수 가중치(적성 40·시장 30·준비도 30)는 초안이며 학생 응답으로 조정할 예정이에요. 시장 지표는 KOSIS 2024 기준입니다."
