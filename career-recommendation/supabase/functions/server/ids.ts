// 서버 함수 전용 ID 목록: 서버 폴더 밖의 파일을 import하지 않도록 값을 복사해 둔 파일입니다.
// src/data/jobs.ts, competencies.ts, demand.ts가 바뀌면 이 목록도 같이 바꾸세요.
export const JOB_IDS: string[] = ["data", "security", "sysop", "syssw", "network", "tester", "appsw", "web", "elec", "hw"]
export const CHIP_IDS: string[] = ["python", "java", "cpp", "jsts", "sql", "git", "linux", "cloud", "debug", "req", "proto", "design", "web", "test", "dmodel", "pipeline", "analysis", "ml", "algo", "dbops", "security", "hacking", "network", "circuit", "hwarch", "hwtest", "solder", "drawing", "math", "write", "pm", "research", "programming"]
export const NEW_CERT_IDS: string[] = ["정보처리기사", "CCNA", "정보보안기사", "네트워크관리사", "정보처리산업기사", "CCNP", "SQLD", "정보처리기능사", "리눅스마스터", "RHCSA", "SQLP", "ADsP", "빅데이터분석기사", "CISA"]
export const OLD_CERT_IDS: string[] = ["eng_info", "sqld", "adsp", "bigdata", "infosec", "linux", "netadmin", "infocomm", "ccna", "electronic", "semicon"]
