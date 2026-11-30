#!/usr/bin/env python3
"""역량 테이블 점수 산출 → src/data/skillMetrics.ts 생성 (표준 라이브러리만 사용)

사용법:  python3 data-pipeline/build_skill_metrics.py
입력:    data-pipeline/input/*.csv
출력:    src/data/skillMetrics.ts, data-pipeline/output/skill_scores.csv

■ 점수의 의미
  환산 점수 = "그 역량이 10개 직종 중 몇 개에서, 얼마나 강하게 요구되는가"(직종 커버리지, 0~100).
  국내·해외가 같은 단위이므로 두 열을 나란히 비교할 수 있고, 30:70 가중합도 의미를 갖는다.

■ 국내 환산 (사람인 공고)
  w(i,j)  = (필수 언급 공고 수 + 0.5 × 우대 언급 공고 수) / 직종 j 공고 수
  w~(i,j) = (n_j × w + K × w̄_i) / (n_j + K)        w̄_i: 298건 전체 평균(소표본 보정)
  s(i,j)  = min(1, w~(i,j) / TAU)                   직종 공고의 TAU 이상에서 요구되면 '핵심 요구'
  국내 환산(i) = 100 × (1/10) × Σ_j s(i,j)

■ 해외 환산 (ESCO + Stack Overflow)
  E(i) = (1/10) × Σ_j { 필수 1.0 | 선택 0.5 | 미매핑 0 }      (언어 역량은 '프로그래밍' 요구와 비교해 큰 값)
  U(i) = 활용률(i) / 활용률 최댓값(설문 지표가 있는 기술 역량 기준)
  해외 환산(i) = 100 × (0.8 × E + 0.2 × U)   설문 지표가 있는 기술 역량
               = 100 × E                      그 외(설문이 측정하지 않는 역량)

■ 통합
  통합 티어 점수 = 0.3 × 국내 환산 + 0.7 × 해외 환산        (표시용 소수 첫째 자리 값으로 계산)
  보정 가성비   = 통합 티어 점수 ÷ (1 + 0.25 × (난이도 − 1))
"""
import csv
import os
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = os.path.join(ROOT, "data-pipeline", "input")
OUT_CSV = os.path.join(ROOT, "data-pipeline", "output", "skill_scores.csv")
OUT_TS = os.path.join(ROOT, "src", "data", "skillMetrics.ts")

# ── 파라미터 ─────────────────────────────────────────────
TAU = 0.25            # 직종 공고의 25% 이상에서 요구되면 해당 직종의 핵심 요구로 간주
K = 10                # 소표본 보정 강도(공고 수 환산)
W_DOM, W_GLOB = 0.3, 0.7
W_ESCO, W_SO = 0.8, 0.2
ESCO_LEVEL = {"required": 1.0, "optional": 0.5}
DIFF_STEP = 0.25
TOP_N = BOTTOM_N = 5


