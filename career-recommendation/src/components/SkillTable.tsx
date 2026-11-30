import { useMemo, useState } from "react";
import { CHIPS, type Chip } from "../data/competencies";
import { SOURCE_FOR } from "../data/guide";
import { FINAL_SKILL_METRICS, TIER_RANK_RATIONALE } from "../data/skillMetrics";
import SourceButton from "./SourceButton";
import FavoriteButton from "./FavoriteButton";

type SortKey = "name" | "group" | "difficulty" | "domestic" | "global" | "tierScore" | "roi";
const columns: { key: SortKey; label: string; unit?: string }[] = [
  { key: "name", label: "역량명" },
  { key: "group", label: "그룹" },
  { key: "tierScore", label: "통합 티어 점수", unit: "점" },
  { key: "roi", label: "보정 가성비", unit: "점" },
  { key: "domestic", label: "국내 환산", unit: "30%" },
  { key: "global", label: "해외 환산", unit: "70%" },
  { key: "difficulty", label: "난이도", unit: "1~4" },
];
const sorts: { key: SortKey; label: string }[] = [
  { key: "tierScore", label: "통합 티어 점수" },
  { key: "roi", label: "보정 가성비" },
  { key: "difficulty", label: "난이도 낮은 순" },
  { key: "domestic", label: "국내 환산" },
  { key: "global", label: "해외 환산" },
];

// 정렬 기준을 선택했을 때 그 기준의 "산출 방식"과 "의미"만 보여 준다. (산식은 data-pipeline/build_skill_metrics.py 기준)
const SORT_NOTES: Partial<Record<SortKey, { title: string; how: string[]; meaning: string[] }>> = {
  tierScore: {
    title: "통합 티어 점수",
    how: [
      `통합 티어 점수 = ${TIER_RANK_RATIONALE.formula.tierScore}`,
      "국내 환산과 해외 환산은 모두 0~100점이라, 두 점수를 같은 단위로 합산합니다.",
    ],
    meaning: [
      "이 역량이 10개 직종 중 몇 개에서, 얼마나 강하게 요구되는지를 나타냅니다.",
      "점수가 높을수록 특정 직무에만 쓰이는 역량이 아니라 여러 직무에서 공통으로 요구되는 기반 역량이에요. 처음 무엇을 익힐지 고를 때 가장 기본이 되는 기준입니다.",
    ],
  },
  roi: {
    title: "보정 가성비",
    how: [
      `보정 가성비 = ${TIER_RANK_RATIONALE.formula.roi}`,
      "난이도 1은 점수가 그대로이고, 난이도가 1 오를 때마다 나누는 값이 0.25씩 커집니다. 난이도 2는 ÷1.25, 3은 ÷1.5, 4는 ÷1.75예요.",
    ],
    meaning: [
      "들이는 노력 대비 얼마나 가치 있는 역량인지를 보여 줍니다.",
      "통합 티어 점수가 비슷하다면 가성비가 높은 역량이 상대적으로 빨리 효과를 볼 수 있어요. 점수가 높아도 익히기 어려우면 가성비는 낮아집니다.",
    ],
  },
  difficulty: {
    title: "난이도 낮은 순",
    how: [
      "역량마다 팀이 정한 학습 난이도(1~4)를 그대로 보여 줍니다. 별도의 계산은 없습니다.",
      "이 값은 보정 가성비를 계산할 때 점수를 나누는 값에도 사용됩니다.",
    ],
    meaning: [
      "1은 쉬움, 4는 어려움을 뜻하며, 익히는 데 드는 노력의 크기를 나타냅니다.",
      "낮은 순으로 보면 부담 없이 시작할 수 있는 역량부터 확인할 수 있어요. 난이도는 중요도와는 별개라서, 점수와 함께 보는 것이 좋아요.",
    ],
  },
  domestic: {
    title: "국내 환산",
    how: [
      "① 직종별로 사람인 공고에서 필수(1)·우대(0.5)로 언급된 비율을 구합니다. 공고 수가 적은 직종은 전체 평균 쪽으로 보정해요.",
      "② 공고의 25% 이상에서 요구되면 그 직종의 핵심 요구(1)로 보고, 그보다 낮으면 비율에 비례해 점수를 줍니다.",
      "③ 10개 직종의 값을 평균해 100점 만점으로 환산합니다. (사람인 채용공고 298건 기준)",
    ],
    meaning: [
      "국내 채용공고에서 이 역량이 몇 개 직종의 핵심 요구로 드러나는지를 나타냅니다.",
      "통합 티어 점수의 30%를 차지합니다. 직무당 공고가 약 30개로 표본이 작아 참고용이며, 공고 문구에 잘 드러나지 않는 역량은 낮게 나올 수 있어요.",
    ],
  },
  global: {
    title: "해외 환산",
    how: [
      "① ESCO에서 이 역량이 필수(1)·선택(0.5)으로 매핑된 직종 비율을 10개 직종 기준으로 구합니다. 언어 역량은 '프로그래밍(언어 무관)' 요구도 함께 반영해 더 큰 값을 씁니다.",
      "② Stack Overflow 설문의 활용률을 설문 최댓값 대비 비율로 구합니다. (설문 지표가 있는 기술 역량만)",
      "③ 설문 지표가 있으면 ① 80% + ② 20%, 없으면 ①만 사용해 100점 만점으로 환산합니다.",
    ],
    meaning: [
      "유럽 직업·역량 분류와 글로벌 개발자 설문으로 본, 이 역량이 직종 전반에서 요구되는 보편적인 정도입니다.",
      "통합 티어 점수의 70%를 차지합니다. ESCO 직종 매핑에 없는 역량은 해외 환산이 0점이에요.",
    ],
  },
};

