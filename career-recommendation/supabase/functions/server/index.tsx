import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { bodyLimit } from "npm:hono/body-limit";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";
import {
  normalizeUsername,
  validateUsername,
  validatePassword,
  toInternalEmail,
} from "./auth_validation.ts";
import { JOB_IDS, CHIP_IDS, OLD_CERT_IDS, NEW_CERT_IDS } from "./ids.ts";

const app = new Hono();
app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "X-Access-Token"],
    allowMethods: ["GET", "POST", "PUT", "OPTIONS"],
  }),
);
app.use(
  "*",
  bodyLimit({ maxSize: 32768, onError: (c) => c.json({ error: "데이터가 너무 커요." }, 413) }),
);
const base = "/make-server-9a0c118e";
const admin = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const publicClient = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const table = "kv_store_9a0c118e";
const fail = (message: string, status = 400) => {
  throw Object.assign(new Error(message), { status });
};
async function identity(c: any, required = true) {
  const token = c.req.header("X-Access-Token");
  if (!token) {
    if (required) fail("로그인이 필요해요.", 401);
    return null;
  }
  const { data, error } = await admin().auth.getUser(token);
  if (error || !data.user) fail("로그인이 필요해요.", 401);
  return data.user!.id;
}
const validJob = (id: unknown) => JOB_IDS.includes(id as string);
const validChip = (id: unknown) => CHIP_IDS.includes(id as string);
const intIn = (s: any, k: string, max: number) => Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= max;
const uniqueIn = (a: unknown, ok: string[], max: number) =>
  Array.isArray(a) && a.length <= max && new Set(a).size === a.length && a.every((x) => ok.includes(x));
