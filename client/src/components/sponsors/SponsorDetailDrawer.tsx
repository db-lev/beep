import React, { useState } from "react";
import { Sponsor, SponsorContact, Deal } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowRightToLine, Maximize2, Share, MoreHorizontal, Trash2, Archive, Building2, MapPin, Users, Calendar, DollarSign, TrendingUp, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { formatCurrency } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EntityFilesTable } from "@/components/entity-files/EntityFilesTable";

// Sponsor Company Avatar component (similar to LenderCompanyAvatar)
function SponsorCompanyAvatar({ size = "md", src }: { size?: "sm" | "md" | "lg"; src?: string | null }) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12"
  };

  return (
    <Avatar className={cn("rounded", sizeClasses[size])}>
      <AvatarFallback className="rounded bg-muted">
        <Building2 className={cn("text-muted-foreground", size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5")} />
      </AvatarFallback>
    </Avatar>
  );
}

// At a Glance Sidebar for Sponsor (matching market tab design)
function AtAGlanceSidebar({ sponsor }: { sponsor: Sponsor }) {
  const { data: contacts = [] } = useQuery<SponsorContact[]>({
    queryKey: [`/api/sponsors/${sponsor.id}/contacts`],
  });

  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: [`/api/deals`],
    queryFn: async () => {
      const response = await fetch(`/api/deals`);
      if (!response.ok) throw new Error('Failed to fetch deals');
      const allDeals = await response.json();
      return allDeals.filter((deal: Deal) => deal.sponsorId === sponsor.id);
    },
  });

  const totalVolume = deals.reduce((sum, deal) => {
    const amount = typeof deal.loanAmount === 'string' 
      ? parseFloat(deal.loanAmount.replace(/[^0-9.-]+/g, "")) 
      : (deal.loanAmount || 0);
    return sum + amount;
  }, 0);

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.[0] || '';
    const last = lastName?.[0] || '';
    return (first + last).toUpperCase() || '??';
  };

  return (
    <div className="flex flex-col h-full">
      {/* At a Glance Section */}
      <div className="p-6 border-b">
        <h3 className="text-sm font-medium mb-4">At a Glance</h3>
        
        <div className="space-y-3">
          {/* Expandable Stats */}
          <div className="flex items-center justify-between">
            <span className="text-sm">Deals Originated</span>
            <span className="text-sm font-medium">{deals.length}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Volume Originated</span>
            <span className="text-sm font-medium">
              {totalVolume > 0 ? `$${(totalVolume / 1000000).toFixed(1)}M` : '-'}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Active Deals</span>
            <span className="text-sm font-medium">
              {deals.filter(d => d.status !== 'Closed' && d.status !== 'Archived').length}
            </span>
          </div>
        </div>
        
        {/* Location and Email */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Active Sponsor
            </Badge>
            {sponsor.city && sponsor.state && (
              <span className="text-sm text-muted-foreground">
                {sponsor.city}, {sponsor.state}
              </span>
            )}
          </div>
          
          {sponsor.email && (
            <a 
              href={`mailto:${sponsor.email}`}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              {sponsor.email}
            </a>
          )}
        </div>
      </div>
      
      {/* Contacts Section */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium">Contacts</h3>
            <Button variant="outline" size="sm">
              Add New
            </Button>
          </div>
          
          <div className="space-y-2">
            {contacts.length > 0 ? (
              contacts.map((contact) => (
                <div key={contact.id} className="flex items-start gap-3 py-2">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium shrink-0">
                    {getInitials(contact.firstName, contact.lastName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">
                      {contact.firstName} {contact.lastName}
                    </div>
                    {contact.title && (
                      <div className="text-xs text-muted-foreground">
                        {contact.title}
                      </div>
                    )}
                    {contact.email && (
                      <a 
                        href={`mailto:${contact.email}`}
                        className="text-xs text-muted-foreground hover:text-primary block"
                      >
                        {contact.email}
                      </a>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No contacts yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Files Sidebar for Sponsor
function FilesSidebar({ sponsor }: { sponsor: Sponsor }) {
  return (
    <div className="p-6">
      <h3 className="text-sm font-medium mb-4">File Information</h3>
      
      <div className="space-y-4">
        {/* Document Categories */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Document Categories</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Financial Statements</span>
              <Badge variant="secondary" className="text-xs">Available</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Business Plans</span>
              <Badge variant="outline" className="text-xs">Not Available</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Entity Documents</span>
              <Badge variant="outline" className="text-xs">Not Available</Badge>
            </div>
          </div>
        </div>
        
        {/* File Stats */}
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
        
        {/* Help Text */}
        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            Files shown here are borrower documents associated with this sponsor, such as financial statements, business plans, and entity documents.
          </p>
        </div>
      </div>
    </div>
  );
}

// Deals Sidebar for Sponsor (same as lender)
function DealsSidebar({ sponsor }: { sponsor: Sponsor }) {
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: [`/api/deals`],
    queryFn: async () => {
      const response = await fetch(`/api/deals`);
      if (!response.ok) throw new Error('Failed to fetch deals');
      const allDeals = await response.json();
      return allDeals.filter((deal: Deal) => deal.sponsorId === sponsor.id);
    },
  });

  const activeDealCount = deals.filter(d => 
    d.status !== 'Closed' && d.status !== 'Archived'
  ).length;

  const totalVolume = deals.reduce((sum, deal) => {
    const amount = typeof deal.loanAmount === 'string' 
      ? parseFloat(deal.loanAmount.replace(/[^0-9.-]+/g, "")) 
      : (deal.loanAmount || 0);
    return sum + amount;
  }, 0);

  return (
    <div className="p-6">
      <h3 className="text-sm font-medium mb-4">Deal Summary</h3>
      
      <div className="space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-2xl font-semibold">{deals.length}</p>
            <p className="text-xs text-muted-foreground">Total Deals</p>
          </div>
          
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-2xl font-semibold">{activeDealCount}</p>
            <p className="text-xs text-muted-foreground">Active Deals</p>
          </div>
        </div>
        
        {totalVolume > 0 && (
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-lg font-semibold">
              ${(totalVolume / 1000000).toFixed(1)}M
            </p>
            <p className="text-xs text-muted-foreground">Total Volume</p>
          </div>
        )}
        
        <Separator />
        
        {/* Recent Deals */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium text-muted-foreground">Recent Deals</h4>
          
          {deals.slice(0, 3).map(deal => (
            <div key={deal.id} className="space-y-1">
              <p className="text-sm font-medium">{deal.name}</p>
              <p className="text-xs text-muted-foreground">
                {deal.address || 'No address'}
              </p>
              <Badge variant="secondary" className="text-xs">
                {deal.status}
              </Badge>
            </div>
          ))}
          
          {deals.length === 0 && (
            <p className="text-sm text-muted-foreground">No deals yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Sponsor Deals Content (similar to LenderDealsContent)
function SponsorDealsContent({ sponsorId }: { sponsorId: string }) {
  const [, setLocation] = useLocation();
  const { data: deals = [], isLoading, error } = useQuery<Deal[]>({
    queryKey: [`/api/deals`],
    queryFn: async () => {
      const response = await fetch(`/api/deals`);
      if (!response.ok) throw new Error('Failed to fetch deals');
      const allDeals = await response.json();
      return allDeals.filter((deal: Deal) => deal.sponsorId === sponsorId);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-destructive">Failed to load deals</p>
      </div>
    );
  }

  if (!deals || deals.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground">No deals found for this sponsor</p>
        <p className="text-xs text-muted-foreground mt-1">Deals will appear here once they are created</p>
      </div>
    );
  }

  const handleRowClick = (dealId: string) => {
    setLocation(`/deals/${dealId}`);
  };

  return (
    <div className="px-0 pb-6 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deal Name</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Loan Amount</TableHead>
            <TableHead>Asset Type</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow 
              key={deal.id}
              onClick={() => handleRowClick(deal.id)}
              className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
            >
              <TableCell className="font-medium">
                {deal.name}
              </TableCell>
              <TableCell>
                <div className="space-y-0.5">
                  {deal.addressStreet && (
                    <div className="text-sm">{deal.addressStreet}</div>
                  )}
                  {(deal.addressCity || deal.addressState || deal.addressZip) && (
                    <div className="text-sm text-muted-foreground">
                      {[deal.addressCity, deal.addressState, deal.addressZip]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  )}
                  {!deal.addressStreet && !deal.addressCity && !deal.addressState && (
                    <div className="text-sm text-muted-foreground">No address</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <DealStatusBadge status={deal.status} />
              </TableCell>
              <TableCell className="text-right">
                {deal.loanAmount ? formatCurrency(Number(deal.loanAmount)) : 'N/A'}
              </TableCell>
              <TableCell className="text-sm">
                {deal.assetType || '-'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

interface SponsorDetailDrawerProps {
  sponsorId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SponsorDetailDrawer({ sponsorId, open, onOpenChange }: SponsorDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState("notes");
  const [isOpen, setIsOpen] = useState(open);

  // Sync isOpen with open prop
  React.useEffect(() => {
    setIsOpen(open);
  }, [open]);

  // Fetch sponsor details
  const { data: sponsor } = useQuery<Sponsor>({
    queryKey: [`/api/sponsors/${sponsorId}`],
    queryFn: async () => {
      const response = await fetch(`/api/sponsors/${sponsorId}`);
      if (!response.ok) throw new Error('Failed to fetch sponsor');
      return response.json();
    },
    enabled: isOpen && !!sponsorId,
  });

  if (!sponsor) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(newOpen) => {
      setIsOpen(newOpen);
      onOpenChange(newOpen);
    }}>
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
                    onClick={() => {
                      setIsOpen(false);
                      onOpenChange(false);
                    }}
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
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Archive className="h-4 w-4 mr-2" />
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
                <SponsorCompanyAvatar size="lg" />
                <div className="flex-1">
                  <h2 className="text-lg font-medium">{sponsor.name || sponsor.company || 'Sponsor'}</h2>
                  <p className="text-sm text-muted-foreground">
                    {sponsor.accountType === 'personal' ? 'Personal' : 'Business'} Account • {sponsor.city && sponsor.state ? `${sponsor.city}, ${sponsor.state}` : "Location not specified"}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tabs - EXACTLY like lender sheet */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="px-6 border-b border-gray-100">
                <TabsList variant="underline">
                  <TabsTrigger value="notes" variant="underline">Notes</TabsTrigger>
                  <TabsTrigger value="profile" variant="underline">Profile</TabsTrigger>
                  <TabsTrigger value="files" variant="underline">Files</TabsTrigger>
                  <TabsTrigger value="deals" variant="underline">Deals</TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1">
                <TabsContent value="notes" className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium mb-2">Notes</h3>
                      <div className="relative">
                        <Textarea
                          placeholder="Add notes about this sponsor..."
                          className="min-h-[100px]"
                          defaultValue={sponsor.notes || ""}
                        />
                        <div className="absolute bottom-0 right-0 p-3">
                          <Button size="sm">Save Notes</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="profile" className="p-6">
                  {/* Empty as requested */}
                  <div className="text-sm text-muted-foreground">
                    Profile information coming soon...
                  </div>
                </TabsContent>
                
                <TabsContent value="files" className="px-0">
                  <EntityFilesTable 
                    entityType="sponsor" 
                    entityId={sponsor.id} 
                    entityName={sponsor.name || sponsor.company || 'Sponsor'}
                  />
                </TabsContent>
                
                <TabsContent value="deals">
                  <SponsorDealsContent sponsorId={sponsor.id} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
          
          {/* RIGHT COLUMN - Full height, fixed width sidebar */}
          <div className="hidden sm:block w-[420px] bg-muted">
            {/* Conditional content based on active tab */}
            {(activeTab === "notes" || activeTab === "profile") && (
              <AtAGlanceSidebar sponsor={sponsor} />
            )}
            
            {activeTab === "files" && (
              <FilesSidebar sponsor={sponsor} />
            )}
            
            {activeTab === "deals" && (
              <DealsSidebar sponsor={sponsor} />
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}