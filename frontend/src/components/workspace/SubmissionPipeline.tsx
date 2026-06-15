import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type PipelineStepStatus = "pending" | "running" | "done" | "failed";

export interface PipelineStep {
  label: string;
  status: PipelineStepStatus;
}

interface Props {
  steps: PipelineStep[];
  overallStatus?: "running" | "accepted" | "failed" | null;
}

const stepIcon = (status: PipelineStepStatus) => {
  if (status === "done") return <CheckCircle2 className="h-4 w-4 text-easy shrink-0" />;
  if (status === "running") return <Loader2 className="h-4 w-4 text-primary shrink-0 animate-spin" />;
  if (status === "failed") return <XCircle className="h-4 w-4 text-destructive shrink-0" />;
  return <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />;
};

const stepLabel = (status: PipelineStepStatus) => {
  if (status === "done") return "pipeline-step-done";
  if (status === "running") return "pipeline-step-active";
  if (status === "failed") return "text-destructive";
  return "pipeline-step-pending";
};

export function SubmissionPipeline({ steps, overallStatus }: Props) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-4 animate-fade-in-up">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Execution Pipeline
        </span>
        {overallStatus === "running" && (
          <span className="flex items-center gap-1.5 text-xs text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
            Running…
          </span>
        )}
        {overallStatus === "accepted" && (
          <span className="text-xs font-semibold text-easy animate-celebrate">
            ✓ Accepted
          </span>
        )}
        {overallStatus === "failed" && (
          <span className="text-xs font-semibold text-destructive">
            ✗ Failed
          </span>
        )}
      </div>
      <ol className="space-y-2.5">
        {steps.map((step, i) => (
          <li key={i} className="flex items-center gap-3">
            {stepIcon(step.status)}
            <span className={cn("text-sm font-medium", stepLabel(step.status))}>
              {step.label}
            </span>
            {step.status === "done" && (
              <span className="ml-auto text-[11px] text-easy font-mono">✓</span>
            )}
            {step.status === "running" && (
              <span className="ml-auto text-[11px] text-primary font-mono animate-pulse">⏳</span>
            )}
            {step.status === "failed" && (
              <span className="ml-auto text-[11px] text-destructive font-mono">✗</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
