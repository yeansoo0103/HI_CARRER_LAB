import { decodeAnswers } from "./scoring";

// Preserve the original a parameter, including '+' in older shared links.
export function resultContext() {
  const raw = (location.hash.split("?")[1] ?? "").match(/(?:^|&)a=([^&]*)/)?.[1] ?? "";
  let decoded = "";
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    /* Invalid links use the existing empty-answer fallback. */
  }
  return { raw, answers: decodeAnswers(decoded) };
}
export const resultHref = (page: "spec" | "result", raw: string) => `#/${page}?a=${raw}`;
