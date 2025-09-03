import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Eye, Loader2, Circle, XCircle, Send } from "lucide-react";
import { cn } from "@/lib/utils";

// Unified status configuration - matches database values exactly
export const STATUS_CONFIG = {
  todo: {
    label: "To Do",
    icon: Circle,
    iconClassName: "text-gray-500",
  },
  requested: {
    label: "Requested",
    icon: Send,
    iconClassName: "text-blue-500",
  },
  in_progress: {
    label: "In Progress", 
    icon: Loader2,
    iconClassName: "text-yellow-500",
  },
  in_review: {
    label: "In Review",
    icon: Eye,
    iconClassName: "text-purple-500",
  },
  done: {
    label: "Done",
    icon: CheckCircle,
    iconClassName: "text-green-500",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle, 
    iconClassName: "text-red-500",
  },
} as const;

export type TaskStatus = keyof typeof STATUS_CONFIG;

interface StatusBadgeProps {
  status: string;
  className?: string;
}

// Migration mapping for old status values to new ones
const STATUS_MIGRATION_MAP: Record<string, TaskStatus> = {
  pending: "todo",
  in_progress: "in_progress", 
  done: "done",
  cancelled: "cancelled",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Handle migration from old status values
  const normalizedStatus = STATUS_MIGRATION_MAP[status] || status as TaskStatus;
  const config = STATUS_CONFIG[normalizedStatus] || STATUS_CONFIG.todo;
  const Icon = config.icon;
  
  return (
    <Badge variant="outline" className={cn("text-xs", className)}>
      <Icon className={cn("w-3 h-3 mr-1", config.iconClassName)} />
      {config.label}
    </Badge>
  );
}