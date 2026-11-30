import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CHIP_LABEL, CHOOSABLE } from "./data/competencies";
import { FEATURE, HOME_SOURCE_KEYS } from "./data/featureContent";
import { SOURCE_FOR } from "./data/guide";
import { JOBS, JOB_BY_ID } from "./data/jobs";
import { TIERS } from "./data/spec";
import { api } from "./lib/api";
import { evaluateTier, type Spec } from "./lib/tier";
import { resultContext, resultHref } from "./lib/resultContext";
import SkillModal from "./components/SkillModal";
import JobDetail from "./components/JobDetail";
import SourceButton from "./components/SourceButton";
import { snapTo, useSnapScroll } from "./lib/snap";
import JobAbout from "./components/JobAbout";
import AuthProvider, { useAccount } from "./components/AuthProvider";
import FavoriteButton from "./components/FavoriteButton";
import MyInfoPage from "./pages/MyInfoPage";
import {
  FEEDBACK_RATINGS,
  FIRST_INDEX,
  HOME_FACT_DETAILS,
  HOME_FACTS,
  MATCH_OPTIONS,
  PERCENT_MAX,
  SCORE_FOOTNOTE,
  STEP_INCREMENT,
  TOP_COUNT,
} from "./data/content";
import { DATA_NOTE } from "./data/jobs";
import ExplorePage from "./pages/ExplorePage";
import MethodPage from "./pages/MethodPage";
import { Q4_GROUPS, QUESTIONS, type Opt } from "./data/questions";
import {
  EMPTY,
  encodeAnswers,
  marketBase,
  recommend,
  roadmap,
  W,
  type Answers,
  type Result,
} from "./lib/scoring";

type Route = "home" | "quiz" | "result" | "explore" | "method" | "spec" | "tier" | "saved";

const routeFromHash = (): Route => {
  if (location.hash.startsWith("#/saved")) return "saved";
  if (location.hash.startsWith("#/tier")) return "tier";
  if (location.hash.startsWith("#/result")) return "result";
  if (location.hash.startsWith("#/quiz")) return "quiz";
  if (location.hash.startsWith("#/spec")) return "spec";
  if (location.hash.startsWith("#/explore") || location.hash.startsWith("#/jobs")) return "explore";
  if (location.hash.startsWith("#/method")) return "method";
  return "home";
};

const readAnswers = () => resultContext().answers;

function Icon({ name }: { name: "arrow" | "check" | "close" | "copy" }) {
  const paths = {
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    copy: (
      <>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Button({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`button ${className}`} {...props}>
      {children}
    </button>
  );
}

function useRevealOnScroll(viewKey: string) {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(
      "[data-reveal], .score-track, .readiness-track, .tier-progress, .tier-badge, .gap-chip[style]",
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }
    // [data-reveal] 블록은 화면에 들어올 때마다 다시 나타나고, 화면 밖으로 완전히 나가면 초기화되어 반복 재생된다.
    // 막대/배지 등 나머지 요소는 기존처럼 처음 1회만 재생한다.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          const repeat = el.hasAttribute("data-reveal");
          if (entry.isIntersecting && entry.intersectionRatio >= 0.14) {
            el.classList.add("is-visible");
            if (!repeat) observer.unobserve(el);
          } else if (repeat && !entry.isIntersecting) {
            // 화면 밖으로 완전히 나갔을 때만 되돌려, 경계에서 깜빡이지 않게 한다.
            el.classList.remove("is-visible");
          }
        });
      },
      { threshold: [0, 0.14] },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [viewKey]);
}