def read(name):
    with open(os.path.join(IN, name), encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


skills = read("skills.csv")
demand = read("demand_saramin.csv")
esco = read("esco_job_skill.csv")
so = {r["skill"]: float(r["usage_pct"]) for r in read("stackoverflow_usage.csv")}

jobs = list(dict.fromkeys(r["job"] for r in esco))
job_name = {r["job"]: r["job_name"] for r in demand}
n_post = {r["job"]: int(r["n_postings"]) for r in demand}
n_total = sum(n_post.values())

# 국내 집계
w_raw = defaultdict(float)
for r in demand:
    w_raw[(r["skill"], r["job"])] = (int(r["n_required"]) + 0.5 * int(r["n_preferred"])) / n_post[r["job"]]

# ESCO 매핑
esco_map = defaultdict(dict)
for r in esco:
    esco_map[r["skill"]][r["job"]] = ESCO_LEVEL[r["level"]]


def esco_cov(skill):
    return sum(esco_map[skill].get(j, 0.0) for j in jobs) / len(jobs)


def esco_counts(skill):
    m = esco_map[skill]
    return (sum(1 for j in jobs if m.get(j) == 1.0), sum(1 for j in jobs if m.get(j) == 0.5))


SO_MAX = max(so.values())
rows = []
for sk in skills:
    s = sk["skill"]
    pooled = sum(n_post[j] * w_raw[(s, j)] for j in jobs) / n_total
    levels = []
    for j in jobs:
        w_s = (n_post[j] * w_raw[(s, j)] + K * pooled) / (n_post[j] + K)
        levels.append(min(1.0, w_s / TAU))
    dom = 100 * sum(levels) / len(jobs)

    src = s
    if sk["inherits_programming"] == "1" and esco_cov("programming") > esco_cov(s):
        src = "programming"   # 언어 역량은 '프로그래밍(언어 무관)' 요구도 충족
    e = esco_cov(src)
    glob = 100 * (W_ESCO * e + W_SO * so[s] / SO_MAX) if s in so else 100 * e

    dom_r, glob_r = round(dom, 1), round(glob, 1)
    tier = round(W_DOM * dom_r + W_GLOB * glob_r, 1)
    diff = int(sk["difficulty"])
    roi = round(tier / (1 + DIFF_STEP * (diff - 1)), 2)

    mentioned = [(w_raw[(s, j)], j) for j in jobs if w_raw[(s, j)] > 0]
    top_w, top_j = max(mentioned) if mentioned else (0, None)
    req_n, opt_n = esco_counts(src)
    rows.append(dict(skill=s, label=sk["label"], diff=diff, dom=dom_r, glob=glob_r, tier=tier, roi=roi,
                     n_dom_jobs=len(mentioned), top_job=job_name.get(top_j, ""), top_w=top_w,
                     esco_req=req_n, esco_opt=opt_n, prog=(src != s), so=so.get(s)))

rows.sort(key=lambda r: (-r["tier"], r["skill"]))
total = len(rows)
for i, r in enumerate(rows):
    r["rank"] = i + 1
    r["band"] = "top" if i < TOP_N else "bottom" if i >= total - BOTTOM_N else "mid"


def rationale(r):
    parts = []
    if r["n_dom_jobs"]:
        parts.append(f"국내 {r['n_dom_jobs']}개 직종 언급(최고 {r['top_job']} 가중 언급률 {r['top_w'] * 100:.0f}%)")
    else:
        parts.append("국내 공고 언급 2건 미만")
    if r["esco_req"] + r["esco_opt"]:
        t = f"ESCO 필수 {r['esco_req']}·선택 {r['esco_opt']}직종"
        if r["prog"]:
            t += "(프로그래밍 요구 반영)"
        parts.append("해외 " + t)
    else:
        parts.append("해외 ESCO 직종 매핑 없음")
    if r["so"] is not None:
        parts.append(f"글로벌 활용률 {r['so']:.1f}%")
    text = " · ".join(parts)
    if r["band"] == "top":
        return f"[상위 {r['rank']}위] {text}"
    if r["band"] == "bottom":
        return f"[하위 {r['rank']}위] {text}"
    return text


# ── skill_scores.csv ────────────────────────────────────
os.makedirs(os.path.dirname(OUT_CSV), exist_ok=True)
with open(OUT_CSV, "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["rank", "skill", "label", "difficulty", "domestic", "global", "tier_score", "roi", "band"])
    for r in rows:
        w.writerow([r["rank"], r["skill"], r["label"], r["diff"], f"{r['dom']:.1f}", f"{r['glob']:.1f}",
                    f"{r['tier']:.1f}", f"{r['roi']:.2f}", r["band"]])

# ── skillMetrics.ts ─────────────────────────────────────
HEADER = '''export type SkillBand = "top" | "mid" | "bottom";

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
'''
SECTION = {"top": f"  // ── 상위 {TOP_N}개 (통합 티어 점수 기준 Top {TOP_N}) ──────────────────────────────────",
           "mid": f"  // ── 중위 {total - TOP_N - BOTTOM_N}개 (통합 티어 점수 기준 Mid) ──────────────────────────────────",
           "bottom": f"  // ── 하위 {BOTTOM_N}개 (통합 티어 점수 기준 Bottom {BOTTOM_N}) ──────────────────────────────"}
out = [HEADER.rstrip("\n")]
prev = None
for r in rows:
    if r["band"] != prev:
        if prev is not None:
            out.append("")
        out.append(SECTION[r["band"]])
        prev = r["band"]
    out.append(f"  {r['skill']}: {{")
    out.append(f"    metrics: [{r['diff']}, {r['tier']:.1f}, {r['roi']:.2f}],")
    out.append(f"    breakdown: {{ domestic: {r['dom']:.1f}, global: {r['glob']:.1f} }},")
    out.append(f'    band: "{r["band"]}",')
    out.append(f'    rationale: "{rationale(r)}",')
    out.append("  },")
out.append("};")
with open(OUT_TS, "w", encoding="utf-8", newline="") as f:
    f.write("\n".join(out).replace("\n", "\r\n") + "\r\n")   # 기존 파일의 줄바꿈(CRLF) 유지

print(f"생성 완료: {OUT_TS}, {OUT_CSV}  (TAU={TAU}, K={K}, 역량 {total}개)")
