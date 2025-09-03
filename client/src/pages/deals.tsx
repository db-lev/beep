import { useState, useRef, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Building2, Plus, LayoutGrid, Table as TableIcon, Download, Search, Sparkles, Filter } from "lucide-react";
import { CreateDealDialog } from "@/components/dialogs/create-deal-dialog";
import { EnhancedDealsDataTable, type DealFullData } from "@/components/deals/enhanced-deals-data-table";
import { DealsKanbanView } from "@/components/deals/deals-kanban-view";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"


export default function DealsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Fetch deals with full details
  const { data: allDeals = [], isLoading } = useQuery<DealFullData[]>({
    queryKey: ["/api/deals", "full"],
    queryFn: async () => {
      const response = await fetch("/api/deals?full=true");
      if (!response.ok) throw new Error("Failed to fetch deals");
      return response.json();
    },
  });

  // Filter deals based on search
  const deals = useMemo(() => {
    if (!searchValue.trim()) return allDeals;
    
    const searchTerm = searchValue.toLowerCase();
    return allDeals.filter(deal => 
      deal.name?.toLowerCase().includes(searchTerm) ||
      deal.addressCity?.toLowerCase().includes(searchTerm) ||
      deal.addressState?.toLowerCase().includes(searchTerm) ||
      deal.sponsorCompany?.toLowerCase().includes(searchTerm) ||
      deal.assetType?.toLowerCase().includes(searchTerm)
    );
  }, [allDeals, searchValue]);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-medium">Financing</h1>
          <Badge variant="secondary">{deals.length}</Badge>
        </div>
        <div className="flex items-center gap-2">
          {/* Download button */}
          <Button 
            variant="ghost"
            size="iconsm"
            data-testid="button-download"
          >
            <Download className="h-4 w-4" />
          </Button>
          
          {/* New Deal button */}
          <Button 
            onClick={() => setCreateDialogOpen(true)}
            data-testid="button-create-deal"
            size="sm"
          >
            <Plus className="w-4 h-4 " />
            New Deal
          </Button>
        </div>
      </div>
      
      {/* Secondary Navigation */}
      <div className="flex items-center justify-between px-4 h-12">
        <div className="flex items-center gap-2 relative">
          {/* Expandable Search - positioned first */}
          {searchExpanded ? (
            <div className="absolute top-0 left-0 z-10 flex items-center" style={{ width: '280px', height: '32px' }}>
              <div className="relative flex items-center w-full bg-background h-8">
                <Search className="absolute left-2 h-4 w-4 text-muted-foreground" style={{ top: '8px' }} />
                <Input
                  ref={searchInputRef}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search deals..."
                  className="rounded-md h-8 pl-8 pr-3 border-0 focus-visible:ring-2 focus-visible:ring-accent focus-visible:border focus-visible:border-gray-400 w-full bg-transparent shadow-none focus-visible:ring-offset-0 focus-visible:shadow-none"
                  onBlur={() => {
                    if (!searchValue) {
                      setSearchExpanded(false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchExpanded(false);
                      setSearchValue("");
                    }
                  }}
                />
              </div>
            </div>
          ) : (
            <Button 
              variant="ghost"
              size="iconsm"
              onClick={() => {
                setSearchExpanded(true);
                setTimeout(() => searchInputRef.current?.focus(), 0);
              }}
              data-testid="button-search"
            >
              <Search className="h-4 w-4" />
            </Button>
          )}
          
          {/* Sparkle button */}
          <Button 
            variant="ghost"
            size="iconsm"
            data-testid="button-sparkle"
          >
            <Sparkles className="h-4 w-4" />
          </Button>
          
          {/* Filter button */}
          <Button 
            variant="ghost"
            size="iconsm"
            data-testid="button-filter"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <ToggleGroup
            type="single"
            variant="outline"
            value={viewMode}
            onValueChange={(value) => {
              if (value) setViewMode(value as "table" | "kanban");
            }}
            size="sm"
          >
            <ToggleGroupItem
              value="table"
              aria-label="Table view"
              className="h-8 w-8"
              data-testid="toggle-table-view"
            >
              <TableIcon className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="kanban"
              aria-label="Kanban view"
              className="h-8 w-8"
              data-testid="toggle-kanban-view"
            >
              <LayoutGrid className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* Deals Content */}
      <div className={viewMode === "kanban" ? "flex-1 overflow-hidden" : "w-full"}>
        {isLoading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          </div>
        ) : deals.length === 0 ? (
          <div className="p-6">
            <Card className="text-center p-12">
              <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No deals yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first deal to get started
              </p>
              <Button 
                onClick={() => setCreateDialogOpen(true)}
                data-testid="button-create-first-deal"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Deal
              </Button>
            </Card>
          </div>
        ) : (
          viewMode === "table" ? (
            <EnhancedDealsDataTable data={deals} />
          ) : (
            <DealsKanbanView data={deals} />
          )
        )}
      </div>

      {/* Create Deal Dialog */}
      <CreateDealDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen}
      />
    </>
  );
}