"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface Tab { id: string; label: string; content: ReactNode }

/** Accessible tabs with a sliding yellow underline. Switching never scrolls the page. */
export default function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const sync = () => {
      const i = tabs.findIndex((t) => `#${t.id}` === window.location.hash);
      if (i >= 0) {
        setActive(i);
        // The hash names the tab, not an element: bring the tab list into view ourselves.
        requestAnimationFrame(() => listRef.current?.scrollIntoView({ block: "start" }));
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tabs]);

  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.children[active] as HTMLElement | undefined;
      if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  const select = (i: number) => {
    setActive(i);
    history.replaceState(null, "", `#${tabs[i].id}`);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + tabs.length) % tabs.length;
    select(next);
    (listRef.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className="tabs">
      <div className="tablist" role="tablist" aria-label={label} ref={listRef} onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={i === active}
            tabIndex={i === active ? 0 : -1} onClick={() => select(i)}>{t.label}</button>
        ))}
        {bar && <span className="tab-bar" aria-hidden="true" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={i !== active} className="tabpanel">
          {t.content}
        </div>
      ))}
    </div>
  );
}
