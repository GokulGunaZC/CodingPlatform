import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { assessmentService } from "@/lib/api/assessment.service";
import { Loader2, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import type { TokenValidation } from "@/types";

type JoinSearch = { token: string };

export const Route = createFileRoute("/_app/assessment/join")({
  validateSearch: (s: Record<string, unknown>): JoinSearch => ({
    token: String(s.token ?? ""),
  }),
  component: JoinAssessmentPage,
});

function JoinAssessmentPage() {
  const { token } = Route.useSearch();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [validation, setValidation] = useState<TokenValidation | null>(null);
  const [validating, setValidating] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("No invite token provided.");
      setValidating(false);
      return;
    }
    assessmentService.validateToken(token)
      .then(v => setValidation(v))
      .catch(() => setValidation({ valid: false, message: "Invalid or expired token." }))
      .finally(() => setValidating(false));
  }, [token]);

  const handleStart = async () => {
    if (!isAuthenticated) {
      navigate({ to: "/login", search: { redirect: `/assessment/join?token=${token}` } as any });
      return;
    }
    setStarting(true);
    setError(null);
    try {
      // The backend resumes an in-progress session automatically, or creates a new one.
      const session = await assessmentService.startSession(token);
      navigate({ to: "/assessment/session/$sessionId", params: { sessionId: session.sessionId } });
    } catch (e: any) {
      const data = e?.response?.data;
      const message = typeof data === "string"
        ? data
        : data?.message ?? "Failed to start session. The token may already be used.";
      setError(message);
      setStarting(false);
    }
  };

  if (validating) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!validation?.valid) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-4 rounded-xl border border-destructive/30 bg-card p-8">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
          <h2 className="text-xl font-bold text-foreground">Invalid Invite</h2>
          <p className="text-sm text-muted-foreground">{validation?.message ?? "This invite link is invalid or has expired."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md w-full space-y-6 rounded-xl border border-border bg-card p-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <CheckCircle2 className="h-12 w-12 mx-auto text-emerald-400" />
          <h2 className="text-xl font-bold text-foreground">You're Invited</h2>
          <p className="text-sm text-muted-foreground">You have been invited to take a coding assessment.</p>
        </div>

        {/* Assessment info */}
        <div className="rounded-lg bg-background border border-border p-4 space-y-3">
          <p className="font-semibold text-foreground text-lg">{validation.assessmentTitle}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>Time limit: <span className="text-foreground font-medium">{validation.timeLimitMinutes} minutes</span></span>
          </div>
          {validation.candidateEmail && (
            <p className="text-xs text-muted-foreground">Invited: {validation.candidateEmail}</p>
          )}
        </div>

        {/* Rules */}
        <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-4 space-y-2">
          <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Before you start</p>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>The timer starts as soon as you click "Start Assessment"</li>
            <li>You cannot pause or restart once begun</li>
            <li>Each invite link is single-use only</li>
            <li>Submissions are automatically saved when the timer expires</li>
          </ul>
        </div>

        {error && (
          <p className="text-sm text-destructive text-center">{error}</p>
        )}

        {!isAuthenticated ? (
          <div className="space-y-3">
            <p className="text-sm text-center text-muted-foreground">You need to be logged in to take this assessment.</p>
            <button
              onClick={handleStart}
              className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Log In & Start Assessment
            </button>
          </div>
        ) : (
          <button
            onClick={handleStart}
            disabled={starting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {starting ? <><Loader2 className="h-4 w-4 animate-spin" /> Starting...</> : "Start Assessment"}
          </button>
        )}
      </div>
    </div>
  );
}
