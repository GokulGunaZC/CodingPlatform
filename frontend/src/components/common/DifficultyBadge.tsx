import { cn } from "@/lib/utils";

const styles: Record<"Easy" | "Medium" | "Hard", string> = {
  Easy: "text-easy",
  Medium: "text-medium",
  Hard: "text-hard",
};

export function DifficultyBadge({ difficulty, className }: { difficulty: "Easy" | "Medium" | "Hard"; className?: string }) {
  return <span className={cn("text-xs font-medium", styles[difficulty], className)}>{difficulty}</span>;
}
