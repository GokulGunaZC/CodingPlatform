import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { assessmentService } from "@/lib/api/assessment.service";
import { ClipboardList, Plus, Clock, Users, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_app/admin/assessments/")({
  component: AssessmentsListPage,
});

function AssessmentsListPage() {
  const { role } = useAuthStore();
  if (role !== "Admin") return <AccessDenied />;

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ["admin", "assessments"],
    queryFn: assessmentService.getAll,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Assessments</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{assessments.length} total</p>
        </div>
        <Link
          to="/admin/assessments/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" /> New Assessment
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 rounded-xl bg-card/50 animate-pulse" />)}
        </div>
      ) : assessments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground">No assessments yet.</p>
          <Link to="/admin/assessments/new" className="mt-3 inline-block text-sm text-primary hover:underline">
            Create your first assessment
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {assessments.map(a => (
            <Link
              key={a.id}
              to="/admin/assessments/$id"
              params={{ id: a.id }}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">{a.title}</p>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{a.description}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{a.timeLimitMinutes} min</span>
                  <span>{a.totalProblems} problem{a.totalProblems !== 1 ? "s" : ""}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{a.totalInvites} invited</span>
                  <span>{a.totalSessions} completed</span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors ml-4 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <h2 className="text-2xl font-bold text-foreground">Access Denied</h2>
      <p className="text-muted-foreground">Admin privileges required.</p>
      <Link to="/" className="text-primary hover:underline">Go Home</Link>
    </div>
  );
}