function Header({ route }: { route: Route }) {
  const { user, ready, openLogin, logout } = useAccount();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const infoActive = route === "spec" || route === "tier" || route === "saved";
  return (
    <header className="topbar flex-wrap gap-2">
      <a className="brand hy-brand" href="#/" aria-label="HY 커리어 랩 홈">
        <span className="brand-mark hy-mark">H</span>
        <span>
          HY CAREER LAB
          <small>AI 시대 직무 추천</small>
        </span>
      </a>
      <nav aria-label="주요 메뉴">
        <a
          className={route === "quiz" || route === "result" ? "active" : ""}
          aria-current={route === "quiz" || route === "result" ? "page" : undefined}
          href="#/quiz"
        >
          진단
        </a>
        <a
          className={route === "explore" ? "active" : ""}
          aria-current={route === "explore" ? "page" : undefined}
          href="#/jobs"
        >
          직무 탐색
        </a>
        <a
          className={route === "method" ? "active" : ""}
          aria-current={route === "method" ? "page" : undefined}
          href="#/method"
        >
          산출 근거
        </a>
      </nav>
      <div className="title-actions">
        <a className={`button ${infoActive ? "primary" : "secondary"} compact`} aria-current={infoActive ? "page" : undefined} href="#/spec">내 정보</a>
        {user ? (
          <>
            <button
              className="button secondary compact"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  await logout();
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              로그아웃
            </button>
          </>
        ) : (
          <button
            className="button secondary compact"
            disabled={!ready}
            onClick={() => openLogin()}
          >
            로그인
          </button>
        )}
        {error && (
          <small className="validation" role="alert">
            {error}
          </small>
        )}
      </div>
    </header>
  );
}

