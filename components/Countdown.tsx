"use client";
import { useEffect, useState } from "react";

/** Days / hours / minutes to the event start (Europe/London). Static text until hydrated, never moves the layout. */
export default function Countdown({ iso }: { iso: string }) {
  const target = new Date(iso).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, target - (now ?? target));
  const d = Math.floor(left / 86_400_000), h = Math.floor(left / 3_600_000) % 24, m = Math.floor(left / 60_000) % 60;
  const cells: [string, number][] = [["Days", d], ["Hours", h], ["Mins", m]];
  return (
    <div className="countdown" aria-label={now === null ? "Countdown to the event" : `${d} days, ${h} hours and ${m} minutes to go`} role="timer">
      {cells.map(([label, v]) => (
        <span key={label} className="countdown__cell" aria-hidden="true">
          <b>{now === null ? "--" : String(v).padStart(2, "0")}</b><span>{label}</span>
        </span>
      ))}
    </div>
  );
}
