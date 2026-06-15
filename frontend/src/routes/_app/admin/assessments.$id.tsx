import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { assessmentService } from "@/lib/api/assessment.service";
import { useState } from "react";
import {
  ArrowLeft, Clock, Mail, Copy, CheckCircle2, ExternalLink,
  Users, Trophy, AlertTriangle, Loader2, Send
} from "lucide-react";

export const Route = createFileRoute("/_app/admin/assessments/$id")({
  component: AssessmentDetailPage,
});

function AssessmentDetailPage() {
  const { id } = Route.useParams();
  const { role } = useAuthStore();
  const qc = useQueryClient();

  const [inviteEmail, setInviteEmail] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [lastInvite, setLastInvite] = useState<{ link: string; email: string } | null>(null);

  if (role !== "Admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold text-foreground">Access Denied</h2>
        <Link to="/" className="text-primary hover:underline">Go Home</Link>
      </div>
    );
  }

  const { data: assessment, isLoading } = useQuery({
    queryKey: ["admin", "assessments", id],
    queryFn: () => assessmentService.getById(id),
  });

  const { data: results = [] } = useQuery({
    queryKey: ["admin", "assessments", id, "results"],
    queryFn: () => assessmentService.getResults(id),
  });

  const inviteMutation = useMutation({
    mutationFn: (email: string) =>
      assessmentService.sendInvite(id, { candidateEmail: email }),
    onSuccess: (data) => {
      setLastInvite({ link: data.inviteLink, email: data.candidateEmail });
      setInviteEmail("");
      qc.invalidateQueries({ queryKey: ["admin", "assessments"] });
    },
  });

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedToken(link);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-card rounded-lg" />
        <div className="h-48 bg-card rounded-xl" />
        <div className="h-64 bg-card rounded-xl" />
      </div>
    );
  }

  if (!assessment) return <div className="text-muted-foreground">Assessment not found.</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link to="/admin/assessments" className="text-muted-foreground hover:text-foreground transition-colors mt-1">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{assessment.title}</h1>
          {assessment.description && (
            <p className="text-sm text-muted-foreground mt-1">{assessment.description}</p>
          )}
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{assessment.timeLimitMinutes} minutes</span>
            <span>{assessment.problems.length} problem{assessment.problems.length !== 1 ? "s" : ""}</span>
            {assessment.startWindow && <span>Starts: {new Date(assessment.startWindow).toLocaleString()}</span>}
            {assessment.endWindow && <span>Ends: {new Date(assessment.endWindow).toLocaleString()}</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problems list */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-semibold text-foreground">Problems</h2>
          {assessment.problems.length === 0 ? (
            <p className="text-sm text-muted-foreground">No problems added.</p>
          ) : (
            <div className="space-y-2">
              {assessment.problems.map((p, i) => (
                <div key={p.problemId} className="flex items-center gap-3 rounded-lg bg-background border border-border px-3 py-2">
                  <span className="text-xs font-mono text-muted-foreground w-5">{i + 1}.</span>
                  <span className="flex-1 text-sm text-foreground font-mono text-xs">{p.problemId}</span>
                  <span className="text-xs text-muted-foreground">{p.maxScore}pts</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Invite panel */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" /> Send Invite
          </h2>
          <div className="flex gap-2">
            <input
              type="email"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="candidate@company.com"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              onKeyDown={e => e.key === "Enter" && inviteEmail && inviteMutation.mutate(inviteEmail)}
            />
            <button
              onClick={() => inviteEmail && inviteMutation.mutate(inviteEmail)}
              disabled={!inviteEmail || inviteMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {inviteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>

          {inviteMutation.isError && (
            <p className="text-xs text-destructive">Failed to send invite. Try again.</p>
          )}

          {lastInvite && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 space-y-2">
              <p className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Invite sent to {lastInvite.email}
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs bg-background rounded px-2 py-1 text-muted-foreground truncate">
                  {lastInvite.link}
                </code>
                <button
                  onClick={() => copyLink(lastInvite.link)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  title="Copy link"
                >
                  {copiedToken === lastInvite.link ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <a href={lastInvite.link} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results table */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold text-foreground flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-400" /> Candidate Results
          <span className="ml-auto text-xs font-normal text-muted-foreground">{results.length} candidate{results.length !== 1 ? "s" : ""}</span>
        </h2>

        {results.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No submissions yet. Send invites above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Candidate</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">Score</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">Solved</th>
                  <th className="pb-3 font-medium text-muted-foreground">Plagiarism</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.map(r => {
                  const hasPlag = r.problemResults.some(p => p.hasPlagiarismFlag);
                  const durationMs = r.startedAt && r.endedAt
                    ? new Date(r.endedAt).getTime() - new Date(r.startedAt).getTime()
                    : null;
                  const duration = durationMs ? `${Math.round(durationMs / 60000)}m` : "—";

                  return (
                    <tr key={r.sessionId} className="hover:bg-accent/30 transition-colors">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-foreground">{r.candidateEmail}</p>
                        <p className="text-xs text-muted-foreground">{duration}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold text-foreground">
                        {r.totalScore}
                      </td>
                      <td className="py-3 pr-4 text-right text-foreground">
                        {r.problemsSolved}/{assessment.problems.length}
                      </td>
                      <td className="py-3">
                        {hasPlag ? (
                          <span className="flex items-center gap-1 text-amber-400 text-xs">
                            <AlertTriangle className="h-3.5 w-3.5" /> Flagged
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: "bg-emerald-500/15 text-emerald-400",
    InProgress: "bg-blue-500/15 text-blue-400",
    NotStarted: "bg-muted text-muted-foreground",
    Expired: "bg-red-500/15 text-red-400",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${map[status] ?? "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}
