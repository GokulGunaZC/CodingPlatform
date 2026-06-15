import { useState, useEffect, useCallback, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { assessmentService } from "@/lib/api/assessment.service";
import { submissionsService } from "@/lib/api/submissions.service";
import { problemsService } from "@/lib/api/problems.service";
import { CodeEditor } from "@/components/common/CodeEditor";
import { SubmissionPipeline, PipelineStep } from "@/components/workspace/SubmissionPipeline";
import { ResultPanel } from "@/components/workspace/ResultPanel";
import { CountdownTimer } from "@/components/workspace/CountdownTimer";
import { useAuthStore } from "@/store/auth.store";
import { ProgrammingLanguage, SubmissionStatus } from "@/types";
import type { Problem } from "@/types";
import { DEFAULT_TEMPLATES } from "@/lib/constants/languageTemplates";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Send, Play, CheckCircle2, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", langId: ProgrammingLanguage.JavaScript },
  { id: "python",     label: "Python",     langId: ProgrammingLanguage.Python },
  { id: "cpp",        label: "C++",        langId: ProgrammingLanguage.Cpp },
  { id: "java",       label: "Java",       langId: ProgrammingLanguage.Java },
  { id: "csharp",     label: "C#",         langId: ProgrammingLanguage.CSharp },
] as const;

const DEFAULT_PIPELINE: PipelineStep[] = [
  { label: "Compilation",            status: "pending" },
  { label: "Running Sample Tests",   status: "pending" },
  { label: "Running Hidden Tests",   status: "pending" },
  { label: "Evaluating Performance", status: "pending" },
];

export const Route = createFileRoute("/_app/assessment/session/$sessionId")({
  component: AssessmentSessionPage,
});

