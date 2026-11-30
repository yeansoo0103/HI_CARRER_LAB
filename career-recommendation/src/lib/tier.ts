import { DEMAND } from "../data/demand"
import { CHIP_LABEL } from "../data/competencies"
import { SPEC_ITEM_LABEL } from "../data/demand"
import { TIERS } from "../data/spec"
import type { Tier } from "../data/spec"

/** 내 정보: 보유 역량 칩 + 경험. gpa·toeic·contests는 사람인 데이터에 근거가 없어 입력만 받고 점수에는 반영하지 않습니다. */
export interface Spec { skills: string[]; projects: number; internMonths: number; github: boolean; certs: string[]; ai: 0 | 1 | 2 | 3; gpa: number | null; toeic: number | null; contests: number }
export const EMPTY_SPEC: Spec = { skills: [], projects: 0, internMonths: 0, github: false, certs: [], ai: 0, gpa: null, toeic: null, contests: 0 }
const int = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 ? Math.min(v as number, max) : 0)
/** 예전 형식(학점·토익 등)이나 비어 있는 값도 안전하게 새 형식으로 바꿉니다. */
export function normalizeSpec(raw: any): Spec {
  const r = raw ?? {}
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 100) : [])
  return { skills: strs(r.skills), projects: int(r.projects, 5), internMonths: int(r.internMonths, 12), github: r.github === true, certs: strs(r.certs), ai: ([0, 1, 2, 3].includes(r.ai) ? r.ai : 0) as 0 | 1 | 2 | 3, gpa: typeof r.gpa === "number" && r.gpa >= 0 && r.gpa <= 4.5 ? r.gpa : null, toeic: Number.isInteger(r.toeic) && r.toeic >= 0 && r.toeic <= 990 ? r.toeic : null, contests: int(r.contests, 5) }
}
export const tierOf = (ratio: number): Tier => [...TIERS].reverse().find(t => ratio >= t.min) as Tier
export const nextTier = (ratio: number): Tier | null => TIERS.find(t => t.min > ratio) ?? null
export const itemLabel = (id: string) => SPEC_ITEM_LABEL[id] ?? CHIP_LABEL[id] ?? id

export interface ItemState { id: string; label: string; kind: "skill" | "exp"; n2: number; n1: number; n: number; w: number; level: number; levelLabel: string; points: number; have: boolean; evidence: string }
export interface Action { id: string; label: string; kind: "skill" | "exp"; points: number; effort: number; evidence: string }
export interface TierResult {
  jobId: string; score: number; max: number; ratio: number; tier: Tier; next: Tier | null; needPoints: number
  /** 최고 티어(다이아) 기준: 이 직무에서 다이아가 되는 최소 점수 / 지금 점수에서 더 필요한 점수 */
  top: Tier; topScore: number; topNeed: number
  /** actions = 다이아에 닿기 위한 추천 역량·경험(미보유 항목 중 효율이 높은 순, 불필요한 항목은 뺌) */
  items: ItemState[]; actions: Action[]; afterScore: number; afterTier: Tier; reachable: boolean; notes: string[]; jobN: number
}
const EFFORT: Record<string, number> = { it_ai: 1, it_github: 1, it_cert: 2, it_project: 3, it_intern: 4 } // 칩은 1 (초안)

function owns(id: string, s: Spec, jobId: string): boolean {
  switch (id) {
    case "it_project": return s.projects >= 1
    case "it_intern": return s.internMonths >= 1
    case "it_github": return s.github
    case "it_ai": return s.ai >= 2
    case "it_cert": return s.certs.some(c => c in DEMAND[jobId].certs)
    default: return s.skills.includes(id)
  }
}

/** 티어 점수 = 이 직무 공고가 요구하는 항목 중 내가 가진 항목의 등급 점수 합(만점 대비 비율로 티어 결정) */
export function evaluateTier(jobId: string, spec: Spec): TierResult {
  const dem = DEMAND[jobId]
  const items: ItemState[] = dem.items.map(it => {
    const isExp = it.id.startsWith("it_")
    const mention = it.n2 + it.n1
    const certNames = Object.keys(dem.certs).slice(0, 3).join("·")
    const evidence = isExp
      ? it.id === "it_cert" ? `공고 ${dem.n}개 중 ${mention}개가 자격증을 언급(${certNames} 등)` : `공고 ${dem.n}개 중 ${mention}개가 요구·우대`
      : `공고 ${dem.n}개 중 ${it.n2}개가 자격요건, ${it.n1}개가 우대로 요구`
    return { id: it.id, label: itemLabel(it.id), kind: isExp ? "exp" : "skill", n2: it.n2, n1: it.n1, n: dem.n, w: it.w, level: it.level, levelLabel: TIERS[it.level - 1].label, points: it.points, have: owns(it.id, spec, jobId), evidence }
  })
  const max = items.reduce((a, b) => a + b.points, 0)
  const score = items.filter(i => i.have).reduce((a, b) => a + b.points, 0)
  const ratio = max ? score / max : 0
  const tier = tierOf(ratio), next = nextTier(ratio)
  const need = next ? Math.max(1, Math.ceil(next.min * max - score - 1e-9)) : 0

  // 전략: 최고 티어(다이아)에 닿기 위한 추천 역량·경험.
  // (등급 점수 ÷ 노력)이 큰 미보유 항목부터 다이아 기준 점수에 닿을 때까지 고른 뒤, 없어도 닿는 항목은 뺀다.
  const top = TIERS[TIERS.length - 1]
  let topScore = Math.ceil(top.min * max - 1e-9)
  while (max && topScore / max < top.min) topScore++
  const topNeed = Math.max(0, topScore - score)
  let picked: Action[] = []; let sum = 0
  if (topNeed > 0) {
    const todo = items.filter(i => !i.have).map(i => ({ i, effort: EFFORT[i.id] ?? 1 })).sort((a, b) => b.i.points / b.effort - a.i.points / a.effort || b.i.points - a.i.points)
    for (const { i, effort } of todo) {
      if (sum >= topNeed) break
      picked.push({ id: i.id, label: i.id === "it_cert" ? `관련 자격증 취득(${Object.keys(dem.certs).slice(0, 2).join("·")} 등)` : i.kind === "skill" ? `「${i.label}」 역량 익히기` : `${i.label} 쌓기`, kind: i.kind, points: i.points, effort, evidence: `${i.levelLabel} 등급 · ${i.evidence}` })
      sum += i.points
    }
    for (const a of [...picked].reverse()) { // 효율이 낮은 항목부터, 빼도 다이아에 닿으면 제외
      if (sum - a.points >= topNeed) { picked = picked.filter(x => x.id !== a.id); sum -= a.points }
    }
  }
  const afterScore = score + sum, afterTier = tierOf(max ? afterScore / max : 0)
  const notes: string[] = []
  if (dem.n < 20) notes.push(`이 직무는 분석한 공고가 ${dem.n}개뿐이라 참고용이에요.`)
  if (max < 30) notes.push("이 직무는 공고에서 반복되는 요구 항목이 적어 티어가 빨리 올라가요.")
  return { jobId, score, max, ratio, tier, next, needPoints: need, top, topScore, topNeed, items, actions: picked, afterScore, afterTier, reachable: topNeed === 0 || sum >= topNeed, notes, jobN: dem.n }
}
export const evaluateAll = (spec: Spec): TierResult[] => Object.keys(DEMAND).map(id => evaluateTier(id, spec))