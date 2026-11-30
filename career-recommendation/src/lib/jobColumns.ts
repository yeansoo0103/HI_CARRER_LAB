import { createElement, type ReactNode } from "react";
import type { Job } from "../data/jobs";
import { marketBase } from "./scoring";

export type SortKey =
  | "name"
  | "field"
  | "market"
  | "growth"
  | "newbie"
  | "unfilled"
  | "master"
  | "salary"
  | "hiring";

export const columns: { key: SortKey; label: string; unit?: string }[] = [
  { key: "name", label: "직무" },
  { key: "field", label: "분야" },
  { key: "market", label: "시장 기회", unit: "점" },
  { key: "growth", label: "구인 증감", unit: "%" },
  { key: "newbie", label: "신입 비중", unit: "%" },
  { key: "unfilled", label: "미충원율", unit: "%" },
  { key: "master", label: "석사 이상", unit: "%" },
  { key: "salary", label: "3년차 연봉", unit: "만원" },
  { key: "hiring", label: "2024 구인", unit: "명" },
];

export const jobValue = (job: Job, key: SortKey) => (key === "market" ? marketBase(job) : job[key]);

/** 구인 증감: 증가(▲)는 초록, 감소(▼)는 빨강 */
export function growthText(value: number): ReactNode {
  const text = `${value > 0 ? "▲ +" : value < 0 ? "▼ " : ""}${value.toLocaleString("ko-KR")}`;
  if (value === 0) return text;
  return createElement("span", { className: value > 0 ? "trend-up" : "trend-down" }, text);
}

export function display(job: Job, key: SortKey): ReactNode {
  const raw = jobValue(job, key);
  if (typeof raw === "string") return raw;
  if (key === "growth") return growthText(raw);
  return raw.toLocaleString("ko-KR");
}