// 표에 보여 줄 역량 = 점수 데이터가 있는 칩(파생 '프로그래밍(언어 무관)' 제외)
const SKILLS = CHIPS.filter((chip) => chip.id in FINAL_SKILL_METRICS);
const GROUPS = ["전체", ...Array.from(new Set(SKILLS.map((chip) => chip.group)))];
const metric = (chip: Chip, key: SortKey): string | number => {
  const m = FINAL_SKILL_METRICS[chip.id];
  switch (key) {
    case "name":
      return chip.label;
    case "group":
      return chip.group;
    case "difficulty":
      return m.metrics[0];
    case "domestic":
      return m.breakdown.domestic;
    case "global":
      return m.breakdown.global;
    case "tierScore":
      return m.metrics[1];
    case "roi":
      return m.metrics[2];
  }
};
const display = (chip: Chip, key: SortKey) => {
  const raw = metric(chip, key);
  if (typeof raw === "string") return raw;
  return key === "difficulty" ? String(raw) : raw.toFixed(key === "roi" ? 2 : 1);
};

export default function SkillTable({
  onSelect,
  selectedId,
}: {
  onSelect: (id: string) => void;
  selectedId: string | null;
}) {
  const [group, setGroup] = useState<string>("전체");
  const [sort, setSort] = useState<SortKey>("tierScore");
  const [ascending, setAscending] = useState(false);
  const skills = useMemo(
    () =>
      SKILLS.filter((chip) => group === "전체" || chip.group === group).sort((a, b) => {
        const x = metric(a, sort),
          y = metric(b, sort);
        const diff =
          typeof x === "string" && typeof y === "string"
            ? x.localeCompare(y, "ko")
            : Number(x) - Number(y);
        return (ascending ? diff : -diff) || a.label.localeCompare(b.label, "ko");
      }),
    [group, sort, ascending],
  );
  const changeSort = (key: SortKey) => {
    setAscending(
      key === sort ? !ascending : key === "name" || key === "group" || key === "difficulty",
    );
    setSort(key);
  };
  const open = (id: string) => onSelect(id);
  return (
    <section className="skill-table-section" aria-labelledby="skill-table-title" data-snap>
      <div className="list-heading">
        <h2 id="skill-table-title">
          역량 목록 <span>{skills.length}</span>
        </h2>
        <p>역량을 선택하면 설명과 학습 방법, 점수 산출 근거를 볼 수 있어요.</p>
        <SourceButton ids={SOURCE_FOR.skillTable} />
      </div>
      <section className="explore-controls content-card" aria-label="역량 그룹 필터 및 정렬">
        <div className="control-row">
          <strong>그룹 필터</strong>
          <div className="filter-buttons">
            {GROUPS.map((item) => (
              <button
                key={item}
                className={`button compact ${group === item ? "selected" : "secondary"}`}
                aria-pressed={group === item}
                onClick={() => setGroup(item)}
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
        {SORT_NOTES[sort] && (
          <div className="control-note sort-note" aria-live="polite">
            <strong>{SORT_NOTES[sort]!.title}</strong>
            <dl>
              <dt>산출 방식</dt>
              {SORT_NOTES[sort]!.how.map((line) => (
                <dd key={line}>{line}</dd>
              ))}
              <dt>의미</dt>
              {SORT_NOTES[sort]!.meaning.map((line) => (
                <dd key={line}>{line}</dd>
              ))}
            </dl>
          </div>
        )}
      </section>
      <div className="jobs-table-wrap skill-table-wrap">
        <table className="jobs-table skill-table">
          <caption className="sr-only">
            역량별 통합 티어 점수 비교. 열 제목을 눌러 정렬할 수 있습니다.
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
            {skills.map((chip) => {
              return (
                <tr
                  key={chip.id}
                  className={selectedId === chip.id ? "is-selected" : ""}
                  onClick={() => open(chip.id)}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.key === "tierScore" ? "market-value" : ""}
                    >
                      {column.key === "name" ? (
                        <>
                          <FavoriteButton type="chip" id={chip.id} />
                          <button
                            type="button"
                            className="skill-name-link"
                            onClick={(event) => {
                              event.stopPropagation();
                              open(chip.id);
                            }}
                          >
                            {chip.label}
                          </button>
                        </>
                      ) : (
                        display(chip, column.key)
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mobile-job-list mobile-skill-list">
        {skills.map((chip) => {
          return (
            <div
              className={`mobile-job-card ${selectedId === chip.id ? "is-selected" : ""}`}
              key={chip.id}
            >
              <span className="mobile-job-heading">
                <span>
                  <small>{chip.group}</small>
                  <span className="fav-line">
                    <FavoriteButton type="chip" id={chip.id} />
                    <button type="button" className="skill-name-link" onClick={() => open(chip.id)}>
                      <strong>{chip.label}</strong>
                    </button>
                  </span>
                </span>
                <span className="market-value">
                  {display(chip, "tierScore")}
                  <small>통합 티어 점수</small>
                </span>
              </span>
              <span className="mobile-metrics">
                {columns
                  .filter((c) => !["name", "group", "tierScore"].includes(c.key))
                  .map((c) => (
                    <span key={c.key}>
                      <small>
                        {c.label}
                        {c.unit ? ` (${c.unit})` : ""}
                      </small>
                      <strong>{display(chip, c.key)}</strong>
                    </span>
                  ))}
              </span>
            </div>
          );
        })}
      </div>
      <div className="skill-summary">
        <div>
          <h3>상위 5개 해석</h3>
          {TIER_RANK_RATIONALE.top5Summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div>
          <h3>하위 5개 해석</h3>
          {TIER_RANK_RATIONALE.bottom5Summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
      <p className="data-note explore-source">
        출처: 사람인 채용공고 298건(국내 30%) · ESCO v1.2.x · Stack Overflow Developer Survey
        2026(해외 70%) · 팀 분석(초안)
      </p>
    </section>
  );
}