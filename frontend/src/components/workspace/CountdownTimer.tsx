import { useEffect, useState } from "react";
import { Clock, AlertTriangle } from "lucide-react";

interface CountdownTimerProps {
  expiresAt: string;
  onExpired: () => void;
}

function parseUtcDate(dateStr: string): Date {
  // If no timezone indicator, assume UTC (append Z).
  if (!/[Z+\-]\d*$/.test(dateStr)) {
    return new Date(dateStr + "Z");
  }
  return new Date(dateStr);
}

export function CountdownTimer({ expiresAt, onExpired }: CountdownTimerProps) {
  const [seconds, setSeconds] = useState(() =>
    Math.max(0, Math.floor((parseUtcDate(expiresAt).getTime() - Date.now()) / 1000))
  );
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (seconds <= 0) {
      setExpired(true);
      onExpired();
      return;
    }
    const id = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(id);
          setExpired(true);
          onExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const fmt = h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;

  const isWarning = seconds < 300 && seconds > 0;
  const isCritical = seconds < 60 && seconds > 0;

  if (expired) {
    return (
      <span className="flex items-center gap-1.5 text-destructive font-mono font-bold text-sm">
        <AlertTriangle className="h-4 w-4" /> Time's up!
      </span>
    );
  }

  return (
    <span className={`flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums ${
      isCritical ? "text-destructive animate-pulse" : isWarning ? "text-amber-400" : "text-foreground"
    }`}>
      <Clock className={`h-4 w-4 ${isCritical ? "text-destructive" : isWarning ? "text-amber-400" : "text-muted-foreground"}`} />
      {fmt}
    </span>
  );
}
