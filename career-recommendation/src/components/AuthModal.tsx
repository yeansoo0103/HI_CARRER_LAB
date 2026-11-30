import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, validateUsername, validatePassword } from "../lib/api";

export default function AuthModal({ note, onClose }: { note: string; onClose: () => void }) {
  const [signup, setSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.querySelector("input")?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const nodes = Array.from(
        root.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled)",
        ) ?? [],
      );
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", keydown);
      previous?.focus();
    };
  }, [onClose]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = validateUsername(username) ?? validatePassword(password);
    if (invalid) {
      setError(invalid);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await (signup ? api.signUp(username, password) : api.signIn(username, password));
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="skill-modal"
        ref={root}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="button icon-button" onClick={onClose} aria-label="닫기">
          닫기
        </button>
        <h2 id="auth-title">{signup ? "가입" : "로그인"}</h2>
        {note && <p>{note}</p>}
        <div className="match-options">
          {[false, true].map((mode) => (
            <button
              type="button"
              disabled={busy}
              className={`button ${mode === signup ? "selected" : "secondary"}`}
              aria-pressed={mode === signup}
              key={String(mode)}
              onClick={() => {
                setSignup(mode);
                setError("");
              }}
            >
              {mode ? "가입" : "로그인"}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <label className="spec-field">
            사용자 이름
            <input
              className="button secondary"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={busy}
              placeholder={signup ? "영문 소문자·숫자·밑줄(_) 3~20자" : "사용자 이름"}
              maxLength={20}
              required
            />
          </label>
          <label className="spec-field">
            비밀번호
            <input
              className="button secondary"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              placeholder={signup ? "8자 이상 입력해 주세요" : "비밀번호"}
              maxLength={64}
              required
            />
          </label>
          {signup && <p>비밀번호 찾기는 지원하지 않아요. 잊어버리면 새로 가입해야 해요.</p>}
          {error && (
            <p className="validation" role="alert">
              {error}
            </p>
          )}
          <div className="quiz-actions">
            <button className="button primary" disabled={busy}>
              {busy ? "처리 중" : signup ? "가입" : "로그인"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
