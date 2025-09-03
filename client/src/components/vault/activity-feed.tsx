import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { Activity } from "@shared/schema";
import { ActivityEvent, ActivityVariant, getActivityIcon } from "./activity-event";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { CheckIcon, ChevronLeft, ChevronRight, ChevronsUpDown, X } from "lucide-react";

interface ActivityFeedProps {
  vaultId?: string;
  dealId?: string;
  className?: string;
}

// Group activities that happen within this time window (in milliseconds)
const TIME_WINDOW = 5 * 60 * 1000; // 5 minutes

interface ActivityGroup {
  id: string;
  type: string;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  timestamp: Date;
  items: Activity[];
  metadata?: any;
}

// Determine which variant to use for each activity type
const getActivityVariant = (type: string): ActivityVariant => {
  const minorEvents = [
    "vault_created",
    "vault_edited", 
    "vault_renamed",
    "vault_cloned",
    "vault_settings_updated",
    "access_revoked"
  ];
  
  const externalEvents = [
    "vault_accessed",
    "file_downloaded",
    "access_requested"
  ];
  
  if (minorEvents.includes(type)) return "minor";
  if (externalEvents.includes(type)) return "external";
  return "detailed";
};

const filterOptions = [
  { value: "share", label: "Shares" },
  { value: "file", label: "Files" },
  { value: "vault", label: "Vault" },
  { value: "access", label: "Access" },
];

