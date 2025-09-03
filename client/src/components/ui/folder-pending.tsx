import { cn } from "@/lib/utils";

interface FolderPendingProps {
  className?: string;
}

export function FolderPending({ className }: FolderPendingProps) {
  return (
    <svg 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
    >
      {/* Folder body */}
      <path 
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" 
        fill="#94a3b8"
        stroke="#64748b"
        strokeWidth="1"
      />
      
      {/* Arrow icon overlay */}
      <g transform="translate(12, 11)">
        <circle 
          cx="0" 
          cy="0" 
          r="5" 
          fill="white"
          opacity="0.9"
        />
        <path 
          d="M-2 0 L1 0 M1 0 L-0.5 -1.5 M1 0 L-0.5 1.5" 
          stroke="#64748b"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}