import { useState } from "react";
import { NORM } from "../data/jobs";
import { PERCENT_MAX } from "../data/content";
import SkillModal from "../components/SkillModal";
import SkillTable from "../components/SkillTable";
import {
  BASE_MARKET_W,
  MASTER_THRESHOLD,
  PRIORITY_BOOSTS,
  READINESS_POINTS,
  W,
} from "../lib/scoring";

export default function MethodPage() {
  const [skillId, setSkillId] = useState<string | null>(null);
  return (
    <main className="method-page">
      <div className="page-heading" data-snap>
        <span className="section-kicker">HOW WE SCORE</span>
        <h1>산출 근거</h1>
        <p>직업 추천도와 역량 티어 점수를 어떻게 계산했는지 공개합니다.</p>
      </div>
      <section className="content-card method-section">
        <span className="section-kicker">SCORING</span>
        <h2>직업 추천도 점수 산식</h2>
        <p>추천 점수 = 적성 + 시장 기회 + 준비도 − 대학원 진학 비중 감점</p>
        <div className="formula-grid">
          {[
            { label: "적성", score: W.aptitude, text: "관심 활동·과목과 직무 키워드의 겹침" },
            { label: "시장 기회", score: W.market, text: "구인 증감·미충원율·신입 비중" },
            { label: "준비도", score: W.ready, text: "보유 역량 비율 + 경험 가점" },
          ].map((part) => (
            <div key={part.label}>
              <span>{part.label}</span>
              <strong>
                {part.score}
                <small>점</small>
              </strong>
              <p>{part.text}</p>
            </div>
          ))}
        </div>
        <dl className="method-definitions">
          <div>
            <dt>시장 기회</dt>
            <dd>
              구인 증감 {BASE_MARKET_W.growth * PERCENT_MAX}%·미충원율{" "}
              {BASE_MARKET_W.unfilled * PERCENT_MAX}%·신입 구인 비중{" "}
              {BASE_MARKET_W.newbie * PERCENT_MAX}%를 직무 간 최소–최대 정규화한 값으로 합산합니다.
              진단에서 고른 우선순위 1·2순위의 가중치를 각각 +{PRIORITY_BOOSTS[0]}, +
              {PRIORITY_BOOSTS[1]} 올리고 합이 1이 되도록 다시 조정합니다. 탐색 표는 개인 우선순위를
              반영하지 않은 기본 점수입니다.
            </dd>
          </div>
          <div>
            <dt>정규화 범위</dt>
            <dd>
              추천에서 제외한 직종도 포함한 전체 직종 기준입니다. 구인 증감 {NORM.growth.join("~")}
              %, 미충원율 {NORM.unfilled.join("~")}%, 신입 비중 {NORM.newbie.join("~")}%, 연봉{" "}
              {NORM.salary.map((n) => n.toLocaleString("ko-KR")).join("~")}만원을 사용합니다.
            </dd>
          </div>
          <div>
            <dt>준비도</dt>
            <dd>
              필수 역량 {READINESS_POINTS.required}점·우대 역량 {READINESS_POINTS.preferred}점을
              기준으로 보유 비율을 구하고, 경험 가점(최대 {W.expBonusMax}점)을 더합니다. 합산
              준비도는 {W.ready}점을 넘지 않습니다.
            </dd>
          </div>
          <div>
            <dt>적성·감점</dt>
            <dd>
              관심 활동·과목 응답과 직무 키워드가 겹치는 정도입니다. 대학원 진학 비중(현원 중 석사
              이상) {MASTER_THRESHOLD}% 이상 직무는 “취업만” 응답 시 {W.masterPenalty}점 감점합니다.
            </dd>
          </div>
        </dl>
        <aside className="caveat">
          <strong>초안이며, 모든 응답을 점수에 넣지는 않습니다.</strong>
          <p>
            가중치는 초안이며 학생 응답으로 조정할 예정입니다. AI 노출도는 점수에 넣지 않습니다.
            Q7(AI 활용 수준)·Q8(업무 방식)은 점수에 쓰지 않고 학기 할 일과 응답 분석에만 씁니다.
          </p>
        </aside>
      </section>
      <SkillTable selectedId={skillId} onSelect={setSkillId} />
      <SkillModal skillId={skillId} onClose={() => setSkillId(null)} />
    </main>
  );
}
