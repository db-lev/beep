import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ActivityFeed } from "./activity-feed";
import { Search, Settings, Activity, Plus, Circle, Edit, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Deal, Vault, VaultLender, Placement } from "@shared/schema";
import { GlobalSearchCommand } from "@/components/global-search-command";

// Separate component for each vault card to manage its own hooks
function VaultCard({ vault, deal }: { vault: Vault; deal: Deal | undefined }) {
  const { data: vaultLenders } = useQuery<VaultLender[]>({
    queryKey: [`/api/vaults/${vault.id}/lenders`],
    enabled: !!vault.id
  });
  
  // Fetch placements to check if any have been launched (status = "sent")
  const { data: placements } = useQuery<any[]>({
    queryKey: [`/api/deals/${vault.dealId}/placements-with-details`],
    enabled: !!vault.dealId
  });
  
  // For Basic Vault, show total placements count (will be shared with all)
  // For other vaults, show actual vault_lenders count
  const lenderCount = vault.name === "Basic Vault" 
    ? (placements?.length || 0)
    : (vaultLenders?.length || 0);
  
  // Determine vault status based on deal status and placement statuses
  const isVaultActive = () => {
    // If deal status is Lead or Preparing Materials, vault is Draft
    if (deal?.status === "Lead" || deal?.status === "Preparing Materials") {
      return false;
    }
    
    // Check if any placements have been launched (status = "sent" or beyond)
    const launchedStatuses = ["sent", "Deal Sent", "lender_reviewing", "willing_to_negotiate", 
                             "terms_received", "term_sheet_received", "executed_ts_in_closing", 
                             "closed"];
    const hasLaunchedPlacements = placements?.some(p => 
      launchedStatuses.some(status => 
        p.status?.toLowerCase() === status.toLowerCase()
      )
    );
    
    return hasLaunchedPlacements || false;
  };
  
  const vaultStatus = isVaultActive() ? "Active" : "Draft";
  
  const formatTimeAgo = (date: Date | null) => {
    if (!date) return "Unknown";
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };
  
  return (
    <Link
      to={`/vault/${vault.id}`}
      className="flex-col space-y-2 cursor-pointer"
    >
      <div className="group relative flex flex-col h-44 justify-between bg-white text-foreground hover:text-primary border rounded-lg p-4 hover:bg-tan-25 transition-shadow cursor-pointer">
        {/* Top section with status badge and hover buttons */}
        <div className="flex items-start justify-between">
          {/* Status Badge */}
          <Badge variant="outline" className="flex items-center gap-1">
            <Circle 
              className={`h-2 w-2 fill-current ${vaultStatus === 'Active' ? 'text-green-500' : 'text-gray-400'}`}
            />
            {vaultStatus}
          </Badge>
          
          {/* Hover buttons */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button 
              variant="ghost" 
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // Handle analytics
              }}
            >
              <BarChart3 className="h-3 w-3" />
            </Button>
          </div>
        </div>
        
        {/* Title and lender count */}
        <div className="flex-1 flex flex-col justify-end">
          <h3 className="font-medium text-base leading-tight mb-1">
            {vault.name}: {deal?.name || "Unknown Deal"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {vault.name === "Basic Vault" 
              ? `Will be shared with ${lenderCount} Lender${lenderCount !== 1 ? 's' : ''}`
              : `Shared with ${lenderCount} Lender${lenderCount !== 1 ? 's' : ''}`
            }
          </p>
        </div>
      </div>
      {/* Updated/Files info at bottom - left aligned */}
      <div>
        <p className="text-xs text-muted-foreground">
          Updated {formatTimeAgo(deal?.lastUpdated || null)} • {deal?.fileCount || 0} Files
        </p>
      </div>
    </Link>
  );
}

export function VaultsView() {
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  
  const { data: deals, isLoading: dealsLoading } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });

  const { data: vaults, isLoading: vaultsLoading } = useQuery<Vault[]>({
    queryKey: ["/api/vaults"],
  });

  const isLoading = dealsLoading || vaultsLoading;
  
  const getDealById = (id: string) => deals?.find(d => d.id === id);

  return (
    <div className="min-h-screen bg-white">
      {/* Top Navigation - matching All Files page */}
      <div className="px-6 py-4 bg-white">
        <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between">
          {/* Search Button styled as Input */}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setIsGlobalSearchOpen(true)}
            className="rounded-full bg-gray-100 justify-start font-normal text-muted-foreground hover:text-foreground md:max-w-md w-full"
            data-testid="search-input-button"
          >
            <Search className="w-4 h-4 mr-2" />
            Search to find, add, or create content...
          </Button>
          
          {/* Analytics Button Only */}
          <div className="hidden md:flex items-center hidden">
            <Button variant="ghost" size="icon" data-testid="button-analytics">
              <Activity className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-semibold text-foreground">Vaults</h1>
            <Button variant="ghost" size="sm">
              <Settings className="" />
            </Button>
          </div>
          <Button 
            className="bg-brand-950 hover:bg-brand-800 text-white"
            size="sm" 
            data-testid="button-new-vault"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Vault
          </Button>
        </div>
      </div>

      {/* Vaults Grid */}
      <div className="px-6 py-4 bg-white">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex-col space-y-2">
                <div className="bg-white rounded-lg border border-gray-200 p-4 h-44">
                  <div className="flex flex-col justify-between h-full">
                    <div className="flex items-start justify-between">
                      <Skeleton className="h-6 w-16 rounded-full" />
                      <div className="flex gap-1">
                        <Skeleton className="h-6 w-6 rounded" />
                        <Skeleton className="h-6 w-6 rounded" />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </div>
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 mb-8">
            {vaults?.map((vault: Vault) => {
              const deal = getDealById(vault.dealId || "");
              return (
                <VaultCard key={vault.id} vault={vault} deal={deal} />
              );
            })}
            
            {/* New Vault Card */}
            <div className="flex-col space-y-2 cursor-pointer">
              <div className="flex flex-col h-44 justify-center items-center bg-transparent border border-dashed rounded-lg p-4 hover:border-muted-foreground transition-all cursor-pointer">
                <button className="p-3 rounded-full hover:bg-muted transition-colors">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </button>
              </div>
              <div>
                <p className="text-xs text-muted-foreground text-center">
                  New Vault
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Activity Feed - Clean styling like files table */}
      <div className="px-6 py-4 bg-white">
        <ActivityFeed />
      </div>

      {/* Global Search Command */}
      <GlobalSearchCommand
        open={isGlobalSearchOpen}
        onOpenChange={setIsGlobalSearchOpen}
      />
    </div>
  );
}
