import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { assessmentService } from "@/lib/api/assessment.service";
import { problemsService } from "@/lib/api/problems.service";
import { useState } from "react";
import type { AssessmentProblemItem } from "@/types";
import { Plus, Trash2, ArrowLeft, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_app/admin/assessments/new")({
  component: NewAssessmentPage,
});

function NewAssessmentPage() {
  const { role } = useAuthStore();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(60);
  const [startWindow, setStartWindow] = useState("");
  const [endWindow, setEndWindow] = useState("");
  const [problems, setProblems] = useState<AssessmentProblemItem[]>([]);
  const [problemSearch, setProblemSearch] = useState("");

  if (role !== "Admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold">Access Denied</h2>
        <Link to="/" className="text-primary hover:underline">Go Home</Link>
      </div>
    );
  }

  const { data: allProblems = [] } = useQuery({
    queryKey: ["problems"],
    queryFn: () => problemsService.list(),
  });

  const createMutation = useMutation({
    mutationFn: assessmentService.create,
    onSuccess: (data) => navigate({ to: "/admin/assessments/$id", params: { id: data.id } }),
  });

  const filteredProblems = allProblems.filter(
    p => !problems.find(ap => ap.problemId === p.id) &&
      p.title.toLowerCase().includes(problemSearch.toLowerCase())
  );

  const addProblem = (problemId: string) => {
    setProblems(prev => [...prev, { problemId, order: prev.length + 1, maxScore: 100 }]);
    setProblemSearch("");
  };

  const removeProblem = (problemId: string) => {
    setProblems(prev => prev.filter(p => p.problemId !== problemId).map((p, i) => ({ ...p, order: i + 1 })));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      title,
      description,
      timeLimitMinutes,
      startWindow: startWindow || undefined,
      endWindow: endWindow || undefined,
      problems,
    });
  };

  const getProblemTitle = (id: string) => allProblems.find(p => p.id === id)?.title ?? id;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/admin/assessments" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-foreground">New Assessment</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-foreground">Basic Info</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Title *</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Backend Developer Assessment"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="What will candidates be assessed on?"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Time Limit (minutes) *</label>
            <input
              required
              type="number"
              min={10}
              max={480}
              value={timeLimitMinutes}
              onChange={e => setTimeLimitMinutes(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Start Window (optional)</label>
              <input
                type="datetime-local"
                value={startWindow}
                onChange={e => setStartWindow(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">End Window (optional)</label>
              <input
                type="datetime-local"
                value={endWindow}
                onChange={e => setEndWindow(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
        </div>

        {/* Problems */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-foreground">Problems ({problems.length})</h2>

          {problems.length > 0 && (
            <div className="space-y-2">
              {problems.map((p, idx) => (
                <div key={p.problemId} className="flex items-center gap-3 rounded-lg bg-background border border-border px-3 py-2">
                  <span className="text-xs font-mono text-muted-foreground w-5">{idx + 1}.</span>
                  <span className="flex-1 text-sm text-foreground">{getProblemTitle(p.problemId)}</span>
                  <span className="text-xs text-muted-foreground">{p.maxScore}pts</span>
                  <button type="button" onClick={() => removeProblem(p.problemId)} className="text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <input
              value={problemSearch}
              onChange={e => setProblemSearch(e.target.value)}
              placeholder="Search problems to add..."
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {problemSearch && filteredProblems.length > 0 && (
              <div className="rounded-lg border border-border bg-background max-h-48 overflow-y-auto">
                {filteredProblems.slice(0, 8).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addProblem(p.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-accent transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    <span className="text-foreground">{p.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground capitalize">{p.difficulty === 1 ? "Easy" : p.difficulty === 2 ? "Medium" : "Hard"}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {createMutation.isError && (
          <p className="text-sm text-destructive">Failed to create assessment. Please try again.</p>
        )}

        <div className="flex gap-3">
          <Link to="/admin/assessments" className="flex-1 text-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending || !title || problems.length === 0}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createMutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</> : "Create Assessment"}
          </button>
        </div>
      </form>
    </div>
  );
}
