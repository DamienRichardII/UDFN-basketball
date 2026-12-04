"use client";
import { useEffect, useRef } from "react";

/**
 * The official Ticket Tailor embed, unchanged (same data-* settings, filters and fallback link).
 * The script is (re)attached on mount so the widget also renders after client-side navigation.
 */
export default function TicketTailorWidget({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || host.querySelector("script")) return;
    const s = document.createElement("script");
    s.src = "https://cdn.tickettailor.com/js/widgets/min/widget.js";
    s.setAttribute("data-url", url);
    s.setAttribute("data-type", "inline");
    s.setAttribute("data-inline-minimal", "false");
    s.setAttribute("data-inline-show-logo", "true");
    s.setAttribute("data-inline-bg-fill", "true");
    s.setAttribute("data-inline-inherit-ref-from-url-param", "");
    s.setAttribute("data-inline-ref", "website_widget");
    host.appendChild(s);
    return () => { host.querySelectorAll("script, iframe").forEach((n) => n.remove()); };
  }, [url]);
  return (
    <div className="tt-widget" ref={ref}>
      <div className="tt-widget-fallback">
        <p>
          <a href={url} target="_blank" rel="noopener noreferrer">Click here to buy tickets</a><br />
          <small><a href="https://www.tickettailor.com?rf=wdg_363101" className="tt-widget-powered">Sell tickets online with Ticket Tailor</a></small>
        </p>
      </div>
    </div>
  );
}