export function ActivityFeed({ vaultId, dealId, className = "" }: ActivityFeedProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const itemsPerPage = 10;
  // Fetch activities
  const { data: activities = [], isLoading } = useQuery<Activity[]>({
    queryKey: vaultId 
      ? [`/api/vaults/${vaultId}/activities`]
      : dealId 
      ? [`/api/deals/${dealId}/activities`]
      : ['/api/activities'],
    enabled: !!(vaultId || dealId) || (!vaultId && !dealId),
  });

  // Fetch deal for additional context
  const { data: deal } = useQuery({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Group similar activities that happen close together
  const groupedActivities = useMemo(() => {
    const groups: ActivityGroup[] = [];
    const sortedActivities = [...activities].sort((a, b) => 
      new Date(b.timestamp || new Date()).getTime() - new Date(a.timestamp || new Date()).getTime()
    );

    sortedActivities.forEach(activity => {
      const activityTime = new Date(activity.timestamp || new Date()).getTime();
      
      // Check if this should be grouped with an existing activity
      const shouldGroup = activity.type === "vault_shared" || 
                         activity.type === "file_uploaded" ||
                         activity.type === "access_granted";
      
      if (shouldGroup) {
        // Find a group to add this activity to
        const existingGroup = groups.find(group => {
          // Must be same type and actor
          if (group.type !== activity.type || group.actorId !== activity.actorId) {
            return false;
          }
          
          // Must be within time window
          const groupTime = new Date(group.timestamp || new Date()).getTime();
          return Math.abs(activityTime - groupTime) <= TIME_WINDOW;
        });

        if (existingGroup) {
          existingGroup.items.push(activity);
          // Update timestamp to the earliest in the group
          if (activityTime < new Date(existingGroup.timestamp || new Date()).getTime()) {
            existingGroup.timestamp = activity.timestamp || new Date();
          }
          return; // Skip adding as individual item
        }
      }
      
      // Create new group (even if just one item)
      groups.push({
        id: `${activity.type}-${activity.actorId}-${activityTime}`,
        type: activity.type,
        actorId: activity.actorId,
        actorName: activity.actorName,
        actorEmail: activity.actorEmail,
        timestamp: activity.timestamp || new Date(),
        items: [activity],
        metadata: activity.metadata
      });
    });

    return groups;
  }, [activities]);

  // Filter activities
  const filteredActivities = useMemo(() => {
    if (selectedFilters.length === 0) return groupedActivities;
    
    const shareTypes = ["vault_shared", "vault_launched", "access_granted"];
    const fileTypes = ["file_uploaded", "file_downloaded", "file_requested", "file_removed"];
    const vaultTypes = ["vault_created", "vault_edited", "vault_renamed", "vault_cloned", "vault_settings_updated"];
    
    return groupedActivities.filter(group => {
      return selectedFilters.some(filter => {
        if (filter === "share" && shareTypes.includes(group.type)) return true;
        if (filter === "file" && fileTypes.includes(group.type)) return true;
        if (filter === "vault" && vaultTypes.includes(group.type)) return true;
        if (filter === "access" && group.type === "vault_accessed") return true;
        return false;
      });
    });
  }, [groupedActivities, selectedFilters]);
  
  // Paginate activities
  const paginatedActivities = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredActivities.slice(startIndex, endIndex);
  }, [filteredActivities, currentPage, itemsPerPage]);
  
  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  
  const toggleFilter = (value: string) => {
    setSelectedFilters(prev => 
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
    setCurrentPage(1);
  };
  
  const removeFilter = (value: string) => {
    setSelectedFilters(prev => prev.filter(v => v !== value));
    setCurrentPage(1);
  };

  const formatEventTitle = (group: ActivityGroup): string | { action: string; entity?: string; target?: string; count?: number } => {
    const metadata = group.items[0].metadata as any;
    const dealName = (deal as any)?.name || metadata?.dealName;
    
    switch (group.type) {
      case "vault_created":
        return { action: "Created", entity: metadata?.vaultName || 'Basic Vault' };
      case "vault_edited":
        return { action: "Edited", entity: metadata?.vaultName || 'vault' };
      case "vault_renamed":
        return { action: "Renamed", entity: metadata?.vaultName || 'vault' };
      case "vault_cloned":
        return { action: "Cloned", entity: metadata?.vaultName || 'vault' };
      case "vault_shared":
        if (group.items.length > 1) {
          return { 
            action: "Launched", 
            entity: metadata?.vaultName || dealName || 'vault', 
            count: group.items.length,
            target: "Lenders"
          };
        }
        return { 
          action: "Shared", 
          entity: metadata?.vaultName || dealName || 'vault', 
          target: group.items[0].targetName || 'lender' 
        };
      case "vault_launched":
        return { 
          action: "Launched", 
          entity: metadata?.vaultName || dealName || 'vault', 
          target: "lenders" 
        };
      case "file_uploaded":
        if (group.items.length > 1) {
          return { 
            action: "Added", 
            entity: `${group.items.length} files`, 
            target: metadata?.vaultName || dealName || 'vault' 
          };
        }
        return { 
          action: "Added", 
          entity: metadata?.fileName || 'file', 
          target: metadata?.vaultName || dealName || 'vault' 
        };
      case "file_downloaded":
        if (group.items.length > 1) {
          return {
            action: "Downloaded",
            entity: `${group.items.length} files`
          };
        }
        return {
          action: "Downloaded",
          entity: metadata?.fileName || 'file'
        };
      case "vault_accessed":
        return {
          action: "Viewed",
          entity: group.items[0].targetName || metadata?.vaultName || dealName || 'vault'
        };
      case "access_granted":
        if (group.items.length > 1) {
          return {
            action: "Granted access to",
            entity: `${group.items.length} people`
          };
        }
        return {
          action: "Granted access to",
          entity: group.items[0].targetName || 'user'
        };
      case "access_requested":
        return {
          action: "Requested access to",
          entity: metadata?.vaultName || dealName || 'vault'
        };
      case "access_revoked":
        return {
          action: "Revoked access from",
          entity: group.items[0].targetName || 'user'
        };
      case "vault_settings_updated":
        return {
          action: "Updated settings for",
          entity: metadata?.vaultName || 'vault'
        };
      default:
        return { action: group.type.replace(/_/g, ' ') };
    }
  };

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-muted rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (groupedActivities.length === 0) {
    return (
      <div className={`text-center py-8 text-muted-foreground ${className}`}>
        <div className="w-12 h-12 mx-auto mb-3 rounded-lg border bg-muted flex items-center justify-center">
          <ActivityEvent.prototype.constructor.name className="w-6 h-6 opacity-50" />
        </div>
        <p className="text-sm">No activity yet</p>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {/* Header with Filter Controls */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Recent Activity</h3>
          
          {/* Multi-select Filter */}
          <Popover open={filterOpen} onOpenChange={setFilterOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={filterOpen}
                className="h-auto min-h-8 w-auto min-w-[180px] justify-between hover:bg-transparent"
              >
                <div className="flex flex-wrap items-center gap-1 pr-2">
                  {selectedFilters.length > 0 ? (
                    selectedFilters.map(val => {
                      const filter = filterOptions.find(f => f.value === val);
                      return filter ? (
                        <Badge key={val} variant="secondary" className="gap-1">
                          {filter.label}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-3 w-3 p-0 hover:bg-transparent"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFilter(val);
                            }}
                            asChild
                          >
                            <span>
                              <X className="h-2.5 w-2.5" />
                            </span>
                          </Button>
                        </Badge>
                      ) : null;
                    })
                  ) : (
                    <span className="text-muted-foreground text-sm">All activities</span>
                  )}
                </div>
                <ChevronsUpDown className="h-4 w-4 text-muted-foreground/80 shrink-0" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
              <Command>
                <CommandInput placeholder="Search filters..." />
                <CommandList>
                  <CommandEmpty>No filters found.</CommandEmpty>
                  <CommandGroup>
                    {filterOptions.map(filter => (
                      <CommandItem
                        key={filter.value}
                        value={filter.value}
                        onSelect={() => toggleFilter(filter.value)}
                      >
                        <span className="truncate">{filter.label}</span>
                        {selectedFilters.includes(filter.value) && (
                          <CheckIcon className="h-4 w-4 ml-auto" />
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        
        {/* Event Count */}
        {filteredActivities.length > 0 && (
          <div className="text-xs text-muted-foreground">
            {filteredActivities.length} {filteredActivities.length === 1 ? 'event' : 'events'}
          </div>
        )}
      </div>
      
      {/* Activity List */}
      {paginatedActivities.map((group) => {
        const variant = getActivityVariant(group.type);
        const Icon = getActivityIcon(group.type);
        
        // Prepare data for ActivityEvent
        const files = group.items
          .filter(item => item.type === "file_uploaded" || item.type === "file_downloaded")
          .map(item => {
            const metadata = item.metadata as any;
            return {
              id: metadata?.fileId || item.id,
              name: metadata?.fileName || 'Unknown file',
              type: metadata?.fileType || 'unknown'
            };
          });
        
        const lenders = group.items
          .filter(item => item.type === "vault_shared" || item.type === "access_granted")
          .map(item => ({
            id: item.targetId || item.id,
            name: item.targetName || (item.metadata as any)?.lenderName || 'Unknown',
            logoUrl: (item.metadata as any)?.lenderLogoUrl || null,
            squareLogoUrl: (item.metadata as any)?.lenderSquareLogoUrl || null
          }));
        
        // For external events, use the actor as the external user
        const externalUser = variant === "external" ? {
          name: group.actorName || group.actorEmail || 'Anonymous',
          email: group.actorEmail || undefined,
          avatar: null
        } : undefined;
        
        // For non-external events, show the actor
        const actor = variant !== "external" && group.actorName ? {
          name: group.actorName,
          avatar: null
        } : undefined;
        
        return (
          <ActivityEvent
            key={group.id}
            variant={variant}
            icon={Icon}
            title={formatEventTitle(group)}
            timestamp={group.timestamp}
            actor={actor}
            externalUser={externalUser}
            files={files}
            lenders={lenders}
            showActorOverlay={variant !== "external" && !!actor}
            hasNotification={false} // Can be determined by business logic
          />
        );
      })}
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}