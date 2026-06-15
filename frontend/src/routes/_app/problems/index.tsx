import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, CheckCircle2, Circle, Filter, BookOpen, TrendingUp, Target } from "lucide-react";
import { Input } from "@/components/ui/input";
import { problemsService } from "@/lib/api/problems.service";
import { submissionsService } from "@/lib/api/submissions.service";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { cn } from "@/lib/utils";
import { DifficultyLevel, SubmissionStatus } from "@/types";
import { useAuthStore } from "@/store/auth.store";

export const Route = createFileRoute("/_app/problems/")({
  head: () => ({
    meta: [
      { title: "Problems — codearena" },
      { name: "description", content: "Browse and filter coding problems by difficulty and topic." },
    ],
  }),
  component: ProblemsList,
});

const filters: ("All" | "Easy" | "Medium" | "Hard")[] = ["All", "Easy", "Medium", "Hard"];

function SkeletonRow() {
  return (
    <tr className="border-b border-border/50">
      <td className="px-4 py-3"><div className="h-4 w-6 rounded shimmer" /></td>
      <td className="px-4 py-3"><div className="h-4 w-48 rounded shimmer" /></td>
      <td className="hidden px-4 py-3 md:table-cell"><div className="h-4 w-32 rounded shimmer" /></td>
      <td className="px-4 py-3"><div className="h-5 w-14 rounded-full shimmer" /></td>
    </tr>
  );
}

function ProblemsList() {
  const { isAuthenticated, user } = useAuthStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [problems, setProblems] = useState<any[]>([]);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const data = await problemsService.list();
        setProblems(data);
      } catch (error) {
        console.error("Failed to fetch problems:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProblems();
  }, []);

  useEffect(() => {
    const fetchSolved = async () => {
      if (!isAuthenticated || !user) return;
      try {
        const subs = await submissionsService.getByUser(user.id);
        const solved = new Set<string>(
          subs.filter((s: any) => s.status === SubmissionStatus.Accepted).map((s: any) => s.problemId)
        );
        setSolvedIds(solved);
      } catch {}
    };
    fetchSolved();
  }, [isAuthenticated, user]);

  const filtered = useMemo(
    () =>
      problems.filter((p) => {
        const matchQ = p.title.toLowerCase().includes(q.toLowerCase());
        const difficultyLabel = p.difficulty === DifficultyLevel.Easy ? "Easy" :
          p.difficulty === DifficultyLevel.Medium ? "Medium" : "Hard";
        const matchF = filter === "All" || difficultyLabel === filter;
        return matchQ && matchF;
      }),
    [q, filter, problems],
  );

  const easyCnt = problems.filter(p => p.difficulty === DifficultyLevel.Easy).length;
  const medCnt = problems.filter(p => p.difficulty === DifficultyLevel.Medium).length;
  const hardCnt = problems.filter(p => p.difficulty === DifficultyLevel.Hard).length;
  const solvedEasy = problems.filter(p => p.difficulty === DifficultyLevel.Easy && solvedIds.has(p.id)).length;
  const solvedMed = problems.filter(p => p.difficulty === DifficultyLevel.Medium && solvedIds.has(p.id)).length;
  const solvedHard = problems.filter(p => p.difficulty === DifficultyLevel.Hard && solvedIds.has(p.id)).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Problems</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? "Loading..." : `${problems.length} problems · ${solvedIds.size} solved`}
          </p>
        </div>
      </div>

      {/* Stats cards */}
      {!loading && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Easy", count: easyCnt, solved: solvedEasy, color: "text-easy", bar: "bg-easy", bg: "bg-easy/10 border-easy/20" },
            { label: "Medium", count: medCnt, solved: solvedMed, color: "text-medium", bar: "bg-medium", bg: "bg-medium/10 border-medium/20" },
            { label: "Hard", count: hardCnt, solved: solvedHard, color: "text-hard", bar: "bg-hard", bg: "bg-hard/10 border-hard/20" },
          ].map((d) => (
            <div key={d.label} className={cn("rounded-xl border p-3.5", d.bg)}>
              <div className="flex items-center justify-between mb-2">
                <span className={cn("text-sm font-semibold", d.color)}>{d.label}</span>
                <span className="text-xs text-muted-foreground font-mono">{d.solved}/{d.count}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-border/50 overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", d.bar)}
                  style={{ width: d.count > 0 ? `${(d.solved / d.count) * 100}%` : "0%" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search + filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search problems by title…"
            className="pl-9 bg-card/60 border-border/60 text-sm"
          />
        </div>
        <div className="flex gap-1 rounded-lg border border-border/60 bg-card/60 p-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                filter === f
                  ? "bg-accent text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/40",
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-background/30 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="w-10 px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Tags</th>
              <th className="px-4 py-3 font-medium text-right">Difficulty</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              : filtered.map((p, idx) => {
                  const diffLabel = p.difficulty === DifficultyLevel.Easy ? "Easy" :
                    p.difficulty === DifficultyLevel.Medium ? "Medium" : "Hard";
                  const solved = solvedIds.has(p.id);
                  return (
                    <tr
                      key={p.id}
                      className="group border-b border-border/40 last:border-0 transition-colors hover:bg-accent/30"
                    >
                      <td className="px-4 py-3">
                        {solved ? (
                          <CheckCircle2 className="h-4 w-4 text-easy" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground/30" />
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.id}</td>
                      <td className="px-4 py-3">
                        <Link
                          to="/problems/$slug"
                          params={{ slug: p.id }}
                          className={cn(
                            "font-medium transition-colors hover:text-primary",
                            solved ? "text-muted-foreground" : "text-foreground"
                          )}
                        >
                          {p.title}
                        </Link>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {p.tags?.slice(0, 3).map((t: string) => (
                            <span
                              key={t}
                              className="rounded-full bg-accent/60 px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DifficultyBadge difficulty={diffLabel as any} />
                      </td>
                    </tr>
                  );
                })}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-14 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-8 w-8 text-muted-foreground/30" />
                    <span className="text-sm text-muted-foreground">No problems match your filters.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
