import React, { useState, useEffect } from "react";
import { Lender, LenderProgram, LenderContact } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { MapPin, Building, CheckCircle, X, Expand, Share, MoreHorizontal, Trash2, Archive, Maximize2, ArrowRightToLine, ExternalLink, Mail, Phone, ChevronDown, Search, Zap, TrendingUp } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { humanReadable, LenderCompanyAvatar } from "./LenderCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { cn, formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Deal } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LenderDealsContent } from "./LenderDealsContent";
import { EntityFilesTable } from "@/components/entity-files/EntityFilesTable";

interface ProgramCardProps {
  program: LenderProgram;
}

function ProgramCard({ program }: ProgramCardProps) {
  const formatLoanSize = (options: { min?: number | string | null, max?: number | string | null }) => {
    const { min, max } = options;
    const minNum = min ? (typeof min === 'string' ? parseFloat(min) : min) : null;
    const maxNum = max ? (typeof max === 'string' ? parseFloat(max) : max) : null;
    
    if (!minNum && !maxNum) return "Not specified";
    if (!minNum) return `Up to $${(maxNum! / 1000000).toFixed(0)}M`;
    if (!maxNum) return `From $${(minNum / 1000000).toFixed(0)}M`;
    return `$${(minNum / 1000000).toFixed(0)}M-$${(maxNum / 1000000).toFixed(0)}M`;
  };

  const formatLoanTypes = (loanTypes?: string[] | null) => {
    if (!loanTypes || loanTypes.length === 0) return "Various";
    const filtered = loanTypes.filter(Boolean);
    return filtered.map(type => humanReadable(type)).join(", ");
  };

  const isDraftProgram = program.status === "draft";

  // Description list items
  const descriptionListItems = [
    { 
      label: 'Property Location', 
      values: program.sponsorStates?.filter(Boolean) || []
    },
    {
      label: 'Asset Types',
      values: program.assetTypeNames?.filter(Boolean) || [],
    },
    { 
      label: 'Recourse Types', 
      values: program.recourseTypes?.filter(Boolean).map(type => humanReadable(type)) || []
    },
    { 
      label: 'Capital Source', 
      values: program.capitalSourceType ? [humanReadable(program.capitalSourceType)] : []
    },
    {
      label: 'Positions',
      values: program.positions?.filter(Boolean).map(pos => humanReadable(pos)) || []
    },
    {
      label: 'Depository Requirement',
      values: program.depositoryRequirement ? [humanReadable(program.depositoryRequirement)] : []
    }
  ].filter(item => item.values.length > 0);

  return (
    <TooltipProvider>
      <div className="group bg-muted flex flex-col rounded-2xl border shadow-md transition-all lg:flex-row">
        {/* Left section */}
        <dl className="relative flex flex-col items-center gap-2 rounded-t-2xl bg-accent px-4 py-8 transition-colors lg:w-64 lg:rounded-none lg:rounded-l-2xl">
          <dt className="sr-only">Title</dt>
          <dd className="text-center font-semibold">
            {program.title}
          </dd>
          <div className="flex flex-col gap-1 text-center text-sm text-muted-foreground">
            <dt className="sr-only">Loan Types</dt>
            <dd>{formatLoanTypes(program.loanTypes)}</dd>
            <dt className="sr-only">Loan Amounts</dt>
            <dd>
              {formatLoanSize({
                min: program.minLoanAmount,
                max: program.maxLoanAmount,
              })}
            </dd>
          </div>
          {isDraftProgram ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Badge variant="secondary">Compiled from transactional data</Badge>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>This program is based on public data and is pending verification</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Badge variant="default" className="gap-1">
                    <CheckCircle size={12} />
                    Verified Program
                  </Badge>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>This program has been verified by the lender</p>
              </TooltipContent>
            </Tooltip>
          )}
        </dl>
        
        {/* Right section - description list */}
        <dl className="flex flex-1 flex-col divide-y p-4">
          {descriptionListItems.map((item, i) => (
            <div
              key={i}
              className="flex items-baseline justify-between gap-2 py-2 first:pt-0 last:pb-0"
            >
              <dt className="text-start text-xs text-muted-foreground">
                {item.label}
              </dt>
              <dd className="flex flex-wrap gap-1">
                {item.values.slice(0, 2).map((value, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {value}
                  </Badge>
                ))}
                {item.values.length > 2 && (
                  <Badge variant="secondary" className="text-xs">
                    +{item.values.length - 2}
                  </Badge>
                )}
              </dd>
            </div>
          ))}
          
          {descriptionListItems.length === 0 && (
            <div className="py-4 text-center text-sm text-muted-foreground">
              Program details not available
            </div>
          )}
        </dl>
      </div>
    </TooltipProvider>
  );
}

