"use client";
import { useEffect, useState } from "react";

/**
 * Days / hours / minutes to the event start (London time), for any event: it only needs the event's date and time.
 * During the event it says "Happening now"; once the event is over it disappears.
 * Static text until hydrated, never moves the layout.
 */
export default function Countdown({ iso, end }: { iso: string; end?: string }) {
  const target = new Date(iso).getTime();
  const finish = end ? new Date(end).getTime() : target + 4 * 3_600_000;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (now !== null && now >= finish) return null;
  if (now !== null && now >= target) {
    return <div className="countdown countdown--live" role="status"><span className="pill pill--red">Happening now</span></div>;
  }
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
