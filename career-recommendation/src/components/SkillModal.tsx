import { useEffect, useRef } from "react";
import { CHIPS, CHIP_LABEL } from "../data/competencies";
import { CHIP_GUIDE, EXPERIENCE_GUIDE, SOURCE_FOR } from "../data/guide";
import { SPEC_ITEM_LABEL } from "../data/demand";
import { FEATURE } from "../data/featureContent";
import { FINAL_SKILL_METRICS } from "../data/skillMetrics";
import SourceButton from "./SourceButton";
import FavoriteButton from "./FavoriteButton";

export default function SkillModal({
  skillId,
  onClose,
}: {
  skillId: string | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!skillId) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const elements = Array.from(
        dialog.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [],
      );
      const first = elements[0],
        last = elements[elements.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog.current)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || document.activeElement === dialog.current)
      ) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("career-login", onClose);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("career-login", onClose);
      previous?.focus();
    };
  }, [skillId, onClose]);
  if (!skillId) return null;
  const chip = CHIPS.find((item) => item.id === skillId);
  const guide = CHIP_GUIDE[skillId];
  const metric = FINAL_SKILL_METRICS[skillId];
  // 역량 칩이 아닌 경험·활동 항목(배포·프로젝트 경험, GitHub 활동 등): 티어 계산에만 쓰이는 항목
  const experience = EXPERIENCE_GUIDE[skillId];
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="skill-modal"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-modal-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="button icon-button"
          onClick={onClose}
          aria-label={FEATURE.close}
        >
          {FEATURE.close}
        </button>
        <span className="section-kicker">{experience ? "경험·활동" : chip?.group}</span>
        <h2>
          {!experience && <FavoriteButton type="chip" id={skillId} />}
          <span id="skill-modal-title">{experience ? SPEC_ITEM_LABEL[skillId] : CHIP_LABEL[skillId]}</span>
        </h2>
        <p>{experience ? experience.desc : (guide?.desc ?? FEATURE.fallbackDesc)}</p>
        <p>
          {FEATURE.learn} {experience ? experience.learn : (guide?.learn ?? FEATURE.fallbackLearn)}
        </p>
        {experience && <p className="skill-rationale">{experience.rule}</p>}
        {metric && (
          <dl className="skill-metric-list" aria-label="티어 점수 산출 근거">
            <div>
              <dt>통합 티어 점수</dt>
              <dd>{metric.metrics[1].toFixed(1)}점</dd>
            </div>
            <div>
              <dt>국내 환산(30%)</dt>
              <dd>{metric.breakdown.domestic.toFixed(1)}</dd>
            </div>
            <div>
              <dt>해외 환산(70%)</dt>
              <dd>{metric.breakdown.global.toFixed(1)}</dd>
            </div>
            <div>
              <dt>난이도</dt>
              <dd>{metric.metrics[0]} / 4</dd>
            </div>
            <div>
              <dt>보정 가성비</dt>
              <dd>{metric.metrics[2].toFixed(2)}</dd>
            </div>
          </dl>
        )}
        {metric && <p className="skill-rationale">{metric.rationale}</p>}
        {!experience && <p>{FEATURE.esco}</p>}
        <SourceButton ids={experience ? SOURCE_FOR.demand : SOURCE_FOR.competency} />
      </section>
    </div>
  );
}