function Home() {
  const { user, favorites, ready, revision } = useAccount();
  const [saved, setSaved] = useState<{ spec: Spec; answers: Answers | null } | null>();
  const marketLeaders = useMemo(
    () => [...JOBS].sort((a, b) => marketBase(b) - marketBase(a)).slice(0, TOP_COUNT),
    [],
  );
  const gold = TIERS.find((tier) => tier.id === "gold")!;
  const [factOpen, setFactOpen] = useState<number | null>(null);
  const [jobOpen, setJobOpen] = useState<string | null>(null);
  const [skillId, setSkillId] = useState<string | null>(null);
  const factPanel = useRef<HTMLDivElement>(null);
  const jobPanel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (factOpen !== null) factPanel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [factOpen]);
  useEffect(() => {
    if (jobOpen) jobPanel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [jobOpen]);
  // 홈에서만 섹션 단위 스크롤 스냅을 켭니다.
  useEffect(() => {
    document.documentElement.classList.add("home-snap");
    return () => document.documentElement.classList.remove("home-snap");
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      setSaved(null);
      return;
    }
    setSaved(undefined);
    api
      .loadSpec()
      .then((value) => {
        if (active) setSaved(value);
      })
      .catch(() => {
        if (active) setSaved(null);
      });
    return () => {
      active = false;
    };
  }, [user, revision]);

  const recent = useMemo(() => {
    if (!saved?.answers) return null;
    const result = recommend(saved.answers)[FIRST_INDEX];
    return { result, tier: evaluateTier(result.job.id, saved.spec) };
  }, [saved]);

  return (
    <main className="home-page">
      <div className="home-panel home-panel-first">
        <section className="home-hero" data-reveal>
          <div className="hero-glow" />
          <div className="home-hero-inner">
            <div className="hero-copy">
              <span className="eyebrow">AI 시대 SW·반도체 직무 맞춤 추천</span>
              <h1>
                어떤 직무가 사라지나가 아니라
                <br />
                <span>무엇을 갖추면 들어갈 수 있나</span>
              </h1>
              <p>관심, 수업, 보유 역량과 실제 채용 지표를 함께 보고 지금 준비할 일을 찾습니다.</p>
            </div>
            <aside className="sample-tier-card" aria-label="추천 결과 예시">
              <span className="sample-label">예시</span>
              <div className="sample-card-head">
                <div>
                  <small>추천 직무</small>
                  <h2>데이터 전문가</h2>
                </div>
                <strong>72점</strong>
              </div>
              <span
                className="tier-badge"
                style={{ background: gold.bg, color: gold.fg }}
              >
                {gold.label}
              </span>
              <div className="sample-tier-row">
                <span>다음 티어까지</span>
                <strong>8점</strong>
              </div>
              <div className="tier-progress">
                <span style={{ width: "72%" }} />
              </div>
              <p>실제 결과에서는 준비 역량과 이번 학기 전략까지 확인할 수 있어요.</p>
            </aside>
          </div>
        </section>

        {/* 로그인했고 진단 기록이 있는 사용자에게만 내 현황 띠를 보여 줍니다(기록이 없으면 띠 자체를 숨김). */}
        {ready && user && recent && saved?.answers && (
        <section className="status-strip" data-reveal aria-live="polite">
          <div className="status-strip-inner">
            <div className="recent-summary">
              <span>최근 1위 직무</span>
              <strong>{recent.result.job.name}</strong>
              <span
                className="tier-badge"
                style={{ background: recent.tier.tier.bg, color: recent.tier.tier.fg }}
              >
                {recent.tier.tier.label}
              </span>
              <span>즐겨찾기 {favorites.length}개</span>
            </div>
            <a
              className="button secondary compact"
              href={resultHref("result", encodeAnswers(saved.answers))}
            >
              이어서 보기
            </a>
          </div>
        </section>
        )}
      </div>

      <section className="home-section evidence-section" data-reveal aria-labelledby="evidence-title">
        <div className="section-heading">
          <span className="section-kicker">DATA, NOT HYPE</span>
          <h2 id="evidence-title">숫자로 보는 근거</h2>
          <p>노출도만으로 직무의 미래를 단정하지 않고 채용 시장과 준비도를 따로 봅니다.</p>
        </div>
        <p className="card-hint">카드를 누르면 자세한 설명을 볼 수 있어요.</p>
        <div className="fact-grid">
          {HOME_FACTS.map((fact, index) => {
            const open = factOpen === index;
            const toggle = () => setFactOpen(open ? null : index);
            return (
              <article
                className={`fact-card selectable ${open ? "is-selected" : ""}`}
                key={fact.label}
                onClick={toggle}
              >
                <strong>{fact.value}</strong>
                <h3>
                  <button
                    type="button"
                    className="card-select"
                    aria-expanded={open}
                    aria-controls="fact-detail"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggle();
                    }}
                  >
                    {fact.label}
                  </button>
                </h3>
                <p>{fact.source}</p>
                <span className="card-more" aria-hidden="true">
                  {open ? "닫기 ▲" : "자세히 보기 ▼"}
                </span>
              </article>
            );
          })}
        </div>
        {factOpen !== null && (
          <div className="content-card fact-detail" id="fact-detail" ref={factPanel} role="region" aria-labelledby="fact-detail-title">
            <div className="card-title-row">
              <div>
                <span className="section-kicker">{HOME_FACTS[factOpen].label}</span>
                <h3 id="fact-detail-title">{HOME_FACT_DETAILS[factOpen].title}</h3>
              </div>
              <button type="button" className="button secondary compact" onClick={() => setFactOpen(null)} aria-label="근거 설명 닫기">
                닫기
              </button>
            </div>
            <p>{HOME_FACT_DETAILS[factOpen].summary}</p>
            <ul className="guide-tasks">
              {HOME_FACT_DETAILS[factOpen].points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <aside className="caveat">
              <strong>해석 주의</strong>
              <p>{HOME_FACT_DETAILS[factOpen].caution}</p>
            </aside>
            <p className="data-note">출처: {HOME_FACT_DETAILS[factOpen].source}</p>
            <SourceButton ids={SOURCE_FOR[HOME_SOURCE_KEYS[factOpen]]} />
          </div>
        )}
      </section>


      <section className="home-section opportunity-section" data-reveal aria-labelledby="opportunity-title">
        <div className="section-heading home-section-head">
          <div>
            <span className="section-kicker">MARKET OPPORTUNITY</span>
            <h2 id="opportunity-title">지금 기회가 큰 직무 TOP{TOP_COUNT}</h2>
          </div>
          <a className="button secondary compact" href="#/jobs">
            전체 보기 <Icon name="arrow" />
          </a>
        </div>
        <p className="card-hint">카드를 누르면 직무 상세를 볼 수 있어요.</p>
        <div className="opportunity-grid">
          {marketLeaders.map((job, index) => {
            const growthUp = job.growth >= FIRST_INDEX;
            const open = jobOpen === job.id;
            const toggle = () => setJobOpen(open ? null : job.id);
            return (
              <article
                className={`opportunity-card selectable ${open ? "is-selected" : ""}`}
                key={job.id}
                onClick={toggle}
              >
                <div className="opportunity-card-head">
                  <span>TOP {index + STEP_INCREMENT}</span>
                </div>
                <h3>
                  <FavoriteButton type="job" id={job.id} />
                  <button
                    type="button"
                    className="card-select"
                    aria-expanded={open}
                    aria-controls="home-job-detail"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggle();
                    }}
                  >
                    {job.name}
                  </button>
                </h3>
                <div className="market-score">
                  <span>시장 기회</span>
                  <strong>{marketBase(job)}점</strong>
                </div>
                <p className={growthUp ? "growth-up" : "growth-down"}>
                  <span aria-hidden="true">{growthUp ? "▲" : "▼"}</span> 구인 증감{" "}
                  {growthUp ? "+" : ""}
                  {job.growth}%
                </p>
                <span className="card-more" aria-hidden="true">
                  {open ? "닫기 ▲" : "자세히 보기 ▼"}
                </span>
              </article>
            );
          })}
        </div>
        {jobOpen && JOB_BY_ID[jobOpen] && (
          <JobDetail
            job={JOB_BY_ID[jobOpen]}
            id="home-job-detail"
            sectionRef={jobPanel}
            onSkill={setSkillId}
            onClose={() => setJobOpen(null)}
            sourceIds={SOURCE_FOR.market}
          />
        )}
      </section>

      <div className="home-panel home-panel-last">
        <section className="home-section process-section" data-reveal aria-labelledby="process-title">
          <div className="section-heading">
            <span className="section-kicker">HOW IT WORKS</span>
            <h2 id="process-title">이렇게 진행돼요</h2>
            <p>관심에서 시작해, 내 준비 수준과 실행 전략까지 연결합니다.</p>
          </div>
          <div className="process-grid">
            {[
              { number: "01", title: "스펙입력", text: "프로젝트와 경험을 더해 현재 준비 단계를 봐요.", href: "#/spec" },
              { number: "02", title: "8문항 진단", text: "관심 활동과 수업, 보유 역량을 빠르게 확인해요.", href: "#/quiz" },
              { number: "03", title: "전략과 학기 할 일", text: "다음 단계에 필요한 역량과 할 일을 정리해요.", href: undefined },
            ].map((step) => {
              const body = (
                <>
                  <span>{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </>
              );
              // 1·2번 카드는 각각 스펙 입력·진단 화면으로 이동하는 링크
              return step.href ? (
                <a className="process-card process-link" href={step.href} key={step.number}>
                  {body}
                </a>
              ) : (
                <article className="process-card" key={step.number}>
                  {body}
                </article>
              );
            })}
          </div>
        </section>

        <footer className="home-footer" data-reveal>
          <p>상관이지 인과가 아니에요</p>
          <a href="#/method">산출 근거 보기 <Icon name="arrow" /></a>
        </footer>
      </div>
      <SkillModal skillId={skillId} onClose={() => setSkillId(null)} />
    </main>
  );
}

