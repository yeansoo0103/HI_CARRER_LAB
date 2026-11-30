import { useEffect, useLayoutEffect, useId, useRef, useState } from "react";
import { SOURCES } from "../data/guide";
import { FEATURE } from "../data/featureContent";

export default function SourceButton({ ids }: { ids: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const id = useId();
  useLayoutEffect(() => {
    if (!open || !popup.current || !trigger.current) return;
    const anchor = trigger.current.getBoundingClientRect();
    const box = popup.current.getBoundingClientRect();
    setPosition({
      left: Math.max(0, Math.min(anchor.left, innerWidth - box.width)),
      top: Math.max(0, Math.min(anchor.bottom, innerHeight - box.height)),
    });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    };
    const reposition = (event: Event) => {
      if (event.type === "resize" || !popup.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);
  return (
    <span className="source-control" ref={root}>
      <button
        type="button"
        className="button secondary compact"
        ref={trigger}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {FEATURE.source}
      </button>
      {open && (
        <span
          className="source-popover content-card"
          ref={popup}
          style={position}
          id={id}
          role="region"
          aria-label={FEATURE.source}
        >
          {ids.map((key) => {
            const source = SOURCES[key];
            return source ? (
              <span className="source-item" key={key}>
                <strong>{source.label}</strong>
                <span>{source.org}</span>
                <span>{source.note}</span>
                {source.url && (
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {FEATURE.original}
                  </a>
                )}
                {!source.verified && <small>{FEATURE.unverified}</small>}
              </span>
            ) : null;
          })}
        </span>
      )}
    </span>
  );
}
