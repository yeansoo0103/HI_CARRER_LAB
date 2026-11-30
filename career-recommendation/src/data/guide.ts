// 직업·역량 설명과 출처 데이터. 설명 문장은 팀 작성 초안이며, 수치는 KOSIS 2024 값과 일치해야 합니다.
export interface JobGuide { summary: string; tasks: string[]; entry: string }
export const JOB_GUIDE: Record<string, JobGuide> = {
  data: { summary: "기업이 쌓아 둔 데이터를 모으고 정리해 분석·활용할 수 있게 만드는 직무예요.", tasks: ["데이터베이스·처리 파이프라인 구축과 관리", "통계·머신러닝 기반 분석과 시각화", "분석 결과를 현업에 전달"], entry: "미충원율이 10개 직무 중 가장 높아요(21.0%). SQL과 분석 프로젝트로 역량을 보여 주기 좋아요." },
  security: { summary: "정보 시스템과 네트워크를 공격으로부터 지키고 침해 사고에 대응하는 직무예요.", tasks: ["취약점 점검·모의해킹", "보안 정책·규정 준수 관리", "침해 사고 대응과 모니터링"], entry: "3년차 연봉(7,039만 원)과 신입 구인 비중(53.1%)이 10개 직무 중 가장 높아요." },
  sysop: { summary: "서버·DB·시스템이 끊기지 않게 운영하고 관리하는 직무예요.", tasks: ["서버·DB 모니터링과 백업", "장애 대응", "계정·권한·보안 설정 관리"], entry: "석사 이상 비중이 7.5%로 가장 낮아 학부 졸업으로 진입하는 경우가 많아요." },
  syssw: { summary: "운영체제·미들웨어·임베디드처럼 하드웨어와 가까운 소프트웨어를 만드는 직무예요.", tasks: ["C/C++ 등으로 저수준 프로그램 개발", "성능·메모리 최적화", "디버깅과 안정화"], entry: "미충원율이 14.4%로 데이터 전문가 다음으로 높아요." },
  network: { summary: "네트워크 장비·프로토콜·통신 소프트웨어를 설계하고 개발하는 직무예요.", tasks: ["라우팅·스위칭 설계", "네트워크 성능 분석", "VPN 등 보안 통신 구성"], entry: "구인이 2022→2024 +69% 늘었지만 규모는 1,047명으로 작아요." },
  tester: { summary: "전기·전자 제품이 규격과 성능 기준을 만족하는지 시험하고 측정하는 직무예요.", tasks: ["시험 절차 수립과 수행", "측정 데이터 기록·분석", "불량 원인 분석 보조"], entry: "신입 구인 비중은 47.3%로 반도체·전자 직무 중 가장 높고, 미충원율은 6.3%로 가장 낮아요." },
  appsw: { summary: "사용자가 쓰는 앱·서비스·업무 시스템을 설계하고 개발하는 직무예요.", tasks: ["요구사항 분석과 설계", "프로그래밍과 테스트", "배포·유지보수"], entry: "구인 규모는 5,343명으로 가장 크지만 2022→2024 −14%로 줄었어요." },
  web: { summary: "웹사이트와 웹 서비스의 화면과 서버를 개발하는 직무예요.", tasks: ["HTML/CSS/JavaScript 프런트엔드 개발", "API·DB 연동", "배포와 운영"], entry: "ILO AI 노출도는 SW 직무 중 가장 높은 0.60이지만, 노출도와 구인 변화는 통계적 관계가 확인되지 않았어요." },
  elec: { summary: "전자 회로·부품·시스템을 설계하고 연구하는 직무예요.", tasks: ["회로·시스템 설계", "시뮬레이션과 시제품 검증", "연구·개발 문서 작성"], entry: "석사 이상 비중이 33.7%로 높아 대학원 진학 계획이 진입 경로에 영향을 줘요." },
  hw: { summary: "프로세서·메모리·보드 같은 컴퓨터 하드웨어를 설계하고 검증하는 직무예요.", tasks: ["하드웨어 구조 설계", "디지털 회로·HDL 설계와 검증", "시스템 통합 테스트"], entry: "석사 이상 비중이 34.1%로 가장 높고, 2024 구인은 226명으로 규모가 작아요." },
}
export interface ChipGuide { desc: string; learn: string }
export const CHIP_GUIDE: Record<string, ChipGuide> = {
  python: { desc: "데이터 분석·자동화·AI에 널리 쓰는 프로그래밍 언어", learn: "작은 자동화 스크립트나 공공데이터 분석으로 시작해 보세요." },
  java: { desc: "기업 서버·앱 개발에 많이 쓰는 객체지향 언어", learn: "자료구조 문제 풀이와 웹 프레임워크 프로젝트로 연습해 보세요." },
  cpp: { desc: "속도와 메모리 제어가 중요한 시스템·임베디드 개발 언어", learn: "포인터·메모리 관리를 다루는 작은 시스템 프로그램을 구현해 보세요." },
  jsts: { desc: "웹 화면과 서버(Node.js)를 만드는 언어", learn: "작은 웹 서비스를 만들어 배포해 보세요." },
  sql: { desc: "데이터베이스에서 데이터를 조회·정의·수정하는 질의 언어", learn: "SQLD를 준비하거나 실제 데이터셋으로 쿼리를 연습해 보세요." },
  git: { desc: "코드 변경 이력을 관리하고 협업하는 형상관리 도구", learn: "팀 프로젝트에서 브랜치와 풀 리퀘스트 흐름으로 사용해 보세요." },
  linux: { desc: "서버 운영의 기본 환경인 운영체제와 셸 스크립트", learn: "리눅스 서버를 직접 설치하고 스크립트로 작업을 자동화해 보세요." },
  cloud: { desc: "서버·저장소를 인터넷으로 빌려 쓰는 클라우드 서비스 이해", learn: "무료 이용 구간으로 작은 서비스를 배포해 보세요." },
  debug: { desc: "프로그램 오류의 원인을 찾아 고치는 능력", learn: "에러 로그를 읽고 재현→원인 분리→수정 순서로 기록해 보세요." },
  req: { desc: "사용자가 원하는 기능과 조건(사양)을 정리하는 능력", learn: "프로젝트를 시작할 때 요구사항 문서를 먼저 써 보세요." },
  proto: { desc: "아이디어를 빠르게 동작하는 시제품으로 만들어 검증하는 능력", learn: "핵심 기능만 담은 시제품을 2주 안에 만들어 보세요." },
  design: { desc: "구조와 설계 패턴으로 유지보수하기 쉽게 소프트웨어를 설계하는 능력", learn: "기존 프로젝트를 구조별로 리팩터링해 보세요." },
  web: { desc: "HTML·CSS 등으로 웹 화면을 구성하는 능력", learn: "반응형 웹페이지를 직접 구현해 보세요." },
  test: { desc: "소프트웨어가 의도대로 동작하는지 단위·통합 테스트로 확인하는 능력", learn: "내 프로젝트에 단위 테스트를 추가해 보세요." },
  dmodel: { desc: "데이터를 어떤 구조로 저장할지 정하는 모델링·DB 설계 능력", learn: "ERD를 그려 보고 정규화를 연습해 보세요." },
  pipeline: { desc: "데이터를 수집·변환·저장하는 처리 흐름을 만드는 능력", learn: "공공 API에서 받아 정제한 뒤 DB에 쌓는 흐름을 자동화해 보세요." },
  analysis: { desc: "통계와 시각화로 데이터에서 의미를 찾는 능력", learn: "공공데이터로 분석 보고서와 시각화 대시보드를 만들어 보세요." },
  ml: { desc: "데이터로 모델을 학습시켜 예측·분류하는 기술", learn: "작은 분류·예측 모델을 만들고 결과를 직접 검증해 보세요." },
  algo: { desc: "문제를 효율적으로 푸는 절차와 컴퓨터 과학 기초", learn: "알고리즘 문제를 꾸준히 풀고 시간 복잡도를 분석해 보세요." },
  dbops: { desc: "DB·시스템을 안정적으로 운영하고 백업·복구하는 능력", learn: "DB 백업과 복구를 직접 실습해 보세요." },
  security: { desc: "정보 자산을 지키는 보안 지식과 정책·규정 이해", learn: "보안 기초 이론과 대표적 웹 취약점 목록을 학습해 보세요." },
  hacking: { desc: "공격자 관점으로 취약점을 찾아 점검하는 능력(윤리적 해킹)", learn: "CTF 대회나 취약점 실습 환경에서 연습해 보세요." },
  network: { desc: "네트워크 구조·라우팅·프로토콜을 이해하고 구성하는 능력", learn: "가상 네트워크를 구성해 통신 흐름을 확인해 보세요." },
  circuit: { desc: "전기·전자 회로와 부품의 동작 원리를 이해하는 능력", learn: "회로 시뮬레이션과 브레드보드 실습을 해 보세요." },
  hwarch: { desc: "컴퓨터 하드웨어의 구성과 구조를 이해하는 능력", learn: "컴퓨터구조 과목을 복습하고 FPGA·HDL 설계를 실습해 보세요." },
  hwtest: { desc: "하드웨어·전자 제품을 시험하고 측정하는 능력", learn: "측정 장비 사용을 익히고 시험 보고서를 써 보세요." },
  solder: { desc: "납땜·조립·장비 설정 등 실물 하드웨어 작업 능력", learn: "PCB 납땜과 조립을 실습해 보세요." },
  math: { desc: "수학·물리·공학 원리를 문제 해결에 적용하는 능력", learn: "전공 기초(선형대수·확률·물리)를 프로젝트 문제와 연결해 정리해 보세요." },
  write: { desc: "기술 문서·보고서·제안서를 읽기 쉽게 쓰는 능력", learn: "프로젝트 README와 결과 보고서를 정리해 공개해 보세요." },
  pm: { desc: "일정·범위·위험을 관리하며 프로젝트를 끝까지 이끄는 능력", learn: "팀 프로젝트에서 일정표와 역할 분담을 직접 관리해 보세요." },
  research: { desc: "문제를 조사하고 가설을 세워 검증하는 연구 수행 능력", learn: "학부연구생이나 연구 주제 보고서로 연구 과정을 경험해 보세요." },
  drawing: { desc: "기술 도면을 읽고 설계 도구로 그리는 능력", learn: "회로도·PCB 설계 도구를 사용해 보세요." },
  programming: { desc: "특정 언어에 얽매이지 않고, 변수·조건·반복·함수 같은 기본 개념으로 문제를 풀어 프로그램을 만드는 능력 (Python·Java·C/C++·JavaScript/TypeScript 중 하나라도 익혔다면 보유로 봐요)", learn: "언어 하나를 정해 기초 문법과 자료구조를 익히고, 작은 프로그램을 직접 만들어 보세요." },
}

