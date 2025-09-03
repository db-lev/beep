import { useState, useMemo, useRef } from "react";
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
import { Search, Sparkles, Filter, Check, ChevronsUpDown } from "lucide-react";
import { PulseTable } from "@/components/pulse/PulseTable";
import { PulseIcon, getCategoryLabel, type LenderPulseCategoryEnum } from "@/components/pulse/PulseIcon";
import type { PulseItem, Lender } from "@shared/schema";

type CategoryFilterState = {
  categories: LenderPulseCategoryEnum[];
};

const CATEGORY_OPTIONS: LenderPulseCategoryEnum[] = [
  'loan_process_and_approval',
  'loan_structure_and_terms', 
  'underwriting_and_risk_assessment',
  'lender_profile_and_market_focus'
];

const CategoryFilterDropdown = ({ 
  selectedCategories, 
  onToggle 
}: { 
  selectedCategories: LenderPulseCategoryEnum[];
  onToggle: (category: LenderPulseCategoryEnum) => void;
}) => {
  const isActive = selectedCategories.length > 0;
  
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
            <Filter className="h-4 w-4" />
            Category
            {selectedCategories.length > 0 && (
              <Badge variant="secondary" className="h-4 px-1 text-xs">
                {selectedCategories.length}
              </Badge>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <Command>
          <CommandInput placeholder="Search categories..." />
          <CommandList>
            <CommandEmpty>No categories found.</CommandEmpty>
            <CommandGroup>
              {CATEGORY_OPTIONS.map((category) => (
                <CommandItem key={category} value={category} onSelect={() => onToggle(category)}>
                  <div className="flex items-center gap-2">
                    <PulseIcon category={category} size={10} />
                    <span className="truncate">{getCategoryLabel(category)}</span>
                  </div>
                  {selectedCategories.includes(category) && <Check size={16} className="ml-auto" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default function MarketPulsePage() {
  const [categoryFilters, setCategoryFilters] = useState<CategoryFilterState>({
    categories: []
  });

  // Helper function to toggle category filters
  const toggleCategoryFilter = (category: LenderPulseCategoryEnum) => {
    setCategoryFilters(prev => ({
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const clearAllFilters = () => {
    setCategoryFilters({
      categories: []
    });
  };

  const { data: allPulseItems = [], isLoading: isPulseLoading } = useQuery<PulseItem[]>({
    queryKey: ["/api/pulse-items"],
  });

  const { data: allLenders = [] } = useQuery<Lender[]>({
    queryKey: ["/api/lenders"],
  });

  const filteredPulseItems = useMemo(() => {
    if (categoryFilters.categories.length === 0) {
      return allPulseItems;
    }
    return allPulseItems.filter(item => 
      categoryFilters.categories.includes(item.category)
    );
  }, [allPulseItems, categoryFilters.categories]);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-0">
          <span className="text-sm text-muted-foreground pr-2">Market</span>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium pl-2">Pulse Items</span>
        </div>
      </div>
      
      {/* Secondary Navigation */}
      <div className="flex items-center justify-between px-4 h-12">
        <div className="flex items-center gap-2 relative">
          {/* Search button */}
          <Button variant="ghost" size="iconsm" data-testid="button-search">
            <Search className="h-4 w-4" />
          </Button>

          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-2 ml-2">
            <CategoryFilterDropdown
              selectedCategories={categoryFilters.categories}
              onToggle={toggleCategoryFilter}
            />
            {categoryFilters.categories.length > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-gray-500 hover:text-gray-700 ml-2"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <PulseTable
          pulseItems={filteredPulseItems}
          loading={isPulseLoading}
          lenders={allLenders.map(lender => ({
            id: lender.id,
            name: lender.name,
            type: lender.type,
            squareLogoUrl: lender.squareLogoUrl ?? undefined,
            logoUrl: lender.logoUrl ?? undefined
          }))}
        />
      </div>
    </>
  );
}