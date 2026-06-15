import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ListChecks, CheckCircle2, XCircle, Clock, AlertCircle, LogIn } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { submissionsService } from "@/lib/api/submissions.service";
import { problemsService } from "@/lib/api/problems.service";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SubmissionStatus } from "@/types";

export const Route = createFileRoute("/_app/submissions")({
  head: () => ({ meta: [{ title: "Submissions — codearena" }] }),
  component: Page,
});

const LANG_NAME: Record<number, string> = {
  1: "C#", 2: "Python", 3: "Java", 4: "C++", 5: "JavaScript",
};

const LANG_COLOR: Record<number, string> = {
  1: "text-purple-400", 2: "text-blue-400", 3: "text-orange-400",
  4: "text-cyan-400", 5: "text-yellow-400",
};

const STATUS_CFG: Record<number, { label: string; color: string; bg: string; Icon: React.FC<any> }> = {
  [SubmissionStatus.Accepted]: { label: "Accepted", color: "text-easy", bg: "bg-easy/10", Icon: CheckCircle2 },
  [SubmissionStatus.WrongAnswer]: { label: "Wrong Answer", color: "text-destructive", bg: "bg-destructive/10", Icon: XCircle },
  [SubmissionStatus.TimeLimitExceeded]: { label: "TLE", color: "text-medium", bg: "bg-medium/10", Icon: Clock },
  [SubmissionStatus.MemoryLimitExceeded]: { label: "MLE", color: "text-purple-400", bg: "bg-purple-400/10", Icon: AlertCircle },
  [SubmissionStatus.CompilationError]: { label: "Compile Error", color: "text-orange-400", bg: "bg-orange-400/10", Icon: AlertCircle },
  [SubmissionStatus.RuntimeError]: { label: "Runtime Error", color: "text-red-400", bg: "bg-red-400/10", Icon: AlertCircle },
};

function SkeletonSubmissionRow() {
  return (
    <tr className="border-b border-border/40">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-4 py-3.5"><div className="h-4 rounded shimmer" style={{ width: `${[120, 90, 60, 50, 50, 80][i]}px` }} /></td>
      ))}
    </tr>
  );
}

function Page() {
  const { isAuthenticated, user } = useAuthStore();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [problems, setProblems] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) { setLoading(false); return; }
    Promise.all([
      submissionsService.getByUser(user.id),
      problemsService.list(),
    ]).then(([subs, probs]) => {
      setSubmissions(subs);
      const map: Record<string, any> = {};
      probs.forEach((p: any) => { map[p.id] = p; });
      setProblems(map);
    }).catch(console.error).finally(() => setLoading(false));
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return (
      <div className="grid place-items-center py-28 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-primary">
          <ListChecks className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold">Track your submissions</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">Sign in to see your submission history and results.</p>
        <Button asChild className="mt-4 gap-2">
          <Link to="/login"><LogIn className="h-4 w-4" />Sign in</Link>
        </Button>
      </div>
    );
  }

  const accepted = submissions.filter(s => s.status === SubmissionStatus.Accepted).length;
  const acceptRate = submissions.length > 0 ? Math.round((accepted / submissions.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Submissions</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? "Loading…" : `${submissions.length} total · ${accepted} accepted`}
          </p>
        </div>
      </div>

      {/* Stats bar */}
      {!loading && submissions.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {[
            { label: "Total", value: submissions.length, color: "text-foreground" },
            { label: "Accepted", value: accepted, color: "text-easy" },
            { label: "Accept Rate", value: `${acceptRate}%`, color: acceptRate >= 50 ? "text-easy" : "text-medium" },
            { label: "Wrong Answers", value: submissions.filter(s => s.status === SubmissionStatus.WrongAnswer).length, color: "text-destructive" },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-border/50 bg-card/60 p-3 text-center">
              <div className={cn("text-xl font-bold font-mono", s.color)}>{s.value}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-background/30 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Problem</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell">Language</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Runtime</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Memory</th>
              <th className="px-4 py-3 font-medium text-right">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonSubmissionRow key={i} />)
              : submissions.length === 0
                ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <ListChecks className="h-8 w-8 text-muted-foreground/25" />
                        <span className="text-sm text-muted-foreground">No submissions yet. Start solving problems!</span>
                      </div>
                    </td>
                  </tr>
                )
                : submissions.map((sub) => {
                  const problem = problems[sub.problemId];
                  const cfg = STATUS_CFG[sub.status];
                  const StatusIcon = cfg?.Icon ?? Clock;
                  return (
                    <tr key={sub.id} className="group border-b border-border/40 last:border-0 transition-colors hover:bg-accent/25">
                      <td className="px-4 py-3.5">
                        {problem ? (
                          <Link
                            to="/problems/$slug"
                            params={{ slug: sub.problemId }}
                            className="font-medium text-foreground hover:text-primary transition-colors"
                          >
                            {problem.title}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground text-[12px]">Problem #{sub.problemId}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold",
                          cfg?.bg ?? "bg-muted/10",
                          cfg?.color ?? "text-muted-foreground"
                        )}>
                          <StatusIcon className="h-3 w-3" />
                          {cfg?.label ?? "Pending"}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3.5 sm:table-cell">
                        <span className={cn("text-[12px] font-mono font-medium", LANG_COLOR[sub.language] ?? "text-muted-foreground")}>
                          {LANG_NAME[sub.language] ?? "Unknown"}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3.5 font-mono text-[12px] text-muted-foreground md:table-cell">
                        {sub.executionTime != null ? `${sub.executionTime}ms` : "—"}
                      </td>
                      <td className="hidden px-4 py-3.5 font-mono text-[12px] text-muted-foreground md:table-cell">
                        {sub.memoryUsed != null ? `${sub.memoryUsed}MB` : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[11px] text-muted-foreground/70">
                        {new Date(sub.submittedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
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