/** 역량 칩이 아닌 '경험·활동' 항목(티어 점수에 쓰이는 it_*)의 설명. rule = 티어 계산에서 보유로 인정하는 기준 */
export interface ExperienceGuide { desc: string; learn: string; rule: string }
export const EXPERIENCE_GUIDE: Record<string, ExperienceGuide> = {
  it_project: { desc: "직접 만들어 배포했거나, 팀·개인 프로젝트로 결과물을 끝까지 완성해 본 경험", learn: "작은 서비스라도 주소(URL)로 공개해 보고, 기획·구현·배포 과정을 README에 정리해 두세요.", rule: "스펙 입력의 '배포·프로젝트 수'가 1개 이상이면 보유로 계산돼요." },
  it_intern: { desc: "기업이나 기관에서 실제 업무를 경험하는 인턴·현장실습 활동", learn: "학교 현장실습 프로그램이나 기업 인턴 공고를 미리 확인하고, 지원 시기에 맞춰 이력서·포트폴리오를 준비해 보세요.", rule: "스펙 입력의 '인턴·현장실습 개월'이 1개월 이상이면 보유로 계산돼요." },
  it_github: { desc: "GitHub에 코드와 작업 이력을 공개해 협업 경험과 꾸준함을 보여 주는 활동", learn: "프로젝트 코드를 저장소에 올리고, README와 커밋 기록을 꾸준히 남겨 보세요.", rule: "스펙 입력의 'GitHub 활동'을 '예'로 선택하면 보유로 계산돼요." },
  it_ai: { desc: "AI 도구를 쓰되, 결과를 그대로 믿지 않고 검증·수정해서 업무에 활용하는 능력", learn: "AI가 만든 코드나 분석을 직접 실행해 보고, 틀린 부분을 찾아 고치는 습관을 들여 보세요.", rule: "스펙 입력의 'AI 활용 수준'이 '결과를 검증·수정하며 쓴다' 이상이면 보유로 계산돼요." },
  it_cert: { desc: "직무와 관련된 국가·민간 자격증", learn: "이 직무 공고에 자주 언급되는 자격증부터 시험 범위와 일정을 확인해 보세요.", rule: "스펙 입력에서 이 직무 공고에 언급된 자격증을 하나라도 선택하면 보유로 계산돼요." },
}

