import { cn } from "@/lib/utils";

interface AIThinkingAnimationProps {
  className?: string;
}

export function AIThinkingAnimation({ className }: AIThinkingAnimationProps) {
  return (
    <div className={cn("ai-thinking-loader", className)} />
  );
}