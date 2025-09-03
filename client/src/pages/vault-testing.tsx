import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioCard, RadioCardGroup } from "@/components/ui/radio-card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link } from "wouter";
import { LenderLogo } from "@/components/lenders/lender-logo";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useCompanySettings } from "@/hooks/use-company-settings";
import { TestingNav } from "@/components/testing/testing-nav";
import {
  ArrowLeft,
  ArrowLeftToLine,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Check,
  CheckCircle,
  Users,
  FileText,
  Droplets,
  Send,
  Link2,
  CopyPlus,
  Ban,
  Eye,
  LinkIcon,
  Sparkles,
  Copy,
  Mail,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

export default function VaultTesting() {
  const [selectedLender, setSelectedLender] = useState<any>(null);
  const [testLenderAccessMode, setTestLenderAccessMode] = useState<string>("anyone_at_org");
  const [testLenderPermissionLevel, setTestLenderPermissionLevel] = useState<string>("view");
  const [testLenderRequireNda, setTestLenderRequireNda] = useState(false);
  const [testLenderWatermark, setTestLenderWatermark] = useState(false);
  const [testActiveTab, setTestActiveTab] = useState("access");
  const [testAccessModeOpen, setTestAccessModeOpen] = useState(false);
  
  // Section 2 state - interactive testing
  const [selectedTestDeal, setSelectedTestDeal] = useState<string>("");
  const [selectedTestVault, setSelectedTestVault] = useState<string>("");
  const [selectedTestLender, setSelectedTestLender] = useState<any>(null);
  const [testSettingsChanged, setTestSettingsChanged] = useState(false);

  // Fetch company settings
  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "your company";
  
  // Fetch lender contacts for the selected test lender
  const { data: lenderContacts = [] } = useQuery<any[]>({
    queryKey: [`/api/lenders/${selectedTestLender?.lender?.id}/contacts`],
    enabled: !!selectedTestLender?.lender?.id,
  });

  // Section 1: Educational demo - uses a specific vault for consistent demonstration
  const demoVaultId = "9ddfe545-b456-41ca-aec2-004738b05ca8";
  const demoDealId = "14981";
  
  // Fetch demo vault data for Section 1 only
  const { data: demoVault } = useQuery<any>({
    queryKey: [`/api/vaults/${demoVaultId}`],
  });

  // Fetch demo vault lenders for Section 1 only
  const { data: demoVaultLenders = [] } = useQuery<any[]>({
    queryKey: [`/api/vaults/${demoVaultId}/lenders`],
  });

  // Fetch demo vault shares for Section 1 only
  const { data: demoVaultShares = [] } = useQuery<any[]>({
    queryKey: [`/api/vaults/${demoVaultId}/shares`],
  });
  
  // Section 3 queries - interactive testing
  const { data: deals = [] } = useQuery<any[]>({
    queryKey: ['/api/deals'],
  });
  
  const { data: dealVaults = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${selectedTestDeal}/vaults`],
    enabled: !!selectedTestDeal,
  });
  
  // Fetch placement data to get primary contact
  const { data: testPlacement } = useQuery<any>({
    queryKey: [`/api/deals/${selectedTestDeal}/placements/${selectedTestLender?.lender?.id}`],
    enabled: !!selectedTestLender?.lender?.id && !!selectedTestDeal,
  });
  
  const { data: testVault } = useQuery<any>({
    queryKey: [`/api/vaults/${selectedTestVault}`],
    enabled: !!selectedTestVault,
  });
  
  const { data: testVaultLenders = [] } = useQuery<any[]>({
    queryKey: [`/api/vaults/${selectedTestVault}/lenders`],
    enabled: !!selectedTestVault,
  });
  
  const { data: testVaultShares = [] } = useQuery<any[]>({
    queryKey: [`/api/vaults/${selectedTestVault}/shares`],
    enabled: !!selectedTestVault,
  });

  // Helper functions
  const getAccessModeLabel = (mode: string) => {
    switch (mode) {
      case "anyone_at_org":
        return "Anyone at Organization";
      case "my_contacts":
        return "My Contacts";
      case "invite_only":
        return "Invite Only";
      case "public":
        return "Public";
      default:
        return mode;
    }
  };

  const getAccessModeDescription = (mode: string) => {
    switch (mode) {
      case "anyone_at_org":
        return "Anyone with the lender's email domain can access";
      case "my_contacts":
        return "Only contacts in your system can access";
      case "invite_only":
        return "Only specific invited emails can access";
      case "public":
        return "Anyone with the link can access";
      default:
        return "";
    }
  };


  return (
    <div className="min-h-screen bg-green-900">
      <TestingNav />
      {/* Main Wrapper */}
      <div className="max-w-6xl mx-auto py-12">
        {/* Title and Description */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">Lev Vault Testing</h1>
          <p className="text-lg text-green-25">Testing vault sharing functionality and learn about permission settings</p>
        </div>
  
        {/* Section 1: Settings Education */}
        <div className="container mx-auto px-6 mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: EXACT Settings Tab Replica - Demo Section Only */}
            <div className="bg-green-50 rounded-lg px-12 py-8">
              <div className="bg-white border rounded-lg shadow-lg">
                <Tabs defaultValue="settings" className="w-full">
                  <div className="px-4 pt-2 border-b">
                    <TabsList variant="underline">
                      <TabsTrigger variant="underline" value="share" disabled>
                        Share
                      </TabsTrigger>
                      <TabsTrigger variant="underline" value="settings">
                        Settings
                      </TabsTrigger>
                    </TabsList>
                  </div>
  
                  <TabsContent value="settings" className="m-0 relative">
                    <div className="max-h-[400px] overflow-y-auto">
                      {/* Access control */}
                      <div className="px-4 py-3">
                        <div className="flex flex-col text-sm font-medium text-foreground mb-2">
                          Lender Team Access
                          <div className="text-xs font-normal text-muted-foreground">
                            When launching to Lenders, which members have access to the vault.
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          className="w-full justify-between font-normal cursor-default"
                          disabled
                        >
                          Anyone at Organization
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </div>
  
                      {/* Permissions */}
                      <div className="px-4 pb-3">
                        <div className="text-sm font-medium text-foreground mb-2">
                          Default Lender Permissions
                          <div className="text-xs font-normal text-muted-foreground">
                            What can Lenders do in this vault
                          </div>
                        </div>
  
                        <RadioCardGroup
                          value="full"
                          onValueChange={() => {}}
                        >
                          <RadioCard
                            value="full"
                            checked={true}
                            onSelect={() => {}}
                            title="Full Access"
                            description="Can view, download, upload, sign and request files"
                          />
                          <RadioCard
                            value="view"
                            checked={false}
                            onSelect={() => {}}
                            title="View Only"
                            description="Can view and download files"
                          />
                        </RadioCardGroup>
                      </div>
  
                      {/* Advanced Settings */}
                      <div className="px-4 pb-3">
                        <div className="text-sm font-medium text-foreground mb-2">
                          Advanced Settings
                        </div>
  
                        {/* NDA toggle */}
                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Require NDA</span>
                          </div>
                          <Switch 
                            checked={false}
                            onCheckedChange={() => {}}
                            disabled
                          />
                        </div>
  
                        {/* Watermark toggle */}
                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center gap-2">
                            <Droplets className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Watermark</span>
                          </div>
                          <Switch 
                            checked={false}
                            onCheckedChange={() => {}}
                            disabled
                          />
                        </div>
                      </div>
                      <div className="px-4 pb-3">
                        <div className="text-xs font-normal text-muted-foreground">
                          You can customize these permissions for individual lenders as
                          you launch this deal.
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
  
            {/* Right: Accordion Explanations */}
            <div className="space-y-4">
              <Accordion type="single" collapsible className="w-full text-green-50 space-y-2">
                <AccordionItem value="access" className="px-4 py-2 rounded-md border-0 bg-green-800">
                  <AccordionTrigger className="px-1 py-2 text-white">
                    Manage Lender-Team Access
                  </AccordionTrigger>
                  <AccordionContent className="px-1 py-2">
                    <div className="space-y-3">
                      <div>
                        <p className="font-medium text-white">Anyone at Organization</p>
                        <p className="text-sm text-green-50">Anyone with the lender's company email domain can access the vault. For example, if the lender is "ABC Bank", anyone with an @abcbank.com email can access.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">My Contacts</p>
                        <p className="text-sm text-green-50">Only contacts you've specifically added to your CRM/network can access. Others at the lender's company cannot access unless explicitly added.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">Invite Only</p>
                        <p className="text-sm text-green-50">Most restrictive - only specific email addresses you manually invite can access. Each person needs an individual invitation.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">Public</p>
                        <p className="text-sm text-green-50">Anyone with the vault link can access without authentication. Use with extreme caution for sensitive documents.</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
  
                <AccordionItem value="permissions" className="px-4 py-2 rounded-md border-0 bg-green-800">
                  <AccordionTrigger className="px-1 py-2 text-white">
                    Manage Permissions: Full Access vs View Only
                  </AccordionTrigger>
                  <AccordionContent className="px-1 py-2">
                    <div className="space-y-3">
                      <div>
                       <p className="font-medium text-white">Full Access</p>
                        <ul className="text-sm text-green-50 list-disc list-inside space-y-1">
                          <li>View all documents in the vault</li>
                          <li>Download files for offline viewing</li>
                          <li>Upload new documents to the vault</li>
                          <li>Sign documents electronically</li>
                          <li>Request specific files from the deal team</li>
                        </ul>
                      </div>
                      <div>
                       <p className="font-medium text-white">View Only</p>
                        <ul className="text-sm text-green-50 list-disc list-inside space-y-1">
                          <li>View all documents in the vault</li>
                          <li>Download files for offline viewing</li>
                          <li>Cannot upload, sign, or request files</li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
  
                <AccordionItem value="advanced" className="px-4 py-2 rounded-md border-0 bg-green-800">
                  <AccordionTrigger className="px-1 py-2 text-white">
                    Advanced Settings: Watermark and NDA
                  </AccordionTrigger>
                  <AccordionContent className="px-1 py-2">
                    <div className="space-y-3">
                      <div>
                       <p className="font-medium text-white">Watermark</p>
                        <p className="text-sm text-green-50">When enabled, all downloaded PDFs will have a watermark overlay containing the downloader's email address and timestamp. This helps track document distribution and discourage unauthorized sharing.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">Require NDA</p>
                        <p className="text-sm text-green-50">When enabled, users must accept a non-disclosure agreement before accessing the vault. The NDA acceptance is logged with timestamp and IP address for legal compliance.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">More settings coming</p>
                        <p className="text-sm text-green-50">We can add additional security features like download limits, time-based access, IP restrictions, and more based on your needs.</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
  
                <AccordionItem value="global-vs-lender" className="px-4 py-2 rounded-md border-0 bg-green-800">
                  <AccordionTrigger className="px-1 py-2 text-white">
                    By Vault or By Lender: Global vs Individual Management
                  </AccordionTrigger>
                  <AccordionContent className="px-1 py-2">
                    <div className="space-y-3">
                      <div>
                       <p className="font-medium text-white">Global Settings (By Vault)</p>
                        <p className="text-sm text-green-50">The Settings tab controls default permissions for all lenders. Use "Save for New Lenders" to set defaults for future lenders, or "Apply to All Lenders" to override all existing lender permissions.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">Individual Settings (By Lender)</p>
                        <p className="text-sm text-green-50">Click on any lender in the Share tab to customize their specific permissions. This allows you to give certain lenders more access while restricting others, all within the same vault.</p>
                      </div>
                      <div>
                       <p className="font-medium text-white">Best Practice</p>
                        <p className="text-sm text-green-50">Set conservative global defaults (e.g., View Only, My Contacts), then grant additional permissions to specific lenders as needed. This ensures security by default while maintaining flexibility.</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
  
        {/* Section 2: Interactive Vault Testing */}
        <div className="container mx-auto px-6 py-24">
          {/* Title and Description */}
          <div className="text-left mb-12 flex flex-col items-start gap-2">
            <h2 className="text-2xl font-bold text-white">Interactive Vault Testing</h2>
            <p className="text-green-50">Choose your deal and vault to test different permission settings. Click into a Lender to open their access and permission settings. You can edit the settings, to see how it impacts access in the Contacts Tab, and preview the Vault with those exact settings.</p>
            <div className="py-2 px-4 bg-green-100 text-foreground rounded-md">
              <p className="text-sm">Note: How these settings impact the vault preview is still in progress, but updates we'll be available soon.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Configuration - NO BACKGROUND */}
            <div>
              
              {/* Deal and Vault Selection */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-white">Deal</label>
                  <Select value={selectedTestDeal} onValueChange={setSelectedTestDeal}>
                    <SelectTrigger className="w-full bg-white">
                      <SelectValue placeholder="Select a deal" />
                    </SelectTrigger>
                    <SelectContent>
                      {deals?.map((deal: any) => (
                        <SelectItem key={deal.id} value={deal.id}>
                          {deal.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-white">Vault</label>
                  <Select value={selectedTestVault} onValueChange={setSelectedTestVault} disabled={!selectedTestDeal}>
                    <SelectTrigger className="w-full bg-white">
                      <SelectValue placeholder={selectedTestDeal ? "Select a vault" : "Select a deal first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {dealVaults?.map((vault: any) => (
                        <SelectItem key={vault.id} value={vault.id}>
                          {vault.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Lenders List - Like Share Tab but no tabs/invite */}
              {selectedTestVault && (
                <div className="bg-white rounded-lg shadow-sm max-h-[320px] overflow-y-auto">
                  <div className="p-4 border-b">
                    <h4 className="text-sm font-medium">Lenders in this Deal</h4>
                  </div>
                  
                  <div className="px-2 mt-4 mb-2 flex flex-col gap-1">
                    {testVaultLenders && testVaultLenders.length > 0 ? (
                      testVaultLenders.map((vaultLender: any) => {
                        const share = testVaultShares.find((s: any) => s.lenderId === vaultLender.lender?.id);
                        const accessMode = share?.accessMode || "anyone_at_org";
                        const permission = share?.permissionLevel === "view" ? "View Only" : "Full Access";
                        const isSelected = selectedTestLender?.id === vaultLender.id;
                        
                        return (
                          <div
                            key={vaultLender.id}
                            className={cn(
                              "relative flex cursor-pointer items-center p-2 rounded-md bg-white space-x-2 transition-colors group",
                              "hover:bg-muted",
                              isSelected && "bg-muted"
                            )}
                            onClick={() => {
                              setSelectedTestLender(vaultLender);
                              const share = testVaultShares.find((s: any) => s.lenderId === vaultLender.lender?.id);
                              if (share) {
                                setTestLenderAccessMode(share.accessMode || 'anyone_at_org');
                                setTestLenderPermissionLevel(share.permissionLevel || 'view');
                                setTestLenderRequireNda(share.requireNda || false);
                                setTestLenderWatermark(share.watermark || false);
                                setTestSettingsChanged(false);
                              }
                            }}
                          >
                            <div className="relative">
                              <LenderLogo
                                logoUrl={vaultLender.lender?.logoUrl}
                                squareLogoUrl={vaultLender.lender?.squareLogoUrl}
                                name={vaultLender.lender?.name || ""}
                                size="sm"
                                className="relative shrink-0"
                              />
                            </div>
                            <div className="grow min-w-0">
                              <div className="text-sm font-medium truncate">
                                {vaultLender.lender?.name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {getAccessModeLabel(accessMode)}
                              </div>
                            </div>

                            <div className="ml-auto flex items-center gap-2 shrink-0">
                              <span className="text-sm text-muted-foreground">
                                {permission}
                              </span>
                              <div className="flex items-center">
                                <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="relative flex cursor-default items-center p-2 rounded-md bg-muted border space-x-2">
                        <div className="grow min-w-0">
                          <h5 className="text-xs text-foreground font-medium">No Lenders</h5>
                          <div className="text-xs text-muted-foreground">
                            Add lenders to this deal to share this vault.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Settings Panel WITH BACKGROUND */}
            <div className="bg-purple-50 rounded-lg p-6">
              {selectedTestLender ? (
                <div className="bg-white rounded-lg shadow-sm">
                  {/* Top nav with action buttons */}
                  <div className="flex items-center justify-between p-2 border-b">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setSelectedTestLender(null)}
                    >
                      <ArrowLeftToLine className="h-3 w-3" />
                    </Button>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => {
                          toast({
                            title: "Copy link not implemented",
                            description: "Use the Preview button to test vault access",
                          });
                        }}
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy link
                      </Button>
                      <Button
                        size="sm"
                        className="h-6 px-2 text-xs bg-green-700 hover:bg-green-800 text-white"
                        onClick={async () => {
                          const share = testVaultShares.find((s: any) => s.lenderId === selectedTestLender.lender?.id);
                          if (share) {
                            try {
                              const response = await fetch(`/api/vault-shares/${share.id}/generate-token`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  email: 'test@example.com',
                                  expiresIn: 3600, // 1 hour test token
                                }),
                              });
                              
                              if (!response.ok) {
                                throw new Error(`Failed to generate token: ${response.statusText}`);
                              }
                              
                              const data = await response.json();
                              const token = data.token;
                              
                              if (token) {
                                window.open(`/v/${token}`, '_blank');
                                toast({
                                  title: "Test link generated",
                                  description: "Opening vault in new tab...",
                                });
                              }
                            } catch (error) {
                              toast({
                                title: "Error",
                                description: "Failed to generate test link",
                                variant: "destructive",
                              });
                            }
                          } else {
                            toast({
                              title: "No vault share",
                              description: "This lender doesn't have a vault share yet",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Sparkles className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => {
                          toast({
                            title: "Send email not implemented",
                            description: "Use the Preview button to test vault access",
                          });
                        }}
                      >
                        <Mail className="h-3 w-3 mr-1" />
                        Send email
                      </Button>
                    </div>
                  </div>

                  {/* Lender info */}
                  <div className="px-4 pt-3 pb-2">
                    <div className="flex items-center gap-2">
                      <LenderLogo
                        logoUrl={selectedTestLender.lender?.logoUrl}
                        squareLogoUrl={selectedTestLender.lender?.squareLogoUrl}
                        name={selectedTestLender.lender?.name || ""}
                        size="sm"
                      />
                      <div>
                        <div className="text-sm font-medium">
                          {selectedTestLender.lender?.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {selectedTestLender.lender?.type}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <Tabs value={testActiveTab} onValueChange={setTestActiveTab} className="w-full">
                    <div className="px-4 pt-2 border-b">
                      <TabsList variant="underline">
                        <TabsTrigger value="access" variant="underline">
                          Access
                        </TabsTrigger>
                        <TabsTrigger value="contacts" variant="underline">
                          Contacts
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Access Tab */}
                    <TabsContent value="access" className="m-0">
                      {/* Access control dropdown */}
                      <div className="px-4 py-3">
                        <div className="text-xs font-medium text-muted-foreground mb-2">
                          Who can access this vault from this Lender
                        </div>
                        <Popover open={testAccessModeOpen} onOpenChange={setTestAccessModeOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between font-normal"
                            >
                              {getAccessModeLabel(testLenderAccessMode)}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[400px] p-0" align="start">
                            <Command>
                              <CommandList>
                                <CommandGroup>
                                  <CommandItem
                                    value="anyone_at_org"
                                    onSelect={() => {
                                      setTestLenderAccessMode('anyone_at_org');
                                      setTestAccessModeOpen(false);
                                      setTestSettingsChanged(true);
                                    }}
                                  >
                                    <div className="flex flex-col">
                                      <div className="font-medium">Anyone at Organization</div>
                                      <div className="text-xs text-muted-foreground">
                                        Anyone with the lender's email domain can access
                                      </div>
                                    </div>
                                    {testLenderAccessMode === "anyone_at_org" && (
                                      <Check className="ml-auto h-4 w-4" />
                                    )}
                                  </CommandItem>
                                  <CommandItem
                                    value="my_contacts"
                                    onSelect={() => {
                                      setTestLenderAccessMode('my_contacts');
                                      setTestAccessModeOpen(false);
                                      setTestSettingsChanged(true);
                                    }}
                                  >
                                    <div className="flex flex-col">
                                      <div className="font-medium">My Contacts</div>
                                      <div className="text-xs text-muted-foreground">
                                        Only contacts in your system can access
                                      </div>
                                    </div>
                                    {testLenderAccessMode === "my_contacts" && (
                                      <Check className="ml-auto h-4 w-4" />
                                    )}
                                  </CommandItem>
                                  <CommandItem
                                    value="invite_only"
                                    onSelect={() => {
                                      setTestLenderAccessMode('invite_only');
                                      setTestAccessModeOpen(false);
                                      setTestSettingsChanged(true);
                                    }}
                                  >
                                    <div className="flex flex-col">
                                      <div className="font-medium">Invite Only</div>
                                      <div className="text-xs text-muted-foreground">
                                        Only specific invited emails can access
                                      </div>
                                    </div>
                                    {testLenderAccessMode === "invite_only" && (
                                      <Check className="ml-auto h-4 w-4" />
                                    )}
                                  </CommandItem>
                                  <CommandItem
                                    value="public"
                                    onSelect={() => {
                                      setTestLenderAccessMode('public');
                                      setTestAccessModeOpen(false);
                                      setTestSettingsChanged(true);
                                    }}
                                  >
                                    <div className="flex flex-col">
                                      <div className="font-medium">Public</div>
                                      <div className="text-xs text-muted-foreground">
                                        Anyone with the link can access
                                      </div>
                                    </div>
                                    {testLenderAccessMode === "public" && (
                                      <Check className="ml-auto h-4 w-4" />
                                    )}
                                  </CommandItem>
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Permissions */}
                      <div className="px-4 pb-3">
                        <div className="text-xs font-medium text-muted-foreground mb-3">
                          Permissions
                        </div>
                        <RadioCardGroup
                          value={testLenderPermissionLevel}
                          onValueChange={(value) => {
                            setTestLenderPermissionLevel(value);
                            setTestSettingsChanged(true);
                          }}
                        >
                          <RadioCard
                            value="full"
                            checked={testLenderPermissionLevel === "full"}
                            onSelect={() => {
                              setTestLenderPermissionLevel('full');
                              setTestSettingsChanged(true);
                            }}
                            title="Full Access"
                            description="Can view, download, upload, sign and request files"
                          />
                          <RadioCard
                            value="view"
                            checked={testLenderPermissionLevel === "view"}
                            onSelect={() => {
                              setTestLenderPermissionLevel('view');
                              setTestSettingsChanged(true);
                            }}
                            title="View Only"
                            description="Can view and download files"
                          />
                        </RadioCardGroup>
                      </div>

                      {/* Advanced Settings */}
                      <div className="px-4 pb-3">
                        <div className="text-xs font-medium text-muted-foreground mb-2">
                          Advanced Settings
                        </div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Require NDA</span>
                          </div>
                          <Switch 
                            checked={testLenderRequireNda}
                            onCheckedChange={(checked) => {
                              setTestLenderRequireNda(checked);
                              setTestSettingsChanged(true);
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center gap-2">
                            <Droplets className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Watermark</span>
                          </div>
                          <Switch 
                            checked={testLenderWatermark}
                            onCheckedChange={(checked) => {
                              setTestLenderWatermark(checked);
                              setTestSettingsChanged(true);
                            }}
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Contacts Tab */}
                    <TabsContent value="contacts" className={`m-0 max-h-[360px] overflow-y-auto ${testSettingsChanged ? 'pb-20' : ''}`}>
                      <div className="px-2 pt-3 pb-2 flex flex-col gap-1">
                        {/* Primary contact from placement */}
                        {testPlacement?.primaryContactEmail && (
                          <div className="relative flex items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {testPlacement.primaryContactName?.charAt(0) || testPlacement.primaryContactEmail.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="grow min-w-0">
                              <div className="text-sm font-medium">
                                {testPlacement.primaryContactName || 'Primary Contact'}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {testPlacement.primaryContactEmail}
                              </div>
                            </div>
                            <div className="ml-auto shrink-0">
                              <div className={cn(
                                "h-5 w-5 rounded-full flex items-center justify-center",
                                testLenderAccessMode === 'anyone_at_org' || 
                                testLenderAccessMode === 'my_contacts' || 
                                testLenderAccessMode === 'public' 
                                  ? 'bg-green-500' 
                                  : 'bg-red-500'
                              )}>
                                {testLenderAccessMode === 'anyone_at_org' || 
                                 testLenderAccessMode === 'my_contacts' || 
                                 testLenderAccessMode === 'public' ? (
                                  <Check className="h-3 w-3 text-white" />
                                ) : (
                                  <Ban className="h-3 w-3 text-white" />
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Other lender contacts */}
                        {lenderContacts && lenderContacts.length > 0 && lenderContacts.map((contact: any) => {
                          // Don't show primary contact again
                          if (contact.email === testPlacement?.primaryContactEmail) return null;
                          
                          const hasAccess = testLenderAccessMode === 'anyone_at_org' || 
                                           testLenderAccessMode === 'my_contacts' || 
                                           testLenderAccessMode === 'public';
                          
                          return (
                            <div key={contact.id} className="relative flex items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {contact.firstName?.charAt(0) || contact.email?.charAt(0).toUpperCase()}
                                  {contact.lastName?.charAt(0) || ''}
                                </AvatarFallback>
                              </Avatar>
                              <div className="grow min-w-0">
                                <div className="text-sm font-medium">
                                  {contact.firstName && contact.lastName 
                                    ? `${contact.firstName} ${contact.lastName}`
                                    : contact.email}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {contact.email}
                                </div>
                              </div>
                              <div className="ml-auto shrink-0">
                                <div className={cn(
                                  "h-5 w-5 rounded-full flex items-center justify-center",
                                  hasAccess ? 'bg-green-500' : 'bg-red-500'
                                )}>
                                  {hasAccess ? (
                                    <Check className="h-3 w-3 text-white" />
                                  ) : (
                                    <Ban className="h-3 w-3 text-white" />
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Always include Unknown Lender Members row */}
                        <div className="relative flex items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-muted">
                              <Users className="h-4 w-4" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="grow min-w-0">
                            <div className="text-sm font-medium">
                              Unknown Members
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Access for team members not in your contacts
                            </div>
                          </div>
                          <div className="ml-auto shrink-0">
                            <div className={cn(
                              "h-5 w-5 rounded-full flex items-center justify-center",
                              testLenderAccessMode === 'anyone_at_org' || testLenderAccessMode === 'public'
                                ? 'bg-green-500'
                                : 'bg-red-500'
                            )}>
                              {testLenderAccessMode === 'anyone_at_org' || testLenderAccessMode === 'public' ? (
                                <Check className="h-3 w-3 text-white" />
                              ) : (
                                <Ban className="h-3 w-3 text-white" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Sticky Footer - Shows when settings changed */}
                  {testSettingsChanged && (
                    <div className="p-3 border-t bg-muted/30">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={async () => {
                            const share = testVaultShares.find((s: any) => s.lenderId === selectedTestLender.lender?.id);
                            if (share) {
                              try {
                                // Save settings to database
                                const response = await fetch(`/api/vault-shares/${share.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    accessMode: testLenderAccessMode,
                                    permissionLevel: testLenderPermissionLevel,
                                    requireNda: testLenderRequireNda,
                                    watermark: testLenderWatermark,
                                  }),
                                });
                                
                                if (response.ok) {
                                  // Directly update the cache with new values
                                  queryClient.setQueryData([`/api/vaults/${selectedTestVault}/shares`], (oldData: any) => {
                                    if (!oldData) return oldData;
                                    return oldData.map((s: any) => {
                                      if (s.id === share.id) {
                                        return {
                                          ...s,
                                          accessMode: testLenderAccessMode,
                                          permissionLevel: testLenderPermissionLevel,
                                          requireNda: testLenderRequireNda,
                                          watermark: testLenderWatermark,
                                        };
                                      }
                                      return s;
                                    });
                                  });
                                  
                                  toast({
                                    title: "Settings saved",
                                    description: `Updated permissions for ${selectedTestLender.lender?.name}`,
                                  });
                                  setTestSettingsChanged(false);
                                  
                                  // Refresh in background
                                  queryClient.invalidateQueries({ queryKey: [`/api/vaults/${selectedTestVault}/shares`] });
                                } else {
                                  const errorText = await response.text();
                                  throw new Error(`Failed to save settings: ${response.status}`);
                                }
                              } catch (error) {
                                toast({
                                  title: "Error",
                                  description: "Failed to save settings",
                                  variant: "destructive",
                                });
                              }
                            }
                          }}
                        >
                          Save Changes
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Reset to original values
                            const share = testVaultShares.find((s: any) => s.lenderId === selectedTestLender.lender?.id);
                            if (share) {
                              setTestLenderAccessMode(share.accessMode || "anyone_at_org");
                              setTestLenderPermissionLevel(share.permissionLevel || "view");
                              setTestLenderRequireNda(share.requireNda || false);
                              setTestLenderWatermark(share.watermark || false);
                            }
                            setTestSettingsChanged(false);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white/25 border-2 border-white border-dashed rounded-lg shadow-sm p-8 flex items-center justify-center min-h-[500px]">
                  <div className="text-center">
                    <Sparkles className="h-12 w-12 text-purple-500 mx-auto mb-4" />
                    <p className="text-lg font-medium text-purple-500 mb-2">Select a lender to view settings</p>
                    <p className="text-sm text-purple-500">
                      Click on any lender from the list to see and edit their individual permissions
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}