// 새 형식(내 정보): 보유 역량·경험·자격증과 입력만 받는 학점·토익·공모전
function validSpecNew(s: any) {
  return (
    !!s &&
    uniqueIn(s.skills, CHIP_IDS, 40) &&
    intIn(s, "projects", 5) &&
    intIn(s, "internMonths", 12) &&
    intIn(s, "contests", 5) &&
    typeof s.github === "boolean" &&
    uniqueIn(s.certs, NEW_CERT_IDS, NEW_CERT_IDS.length) &&
    [0, 1, 2, 3].includes(s.ai) &&
    (s.gpa === null || (typeof s.gpa === "number" && s.gpa >= 0 && s.gpa <= 4.5)) &&
    (s.toeic === null || (Number.isInteger(s.toeic) && s.toeic >= 0 && s.toeic <= 990))
  );
}
// 예전 형식(이미 저장된 값): skills가 없는 형태
function validSpecOld(s: any) {
  return (
    !!s &&
    s.skills === undefined &&
    (s.gpa === null || (typeof s.gpa === "number" && s.gpa >= 0 && s.gpa <= 4.5)) &&
    (s.toeic === null || (Number.isInteger(s.toeic) && s.toeic >= 0 && s.toeic <= 990)) &&
    intIn(s, "projects", 5) &&
    intIn(s, "internMonths", 12) &&
    intIn(s, "contests", 5) &&
    uniqueIn(s.certs, OLD_CERT_IDS, OLD_CERT_IDS.length)
  );
}
function validSpec(s: any) {
  return validSpecNew(s) || validSpecOld(s);
}
function validAnswers(a: any) {
  return (
    a &&
    ["interests", "courses", "exps", "skills", "priority"].every(
      (key) =>
        Array.isArray(a[key]) &&
        a[key].length <= 100 &&
        a[key].every((s: unknown) => typeof s === "string" && s.length <= 100),
    ) &&
    ["job", "maybe", "grad"].includes(a.plan) &&
    [0, 1, 2, 3].includes(a.ai) &&
    typeof a.style === "string" &&
    a.style.length <= 100
  );
}
// Auth endpoints are additionally protected by Supabase Auth's own rate limits.
const attempts = new Map<string, { at: number; count: number }>();
app.post(`${base}/auth/:mode`, async (c) => {
  const now = Date.now(),
    ip = c.req.header("x-forwarded-for")?.split(",")[0] ?? "unknown";
  for (const [key, value] of attempts) if (now - value.at > 60000) attempts.delete(key);
  const attempt = attempts.get(ip) ?? { at: now, count: 0 };
  attempt.count++;
  attempts.set(ip, attempt);
  if (attempt.count > 15) return c.json({ error: "잠시 후 다시 시도해 주세요." }, 429);
  const body = await c.req.json();
  if (typeof body.username !== "string" || typeof body.password !== "string")
    fail("사용자 이름과 비밀번호를 입력해 주세요.");
  const invalid = validateUsername(body.username) ?? validatePassword(body.password);
  if (invalid) fail(invalid);
  const username = normalizeUsername(body.username),
    email = toInternalEmail(username);
  if (c.req.param("mode") === "signup") {
    const { error } = await admin().auth.admin.createUser({
      email,
      password: body.password,
      email_confirm: true,
    });
    if (error) {
      if (
        ["email_exists", "user_already_exists"].includes(error.code ?? "") ||
        /already.*(registered|exists)/i.test(error.message)
      )
        fail("이미 있는 사용자 이름이에요.", 409);
      fail("가입하지 못했어요. 잠시 후 다시 시도해 주세요.", 400);
    }
  } else if (c.req.param("mode") !== "login") return c.notFound();
  const { data, error } = await publicClient().auth.signInWithPassword({
    email,
    password: body.password,
  });
  if (error || !data.session || !data.user)
    fail("사용자 이름 또는 비밀번호가 올바르지 않아요.", 400);
  return c.json({
    user: { id: data.user!.id, username },
    session: {
      access_token: data.session!.access_token,
      refresh_token: data.session!.refresh_token,
    },
  });
});
app.get(`${base}/spec`, async (c) =>
  c.json({ value: (await kv.get(`spec:${await identity(c)}`)) ?? null }),
);
app.put(`${base}/spec`, async (c) => {
  const id = await identity(c),
    body = await c.req.json();
  if (!validSpec(body.spec) || (body.answers !== null && !validAnswers(body.answers)))
    fail("스펙 입력값을 확인해 주세요.");
  const value = { spec: body.spec, answers: body.answers, updatedAt: new Date().toISOString() };
  if (c.req.query("ifAbsent") === "1") {
    const { error } = await admin()
      .from(table)
      .upsert({ key: `spec:${id}`, value }, { onConflict: "key", ignoreDuplicates: true });
    if (error) throw error;
  } else await kv.set(`spec:${id}`, value);
  return c.json({ ok: true });
});
app.get(`${base}/favorites`, async (c) =>
  c.json({ value: (await kv.get(`fav:${await identity(c)}`)) ?? [] }),
);
app.post(`${base}/favorites`, async (c) => {
  const id = await identity(c),
    f = await c.req.json(),
    key = `fav:${id}`;
  if (!((f.type === "job" && validJob(f.id)) || (f.type === "chip" && validChip(f.id))))
    fail("즐겨찾기 항목을 확인해 주세요.");
  const db = admin();
  const { error: initError } = await db
    .from(table)
    .upsert({ key, value: [] }, { onConflict: "key", ignoreDuplicates: true });
  if (initError) throw initError;
  // Compare-and-swap avoids losing favorites when several tabs update together.
  for (let i = 0; i < 8; i++) {
    const previous = (await kv.get(key)) ?? [];
    const exists = previous.some((x: any) => x.type === f.type && x.id === f.id);
    const value = exists
      ? previous.filter((x: any) => x.type !== f.type || x.id !== f.id)
      : [...previous, { type: f.type, id: f.id }];
    const { data, error } = await db
      .from(table)
      .update({ value })
      .eq("key", key)
      .eq("value", JSON.stringify(previous))
      .select("key");
    if (error) throw error;
    if (data?.length) return c.json({ value });
  }
  return c.json({ error: "다른 변경과 겹쳤어요. 다시 시도해 주세요." }, 409);
});
app.post(`${base}/feedback`, async (c) => {
  const userId = await identity(c, false),
    body = await c.req.json();
  if (
    !Number.isInteger(body.rating) ||
    body.rating < 1 ||
    body.rating > 5 ||
    ![true, false, null].includes(body.match) ||
    !validJob(body.top) ||
    !validAnswers(body.answers)
  )
    fail("피드백 입력값을 확인해 주세요.");
  const at = new Date().toISOString();
  await kv.set(`feedback:${Date.now()}-${crypto.randomUUID()}`, {
    rating: body.rating,
    match: body.match,
    top: body.top,
    answers: body.answers,
    userId,
    at,
  });
  return c.json({ ok: true });
});
app.get(`${base}/health`, (c) => c.json({ status: "ok" }));
app.onError((error: any, c) => {
  const status = error.status ?? 500;
  return c.json(
    { error: status < 500 ? error.message : "서버 저장에 실패했어요. 다시 시도해 주세요." },
    status,
  );
});
Deno.serve(app.fetch);