/* ── 진단 완료 후 "분석 중" 로딩 창 ───────────────────────── */
const ANALYZE_MS = 2000; // 게이지가 0→100%까지 차는 총 시간
const ANALYZE_HOLD_MS = 120; // 100%에서 잠깐 머문 뒤 결과로 이동
const FILL_MS = 500; // 마지막 문항 완료 → 진행 바가 100%로 차는 시간(그 뒤 로딩 창이 뜸)
/** 게이지 구간: 0→70% 빠르게(0.65s) · 70→80% 서서히(0.9s) · 80→100% 다시 빠르게(0.45s) = 2.0s */
function gaugeAt(ms: number) {
  if (ms <= 0) return 0;
  if (ms < 650) { const x = ms / 650; return 70 * (1 - (1 - x) * (1 - x)); } // 빠르게 출발해 70%에서 감속
  if (ms < 1550) return 70 + 10 * ((ms - 650) / 900); // 70~80%: 일정하게 천천히
  if (ms < ANALYZE_MS) { const x = (ms - 1550) / 450; return 80 + 20 * x * x; } // 80%부터 가속
  return 100;
}

/** 마인크래프트 느낌의 16×16 픽셀 아트(직접 그린 돌 블록 + 크리스탈). 외부 이미지 없이 SVG로 그립니다. */
const BLOCK_COLORS: Record<string, string> = {
  k: "#111827", h: "#d9d5c5", s: "#b8b29c", m: "#9a9686", d: "#6b6a60",
  c: "#00bcd4", w: "#e0f7fa", b: "#00838f",
};
const BLOCK_PIXELS = (() => {
  const crystal: Record<string, string> = {
    "4,4": "c", "5,4": "w", "4,5": "b", "5,5": "c",
    "10,7": "w", "11,7": "c", "10,8": "c", "11,8": "b", "10,9": "b",
    "6,10": "c", "7,10": "w", "6,11": "b",
  };
  const cells: { x: number; y: number; fill: string }[] = [];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      let key: string;
      if (x === 0 || y === 0 || x === 15 || y === 15) key = "k";
      else if (crystal[`${x},${y}`]) key = crystal[`${x},${y}`];
      else if (y === 1 || x === 1) key = "h"; // 위·왼쪽 하이라이트
      else if (y === 14 || x === 14) key = "d"; // 아래·오른쪽 그림자
      else key = ["s", "m", "s", "s", "m", "d"][(x * 7 + y * 13 + x * y) % 6];
      cells.push({ x, y, fill: BLOCK_COLORS[key] });
    }
  }
  return cells;
})();

