import { useEffect } from "react";

/**
 * 블록 시작점 스크롤 스냅 (JS 구현)
 *
 * CSS scroll-snap의 proximity는 "얼마나 가까워야 붙는지"를 지정할 수 없어서,
 * 스크롤이 멈췄을 때 data-snap 요소의 시작점이 SNAP_RANGE 안에 있으면 그 지점으로 붙입니다.
 * 범위 = 본문 배경 큰 격자(32px) 2칸 = 64px. (index.css의 body background-size 32px과 맞춤)
 *
 * 사용법: 블록의 시작 요소에 data-snap 속성을 붙이면 됩니다.
 */
export const GRID = 32;
export const SNAP_RANGE = GRID * 2; // 64px
const SETTLE_MS = 140; // 마지막 스크롤 이벤트 후 이 시간이 지나면 "멈춤"으로 본다
const KEY_GRACE_MS = 600; // 키보드 스크롤 직후에는 붙이지 않는다(화살표로 지점을 못 벗어나는 문제 방지)
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/** 화면 위에 붙어 있는 고정 헤더가 가리는 높이(모바일처럼 고정이 아니면 0) */
function headerOffset() {
  const bar = document.querySelector<HTMLElement>(".topbar");
  if (!bar) return 0;
  const position = getComputedStyle(bar).position;
  return position === "sticky" || position === "fixed" ? bar.offsetHeight + 8 : 0;
}

/** 요소의 시작점이 헤더 바로 아래에 오도록 하는 scrollY 값(문서 범위 안으로 보정) */
export function snapTop(el: Element) {
  const max = document.documentElement.scrollHeight - innerHeight;
  const top = el.getBoundingClientRect().top + scrollY - headerOffset();
  return Math.max(0, Math.min(top, max));
}

const behavior = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** 지정한 요소의 시작점으로 즉시(스냅 범위와 무관하게) 이동 */
export function snapTo(el: Element | null | undefined, smooth = true) {
  if (!el) return;
  scrollTo({ top: snapTop(el), behavior: smooth ? behavior() : "auto" });
}

/** 현재 화면의 data-snap 요소 중 SNAP_RANGE 안에서 가장 가까운 지점의 scrollY (없으면 null) */
function nearestSnap() {
  let best: number | null = null;
  document.querySelectorAll("[data-snap]").forEach((el) => {
    const target = snapTop(el);
    const distance = Math.abs(target - scrollY);
    if (distance >= 1 && distance <= SNAP_RANGE && (best === null || distance < Math.abs(best - scrollY))) {
      best = target;
    }
  });
  return best;
}

/** App에서 한 번 호출. 화면(해시)이 바뀌어도 data-snap을 매번 새로 찾으므로 별도 갱신이 필요 없습니다. */
export function useSnapScroll() {
  useEffect(() => {
    let timer = 0;
    let pointerDown = false;
    let lastKey = -Infinity;
    const settle = () => {
      timer = 0;
      if (pointerDown) return; // 스크롤바를 끌거나 터치 중에는 놓은 뒤에 처리
      if (performance.now() - lastKey < KEY_GRACE_MS) return;
      const target = nearestSnap();
      if (target !== null) scrollTo({ top: target, behavior: behavior() });
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };
    const down = () => { pointerDown = true; };
    const up = () => { pointerDown = false; schedule(); };
    const key = (e: KeyboardEvent) => { if (SCROLL_KEYS.has(e.key)) lastKey = performance.now(); };
    addEventListener("scroll", schedule, { passive: true });
    // 터치는 pointercancel(브라우저가 스크롤을 가져가는 순간)이 손을 떼기 전에 오므로 touch 이벤트로 따로 추적
    const events: [string, () => void][] = [
      ["mousedown", down], ["mouseup", up],
      ["touchstart", down], ["touchend", up], ["touchcancel", up],
    ];
    events.forEach(([name, fn]) => addEventListener(name, fn, { passive: true }));
    addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", schedule);
      events.forEach(([name, fn]) => removeEventListener(name, fn));
      removeEventListener("keydown", key);
    };
  }, []);
}
