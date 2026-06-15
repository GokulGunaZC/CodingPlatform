import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { assessmentService } from "@/lib/api/assessment.service";
import { ClipboardList, CheckCircle, Plus, Clock, ArrowRight, Activity, CalendarClock, Send, Target, TrendingUp } from "lucide-react";
import type { AssessmentSummary } from "@/types";

export const Route = createFileRoute("/_app/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { role, user } = useAuthStore();

  if (role !== "Admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold text-foreground">Access Denied</h2>
        <p className="text-muted-foreground">You need Admin privileges to view this page.</p>
        <Link to="/" className="text-primary hover:underline">Go Home</Link>
      </div>
    );
  }

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ["admin", "assessments"],
    queryFn: assessmentService.getAll,
  });

  const totalAssessments = assessments.length;
  const totalSessions = assessments.reduce((s, a) => s + a.totalSessions, 0);
  const totalInvites = assessments.reduce((s, a) => s + a.totalInvites, 0);
  const totalProblems = assessments.reduce((s, a) => s + a.totalProblems, 0);
  const averageProblems = totalAssessments > 0 ? Math.round(totalProblems / totalAssessments) : 0;
  const completionRate = totalInvites > 0 ? Math.round((totalSessions / totalInvites) * 100) : 0;
  const activeAssessments = assessments.filter(isAssessmentActive).length;
  const scheduledAssessments = assessments.filter(isAssessmentScheduled).length;
  const recentAssessments = [...assessments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);
  const mostEngagedAssessment = [...assessments].sort((a, b) => b.totalSessions - a.totalSessions)[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-violet-500/10" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Activity className="h-3.5 w-3.5" />
              Assessment Command Center
            </div>
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Admin Dashboard</h1>
            <p className="mt-2 text-muted-foreground">
              Welcome back, {user?.username}. Create assessments, send candidate invites, and monitor completion progress from one place.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/admin/assessments"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background/70 px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              <ClipboardList className="h-4 w-4" />
              View Assessments
            </Link>
            <Link
              to="/admin/assessments/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors glow-primary"
            >
              <Plus className="h-4 w-4" />
              New Assessment
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">Assessment funnel</p>
              <p className="text-xs text-muted-foreground mt-1">Invites sent versus sessions completed</p>
            </div>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <MetricBlock label="Invites" value={totalInvites} />
            <MetricBlock label="Completed" value={totalSessions} />
            <MetricBlock label="Completion" value={`${completionRate}%`} />
          </div>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(completionRate, 100)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Top assessment</p>
              <p className="text-xs text-muted-foreground mt-1">Most completed sessions</p>
            </div>
            <Target className="h-5 w-5 text-primary" />
          </div>
          {mostEngagedAssessment ? (
            <Link
              to="/admin/assessments/$id"
              params={{ id: mostEngagedAssessment.id }}
              className="mt-5 block rounded-lg border border-border bg-background/60 p-4 hover:border-primary/40 transition-colors"
            >
              <p className="font-semibold text-foreground line-clamp-1">{mostEngagedAssessment.title}</p>
              <p className="mt-2 text-2xl font-bold text-primary">{mostEngagedAssessment.totalSessions}</p>
              <p className="text-xs text-muted-foreground">completed sessions</p>
            </Link>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              Create an assessment to start tracking engagement.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard icon={<ClipboardList className="h-6 w-6 text-primary" />} label="Assessments" value={totalAssessments} loading={isLoading} />
        <StatCard icon={<CalendarClock className="h-6 w-6 text-sky-400" />} label="Active Now" value={activeAssessments} loading={isLoading} />
        <StatCard icon={<Clock className="h-6 w-6 text-amber-400" />} label="Scheduled" value={scheduledAssessments} loading={isLoading} />
        <StatCard icon={<Send className="h-6 w-6 text-violet-400" />} label="Invites Sent" value={totalInvites} loading={isLoading} />
        <StatCard icon={<CheckCircle className="h-6 w-6 text-emerald-400" />} label="Sessions Taken" value={totalSessions} loading={isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Recent assessments</h2>
            <Link to="/admin/assessments" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-xl bg-card/50 animate-pulse" />)}
            </div>
          ) : recentAssessments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground">No assessments yet.</p>
              <Link to="/admin/assessments/new" className="mt-3 inline-block text-sm text-primary hover:underline">
                Create your first assessment
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAssessments.map(a => (
                <AssessmentCard key={a.id} assessment={a} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold text-foreground">Quick actions</h2>
            <div className="mt-4 grid gap-3">
              <QuickAction to="/admin/assessments/new" icon={<Plus className="h-4 w-4" />} title="Create assessment" description="Build a new timed hiring challenge." />
              <QuickAction to="/admin/assessments" icon={<Send className="h-4 w-4" />} title="Send invites" description="Open an assessment and invite candidates." />
              <QuickAction to="/admin/assessments" icon={<CheckCircle className="h-4 w-4" />} title="Review results" description="Inspect candidate sessions and scores." />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold text-foreground">Assessment health</h2>
            <div className="mt-4 space-y-4">
              <HealthRow label="Average problems" value={`${averageProblems}`} detail="per assessment" />
              <HealthRow label="Invite conversion" value={`${completionRate}%`} detail="completed sessions" />
              <HealthRow label="Active windows" value={`${activeAssessments}`} detail="currently open" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, loading }: { icon: React.ReactNode; label: string; value: number; loading: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex items-center gap-4">
      <div className="rounded-lg bg-background p-3">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        {loading ? (
          <div className="h-7 w-12 rounded bg-muted animate-pulse mt-1" />
        ) : (
          <p className="text-2xl font-bold text-foreground">{value}</p>
        )}
      </div>
    </div>
  );
}

function MetricBlock({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function AssessmentCard({ assessment }: { assessment: AssessmentSummary }) {
  const status = getAssessmentStatus(assessment);
  return (
    <Link
      to="/admin/assessments/$id"
      params={{ id: assessment.id }}
      className="flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors group"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">{assessment.title}</p>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}>{status.label}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{assessment.description || "No description provided."}</p>
        <p className="text-xs text-muted-foreground mt-2 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{assessment.timeLimitMinutes}m</span>
          <span>{assessment.totalProblems} problem{assessment.totalProblems !== 1 ? "s" : ""}</span>
          <span>{assessment.totalInvites} invite{assessment.totalInvites !== 1 ? "s" : ""}</span>
          <span>{assessment.totalSessions} session{assessment.totalSessions !== 1 ? "s" : ""}</span>
        </p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors ml-4 flex-shrink-0" />
    </Link>
  );
}

function QuickAction({ to, icon, title, description }: { to: "/admin/assessments" | "/admin/assessments/new"; icon: React.ReactNode; title: string; description: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3 hover:border-primary/40 transition-colors">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <span>
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
    </Link>
  );
}

function HealthRow({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-background/60 px-3 py-2">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <p className="text-lg font-bold text-primary">{value}</p>
    </div>
  );
}

function isAssessmentActive(assessment: AssessmentSummary) {
  const now = Date.now();
  const start = assessment.startWindow ? new Date(assessment.startWindow).getTime() : Number.NEGATIVE_INFINITY;
  const end = assessment.endWindow ? new Date(assessment.endWindow).getTime() : Number.POSITIVE_INFINITY;
  return start <= now && now <= end;
}

function isAssessmentScheduled(assessment: AssessmentSummary) {
  return assessment.startWindow ? new Date(assessment.startWindow).getTime() > Date.now() : false;
}

function getAssessmentStatus(assessment: AssessmentSummary) {
  if (isAssessmentActive(assessment)) {
    return { label: "Active", className: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" };
  }
  if (isAssessmentScheduled(assessment)) {
    return { label: "Scheduled", className: "bg-sky-500/10 text-sky-400 border border-sky-500/20" };
  }
  if (assessment.endWindow && new Date(assessment.endWindow).getTime() < Date.now()) {
    return { label: "Closed", className: "bg-muted text-muted-foreground border border-border" };
  }
  return { label: "Open", className: "bg-primary/10 text-primary border border-primary/20" };
}
