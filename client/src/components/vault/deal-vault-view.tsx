import { useState } from "react";
import { VaultFilesContainer } from "@/components/vault/vault-files-container";
import { ChecklistPage } from "@/components/checklist/checklist-page";
import { UserAvatar } from "@/components/ui/user-avatar";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { ShareVaultPopoverV2 } from "@/components/vault/share-vault-popover";
import { VaultSelector } from "@/components/vault/vault-selector";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, BarChart3, RefreshCw, Layout, MessageSquare, Expand, Share, Sparkles } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DealAgentChat } from "@/components/deal-agent-chat";
import { DealPackageModal } from "@/components/deal-package-modal";
import { LevSparkle } from "@/components/icons/lev-sparkle";
import sampleOMImage from "@assets/Sample OM_1754878056819.jpg";
import placeholderImage from "@assets/Placeholder-FInal_1755743048993.jpg";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { isVaultAccessible } from "@shared/placement-status";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

interface DealVaultViewProps {
  deal: any;
  vault: any;
  user: any;
  vaultLenders: any[];
  allLenders: any[];
  allSponsors: any[];
}

export function DealVaultView({ 
  deal, 
  vault, 
  user, 
  vaultLenders, 
  allLenders, 
  allSponsors
}: DealVaultViewProps) {
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const selectedVaultId = searchParams.get('vaultId') || vault?.id;
  
  // Fetch all vaults for this deal
  const { data: vaults = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${deal.id}/vaults`],
    enabled: !!deal.id,
  });
  
  // Fetch placements to check vault launch status
  const { data: placements } = useQuery<any[]>({
    queryKey: [`/api/deals/${deal.id}/placements-with-details`],
    enabled: !!deal.id,
  });
  
  // Handle vault change
  const handleVaultChange = (vaultId: string) => {
    setLocation(`/deals/${deal.id}/vault?vaultId=${vaultId}`);
  };
  
  // Check if vault is unlaunched (no lenders or all lenders have status "new")
  const isVaultUnlaunched = () => {
    const hasLenders = placements && placements.length > 0;
    
    // If no lenders, vault is unlaunched
    if (!hasLenders) return true;
    
    // If all lenders are locked (status = "new"), vault is unlaunched
    const allLendersLocked = placements.every((placement) => !isVaultAccessible(placement.status));
    return allLendersLocked;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-54px)] p-2 md:p-6 bg-muted relative">
      {/* Vault Actions - Above the vault */}
      <div className="px-0 py-2 flex flex-col md:flex-row items-start md:items-center justify-between flex-shrink-0">
        {/* Vault Selector - Left side */}
        {vaults.length > 0 && (
          <VaultSelector
            vaults={vaults}
            currentVaultId={selectedVaultId}
            dealId={deal.id}
            onVaultChange={handleVaultChange}
          />
        )}
        
        {/* Action buttons - Right side */}
        <div className="flex items-center space-x-2 order-first md:order-last">
          <Button variant="ghost" size="icon">
            <BarChart3 />
          </Button>
          <ShareVaultPopoverV2 dealId={deal.id} vaultId={selectedVaultId} />
        </div>
      </div>
      {/* The Vault - Single div containing tabs and content */}
      <div className="flex flex-col bg-white border rounded-lg overflow-hidden flex-1 min-h-0">
        {/* Draft Banner: Only show for unlaunched vaults */}
        {isVaultUnlaunched() && (
          <div className="px-3 py-2 text-xs bg-yellow-50 text-muted-foreground font-medium">
            Previewing Draft Vault: <span className="font-normal">Launch this deal to lenders to share secure files and deal information. <a className="underline">Learn more about vaults</a>.</span>
          </div>
        )}
        {/* Main content flex row container */}
        <div className="flex flex-row flex-1 min-h-0">
          {/* Main Content Area - adjusts width based on chat state */}
          <div className={`${isChatOpen ? 'w-2/3' : 'w-full'} transition-all duration-300 flex flex-col h-full`}>
          <Tabs defaultValue="deal-info" className="h-full flex flex-col min-h-0">
            {/* Tab Navigation */}
            <div className="px-4 md:px-6 py-2 flex items-center justify-between">
              <TabsList variant="underline">
                <TabsTrigger value="deal-info" variant="underline">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="files" variant="underline">
                  Files
                </TabsTrigger>
                <TabsTrigger value="checklist" variant="underline">
                  Checklist
                </TabsTrigger>
              </TabsList>
              {/* Ask Button on far right - Hide when chat is open */}
              {!isChatOpen && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsChatOpen(true)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <MessageSquare className="w-4 h-4 mr-1" />
                  Ask
                </Button>
              )}
            </div>

        {/* Tab Content */}
        <TabsContent value="files" className="flex-1 m-0 overflow-hidden">
          <VaultFilesContainer 
            dealId={deal.id}
            vaultId={vault?.id}
          />
        </TabsContent>

        <TabsContent value="checklist" className="flex-1 m-0 overflow-hidden">
          <ChecklistPage dealId={deal.id} />
        </TabsContent>

        <TabsContent value="deal-info" className="flex-1 m-0 overflow-hidden">
          <div className="h-full flex overflow-hidden">
            {/* Grid Layout - Stack vertically on mobile and when chat is open */}
            <div className={`${isChatOpen ? 'flex flex-col space-y-4' : 'flex flex-col lg:flex-row lg:space-x-6'} w-full h-full overflow-y-auto lg:overflow-hidden`}>
              {/* When chat is open, render presentation first */}
              {isChatOpen ? (
                <>
                  {/* On mobile/chat open: Deal details first, then presentation */}
                  {/* Presentation Content - Full width when stacked */}
                  <div className="w-full px-6 py-2 bg-white order-2 lg:order-1">
                    {/* Presentation Card */}
                    <div className="relative group w-full">
                      {/* Presentation Content with Border and Rounded */}
                      <div className="bg-white border border-border rounded-lg overflow-hidden">
                        {vault?.featuredFileId ? (
                          <img 
                            src={sampleOMImage} 
                            alt="Sample Offering Memorandum - Table of Contents"
                            className="w-full h-auto"
                          />
                        ) : (
                          // Empty state when no featured file
                          <div className="w-full relative bg-gray-50" style={{ paddingBottom: '56.25%' }}>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                                <Sparkles className="h-8 w-8 text-gray-400" />
                              </div>
                              <div>
                                <h3 className="text-lg font-medium text-gray-900">No Featured File Yet</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                  Generate an AI-powered Offering Memorandum to showcase your deal
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {vault?.featuredFileId ? (
                        <>
                          {/* Gradient Overlay - Shows on Hover */}
                          <div className="absolute top-0 left-0 right-0 h-24 rounded-t-lg bg-gradient-to-b from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                          {/* Overlayed Controls - Show on Hover */}
                          {/* Filename - Top Left */}
                          <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span className="text-sm font-medium text-white">AI Generated Deal Memo.pdf</span>
                          </div>

                          {/* Action Buttons - Show on hover */}
                          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {/* Expand Button */}
                            <Button 
                              size="sm" 
                              variant="outline"
                              title="Expand view"
                            >
                              <Expand className="h-4 w-4" />
                            </Button>
                            {/* Replace Button */}
                            <Button 
                              size="sm" 
                              variant="outline"
                              title="Replace featured PDF"
                              onClick={() => setShowPackageModal(true)}
                            >
                              <RefreshCw className="h-4 w-4 mr-1" />
                              Replace
                            </Button>
                          </div>

                          {/* Left Arrow */}
                          <button className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all opacity-0 group-hover:opacity-100 duration-300 z-10">
                            <ChevronLeft className="h-5 w-5" />
                          </button>

                          {/* Right Arrow */}
                          <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all opacity-0 group-hover:opacity-100 duration-300 z-10">
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </>
                      ) : (
                        // Generate OM Button when no featured file
                        <Button 
                          size="sm" 
                          variant="default"
                          className="absolute top-4 right-4"
                          title="Generate Offering Memorandum"
                          onClick={() => setShowPackageModal(true)}
                          data-tour="generate-om-button"
                        >
                          <LevSparkle className="h-4 w-4 mr-1" fill="white" />
                          Generate OM
                        </Button>
                      )}
                    </div>
                  </div>
                  {/* Financial Info - Full width when stacked */}
                  <div className="w-full bg-white p-6 order-1 lg:order-2">
                {/* Deal Name Header */}
                <div className="mb-6">
                  <h2 className="text-xl font-medium">{deal.name}</h2>
                </div>
                
                {/* Financial Information Section */}
                <section className="mb-6">
                  <p className="font-medium text-sm text-foreground mb-4">
                    Financial Information
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Loan Amount</span>
                      <span className="font-medium text-foreground">
                        ${deal.loanAmount ? (deal.loanAmount / 1000000).toFixed(1) : "0"}M
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">NOI</span>
                      <span className="font-medium text-foreground">$2.8M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Existing Debt</span>
                      <span className="font-medium text-foreground">$18.0M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">DSCR</span>
                      <span className="font-medium text-foreground">1.42x</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Debt Yield</span>
                      <span className="font-medium text-foreground">11.2%</span>
                    </div>
                  </div>
                </section>

                {/* Deal Details Section */}
                <section>
                  <p className="font-medium text-sm text-foreground mb-4">
                    Deal Details
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Loan Type</span>
                      <span className="font-medium text-foreground">{deal.loanType || "Bridge"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Transaction</span>
                      <span className="font-medium text-foreground">{deal.transactionType || "Refinance"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Asset Type</span>
                      <span className="font-medium text-foreground">{deal.assetType || "Multifamily"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Address</span>
                      <span className="font-medium text-foreground text-right">{deal.address}</span>
                    </div>
                  </div>
                </section>

                {/* Google Maps Section - Now in right sidebar */}
                <section className="mt-6">
                  <p className="font-medium text-sm text-foreground mb-4">
                    Property Location
                  </p>
                  <div className="h-64">
                    <div className="h-full bg-white border border-border rounded-lg overflow-hidden">
                      {/* Simplified grayscale map */}
                      <iframe
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        style={{ border: 0, filter: 'grayscale(100%)' }}
                        src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(deal.address)}&zoom=15&maptype=roadmap`}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </div>
                </section>
                  </div>
                </>
              ) : (
                <>
                  {/* Normal layout when chat is closed */}
                  {/* Left Sidebar - Full width on mobile, 1/3 on desktop */}
                  <div className="w-full lg:w-1/3 bg-white p-4 lg:p-6 lg:overflow-y-auto lg:h-full order-1">
                    {/* Deal Name Header */}
                    <div className="mb-6">
                      <h2 className="text-xl font-medium">{deal.name}</h2>
                    </div>
                    
                    {/* Financial Information Section */}
                    <section className="mb-6">
                      <p className="font-medium text-sm text-foreground mb-4">
                        Financial Information
                      </p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Loan Amount</span>
                          <span className="font-medium text-foreground">
                            ${deal.loanAmount ? (deal.loanAmount / 1000000).toFixed(1) : "0"}M
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">NOI</span>
                          <span className="font-medium text-foreground">$2.8M</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Existing Debt</span>
                          <span className="font-medium text-foreground">$18.0M</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">DSCR</span>
                          <span className="font-medium text-foreground">1.42x</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Debt Yield</span>
                          <span className="font-medium text-foreground">11.2%</span>
                        </div>
                      </div>
                    </section>

                    {/* Deal Details Section */}
                    <section>
                      <p className="font-medium text-sm text-foreground mb-4">
                        Deal Details
                      </p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Loan Type</span>
                          <span className="font-medium text-foreground">{deal.loanType || "Bridge"}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Transaction</span>
                          <span className="font-medium text-foreground">{deal.transactionType || "Refinance"}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Asset Type</span>
                          <span className="font-medium text-foreground">{deal.assetType || "Multifamily"}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Address</span>
                          <span className="font-medium text-foreground text-right">{deal.address}</span>
                        </div>
                      </div>
                    </section>

                    {/* Google Maps Section */}
                    <section className="mt-6">
                      <p className="font-medium text-sm text-foreground mb-4">
                        Property Location
                      </p>
                      <div className="h-64">
                        <div className="h-full bg-white border border-border rounded-lg overflow-hidden">
                          {/* Simplified grayscale map */}
                          <iframe
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            style={{ border: 0, filter: 'grayscale(100%)' }}
                            src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(deal.address)}&zoom=15&maptype=roadmap`}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                          />
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Content - Full width on mobile, 2/3 on desktop */}
                  <div className="w-full lg:w-2/3 px-6 py-2 bg-white lg:overflow-y-auto lg:h-full order-2 lg:order-2">
                {/* Presentation Card */}
                <div className="relative group w-full">
                  {/* Presentation Content with Border and Rounded */}
                  <div className="bg-white border border-border rounded-lg overflow-hidden">
                    {vault?.featuredFileId ? (
                      <img 
                        src={sampleOMImage} 
                        alt="Sample Offering Memorandum - Table of Contents"
                        className="w-full h-auto"
                      />
                    ) : (
                      <img
                        src={placeholderImage}
                        alt="Generate your deal memorandum"
                        className="w-full h-auto"
                      />
                    )}
                  </div>

                  {vault?.featuredFileId ? (
                    <>
                      {/* Gradient Overlay - Shows on Hover */}
                      <div className="absolute top-0 left-0 right-0 h-24 rounded-t-lg bg-gradient-to-b from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                      {/* Overlayed Controls - Show on Hover */}
                      {/* Filename - Top Left */}
                      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-sm font-medium text-white">AI Generated Deal Memo.pdf</span>
                      </div>

                      {/* Action Buttons - Show on hover */}
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {/* Expand Button */}
                        <Button 
                          size="sm" 
                          variant="outline"
                          title="Expand view"
                        >
                          <Expand className="h-4 w-4" />
                        </Button>
                        {/* Replace Button */}
                        <Button 
                          size="sm" 
                          variant="outline"
                          title="Replace featured PDF"
                          onClick={() => setShowPackageModal(true)}
                        >
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Replace
                        </Button>
                      </div>

                      {/* Left Arrow */}
                  <button className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all opacity-0 group-hover:opacity-100 duration-300 z-10">
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  {/* Right Arrow */}
                  <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all opacity-0 group-hover:opacity-100 duration-300 z-10">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                    </>
                  ) : (
                    // Generate OM Button when no featured file
                    <div className="absolute inset-0 flex items-center justify-center gap-2">
                      <Button 
                        size="lg" 
                        variant="outline"
                        title="Upload"
                      >
                        <Share className="h-4 w-4" />
                        Upload
                      </Button>
                      <Button 
                        size="lg" 
                        variant="default"
                        title="Generate Offering Memorandum"
                        onClick={() => setShowPackageModal(true)}
                        data-tour="generate-om-button"
                      >
                        <LevSparkle className="h-4 w-4 mr-1" fill="white" />
                        Generate OM
                      </Button>
                    </div>
                    
                  )}
                </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </TabsContent>

          </Tabs>
        </div>
        
        {/* Chat Side Panel - shows when open */}
        {isChatOpen && (
          <div className="w-1/3 border-l h-full flex flex-col overflow-hidden">
            <DealAgentChat 
              dealId={deal.id} 
              dealName={deal.name} 
              onClose={() => setIsChatOpen(false)}
            />
          </div>
        )}
        </div>
      </div>
      
      {/* Deal Package Modal */}
      <DealPackageModal
        open={showPackageModal}
        onOpenChange={setShowPackageModal}
        dealId={deal.id}
        dealName={deal.name}
      />

    </div>
  );
}