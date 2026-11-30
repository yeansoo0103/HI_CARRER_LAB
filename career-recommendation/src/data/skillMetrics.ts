export type SkillBand = "top" | "mid" | "bottom";

export interface SkillMetricEntry {
  /** [난이도(1~4), 통합 티어 점수(국내 30% : 해외 70%), 보정 가성비] */
  metrics: [difficulty: number, tierScore: number, roi: number];
  /** 세부 환산 점수 (직종 커버리지, 100점 척도) */
  breakdown: { domestic: number; global: number };
  /** 통합 티어 점수 기준 구간: 상위 5개("top") | 중위 22개("mid") | 하위 5개("bottom") */
  band: SkillBand;
  /** UI 툴팁·상세 모달 표시용 산출 근거 */
  rationale: string;
}

/** 통합 티어 점수 상·하위 5개 구간 공통 산출 근거 (안내 카드·출처 모달용) */
export const TIER_RANK_RATIONALE = {
  formula: {
    tierScore: "국내 환산(사람인 298건) 30% + 해외 환산(ESCO v1.2.x 80% · Stack Overflow 2026 20%) 70%",
    roi: "통합 티어 점수 ÷ (1 + 0.25 × (난이도 - 1))",
    domestic:
      "국내 환산은 직종별 공고에서 필수(1)·우대(0.5)로 언급된 비율을 구해, 공고의 25% 이상에서 요구되면 해당 직종의 핵심 요구(1)로 보고 10개 직종을 평균한 값입니다. 공고 수가 작은 직종은 전체 평균 쪽으로 보정합니다.",
    global:
      "해외 환산은 ESCO에서 필수(1)·선택(0.5)으로 요구되는 직종 비율(80%)에 Stack Overflow 활용률(20%, 설문 지표가 있는 기술 역량만)을 더한 값입니다. 두 환산 점수 모두 '10개 직종에서 얼마나 요구되는가'를 뜻합니다.",
  },
  top5Summary: [
    "여러 직군(개발·인프라·데이터·보안)을 가로질러 공통으로 요구되는 기반 역량이 최상위권을 차지했습니다.",
    "국내 공고 문구에는 적게 드러나지만 ESCO에서 여러 직종의 필수로 규정된 '요구사항·사양 분석'과 '디버깅·문제 해결'은 해외 환산(70%)을 통해 상위권에 올랐습니다.",
  ],
  bottom5Summary: [
    "단일 직종에만 특화된 전문 역량(윤리적 해킹, 컴퓨터 HW 아키텍처)은 10개 직종 평균이 낮게 집계됩니다.",
    "연구 수행·수학 원리·프로젝트 관리는 ESCO 직종 매핑에 포함되지 않아 해외 환산이 0점이고, 신입 중심인 국내 공고에서도 언급이 드물어 최하위에 위치합니다.",
  ],
} as const;