function PixelBlock() {
  return (
    <svg className="analyze-art" viewBox="0 0 16 16" width="96" height="96" shapeRendering="crispEdges" aria-hidden="true">
      {BLOCK_PIXELS.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.fill} />
      ))}
    </svg>
  );
}

function AnalyzingModal({ onDone }: { onDone: () => void }) {
  const [percent, setPercent] = useState(0);
  const finish = useRef(onDone);
  finish.current = onDone;
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    let timer = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      setPercent(gaugeAt(elapsed));
      if (elapsed < ANALYZE_MS) frame = requestAnimationFrame(tick);
      else timer = window.setTimeout(() => finish.current(), ANALYZE_HOLD_MS);
    };
    frame = requestAnimationFrame(tick);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      document.body.style.overflow = overflow;
    };
  }, []);
  const shown = Math.round(percent);
  return (
    <div className="modal-backdrop analyze-backdrop">
      <section className="skill-modal analyze-modal" role="dialog" aria-modal="true" aria-labelledby="analyze-title" aria-busy="true">
        <h2 id="analyze-title" className="analyze-title">
          분석 중<span className="analyze-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>
        </h2>
        <div className="analyze-art-wrap"><PixelBlock /></div>
        <div className="progress-track analyze-gauge" role="progressbar" aria-label="분석 진행률" aria-valuemin={0} aria-valuemax={100} aria-valuenow={shown}>
          <span style={{ width: `${percent}%` }} />
        </div>
        <p className="analyze-percent">{shown}%</p>
      </section>
    </div>
  );
}

