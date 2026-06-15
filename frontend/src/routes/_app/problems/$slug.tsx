import { useState, useEffect, useRef, useCallback } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft, Play, Send, Terminal, ChevronRight,
  CheckCircle2, Clock, Save, RotateCcw, Keyboard,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { problemsService } from "@/lib/api/problems.service";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { CodeEditor } from "@/components/common/CodeEditor";
import { DifficultyLevel, ProgrammingLanguage, SubmissionStatus } from "@/types";
import { submissionsService } from "@/lib/api/submissions.service";
import { DEFAULT_TEMPLATES, LANG_TO_ID } from "@/lib/constants/languageTemplates";
import { useAuthStore } from "@/store/auth.store";
import { SubmissionPipeline, PipelineStep } from "@/components/workspace/SubmissionPipeline";
import { ResultPanel } from "@/components/workspace/ResultPanel";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", langId: 5 },
  { id: "python", label: "Python", langId: 2 },
  { id: "cpp", label: "C++", langId: 4 },
  { id: "java", label: "Java", langId: 3 },
  { id: "csharp", label: "C#", langId: 1 },
] as const;

const LANG_PL_MAP: Record<string, ProgrammingLanguage> = {
  javascript: ProgrammingLanguage.JavaScript,
  python: ProgrammingLanguage.Python,
  cpp: ProgrammingLanguage.Cpp,
  java: ProgrammingLanguage.Java,
  csharp: ProgrammingLanguage.CSharp,
};

const LANG_ID_MAP: Record<number, string> = { 1: "csharp", 2: "python", 3: "java", 4: "cpp", 5: "javascript" };

const STATUS_LABEL: Record<number, string> = {
  3: "Accepted", 4: "Wrong Answer", 5: "Time Limit Exceeded",
  6: "Memory Limit Exceeded", 7: "Compilation Error", 8: "Runtime Error",
};

const STATUS_COLOR: Record<number, string> = {
  3: "text-easy bg-easy/10",
  4: "text-destructive bg-destructive/10",
  5: "text-medium bg-medium/10",
  6: "text-purple-400 bg-purple-400/10",
  7: "text-orange-400 bg-orange-400/10",
  8: "text-red-400 bg-red-400/10",
};

const DEFAULT_PIPELINE: PipelineStep[] = [
  { label: "Compilation", status: "pending" },
  { label: "Running Sample Tests", status: "pending" },
  { label: "Running Hidden Tests", status: "pending" },
  { label: "Evaluating Performance", status: "pending" },
];

