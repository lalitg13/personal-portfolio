import { useEffect, useState } from 'react';

function formatFriscoTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(new Date());
  } catch {
    return '';
  }
}

/** Quiet live local clock for Frisco, Texas (America/Chicago). */
export function LocalClock() {
  const [time, setTime] = useState<string>(() => formatFriscoTime());

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatFriscoTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!time) return null;
  return <span className="tabular-nums">{time}</span>;
}
