import { JOBS, NORM } from "../data/jobs"
import type { Job } from "../data/jobs"
import { CHIP_LABEL, JOB_COMP, PROG_CHIPS } from "../data/competencies"
import { Q1, Q2, TAG_LABEL } from "../data/questions"

// ⚠ 가중치·감점·가점은 모두 초안입니다. 학생 설문 응답으로 조정 예정.
export const W = { aptitude: 40, market: 30, ready: 30, masterPenalty: 5, expBonusMax: 3 }
export const BASE_MARKET_W: Record<string, number> = { growth: 0.3, unfilled: 0.3, newbie: 0.4, salary: 0 }
export const PRIORITY_BOOSTS = [0.2, 0.1] as const
export const READINESS_POINTS = { required: 2, preferred: 1 } as const
export const MASTER_THRESHOLD = 30

export interface Answers {
  interests: string[]; courses: string[]; exps: string[]; skills: string[]
  plan: "job" | "maybe" | "grad"; priority: string[]; ai: 0 | 1 | 2 | 3; style: string
}
export const EMPTY: Answers = { interests: [], courses: [], exps: [], skills: [], plan: "job", priority: [], ai: 0, style: "any" }

const norm = (v: number, r: readonly [number, number]) => Math.min(1, Math.max(0, (v - r[0]) / (r[1] - r[0])))
const parts = (j: Job) => ({ growth: norm(j.growth, NORM.growth), unfilled: norm(j.unfilled, NORM.unfilled), newbie: norm(j.newbie, NORM.newbie), salary: norm(j.salary, NORM.salary) })

/** 슬라이드 13p와 같은 시장 기회(0~100): 구인 증감 30 + 미충원율 30 + 신입 비중 40 */
export const marketBase = (j: Job) => { const p = parts(j) as any; return Math.round(100 * Object.keys(BASE_MARKET_W).reduce((s, k) => s + BASE_MARKET_W[k] * p[k], 0)) }

function weights(priority: string[]) {
  const w = { ...BASE_MARKET_W }
  if (priority[0]) w[priority[0]] += PRIORITY_BOOSTS[0]
  if (priority[1]) w[priority[1]] += PRIORITY_BOOSTS[1]
  const sum = Object.values(w).reduce((a, b) => a + b, 0)
  Object.keys(w).forEach(k => (w[k] /= sum))
  return w
}

export interface Result {
  job: Job; total: number; aptitude: number; market: number; ready: number; readyPct: number
  missingReq: string[]; missingPref: string[]; penalty: number; reason: string; caveats: string[]
}

export function recommend(a: Answers): Result[] {
  // 1) 적성: Q1(×2)·Q2(×1) 선택지의 tags가 직무 tags와 겹치는 정도
  const picks = [...a.interests.map(id => ({ o: Q1.find(x => x.id === id), m: 2 })), ...a.courses.map(id => ({ o: Q2.find(x => x.id === id), m: 1 }))].filter(p => p.o) as { o: any; m: number }[]
  const raw = (j: Job) => picks.reduce((s, p) => s + p.m * Math.max(0, ...p.o.tags.map((t: string) => j.tags[t] || 0)), 0)
  const maxRaw = Math.max(1, ...JOBS.map(raw))
  const w = weights(a.priority)
  const have = new Set(a.skills); if (PROG_CHIPS.some(c => have.has(c))) have.add("programming")
  const bonus = Math.min(W.expBonusMax, ["e_deploy", "e_intern", "e_lab"].filter(e => a.exps.includes(e)).length)

  return JOBS.map(job => {
    const apt = W.aptitude * (raw(job) / maxRaw)
    const p = parts(job) as any
    const market = W.market * Object.keys(w).reduce((s, k) => s + w[k] * p[k], 0)
    const { req, pref } = JOB_COMP[job.id]
    const got = READINESS_POINTS.required * req.filter(c => have.has(c)).length + READINESS_POINTS.preferred * pref.filter(c => have.has(c)).length
    const readyPct = got / (READINESS_POINTS.required * req.length + READINESS_POINTS.preferred * pref.length)
    const ready = Math.min(W.ready, W.ready * readyPct + bonus)
    const penalty = a.plan === "job" && job.master >= MASTER_THRESHOLD ? W.masterPenalty : 0
    const total = Math.round(Math.max(0, Math.min(100, apt + market + ready - penalty)))
    const hit = picks.map(x => ({ l: x.o.label as string, v: x.m * Math.max(0, ...x.o.tags.map((t: string) => job.tags[t] || 0)) })).filter(x => x.v > 0).sort((x, y) => y.v - x.v).slice(0, 2).map(x => x.l)
    const reason = (hit.length ? `「${hit.join("」「")}」 관심이 이 직무와 맞닿아 있고, ` : "") + `미충원율 ${job.unfilled}%·신입 구인 비중 ${job.newbie}%라 진입 여지가 있어요.` + (job.growth < 0 ? ` 다만 2022→2024 구인은 ${job.growth}%로 줄었어요.` : ` 2022→2024 구인은 +${job.growth}% 늘었어요.`)
    const caveats = [job.caveat, penalty ? "대학원 진학 비중이 높은 직무예요(석사 이상 " + job.master + "%)." : ""].filter(Boolean) as string[]
    return { job, total, aptitude: Math.round(apt), market: Math.round(market), ready: Math.round(ready), readyPct: Math.round(readyPct * 100), missingReq: req.filter(c => !have.has(c)), missingPref: pref.filter(c => !have.has(c)), penalty, reason, caveats }
  }).sort((x, y) => y.total - x.total || marketBase(y.job) - marketBase(x.job))
}

