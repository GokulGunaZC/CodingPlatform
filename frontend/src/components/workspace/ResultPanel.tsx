import { CheckCircle2, XCircle, Clock, MemoryStick, AlertCircle, Terminal, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SubmissionStatus } from "@/types";

interface TestCaseResult {
  testCaseId?: string;
  passed: boolean;
  input?: string;
  output?: string;
  expectedOutput?: string;
}

interface ResultPanelProps {
  status: SubmissionStatus;
  executionTime?: number;
  memoryUsed?: number;
  errorMessage?: string;
  testCaseResults?: TestCaseResult[];
  runOutput?: string;
  mode: "submit" | "run";
}

function DiffView({ expected, actual }: { expected: string; actual: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 mt-2">
      <div>
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Expected</div>
        <pre className="rounded-lg bg-easy/5 border border-easy/20 px-3 py-2 text-xs font-mono text-easy whitespace-pre-wrap break-all">
          {expected || "(empty)"}
        </pre>
      </div>
      <div>
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Your Output</div>
        <pre className={cn(
          "rounded-lg border px-3 py-2 text-xs font-mono whitespace-pre-wrap break-all",
          actual === expected
            ? "bg-easy/5 border-easy/20 text-easy"
            : "bg-destructive/5 border-destructive/20 text-destructive"
        )}>
          {actual || "(empty)"}
        </pre>
      </div>
    </div>
  );
}

const statusConfig: Record<number, { label: string; color: string; bg: string; icon: React.FC<any> }> = {
  [SubmissionStatus.Accepted]: {
    label: "Accepted",
    color: "text-easy",
    bg: "bg-easy/10 border-easy/30",
    icon: CheckCircle2,
  },
  [SubmissionStatus.WrongAnswer]: {
    label: "Wrong Answer",
    color: "text-destructive",
    bg: "bg-destructive/10 border-destructive/30",
    icon: XCircle,
  },
  [SubmissionStatus.TimeLimitExceeded]: {
    label: "Time Limit Exceeded",
    color: "text-medium",
    bg: "bg-medium/10 border-medium/30",
    icon: Clock,
  },
  [SubmissionStatus.MemoryLimitExceeded]: {
    label: "Memory Limit Exceeded",
    color: "text-purple-400",
    bg: "bg-purple-400/10 border-purple-400/30",
    icon: MemoryStick,
  },
  [SubmissionStatus.CompilationError]: {
    label: "Compilation Error",
    color: "text-orange-400",
    bg: "bg-orange-400/10 border-orange-400/30",
    icon: AlertCircle,
  },
  [SubmissionStatus.RuntimeError]: {
    label: "Runtime Error",
    color: "text-red-400",
    bg: "bg-red-400/10 border-red-400/30",
    icon: AlertCircle,
  },
  [SubmissionStatus.Pending]: {
    label: "Pending",
    color: "text-muted-foreground",
    bg: "bg-muted/10 border-muted/30",
    icon: Clock,
  },
};

export function ResultPanel({ status, executionTime, memoryUsed, errorMessage, testCaseResults, runOutput, mode }: ResultPanelProps) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const cfg = statusConfig[status] ?? statusConfig[SubmissionStatus.Pending];
  const Icon = cfg.icon;
  const passed = testCaseResults?.filter(t => t.passed).length ?? 0;
  const total = testCaseResults?.length ?? 0;

  if (mode === "run") {
    return (
      <div className="animate-fade-in-up space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Terminal className="h-3.5 w-3.5" />
          Console Output
        </div>
        <pre className="rounded-lg bg-background/60 border border-border/50 px-3 py-3 text-xs font-mono text-foreground whitespace-pre-wrap min-h-[60px]">
          {runOutput || "(no output)"}
        </pre>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-3">
      {/* Status banner */}
      <div className={cn("flex items-center justify-between rounded-xl border p-3.5", cfg.bg)}>
        <div className="flex items-center gap-2.5">
          <Icon className={cn("h-5 w-5", cfg.color)} />
          <span className={cn("font-bold text-[15px]", cfg.color, status === SubmissionStatus.Accepted && "animate-celebrate")}>
            {cfg.label}
          </span>
        </div>
        {status === SubmissionStatus.Accepted && total > 0 && (
          <span className="text-xs text-easy font-mono">{passed}/{total} tests passed</span>
        )}
      </div>

      {/* Performance metrics */}
      {status === SubmissionStatus.Accepted && (executionTime != null || memoryUsed != null) && (
        <div className="grid grid-cols-2 gap-2">
          {executionTime != null && (
            <div className="rounded-lg border border-border/50 bg-card/60 p-3 text-center">
              <div className="text-lg font-bold font-mono text-foreground">{executionTime}<span className="text-xs text-muted-foreground ml-0.5">ms</span></div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Runtime</div>
            </div>
          )}
          {memoryUsed != null && (
            <div className="rounded-lg border border-border/50 bg-card/60 p-3 text-center">
              <div className="text-lg font-bold font-mono text-foreground">{memoryUsed}<span className="text-xs text-muted-foreground ml-0.5">MB</span></div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Memory</div>
            </div>
          )}
        </div>
      )}

      {/* Error message */}
      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-destructive/70">Error Details</div>
          <pre className="text-xs text-destructive font-mono whitespace-pre-wrap">{errorMessage}</pre>
        </div>
      )}

      {/* Test case results */}
      {testCaseResults && testCaseResults.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Test Cases ({passed}/{total} passed)
          </div>
          {testCaseResults.map((tc, i) => (
            <div key={i} className={cn(
              "rounded-lg border overflow-hidden",
              tc.passed ? "border-easy/20 bg-easy/5" : "border-destructive/20 bg-destructive/5"
            )}>
              <button
                className="flex w-full items-center justify-between px-3 py-2 text-left"
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <div className="flex items-center gap-2">
                  {tc.passed
                    ? <CheckCircle2 className="h-3.5 w-3.5 text-easy" />
                    : <XCircle className="h-3.5 w-3.5 text-destructive" />}
                  <span className={cn("text-xs font-medium", tc.passed ? "text-easy" : "text-destructive")}>
                    Case {i + 1}
                  </span>
                </div>
                {expanded === i ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
              </button>
              {expanded === i && !tc.passed && tc.expectedOutput != null && tc.output != null && (
                <div className="border-t border-border/30 px-3 pb-3">
                  <DiffView expected={tc.expectedOutput} actual={tc.output} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
