import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { TestingNav } from "@/components/testing/testing-nav";
import {
  Mail,
  ExternalLink,
  Building2,
  Calendar,
  Shield,
  Download,
  Upload,
  FileText,
  Inbox,
  Send,
  Archive,
  Star,
  Clock,
  MapPin,
  DollarSign,
  Home,
  ChevronRight,
  Copy,
  CheckCircle,
  Droplets,
  Globe,
  Users,
  Lock,
  UserCheck,
  Info,
} from "lucide-react";
import { format } from "date-fns";

interface VaultShareWithToken {
  id: string;
  vaultId: string;
  shareType: string;
  shareName: string;
  accessMode: string;
  permissionLevel: string; // 'full' or 'view'
  requireNda: boolean;
  watermark: boolean;
  isActive: boolean;
  accessToken?: string;
  lender?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  sponsor?: {
    id: string;
    name: string;
  };
}

interface Deal {
  id: string;
  name: string;
  address: string;
  addressCity: string;
  addressState: string;
  status: string;
  loanAmount: string;
  loanType: string;
  assetType: string;
}

export default function EmailTester() {
  const [selectedShare, setSelectedShare] =
    useState<VaultShareWithToken | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState("inbox");

  // Fetch all vaults with their shares
  const { data: vaultsWithShares = [], isLoading: sharesLoading } = useQuery<
    any[]
  >({
    queryKey: ["/api/vault-shares-with-deals"],
    queryFn: async () => {
      // Get all vaults first
      const vaultsResponse = await fetch("/api/vaults");
      const vaults = await vaultsResponse.json();

      // Get all deals to map dealIds to deal names
      const dealsResponse = await fetch("/api/deals");
      const deals = await dealsResponse.json();
      const dealMap = deals.reduce((acc: any, deal: any) => {
        acc[deal.id] = deal;
        return acc;
      }, {});

      // Get shares for each vault with deal info
      const vaultsWithSharesAndDeals = [];
      for (const vault of vaults) {
        const sharesResponse = await fetch(`/api/vaults/${vault.id}/shares`);
        const shares = await sharesResponse.json();
        if (shares.length > 0) {
          vaultsWithSharesAndDeals.push({
            vault,
            deal: dealMap[vault.dealId] || null,
            shares,
          });
        }
      }

      return vaultsWithSharesAndDeals;
    },
  });

  const handleCopyLink = (token: string) => {
    const link = `${window.location.origin}/v/${token}`;
    navigator.clipboard.writeText(link);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
    toast({
      title: "Link Copied",
      description: "Vault link copied to clipboard",
    });
  };

  const handleOpenVault = (token: string) => {
    window.open(`/v/${token}`, "_blank");
  };

  const getAccessModeIcon = (mode: string) => {
    switch (mode) {
      case "anyone_at_org":
        return <Building2 className="h-3 w-3" />;
      case "my_contacts":
        return <Users className="h-3 w-3" />;
      case "invite_only":
        return <UserCheck className="h-3 w-3" />;
      case "public":
        return <Globe className="h-3 w-3" />;
      default:
        return <Lock className="h-3 w-3" />;
    }
  };

  const getAccessModeLabel = (mode: string) => {
    switch (mode) {
      case "anyone_at_org":
        return "Anyone at Organization";
      case "my_contacts":
        return "My Contacts";
      case "invite_only":
        return "Invite Only";
      case "public":
        return "Public Link";
      default:
        return mode;
    }
  };

  const EmailTemplate = ({
    share,
    deal,
  }: {
    share: VaultShareWithToken;
    deal?: Deal;
  }) => {
    return (
      <div className="bg-white border border-border rounded-lg shadow-sm">
        {/* Email Header */}
        <div className="p-4 space-y-3">
          {/* From Field */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground w-12 shrink-0">
              From
            </label>
            <Badge variant="outline" className="flex text-sm">
              deals@lev.com
            </Badge>
          </div>
          {/* To Field */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground w-12 shrink-0">
              To
            </label>
            <Badge
              variant="outline"
              className="flex items-center gap-2 bg-blue-50/50 text-blue-700 px-3 rounded-full text-sm border border-blue-100"
            >
              {share.lender?.name || share.shareName}@example.com
            </Badge>
          </div>
          {/* Subject Field */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground w-12 shrink-0">
              Subject
            </label>
            <h2 className="text-sm">
              {deal
                ? `${deal.name} - Deal Room Access`
                : "Vault Access Invitation"}
            </h2>
          </div>

          <div className="text-xs text-gray-500">
            {format(new Date(), "MMM d, yyyy 'at' h:mm a")}
          </div>
        </div>

        {/* Email Body */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-white">
          <div className="prose max-w-none text-sm">
            <p className="text-gray-700 mb-4">
              Dear {share.lender?.name || share.shareName} Team,
            </p>
            <p className="text-gray-700 mb-6">
              We're pleased to share the confidential information package for{" "}
              <strong>{deal?.name || "this opportunity"}</strong>. This vault
              contains all relevant documents for your review.
            </p>
            {deal && (
              <p className="text-gray-700 mb-6">
                Property: {deal.name} located in {deal.addressCity},{" "}
                {deal.addressState}
                <br></br>
                {deal.loanType} Loan in the amount:
                  ${(parseInt(deal.loanAmount) / 1000000).toFixed(1)}M
              </p>
            )}

            {/* Permission Level Display */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h3 className="text-sm font-semibold mb-2">Your Access Level</h3>
              <div className="flex items-center gap-2">
                <Badge 
                  variant={share.permissionLevel === "full" ? "default" : "secondary"}
                  className="text-sm"
                >
                  {share.permissionLevel === "full" ? "Full Access" : "View Only"}
                </Badge>
                <span className="text-xs text-gray-600">
                  {share.permissionLevel === "full" 
                    ? "You can view, download, upload, sign and request files" 
                    : "You can view and download files"}
                </span>
              </div>
              {(share.requireNda || share.watermark) && (
                <div className="mt-2 flex gap-2">
                  {share.requireNda && (
                    <Badge variant="outline" className="text-xs">
                      NDA Required
                    </Badge>
                  )}
                  {share.watermark && (
                    <Badge variant="outline" className="text-xs">
                      Watermarked
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Access Button */}
            <div className="pt-2">
              <Button
                className="w-full"
                onClick={() => handleOpenVault(share.accessToken!)}
                disabled={!share.accessToken}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Access Vault
              </Button>

              {share.accessToken && (
                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={`${window.location.origin}/v/${share.accessToken}`}
                      readOnly
                      className="text-xs"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyLink(share.accessToken!)}
                    >
                      {copiedToken === share.accessToken ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="text-sm text-gray-600 space-y-2">
              <p>
                This link is secure and intended only for your organization.
                {share.accessMode === "anyone_at_org" &&
                  " Anyone with your company email domain can access this vault."}
                {share.accessMode === "invite_only" &&
                  " Only specifically invited individuals can access this vault."}
              </p>
              <p>
                If you have any questions or need additional information, please
                don't hesitate to reach out.
              </p>
              <p className="mt-4">
                Best regards,
                <br />
                The Lev Capital Team
              </p>
            </div>
          </div>
        </div>

        {/* Email Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t text-xs text-gray-500">
          <div className="flex items-center justify-between">
            <span>© 2025 Lev Capital. All rights reserved.</span>
            <span>This is a confidential communication</span>
          </div>
        </div>
      </div>
    );
  };

  if (sharesLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading email templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted p-0">
      <TestingNav />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-6 py-8">
        <div>
          <h1 className="text-2xl font-bold">Vault Email Preview</h1>
          <p className="text-sm text-gray-600">
            Preview how vault invitation emails appear to recipients and
            understand authentication flows
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 pb-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar - Email List */}
          <div className="col-span-4">
            <Card className="h-full">
              <CardHeader className="p-4">
                <CardTitle className="text-base">Vault Shares</CardTitle>
                <CardDescription>
                  Select a vault share to preview the email
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                  <div className="px-4 pb-0 border-b">
                    <TabsList variant="underline">
                      <TabsTrigger value="inbox" variant="underline">
                        <Inbox className="h-4 w-4 mr-1" />
                        Active
                      </TabsTrigger>
                      <TabsTrigger value="sent" variant="underline">
                        <Send className="h-4 w-4 mr-1" />
                        Sent
                      </TabsTrigger>
                      <TabsTrigger value="all" variant="underline">
                        <Archive className="h-4 w-4 mr-1" />
                        All
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="inbox" className="m-0">
                    <div className="divide-y max-h-[600px] overflow-y-auto">
                      {vaultsWithShares.map(({ vault, deal, shares }) => {
                        const activeShares = shares.filter(
                          (s: any) => s.isActive,
                        );

                        if (activeShares.length === 0) return null;

                        return (
                          <div key={vault.id}>
                            <div className="px-4 py-2 bg-gray-50 font-medium text-sm">
                              {deal?.name || "Vault " + vault.name}
                            </div>
                            {activeShares.map((share: any) => (
                              <div
                                key={share.id}
                                className={cn(
                                  "px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors",
                                  selectedShare?.id === share.id &&
                                    "bg-blue-50",
                                )}
                                onClick={() => setSelectedShare(share)}
                              >
                                <div className="flex items-start gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs">
                                      {share.shareName
                                        .slice(0, 2)
                                        .toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                      {share.shareName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {share.shareType} •{" "}
                                      {getAccessModeLabel(share.accessMode)}
                                    </p>
                                    <div className="flex gap-2 mt-1">
                                      <Badge
                                        variant={share.permissionLevel === "full" ? "default" : "secondary"}
                                        className="text-xs"
                                      >
                                        {share.permissionLevel === "full" ? "Full Access" : "View Only"}
                                      </Badge>
                                      {share.requireNda && (
                                        <Badge
                                          variant="outline"
                                          className="text-xs"
                                        >
                                          NDA
                                        </Badge>
                                      )}
                                      {share.watermark && (
                                        <Badge
                                          variant="outline"
                                          className="text-xs"
                                        >
                                          <Droplets className="h-2 w-2 mr-1" />
                                          WM
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </TabsContent>

                  <TabsContent value="sent" className="m-0">
                    <div className="p-8 text-center text-gray-500">
                      <Send className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No sent emails</p>
                    </div>
                  </TabsContent>

                  <TabsContent value="all" className="m-0">
                    <div className="divide-y max-h-[600px] overflow-y-auto">
                      {vaultsWithShares.map(({ vault, deal, shares }) => {
                        return (
                          <div key={vault.id}>
                            <div className="px-4 py-2 bg-gray-50 font-medium text-sm">
                              {deal?.name || "Vault " + vault.name}
                            </div>
                            {shares.map((share: any) => (
                              <div
                                key={share.id}
                                className={cn(
                                  "px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors",
                                  selectedShare?.id === share.id &&
                                    "bg-blue-50",
                                )}
                                onClick={() => setSelectedShare(share)}
                              >
                                <div className="flex items-start gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs">
                                      {share.shareName
                                        .slice(0, 2)
                                        .toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                      {share.shareName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {share.shareType} •{" "}
                                      {getAccessModeLabel(share.accessMode)}
                                    </p>
                                    {!share.isActive && (
                                      <Badge
                                        variant="secondary"
                                        className="text-xs mt-1"
                                      >
                                        Not Active
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Email Preview */}
          <div className="col-span-8">
            {selectedShare ? (
              <EmailTemplate
                share={selectedShare}
                deal={
                  vaultsWithShares.find((v) =>
                    v.shares.some((s: any) => s.id === selectedShare.id),
                  )?.deal
                }
              />
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center">
                  <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Select a vault share to preview the email template
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Authentication Explanation Card - Moved to Bottom */}
        <div className="mt-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-600" />
                How Vault Authentication Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-700">
                The vault sharing system uses email-based authentication to
                generate access tokens based on different permission modes:
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Building2 className="h-4 w-4 text-gray-500 mt-0.5" />
                    <div>
                      <strong>Anyone at Organization:</strong> User enters email
                      → System verifies domain matches → Creates access token
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="h-4 w-4 text-gray-500 mt-0.5" />
                    <div>
                      <strong>My Contacts:</strong> User enters email → System
                      checks contact database → Creates token if found
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <UserCheck className="h-4 w-4 text-gray-500 mt-0.5" />
                    <div>
                      <strong>Invite Only:</strong> User clicks email invitation
                      → System verifies invite → Creates access token
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Globe className="h-4 w-4 text-gray-500 mt-0.5" />
                    <div>
                      <strong>Public:</strong> Anyone with link → Immediate
                      token creation (no authentication required)
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs text-blue-700 bg-blue-100 p-3 rounded-md">
                <strong>Note:</strong> Test links bypass authentication and
                create direct access tokens for testing purposes only.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
