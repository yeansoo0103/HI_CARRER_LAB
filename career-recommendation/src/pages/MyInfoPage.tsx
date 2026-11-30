import { useCallback, useEffect, useRef } from "react";
import SpecPage from "./SpecPage";
import TierPage from "./TierPage";
import SavedPage from "./SavedPage";
import { snapTo } from "../lib/snap";

export type InfoTab = "spec" | "tier" | "saved";
const tabs: { id: InfoTab; label: string }[] = [
  { id: "spec", label: "스펙 입력" },
  { id: "tier", label: "나의 티어" },
  { id: "saved", label: "즐겨찾기" },
];

let snapPending = false;

export default function MyInfoPage({ tab }: { tab: InfoTab }) {
  const tabsRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  // 고정 헤더 높이를 CSS 변수로 넘겨, 스크롤 스냅 위치(탭 바 바로 위 = 헤더 바로 아래)를 화면 크기에 맞춥니다.
  // 또한 즐겨찾기처럼 내용이 짧은 탭도 탭 바가 스냅 위치까지 올라올 수 있도록, 탭 아래 패널의 최소 높이를
  // "화면 높이 − (탭 바 위쪽 고정 영역 + 탭 바 + 탭 바 아래 여백 + 페이지 아래 여백)"으로 맞춥니다(--info-panel-offset).
  const sync = useCallback(() => {
    const root = document.documentElement;
    const topbar = document.querySelector<HTMLElement>(".topbar")?.offsetHeight ?? 72;
    root.style.setProperty("--topbar-h", `${topbar}px`);
    const tabs = tabsRef.current, page = pageRef.current;
    if (!tabs || !page) return;
    const tabsMargin = parseFloat(getComputedStyle(tabs).marginBottom) || 0;
    const pageBottom = parseFloat(getComputedStyle(page).paddingBottom) || 0;
    const snapTop = topbar + 8; // CSS의 scroll-margin-top(--topbar-h + 8px)과 같은 값
    root.style.setProperty("--info-panel-offset", `${Math.ceil(snapTop + tabs.offsetHeight + tabsMargin + pageBottom)}px`);
  }, []);
  useEffect(() => {
    sync();
    addEventListener("resize", sync);
    // 글꼴이 늦게 로드돼 탭 높이가 바뀌는 경우도 반영
    document.fonts?.ready.then(sync);
    return () => {
      removeEventListener("resize", sync);
      const root = document.documentElement;
      root.style.removeProperty("--topbar-h");
      root.style.removeProperty("--info-panel-offset");
    };
  }, [sync]);
  // 탭 버튼을 누르면 App이 페이지를 다시 그리며 맨 위로 보내므로(route-view가 해시마다 새로 생성됨),
  // 클릭 때 표시를 남겨 두었다가 새 화면이 뜬 뒤 두 번째 스냅 지점(탭 바 바로 위)으로 이동합니다.
  useEffect(() => {
    if (!snapPending) return;
    snapPending = false;
    sync();
    const go = () => snapTo(tabsRef.current, false); // 탭 바 스냅 지점(헤더 바로 아래)으로 정렬
    go();
    requestAnimationFrame(go);
  }, [tab, sync]);
  return (
    <main className="result-page my-info-page" ref={pageRef}>
      <div className="page-heading">
        <span className="section-kicker">MY INFO</span>
        <h1>내 정보</h1>
      </div>
      <div className="info-tabs" ref={tabsRef} data-snap role="tablist" aria-label="내 정보 메뉴">
        {tabs.map((item) => (
          <a
            key={item.id}
            id={`info-tab-${item.id}`}
            role="tab"
            aria-selected={tab === item.id}
            aria-controls="info-panel"
            className={tab === item.id ? "active" : ""}
            href={`#/${item.id}`}
            onClick={() => {
              if (tab === item.id) snapTo(tabsRef.current, false); // 이미 열린 탭: 해시가 안 바뀌므로 바로 이동
              else snapPending = true;
            }}
          >
            {item.label}
          </a>
        ))}
      </div>
      <div id="info-panel" role="tabpanel" aria-labelledby={`info-tab-${tab}`}>
        {tab === "spec" ? <SpecPage /> : tab === "tier" ? <TierPage /> : <SavedPage />}
      </div>
    </main>
  );
}