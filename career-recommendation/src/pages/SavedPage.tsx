import { useEffect, useState } from "react";
import { useAccount } from "../components/AuthProvider";
import FavoriteButton from "../components/FavoriteButton";
import SkillModal from "../components/SkillModal";
import { TierBadge } from "../components/TierInfo";
import { api } from "../lib/api";
import { JOB_BY_ID } from "../data/jobs";
import { CHIP_LABEL } from "../data/competencies";
import { CHIP_GUIDE } from "../data/guide";
import { marketBase, type Answers } from "../lib/scoring";
import { evaluateTier, type Spec } from "../lib/tier";

export default function SavedPage() {
  const { user, favorites, ready, openLogin } = useAccount();
  const [skill, setSkill] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ spec: Spec; answers: Answers | null } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (user)
      api
        .loadSpec()
        .then((value) => {
          if (active) setSaved(value);
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    return () => {
      active = false;
    };
  }, [user?.id]);
  return (
    <div className="result-page">
      <h2>즐겨찾기</h2>
      {!ready ? (
        <p>불러오는 중</p>
      ) : !user ? (
        <section className="content-card">
          <p>로그인하면 즐겨찾기를 저장할 수 있어요</p>
          <button className="button primary" onClick={() => openLogin()}>
            로그인
          </button>
        </section>
      ) : (
        <>
          {error && (
            <p className="validation" role="alert">
              {error}
            </p>
          )}
          {(
            [
              { type: "job", title: "직무", empty: "즐겨찾기한 직무가 없어요" },
              { type: "chip", title: "역량", empty: "즐겨찾기한 역량이 없어요" },
            ] as const
          ).map((group) => {
            const items = favorites.filter((fav) => fav.type === group.type);
            return (
              <section className="saved-group" key={group.type} aria-label={`${group.title} 즐겨찾기`}>
                <h3>
                  {group.title} <span>{items.length}</span>
                </h3>
                {!items.length && <p className="saved-empty">{group.empty}</p>}
                {items.map((fav) => {
                  const job = fav.type === "job" ? JOB_BY_ID[fav.id] : null;
                  return (
                    <article className="content-card" key={`${fav.type}:${fav.id}`}>
                      {job ? (
                        <>
                          <h4>
                            <FavoriteButton {...fav} />
                            <a href={`#/jobs?job=${job.id}`}>{job.name}</a>
                          </h4>
                          <p>
                            시장 기회 {marketBase(job)}점 · 구인 증감{" "}
                            {job.growth > 0 ? (
                              <span className="trend-up">▲ +{job.growth}%</span>
                            ) : job.growth < 0 ? (
                              <span className="trend-down">▼ {job.growth}%</span>
                            ) : (
                              `${job.growth}%`
                            )}{" "}
                            · 신입 비중{" "}
                            {job.newbie}% · 미충원율 {job.unfilled}%
                          </p>
                          {saved && <TierBadge result={evaluateTier(job.id, saved.spec)} />}
                        </>
                      ) : (
                        <>
                          <span className="fav-line">
                            <FavoriteButton {...fav} />
                            <button className="button" onClick={() => setSkill(fav.id)}>
                              {CHIP_LABEL[fav.id]}
                            </button>
                          </span>
                          <p>{CHIP_GUIDE[fav.id]?.desc}</p>
                        </>
                      )}
                    </article>
                  );
                })}
              </section>
            );
          })}
        </>
      )}
      <SkillModal skillId={skill} onClose={() => setSkill(null)} />
    </div>
  );
}