// ── 학기 로드맵 (직무별 기본 과제는 초안, 팀 검수 필요) ──
const ROADMAP: Record<string, string[]> = {
  data: ["공공데이터 분석 프로젝트 1개 배포", "SQLD 준비"], security: ["CTF 또는 모의해킹 실습 참가", "정보보안기사 준비 계획 세우기"],
  sysop: ["Linux 서버에 DB 설치·백업 자동화 실습", "리눅스마스터·SQLD 중 하나 준비"], syssw: ["C/C++로 시스템 프로그램(소켓·스레드) 1개 구현", "정보처리기사 준비"],
  network: ["가상 네트워크(라우팅·VPN) 구성 실습", "네트워크 자격증 로드맵 확인"], tester: ["회로 시험·측정 실습 보고서 작성", "전자기사 준비 계획 세우기"],
  appsw: ["앱·서비스 프로젝트 1개 배포", "정보처리기사 준비"], web: ["웹 서비스 1개 배포(프론트+API+DB)", "Git 협업 기록 남기기"],
  elec: ["회로 설계·시뮬레이션 프로젝트 1개", "학부연구생·연구실 문의"], hw: ["FPGA·HDL 설계 프로젝트 1개", "학부연구생·연구실 문의"],
}
const AI_TASK = ["AI 도구로 초안을 만들고 직접 검증하는 과제 1개 해 보기", "AI가 만든 코드·분석 결과를 직접 검증·수정한 기록 남기기", "AI 검증 기록을 포트폴리오에 정리하기", "AI 기능 프로젝트의 오류·한계 사례 정리하기"]
export function roadmap(r: Result, a: Answers): string[] {
  const gaps = [...r.missingReq.map(c => [c, "필수"]), ...r.missingPref.map(c => [c, "우대"])].slice(0, 2).map(([c, t]) => `「${CHIP_LABEL[c]}」 역량 채우기 (${t})`)
  return [...ROADMAP[r.job.id], ...gaps, AI_TASK[a.ai]].slice(0, 5)
}

// ── 공유 링크: 응답을 URL 해시에 담기 (개인정보 없음) ──
export const encodeAnswers = (a: Answers) => btoa(unescape(encodeURIComponent(JSON.stringify(a))))
export function decodeAnswers(s: string): Answers { try { return { ...EMPTY, ...JSON.parse(decodeURIComponent(escape(atob(s)))) } } catch { return EMPTY } }
// ── 피드백: 지금은 브라우저 저장만. 나중에 이 함수만 서버 저장으로 교체 ──
export function saveFeedback(f: { rating: number; match: boolean | null; top: string; answers: Answers }) { try { const k = "career_feedback"; const v = JSON.parse(localStorage.getItem(k) || "[]"); v.push({ ...f, at: new Date().toISOString() }); localStorage.setItem(k, JSON.stringify(v)) } catch {} }
