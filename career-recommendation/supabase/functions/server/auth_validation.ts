export const normalizeUsername = (u: string) => u.trim().toLowerCase()
export const validateUsername = (u: string): string | null => /^[a-z0-9_]{3,20}$/.test(normalizeUsername(u)) ? null : "사용자 이름은 영문 소문자·숫자·밑줄(_) 3~20자로 입력해 주세요."
export const validatePassword = (p: string): string | null => (p.length >= 8 && p.length <= 64 ? null : "비밀번호는 8자 이상 64자 이하로 입력해 주세요.")
export const toInternalEmail = (username: string) => `${normalizeUsername(username)}@careerlab.example.com`
