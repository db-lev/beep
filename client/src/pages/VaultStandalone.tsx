import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { ShareVaultPopoverV2 } from "@/components/vault/share-vault-popover";
import { VaultSelector } from "@/components/vault/vault-selector";
import { VaultFilesContainer } from "@/components/vault/vault-files-container";
import levIconPath from '@assets/Lev Icon_1754925966221.png';
import { DealAgentChat } from "@/components/deal-agent-chat";
import { DealPackageModal } from "@/components/deal-package-modal";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sparkles, ChevronLeft, ChevronRight, Expand, RefreshCw, Upload } from "lucide-react";
import { LevSparkle } from "@/components/icons/lev-sparkle";
import { useState, useEffect } from "react";
import sampleOMImage from "@assets/Sample OM_1754878056819.jpg";
import { isVaultAccessible } from "@shared/placement-status";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

interface Deal {
  id: string;
  name: string;
  address: string;
  status: string;
  loanAmount?: number;
  loanType?: string;
  transactionType?: string;
  assetType?: string;
}

interface Vault {
  id: string;
  dealId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  featuredFileId?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

export default function VaultStandalone() {
  const { vaultId } = useParams();
  const [, navigate] = useLocation();
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [vaultDescription, setVaultDescription] = useState("");
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');

  // Fetch vault data
  const { data: vault, isLoading: vaultLoading } = useQuery<Vault>({
    queryKey: [`/api/vaults/${vaultId}`],
    enabled: !!vaultId,
  });

  // Fetch deal data
  const { data: deal, isLoading: dealLoading } = useQuery<Deal>({
    queryKey: [`/api/deals/${vault?.dealId}`],
    enabled: !!vault?.dealId,
  });

  // Fetch all vaults for this deal for the selector
  const { data: vaults = [] } = useQuery<Vault[]>({
    queryKey: [`/api/deals/${vault?.dealId}/vaults`],
    enabled: !!vault?.dealId,
  });

  // Fetch current user
  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });
  const user = users?.[0];

  // Fetch placements to check vault launch status
  const { data: placements } = useQuery<any[]>({
    queryKey: [`/api/deals/${vault?.dealId}/placements-with-details`],
    enabled: !!vault?.dealId,
  });

  // Update vault description when vault changes
  useEffect(() => {
    setVaultDescription(vault?.description || "");
  }, [vault?.id]);

  // Handle vault change from selector
  const handleVaultChange = (newVaultId: string) => {
    navigate(`/vault/${newVaultId}`);
  };

  // Check if vault is unlaunched
  const isVaultUnlaunched = () => {
    const hasLenders = placements && placements.length > 0;
    if (!hasLenders) return true;
    const allLendersLocked = placements.every((placement) => !isVaultAccessible(placement.status));
    return allLendersLocked;
  };

  // Update vault description
  const updateVaultDescription = useMutation({
    mutationFn: async (description: string) => {
      return await apiRequest('PATCH', `/api/vaults/${vault!.id}`, { description });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vault!.id}`] });
      toast({
        title: "Description updated",
        description: "Vault description has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update vault description",
        variant: "destructive",
      });
    }
  });

  const handleSaveDescription = () => {
    if (vaultDescription !== (vault?.description || "")) {
      updateVaultDescription.mutate(vaultDescription);
    }
  };

  if (vaultLoading || dealLoading || !vault || !deal) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading vault...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation */}
      <header className="flex items-center justify-between p-2 bg-transparent border-b">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigate(`/deals/${deal.id}`)}
            data-testid="back-to-deal"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          
          <VaultSelector
            vaults={vaults}
            currentVaultId={vaultId}
            dealId={deal.id}
            onVaultChange={handleVaultChange}
          />
          {/* Draft Badge */}
          {isVaultUnlaunched() && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-help">
                    <Badge variant="outline" className="rounded-sm bg-yellow-50 border-yellow-200">
                      Draft
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs max-w-xs">
                    <span className="font-medium">Previewing Draft Vault:</span> Launch this deal to lenders to share secure files and deal information.
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" data-testid="analytics-button">
            <BarChart3 className="h-4 w-4" />
          </Button>
          <ShareVaultPopoverV2 dealId={deal.id} vaultId={vaultId} />
        </div>
      </header>

      {/* Content */}
      <div className="h-full flex-1 flex flex-col">

        {/* Main Layout */}
        <div className="py-0 px-0 flex flex-1 gap-0 h-full">
          {/* Left Column - 1/3 */}
          <div className="w-1/3 py-8 px-4">
            {/* Vault Info */}
            <div className="mb-6">
              <div className="flex flex-col gap-2">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
                  <img src={levIconPath} alt="Lev" className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-medium">
                  {vault.name || `${deal.name} Vault`}
                </h2>
                <p className="text-base">{deal.address}</p>
              </div>
            </div>
            <div className="py-8">
              <input
                type="text"
                value={vaultDescription}
                placeholder="Write an external note for this deal..."
                onChange={(e) => setVaultDescription(e.target.value)}
                onBlur={handleSaveDescription}
                className="w-full text-sm text-muted-foreground placeholder:text-muted-foreground/50 bg-transparent border-none outline-none p-0"
              />
            </div>

            {/* Tabs */}
            <Tabs defaultValue="files" className="flex-1">
              <div className="px-0 pt-2 border-b">
                <TabsList variant="underline">
                  <TabsTrigger value="files" variant="underline">Files</TabsTrigger>
                  <TabsTrigger value="overview" variant="underline">Overview</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="mt-6 space-y-6">
                {/* Financial Information */}
                <section>
                  <p className="font-medium text-sm mb-4">Financial Information</p>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Loan Amount</span>
                      <span className="font-medium">
                        ${deal.loanAmount ? (deal.loanAmount / 1000000).toFixed(1) : "0"}M
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">NOI</span>
                      <span className="font-medium">$2.8M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Existing Debt</span>
                      <span className="font-medium">$18.0M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">DSCR</span>
                      <span className="font-medium">1.42x</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Debt Yield</span>
                      <span className="font-medium">11.2%</span>
                    </div>
                  </div>
                </section>

                {/* Deal Details */}
                <section>
                  <p className="font-medium text-sm mb-4">Deal Details</p>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Loan Type</span>
                      <span className="font-medium">{deal.loanType || "Bridge"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Transaction</span>
                      <span className="font-medium">{deal.transactionType || "Refinance"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Asset Type</span>
                      <span className="font-medium">{deal.assetType || "Specialty"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Address</span>
                      <span className="font-medium text-right">{deal.address || "N/A"}</span>
                    </div>
                  </div>
                </section>

                {/* Property Location */}
                <section>
                  <div className="flex justify-between items-center mb-4">
                    <p className="font-medium text-sm">Property Location</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setMapType('roadmap')}
                        className={`text-xs px-2 py-1 rounded ${mapType === 'roadmap' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Map
                      </button>
                      <button 
                        onClick={() => setMapType('satellite')}
                        className={`text-xs px-2 py-1 rounded ${mapType === 'satellite' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Satellite
                      </button>
                      <button 
                        onClick={() => setMapType('hybrid')}
                        className={`text-xs px-2 py-1 rounded ${mapType === 'hybrid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Hybrid
                      </button>
                    </div>
                  </div>
                  <div className="h-48 rounded-md overflow-hidden border">
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 0, filter: 'grayscale(100%)' }}
                      src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(deal.address)}&zoom=15&maptype=${mapType}`}
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </section>
              </TabsContent>

              <TabsContent value="files" className="mt-6">
                <VaultFilesContainer 
                  dealId={deal.id}
                  vaultId={vault.id}
                />
              </TabsContent>

            </Tabs>
          </div>

          {/* Right Column - 2/3 */}
          <div className="w-2/3 bg-muted border-l">
            <Tabs defaultValue="memo" className="w-full h-full flex flex-col">
              {/* Sticky Tabs */}
              <div className="sticky top-0 left-0 right-0 z-10 flex justify-center">
              <div className="px-8 pt-6">
                <TabsList variant="classic" className="bg-accent rounded-full">
                  <TabsTrigger value="memo" variant="classic" className="rounded-full">Memo</TabsTrigger>
                  <TabsTrigger value="chat" variant="classic" className="rounded-full">Chat</TabsTrigger>
                </TabsList>
              </div>
              </div>

              <TabsContent value="memo" className="p-8 pt-4">
                {/* Memo Content - Featured File */}
                <div className="relative group">
                  <div className="bg-white border rounded-lg overflow-hidden">
                    {vault.featuredFileId ? (
                      <img 
                        src={sampleOMImage} 
                        alt="Sample Offering Memorandum"
                        className="w-full h-auto"
                      />
                    ) : (
                      <div className="w-full relative" style={{ paddingBottom: '56.25%' }}>
                        <img 
                          src="https://levvault.replit.app/assets/Placeholder-FInal_1755743048993-BcRDlZ7I.jpg"
                          alt="Placeholder"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="flex gap-3">
                            <Button 
                              variant="outline" 
                              size="default"
                              className="bg-white"
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              Upload
                            </Button>
                            <Button 
                              variant="default"
                              size="default"
                              onClick={() => setShowPackageModal(true)}
                              data-tour="generate-om-button"
                            >
                              <LevSparkle className="h-4 w-4 mr-2" fill="currentColor" />
                              Generate OM
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {vault.featuredFileId && (
                    <div className="absolute inset-0 flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg overflow-hidden p-4">
                      <div className="w-full flex justify-between z-10">
                        {/* Filename - Top Left */}
                        <span className="z-10 text-sm font-medium text-white">
                          AI Generated Deal Memo.pdf
                        </span>
                        {/* Buttons (Replace & Expand) - Top Right */}
                        <div className="flex gap-2 z-10">
                          <Button
                            size="icon"
                            variant="secondary"
                            title="Expand view"
                            className="bg-white/90 backdrop-blur w-8 h-8"
                          >
                            <Expand className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => setShowPackageModal(true)}
                            className="bg-white/90 hover:bg-white"
                          >
                            Replace
                          </Button>
                        </div>
                      </div>
                      {/* Arrow Buttons */}
                      <div className="w-full flex justify-between z-10 grow items-center">
                        {/* Left Arrow */}
                        <Button variant="secondary" className="rounded-full h-8 w-8 bg-white text-black shadow-md hover:shadow-lg z-10">
                          <ChevronLeft className="h-5 w-5" />
                        </Button>

                        {/* Right Arrow */}
                        <Button variant="secondary" className="rounded-full h-8 w-8 bg-white text-black shadow-md hover:shadow-lg z-10">
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </div>
                      {/* Gradient Overlay */}
                      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent transition-opacity duration-300 pointer-events-none z-0">
                        </div>
                      
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="chat" className="flex-1 flex flex-col p-0 m-0 h-full">
                <DealAgentChat 
                  dealId={deal.id}
                  dealName={deal.name}
                  vaultMode={true}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <DealPackageModal 
        open={showPackageModal}
        onOpenChange={setShowPackageModal}
        dealId={deal.id}
        dealName={deal.name}
      />
    </div>
  );
}