function ProgramsTab({ 
  lenderId, 
  selectedProgramId, 
  onProgramSelect 
}: { 
  lenderId: string;
  selectedProgramId?: string;
  onProgramSelect?: (programId: string) => void;
}) {
  const { data: programs = [], isLoading, error } = useQuery<LenderProgram[]>({
    queryKey: [`/api/lenders/${lenderId}/programs`],
  });

  // Auto-select first program when data loads
  useEffect(() => {
    if (programs.length > 0 && !selectedProgramId && onProgramSelect) {
      onProgramSelect(programs[0].id);
    }
  }, [programs, selectedProgramId, onProgramSelect]);

  if (isLoading) {
    return <div className="p-8">Loading programs...</div>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-muted-foreground">Failed to load programs</p>
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-muted-foreground">No programs available for this lender</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {programs.map((program) => (
        <div
          key={program.id}
          onClick={() => onProgramSelect?.(program.id)}
          className={cn(
            "cursor-pointer transition-all",
            selectedProgramId === program.id && "ring-2 ring-primary ring-offset-2 rounded-2xl"
          )}
        >
          <ProgramCard program={program} />
        </div>
      ))}
    </div>
  );
}

function ProgramsSummary({ programs }: { programs: LenderProgram[] }) {
  // Aggregate program data
  const loanTypes = new Set<string>();
  const recourseTypes = new Set<string>();
  const capitalSources = new Set<string>();
  const assetTypes = new Set<string>();
  let minLoan = Infinity;
  let maxLoan = 0;

  programs.forEach(program => {
    program.loanTypes?.forEach(type => type && loanTypes.add(type));
    program.recourseTypes?.forEach(type => type && recourseTypes.add(type));
    if (program.capitalSourceType) capitalSources.add(program.capitalSourceType);
    program.assetTypeNames?.forEach(type => type && assetTypes.add(type));
    
    const min = program.minLoanAmount ? (typeof program.minLoanAmount === 'string' ? parseFloat(program.minLoanAmount) : program.minLoanAmount) : 0;
    const max = program.maxLoanAmount ? (typeof program.maxLoanAmount === 'string' ? parseFloat(program.maxLoanAmount) : program.maxLoanAmount) : 0;
    if (min > 0 && min < minLoan) minLoan = min;
    if (max > maxLoan) maxLoan = max;
  });

  const formatLoanRange = () => {
    if (minLoan === Infinity && maxLoan === 0) return "Not specified";
    if (minLoan === Infinity) return `Up to $${(maxLoan / 1000000).toFixed(0)}M`;
    if (maxLoan === 0) return `From $${(minLoan / 1000000).toFixed(0)}M`;
    return `$${(minLoan / 1000000).toFixed(0)}M-$${(maxLoan / 1000000).toFixed(0)}M`;
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="font-semibold text-sm mb-4">Parameters</h3>
        
        <div className="space-y-4">
          {loanTypes.size > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Loan Types</p>
              <div className="flex flex-wrap gap-1">
                {Array.from(loanTypes).slice(0, 3).map(type => (
                  <Badge key={type} variant="secondary" className="text-xs">
                    {humanReadable(type)}
                  </Badge>
                ))}
                {loanTypes.size > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{loanTypes.size - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {recourseTypes.size > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Recourse</p>
              <div className="flex flex-wrap gap-1">
                {Array.from(recourseTypes).map(type => (
                  <Badge key={type} variant="secondary" className="text-xs">
                    {humanReadable(type)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {capitalSources.size > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Capital Source</p>
              <div className="flex flex-wrap gap-1">
                {Array.from(capitalSources).map(source => (
                  <Badge key={source} variant="secondary" className="text-xs">
                    {humanReadable(source)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {(minLoan !== Infinity || maxLoan > 0) && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Loan Amount</p>
              <p className="text-sm font-medium">{formatLoanRange()}</p>
            </div>
          )}

          {assetTypes.size > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Asset Types</p>
              <div className="flex flex-wrap gap-1">
                {Array.from(assetTypes).slice(0, 4).map(type => (
                  <Badge key={type} variant="secondary" className="text-xs">
                    {type}
                  </Badge>
                ))}
                {assetTypes.size > 4 && (
                  <Badge variant="secondary" className="text-xs">
                    +{assetTypes.size - 4}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// At a Glance component for Notes and Emails tabs
function AtAGlanceSidebar({ lender }: { lender: Lender }) {
  // Fetch real contacts from the database
  const { data: contacts = [], isLoading: contactsLoading } = useQuery<LenderContact[]>({
    queryKey: [`/api/lenders/${lender.id}/contacts`],
  });

  return (
    <div className="h-full overflow-y-auto">
      {/* At a Glance Section */}
      <div className="p-6 border-b">
        <h3 className="font-semibold text-sm mb-4">At a Glance</h3>
        
        {/* Metrics with dropdowns */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Loans Originated</span>
            <Button variant="ghost" size="sm" className="h-7 px-2">
              <span className="text-sm">-</span>
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Volume Originated</span>
            <Button variant="ghost" size="sm" className="h-7 px-2">
              <span className="text-sm">-</span>
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Median Loan Amount</span>
            <Button variant="ghost" size="sm" className="h-7 px-2">
              <span className="text-sm">-</span>
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Badges Section */}
        <div className="flex flex-wrap gap-2 mt-6">
          <Badge variant="secondary" className="text-xs bg-green-100">
            Actively Lending
          </Badge>
          
          {lender.headquarterCity && lender.headquarterState && (
            <Badge variant="secondary" className="text-xs">
              {lender.headquarterCity}, {lender.headquarterState}
            </Badge>
          )}
          
          {lender.website && (
            <Badge 
              variant="secondary" 
              className="text-xs cursor-pointer bg-blue-200 hover:text-blue-700"
              onClick={() => window.open(lender.website, '_blank')}
            >
              <span>{lender.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
              <ExternalLink className="ml-1 h-3 w-3" />
            </Badge>
          )}
        </div>
      </div>

      {/* Contacts Section */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Contacts</h3>
          <Button variant="outline" size="sm" className="h-8">
            Add New
          </Button>
        </div>

        <div className="space-y-4">
          {contactsLoading ? (
            <div className="text-sm text-muted-foreground">Loading contacts...</div>
          ) : contacts.length === 0 ? (
            <div className="text-sm text-muted-foreground">No contacts found</div>
          ) : (
            contacts.map((contact) => {
              const fullName = [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Unknown';
              const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase();
              
              return (
                <div key={contact.id} className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-sm">{fullName}</p>
                        {contact.title && (
                          <p className="text-xs text-muted-foreground truncate">{contact.title}</p>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="mt-2 space-y-1">
                      {contact.email && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span>{contact.email}</span>
                        </div>
                      )}
                      {contact.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{contact.phone}</span>
                        </div>
                      )}
                      {contact.city && contact.state && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{contact.city}, {contact.state}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// Deals sidebar component 
function DealsSidebar({ lender }: { lender: Lender }) {
  // Fetch deals for this lender
  const { data: deals = [], isLoading } = useQuery<Deal[]>({
    queryKey: [`/api/lenders/${lender.id}/deals`],
  });

  // Calculate deal statistics
  const totalDeals = deals.length;
  const activeDeals = deals.filter(d => d.status === 'active').length;
  const totalLoanAmount = deals.reduce((sum, deal) => {
    const amount = deal.loanAmount ? (typeof deal.loanAmount === 'string' ? parseFloat(deal.loanAmount) : deal.loanAmount) : 0;
    return sum + amount;
  }, 0);

  const dealsByType = deals.reduce((acc, deal) => {
    const type = deal.type || 'other';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-32 mb-4" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      {/* Deal Statistics */}
      <div className="p-6 border-b">
        <h3 className="font-semibold text-sm mb-4">Deal Summary</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Deals</span>
            <span className="text-sm font-medium">{totalDeals}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Active Deals</span>
            <span className="text-sm font-medium">{activeDeals}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Loan Volume</span>
            <span className="text-sm font-medium">{formatCurrency(totalLoanAmount)}</span>
          </div>
        </div>
      </div>

      {/* Deal Types */}
      {Object.keys(dealsByType).length > 0 && (
        <div className="p-6 border-b">
          <h3 className="font-semibold text-sm mb-4">By Deal Type</h3>
          <div className="space-y-2">
            {Object.entries(dealsByType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground capitalize">{humanReadable(type)}</span>
                <Badge variant="secondary" className="text-xs">
                  {count}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Deals */}
      {deals.length > 0 && (
        <div className="p-6">
          <h3 className="font-semibold text-sm mb-4">Recent Deals</h3>
          <div className="space-y-3">
            {deals.slice(0, 3).map(deal => (
              <div key={deal.id} className="flex items-start gap-3">
                <div className="mt-1">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">{deal.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {humanReadable(deal.type || '')} • {formatCurrency(deal.loanAmount || 0)}
                  </p>
                </div>
              </div>
            ))}
            {deals.length > 3 && (
              <p className="text-xs text-muted-foreground text-center pt-2">
                +{deals.length - 3} more deals
              </p>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {deals.length === 0 && (
        <div className="p-6 text-center">
          <div className="py-12">
            <Building className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No deals found</p>
            <p className="text-xs text-muted-foreground mt-2">
              Deals will appear here once placements are made
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Files sidebar for Files tab
function FilesSidebar({ lender }: { lender: Lender }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
        <h3 className="font-semibold text-sm mb-4">File Information</h3>
        
        <div className="space-y-4">
          {/* File categories */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Document Categories</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Term Sheets</span>
                <Badge variant="secondary" className="text-xs">Available</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">LOIs</span>
                <Badge variant="outline" className="text-xs">Not Available</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Approvals</span>
                <Badge variant="outline" className="text-xs">Not Available</Badge>
              </div>
            </div>
          </div>
          
          {/* File stats */}
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground mb-2">Quick Stats</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Files</span>
                <span className="text-sm font-medium">-</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Updated</span>
                <span className="text-sm font-medium">-</span>
              </div>
            </div>
          </div>
          
          {/* Help text */}
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Files shown here are documents specifically associated with this lender, such as term sheets, LOIs, and approval documents.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Pulse Updates sidebar for Insights tab
function PulseUpdatesSidebar({ lender }: { lender: Lender }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Pulse Updates</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-xs">
                All Types
                <ChevronDown className="ml-1 h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>All Types</DropdownMenuItem>
              <DropdownMenuItem>Market Updates</DropdownMenuItem>
              <DropdownMenuItem>Requirements</DropdownMenuItem>
              <DropdownMenuItem>Activity</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search" 
            className="pl-9 h-8 text-sm"
          />
        </div>
        
        {/* Pulse items */}
        <div className="space-y-4">
          {/* Hardcoded pulse item */}
          <div className="flex gap-3">
            <div className="mt-1">
              <div className="h-2 w-2 rounded-full bg-orange-500" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">Has lending presence in Los Angeles market</p>
              <p className="text-xs text-muted-foreground">Boutique Hotel • Heavy Bridge • Primary Market</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Program Details sidebar for Programs tab
function ProgramDetailsSidebar({ program }: { program: LenderProgram | null }) {
  if (!program) {
    return (
      <div className="p-6 text-center">
        <div className="py-12">
          <p className="text-sm text-muted-foreground">Select a program to view details</p>
        </div>
      </div>
    );
  }

  const formatLoanAmount = () => {
    const min = program.minLoanAmount ? (typeof program.minLoanAmount === 'string' ? parseFloat(program.minLoanAmount) : program.minLoanAmount) : null;
    const max = program.maxLoanAmount ? (typeof program.maxLoanAmount === 'string' ? parseFloat(program.maxLoanAmount) : program.maxLoanAmount) : null;
    
    if (!min && !max) return null;
    if (!min && max) return `Up to $${(max / 1000000).toFixed(0)}M`;
    if (min && !max) return `From $${(min / 1000000).toFixed(0)}M`;
    if (min && max) return `$${(min / 1000000).toFixed(0)}-${(max / 1000000).toFixed(0)}M`;
    return null;
  };

  const loanAmount = formatLoanAmount();

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
        <h3 className="font-semibold text-sm mb-4">{program.title || "Program Details"}</h3>
        
        {/* Parameters Section */}
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-3">Parameters</h4>
            
            {/* Loan Types */}
            {program.loanTypes && program.loanTypes.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Loan Types</p>
                <div className="flex flex-wrap gap-1">
                  {program.loanTypes.filter(Boolean).map((type, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {humanReadable(type)}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {/* Recourse */}
            {program.recourseTypes && program.recourseTypes.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Recourse</p>
                <div className="flex flex-wrap gap-1">
                  {program.recourseTypes.filter(Boolean).map((type, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {humanReadable(type)}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {/* Capital Source */}
            {program.capitalSourceType && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Capital Source</p>
                <Badge variant="secondary" className="text-xs">
                  {humanReadable(program.capitalSourceType)}
                </Badge>
              </div>
            )}
            
            {/* Loan Amount */}
            {loanAmount && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Loan Amount</p>
                <p className="text-sm font-medium">{loanAmount}</p>
              </div>
            )}
            
            {/* Asset Types */}
            {program.assetTypeNames && program.assetTypeNames.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Asset Types</p>
                <div className="space-y-2">
                  {program.assetTypeNames.filter(Boolean).map((type, idx) => (
                    <div key={idx}>
                      <Badge variant="secondary" className="text-xs">
                        {type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface LenderDetailDrawerProps {
  lender: Lender;
  children: React.ReactNode;
  defaultTab?: string;
}

export function LenderDetailDrawer({ lender, children, defaultTab = "programs" }: LenderDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState<string | undefined>();
  
  const { data: programs = [] } = useQuery<LenderProgram[]>({
    queryKey: [`/api/lenders/${lender.id}/programs`],
  });

  // Get selected program data
  const selectedProgram = programs.find(p => p.id === selectedProgramId) || null;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-[1280px] p-0 [&>button]:hidden overflow-y-auto">
        {/* 2-COLUMN CONTAINER - STARTS AT THE VERY TOP */}
        <div className="flex min-h-full">
          {/* LEFT COLUMN - Contains ALL existing content including nav */}
          <div className="flex-1 flex flex-col bg-white relative">
            {/* Sheet Nav - Sticky at top */}
            <div className="sticky top-0 z-10 bg-white border-b p-2">
              <div className="flex items-center justify-between">
                {/* Close & Expand Button */}
                <div className="flex items-center text-sm text-muted-foreground gap-2">
                  {/* Close Button */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsOpen(false)}
                    className="px-2 py-2 text-gray-500"
                  >
                    <ArrowRightToLine className="w-4 h-4" />
                  </Button>
                  {/* Expand Button */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="px-2 py-2 text-gray-500"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Right Nav Actions */}
                <div className="flex items-center gap-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="px-2 py-2 text-gray-500"
                  >
                    <Share className="w-4 h-4" />
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="px-2 py-2 text-gray-500"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Trash2 />
                        Delete
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Archive />
                        Archive
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
            
            {/* Header Section */}
            <div className="px-6 pt-4 pb-4">
              <div className="flex items-start gap-3">
                <LenderCompanyAvatar size="lg" src={lender.squareLogoUrl || lender.logoUrl} />
                <div className="flex-1">
                  <h2 className="text-lg font-medium">{lender.name}</h2>
                  <p className="text-sm text-muted-foreground">
                     {humanReadable(lender.type)} • {lender.headquarterCity && lender.headquarterState ? `${lender.headquarterCity}, ${lender.headquarterState}` : "Location not specified"}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tabs - Updated for better scroll behavior */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="px-6 border-b border-gray-100">
                <TabsList variant="underline">
                  <TabsTrigger value="notes" variant="underline">Notes</TabsTrigger>
                  <TabsTrigger value="emails" variant="underline">Emails</TabsTrigger>
                  <TabsTrigger value="files" variant="underline">Files</TabsTrigger>
                  <TabsTrigger value="deals" variant="underline">Deals</TabsTrigger>
                  <TabsTrigger value="insights" variant="underline">Insights</TabsTrigger>
                  <TabsTrigger value="programs" variant="underline">Programs</TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1">
                <TabsContent value="notes" className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium mb-2">Notes</h3>
                      <div className="relative">
                        <Textarea
                          placeholder="Add notes about this lender..."
                          className="min-h-[100px]"
                          defaultValue={lender.notes || ""}
                        />
                        <div className="absolute bottom-0 right-0 p-3">
                          <Button size="sm">Save Notes</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="emails" className="p-6">
                  <div className="space-y-6">
                    <div className="flex gap-2 items-center">
                      <Button variant="outline">
                        Deals
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                      <Button variant="outline">
                        Date
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                      <Button variant="outline">
                        Participants
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost">
                        Clear Filters
                      </Button>
                    </div>
                    <div className="bg-muted p-4 flex flex-col items-center min-h-40 justify-center">
                      <p className="text-base text-foreground text-center font-medium">No Messages Exchanged Yet
</p>
                      <p className="text-sm text-muted-foreground text-center">You haven't exchanged any messages with this lender.</p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="files" className="px-0">
                  <EntityFilesTable 
                    entityType="lender" 
                    entityId={lender.id} 
                    entityName={lender.name}
                  />
                </TabsContent>
                
                <TabsContent value="deals" className="px-0">
                  <LenderDealsContent lenderId={lender.id} />
                </TabsContent>
                
                <TabsContent value="insights" className="p-6">
                  <div className="space-y-6">
                    {lender.generalDescription && (
                      <div>
                        <p className="text-sm text-muted-foreground">{lender.generalDescription}</p>
                      </div>
                    )}
                    {/* Program Coverage Section */}
                    <div className="pt-6 border-t">
                      <div className="flex justify-between items-center">
                        <h3 className="text-base font-medium mb-4">Program Coverage</h3>
                        <Button variant="outline">
                          Explore {programs.length} Programs
                        </Button>
                      </div>
                      
                      {/* Asset Types Grid */}
                      {(() => {
                        const allAssetTypes = new Set<string>();
                        programs.forEach(program => {
                          program.assetTypeNames?.forEach(type => {
                            if (type) allAssetTypes.add(type);
                          });
                        });
                        
                        const assetTypeIcons: Record<string, string> = {
                          'Multifamily': '🏢',
                          'Office': '🏪', 
                          'Retail': '🛒',
                          'Industrial': '🏭',
                          'Hospitality': '🏨',
                          'Specialty': '🏛️'
                        };
                        
                        return allAssetTypes.size > 0 ? (
                          <div className="grid grid-cols-2 gap-0 mb-6">
                            {Array.from(allAssetTypes).map(type => (
                              <div key={type} className="flex items-center gap-2 p-3 border-b">
                                <span className="text-2xl">{assetTypeIcons[type] || '🏢'}</span>
                                <span className="text-sm font-medium">{type}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground mb-4">No asset types available</p>
                        );
                      })()}
                    </div>
                    
                    {/* Existing insights content */}
                    
                  </div>
                </TabsContent>
                
                <TabsContent value="programs">
                  <ProgramsTab 
                    lenderId={lender.id} 
                    selectedProgramId={selectedProgramId}
                    onProgramSelect={setSelectedProgramId}
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>
          
          {/* RIGHT COLUMN - Full height, fixed width sidebar */}
          <div className="hidden sm:block w-[420px] bg-muted">
            {/* Conditional content based on active tab */}
            {(activeTab === "notes" || activeTab === "emails") && (
              <AtAGlanceSidebar lender={lender} />
            )}
            
            {activeTab === "files" && (
              <FilesSidebar lender={lender} />
            )}
            
            {activeTab === "deals" && (
              <DealsSidebar lender={lender} />
            )}
            
            {activeTab === "insights" && (
              <PulseUpdatesSidebar lender={lender} />
            )}
            
            {activeTab === "programs" && (
              <ProgramDetailsSidebar program={selectedProgram} />
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}