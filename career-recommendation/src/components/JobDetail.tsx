import type { Ref } from "react";
import { CHIP_LABEL, JOB_COMP } from "../data/competencies";
import { SOURCE_FOR } from "../data/guide";
import type { Job } from "../data/jobs";
import { columns, display } from "../lib/jobColumns";
import FavoriteButton from "./FavoriteButton";
import JobAbout from "./JobAbout";
import SourceButton from "./SourceButton";

/** 직무 탐색과 홈에서 함께 쓰는 직무 상세 블록 */
export default function JobDetail({
  job,
  id = "job-detail",
  sectionRef,
  onSkill,
  onClose,
  sourceIds,
}: {
  job: Job;
  id?: string;
  sectionRef?: Ref<HTMLElement>;
  onSkill: (skillId: string) => void;
  /** 없으면 직무 목록(#/jobs)으로 가는 링크가 닫기 버튼 역할을 합니다. */
  onClose?: () => void;
  /** 있으면 시장 지표 아래에 출처 버튼을 표시합니다(홈의 TOP 카드 상세에서 사용). */
  sourceIds?: readonly string[];
}) {
  return (
    <section
      className="content-card job-detail"
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-title`}
    >
      <div className="card-title-row">
        <div>
          <span className="section-kicker">JOB INSIGHT · {job.field}</span>
          <h2>
            <FavoriteButton type="job" id={job.id} />
            <span id={`${id}-title`}>{job.name}</span>
          </h2>
        </div>
        {onClose ? (
          <button type="button" className="button secondary compact" onClick={onClose} aria-label="직무 상세 닫기">
            닫기
          </button>
        ) : (
          <a className="button secondary compact" href="#/jobs" aria-label="직무 상세 닫기">
            닫기
          </a>
        )}
      </div>
      <JobAbout id={job.id} />
      <dl className="detail-metrics">
        {columns
          .filter((c) => c.key !== "name")
          .map((c) => (
            <div key={c.key}>
              <dt>{c.label}</dt>
              <dd>
                {display(job, c.key)}
                {c.unit ? ` ${c.unit}` : ""}
              </dd>
            </div>
          ))}
      </dl>
      {sourceIds && <SourceButton ids={sourceIds} />}
      {(["req", "pref"] as const).map((kind) => (
        <div className="detail-skills" key={kind}>
          <h3>{kind === "req" ? "필수 역량" : "우대 역량"}</h3>
          <div className="gap-chips">
            {JOB_COMP[job.id][kind].map((skillId) => (
              <button
                type="button"
                className={`gap-chip ${kind === "req" ? "required" : ""}`}
                key={skillId}
                onClick={() => onSkill(skillId)}
              >
                {CHIP_LABEL[skillId]}
              </button>
            ))}
          </div>
        </div>
      ))}
      {job.caveat && (
        <aside className="caveat">
          <strong>해석 주의</strong>
          <p>{job.caveat}</p>
        </aside>
      )}
      {job.exposure !== null && (
        <aside className="exposure-card">
          <div>
            <span>ILO AI 노출도(참고, 점수 미반영)</span>
            <strong>{job.exposure}</strong>
          </div>
          <p>AI 노출도는 일자리 소멸 확률이나 채용 전망이 아닙니다.</p>
          <SourceButton ids={SOURCE_FOR.exposure} />
        </aside>
      )}
    </section>
  );
}