export const FINAL_SKILL_METRICS: Record<string, SkillMetricEntry> = {
  // ── 상위 5개 (통합 티어 점수 기준 Top 5) ──────────────────────────────────
  network: {
    metrics: [3, 60.2, 40.13],
    breakdown: { domestic: 48.9, global: 65.0 },
    band: "top",
    rationale: "[상위 1위] 국내 6개 직종 언급(최고 정보보안 가중 언급률 43%) · 해외 ESCO 필수 5·선택 3직종",
  },
  req: {
    metrics: [2, 53.3, 42.64],
    breakdown: { domestic: 2.7, global: 75.0 },
    band: "top",
    rationale: "[상위 2위] 국내 1개 직종 언급(최고 전자 가중 언급률 7%) · 해외 ESCO 필수 7·선택 1직종",
  },
  linux: {
    metrics: [2, 52.4, 41.92],
    breakdown: { domestic: 48.6, global: 54.0 },
    band: "top",
    rationale: "[상위 3위] 국내 6개 직종 언급(최고 시스템 운영 가중 언급률 38%) · 해외 ESCO 필수 3·선택 4직종 · 글로벌 활용률 51.3%",
  },
  debug: {
    metrics: [1, 51.7, 51.70],
    breakdown: { domestic: 20.8, global: 65.0 },
    band: "top",
    rationale: "[상위 4위] 국내 6개 직종 언급(최고 시스템 운영 가중 언급률 14%) · 해외 ESCO 필수 6·선택 1직종",
  },
  python: {
    metrics: [2, 50.5, 40.40],
    breakdown: { domestic: 38.3, global: 55.8 },
    band: "top",
    rationale: "[상위 5위] 국내 6개 직종 언급(최고 데이터 가중 언급률 55%) · 해외 ESCO 필수 4·선택 2직종(프로그래밍 요구 반영) · 글로벌 활용률 58.0%",
  },

  // ── 중위 22개 (통합 티어 점수 기준 Mid) ──────────────────────────────────
  cloud: {
    metrics: [3, 47.7, 31.80],
    breakdown: { domestic: 37.2, global: 52.2 },
    band: "mid",
    rationale: "국내 5개 직종 언급(최고 응용SW 가중 언급률 38%) · 해외 ESCO 필수 2·선택 5직종 · 글로벌 활용률 59.5%",
  },
  jsts: {
    metrics: [2, 45.9, 36.72],
    breakdown: { domestic: 20.4, global: 56.9 },
    band: "mid",
    rationale: "국내 2개 직종 언급(최고 웹 가중 언급률 50%) · 해외 ESCO 필수 4·선택 2직종(프로그래밍 요구 반영) · 글로벌 활용률 62.0%",
  },
  design: {
    metrics: [3, 45.0, 30.00],
    breakdown: { domestic: 21.7, global: 55.0 },
    band: "mid",
    rationale: "국내 3개 직종 언급(최고 응용SW 가중 언급률 35%) · 해외 ESCO 필수 5·선택 1직종",
  },
  sql: {
    metrics: [2, 44.2, 35.36],
    breakdown: { domestic: 45.0, global: 43.9 },
    band: "mid",
    rationale: "국내 5개 직종 언급(최고 응용SW 가중 언급률 47%) · 해외 ESCO 필수 2·선택 3직종 · 글로벌 활용률 58.4%",
  },
  security: {
    metrics: [2, 42.6, 34.08],
    breakdown: { domestic: 13.8, global: 55.0 },
    band: "mid",
    rationale: "국내 1개 직종 언급(최고 정보보안 가중 언급률 42%) · 해외 ESCO 필수 3·선택 5직종",
  },
  proto: {
    metrics: [1, 42.0, 42.00],
    breakdown: { domestic: 0.0, global: 60.0 },
    band: "mid",
    rationale: "국내 공고 언급 2건 미만 · 해외 ESCO 필수 5·선택 2직종",
  },
  java: {
    metrics: [3, 40.6, 27.07],
    breakdown: { domestic: 24.6, global: 47.5 },
    band: "mid",
    rationale: "국내 3개 직종 언급(최고 응용SW 가중 언급률 32%) · 해외 ESCO 필수 4·선택 2직종(프로그래밍 요구 반영) · 글로벌 활용률 27.6%",
  },
  cpp: {
    metrics: [3, 40.5, 27.00],
    breakdown: { domestic: 26.3, global: 46.6 },
    band: "mid",
    rationale: "국내 5개 직종 언급(최고 시스템SW 가중 언급률 57%) · 해외 ESCO 필수 4·선택 2직종(프로그래밍 요구 반영) · 글로벌 활용률 24.3%",
  },
  dmodel: {
    metrics: [2, 35.4, 28.32],
    breakdown: { domestic: 6.1, global: 48.0 },
    band: "mid",
    rationale: "국내 2개 직종 언급(최고 응용SW 가중 언급률 8%) · 해외 ESCO 필수 3·선택 1직종 · 글로벌 활용률 73.3%",
  },
  analysis: {
    metrics: [3, 35.1, 23.40],
    breakdown: { domestic: 23.8, global: 40.0 },
    band: "mid",
    rationale: "국내 5개 직종 언급(최고 데이터 가중 언급률 60%) · 해외 ESCO 필수 2·선택 4직종",
  },
  circuit: {
    metrics: [3, 33.7, 22.47],
    breakdown: { domestic: 42.4, global: 30.0 },
    band: "mid",
    rationale: "국내 4개 직종 언급(최고 전자 가중 언급률 53%) · 해외 ESCO 필수 3·선택 0직종",
  },
  git: {
    metrics: [1, 30.5, 30.50],
    breakdown: { domestic: 20.1, global: 35.0 },
    band: "mid",
    rationale: "국내 3개 직종 언급(최고 웹 가중 언급률 23%) · 해외 ESCO 필수 3·선택 1직종",
  },
  drawing: {
    metrics: [2, 30.4, 24.32],
    breakdown: { domestic: 31.4, global: 30.0 },
    band: "mid",
    rationale: "국내 4개 직종 언급(최고 컴퓨터HW 가중 언급률 38%) · 해외 ESCO 필수 3·선택 0직종",
  },
  hwtest: {
    metrics: [3, 29.0, 19.33],
    breakdown: { domestic: 26.7, global: 30.0 },
    band: "mid",
    rationale: "국내 4개 직종 언급(최고 시스템SW 가중 언급률 22%) · 해외 ESCO 필수 3·선택 0직종",
  },
  web: {
    metrics: [2, 27.9, 22.32],
    breakdown: { domestic: 18.7, global: 31.9 },
    band: "mid",
    rationale: "국내 2개 직종 언급(최고 웹 가중 언급률 45%) · 해외 ESCO 필수 1·선택 2직종 · 글로벌 활용률 58.2%",
  },
  dbops: {
    metrics: [2, 26.7, 21.36],
    breakdown: { domestic: 18.9, global: 30.0 },
    band: "mid",
    rationale: "국내 5개 직종 언급(최고 시스템 운영 가중 언급률 22%) · 해외 ESCO 필수 2·선택 2직종",
  },
  pipeline: {
    metrics: [3, 24.0, 16.00],
    breakdown: { domestic: 10.1, global: 30.0 },
    band: "mid",
    rationale: "국내 3개 직종 언급(최고 데이터 가중 언급률 16%) · 해외 ESCO 필수 2·선택 2직종",
  },
  ml: {
    metrics: [4, 20.4, 11.66],
    breakdown: { domestic: 21.3, global: 20.0 },
    band: "mid",
    rationale: "국내 4개 직종 언급(최고 데이터 가중 언급률 33%) · 해외 ESCO 필수 0·선택 4직종",
  },
  test: {
    metrics: [1, 15.4, 15.40],
    breakdown: { domestic: 4.7, global: 20.0 },
    band: "mid",
    rationale: "국내 2개 직종 언급(최고 응용SW 가중 언급률 8%) · 해외 ESCO 필수 0·선택 4직종",
  },
  solder: {
    metrics: [1, 11.7, 11.70],
    breakdown: { domestic: 4.0, global: 15.0 },
    band: "mid",
    rationale: "국내 2개 직종 언급(최고 컴퓨터HW 가중 언급률 5%) · 해외 ESCO 필수 1·선택 1직종",
  },
  write: {
    metrics: [1, 10.8, 10.80],
    breakdown: { domestic: 36.1, global: 0.0 },
    band: "mid",
    rationale: "국내 9개 직종 언급(최고 정보보안 가중 언급률 25%) · 해외 ESCO 직종 매핑 없음",
  },
  algo: {
    metrics: [3, 9.6, 6.40],
    breakdown: { domestic: 8.7, global: 10.0 },
    band: "mid",
    rationale: "국내 3개 직종 언급(최고 응용SW 가중 언급률 10%) · 해외 ESCO 필수 1·선택 0직종",
  },

  // ── 하위 5개 (통합 티어 점수 기준 Bottom 5) ──────────────────────────────
  hacking: {
    metrics: [3, 8.0, 5.33],
    breakdown: { domestic: 3.3, global: 10.0 },
    band: "bottom",
    rationale: "[하위 28위] 국내 1개 직종 언급(최고 정보보안 가중 언급률 8%) · 해외 ESCO 필수 1·선택 0직종",
  },
  hwarch: {
    metrics: [3, 7.8, 5.20],
    breakdown: { domestic: 2.7, global: 10.0 },
    band: "bottom",
    rationale: "[하위 29위] 국내 1개 직종 언급(최고 시스템SW 가중 언급률 7%) · 해외 ESCO 필수 1·선택 0직종",
  },
  research: {
    metrics: [4, 1.2, 0.69],
    breakdown: { domestic: 4.1, global: 0.0 },
    band: "bottom",
    rationale: "[하위 30위] 국내 1개 직종 언급(최고 데이터 가중 언급률 10%) · 해외 ESCO 직종 매핑 없음",
  },
  math: {
    metrics: [4, 1.0, 0.57],
    breakdown: { domestic: 3.4, global: 0.0 },
    band: "bottom",
    rationale: "[하위 31위] 국내 1개 직종 언급(최고 데이터 가중 언급률 9%) · 해외 ESCO 직종 매핑 없음",
  },
  pm: {
    metrics: [2, 0.4, 0.32],
    breakdown: { domestic: 1.3, global: 0.0 },
    band: "bottom",
    rationale: "[하위 32위] 국내 1개 직종 언급(최고 응용SW 가중 언급률 3%) · 해외 ESCO 직종 매핑 없음",
  },
};
