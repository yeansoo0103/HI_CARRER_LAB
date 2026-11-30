// 저장소 어댑터: 화면은 이 파일의 `api`만 호출합니다. 지금은 게스트(브라우저) 구현이고,
// 백엔드 연결 단계에서 `export const api`를 서버 구현으로 교체하되 함수 이름·시그니처는 바꾸지 않습니다.
import type { Answers } from "./scoring";
import { normalizeSpec, type Spec } from "./tier";
import { createClient } from "@supabase/supabase-js";
import { projectId, publicAnonKey } from "../../utils/supabase/info";
import {
  normalizeUsername,
  validateUsername,
  validatePassword,
  toInternalEmail,
} from "../../supabase/functions/server/auth_validation";
export { normalizeUsername, validateUsername, validatePassword, toInternalEmail };
export interface User {
  id: string;
  username: string;
}
export interface Fav {
  type: "job" | "chip";
  id: string;
}
export interface FeedbackIn {
  rating: number;
  match: boolean | null;
  top: string;
  answers: Answers;
}
/** 로그인이 필요한 동작(즐겨찾기 추가/삭제)을 게스트가 시도하면 이 오류가 납니다. 화면은 로그인 창을 엽니다. */
export const LOGIN_REQUIRED = "LOGIN_REQUIRED";
export interface Api {
  getUser(): Promise<User | null>;
  signUp(username: string, password: string): Promise<User>;
  signIn(username: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  loadSpec(): Promise<{ spec: Spec; answers: Answers | null } | null>;
  saveSpec(spec: Spec, answers: Answers | null): Promise<void>;
  listFavorites(): Promise<Fav[]>;
  toggleFavorite(f: Fav): Promise<Fav[]>;
  saveFeedback(f: FeedbackIn): Promise<void>;
}

// ── 사용자 이름·비밀번호 규칙 (화면 검사와 서버 검사가 같은 함수를 씁니다) ──
/** Supabase Auth는 이메일이 필요해서 사용자 이름을 내부용 이메일로 바꿔 씁니다. 실제 메일은 발송하지 않습니다(이메일 인증 끔). */

// ── 게스트 구현: 스펙은 탭을 닫으면 사라지는 임시 저장(sessionStorage), 즐겨찾기는 불가 ──
const sget = <T>(k: string, d: T): T => {
  try {
    const v = sessionStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};
const sset = (k: string, v: unknown) => {
  try {
    sessionStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const lget = <T>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};
const lset = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const NO_BACKEND = "서버가 아직 연결되지 않았어요.";
export const guestApi: Api = {
  async getUser() {
    return null;
  },
  async signUp() {
    throw new Error(NO_BACKEND);
  },
  async signIn() {
    throw new Error(NO_BACKEND);
  },
  async signOut() {},
  async loadSpec() {
    const saved = sget<{ spec: Spec; answers: Answers | null } | null>("career_spec_tmp", null);
    return saved ? { ...saved, spec: normalizeSpec(saved.spec) } : null;
  },
  async saveSpec(spec, answers) {
    sset("career_spec_tmp", { spec: normalizeSpec(spec), answers });
  },
  async listFavorites() {
    return [];
  },
  async toggleFavorite() {
    throw new Error(LOGIN_REQUIRED);
  },
  async saveFeedback(f) {
    lset("career_feedback", [
      ...lget<unknown[]>("career_feedback", []),
      { ...f, at: new Date().toISOString() },
    ]);
  },
};
const client = createClient(`https://${projectId}.supabase.co`, publicAnonKey);
const endpoint = `https://${projectId}.supabase.co/functions/v1/make-server-9a0c118e`;
const notifyAuth = () => window.dispatchEvent(new Event("career-auth"));
client.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") notifyAuth();
});
async function session() {
  const { data, error } = await client.auth.getSession();
  if (error) throw new Error("로그인 상태를 확인하지 못했어요.");
  return data.session;
}
async function request(path: string, method = "GET", body?: unknown, required = false) {
  const current = await session();
  if (required && !current) throw new Error(LOGIN_REQUIRED);
  let response: Response;
  try {
    response = await fetch(`${endpoint}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${publicAnonKey}`,
        ...(current ? { "X-Access-Token": current.access_token } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 다시 시도해 주세요.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      response.status === 401 ? LOGIN_REQUIRED : (data.error ?? "서버 요청에 실패했어요."),
    );
  return data;
}
async function authenticate(
  mode: "signup" | "login",
  username: string,
  password: string,
): Promise<User> {
  const invalid = validateUsername(username) ?? validatePassword(password);
  if (invalid) throw new Error(invalid);
  const data = await request(`/auth/${mode}`, "POST", {
    username: normalizeUsername(username),
    password,
  });
  const { error } = await client.auth.setSession(data.session);
  if (error) throw new Error("로그인 세션을 저장하지 못했어요.");
  try {
    const existing = await serverApi.loadSpec();
    const temporary = await guestApi.loadSpec();
    if (!existing && temporary) await request("/spec?ifAbsent=1", "PUT", temporary, true);
  } catch {
    throw new Error("로그인은 됐지만 임시 스펙 동기화에 실패했어요. 다시 로그인해 주세요.");
  } finally {
    notifyAuth();
  }
  return data.user;
}
const serverApi: Api = {
  async getUser() {
    if (!(await session())) return null;
    const { data, error } = await client.auth.getUser();
    if (error || !data.user)
      throw new Error("로그인 상태를 확인하지 못했어요. 다시 로그인해 주세요.");
    return { id: data.user.id, username: data.user.email?.split("@")[0] ?? "" };
  },
  signUp: (u, p) => authenticate("signup", u, p),
  signIn: (u, p) => authenticate("login", u, p),
  async signOut() {
    const { error } = await client.auth.signOut();
    if (error) throw new Error("로그아웃하지 못했어요. 다시 시도해 주세요.");
    notifyAuth();
  },
  async loadSpec() {
    const saved = (await request("/spec", "GET", undefined, true)).value ?? null;
    return saved ? { ...saved, spec: normalizeSpec(saved.spec) } : null;
  },
  async saveSpec(spec, answers) {
    await request("/spec", "PUT", { spec: normalizeSpec(spec), answers }, true);
  },
  async listFavorites() {
    return (await request("/favorites", "GET", undefined, true)).value;
  },
  async toggleFavorite(f) {
    return (await request("/favorites", "POST", f, true)).value;
  },
  async saveFeedback(f) {
    await request("/feedback", "POST", f);
  },
};
export const api: Api = {
  getUser: serverApi.getUser,
  signUp: serverApi.signUp,
  signIn: serverApi.signIn,
  signOut: serverApi.signOut,
  async loadSpec() {
    return ((await session()) ? serverApi : guestApi).loadSpec();
  },
  async saveSpec(s, a) {
    return ((await session()) ? serverApi : guestApi).saveSpec(s, a);
  },
  async listFavorites() {
    return ((await session()) ? serverApi : guestApi).listFavorites();
  },
  async toggleFavorite(f) {
    return ((await session()) ? serverApi : guestApi).toggleFavorite(f);
  },
  saveFeedback: serverApi.saveFeedback,
};
