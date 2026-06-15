import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Code2, Trophy, Zap, CheckCircle2,
  Layers, GitBranch, Timer, Star, Users, TrendingUp,
  Shield, Terminal, Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "codearena — Sharpen your coding skills" },
      { name: "description", content: "Practice algorithm problems, compete in contests, and climb the leaderboard." },
    ],
  }),
  component: Home,
});

const stats = [
  { label: "Problems", value: "500+", icon: Layers },
  { label: "Active Coders", value: "12k+", icon: Users },
  { label: "Contests Held", value: "80+", icon: Trophy },
  { label: "Submissions Today", value: "3.2k", icon: Terminal },
];

const features = [
  {
    icon: Code2,
    title: "First-class Monaco Editor",
    body: "Syntax highlighting, IntelliSense, code folding, and multi-language support—exactly like VS Code.",
    accent: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Zap,
    title: "Real-time judging",
    body: "Submission status streams live via WebSocket. Watch your code execute step-by-step with pipeline indicators.",
    accent: "text-yellow-400",
    bg: "bg-yellow-400/10",
  },
  {
    icon: Trophy,
    title: "Live leaderboard",
    body: "Compete in timed contests and watch rankings update instantly as solutions land.",
    accent: "text-amber-400",
    bg: "bg-amber-400/10",
  },
  {
    icon: Shield,
    title: "Plagiarism detection",
    body: "Built-in similarity analysis ensures fair competition and academic integrity across all submissions.",
    accent: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    icon: TrendingUp,
    title: "Performance analytics",
    body: "Track your progress with activity heatmaps, language stats, and acceptance rate trends over time.",
    accent: "text-green-400",
    bg: "bg-green-400/10",
  },
  {
    icon: Cpu,
    title: "Sandboxed execution",
    body: "Isolated Docker containers per submission. Safe, fair, and consistent runtime across all languages.",
    accent: "text-purple-400",
    bg: "bg-purple-400/10",
  },
];

const languages = [
  { name: "JavaScript", color: "text-yellow-400" },
  { name: "Python", color: "text-blue-400" },
  { name: "C++", color: "text-cyan-400" },
  { name: "Java", color: "text-orange-400" },
  { name: "C#", color: "text-purple-400" },
];

function Home() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative mx-auto max-w-4xl py-16 text-center md:py-24">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
          <div className="h-[480px] w-[480px] rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur-sm">
          <span className="flex h-1.5 w-1.5 rounded-full bg-green-400">
            <span className="h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
          </span>
          <span>Live judging · 5 languages supported</span>
        </div>

        <h1 className="text-balance text-5xl font-bold tracking-tight md:text-7xl leading-[1.08]">
          Code.{" "}
          <span className="gradient-text">Compete.</span>
          <br />
          Conquer.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-muted-foreground leading-relaxed">
          A premium competitive coding platform built for serious developers.
          Solve algorithmic challenges, crush contests, and prove your skills.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="h-11 px-6 text-[15px] font-semibold glow-primary">
            <Link to="/problems">
              Start solving <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11 px-6 text-[15px] border-border/60 bg-card/60 backdrop-blur-sm hover:bg-accent/60">
            <Link to="/contests">View contests</Link>
          </Button>
        </div>

        {/* Language pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {languages.map((lang) => (
            <span
              key={lang.name}
              className="flex items-center gap-1.5 rounded-full border border-border/50 bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${lang.color} bg-current`} />
              {lang.name}
            </span>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-border/50 bg-card/40 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 py-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                  <stat.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xl font-bold tracking-tight">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="mx-auto max-w-5xl py-16 px-4">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Built for <span className="gradient-text">developers</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Every feature designed to make you a better programmer.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="card-hover group rounded-xl border border-border/60 bg-card/80 p-5 backdrop-blur-sm"
            >
              <div className={`mb-4 grid h-10 w-10 place-items-center rounded-xl ${f.bg}`}>
                <f.icon className={`h-5 w-5 ${f.accent}`} />
              </div>
              <h3 className="font-semibold text-[15px]">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border/40 bg-card/20 py-16 px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            From zero to <span className="gradient-text">accepted</span>
          </h2>
          <p className="mt-3 text-muted-foreground">Get up and running in minutes.</p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          <ol className="space-y-4">
            {[
              { n: "01", title: "Pick a problem", desc: "Browse by difficulty, topic, or contest. Filter by Easy, Medium, or Hard." },
              { n: "02", title: "Write your solution", desc: "Monaco-powered editor with syntax highlighting, autocomplete, and code folding." },
              { n: "03", title: "Run & submit", desc: "Test with custom inputs, then submit. Live pipeline shows every judge step." },
              { n: "04", title: "Analyze & improve", desc: "Review your submissions, compare to expected outputs, and track your progress." },
            ].map((step) => (
              <li key={step.n} className="flex items-start gap-4 rounded-xl border border-border/50 bg-card/60 p-4">
                <span className="shrink-0 font-mono text-2xl font-bold text-primary/40">{step.n}</span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <div className="mx-auto max-w-xl">
          <div className="mb-4 flex items-center justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-5 w-5 fill-primary text-primary" />
            ))}
          </div>
          <h2 className="text-3xl font-bold tracking-tight">
            Join thousands of coders
          </h2>
          <p className="mt-3 text-muted-foreground">
            Start solving today. No credit card required.
          </p>
          <Button asChild size="lg" className="mt-6 h-11 px-8 text-[15px] font-semibold glow-primary">
            <Link to="/register">
              Create free account <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