export const Route = createFileRoute("/_app/problems/$slug")({
  loader: async ({ params }) => {
    try {
      const problem = await problemsService.getById(params.slug);
      return { problem };
    } catch {
      throw notFound();
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.problem.title ?? "Problem"} — codearena` },
      { name: "description", content: loaderData?.problem.description.slice(0, 150) ?? "" },
    ],
  }),
  component: ProblemDetail,
  notFoundComponent: () => (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Problem not found</h1>
      <Link to="/problems" className="mt-4 inline-block text-primary hover:underline">
        Back to problems
      </Link>
    </div>
  ),
});

function ProblemDetail() {
  const { problem } = Route.useLoaderData() as { problem: any };
  const { isAuthenticated, user } = useAuthStore();

  const [lang, setLang] = useState<string>("javascript");
  const [code, setCode] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [runOutput, setRunOutput] = useState("");
  const [templates, setTemplates] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>(DEFAULT_PIPELINE);
  const [pipelineOverall, setPipelineOverall] = useState<"running" | "accepted" | "failed" | null>(null);
  const [lastResult, setLastResult] = useState<any | null>(null);
  const [submissionResult, setSubmissionResult] = useState<any | null>(null);
  const [rightTab, setRightTab] = useState<"testcase" | "result">("testcase");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const autosaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Resizable 3-pane layout (widths in %)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [leftWidth, setLeftWidth] = useState(34);
  const [rightWidth, setRightWidth] = useState(26);

  const startDrag = useCallback(
    (divider: "left" | "right") => (e: React.PointerEvent) => {
      e.preventDefault();
      const container = containerRef.current;
      if (!container) return;
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

      const onMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const pct = ((ev.clientX - rect.left) / rect.width) * 100;
        if (divider === "left") {
          const next = Math.min(55, Math.max(18, pct));
          setLeftWidth(next);
        } else {
          const next = Math.min(48, Math.max(14, 100 - pct));
          setRightWidth(next);
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    []
  );

  const centerWidth = Math.max(20, 100 - leftWidth - rightWidth);

  // Autosave
  useEffect(() => {
    if (!code) return;
    if (autosaveRef.current) clearTimeout(autosaveRef.current);
    autosaveRef.current = setTimeout(() => {
      const key = `code_draft_${problem.id}_${lang}`;
      localStorage.setItem(key, code);
      setSavedAt(new Date());
    }, 2000);
    return () => { if (autosaveRef.current) clearTimeout(autosaveRef.current); };
  }, [code, lang, problem.id]);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const data = await problemsService.getTemplates(problem.id);
        setTemplates(data);
        const saved = localStorage.getItem(`code_draft_${problem.id}_javascript`);
        if (saved) {
          setCode(saved);
        } else {
          const tmpl = data.find((t: any) => t.language === LANG_TO_ID["javascript"]);
          setCode(tmpl?.templateCode || DEFAULT_TEMPLATES[LANG_TO_ID["javascript"]] || "");
        }
      } catch {
        setCode(DEFAULT_TEMPLATES[LANG_TO_ID["javascript"]] || "");
      }
    };
    loadTemplates();
  }, [problem.id]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    submissionsService.getByProblem(problem.id, user.id)
      .then(setSubmissions)
      .catch(() => { });
  }, [problem.id, isAuthenticated, user]);

  const handleLangChange = (v: string) => {
    setLang(v);
    const saved = localStorage.getItem(`code_draft_${problem.id}_${v}`);
    if (saved) { setCode(saved); return; }
    const langId = LANG_TO_ID[v];
    const template = templates.find((t: any) => t.language === langId);
    setCode(template?.templateCode || DEFAULT_TEMPLATES[langId] || "");
  };

  const animatePipeline = useCallback(async (success: boolean) => {
    const steps: Array<PipelineStep["status"][]> = [
      ["running", "pending", "pending", "pending"],
      ["done", "running", "pending", "pending"],
      ["done", "done", "running", "pending"],
      ["done", "done", success ? "done" : "failed", "running"],
      ["done", "done", success ? "done" : "failed", success ? "done" : "failed"],
    ];

    setPipelineOverall("running");
    for (const s of steps) {
      await new Promise(r => setTimeout(r, 600));
      setPipelineSteps(DEFAULT_PIPELINE.map((step, i) => ({ ...step, status: s[i] })));
    }
    await new Promise(r => setTimeout(r, 300));
    setPipelineOverall(success ? "accepted" : "failed");
  }, []);

  const handleSubmit = async () => {
    if (!isAuthenticated || !user) {
      toast.error("Please sign in to submit your code.");
      return;
    }
    if (!code.trim()) {
      toast.error("Please write some code before submitting.");
      return;
    }

    setIsSubmitting(true);
    setRightTab("result");
    setPipelineSteps(DEFAULT_PIPELINE);
    setPipelineOverall("running");
    setLastResult(null);
    setSubmissionResult(null);

    try {
      const { id: submissionId } = await submissionsService.create({
        userId: user.id,
        contestId: "",
        problemId: problem.id,
        language: LANG_PL_MAP[lang],
        code,
      });
      console.log("Submission created:", submissionId);

      // Poll for result
      let result = null;
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds max wait
      const terminalStatuses = [
        SubmissionStatus.Accepted,
        SubmissionStatus.WrongAnswer,
        SubmissionStatus.TimeLimitExceeded,
        SubmissionStatus.MemoryLimitExceeded,
        SubmissionStatus.CompilationError,
        SubmissionStatus.RuntimeError,
        SubmissionStatus.PlagiarismDetected,
      ];

      while (attempts < maxAttempts) {
        await new Promise(r => setTimeout(r, 1000));
        result = await submissionsService.getResult(submissionId);
        if (terminalStatuses.includes(result.status)) break;
        attempts++;
      }

      const isSuccess = result?.status === SubmissionStatus.Accepted;
      await animatePipeline(isSuccess);

      if (isSuccess) {
        toast.success("Accepted! Great job! 🎉");
      } else {
        toast.error(`${result?.status === SubmissionStatus.WrongAnswer ? "Wrong Answer" : "Submission failed"}`);
      }

      setSubmissionResult(result);

      const updated = await submissionsService.getByProblem(problem.id, user.id);
      setSubmissions(updated);
      if (updated[0]) setLastResult(updated[0]);
    } catch (err: any) {
      console.error("Submission error:", err);
      await animatePipeline(false);
      toast.error(err?.response?.data?.message || err?.message || "Submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRun = async () => {
    if (!code.trim()) { toast.error("Please write some code before running."); return; }

    setIsRunning(true);
    setRunOutput("");
    setRightTab("result");

    try {
      const result = await submissionsService.runCode({
        code,
        language: LANGUAGES.find(l => l.id === lang)?.langId ?? 5,
        customInput,
      });
      setRunOutput(result.error ? `Error: ${result.error}` : `${result.output}\n\nExecution Time: ${result.executionTime}ms`);
    } catch {
      setRunOutput("Error: Failed to execute code");
    } finally {
      setIsRunning(false);
    }
  };

  const diffLabel = problem.difficulty === DifficultyLevel.Easy ? "Easy"
    : problem.difficulty === DifficultyLevel.Medium ? "Medium" : "Hard";

  // Parse tags if they come as JSON string
  const parsedTags = Array.isArray(problem.tags)
    ? problem.tags
    : typeof problem.tags === 'string'
      ? JSON.parse(problem.tags || '[]')
      : [];

  return (
    <div
      ref={containerRef}
      className="flex w-full overflow-hidden"
      style={{ height: "100%" }}
    >
      {/* LEFT PANEL — Problem */}
      <div style={{ width: `${leftWidth}%` }} className="h-full shrink-0">
        <div className="flex h-full flex-col overflow-hidden bg-card/40 border-r border-border/60">
            {/* Problem nav bar */}
            <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-background/40 px-3 py-2 shrink-0">
              <Button asChild variant="ghost" size="sm" className="h-7 gap-1 text-[12px]">
                <Link to="/problems">
                  <ArrowLeft className="h-3.5 w-3.5" /> Problems
                </Link>
              </Button>
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ChevronRight className="h-3 w-3" />
                <span className="truncate max-w-[160px] text-foreground font-medium">{problem.title}</span>
              </div>
            </div>

            <Tabs defaultValue="description" className="flex flex-1 flex-col overflow-hidden">
              <TabsList className="mx-3 mt-2.5 w-fit shrink-0 h-8">
                <TabsTrigger value="description" className="text-xs h-7">Description</TabsTrigger>
                <TabsTrigger value="submissions" className="text-xs h-7">
                  Submissions
                  {submissions.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[10px]">{submissions.length}</span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="flex-1 overflow-y-auto px-4 pb-8 pt-3 space-y-4">
                {/* Title + meta */}
                <div>
                  <h1 className="text-lg font-bold tracking-tight leading-tight">
                    {problem.id}. {problem.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <DifficultyBadge difficulty={diffLabel as any} />
                    <span className="text-muted-foreground/50">·</span>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {problem.timeLimit}ms
                    </span>
                    <span className="text-muted-foreground/50">·</span>
                    <span className="text-muted-foreground">{problem.memoryLimit}MB</span>
                  </div>
                  {parsedTags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {parsedTags.map((t: string) => (
                        <span key={t} className="rounded-full bg-accent/60 px-2 py-0.5 text-[11px] text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="prose prose-sm prose-invert max-w-none text-[13px] leading-relaxed text-foreground/85
                  [&_code]:rounded [&_code]:bg-accent/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-foreground
                  [&_strong]:text-foreground [&_strong]:font-semibold
                  [&_pre]:rounded-lg [&_pre]:bg-background [&_pre]:border [&_pre]:border-border/50 [&_pre]:p-3 [&_pre]:overflow-x-auto
                  [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-4
                  [&_ul]:space-y-1 [&_li]:text-[13px]">
                  <ReactMarkdown>{problem.description}</ReactMarkdown>
                </div>

                {/* Constraints */}
                {problem.constraints && (
                  <div className="rounded-lg border border-border/50 bg-background/50 p-3">
                    <h3 className="text-xs font-semibold text-foreground mb-2">Constraints</h3>
                    <div className="prose prose-sm prose-invert max-w-none text-[12px] leading-relaxed text-foreground/75 whitespace-pre-line">
                      {problem.constraints}
                    </div>
                  </div>
                )}

                {/* Input Format */}
                {problem.inputFormat && (
                  <div className="rounded-lg border border-border/50 bg-background/50 p-3">
                    <h3 className="text-xs font-semibold text-foreground mb-2">Input Format</h3>
                    <div className="prose prose-sm prose-invert max-w-none text-[12px] leading-relaxed text-foreground/75 whitespace-pre-line">
                      {problem.inputFormat}
                    </div>
                  </div>
                )}

                {/* Output Format */}
                {problem.outputFormat && (
                  <div className="rounded-lg border border-border/50 bg-background/50 p-3">
                    <h3 className="text-xs font-semibold text-foreground mb-2">Output Format</h3>
                    <div className="prose prose-sm prose-invert max-w-none text-[12px] leading-relaxed text-foreground/75 whitespace-pre-line">
                      {problem.outputFormat}
                    </div>
                  </div>
                )}

                {/* Sample Input/Output */}
                {(problem.sampleInput || problem.sampleOutput) && (
                  <div className="rounded-lg border border-border/50 bg-background/50 p-3">
                    <h3 className="text-xs font-semibold text-foreground mb-2">Sample</h3>
                    {problem.sampleInput && (
                      <div className="mb-2">
                        <div className="text-[11px] font-medium text-muted-foreground mb-1">Input:</div>
                        <pre className="rounded bg-accent/30 p-2 text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre-wrap">
                          {problem.sampleInput}
                        </pre>
                      </div>
                    )}
                    {problem.sampleOutput && (
                      <div>
                        <div className="text-[11px] font-medium text-muted-foreground mb-1">Output:</div>
                        <pre className="rounded bg-accent/30 p-2 text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre-wrap">
                          {problem.sampleOutput}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="submissions" className="flex-1 overflow-y-auto px-4 pb-6 pt-3">
                {!isAuthenticated ? (
                  <div className="rounded-xl border border-dashed border-border/60 p-6 text-center">
                    <p className="text-sm text-muted-foreground">Sign in to see your submissions.</p>
                    <Button asChild size="sm" className="mt-3">
                      <Link to="/login">Sign in</Link>
                    </Button>
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/60 p-6 text-center">
                    <p className="text-sm text-muted-foreground">No submissions yet.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {submissions.map((sub: any) => (
                      <div key={sub.id} className="rounded-lg border border-border/50 bg-card/60 p-3 hover:bg-accent/20 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {sub.status === 3
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-easy" />
                              : <span className={cn("h-2 w-2 rounded-full", sub.status === 4 ? "bg-destructive" : "bg-muted-foreground")} />
                            }
                            <span className={cn("text-[11px] font-semibold px-1.5 py-0.5 rounded", STATUS_COLOR[sub.status] ?? "text-muted-foreground bg-muted/20")}>
                              {STATUS_LABEL[sub.status] ?? "Pending"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {sub.executionTime && (
                              <span className="text-[11px] font-mono text-muted-foreground">{sub.executionTime}ms</span>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-[11px]"
                              onClick={() => {
                                setLang(LANG_ID_MAP[sub.language] || "javascript");
                                setCode(sub.code);
                              }}
                            >
                              View
                            </Button>
                          </div>
                        </div>
                        <div className="mt-1 text-[10px] text-muted-foreground/60">
                          {new Date(sub.submittedAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
        </div>
      </div>

      {/* DIVIDER 1 */}
      <div
        onPointerDown={startDrag("left")}
        className="group relative w-1 shrink-0 cursor-col-resize bg-border/40 hover:bg-primary/50 transition-colors"
      >
        <div className="absolute inset-y-0 -left-1.5 -right-1.5" />
      </div>

      {/* CENTER PANEL — Editor */}
      <div style={{ width: `${centerWidth}%` }} className="h-full flex-1 min-w-0">
        <div className="flex h-full flex-col bg-[#0D1117]">
            {/* Editor top bar */}
            <div className="flex items-center justify-between gap-2 border-b border-border/40 bg-[#0D1117] px-3 py-2 shrink-0">
              <Select value={lang} onValueChange={handleLangChange}>
                <SelectTrigger className="h-7 w-[130px] border-border/50 bg-accent/30 text-[12px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.id} value={l.id} className="text-xs">{l.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex items-center gap-1.5">
                {savedAt && (
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground/50">
                    <Save className="h-3 w-3" />
                    Saved
                  </span>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRun}
                  disabled={isRunning || isSubmitting}
                  className="h-7 gap-1 border-border/50 bg-accent/30 px-3 text-[12px] hover:bg-accent/60"
                >
                  <Play className="h-3 w-3" />
                  {isRunning ? "Running…" : "Run"}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={isSubmitting || isRunning}
                  className="h-7 gap-1 px-3 text-[12px] glow-primary"
                >
                  <Send className="h-3 w-3" />
                  {isSubmitting ? "Submitting…" : "Submit"}
                </Button>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 overflow-hidden">
              <CodeEditor
                language={lang}
                value={code}
                onChange={setCode}
                onRun={handleRun}
                onSubmit={handleSubmit}
              />
            </div>
        </div>
      </div>

      {/* DIVIDER 2 */}
      <div
        onPointerDown={startDrag("right")}
        className="group relative w-1 shrink-0 cursor-col-resize bg-border/40 hover:bg-primary/50 transition-colors"
      >
        <div className="absolute inset-y-0 -left-1.5 -right-1.5" />
      </div>

      {/* RIGHT PANEL — Test / Results */}
      <div style={{ width: `${rightWidth}%` }} className="h-full shrink-0">
        <div className="flex h-full flex-col overflow-hidden bg-card/30 border-l border-border/60">
            {/* Right panel tabs */}
            <div className="flex items-center border-b border-border/50 bg-background/30 px-2 py-2 shrink-0 gap-1">
              <button
                onClick={() => setRightTab("testcase")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-all",
                  rightTab === "testcase"
                    ? "bg-accent/70 text-foreground"
                    : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                )}
              >
                <Terminal className="h-3.5 w-3.5" />
                Test
              </button>
              <button
                onClick={() => setRightTab("result")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-all",
                  rightTab === "result"
                    ? "bg-accent/70 text-foreground"
                    : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Result
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {rightTab === "testcase" ? (
                <>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Custom Input</label>
                    <Textarea
                      placeholder="Enter test input…"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      className="mt-1.5 min-h-[80px] bg-background/50 border-border/50 font-mono text-xs resize-none"
                    />
                  </div>
                  <Button
                    className="w-full h-8 text-[12px] gap-1.5"
                    variant="outline"
                    onClick={handleRun}
                    disabled={isRunning || isSubmitting}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {isRunning ? "Running…" : "Run Code"}
                  </Button>
                  <div className="pt-1 border-t border-border/40 mt-2">
                    <div className="text-[11px] text-muted-foreground/60 flex items-center gap-1.5">
                      <Keyboard className="h-3 w-3" />
                      <span>Ctrl+Enter to run · Ctrl+Shift+Enter to submit</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Pipeline or result */}
                  {isSubmitting || pipelineOverall === "running" ? (
                    <SubmissionPipeline steps={pipelineSteps} overallStatus={pipelineOverall} />
                  ) : pipelineOverall && submissionResult ? (
                    <>
                      <SubmissionPipeline steps={pipelineSteps} overallStatus={pipelineOverall} />
                      <ResultPanel
                        status={submissionResult.status}
                        executionTime={submissionResult.executionTime}
                        memoryUsed={submissionResult.memoryUsed}
                        errorMessage={submissionResult.errorMessage}
                        testCaseResults={submissionResult.testCaseResults}
                        mode="submit"
                      />
                    </>
                  ) : pipelineOverall && !submissionResult ? (
                    <SubmissionPipeline steps={pipelineSteps} overallStatus={pipelineOverall} />
                  ) : isRunning ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground p-2">
                      <span className="h-3 w-3 rounded-full bg-primary animate-ping" />
                      Executing…
                    </div>
                  ) : runOutput ? (
                    <ResultPanel
                      status={SubmissionStatus.Pending}
                      runOutput={runOutput}
                      mode="run"
                    />
                  ) : (
                    <div className="rounded-xl border border-dashed border-border/50 p-6 text-center">
                      <Terminal className="mx-auto h-8 w-8 text-muted-foreground/25 mb-2" />
                      <p className="text-xs text-muted-foreground">Run or submit your code to see results here.</p>
                    </div>
                  )}
                </>
              )}
            </div>
        </div>
      </div>
    </div>
  );
}

