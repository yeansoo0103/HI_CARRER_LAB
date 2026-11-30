import { CHOOSABLE } from "./competencies"
export interface Opt { id: string; label: string; tags?: string[] }
export const TAG_LABEL: Record<string, string> = { web: "웹", app: "앱", backend: "서버", db: "DB", data: "데이터", ai: "AI", algo: "알고리즘", security: "보안", infra: "시스템", network: "네트워크", hw: "하드웨어", circuit: "회로" }
export const Q1: Opt[] = [ // 관심 활동 (복수, 최대 3)
  { id: "i_app", label: "화면·앱 만들기", tags: ["web", "app"] },
  { id: "i_srv", label: "서버·DB 연결하기", tags: ["backend", "db"] },
  { id: "i_data", label: "데이터 분석·시각화", tags: ["data"] },
  { id: "i_sec", label: "보안·해킹 방어", tags: ["security"] },
  { id: "i_sys", label: "시스템·네트워크 구축", tags: ["infra", "network"] },
  { id: "i_hw", label: "회로·하드웨어 설계", tags: ["hw", "circuit"] },
  { id: "i_ai", label: "AI·머신러닝", tags: ["ai", "data"] },
]
export const Q2: Opt[] = [ // 잘했거나 좋아한 과목 (복수)
  { id: "c_algo", label: "자료구조·알고리즘", tags: ["algo"] },
  { id: "c_db", label: "데이터베이스", tags: ["db", "data"] },
  { id: "c_stat", label: "통계·확률", tags: ["data"] },
  { id: "c_os", label: "운영체제·네트워크", tags: ["infra", "network"] },
  { id: "c_arch", label: "컴퓨터구조·논리회로", tags: ["hw", "circuit"] },
  { id: "c_circ", label: "전자회로·신호", tags: ["circuit"] },
  { id: "c_web", label: "웹프로그래밍", tags: ["web", "app"] },
  { id: "c_sec", label: "정보보호", tags: ["security"] },
]
export const Q3: Opt[] = [ // 경험 (복수) — 준비도 가점: 배포·인턴·연구실 각 +1 (최대 3)
  { id: "e_deploy", label: "프로젝트를 배포해 본 적 있다" }, { id: "e_contest", label: "공모전·해커톤 참가" },
  { id: "e_intern", label: "인턴 경험" }, { id: "e_lab", label: "연구실 경험" },
  { id: "e_cert", label: "관련 자격증 취득" }, { id: "e_none", label: "아직 없다" },
]
export const Q4: Opt[] = CHOOSABLE.map(c => ({ id: c.id, label: c.label })) // 보유 기술(복수 칩, 그룹별로 묶어 표시)
export const Q4_GROUPS = Array.from(new Set(CHOOSABLE.map(c => c.group)))
export const Q5: Opt[] = [ { id: "job", label: "학부 졸업 후 바로 취업" }, { id: "maybe", label: "대학원 진학 고려 중" }, { id: "grad", label: "대학원 진학 예정" } ]
export const Q6: Opt[] = [ // 중요하게 보는 것: 순위 지정, 1·2위만 시장 점수 가중치에 반영
  { id: "salary", label: "연봉" }, { id: "newbie", label: "신입이 들어가기 쉬움" }, { id: "unfilled", label: "인력이 부족한 분야(미충원율)" }, { id: "growth", label: "구인이 늘고 있는 분야" },
]
export const Q7: Opt[] = [ // AI 활용 수준: 점수 미반영, 로드맵 과제 강도에만 사용
  { id: "0", label: "거의 쓰지 않는다" }, { id: "1", label: "코드·검색 보조로 쓴다" }, { id: "2", label: "결과를 검증·수정하며 쓴다" }, { id: "3", label: "AI 기능을 넣은 프로젝트 경험이 있다" },
]
export const Q8: Opt[] = [ // 선호 업무 방식: 점수 미반영, 응답 데이터로만 저장 (초안 문항, 교체 가능)
  { id: "solo", label: "혼자 깊게 파고들기" }, { id: "team", label: "팀과 협업·조율" }, { id: "talk", label: "사람·요구사항과 소통" }, { id: "any", label: "상관없음" },
]
export const QUESTIONS = [
  { key: "interests", title: "요즘 가장 재밌는 활동은?", help: "최대 3개", type: "multi", max: 3, options: Q1 },
  { key: "courses", title: "잘했거나 좋아한 과목은?", help: "여러 개 선택 가능", type: "multi", options: Q2 },
  { key: "exps", title: "지금까지 해 본 경험은?", help: "여러 개 선택 가능", type: "multi", options: Q3 },
  { key: "skills", title: "지금 할 수 있는 것을 골라 주세요", help: "자신 있는 것만 선택", type: "chips", options: Q4 },
  { key: "plan", title: "졸업 후 계획은?", type: "single", options: Q5 },
  { key: "priority", title: "직무를 고를 때 중요한 순서대로 눌러 주세요", help: "1·2순위가 점수에 반영돼요", type: "rank", options: Q6 },
  { key: "ai", title: "AI 도구를 얼마나 쓰나요?", help: "점수에는 반영되지 않고 학기 할 일에만 쓰여요", type: "single", options: Q7 },
  { key: "style", title: "선호하는 업무 방식은?", help: "점수에는 반영되지 않아요", type: "single", options: Q8 },
] as const
