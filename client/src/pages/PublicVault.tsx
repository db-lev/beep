import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { VaultFilesContainer } from "@/components/vault/vault-files-container";
import { DealAgentChat } from "@/components/deal-agent-chat";
import {
  Download,
  Lock,
  AlertCircle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Expand,
  Share,
  Droplets,
  Shield,
  Eye,
  Signature
} from "lucide-react";
import levIconPath from '@assets/Lev Icon_1754925966221.png';
import sampleOMImage from "@assets/Sample OM_1754878056819.jpg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface VaultData {
  vault: {
    id: string;
    dealId: string;
    name: string;
    description?: string;
    createdBy?: string;
    deal: {
      id: string;
      name: string;
      address: string;
      loanAmount?: number;
      loanType?: string;
      transactionType?: string;
      assetType?: string;
      createdBy?: string;
      sponsor?: {
        id: string;
        name: string;
        logoUrl?: string;
      };
    };
  };
  share: {
    id: string;
    shareName: string;
    accessMode: string;
    permissionLevel: string; // 'full' or 'view'
    requireNda: boolean;
    watermark: boolean;
    createdBy?: string;
    creator?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      company?: {
        id: string;
        name: string;
      };
    };
  };
  dealCreator?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  isValid: boolean;
  ndaSigned: boolean;
}

