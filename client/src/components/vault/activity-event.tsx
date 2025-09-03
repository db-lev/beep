import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import { FileChip } from "@/components/file-chip";
import { LenderChip } from "@/components/lender-chip";
import { formatDistanceToNow } from "date-fns";
import { 
  Vault, 
  Plus, 
  Edit3, 
  Copy, 
  Rocket, 
  Download, 
  Eye,
  FileText,
  FolderPlus,
  Settings,
  ChevronDown,
  ChevronRight,
  LucideIcon
} from "lucide-react";

export type ActivityVariant = "minor" | "detailed" | "external";

export interface ActivityEventProps {
  variant: ActivityVariant;
  icon: LucideIcon;
  title: string | {
    action: string;
    entity?: string;
    target?: string;
    count?: number;
  };
  subtitle?: string;
  timestamp: Date | string;
  actor?: {
    name: string;
    avatar?: string | null;
  };
  externalUser?: {
    name: string;
    email?: string;
    avatar?: string | null;
  };
  files?: Array<{
    id: string;
    name: string;
    type: string;
  }>;
  lenders?: Array<{
    id: string;
    name: string;
    logoUrl?: string | null;
    squareLogoUrl?: string | null;
  }>;
  hasNotification?: boolean;
  showActorOverlay?: boolean;
  onAction?: () => void;
  actionLabel?: string;
  className?: string;
}

export function ActivityEvent({
  variant,
  icon: Icon,
  title,
  subtitle,
  timestamp,
  actor,
  externalUser,
  files = [],
  lenders = [],
  hasNotification = false,
  showActorOverlay = false,
  onAction,
  actionLabel,
  className = ""
}: ActivityEventProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const formatTimeAgo = (time: Date | string) => {
    return formatDistanceToNow(new Date(time), { addSuffix: false });
  };

  const hasExpandableContent = files.length > 5 || lenders.length > 5;
  const displayFiles = isExpanded ? files : files.slice(0, 5);
  const displayLenders = isExpanded ? lenders : lenders.slice(0, 5);
  const remainingFiles = files.length - 5;
  const remainingLenders = lenders.length - 5;

  const renderIcon = () => {
    if (variant === "external" && externalUser) {
      return (
        <div className="relative">
          <UserAvatar 
            name={externalUser.name} 
            avatar={externalUser.avatar} 
            size="md"
            className="w-10 h-10"
          />
          {hasNotification && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
          )}
        </div>
      );
    }

    return (
      <div className="relative w-10 h-10 flex items-center justify-center">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
          <Icon className="w-4 h-4 text-gray-500" />
        </div>
        {hasNotification && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
        )}
        {showActorOverlay && actor && (
          <div className="absolute -bottom-1 -right-1">
            <UserAvatar 
              name={actor.name} 
              avatar={actor.avatar} 
              size="xs"
              singleInitial={true}
              className="w-5 h-5 border-2 border-background"
            />
          </div>
        )}
      </div>
    );
  };

  const renderSubtitle = () => {
    if (subtitle) return subtitle;
    
    const timeStr = formatTimeAgo(timestamp);
    if (actor && variant !== "external") {
      return `${timeStr} • by ${actor.name}`;
    }
    return timeStr;
  };

  const renderDetailChips = () => {
    if (variant === "minor") return null;

    const hasContent = files.length > 0 || lenders.length > 0;
    if (!hasContent) return null;

    return (
      <div className="flex flex-wrap gap-1 mt-2">
        {displayFiles.map(file => (
          <FileChip key={file.id} file={file} />
        ))}
        {displayLenders.map(lender => (
          <LenderChip 
            key={lender.id} 
            name={lender.name} 
            logoUrl={lender.logoUrl}
            squareLogoUrl={lender.squareLogoUrl}
          />
        ))}
        {!isExpanded && (remainingFiles > 0 || remainingLenders > 0) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(true)}
            className="h-7 py-1 px-2 text-xs"
          >
            +{remainingFiles > 0 ? remainingFiles : remainingLenders}
          </Button>
        )}
        {isExpanded && hasExpandableContent && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            className="h-7 py-1 px-2 text-xs"
          >
            Show less
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className={`flex items-stretch gap-3 py-0 ${className}`}>
      <div className="flex flex-col items-center">
        {/* Icon */}
        <div className="h-3 w-px bg-border mb-1"></div>
        {renderIcon()}
        <div className="h-full w-px bg-border mt-1"></div>
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0 pt-3 pb-6">
        {/* Title */}
        <div className="text-sm text-foreground">
          {typeof title === 'string' ? (
            <span className="font-medium">{title}</span>
          ) : (
            <>
              <span className="font-normal">{title.action}</span>
              {title.entity && <span className="font-semibold"> {title.entity}</span>}
              {title.target && (
                <>
                  <span className="font-normal"> {title.count ? `to ${title.count}` : 'with'}</span>
                  <span className="font-medium"> {title.target}</span>
                </>
              )}
            </>
          )}
        </div>
        
        {/* Subtitle */}
        <div className="text-xs text-muted-foreground">
          {renderSubtitle()}
        </div>
        
        {/* Detail chips for detailed variant */}
        {renderDetailChips()}
      </div>
      
      {/* Action button (for future use) */}
      {onAction && actionLabel && (
        <div className="flex items-start">
          <Button
            variant="outline"
            size="sm"
            onClick={onAction}
            className="text-xs"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

// Icon mapping helper
export const getActivityIcon = (type: string): LucideIcon => {
  const iconMap: Record<string, LucideIcon> = {
    vault_created: Vault,
    vault_edited: Edit3,
    vault_renamed: Edit3,
    vault_cloned: Copy,
    vault_shared: Rocket,
    vault_launched: Rocket,
    file_uploaded: FolderPlus,
    file_downloaded: Download,
    file_requested: FileText,
    file_removed: FileText,
    vault_accessed: Eye,
    vault_settings_updated: Settings,
    access_granted: Plus,
    access_revoked: Settings,
  };
  return iconMap[type] || FileText;
};