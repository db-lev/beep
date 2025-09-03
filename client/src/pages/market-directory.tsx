import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Search, Sparkles, Filter, Download, MapPin, Building, Briefcase, Check, ChevronsUpDown } from "lucide-react";
import { LendersTable } from "@/components/lenders/LendersTable";
import { LenderDetailDrawer } from "@/components/lenders/LenderDetailDrawer";
import type { EnhancedLender } from "@shared/schema";

const LOCATION_OPTIONS = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
];

const ASSET_TYPE_OPTIONS = [
  'Multifamily', 'Office', 'Retail', 'Industrial', 'Mixed Use', 'Hospitality',
  'Self Storage', 'Student Housing', 'Senior Housing', 'Medical Office'
];

const LENDER_TYPE_OPTIONS = [
  'Community Bank', 'Credit Union', 'Regional Bank', 'National Bank', 'Life Insurance Company',
  'REIT', 'Private Equity', 'Hedge Fund', 'Family Office', 'Pension Fund'
];

const STATE_ABBREVIATIONS: Record<string, string> = {
  'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR', 'California': 'CA',
  'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE', 'Florida': 'FL', 'Georgia': 'GA',
  'Hawaii': 'HI', 'Idaho': 'ID', 'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA', 'Kansas': 'KS',
  'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD', 'Massachusetts': 'MA',
  'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS', 'Missouri': 'MO', 'Montana': 'MT',
  'Nebraska': 'NE', 'Nevada': 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM',
  'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH', 'Oklahoma': 'OK',
  'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD',
  'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT', 'Vermont': 'VT', 'Virginia': 'VA', 'Washington': 'WA',
  'West Virginia': 'WV', 'Wisconsin': 'WI', 'Wyoming': 'WY'
};

interface FilterDropdownProps {
  label: string;
  icon: React.ElementType;
  options: string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}

const FilterDropdown = ({ label, icon: Icon, options, selectedValues, onToggle }: FilterDropdownProps) => {
  const isActive = selectedValues.length > 0;
  
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className={`rounded-full font-normal px-2 justify-between hover:bg-transparent ${
            isActive 
              ? 'text-green-800 bg-green-50 border-green-50 hover:bg-green-100' 
              : 'text-gray-600 border-dashed border-gray-200'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Icon className="h-4 w-4" />
            {label}
            {selectedValues.length > 0 && (
              <Badge variant="secondary" className="h-4 px-1 text-xs">
                {selectedValues.length}
              </Badge>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <Command>
          <CommandInput placeholder={`Search ${label.toLowerCase()}...`} />
          <CommandList>
            <CommandEmpty>No {label.toLowerCase()} found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem key={option} value={option} onSelect={() => onToggle(option)}>
                  <span className="truncate">{option}</span>
                  {selectedValues.includes(option) && <Check size={16} className="ml-auto" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default function MarketDirectoryPage() {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedLender, setSelectedLender] = useState<EnhancedLender | null>(null);
  const [filters, setFilters] = useState({
    location: [] as string[],
    assetType: [] as string[],
    lenderType: [] as string[]
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lenderTriggerRef = useRef<HTMLButtonElement>(null);

  const toggleFilter = (type: keyof typeof filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [type]: prev[type].includes(value) 
        ? prev[type].filter(v => v !== value)
        : [...prev[type], value]
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      location: [],
      assetType: [],
      lenderType: []
    });
  };

  const hasActiveFilters = Object.values(filters).some(filterArray => filterArray.length > 0);

  // Fetch filtered lenders when filters are active
  const { data: filteredLenders = [], isLoading: isFilteredLoading } = useQuery<EnhancedLender[]>({
    queryKey: ["/api/lenders/filtered", filters.location, filters.assetType, filters.lenderType],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.location.length > 0) {
        const stateAbbreviations = filters.location.map(stateName => STATE_ABBREVIATIONS[stateName] || stateName);
        params.append('locations', stateAbbreviations.join(','));
      }
      if (filters.assetType.length > 0) {
        params.append('assetTypes', filters.assetType.join(','));
      }
      if (filters.lenderType.length > 0) {
        params.append('lenderTypes', filters.lenderType.join(','));
      }
      
      const queryString = params.toString();
      const response = await fetch(`/api/lenders/filtered${queryString ? `?${queryString}` : ''}`);
      if (!response.ok) throw new Error('Failed to fetch filtered lenders');
      return response.json();
    },
    enabled: hasActiveFilters,
  });

  // Fetch all lenders when no filters are active
  const { data: allLenders = [], isLoading: isAllLoading } = useQuery<EnhancedLender[]>({
    queryKey: ["/api/lenders"],
    enabled: !hasActiveFilters,
  });

  const lenders = hasActiveFilters ? filteredLenders : allLenders;
  const isLoading = hasActiveFilters ? isFilteredLoading : isAllLoading;

  const handleLenderClick = (lender: EnhancedLender) => {
    setSelectedLender(lender);
    setTimeout(() => {
      lenderTriggerRef.current?.click();
    }, 0);
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-0">
          <span className="text-sm text-muted-foreground pr-2">Market</span>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium pl-2">Directory</span>
        </div>
        <div className="flex items-center gap-2">
        </div>
      </div>
      
      {/* Secondary Navigation */}
      <div className="flex items-center justify-between px-4 h-12">
        <div className="flex items-center gap-2 relative">
          {/* Expandable Search */}
          {searchExpanded ? (
            <div className="absolute top-0 left-0 z-10 flex items-center" style={{ width: '280px', height: '32px' }}>
              <div className="relative flex items-center w-full bg-background h-8">
                <Search className="absolute left-2 h-4 w-4 text-muted-foreground" style={{ top: '8px' }} />
                <Input
                  ref={searchInputRef}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search lenders..."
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

          {/* Filter Dropdowns */}
          {!searchExpanded && (
            <div className="flex items-center gap-2 ml-2">
              <FilterDropdown
                label="Location"
                icon={MapPin}
                options={LOCATION_OPTIONS}
                selectedValues={filters.location}
                onToggle={(value) => toggleFilter('location', value)}
              />
              <FilterDropdown
                label="Asset"
                icon={Building}
                options={ASSET_TYPE_OPTIONS}
                selectedValues={filters.assetType}
                onToggle={(value) => toggleFilter('assetType', value)}
              />
              <FilterDropdown
                label="Type"
                icon={Briefcase}
                options={LENDER_TYPE_OPTIONS}
                selectedValues={filters.lenderType}
                onToggle={(value) => toggleFilter('lenderType', value)}
              />
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-gray-500 hover:text-gray-700 ml-2"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <LendersTable
          lenders={lenders}
          loading={isLoading}
          onLenderClick={handleLenderClick}
          hasActiveFilters={hasActiveFilters}
          activeFilters={filters}
        />
      </div>
      
      {/* Detail Drawer */}
      {selectedLender && (
        <LenderDetailDrawer lender={selectedLender}>
          <Button 
            ref={lenderTriggerRef}
            className="hidden"
            aria-hidden="true"
          />
        </LenderDetailDrawer>
      )}
    </>
  );
}