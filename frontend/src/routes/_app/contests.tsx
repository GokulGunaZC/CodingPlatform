import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Swords, Clock, Calendar, Trophy, Zap, CheckCircle2, Timer } from "lucide-react";
import { contestsService } from "@/lib/api/contests.service";
import { ContestStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/contests")({
  head: () => ({ meta: [{ title: "Contests — codearena" }] }),
  component: ContestsPage,
});

const STATUS_CONFIG: Record<ContestStatus, { label: string; color: string; bg: string; dot: string }> = {
  [ContestStatus.Active]: {
    label: "Live Now",
    color: "text-easy",
    bg: "bg-easy/10 border-easy/30",
    dot: "bg-easy animate-ping",
  },
  [ContestStatus.Scheduled]: {
    label: "Upcoming",
    color: "text-blue-400",
    bg: "bg-blue-400/10 border-blue-400/30",
    dot: "bg-blue-400",
  },
  [ContestStatus.Completed]: {
    label: "Ended",
    color: "text-muted-foreground",
    bg: "bg-muted/10 border-muted/30",
    dot: "bg-muted-foreground",
  },
  [ContestStatus.Draft]: {
    label: "Draft",
    color: "text-medium",
    bg: "bg-medium/10 border-medium/30",
    dot: "bg-medium",
  },
  [ContestStatus.Cancelled]: {
    label: "Cancelled",
    color: "text-destructive",
    bg: "bg-destructive/10 border-destructive/30",
    dot: "bg-destructive",
  },
};

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft("Started"); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      if (h > 24) {
        const d = Math.floor(h / 24);
        setTimeLeft(`${d}d ${h % 24}h`);
      } else {
        setTimeLeft(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
      }
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

function ContestCard({ contest }: { contest: any }) {
  const cfg = STATUS_CONFIG[contest.status as ContestStatus] ?? STATUS_CONFIG[ContestStatus.Draft];
  const countdown = useCountdown(contest.startTime);
  const isActive = contest.status === ContestStatus.Active;
  const isScheduled = contest.status === ContestStatus.Scheduled;

  return (
    <div className={cn(
      "card-hover group relative flex flex-col rounded-xl border bg-card/70 p-5 backdrop-blur-sm overflow-hidden",
      isActive ? "border-easy/30" : "border-border/60"
    )}>
      {isActive && (
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-easy to-transparent opacity-60" />
      )}

      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", isActive ? "bg-easy/10" : "bg-accent")}>
            <Swords className={cn("h-4 w-4", isActive ? "text-easy" : "text-primary")} />
          </div>
          <h3 className="font-semibold text-[15px] leading-tight">{contest.title}</h3>
        </div>
        <span className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold", cfg.bg, cfg.color)}>
          <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
          {cfg.label}
        </span>
      </div>

      <p className="mb-4 line-clamp-2 text-[13px] text-muted-foreground leading-relaxed flex-1">
        {contest.description}
      </p>

      <div className="mb-4 grid grid-cols-2 gap-2 text-[12px]">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{contest.durationMinutes} min</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{new Date(contest.startTime).toLocaleDateString()}</span>
        </div>
        {isScheduled && (
          <div className="col-span-2 flex items-center gap-1.5 text-blue-400 font-mono font-semibold text-[12px]">
            <Timer className="h-3.5 w-3.5" />
            Starts in {countdown}
          </div>
        )}
        {isActive && (
          <div className="col-span-2 flex items-center gap-1.5 text-easy font-mono font-semibold text-[12px]">
            <Zap className="h-3.5 w-3.5" />
            Running — {countdown} left
          </div>
        )}
      </div>

      <Button
        asChild
        className={cn("w-full h-8 text-[13px]", isActive ? "glow-success" : "")}
        variant={isActive ? "default" : contest.status === ContestStatus.Completed ? "outline" : "default"}
      >
        <Link to="/contests">
          {isActive ? "Join Contest" : contest.status === ContestStatus.Completed ? "View Results" : "View Details"}
        </Link>
      </Button>
    </div>
  );
}

function ContestCardSkeleton() {
  return (
    <div className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 rounded-lg shimmer" />
        <div className="h-5 w-40 rounded shimmer" />
      </div>
      <div className="h-4 w-full rounded shimmer" />
      <div className="h-4 w-3/4 rounded shimmer" />
      <div className="h-8 w-full rounded-lg shimmer mt-2" />
    </div>
  );
}

function ContestsPage() {
  const [contests, setContests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contestsService.list()
      .then(setContests)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const active = contests.filter(c => c.status === ContestStatus.Active);
  const upcoming = contests.filter(c => c.status === ContestStatus.Scheduled);
  const past = contests.filter(c => c.status === ContestStatus.Completed);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contests</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? "Loading…" : `${contests.length} contests · ${active.length} live`}
          </p>
        </div>
        {active.length > 0 && (
          <span className="flex items-center gap-2 rounded-full border border-easy/30 bg-easy/10 px-3 py-1.5 text-xs font-semibold text-easy">
            <span className="h-1.5 w-1.5 rounded-full bg-easy animate-ping" />
            {active.length} Live
          </span>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <ContestCardSkeleton key={i} />)}
        </div>
      ) : contests.length === 0 ? (
        <div className="grid place-items-center py-24 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-primary">
            <Swords className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold">No contests yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Contests will appear here once created.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-easy uppercase tracking-wider">
                <Zap className="h-3.5 w-3.5" /> Live Now
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {active.map(c => <ContestCard key={c.id} contest={c} />)}
              </div>
            </div>
          )}
          {upcoming.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-400 uppercase tracking-wider">
                <Timer className="h-3.5 w-3.5" /> Upcoming
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map(c => <ContestCard key={c.id} contest={c} />)}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                <CheckCircle2 className="h-3.5 w-3.5" /> Past
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {past.map(c => <ContestCard key={c.id} contest={c} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
