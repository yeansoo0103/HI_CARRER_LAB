# 역량 테이블 점수 산출 파이프라인

`src/data/skillMetrics.ts`는 직접 수정하지 않고 이 폴더의 입력 CSV와 스크립트로 생성합니다.

```
python3 data-pipeline/build_skill_metrics.py
```

| 입력 파일 | 내용 | 갱신 시점 |
|---|---|---|
| `input/demand_saramin.csv` | 직종별 공고 수, 역량별 필수·우대 언급 공고 수 (2건 미만 언급은 제외된 상태) | 사람인 공고를 새로 집계할 때 |
| `input/esco_job_skill.csv` | 직종×역량 ESCO 매핑 (`required`/`optional`). `programming`은 언어 무관 요구 | ESCO 매핑을 고칠 때 |
| `input/stackoverflow_usage.csv` | 기술 역량의 글로벌 활용률(%) | Stack Overflow 설문 발표 때 |
| `input/skills.csv` | 역량 목록, 학습 난이도(1~4), 언어 역량 여부 | 역량 추가·난이도 조정 시 |

출력: `src/data/skillMetrics.ts`(앱이 사용), `output/skill_scores.csv`(검토용).
산식과 파라미터(`TAU`, `K`, 가중치)는 `build_skill_metrics.py` 상단 설명과 상수를 보세요.

## 확인이 필요한 입력
- `stackoverflow_usage.csv`의 `cpp`(24.3), `linux`(51.3)는 원자료가 없어 기존 해외 점수에서 역산한 값입니다. 원자료로 교체하세요.
- 활용률은 현재 지표가 있는 기술 역량 9개의 최댓값(73.3)을 1로 두는 상대값입니다. 설문 전체 분포를 확보하면 범주 내 백분위로 바꾸는 편이 더 정확합니다.
