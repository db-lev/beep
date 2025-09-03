import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";

interface ThinkingStep {
  id: string;
  content: string;
  timestamp: Date;
}

interface AIThinkingFeedProps {
  steps: ThinkingStep[];
  isThinking: boolean;
  className?: string;
}

export function AIThinkingFeed({ steps, isThinking, className }: AIThinkingFeedProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showFeed, setShowFeed] = useState(false);

  // Auto-expand when thinking starts
  useEffect(() => {
    if (isThinking && steps.length > 0) {
      setIsExpanded(true);
      setShowFeed(true);
    } else if (!isThinking && steps.length === 0) {
      // Hide feed when done and no steps
      setTimeout(() => setShowFeed(false), 300);
    }
  }, [isThinking, steps.length]);

  // Auto-collapse after thinking is done
  useEffect(() => {
    if (!isThinking && steps.length > 0) {
      const timer = setTimeout(() => {
        setIsExpanded(false);
      }, 2000); // Collapse after 2 seconds
      return () => clearTimeout(timer);
    }
  }, [isThinking, steps.length]);

  if (!showFeed && !isThinking) return null;

  return (
    <div className={cn("rounded-lg border bg-gray-50 overflow-hidden transition-all duration-300", className)}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2 flex items-center justify-between hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-green-950" />
            <span className="text-sm font-medium text-gray-700">
              {isThinking ? "Thinking..." : `${steps.length} steps`}
            </span>
          </div>
          {isThinking && (
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-green-950 rounded-full animate-pulse" />
              <div className="w-1.5 h-1.5 bg-green-950 rounded-full animate-pulse delay-100" />
              <div className="w-1.5 h-1.5 bg-green-950 rounded-full animate-pulse delay-200" />
            </div>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-gray-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-500" />
        )}
      </button>
      
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          isExpanded ? "max-h-64" : "max-h-0"
        )}
      >
        <div className="px-3 pb-2 space-y-1 max-h-60 overflow-y-auto">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "text-sm text-gray-600 py-1 px-2 rounded animate-fadeIn",
                index === steps.length - 1 && isThinking && "bg-white"
              )}
              style={{
                animationDelay: `${index * 50}ms`
              }}
            >
              {step.content}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}