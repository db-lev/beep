import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { DealNavigationEnhanced } from "@/components/layout/deal-navigation-enhanced";
import { Deal, Vault, File, Sponsor, User } from "@shared/schema";
import {
  MapPin,
  Building2,
  Check,
  FileText,
  DollarSign,
  TrendingUp,
  Image,
  CircleFadingPlus,
  CircleDashed,
  Upload,
  FolderOpen,
  FolderUp,
  Sparkles,
  Cloud,
  Link as LinkIcon,
  Send,
} from "lucide-react";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { Button } from "@/components/ui/button";
import { FileChip } from "@/components/file-chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompanySettings } from "@/hooks/use-company-settings";
import { AddContentPopover } from "@/components/add-content-popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  SiDropbox, 
  SiBox, 
  SiGoogledrive
} from 'react-icons/si';

// Function to generate property image URLs based on asset type
function getPropertyImageUrl(assetType: string | undefined, dealId: string): string {
  // Use Picsum service for reliable placeholder images with seed for consistency
  const seed = dealId.replace(/-/g, '').substring(0, 10);
  const imageId = parseInt(seed, 36) % 1000; // Convert to number between 0-999
  
  return `https://picsum.photos/seed/${imageId}/1200/250`;
}

export default function DealPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "Tuff Capital";

  const { data: deals, isLoading: dealsLoading } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });

  const { data: vaults, isLoading: vaultsLoading } = useQuery<Vault[]>({
    queryKey: ["/api/vaults"],
  });

  const { data: files, isLoading: filesLoading } = useQuery<File[]>({
    queryKey: [`/api/deals/${id}/files`],
    enabled: !!id,
  });

  const { data: sponsors, isLoading: sponsorsLoading } = useQuery<Sponsor[]>({
    queryKey: ["/api/sponsors"],
  });

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Fetch placements to check lender status
  const { data: placements, isLoading: placementsLoading } = useQuery<any[]>({
    queryKey: [`/api/deals/${id}/placements-with-details`],
    enabled: !!id,
  });

  const deal = deals?.find((d) => d.id === id);
  const vault = vaults?.find((v) => v.dealId === id);
  const dealFiles = files || [];
  const sponsor = sponsors?.find((s) => s.id === deal?.sponsorId);
  const dealCreator = users?.find((u) => u.id === deal?.createdBy) || users?.find(u => u.role === "Admin");
  
  // Check if a lev-memo already exists for this deal
  const hasLevMemo = dealFiles.some(file => file.type === 'lev-memo');
  const hasVault = !!vault; // Vault should always exist now
  const canPreparePackage = hasVault && !vault?.featuredFileId; // Can prepare package if vault exists but no featured file
  
  
  // Check lender/placement status
  const hasLenders = placements && placements.length > 0;
  const hasLaunchedLenders = placements?.some(p => p.status && p.status.toLowerCase() !== 'new');
  
  // Steps activate in sequence - each requires previous steps to be complete
  // Select Lenders is active when deal is in "Preparing Materials" status (package completed) and no lenders yet
  const canSelectLenders = deal?.status === "Preparing Materials" && !hasLenders;
  // Launch Deal is active when in "Preparing Materials" status and has lenders but none launched
  const canLaunchDeal = deal?.status === "Preparing Materials" && hasLenders && !hasLaunchedLenders;

  // Show loading state while data is being fetched
  const isLoading = dealsLoading || vaultsLoading || filesLoading || sponsorsLoading || usersLoading || placementsLoading;
  
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Loading Skeleton for Header */}
        <div className="border-b bg-white">
          <div className="px-4 py-3">
            <div className="flex items-center gap-2 mb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
          <div className="flex gap-1 px-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>

        {/* Loading Skeleton for Content */}
        <div className="p-0">
          <div className="flex size-full flex-col items-start justify-start sm:min-h-[calc(100vh-54px)] lg:flex-row">
            <div className="flex w-full min-w-0 flex-1 flex-col">
              {/* Skeleton for Cover Image */}
              <Skeleton className="h-[250px] w-full" />
              
              {/* Skeleton for Main Content */}
              <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-row items-start justify-between gap-4">
                  <div className="flex-1">
                    <Skeleton className="h-8 w-64 mb-2" />
                    <Skeleton className="h-5 w-48" />
                  </div>
                  <Skeleton className="h-9 w-32" />
                </div>
                
                {/* Skeleton for Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  ))}
                </div>
                
                {/* Skeleton for Files */}
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32 mb-3" />
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Skeleton key={i} className="h-8 w-32" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Skeleton for Sidebar */}
            <div className="w-full lg:w-[320px] border-l">
              <div className="p-4 space-y-4">
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-5 w-32" />
                </div>
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-5 w-40" />
                </div>
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-5 w-28" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-muted-foreground">Deal not found</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header with Deal Navigation */}
      <DealNavigationEnhanced
        dealName={deal.name}
        dealAddress={deal.address || ""}
        dealStatus={deal.status}
        dealId={deal.id}
        activeTab="overview"
      />

      {/* Deal Overview Content - Exact HTML Structure */}
      <div className="p-0 overflow-x-hidden overflow-y-auto flex-1">
        <div className="flex flex-col items-start justify-start sm:min-h-[calc(100vh-54px)] lg:flex-row">
          <div className="flex w-full min-w-0 flex-1 flex-col">
            {/* Cover Image Section */}
            <section>
              <div className="group relative h-[250px] w-full">
                <img
                  alt={`${deal.name} - Photo`}
                  className="h-[250px] w-full object-cover"
                  src={deal.imageUrl || getPropertyImageUrl(deal.assetType || undefined, deal.id)}
                />
              </div>
            </section>

            {/* Main Content */}
            <div className="flex flex-col gap-6 p-4">
              {/* Deal Title Section */}
              <section className="flex flex-col gap-y-4">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <h4 className="flex text-base font-medium">{deal.name}</h4>
                  <div className="flex flex-wrap items-center justify-start gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 py-1 text-xs sm:text-sm"
                    >
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="truncate max-w-[150px] sm:max-w-none">
                        {deal.address?.split(",")[0] || "30 Hudson Yards"}
                      </span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 py-1 text-xs sm:text-sm"
                    >
                      <Building2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="truncate">Office - CBD Office</span>
                    </Button>
                  </div>
                </div>
                {/* Deal Description */}
                <div className="group flex flex-col gap-2 text-gray-400 py-1 max-h-96 min-h-44">
                  Add an internal description about the deal…
                </div>
              </section>
              <hr className="w-full border-t" />
              {/* Suggested Next Steps */}
              <section className="flex flex-col gap-y-4 pr-2 sm:pr-4">
                <h5 className="text-foreground text-sm font-medium">
                  Suggested Next Steps
                </h5>
                <div className="w-full overflow-x-auto">
                  <div className="flex rounded-lg border bg-muted overflow-hidden">
                  {/* Pointer Step - Basic Info */}
                  <div className="group flex flex-1 bg-transparent relative opacity-50">
                    <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                      <div className="relative shrink-0 rounded-full border bg-white text-foreground p-2">
                        <Check className="h-4 w-4" />
                      </div>
                      <p className="text-center text-xs  font-medium text-foreground">
                        Basic Info
                      </p>
                    </div>
                    {/* Triangle Point */}
                    <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                      <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                    </div>
                  </div>
                  {/* Pointer Step - Financial Info (Always Complete) */}
                  <div className="group flex flex-1 bg-transparent relative opacity-50">
                    <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                      <div className="relative shrink-0 rounded-full border bg-white text-foreground p-2">
                        <Check className="h-4 w-4" />
                      </div>
                      <p className="text-center text-xs  font-medium text-foreground">
                        Financial Info
                      </p>
                    </div>
                    {/* Triangle Point */}
                    <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                      <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                    </div>
                  </div>
                  {/* Pointer Step - Upload Documents */}
                  {dealFiles.length === 0 ? (
                    <div className="group flex flex-1 bg-transparent relative">
                      <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                        <div className="relative shrink-0 rounded-full border p-2 border-primary bg-primary text-primary-foreground">
                          <CircleFadingPlus className="h-4 w-4" />
                        </div>
                        <AddContentPopover
                          dealId={deal.id}
                          onUploadComplete={() => {
                            queryClient.invalidateQueries({ queryKey: [`/api/deals/${deal.id}/files`] });
                          }}
                          onStorageComplete={() => {
                            queryClient.invalidateQueries({ queryKey: [`/api/deals/${deal.id}/files`] });
                          }}
                          trigger={
                            <p className="text-center text-xs font-medium text-foreground cursor-pointer hover:underline">
                              Upload Documents
                            </p>
                          }
                        />
                      </div>
                      {/* Triangle Point */}
                      <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                        <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                      </div>
                    </div>
                  ) : (
                    <div className="group flex flex-1 bg-transparent relative opacity-50">
                      <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                        <div className="relative shrink-0 rounded-full border p-2 bg-white text-foreground">
                          <Check className="h-4 w-4" />
                        </div>
                        <p className="text-center text-xs  font-medium text-foreground">
                          Upload Documents
                        </p>
                      </div>
                      {/* Triangle Point */}
                      <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                        <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                      </div>
                    </div>
                  )}
                  {/* Pointer Step - Prepare Deal Package */}
                  <div 
                    className={`group flex flex-1 bg-transparent relative ${
                      canPreparePackage 
                        ? "cursor-pointer hover:bg-green-50/50 transition-colors" 
                        : hasLevMemo 
                          ? "opacity-50" // Completed state - has opacity
                          : "" // Not yet reached state - no opacity
                    }`}
                    onClick={() => {
                      if (canPreparePackage && vault) {
                        // Navigate to vault to set up the deal package
                        setLocation(`/deals/${deal.id}/vault/${vault.id}`);
                      }
                    }}
                  >
                    <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4" data-tour="prepare-deal-package-step">
                      <div className={`relative shrink-0 rounded-full border p-2 ${
                        hasLevMemo
                          ? "bg-white text-foreground" // Completed - white background
                          : canPreparePackage
                            ? "border-green-950 bg-green-950 text-green-50" // Active - dark green
                            : "border bg-white text-foreground" // Inactive - gray
                      }`}>
                        {hasLevMemo ? (
                          <Check className="h-4 w-4" />
                        ) : canPreparePackage ? (
                          <CircleFadingPlus className="h-4 w-4" />
                        ) : (
                          <CircleDashed className="h-4 w-4" />
                        )}
                      </div>
                      <p className="text-center text-xs font-medium text-foreground">
                        Prepare Deal Package
                      </p>
                    </div>
                    {/* Triangle Point */}
                    <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                      <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                    </div>
                  </div>
                  {/* Pointer Step - Select Lenders */}
                  <div 
                    className={`group flex flex-1 bg-transparent relative ${
                      canSelectLenders
                        ? "cursor-pointer hover:bg-blue-50/50 transition-colors"
                        : hasLenders
                          ? "opacity-50" // Completed state
                          : "" // Not yet reached
                    }`}
                    onClick={() => {
                      if (canSelectLenders) {
                        setLocation(`/deals/${deal.id}/outreach/setup/lenders`);
                      }
                    }}
                  >
                    <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                      <div className={`relative shrink-0 rounded-full border p-2 ${
                        hasLenders
                          ? "bg-white text-foreground" // Completed
                          : canSelectLenders
                            ? "border-primary bg-primary text-primary-foreground" // Active
                            : "border bg-white text-foreground" // Inactive
                      }`}>
                        {hasLenders ? (
                          <Check className="h-4 w-4" />
                        ) : canSelectLenders ? (
                          <CircleFadingPlus className="h-4 w-4" />
                        ) : (
                          <CircleDashed className="h-4 w-4" />
                        )}
                      </div>
                      <p className="text-center text-xs font-medium text-foreground">
                        Select Lenders
                      </p>
                    </div>
                    {/* Triangle Point */}
                    <div className="relative block w-4 translate-x-full bg-border [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)]">
                      <div className="absolute -left-px size-full w-4 bg-muted [clip-path:_polygon(0%_0%,10%_0,100%_50%,10%_100%,0%_100%)] transition-colors"></div>
                    </div>
                  </div>
                  {/* Pointer Step - Launch Deal */}
                  <div 
                    className={`group flex flex-1 bg-transparent relative ${
                      canLaunchDeal
                        ? "cursor-pointer hover:bg-purple-50/50 transition-colors"
                        : hasLaunchedLenders
                          ? "opacity-50" // Completed state
                          : "" // Not yet reached
                    }`}
                    onClick={() => {
                      if (canLaunchDeal) {
                        // TODO: Open launch deal modal or navigate to launch page
                        setLocation(`/deals/${deal.id}/outreach`);
                      }
                    }}
                  >
                    <div className="flex flex-1 flex-col items-center gap-2 pl-4 py-4">
                      <div className={`relative shrink-0 rounded-full border p-2 ${
                        hasLaunchedLenders
                          ? "bg-white text-foreground" // Completed
                          : canLaunchDeal
                            ? "border-purple-950 bg-purple-950 text-purple-50" // Active
                            : "border bg-white text-foreground" // Inactive
                      }`}>
                        {hasLaunchedLenders ? (
                          <Check className="h-4 w-4" />
                        ) : canLaunchDeal ? (
                          <Send className="h-4 w-4" />
                        ) : (
                          <CircleDashed className="h-4 w-4" />
                        )}
                      </div>
                      <p className="text-center text-xs font-medium text-foreground">
                        Launch Deal
                      </p>
                    </div>
                    {/* No triangle for last step */}
                  </div>
                  </div>
                </div>
              </section>
              <hr className="w-full border-t" />
              {/* Resources */}
              <section className="flex flex-col gap-y-4 pr-2 sm:pr-4">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h5 className="text-foreground text-sm font-medium">
                      Resources
                    </h5>
                    <span className="text-muted-foreground text-xs font-normal">
                      Upload files (e.g. offering memorandum, sources and uses)
                      to organize your deal information with {companyName} AI
                    </span>
                  </div>
                  <div className="flex items-center justify-start gap-2">
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="whitespace-nowrap"
                      data-tour="generate-memo"
                    >
                      Create Memo
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 overflow-hidden">
                  {dealFiles.length > 0 ? (
                    <>
                      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                        {dealFiles.slice(0, 4).map((file) => (
                          <div key={file.id} className="flex-shrink-0">
                            <FileChip file={file} />
                          </div>
                        ))}
                      </div>
                      {dealFiles.length > 4 && (
                        <Link href={`/deals/${id}/resources`} className="text-primary text-sm font-medium hover:underline whitespace-nowrap flex-shrink-0">
                          See all ({dealFiles.length})
                        </Link>
                      )}
                    </>
                  ) : (
                    <p className="text-muted-foreground text-sm">No files uploaded yet</p>
                  )}
                </div>
              </section>
              <hr className="w-full border-t" />
              {/* Activity Section */}
              <section className="flex flex-col gap-y-4 pr-2 sm:pr-4">
                <h5 className="text-foreground text-sm font-medium">
                  Activity
                </h5>
              </section>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="flex flex-col items-start justify-start divide-y bg-muted border-l lg:basis-[28%] min-w-0">
            <section className="p-4 w-full">
              <DealStatusBadge status={deal.status} />
            </section>
            <section className="p-4 w-full flex flex-col">
              <p className="font-medium text-sm text-foreground mb-2">
                Sponsor
              </p>
              <div className="flex items-center gap-2.5">
                <span className="shrink-0 flex items-center justify-center bg-secondary text-muted-foreground size-10 rounded-lg">
                  <Check className="h-4 w-4" />
                </span>
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-foreground">
                    {sponsor?.name || "No sponsor assigned"}
                  </p>
                  <p className="text-muted-foreground text-sm font-normal">
                    {sponsor?.email || sponsor?.phone || "Contact not specified"}
                  </p>
                </div>
              </div>
            </section>
            <section className="p-4 w-full flex flex-col">
              <p className="font-medium text-sm text-foreground mb-2">
                Deal Team
              </p>
              <div className="flex items-center gap-2.5">
                <span className="text-sm shrink-0 flex items-center justify-center bg-secondary border border-border text-muted-foreground size-8 rounded-full">
                  {dealCreator?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                </span>
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-foreground">
                    {dealCreator?.name || "Deal Creator"}
                  </p>
                  <p className="text-muted-foreground text-sm font-normal">
                    {dealCreator?.role || "Broker"}
                  </p>
                </div>
              </div>
            </section>
            <section className="p-4 w-full flex flex-col">
              <p className="font-medium text-sm text-foreground mb-2">
                Key Dates
              </p>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 text-sm font-medium text-muted-foreground">
                  <div className="mx-0.5 size-2.5 shrink-0 rotate-45 self-center rounded-sm border border-muted-foreground bg-muted-foreground"></div>
                  <span className="grow">Deal created</span>
                  <span className="text-foreground">08/08/25</span>
                </div>
                <div className="flex gap-2 text-sm font-medium text-muted-foreground">
                  <div className="mx-0.5 size-2.5 shrink-0 rotate-45 self-center rounded-sm border border-muted-foreground bg-muted-foreground"></div>
                  <span className="grow">Loan maturity</span>
                  <span className="text-foreground">10/31/25</span>
                </div>
              </div>
            </section>
            <section className="p-4 w-full flex flex-col">
              <p className="font-medium text-sm text-foreground mb-2">
                Basic Deal Information
              </p>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1 border-b">
                <span className="grow">Loan Type</span>
                <span className="text-foreground">{deal.loanType || "Not specified"}</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">Transaction Type</span>
                <span className="text-foreground">{deal.transactionType || "Not specified"}</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">Stack Position</span>
                <span className="text-foreground">Mezzanine</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="">Address</span>
                <span className="text-right text-foreground">
                  {deal.address}
                </span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">Asset Type</span>
                <span className="text-foreground">{deal.assetType || "Not specified"}</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5">
                <span className="grow">Asset Subtype</span>
                <span className="text-foreground">CBD Office</span>
              </div>
            </section>
            <section className="p-4 w-full flex flex-col">
              <p className="font-medium text-sm text-foreground mb-2">
                Financial Information
              </p>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">Loan Amount</span>
                <span className="text-foreground">
                  {deal.loanAmount ? `$${Number(deal.loanAmount).toLocaleString()}` : "Not specified"}
                </span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">Original Purchase Date</span>
                <span className="text-foreground">01/07/19</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">In-Place Occupancy</span>
                <span className="text-foreground">86%</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5 border-b">
                <span className="grow">NOI</span>
                <span className="text-foreground">$1.33M</span>
              </div>
              <div className="flex gap-2 text-sm font-medium text-muted-foreground py-1.5">
                <span className="grow">Existing Debt</span>
                <span className="text-foreground">$14M</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
