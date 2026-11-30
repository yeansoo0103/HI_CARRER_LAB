import { useEffect, useMemo, useRef, useState } from "react";
import { DATA_NOTE, JOBS, JOB_BY_ID, type Job } from "../data/jobs";
import { ENTRY_MASTER_LIMIT } from "../data/method";
import { marketBase } from "../lib/scoring";
import { columns, display, jobValue as value, type SortKey } from "../lib/jobColumns";
import { SOURCE_FOR } from "../data/guide";
import SkillModal from "../components/SkillModal";
import JobDetail from "../components/JobDetail";
import SourceButton from "../components/SourceButton";
import FavoriteButton from "../components/FavoriteButton";

const sorts: { key: SortKey; label: string }[] = [
  { key: "market", label: "시장 기회" },
  { key: "newbie", label: "신입 비중" },
  { key: "unfilled", label: "미충원율" },
  { key: "salary", label: "연봉" },
  { key: "master", label: "석사 비중 낮은 순" },
];
const filters = ["전체", "SW", "반도체·전자", "석사 없이 진입 가능"] as const;
const readJob = () => new URLSearchParams(location.hash.split("?")[1] ?? "").get("job") ?? "";

export default function ExplorePage() {
  const [skillId, setSkillId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]>("전체");
  const [sort, setSort] = useState<SortKey>("market");
  const [ascending, setAscending] = useState(false);
  const [jobId, setJobId] = useState(readJob);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const sync = () => setJobId(readJob());
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (JOB_BY_ID[jobId]) panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [jobId]);
  const jobs = useMemo(
    () =>
      JOBS.filter(
        (job) =>
          filter === "전체" ||
          (filter === "석사 없이 진입 가능"
            ? job.master < ENTRY_MASTER_LIMIT
            : job.field === filter),
      ).sort((a, b) => {
        const x = value(a, sort),
          y = value(b, sort);
        const diff =
          typeof x === "string" && typeof y === "string"
            ? x.localeCompare(y, "ko")
            : Number(x) - Number(y);
        return (ascending ? diff : -diff) || a.name.localeCompare(b.name, "ko");
      }),
    [filter, sort, ascending],
  );
  const selected = JOB_BY_ID[jobId];
  const changeSort = (key: SortKey) => {
    setAscending(key === sort ? !ascending : key === "master" || key === "name" || key === "field");
    setSort(key);
  };
  const select = (job: Job) => {
    location.hash = `#/jobs?job=${job.id}`;
  };
  return (
    <main className="explore-page">
      <div className="page-heading" data-snap>
        <span className="section-kicker">EXPLORE YOUR POSSIBILITIES</span>
        <h1>숫자로 살펴보는, 나의 다음 직무</h1>
        <p>시장 기회부터 필요한 역량까지. 같은 기준으로 비교하고 나에게 맞는 방향을 찾아보세요.</p>
      </div>
      <section className="explore-controls content-card" aria-label="직무 필터 및 정렬">
        <div className="control-row">
          <strong>분야 필터</strong>
          <div className="filter-buttons">
            {filters.map((item) => (
              <button
                key={item}
                className={`button compact ${filter === item ? "selected" : "secondary"}`}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="control-row">
          <strong>정렬 기준</strong>
          <div className="sort-buttons">
            {sorts.map((item) => (
              <button
                key={item.key}
                className={sort === item.key ? "active" : ""}
                aria-pressed={sort === item.key}
                onClick={() => changeSort(item.key)}
              >
                {item.label}
                {sort === item.key ? (ascending ? " ↑" : " ↓") : ""}
              </button>
            ))}
          </div>
        </div>
        <p className="control-note">
          ‘석사 없이 진입 가능’은 현원 중 석사 이상 비중 {ENTRY_MASTER_LIMIT}% 미만 기준이며, 학력
          요건을 보장하지 않습니다.
        </p>
      </section>
      <div className="list-heading" data-snap>
        <h2>
          직무 목록 <span>{jobs.length}</span>
        </h2>
        <p>직무를 선택하면 상세 지표와 역량을 볼 수 있어요.</p>
        <SourceButton ids={SOURCE_FOR.jobTable} />
      </div>
      <div className="jobs-table-wrap">
        <table className="jobs-table">
          <caption className="sr-only">
            직무별 시장 지표 비교. 열 제목을 눌러 정렬할 수 있습니다.
          </caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sort === column.key ? (ascending ? "ascending" : "descending") : "none"
                  }
                >
                  <button onClick={() => changeSort(column.key)}>
                    {column.label}
                    {sort === column.key ? (ascending ? " ↑" : " ↓") : ""}
                    {column.unit && <small>({column.unit})</small>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className={selected?.id === job.id ? "is-selected" : ""}
                onClick={() => select(job)}
              >
                {columns.map((column) => (
                  <td key={column.key} className={column.key === "market" ? "market-value" : ""}>
                    {column.key === "name" ? (
                      <>
                        <FavoriteButton type="job" id={job.id} />
                        <a
                          href={`#/jobs?job=${job.id}`}
                          aria-expanded={selected?.id === job.id}
                          aria-controls="job-detail"
                        >
                          {job.name}
                        </a>
                      </>
                    ) : (
                      display(job, column.key)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-job-list">
        {jobs.map((job) => (
          <div
            className={`mobile-job-card ${selected?.id === job.id ? "is-selected" : ""}`}
            key={job.id}
          >
            <span className="mobile-job-heading">
              <span>
                <small>{job.field}</small>
                <span className="fav-line">
                  <FavoriteButton type="job" id={job.id} />
                  <a href={`#/jobs?job=${job.id}`}>
                    <strong>{job.name}</strong>
                  </a>
                </span>
              </span>
              <span className="market-value">
                {marketBase(job)}
                <small>시장 기회</small>
              </span>
            </span>
            <span className="mobile-metrics">
              {columns
                .filter((c) => !["name", "field", "market"].includes(c.key))
                .map((c) => (
                  <span key={c.key}>
                    <small>{c.label}</small>
                    <strong>
                      {display(job, c.key)}
                      {c.unit}
                    </strong>
                  </span>
                ))}
            </span>
          </div>
        ))}
      </div>
      <p className="data-note explore-source">출처: {DATA_NOTE}</p>
      {selected ? (
        <JobDetail job={selected} sectionRef={panel} onSkill={setSkillId} />
      ) : (
        <div className="detail-placeholder">
          관심 있는 직무를 선택해 필수·우대 역량을 확인하세요.
        </div>
      )}
      <SkillModal skillId={skillId} onClose={() => setSkillId(null)} />
    </main>
  );
}