function Quiz() {
  const [step, setStep] = useState<number>(EMPTY.ai);
  const [answers, setAnswers] = useState<Answers>({ ...EMPTY });
  const question = QUESTIONS[step] as (typeof QUESTIONS)[number];
  const current = answers[question.key as keyof Answers];
  const isLast = step === QUESTIONS.length - STEP_INCREMENT;
  const canNext = step !== FIRST_INDEX || answers.interests.length > FIRST_INDEX;
  // 진단 흐름: quiz(문항 진행) → filling(마지막 문항 완료, 진행 바 100%) → analyzing(분석 중 로딩 창) → 결과 화면
  const [phase, setPhase] = useState<"quiz" | "filling" | "analyzing">("quiz");
  useEffect(() => {
    if (phase !== "filling") return;
    const timer = window.setTimeout(() => setPhase("analyzing"), FILL_MS);
    return () => clearTimeout(timer);
  }, [phase]);
  // 진행률: 지금 문항 "앞까지" 끝낸 비율(1번 문항 0% → 8번 문항 87.5%). 마지막 문항을 마치면 100%.
  const percent = phase === "quiz" ? (step / QUESTIONS.length) * PERCENT_MAX : PERCENT_MAX;
  // 이전/다음으로 문항이 바뀌면 진행 바(스냅 지점)가 헤더 바로 아래에 오도록 화면을 맞춥니다.
  const progress = useRef<HTMLDivElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    snapTo(progress.current);
  }, [step]);

  const toggleMulti = (id: string, max?: number) => {
    const key = question.key as "interests" | "courses" | "exps" | "skills";
    const values = answers[key];
    if (values.includes(id)) {
      setAnswers({ ...answers, [key]: values.filter((value) => value !== id) });
      return;
    }
    if (max && values.length >= max) return;
    setAnswers({ ...answers, [key]: [...values, id] });
  };

  const selectSingle = (id: string) => {
    const key = question.key as "plan" | "ai" | "style";
    setAnswers({
      ...answers,
      [key]: key === "ai" ? Number(id) : id,
    });
  };

  const toggleRank = (id: string) => {
    const next = answers.priority.includes(id)
      ? answers.priority.filter((value) => value !== id)
      : [...answers.priority, id];
    setAnswers({ ...answers, priority: next });
  };

  const goNext = () => {
    if (!canNext) return;
    if (isLast) {
      setPhase("filling");
      return;
    }
    setStep(step + STEP_INCREMENT);
  };

  const renderOption = (option: Opt) => {
    const values = Array.isArray(current) ? current : [];
    const selected =
      question.type === "rank"
        ? answers.priority.includes(option.id)
        : question.type === "single"
          ? String(current) === option.id
          : values.includes(option.id);
    const rank = answers.priority.indexOf(option.id) + STEP_INCREMENT;
    const action =
      question.type === "rank"
        ? () => toggleRank(option.id)
        : question.type === "single"
          ? () => selectSingle(option.id)
          : () => toggleMulti(option.id, "max" in question ? question.max : undefined);
    return (
      <Button
        className={`option-card ${selected ? "selected" : ""}`}
        key={option.id}
        onClick={action}
        aria-pressed={selected}
      >
        {question.type === "rank" && selected ? <span className="rank-number">{rank}</span> : null}
        <span>{option.label}</span>
        {question.type !== "rank" ? (
          <span className="option-check">{selected ? <Icon name="check" /> : null}</span>
        ) : null}
      </Button>
    );
  };

  return (
    <main className="quiz-page">
      <div className="quiz-progress" ref={progress} data-snap>
        <div>
          <span>
            {step + STEP_INCREMENT} / {QUESTIONS.length}
          </span>
          <strong>{Math.round(percent)}%</strong>
        </div>
        <div className="progress-track">
          <span
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
      <section className="quiz-card" inert={phase !== "quiz"}>
        <span className="section-kicker">CAREER FIT CHECK</span>
        <h1>{question.title}</h1>
        {"help" in question ? <p className="question-help">{question.help}</p> : null}
        {question.type === "chips" ? (
          <div className="chip-groups">
            {Q4_GROUPS.map((group) => (
              <div className="chip-group" key={group}>
                <h2>{group}</h2>
                <div className="chip-options">
                  {CHOOSABLE.filter((chip) => chip.group === group).map(renderOption)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`option-grid ${question.type}`}>{question.options.map(renderOption)}</div>
        )}
        {!canNext ? <p className="validation">관심 활동을 하나 이상 선택해 주세요.</p> : null}
        <div className="quiz-actions">
          <Button
            className="secondary"
            onClick={() => setStep(step - STEP_INCREMENT)}
            disabled={step === FIRST_INDEX}
          >
            이전
          </Button>
          <Button className="primary" onClick={goNext} disabled={!canNext}>
            {isLast ? "결과 보기" : "다음"} <Icon name="arrow" />
          </Button>
        </div>
      </section>
      {phase === "analyzing" && (
        <AnalyzingModal onDone={() => { location.hash = `#/result?a=${encodeAnswers(answers)}`; }} />
      )}
    </main>
  );
}

function MarketChips({ result }: { result: Result }) {
  const metrics = [
    { label: "미충원율", value: `${result.job.unfilled}%` },
    { label: "신입 구인 비중", value: `${result.job.newbie}%` },
    {
      label: "구인 증감 22→24",
      value: (
        <>
          {result.job.growth > FIRST_INDEX ? (
            <span className="trend-up">▲ +{result.job.growth}%</span>
          ) : result.job.growth < FIRST_INDEX ? (
            <span className="trend-down">▼ {result.job.growth}%</span>
          ) : (
            `${result.job.growth}%`
          )}
        </>
      ),
    },
  ];
  return (
    <>
      <div className="metric-grid">
        {metrics.map((metric) => (
          <div className="metric-chip" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <small>KOSIS 2024</small>
          </div>
        ))}
      </div>
      <SourceButton ids={SOURCE_FOR.market} />
    </>
  );
}

function SmallResultCard({ result, rank }: { result: Result; rank: number }) {
  return (
    <article className="small-result-card">
      <div className="result-card-head">
        <span className="rank-label">TOP {rank}</span>
        <strong>{result.total}점</strong>
      </div>
      <h2>
        <FavoriteButton type="job" id={result.job.id} />
        <a className="job-link" href={`#/jobs?job=${result.job.id}`}>
          {result.job.name}
        </a>
      </h2>
      <MarketChips result={result} />
    </article>
  );
}

function ResultPage() {
  const answers = useMemo(readAnswers, []);
  const results = useMemo(() => recommend(answers).slice(FIRST_INDEX, TOP_COUNT), [answers]);
  const top = results[FIRST_INDEX];
  const [modalSkill, setModalSkill] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState(false);
  const [sending, setSending] = useState(false);
  const [context] = useState(resultContext);
  const [checked, setChecked] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(FIRST_INDEX);
  const [matchId, setMatchId] = useState("");
  const [sent, setSent] = useState(false);
  const tasks = roadmap(top, answers);
  const gaps = [
    ...top.missingReq.map((id) => ({ id, kind: "필수" })),
    ...top.missingPref.map((id) => ({ id, kind: "우대" })),
  ];

  const openSkill = (id: string) => setModalSkill(id);

  const copyLink = async () => {
    await navigator.clipboard.writeText(location.href);
    setCopied(true);
  };

  const submitFeedback = async () => {
    const match = MATCH_OPTIONS.find((option) => option.id === matchId);
    if (!rating || !match) return;
    setSending(true);
    setFeedbackError(false);
    try {
      await api.saveFeedback({ rating, match: match.value, top: top.job.id, answers });
      setSent(true);
    } catch {
      setFeedbackError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="result-page">
      <div className="result-title-row" data-snap>
        <div>
          <span className="section-kicker">YOUR CAREER FIT</span>
          <h1>나에게 맞는 직무 TOP{TOP_COUNT}</h1>
        </div>
        <div className="title-actions">
          <a className="button secondary compact" href="#/tier">나의 티어 보기</a>
          <a className="button secondary compact" href={resultHref("spec", context.raw)}>스펙 입력</a>
          <Button className="secondary compact" onClick={copyLink}>
            <Icon name="copy" /> {copied ? "복사했어요" : "링크 복사"}
          </Button>
          <a className="button secondary compact" href="#/quiz">
            다시 진단하기
          </a>
        </div>
      </div>

      <article className="top-result-card">
        <div className="top-result-heading">
          <div>
            <span className="rank-label">TOP {STEP_INCREMENT}</span>
            <p>{top.job.field}</p>
            <h2>
              <FavoriteButton type="job" id={top.job.id} />
              <a className="job-link" href={`#/jobs?job=${top.job.id}`}>
                {top.job.name}
              </a>
            </h2>
          </div>
          <div className="total-score">
            <strong>{top.total}</strong>
            <span>점</span>
          </div>
        </div>
        <p className="reason">{top.reason}</p>
        <JobAbout id={top.job.id} />
        <MarketChips result={top} />
        <div className="score-block">
          <h3>점수 구성</h3>
          <div className="score-bars">
            {[
              { label: "적성", value: top.aptitude, max: W.aptitude },
              { label: "시장 기회", value: top.market, max: W.market },
              { label: "준비도", value: top.ready, max: W.ready },
            ].map((part) => (
              <div className="score-row" key={part.label}>
                <span>{part.label}</span>
                <div className="score-track">
                  <span style={{ width: `${(part.value / part.max) * PERCENT_MAX}%` }} />
                </div>
                <strong>
                  {part.value}/{part.max}
                </strong>
              </div>
            ))}
          </div>
          {top.penalty ? <p className="penalty">대학원 진학 비중 감점 −{top.penalty}</p> : null}
        </div>
        {top.caveats.length ? (
          <aside className="caveat">
            <strong>해석 주의</strong>
            {top.caveats.map((caveat) => (
              <p key={caveat}>{caveat}</p>
            ))}
          </aside>
        ) : null}
      </article>
      <div className="other-results">
        {results.slice(STEP_INCREMENT).map((result, index) => (
          <SmallResultCard
            result={result}
            rank={index + STEP_INCREMENT + STEP_INCREMENT}
            key={result.job.id}
          />
        ))}
      </div>

      <section className="content-card readiness" data-snap>
        <div className="card-title-row">
          <div>
            <span className="section-kicker">READINESS</span>
            <h2>내 준비도 {top.readyPct}%</h2>
          </div>
          <strong>
            {top.ready}/{W.ready}
          </strong>
        </div>
        <div className="readiness-track">
          <span style={{ width: `${top.readyPct}%` }} />
        </div>
        <h3>앞으로 채울 역량</h3>
        <SourceButton ids={SOURCE_FOR.competency} />
        <div className="gap-chips">
          {gaps.map((gap) => (
            <Button
              className={`gap-chip ${gap.kind === "필수" ? "required" : ""}`}
              key={`${gap.kind}-${gap.id}`}
              onClick={() => openSkill(gap.id)}
            >
              <small>{gap.kind}</small>
              {CHIP_LABEL[gap.id]}
            </Button>
          ))}
        </div>
      </section>

      <section className="content-card roadmap" data-snap>
        <span className="section-kicker">THIS SEMESTER</span>
        <h2>이번 학기 할 일</h2>
        <SourceButton ids={SOURCE_FOR.roadmap} />
        <div className="task-list">
          {tasks.map((task) => {
            const done = checked.includes(task);
            return (
              <Button
                className={`task ${done ? "done" : ""}`}
                key={task}
                onClick={() =>
                  setChecked(done ? checked.filter((item) => item !== task) : [...checked, task])
                }
              >
                <span className="task-check">{done ? <Icon name="check" /> : null}</span>
                <span>{task}</span>
              </Button>
            );
          })}
        </div>
      </section>

      {top.job.exposure !== null ? (
        <aside className="exposure-card">
          <div>
            <span>참고 정보 · 점수 미반영</span>
            <strong>ILO 생성형 AI 노출도 {top.job.exposure}</strong>
          </div>
          <p>AI 노출도는 구인 증감과 통계적 관계가 확인되지 않아 점수에 반영하지 않았어요.</p>
          <SourceButton ids={SOURCE_FOR.exposure} />
        </aside>
      ) : null}

      <section className="feedback-card">
        {sent ? (
          <div className="thanks">
            <span className="thanks-check">
              <Icon name="check" />
            </span>
            <h2>고마워요</h2>
            <p>더 나은 추천을 만드는 데 활용할게요.</p>
          </div>
        ) : (
          <>
            <h2>이 추천이 도움이 됐나요?</h2>
            <div className="stars" aria-label="별점">
              {FEEDBACK_RATINGS.map((value) => (
                <Button
                  className={value <= rating ? "active" : ""}
                  key={value}
                  onClick={() => setRating(value)}
                  aria-label={`${value}점`}
                >
                  ★
                </Button>
              ))}
            </div>
            <h3>희망 직무와 일치하나요?</h3>
            <div className="match-options">
              {MATCH_OPTIONS.map((option) => (
                <Button
                  className={matchId === option.id ? "selected" : "secondary"}
                  key={option.id}
                  onClick={() => setMatchId(option.id)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Button
              className="primary feedback-submit"
              onClick={submitFeedback}
              disabled={!rating || !matchId || sending}
            >
              의견 보내기
            </Button>
          </>
        )}
      </section>
      {feedbackError && (
        <p className="validation" role="alert">
          {FEATURE.feedbackError}
        </p>
      )}
      <p className="method-note">{SCORE_FOOTNOTE}</p>
      <p className="data-note">{DATA_NOTE}</p>
      <SkillModal skillId={modalSkill} onClose={() => setModalSkill(null)} />
    </main>
  );
}

function AppContent() {
  const { revision } = useAccount();
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    const updateRoute = () => {
      setRoute(routeFromHash());
      setHash(location.hash);
      scrollTo({ top: FIRST_INDEX });
    };
    addEventListener("hashchange", updateRoute);
    if (!location.hash) location.hash = "#/";
    return () => removeEventListener("hashchange", updateRoute);
  }, []);
  useRevealOnScroll(`${revision}-${hash}`);
  useSnapScroll();

  let page: ReactNode;
  if (route === "quiz") page = <Quiz />;
  else if (route === "saved" || route === "tier" || route === "spec") page = <MyInfoPage tab={route} />;
  else if (route === "result") page = <ResultPage key={hash} />;
  else if (route === "explore") page = <ExplorePage />;
  else if (route === "method") page = <MethodPage />;
  else page = <Home />;

  return (
    <div className="app-shell">
      <Header route={route} />
      <div className="route-view" key={`${revision}-${hash}`}>
        {page}
      </div>
    </div>
  );
}
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}