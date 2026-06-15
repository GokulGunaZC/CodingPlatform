import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Medal, Crown } from "lucide-react";
import { leaderboardService } from "@/lib/api/contests.service";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";

export const Route = createFileRoute("/_app/leaderboard")({
  head: () => ({ meta: [{ title: "Leaderboard — codearena" }] }),
  component: Page,
});

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400/20 border border-yellow-400/40">
      <Crown className="h-3.5 w-3.5 text-yellow-400" />
    </div>
  );
  if (rank === 2) return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-400/20 border border-slate-400/40">
      <Medal className="h-3.5 w-3.5 text-slate-400" />
    </div>
  );
  if (rank === 3) return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-600/20 border border-amber-600/40">
      <Medal className="h-3.5 w-3.5 text-amber-600" />
    </div>
  );
  return (
    <div className="flex h-7 w-7 items-center justify-center">
      <span className="font-mono text-[12px] text-muted-foreground/70">#{rank}</span>
    </div>
  );
}

function UserInitials({ name }: { name: string }) {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 border border-primary/25 text-[11px] font-bold text-primary">
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border/40">
      <td className="px-4 py-4"><div className="h-7 w-7 rounded-full shimmer mx-auto" /></td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full shimmer" />
          <div className="h-4 w-28 rounded shimmer" />
        </div>
      </td>
      <td className="hidden px-4 py-4 md:table-cell"><div className="h-4 w-10 rounded shimmer" /></td>
      <td className="px-4 py-4"><div className="h-4 w-16 rounded shimmer ml-auto" /></td>
    </tr>
  );
}

function Page() {
  const { user } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardService.getGlobal()
      .then(setLeaderboard)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const myRank = user ? leaderboard.findIndex(e => e.userId === user.id) + 1 : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-yellow-400/15 border border-yellow-400/25">
          <Trophy className="h-5 w-5 text-yellow-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? "Loading…" : `Top ${leaderboard.length} coders globally`}
          </p>
        </div>
        {myRank > 0 && (
          <div className="ml-auto rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-center">
            <div className="text-lg font-bold text-primary font-mono">#{myRank}</div>
            <div className="text-[11px] text-muted-foreground">Your rank</div>
          </div>
        )}
      </div>

      {/* Top 3 podium */}
      {!loading && leaderboard.length >= 3 && (
        <div className="grid grid-cols-3 gap-3">
          {[leaderboard[1], leaderboard[0], leaderboard[2]].map((entry, podiumIdx) => {
            const rank = podiumIdx === 0 ? 2 : podiumIdx === 1 ? 1 : 3;
            const isFirst = rank === 1;
            return (
              <div
                key={entry.userId}
                className={cn(
                  "relative flex flex-col items-center rounded-xl border p-4 text-center",
                  isFirst
                    ? "border-yellow-400/30 bg-yellow-400/5 order-2"
                    : rank === 2
                      ? "border-slate-400/20 bg-slate-400/5 order-1"
                      : "border-amber-600/20 bg-amber-600/5 order-3"
                )}
              >
                {isFirst && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Crown className="h-6 w-6 text-yellow-400" />
                  </div>
                )}
                <UserInitials name={entry.username} />
                <div className="mt-2 text-[13px] font-semibold truncate max-w-full">{entry.username}</div>
                <div className={cn(
                  "mt-1 text-lg font-bold font-mono",
                  isFirst ? "text-yellow-400" : rank === 2 ? "text-slate-400" : "text-amber-600"
                )}>
                  {entry.score?.toLocaleString() ?? 0}
                </div>
                <div className="text-[11px] text-muted-foreground">{entry.problemsSolved} solved</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full table */}
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-background/30 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="w-12 px-4 py-3 font-medium text-center">Rank</th>
              <th className="px-4 py-3 font-medium">Coder</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Problems Solved</th>
              <th className="px-4 py-3 font-medium text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              : leaderboard.length === 0
                ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Trophy className="h-8 w-8 text-muted-foreground/25" />
                        <span className="text-sm text-muted-foreground">No leaderboard data yet.</span>
                      </div>
                    </td>
                  </tr>
                )
                : leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isMe = user && entry.userId === user.id;
                  return (
                    <tr
                      key={entry.userId}
                      className={cn(
                        "border-b border-border/40 last:border-0 transition-colors",
                        isMe ? "bg-primary/5 hover:bg-primary/8" : "hover:bg-accent/25",
                      )}
                    >
                      <td className="px-4 py-3.5 text-center">
                        <RankBadge rank={rank} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserInitials name={entry.username} />
                          <span className={cn("font-medium text-[13px]", isMe && "text-primary")}>
                            {entry.username}
                            {isMe && <span className="ml-1.5 text-[10px] text-primary/70">(you)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 text-muted-foreground md:table-cell">
                        <span className="font-mono text-[12px]">{entry.problemsSolved}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className={cn(
                          "font-mono font-semibold text-[13px]",
                          rank === 1 ? "text-yellow-400" : rank === 2 ? "text-slate-400" : rank === 3 ? "text-amber-600" : "text-foreground"
                        )}>
                          {entry.score?.toLocaleString() ?? 0}
                        </span>
                      </td>
                    </tr>
                  );
                })
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}
