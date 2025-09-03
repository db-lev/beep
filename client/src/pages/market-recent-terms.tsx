import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Sparkles, Filter } from "lucide-react";
import { RecentTermsTable, type RecentTermData } from "@/components/recent-terms/RecentTermsTable";

export default function MarketRecentTermsPage() {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  const { data: recentTerms = [], isLoading } = useQuery<RecentTermData[]>({
    queryKey: ["/api/recent-terms"],
  });

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-0">
          <span className="text-sm text-muted-foreground pr-2">Market</span>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium pl-2">Recent Terms</span>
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
                  placeholder="Search terms..."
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
        
          
          {/* Filter button */}
          <Button 
            variant="ghost"
            size="iconsm"
            data-testid="button-filter"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <RecentTermsTable
          data={recentTerms}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}