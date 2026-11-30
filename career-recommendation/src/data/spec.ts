// 티어 구간·문구·자격증 목록. ⚠ 구간 기준은 팀 초안입니다.
import { SELECTABLE_CERTS } from "./demand"
export interface Tier { id: string; label: string; min: number; bg: string; fg: string }
// min = 직무 만점 대비 내 점수 비율의 하한. 0.10·0.20·0.40·0.80 → 구간 폭이 2배씩 넓어지는 지수 간격
export const TIER_CUTS = [0.1, 0.2, 0.4, 0.8] as const
export const TIERS: Tier[] = [ // 글자색 fg는 배경 bg 위에서 읽히도록 어둡게 지정
  { id: "bronze", label: "브론즈", min: 0, bg: "#f5e6da", fg: "#7a3e12" },
  { id: "silver", label: "실버", min: TIER_CUTS[0], bg: "#e9edf2", fg: "#4a5563" },
  { id: "gold", label: "골드", min: TIER_CUTS[1], bg: "#fbf0c9", fg: "#7a5a00" },
  { id: "platinum", label: "플래티넘", min: TIER_CUTS[2], bg: "#d8f3ee", fg: "#0b6b5d" },
  { id: "diamond", label: "다이아", min: TIER_CUTS[3], bg: "#dbe7ff", fg: "#1d4fb8" },
]
export interface Cert { id: string; label: string }
export const CERTS: Cert[] = SELECTABLE_CERTS.map(label => ({ id: label, label }))
export const TIER_NOTE = "티어는 합격 가능성이 아니라, 사람인 공고 표본에서 이 직무가 자주 요구하는 역량·경험을 내가 얼마나 갖췄는지 보여 주는 팀 기준(초안)이에요. 직무당 공고가 약 30개라 표본이 작아요."
export const UNSCORED_NOTE = "학점·토익·공모전은 사람인 공고 데이터에 근거가 없어 입력만 받고 점수에는 반영하지 않아요."