export default function PublicVault() {
  const { token } = useParams<{ token: string }>();
  const [ndaModalOpen, setNdaModalOpen] = useState(false);
  const [ndaAccepted, setNdaAccepted] = useState(false);

  // Fetch vault data using the token
  const {
    data: vaultData,
    isLoading,
    error,
  } = useQuery<VaultData>({
    queryKey: [`/api/vault/access/${token}`],
    enabled: !!token,
  });

  useEffect(() => {
    if (vaultData && !vaultData.isValid) {
      // Invalid share
      return;
    }

    if (vaultData && vaultData.share.requireNda && !vaultData.ndaSigned) {
      setNdaModalOpen(true);
    }
  }, [vaultData]);

  const handleNdaAccept = async () => {
    if (!ndaAccepted) {
      toast({
        title: "Please accept the NDA terms",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/vault/access/${token}/nda-accept`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accepted: true }),
      });

      if (response.ok) {
        setNdaModalOpen(false);
        window.location.reload(); // Refresh to get updated data
      } else {
        toast({
          title: "Error accepting NDA",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error accepting NDA:", error);
      toast({
        title: "Error accepting NDA",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-muted-foreground">Loading vault...</div>
      </div>
    );
  }

  if (error || !vaultData) {
    const errorMessage = error?.message || "An error occurred while loading the vault.";
    
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center justify-center w-12 h-12 bg-destructive/10 rounded-full mx-auto mb-4">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-center">Invalid Link</CardTitle>
            <CardDescription className="text-center">
              {errorMessage}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              The link you're trying to access is invalid or has expired. Please
              contact the sender for a new link.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!vaultData.isValid) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center justify-center w-12 h-12 bg-destructive/10 rounded-full mx-auto mb-4">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              This vault share is no longer valid or has been revoked.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              Please contact the sender for a new vault access link.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { vault, share } = vaultData;
  const deal = vault.deal;
  const vaultId = vault.id;
  const shareId = share.id;

  return (
    
    <div className="min-h-screen bg-white flex flex-col">
      {/* Sticky Permissions indicator */}
      <div className="flex flex-col items-end justify-center fixed inset-x-0 bottom-0 p-4 z-50">
        <div className="w-auto flex rounded-sm bg-green-900 items-center gap-0">
          {/* Permission Level Badge */}
          <div className="flex px-2 py-2 gap-1 items-center text-green-100 text-xs font-medium">
            {share.permissionLevel === "full" ? (
              <>
                <Shield className="h-4 w-4" />
                Full Access
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                View Only
              </>
            )}
          </div>
          {/* Additional indicators */}
          {share.watermark && (
          <div className="flex px-3 py-2 gap-1 border-l border-green-600 items-center text-green-50 text-sm font-regular">
            <Droplets className="h-3 w-3" />

          </div>
          )}
          {share.requireNda && (
            <div className="flex px-3 py-2 gap-1 border-l border-green-600 items-center text-green-50 text-sm font-regular">
              <Signature className="h-3 w-3" />

            </div>
            )}
        </div>
      </div>
      {/* Navigation */}
      <header className="flex items-center justify-between p-2 bg-transparent border-b">
        <div className="flex items-center gap-3">
          <img src={levIconPath} alt="Lev" className="w-6 h-6" />
          <div className="flex flex-col text-black">
            <h1 className="text-sm font-medium">{vault.name}</h1>
            <p className="text-xs text-muted-foreground">
              {share.creator?.firstName || share.createdBy || "Someone"} {share.creator?.lastName || ""} from {share.creator?.company?.name || "Lev"} shared this Vault with you
            </p>
          </div>
        </div>

        <div className="flex w-full md:w-auto gap-1 justify-end order-first md:order-last">
          <Button size="sm" variant="outline" title="info" className="">
            Share
          </Button>
          <Button size="sm" variant="default" title="Login" className="">
            Log In
          </Button>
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

            {/* Tabs */}
            <Tabs defaultValue="files" className="flex-1">
              <div className="px-0 pt-2 border-b">
                <TabsList variant="underline">
                  <TabsTrigger value="files"  variant="underline">Files</TabsTrigger>
                  <TabsTrigger value="overview"  variant="underline">Overview</TabsTrigger>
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

                {/* Deal Team */}
                {(vaultData.dealCreator || deal.sponsor) && (
                  <section>
                    <p className="font-medium text-sm mb-4">Deal Team</p>
                    <div className="space-y-3">
                      {vaultData.dealCreator && (
                        <div className="flex gap-2 w-full">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-green-800 text-white">
                              {vaultData.dealCreator.firstName?.[0]}{vaultData.dealCreator.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 flex flex-col gap-0">
                            <p className="font-medium text-xs">
                              {vaultData.dealCreator.firstName} {vaultData.dealCreator.lastName}
                            </p>
                            <p className="font-regular text-xs text-muted-foreground">
                              Broker
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {deal.sponsor && (
                        <div className="flex gap-2 w-full">
                          <Avatar className="h-8 w-8">
                            {deal.sponsor.logoUrl ? (
                              <AvatarImage src={deal.sponsor.logoUrl} alt={deal.sponsor.name} />
                            ) : (
                              <AvatarFallback className="text-xs">
                                {deal.sponsor.name?.[0] || "S"}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div className="flex-1 flex flex-col gap-0">
                            <p className="font-medium text-xs">
                              {deal.sponsor.name}
                            </p>
                            <p className="font-regular text-xs text-muted-foreground">
                              Sponsor
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                )}
              </TabsContent>

              <TabsContent value="files" className="mt-6">
                <VaultFilesContainer 
                  dealId={deal.id}
                  vaultId={vaultId}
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
                    <img 
                      src={sampleOMImage} 
                      alt="Sample Offering Memorandum"
                      className="w-full h-auto"
                    />
                  </div>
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

      {/* NDA Modal */}
      <Dialog open={ndaModalOpen} onOpenChange={setNdaModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Non-Disclosure Agreement Required</DialogTitle>
            <DialogDescription>
              You must accept the NDA to access this vault
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="max-h-64 overflow-y-auto border rounded-lg p-4 text-sm">
              <h4 className="font-semibold mb-2">CONFIDENTIALITY AGREEMENT</h4>
              <p className="mb-2">
                This Non-Disclosure Agreement ("Agreement") is entered into as
                of the date of acceptance below.
              </p>
              <p className="mb-2">
                The parties agree to maintain in confidence all information
                received from the disclosing party that is marked as
                confidential or that reasonably should be understood to be
                confidential given the nature of the information and the
                circumstances of disclosure.
              </p>
              <p className="mb-2">
                By accepting this agreement, you acknowledge that you have read,
                understood, and agree to be bound by the terms and conditions
                set forth herein.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="nda-accept"
                checked={ndaAccepted}
                onCheckedChange={(checked) => setNdaAccepted(!!checked)}
              />
              <Label
                htmlFor="nda-accept"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I have read and accept the terms of this NDA
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setNdaModalOpen(false);
                window.history.back();
              }}
            >
              Decline
            </Button>
            <Button onClick={handleNdaAccept}>Accept & Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}