export interface Source { id: string; label: string; org: string; note: string; url: string | null; verified: boolean }
export const SOURCES: Record<string, Source> = {
  kosis: { id: "kosis", label: "산업기술인력수급실태조사", org: "산업통상부·한국산업기술진흥원(KIAT), 국가통계포털(KOSIS)", note: "구인·신입·미충원·현원·연봉. 2024 기준, 10인 이상 사업체 표본조사", url: "https://www.motir.go.kr/kor/article/ATCL3f49a5a8c/171402/view", verified: true },
  ilo: { id: "ilo", label: "ILO Working Paper 140 (2025)", org: "국제노동기구(ILO)", note: "직업별 생성형 AI 노출도. 점수에는 반영하지 않는 참고 정보", url: "https://doi.org/10.54394/HETP0387", verified: true },
  esco: { id: "esco", label: "ESCO 직업·역량 분류", org: "유럽연합 집행위원회", note: "직무별 필수·선택 역량(영문 원본을 팀이 '역량 칩'으로 정리)", url: "https://esco.ec.europa.eu/en/use-esco/download", verified: true },
  so: { id: "so", label: "Stack Overflow Developer Survey 2025", org: "Stack Overflow", note: "개발자 AI 도구 사용률", url: "https://survey.stackoverflow.co/2025/ai", verified: false },
  indeed: { id: "indeed", label: "Indeed Hiring Lab AI Tracker", org: "Indeed", note: "미국 채용공고 중 AI 언급 비율", url: "https://github.com/hiring-lab/ai-tracker", verified: false },
  saramin: { id: "saramin", label: "사람인 채용공고 표본", org: "사람인(공고 원문은 팀이 수집·분류)", note: "직무별 약 30개 공고에서 요구·우대 역량 빈도를 계산. 마감일 2026-11~12, 표본이 작아 참고용", url: "https://www.saramin.co.kr", verified: true },
  team: { id: "team", label: "팀 분석(초안)", org: "프로젝트 팀", note: "티어·점수 산식·로드맵은 팀 기준이며 근거 데이터로 검증 전이에요", url: null, verified: true },
}
// 화면 요소별로 어떤 출처를 보여줄지
export const SOURCE_FOR = {
  market: ["kosis"], demand: ["saramin"], reason: ["kosis", "esco", "saramin", "team"], exposure: ["ilo"], competency: ["esco"], tier: ["saramin", "team"], roadmap: ["team", "esco"],
  homeNewbie: ["kosis"], homeAi: ["so", "indeed"], homeRho: ["ilo", "kosis"], jobTable: ["kosis"], skillTable: ["saramin", "esco", "so", "team"],
} as const