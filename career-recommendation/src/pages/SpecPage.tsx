import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAccount } from "../components/AuthProvider";
import { SPEC_SELECTABLE } from "../data/competencies";
import { Q7 } from "../data/questions";
import { CERTS, UNSCORED_NOTE } from "../data/spec";
import { api } from "../lib/api";
import { EMPTY_SPEC, normalizeSpec, type Spec } from "../lib/tier";
import { resultContext } from "../lib/resultContext";

export default function SpecPage() {
  const { user } = useAccount();
  const [context] = useState(resultContext);
  const answers = context.raw ? context.answers : null;
  const initial = useMemo(() => normalizeSpec(answers ? { ...EMPTY_SPEC, skills: answers.skills, ai: answers.ai, projects: answers.exps.includes("e_deploy") ? 1 : 0, internMonths: answers.exps.includes("e_intern") ? 1 : 0 } : EMPTY_SPEC), [answers]);
  const [spec, setSpec] = useState<Spec>(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const groups = useMemo(() => Array.from(new Set(SPEC_SELECTABLE.map(c => c.group))), []);
  useEffect(() => {
    let active = true;
    api.loadSpec().then(saved => { if (active && saved) setSpec(saved.spec); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const save = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setError("");
    try { await api.saveSpec(normalizeSpec(spec), answers); location.hash = "#/tier"; }
    catch (e) { setError((e as Error).message); }
    finally { setSaving(false); }
  };
  const toggle = (key: "skills" | "certs", id: string) => setSpec({ ...spec, [key]: spec[key].includes(id) ? spec[key].filter(x => x !== id) : key === "skills" && spec.skills.length >= 40 ? spec.skills : [...spec[key], id] });
  const numberField = (key: "projects" | "internMonths" | "contests" | "gpa" | "toeic", label: string, min: number, max: number, step = 1, optional = false) => (
    <label className="spec-field"><span>{label}</span><input className="button secondary" type="number" min={min} max={max} step={step} value={spec[key] ?? ""} onChange={e => setSpec({ ...spec, [key]: e.target.value === "" && optional ? null : Number(e.target.value) })} /></label>
  );
  return <div className="quiz-page"><section className="quiz-card">
    <span className="section-kicker">MY PROFILE</span><h2>스펙 입력</h2>
    {!user && <p className="question-help">이 탭에서만 유지돼요. 로그인하면 저장돼요</p>}
    {loading && <p role="status">불러오는 중</p>}{error && <p className="validation" role="alert">{error}</p>}
    <form onSubmit={save}><fieldset disabled={loading || saving}>
      <div className="chip-groups"><h2>보유 역량</h2>{groups.map(group => <div className="chip-group" key={group}><h3>{group}</h3><div className="gap-chips">{SPEC_SELECTABLE.filter(c => c.group === group).map(c => <button type="button" className={`button gap-chip ${spec.skills.includes(c.id) ? "required" : ""}`} aria-pressed={spec.skills.includes(c.id)} onClick={() => toggle("skills", c.id)} key={c.id}>{c.label}</button>)}</div></div>)}</div>
      {numberField("projects", "배포·프로젝트 수", 0, 5)}
      {numberField("internMonths", "인턴·현장실습 개월", 0, 12)}
      <div className="chip-group"><h2>GitHub 활동</h2><div className="gap-chips">{([["예", true], ["아니오", false]] as const).map(([label, value]) => <button type="button" className={`button gap-chip ${spec.github === value ? "required" : ""}`} aria-pressed={spec.github === value} onClick={() => setSpec({...spec, github: value})} key={label}>{label}</button>)}</div></div>
      <div className="chip-group"><h2>자격증</h2><div className="gap-chips">{CERTS.map(c => <button type="button" className={`button gap-chip ${spec.certs.includes(c.id) ? "required" : ""}`} aria-pressed={spec.certs.includes(c.id)} onClick={() => toggle("certs", c.id)} key={c.id}>{c.label}</button>)}</div></div>
      <div className="chip-group"><h2>AI 활용 수준</h2><div className="option-grid single">{Q7.map(o => <button type="button" className={`button option-card ${spec.ai === Number(o.id) ? "selected" : ""}`} aria-pressed={spec.ai === Number(o.id)} onClick={() => setSpec({...spec, ai: Number(o.id) as Spec["ai"]})} key={o.id}>{o.label}</button>)}</div></div>
      <section className="content-card"><h2>점수 미반영</h2><p>{UNSCORED_NOTE}</p>{numberField("gpa", "학점(4.5 만점, 선택)", 0, 4.5, 0.01, true)}{numberField("toeic", "토익(선택)", 0, 990, 1, true)}{numberField("contests", "공모전·해커톤 횟수", 0, 5)}</section>
      <div className="quiz-actions"><button className="button primary" type="submit">{saving ? "저장 중" : "저장하고 티어 보기"}</button></div>
    </fieldset></form>
  </section></div>;
}
