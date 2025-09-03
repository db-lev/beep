import { useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, Filter, Download, ChevronDown } from "lucide-react";
import { NetworkCompaniesTable } from "@/components/network/NetworkCompaniesTable";
import { LenderDetailDrawer } from "@/components/lenders/LenderDetailDrawer";
import { SponsorDetailDrawer } from "@/components/sponsors/SponsorDetailDrawer";
import type { Sponsor, Lender } from "@shared/schema";

export default function AddressBookCompaniesPage() {
  const [filterType, setFilterType] = useState<'all' | 'sponsor' | 'lender'>('all');
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // State for detail drawers
  const [selectedLender, setSelectedLender] = useState<Lender | null>(null);
  const [selectedSponsorId, setSelectedSponsorId] = useState<string | null>(null);
  const lenderTriggerRef = useRef<HTMLButtonElement>(null);

  // Fetch companies data
  const { data: allCompanies = [], isLoading } = useQuery<Array<Sponsor | Lender>>({
    queryKey: ['/api/network/companies', filterType],
    queryFn: async () => {
      const response = await fetch(`/api/network/companies?type=${filterType}`);
      if (!response.ok) throw new Error('Failed to fetch companies');
      return response.json();
    },
  });

  // Filter companies based on search
  const companies = useMemo(() => {
    if (!searchValue.trim()) return allCompanies;
    
    const searchTerm = searchValue.toLowerCase();
    return allCompanies.filter(company => 
      company.name?.toLowerCase().includes(searchTerm) ||
      ('accountType' in company && company.accountType?.toLowerCase().includes(searchTerm)) ||
      ('type' in company && company.type?.toLowerCase().includes(searchTerm))
    );
  }, [allCompanies, searchValue]);

  // Handle company click
  const handleCompanyClick = (company: Sponsor | Lender) => {
    // Check if it's a lender or sponsor based on the presence of accountType
    if ('accountType' in company) {
      // It's a sponsor
      setSelectedSponsorId(company.id);
      setSelectedLender(null);
    } else {
      // It's a lender
      setSelectedLender(company);
      setSelectedSponsorId(null);
      // Trigger the drawer to open
      setTimeout(() => lenderTriggerRef.current?.click(), 0);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-0">
          <span className="text-sm text-muted-foreground pr-2">Companies</span>
          <span className="text-sm text-muted-foreground">/</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-sm font-medium py-0 has-[>svg]:px-2 h-auto gap-0.5">
                {filterType === 'all' ? 'All' : filterType === 'sponsor' ? 'Sponsor' : 'Lender'}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onSelect={() => setFilterType('all')}>
                All
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilterType('sponsor')}>
                Sponsor
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilterType('lender')}>
                Lender
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center gap-2">
          {/* New Company button */}
          <Button 
            size="sm"
            data-testid="button-create-company"
          >
            <Plus className="w-4 h-4" />
            New Company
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
                  placeholder="Search companies..."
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
        
        <div className="flex items-center gap-2">
          {/* Empty space to balance layout */}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <NetworkCompaniesTable
          companies={companies}
          loading={isLoading}
          onCompanyClick={handleCompanyClick}
          filterType={filterType}
        />
      </div>
      
      {/* Detail Drawers */}
      {/* Hidden trigger for LenderDetailDrawer */}
      {selectedLender && (
        <LenderDetailDrawer lender={selectedLender}>
          <Button 
            ref={lenderTriggerRef}
            className="hidden"
            aria-hidden="true"
          />
        </LenderDetailDrawer>
      )}
      
      {selectedSponsorId && (
        <SponsorDetailDrawer
          sponsorId={selectedSponsorId}
          open={!!selectedSponsorId}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedSponsorId(null);
            }
          }}
        />
      )}
    </>
  );
}