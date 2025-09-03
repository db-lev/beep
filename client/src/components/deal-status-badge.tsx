import { Badge } from "@/components/ui/badge";
import leadIcon from "@assets/Step=Pre-Launch_1754581946749.png";
import preparingIcon from "@assets/Step=Preparing Materials_1754581946749.png";
import reachingOutIcon from "@assets/Step=Out To Market_1754581946749.png";
import negotiatingIcon from "@assets/Step=Negotiating & Selecting_1754581946749.png";
import closingIcon from "@assets/Step=Closing_1754581946749.png";
import closedIcon from "@assets/Step=Closed_1754581946748.png";
import archivedIcon from "@assets/Step=Archived_1754581946748.png";

export type DealStatus = 
  | "Lead"
  | "Preparing Materials"
  | "Reaching out to Lenders"
  | "Negotiating & Selecting"
  | "Closing"
  | "Closed"
  | "Archived";

interface DealStatusBadgeProps {
  status: DealStatus | string;  // Allow string for backward compatibility
  className?: string;
}

const statusConfig: Record<DealStatus, { icon: string; label: string }> = {
  "Lead": { 
    icon: leadIcon, 
    label: "Lead" 
  },
  "Preparing Materials": { 
    icon: preparingIcon, 
    label: "Preparing Materials" 
  },
  "Reaching out to Lenders": { 
    icon: reachingOutIcon, 
    label: "Reaching Out To Lenders" 
  },
  "Negotiating & Selecting": { 
    icon: negotiatingIcon, 
    label: "Negotiating & selecting" 
  },
  "Closing": { 
    icon: closingIcon, 
    label: "Closing" 
  },
  "Closed": { 
    icon: closedIcon, 
    label: "Closed" 
  },
  "Archived": { 
    icon: archivedIcon, 
    label: "Archived" 
  },
};

export function DealStatusBadge({ status, className }: DealStatusBadgeProps) {
  // Map old status values to new ones for backward compatibility
  let mappedStatus = status;
  if (status === "Active" || status === "Pending" || status === "Under Review") {
    mappedStatus = "Lead";
  } else if (!statusConfig[status as DealStatus]) {
    // If status is not recognized, default to Lead
    mappedStatus = "Lead";
  }

  const config = statusConfig[mappedStatus as DealStatus];
  
  if (!config) {
    // Fallback to Lead if still no config found
    const fallbackConfig = statusConfig["Lead"];
    return (
      <Badge 
        variant="outline"
        className={className}
        data-testid={`status-badge-lead`}
      >
        <img 
          src={fallbackConfig.icon} 
          alt="Lead status"
          className="w-4 h-4"
        />
        Lead
      </Badge>
    );
  }

  return (
    <Badge 
      variant="outline"
      className={className}
      data-testid={`status-badge-${mappedStatus.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <img 
        src={config.icon} 
        alt={`${mappedStatus} status`}
        className="w-4 h-4"
      />
      {config.label}
    </Badge>
  );
}