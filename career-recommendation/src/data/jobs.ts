// KOSIS 산업기술인력수급실태조사 2024 (구인 증감은 2022→2024). 10인 이상 사업체 표본조사.
export type JobId = "data" | "security" | "sysop" | "syssw" | "network" | "tester" | "appsw" | "web" | "elec" | "hw"
export interface Job {
  id: JobId; name: string; field: "SW" | "반도체·전자"
  hiring: number      // 2024 구인(명)
  growth: number      // 구인 증감 2022→2024 (%)
  newbie: number      // 구인 중 신입 비중 (%)
  unfilled: number    // 미충원율 (%)
  master: number      // 현원 중 석사 이상 (%)
  salary: number      // 3년차 연봉 (만원)
  exposure: number | null // ILO 생성형 AI 노출도(참고용, 점수 미반영). 확인된 값만 입력
  tags: Record<string, number> // 적성 키워드 가중치
  caveat?: string
}
export const DATA_NOTE = "KOSIS 산업기술인력수급실태조사 2024 · 구인 증감은 2022→2024 · 10인 이상 사업체 표본조사"
// 시장 기회 점수 정규화 범위(슬라이드 13p 점수를 정확히 재현하는 값; 컴퓨터 시스템 전문가·전자부품 조작원 포함 직종 전체의 최소/최대)
export const NORM = { growth: [-58, 174], unfilled: [6.3, 21.0], newbie: [27.0, 53.1], salary: [3531, 7039] } as const
const SMALL = "2022년 구인 규모가 작아(400명 안팎) 증가율이 크게 보여요. 표본조사 2개 연도 비교라 AI 때문이라는 인과는 말할 수 없어요."
export const JOBS: Job[] = [
  { id: "data", name: "데이터 전문가", field: "SW", hiring: 1030, growth: 115, newbie: 39.1, unfilled: 21.0, master: 18.6, salary: 5383, exposure: 0.57, tags: { data: 3, db: 2, ai: 2, algo: 1 }, caveat: SMALL },
  { id: "security", name: "정보 보안 전문가", field: "SW", hiring: 1025, growth: 174, newbie: 53.1, unfilled: 6.7, master: 17.0, salary: 7039, exposure: null, tags: { security: 3, infra: 1, network: 1 }, caveat: SMALL },
  { id: "sysop", name: "정보 시스템 운영자", field: "SW", hiring: 3693, growth: 55, newbie: 40.5, unfilled: 11.6, master: 7.5, salary: 4065, exposure: null, tags: { infra: 3, db: 2, network: 1 } },
  { id: "syssw", name: "시스템 SW 개발자", field: "SW", hiring: 4667, growth: 60, newbie: 36.0, unfilled: 14.4, master: 11.3, salary: 5452, exposure: null, tags: { infra: 2, algo: 2, backend: 2, hw: 1 } },
  { id: "network", name: "네트워크 시스템 개발자", field: "SW", hiring: 1047, growth: 69, newbie: 32.0, unfilled: 12.9, master: 10.3, salary: 5407, exposure: null, tags: { network: 3, infra: 2, security: 1 } },
  { id: "tester", name: "전기·전자공학 시험원", field: "반도체·전자", hiring: 1056, growth: -11, newbie: 47.3, unfilled: 6.3, master: 18.7, salary: 5319, exposure: null, tags: { circuit: 2, hw: 2 } },
  { id: "appsw", name: "응용 SW 개발자", field: "SW", hiring: 5343, growth: -14, newbie: 35.2, unfilled: 12.7, master: 12.4, salary: 5501, exposure: 0.57, tags: { app: 3, backend: 2, web: 1, algo: 1 } },
  { id: "web", name: "웹 개발자", field: "SW", hiring: 2101, growth: -20, newbie: 32.1, unfilled: 11.8, master: 10.5, salary: 4903, exposure: 0.60, tags: { web: 3, backend: 1, app: 1 } },
  { id: "elec", name: "전자공학 기술자·연구원", field: "반도체·전자", hiring: 2331, growth: -24, newbie: 33.3, unfilled: 11.1, master: 33.7, salary: 4758, exposure: null, tags: { circuit: 3, hw: 2 } },
  { id: "hw", name: "컴퓨터 HW 기술자·연구원", field: "반도체·전자", hiring: 226, growth: 50, newbie: 27.0, unfilled: 9.7, master: 34.1, salary: 5860, exposure: null, tags: { hw: 3, circuit: 2, algo: 1 } },
]
export const JOB_BY_ID: Record<string, Job> = Object.fromEntries(JOBS.map(j => [j.id, j]))