function AssessmentSessionPage() {
  const { sessionId } = Route.useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [selectedProblemIdx, setSelectedProblemIdx] = useState(0);
  const [selectedLang, setSelectedLang] = useState<typeof LANGUAGES[number]>(LANGUAGES[0]);
  const [code, setCode] = useState<Record<string, string>>({});
  const [pipeline, setPipeline] = useState<PipelineStep[]>(DEFAULT_PIPELINE);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runOutput, setRunOutput] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [problemDetails, setProblemDetails] = useState<Record<string, Problem>>({});
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: session, isLoading } = useQuery({
    queryKey: ["assessment", "session", sessionId],
    queryFn: () => assessmentService.getSession(sessionId),
    refetchInterval: 30000,
  });

  // Reflect a server-side terminal status (Completed/Expired) in the UI.
  useEffect(() => {
    if (session && (session.status === "Completed" || session.status === "Expired")) {
      setFinished(true);
    }
  }, [session]);

  // Load problem details for all problems in the session
  useEffect(() => {
    if (!session) return;
    session.problems.forEach(async (p) => {
      if (problemDetails[p.problemId]) return;
      try {
        const detail = await problemsService.getById(p.problemId);
        setProblemDetails(prev => ({ ...prev, [p.problemId]: detail }));
      } catch { /* problem may not be accessible */ }
    });
  }, [session]);

  const currentProblem = session?.problems[selectedProblemIdx];
  const currentProblemDetail = currentProblem ? problemDetails[currentProblem.problemId] : null;
  const codeKey = currentProblem ? `${sessionId}-${currentProblem.problemId}-${selectedLang.id}` : "";
  const currentCode = code[codeKey] ?? DEFAULT_TEMPLATES[selectedLang.langId] ?? "";

  const handleCodeChange = (val: string) => {
    setCode(prev => ({ ...prev, [codeKey]: val }));
  };

  const handleExpired = useCallback(async () => {
    toast.error("Time's up! Your session has ended.", { duration: 6000 });
    try {
      await assessmentService.finishSession(sessionId);
    } catch { /* already expired server-side */ }
    setFinished(true);
  }, [sessionId]);

  const handleFinish = async () => {
    if (!confirm("Are you sure you want to submit and end the assessment? You cannot undo this.")) return;
    try {
      await assessmentService.finishSession(sessionId);
      setFinished(true);
      toast.success("Assessment submitted!");
    } catch {
      toast.error("Failed to submit. Please try again.");
    }
  };

  const runCode = async () => {
    if (!currentCode) return;
    setIsRunning(true);
    setRunOutput(null);
    try {
      const result = await submissionsService.runCode({
        code: currentCode,
        language: selectedLang.langId,
        customInput: currentProblemDetail?.sampleInput ?? "",
      });
      setRunOutput(result.output ?? result.stdout ?? JSON.stringify(result));
    } catch {
      setRunOutput("Error running code.");
    } finally {
      setIsRunning(false);
    }
  };

  const submitCode = async () => {
    if (!currentProblem || !user) return;
    setIsSubmitting(true);
    setSubmissionResult(null);
    setPipeline(DEFAULT_PIPELINE.map((s, i) => ({ ...s, status: i === 0 ? "running" : "pending" })));

    try {
      const sub = await submissionsService.create({
        userId: user.id,
        contestId: session?.assessmentId ?? "",
        problemId: currentProblem.problemId,
        language: selectedLang.langId,
        code: currentCode,
      });

      // Poll for result
      let attempts = 0;
      const poll = setInterval(async () => {
        attempts++;
        try {
          const result = await submissionsService.getResult(sub.id);
          const stepIdx = Math.min(Math.floor(attempts / 4), 3);
          setPipeline(prev => prev.map((s, i) => ({
            ...s,
            status: i < stepIdx ? "done" : i === stepIdx ? "running" : "pending",
          })));

          const done = result.status !== SubmissionStatus.Pending &&
            result.status !== SubmissionStatus.Queued &&
            result.status !== SubmissionStatus.Running;

          if (done || attempts > 30) {
            clearInterval(poll);
            setPipeline(prev => prev.map(s => ({ ...s, status: "done" })));
            setSubmissionResult(result);
            setIsSubmitting(false);

            // Record in AdminService (best-effort)
            const verdict = result.status === SubmissionStatus.Accepted ? "Accepted" :
              result.status === SubmissionStatus.WrongAnswer ? "WrongAnswer" :
              result.status === SubmissionStatus.TimeLimitExceeded ? "TLE" :
              result.status === SubmissionStatus.CompilationError ? "CompilationError" : "RuntimeError";
            try {
              const { default: apiClient } = await import("@/lib/api/axios.config");
              await apiClient.post("/api/assessment/submit", {
                sessionId,
                problemId: currentProblem.problemId,
                submissionId: sub.id,
                score: result.status === SubmissionStatus.Accepted ? currentProblem.maxScore : 0,
                verdict,
              });
            } catch { /* best-effort */ }
          }
        } catch { attempts++; }
      }, 2000);
      pollingRef.current = poll;
    } catch {
      toast.error("Submission failed.");
      setPipeline(DEFAULT_PIPELINE);
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md w-full text-center space-y-6 rounded-xl border border-border bg-card p-8">
          <CheckCircle2 className="h-16 w-16 mx-auto text-emerald-400" />
          <h2 className="text-2xl font-bold text-foreground">Assessment Completed!</h2>
          <p className="text-muted-foreground">Your submissions have been recorded. Results will be shared by the assessment organiser.</p>
          <button
            onClick={() => navigate({ to: "/" })}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
      {/* Top bar — locked navigation */}
      <div className="flex h-12 items-center justify-between border-b border-border bg-card px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
            {session.assessmentTitle}
          </span>
          <span className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            {session.problems.length} problem{session.problems.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {session.expiresAt && (
            <CountdownTimer expiresAt={session.expiresAt} onExpired={handleExpired} />
          )}
          <button
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Submit & End
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Problem selector sidebar */}
        <div className="w-48 flex-shrink-0 border-r border-border bg-card/50 overflow-y-auto">
          <div className="p-2 space-y-1">
            <p className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">Problems</p>
            {session.problems.map((p, idx) => (
              <button
                key={p.problemId}
                onClick={() => { setSelectedProblemIdx(idx); setSubmissionResult(null); setPipeline(DEFAULT_PIPELINE); }}
                className={`w-full text-left rounded-lg px-3 py-2 text-sm transition-colors ${
                  idx === selectedProblemIdx
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-accent"
                }`}
              >
                <span className="font-mono text-xs mr-2 text-muted-foreground">{idx + 1}.</span>
                {currentProblemDetail?.title ?? `Problem ${idx + 1}`}
                <span className="block text-xs text-muted-foreground mt-0.5">{p.maxScore}pts</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main workspace */}
        <div className="flex-1 overflow-hidden">
          <ResizablePanelGroup orientation="horizontal" className="h-full">
            {/* Problem description */}
            <ResizablePanel defaultSize={35} minSize={20}>
              <div className="h-full overflow-y-auto p-4">
                {currentProblemDetail ? (
                  <div className="prose prose-sm prose-invert max-w-none space-y-4">
                    <h2 className="text-lg font-bold text-foreground">{currentProblemDetail.title}</h2>
                    <ReactMarkdown>{currentProblemDetail.description}</ReactMarkdown>
                    {currentProblemDetail.inputFormat && (
                      <div>
                        <h4 className="font-semibold text-foreground">Input Format</h4>
                        <ReactMarkdown>{currentProblemDetail.inputFormat}</ReactMarkdown>
                      </div>
                    )}
                    {currentProblemDetail.outputFormat && (
                      <div>
                        <h4 className="font-semibold text-foreground">Output Format</h4>
                        <ReactMarkdown>{currentProblemDetail.outputFormat}</ReactMarkdown>
                      </div>
                    )}
                    {currentProblemDetail.sampleInput && (
                      <div>
                        <h4 className="font-semibold text-foreground">Sample Input</h4>
                        <pre className="rounded bg-muted p-3 text-xs overflow-x-auto">{currentProblemDetail.sampleInput}</pre>
                      </div>
                    )}
                    {currentProblemDetail.sampleOutput && (
                      <div>
                        <h4 className="font-semibold text-foreground">Sample Output</h4>
                        <pre className="rounded bg-muted p-3 text-xs overflow-x-auto">{currentProblemDetail.sampleOutput}</pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <p className="text-sm">Loading problem...</p>
                  </div>
                )}
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Editor + controls */}
            <ResizablePanel defaultSize={40} minSize={25}>
              <div className="flex flex-col h-full">
                {/* Language selector + actions */}
                <div className="flex items-center gap-2 border-b border-border px-3 py-2 flex-shrink-0">
                  <select
                    value={selectedLang.id}
                    onChange={e => setSelectedLang(LANGUAGES.find(l => l.id === e.target.value) ?? LANGUAGES[0])}
                    className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none"
                  >
                    {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </select>
                  <div className="flex-1" />
                  <button
                    onClick={runCode}
                    disabled={isRunning || isSubmitting}
                    className="inline-flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
                  >
                    {isRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    Run
                  </button>
                  <button
                    onClick={submitCode}
                    disabled={isSubmitting || isRunning}
                    className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    Submit
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <CodeEditor
                    value={currentCode}
                    onChange={handleCodeChange}
                    language={selectedLang.id}
                    onSubmit={submitCode}
                  />
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Result / pipeline panel */}
            <ResizablePanel defaultSize={25} minSize={20}>
              <div className="h-full overflow-y-auto">
                {isSubmitting ? (
                  <SubmissionPipeline steps={pipeline} />
                ) : submissionResult ? (
                  <ResultPanel
                    status={submissionResult.status}
                    executionTime={submissionResult.executionTime}
                    memoryUsed={submissionResult.memoryUsed}
                    errorMessage={submissionResult.errorMessage}
                    testCaseResults={submissionResult.testCaseResults}
                    mode="submit"
                  />
                ) : runOutput !== null ? (
                  <div className="p-4 space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Run Output</p>
                    <pre className="rounded bg-muted p-3 text-xs text-foreground overflow-x-auto whitespace-pre-wrap">{runOutput}</pre>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2 p-4 text-center">
                    <Send className="h-8 w-8 opacity-30" />
                    <p className="text-sm">Submit your code to see results here.</p>
                  </div>
                )}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </div>
  );
}
