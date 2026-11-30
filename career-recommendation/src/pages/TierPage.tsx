import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SkillModal from "../components/SkillModal";
import SourceButton from "../components/SourceButton";
import { FEATURE } from "../data/featureContent";
import { SOURCE_FOR } from "../data/guide";
import { JOB_BY_ID } from "../data/jobs";
import { TIERS } from "../data/spec";
import { api } from "../lib/api";
import { EMPTY_SPEC, evaluateAll, type Spec } from "../lib/tier";

export default function TierPage() {
  const requested = new URLSearchParams(location.hash.split("?")[1] ?? "").get("job");
  const [spec, setSpec] = useState<Spec | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string | null>(requested);
  const [skill, setSkill] = useState<string | null>(null);
  useEffect(() => { let active = true; api.loadSpec().then(v => { if (active) setSpec(v?.spec ?? null); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const results = useMemo(() => evaluateAll(spec ?? EMPTY_SPEC).sort((a, b) => b.ratio - a.ratio), [spec]);
  const detail = results.find(r => r.jobId === selected) ?? null;
  const main = results[0]; // 나의 티어는 가장 높은 티어 직무 기준(직무 상세는 팝업으로 따로 표시)
  const dialog = useRef<HTMLElement>(null);
  const skillOpen = useRef(false);
  skillOpen.current = skill !== null;
  const closeDetail = useCallback(() => { setSelected(null); history.replaceState(null, "", "#/tier"); }, []);
  const detailId = detail?.jobId;
  useEffect(() => {
    if (!detailId) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    const keydown = (e: KeyboardEvent) => { if (e.key === "Escape" && !skillOpen.current) closeDetail(); };
    window.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", keydown); previous?.focus(); };
  }, [detailId, closeDetail]);
  const tierGradient = TIERS.map((t, i) => `${t.bg} ${t.min * 100}% ${(TIERS[i + 1]?.min ?? 1) * 100}%`).join(", ");
  return <div className="result-page">
    <div className="result-title-row"><div><span className="section-kicker">MY TIER</span><h2>나의 티어</h2></div></div>
    <section className="content-card tier-me">
      <p className="tier-me-line">현재 나의 티어는 <span className="tier-chip" style={{ background: main.tier.bg, color: main.tier.fg }}>{main.tier.label}</span> 입니다</p>
      <p className="tier-me-sub">{JOB_BY_ID[main.jobId].name} · {main.score}/{main.max}점</p>
      <div className="tier-scale" aria-hidden="true">
        {TIERS.map((t, i) => <div className={`tier-mark ${i % 2 ? "high" : "low"}`} style={{ left: `${t.min * 100}%` }} key={t.id}>
          <span className="tier-chip" title={`${t.label} ${Math.ceil(t.min * main.max - 1e-9)}점`} style={{ background: t.bg, color: t.fg }}><span className="full">{t.label} {Math.ceil(t.min * main.max - 1e-9)}점</span><span className="short">{t.label[0]}</span></span><i />
        </div>)}
      </div>
      <div className="tier-gauge" role="progressbar" aria-label={`티어 게이지, ${main.tier.label}`} aria-valuemin={0} aria-valuemax={main.max} aria-valuenow={main.score}>
        <span key={main.jobId} style={{ width: `${main.ratio * 100}%`, ["--tier-colors" as string]: tierGradient }} />
      </div>
      <div className="tier-pin-row"><div className="tier-pin" style={{ left: `${main.ratio * 100}%`, transform: `translateX(${main.ratio < 0.12 ? 0 : main.ratio > 0.88 ? -100 : -50}%)`, alignItems: main.ratio < 0.12 ? "flex-start" : main.ratio > 0.88 ? "flex-end" : "center" }}><b>▲</b><span>내 점수 {main.score}점</span></div></div>
      <SourceButton ids={SOURCE_FOR.tier} />
    </section>
    {loading && <p role="status">불러오는 중</p>}{error && <p className="validation" role="alert">{error}</p>}
    <section className="content-card tier-jobs"><h2>직무별 티어</h2><div className="task-list">{results.map(r => <a className="task tier-job" href={`#/tier?job=${r.jobId}`} onClick={e => { e.preventDefault(); history.replaceState(null, "", `#/tier?job=${r.jobId}`); setSelected(r.jobId); }} aria-current={r.jobId === selected ? "true" : undefined} key={r.jobId}>
      <span className="tier-chip tier-job-badge" style={{ background: r.tier.bg, color: r.tier.fg }}>{r.tier.label}</span>
      <strong className="tier-job-name">{JOB_BY_ID[r.jobId].name}</strong>
      <span className="tier-job-score">{r.score}/{r.max}점</span>
      <span className="tier-job-pct">({Math.round(r.ratio * 100)}%)</span>
      <span className="tier-job-next">{r.next ? `다음 티어까지 ${r.needPoints}점` : "최고 티어"}</span>
    </a>)}</div></section>
    {detail && <div className="modal-backdrop" onMouseDown={closeDetail}><section className="skill-modal tier-detail-modal" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="tier-detail-title" tabIndex={-1} onMouseDown={e => e.stopPropagation()}>
      <button type="button" className="button icon-button" onClick={closeDetail} aria-label={FEATURE.close}>{FEATURE.close}</button>
      <div className="card-title-row"><div><h2 id="tier-detail-title">{JOB_BY_ID[detail.jobId].name}</h2></div></div>
      <h3>전략 추천</h3>{detail.topNeed > 0 ? <>
        <p><span className="tier-chip" style={{background:detail.tier.bg,color:detail.tier.fg}}>{detail.tier.label}</span> 현재 {detail.score}/{detail.max}점 · {detail.top.label} 티어는 {detail.topScore}점 이상이에요. {detail.top.label}까지 {detail.topNeed}점이 더 필요해요.</p>
        <p className="control-note">아래 역량·경험을 모두 갖추면 {detail.top.label} 티어에 닿아요. 항목을 누르면 설명을 볼 수 있어요.</p>
        <div className="task-list">{detail.actions.map(a => <button type="button" className="button task" onClick={() => setSkill(a.id)} key={a.id}><span><strong>{a.label}</strong><br/><small>{a.evidence}</small></span><strong>+{a.points}점</strong></button>)}</div>
        <p>이 계획을 모두 하면 {detail.afterScore}/{detail.max}점 · {detail.afterTier.label} 예상</p>
      </> : <p>이미 {detail.top.label} 티어예요</p>}
    </section></div>}
    <SkillModal skillId={skill} onClose={() => setSkill(null)} />
  </div>;
}