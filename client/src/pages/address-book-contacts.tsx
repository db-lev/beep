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
import { NetworkContactsTable } from "@/components/network/NetworkContactsTable";
import { LenderDetailDrawer } from "@/components/lenders/LenderDetailDrawer";
import { SponsorDetailDrawer } from "@/components/sponsors/SponsorDetailDrawer";
import type { Sponsor, Lender, SponsorContact, LenderContact } from "@shared/schema";

export default function AddressBookContactsPage() {
  const [filterType, setFilterType] = useState<'all' | 'sponsor' | 'lender'>('all');
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // State for detail drawers
  const [selectedLender, setSelectedLender] = useState<Lender | null>(null);
  const [selectedSponsorId, setSelectedSponsorId] = useState<string | null>(null);
  const lenderTriggerRef = useRef<HTMLButtonElement>(null);

  // Fetch contacts data
  const { data: allContacts = [], isLoading } = useQuery<Array<SponsorContact | LenderContact>>({
    queryKey: ['/api/network/contacts', filterType],
    queryFn: async () => {
      const response = await fetch(`/api/network/contacts?type=${filterType}`);
      if (!response.ok) throw new Error('Failed to fetch contacts');
      return response.json();
    },
  });

  // Also fetch companies for drawer lookup
  const { data: companies = [] } = useQuery<Array<Sponsor | Lender>>({
    queryKey: ['/api/network/companies', 'all'],
    queryFn: async () => {
      const response = await fetch('/api/network/companies?type=all');
      if (!response.ok) throw new Error('Failed to fetch companies');
      return response.json();
    },
  });

  // Filter contacts based on search
  const contacts = useMemo(() => {
    if (!searchValue.trim()) return allContacts;
    
    const searchTerm = searchValue.toLowerCase();
    return allContacts.filter(contact => {
      // Handle different contact types with different properties
      const firstName = 'firstName' in contact ? contact.firstName : '';
      const lastName = 'lastName' in contact ? contact.lastName : '';
      const fullName = `${firstName} ${lastName}`.toLowerCase();
      const email = contact.email?.toLowerCase() || '';
      const title = contact.title?.toLowerCase() || '';
      // Check company in lender contacts vs sponsor contacts
      const company = 'company' in contact ? (typeof contact.company === 'string' ? contact.company.toLowerCase() : '') : '';
      
      return fullName.includes(searchTerm) ||
             email.includes(searchTerm) ||
             title.includes(searchTerm) ||
             company.includes(searchTerm);
    });
  }, [allContacts, searchValue]);

  // Handle contact click - open parent company drawer
  const handleContactClick = (contact: SponsorContact | LenderContact) => {
    if ('sponsorId' in contact) {
      // It's a sponsor contact
      setSelectedSponsorId(contact.sponsorId);
      setSelectedLender(null);
    } else if ('lenderId' in contact) {
      // It's a lender contact - find the lender from companies
      const lender = companies.find(c => !('accountType' in c) && c.id === contact.lenderId) as Lender | undefined;
      if (lender) {
        setSelectedLender(lender);
        setSelectedSponsorId(null);
        // Trigger the drawer to open
        setTimeout(() => lenderTriggerRef.current?.click(), 0);
      }
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b h-12">
        <div className="flex items-center gap-0">
          <span className="text-sm text-muted-foreground pr-2">Contacts</span>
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
          
          {/* New Contact button */}
          <Button 
            size="sm"
            data-testid="button-create-contact"
          >
            <Plus className="w-4 h-4" />
            New Contact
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
                  placeholder="Search contacts..."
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
        <NetworkContactsTable
          contacts={contacts}
          loading={isLoading}
          onContactClick={handleContactClick}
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