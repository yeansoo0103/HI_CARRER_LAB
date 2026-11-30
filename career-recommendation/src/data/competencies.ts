// ESCO(유럽 직업·역량 분류 v1.2.x) 필수·선택 역량을 학생이 고르는 '역량 칩'으로 묶은 매핑 (팀 분석, 초안)
// req = ESCO 필수에 해당(2점), pref = 선택에 해당(1점). '공통' 그룹은 점수에서 제외.
export type Chip = { id: string; label: string; group: string }
export const CHIPS: Chip[] = [
  { id: "python", label: "Python", group: "언어·도구" },
  { id: "java", label: "Java", group: "언어·도구" },
  { id: "cpp", label: "C/C++", group: "언어·도구" },
  { id: "jsts", label: "JavaScript/TypeScript", group: "언어·도구" },
  { id: "sql", label: "SQL·DBMS", group: "언어·도구" },
  { id: "git", label: "Git·형상관리", group: "언어·도구" },
  { id: "linux", label: "Linux·스크립트·OS", group: "언어·도구" },
  { id: "cloud", label: "클라우드", group: "언어·도구" },
  { id: "debug", label: "디버깅·문제 해결", group: "SW 개발" },
  { id: "req", label: "요구사항·사양 분석", group: "SW 개발" },
  { id: "proto", label: "프로토타입 개발", group: "SW 개발" },
  { id: "design", label: "소프트웨어 설계·아키텍처", group: "SW 개발" },
  { id: "web", label: "웹 개발(HTML/CSS 등)", group: "SW 개발" },
  { id: "test", label: "소프트웨어 테스트", group: "SW 개발" },
  { id: "dmodel", label: "데이터 모델링·DB 설계", group: "데이터" },
  { id: "pipeline", label: "데이터 처리·파이프라인", group: "데이터" },
  { id: "analysis", label: "데이터 분석·통계·시각화", group: "데이터" },
  { id: "ml", label: "머신러닝·AI", group: "데이터" },
  { id: "algo", label: "알고리즘·컴퓨터 과학", group: "데이터" },
  { id: "dbops", label: "DB·시스템 운영·백업", group: "운영·보안" },
  { id: "security", label: "정보보안 지식·보안 정책", group: "운영·보안" },
  { id: "hacking", label: "윤리적 해킹·취약점 분석", group: "운영·보안" },
  { id: "network", label: "네트워크 설계·운영", group: "네트워크" },
  { id: "circuit", label: "전자·전기 회로 이해", group: "반도체·전자" },
  { id: "hwarch", label: "컴퓨터 하드웨어·아키텍처", group: "반도체·전자" },
  { id: "hwtest", label: "하드웨어·전자 시험·측정", group: "반도체·전자" },
  { id: "solder", label: "납땜·조립·장비 설정", group: "반도체·전자" },
  { id: "drawing", label: "기술 도면·설계 도구", group: "반도체·전자" },
  { id: "math", label: "수학·물리·공학 원리", group: "공통" },
  { id: "write", label: "기술 문서·보고서 작성", group: "공통" },
  { id: "pm", label: "프로젝트·일정 관리", group: "공통" },
  { id: "research", label: "연구 수행·연구 윤리", group: "공통" },
  { id: "programming", label: "프로그래밍(언어 무관)", group: "파생" },
]
export const CHIP_LABEL: Record<string, string> = Object.fromEntries(CHIPS.map(c => [c.id, c.label]))
// 진단 Q4에 보여줄 칩: 파생(programming)·공통 그룹 제외
export const CHOOSABLE = CHIPS.filter(c => c.group !== "파생" && c.group !== "공통")
// 아래 언어 칩 중 하나라도 고르면 "프로그래밍(언어 무관)" 역량을 보유한 것으로 간주
export const PROG_CHIPS = ["python", "java", "cpp", "jsts"]
export const JOB_COMP: Record<string, { esco: string[]; req: string[]; pref: string[] }> = {
  appsw: { esco: ["software developer"], req: ["git", "debug", "req", "proto", "design", "programming"], pref: ["python", "java", "cpp", "jsts", "sql", "linux", "cloud", "web", "test", "analysis", "ml", "security", "network"] },
  syssw: { esco: ["software developer"], req: ["git", "debug", "req", "proto", "design", "programming"], pref: ["python", "java", "cpp", "jsts", "sql", "linux", "cloud", "web", "test", "analysis", "ml", "security", "network"] },
  data: { esco: ["data engineer", "artificial intelligence engineer", "database administrator"], req: ["sql", "cloud", "dmodel", "pipeline", "analysis", "algo"], pref: ["python", "java", "cpp", "jsts", "linux", "debug", "req", "design", "ml", "dbops", "security", "network", "programming"] },
  sysop: { esco: ["database administrator"], req: ["sql", "linux", "debug", "req", "design", "dmodel", "pipeline", "dbops", "security", "network"], pref: ["cloud", "analysis"] },
  security: { esco: ["ICT security administrator"], req: ["linux", "debug", "dmodel", "dbops", "security", "hacking", "network"], pref: ["cloud", "test", "pipeline"] },
  web: { esco: ["web developer"], req: ["git", "debug", "req", "proto", "design", "web", "network", "programming"], pref: ["python", "java", "cpp", "jsts", "sql", "linux", "test", "security"] },
  network: { esco: ["ICT network engineer"], req: ["linux", "cloud", "debug", "req", "design", "security", "network", "programming"], pref: ["python", "java", "cpp", "jsts", "git", "proto", "dbops"] },
  elec: { esco: ["electronics engineer"], req: ["req", "circuit", "hwtest", "drawing"], pref: ["proto", "security"] },
  tester: { esco: ["electronics engineering technician"], req: ["req", "proto", "circuit", "hwtest", "solder", "drawing"], pref: ["cloud", "dmodel", "pipeline", "analysis", "ml"] },
  hw: { esco: ["computer hardware engineer"], req: ["proto", "analysis", "network", "circuit", "hwarch", "hwtest", "drawing"], pref: ["python", "java", "cpp", "jsts", "solder", "programming"] },
}
// 내 정보(스펙 입력)에서 고를 수 있는 역량 칩: 파생(programming)만 제외하고 공통 그룹도 포함
export const SPEC_SELECTABLE = CHIPS.filter(c => c.group !== "파생")
