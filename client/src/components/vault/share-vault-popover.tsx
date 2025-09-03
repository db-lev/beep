import React, { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RadioCard, RadioCardGroup } from "@/components/ui/radio-card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import {
  Copy,
  Lock,
  ArrowLeftToLine,
  Mail,
  Search,
  Share,
  Users,
  Building2,
  ChevronRight,
  ChevronLeft,
  Link2,
  UserPlus,
  Info,
  Shield,
  Clock,
  MoreHorizontal,
  Send,
  LinkIcon,
  Download,
  Upload,
  FileQuestion,
  FileText,
  Droplets,
  X,
  CopyPlus,
  Check,
  Ban,
  ChevronsUpDown,
  Sparkles,
  Eye,
  Link,
} from "lucide-react";
import { UserAvatar } from "@/components/ui/user-avatar";
import { LenderLogo } from "@/components/lenders/lender-logo";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { isVaultAccessible } from "@shared/placement-status";
import { useCompanySettings } from "@/hooks/use-company-settings";
import defaultSponsorLogo from "@assets/image_1755283419282.png";

interface ShareVaultPopoverV2Props {
  dealId: string;
  vaultId?: string;
}

// Helper functions for access mode labels and descriptions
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

export function ShareVaultPopoverV2({
  dealId,
  vaultId,
}: ShareVaultPopoverV2Props) {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInviteMode, setIsInviteMode] = useState(false);
  const [selectedLender, setSelectedLender] = useState<any>(null);
  const [selectedShare, setSelectedShare] = useState<any>(null);
  const [invitePermission, setInvitePermission] = useState<string>("view");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [individualShareState, setIndividualShare] = useState<any>(null);
  const [recentContacts, setRecentContacts] = useState<any[]>([]);
  
  // Settings state for vault defaults
  const [defaultAccessMode, setDefaultAccessMode] = useState<string>("anyone_at_org");
  const [defaultPermissionLevel, setDefaultPermissionLevel] = useState<string>("view");
  const [defaultRequireNda, setDefaultRequireNda] = useState(false);
  const [defaultWatermark, setDefaultWatermark] = useState(false);
  const [settingsChanged, setSettingsChanged] = useState(false);
  const [accessModeOpen, setAccessModeOpen] = useState(false);
  const [lenderSettingsChanged, setLenderSettingsChanged] = useState(false);
  const [editedSettings, setEditedSettings] = useState<any>({});

  // Fetch company settings
  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "your company";

  // Fetch deal with sponsor info
  const { data: deal } = useQuery<any>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Fetch sponsor if deal has one
  const { data: sponsor } = useQuery<any>({
    queryKey: [`/api/sponsors/${deal?.sponsorId}`],
    enabled: !!deal?.sponsorId,
  });

  // Fetch vault lenders (vault_shares with lender details) - refetch when window regains focus
  const { data: vaultLenders } = useQuery<any[]>({
    queryKey: [`/api/vaults/${vaultId}/lenders`],
    enabled: !!vaultId,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Fetch team members
  const { data: users } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  // Fetch vault shares for this vault
  const { data: vaultShares = [] } = useQuery<any[]>({
    queryKey: [`/api/vaults/${vaultId}/shares`],
    enabled: !!vaultId,
  });
  
  // Get individual share and fetch authorized emails for it
  const individualShare = vaultShares.find(s => s.shareType === 'individual');
  const { data: authorizedEmails = [] } = useQuery<any[]>({
    queryKey: [`/api/vault-shares/${individualShare?.id}/authorized-emails`],
    enabled: !!individualShare?.id,
  });
  
  // Fetch vault details to get default settings
  const { data: vault } = useQuery<any>({
    queryKey: [`/api/vaults/${vaultId}`],
    enabled: !!vaultId,
  });

  // Create/update vault share mutation
  const createOrUpdateShareMutation = useMutation({
    mutationFn: async (shareData: any) => {
      // Check if share already exists for this lender
      const existingShare = vaultShares.find(
        (share) => share.lenderId === shareData.lenderId
      );

      if (existingShare) {
        // Update existing share
        const response = await fetch(`/api/vault-shares/${existingShare.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(shareData),
        });
        return response.json();
      } else {
        // Create new share
        const response = await fetch(`/api/vaults/${vaultId}/shares`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(shareData),
        });
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/shares`] });
      toast({
        title: "Settings saved",
        description: "Vault share permissions have been updated",
      });
    },
  });

  // Generate access token mutation
  const generateAccessTokenMutation = useMutation({
    mutationFn: async (shareId: string) => {
      const response = await fetch(`/api/vault-shares/${shareId}/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      return response.json();
    },
    onSuccess: (data) => {
      const link = `${window.location.origin}/vault/access/${data.accessToken}`;
      navigator.clipboard.writeText(link);
      toast({
        title: "Link copied",
        description: "Secure vault link has been copied to clipboard",
      });
    },
  });

  // Save default settings mutation - updates the vault defaults
  const saveDefaultSettingsMutation = useMutation({
    mutationFn: async () => {
      // Update the vault with new default settings
      const updates = {
        defaultAccessMode,
        defaultPermissionLevel,
        defaultRequireNda,
        defaultWatermark,
      };
      
      const response = await fetch(`/api/vaults/${vaultId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) throw new Error('Failed to update vault defaults');
      
      setSettingsChanged(false);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}`] });
      toast({
        title: "Settings saved",
        description: "Default vault permissions have been updated. These will apply to new lenders added to this vault.",
      });
    },
  });

  // Apply to all mutation - updates vault defaults AND all existing vault shares
  const applyToAllMutation = useMutation({
    mutationFn: async () => {
      // First update the vault defaults
      const updates = {
        defaultAccessMode,
        defaultPermissionLevel,
        defaultRequireNda,
        defaultWatermark,
      };
      
      const response = await fetch(`/api/vaults/${vaultId}/apply-to-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) throw new Error('Failed to apply settings to all lenders');
      
      setSettingsChanged(false);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/shares`] });
      queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/lenders`] });
      toast({
        title: "Settings applied to all",
        description: "Vault permissions have been updated for all existing lenders and will apply to new lenders.",
      });
    },
  });

  const hasNoLenders = !vaultLenders || vaultLenders.length === 0;
  
  // Load vault defaults when vault data is fetched
  useEffect(() => {
    if (vault) {
      setDefaultAccessMode(vault.defaultAccessMode || "anyone_at_org");
      setDefaultPermissionLevel(vault.defaultPermissionLevel || "view");
      setDefaultRequireNda(vault.defaultRequireNda ?? false);
      setDefaultWatermark(vault.defaultWatermark ?? false);
      setSettingsChanged(false);
    }
  }, [vault]);

  // Load share data when lender is selected
  useEffect(() => {
    if (selectedLender && vaultShares.length > 0) {
      const share = vaultShares.find(
        (s) => s.lenderId === selectedLender.lender?.id
      );
      setSelectedShare(share || null);
    }
  }, [selectedLender, vaultShares]);

  const handleCopyLink = () => {
    const link = `${window.location.origin}/vault/${vaultId}`;
    navigator.clipboard.writeText(link);
    toast({ description: "Link copied to clipboard" });
  };

  const handleAddLenders = () => {
    setLocation(`/deals/${dealId}/setup/lenders`);
  };

  // Fetch ALL available contacts when entering invite mode
  useEffect(() => {
    if (isInviteMode && recentContacts.length === 0) {
      // Fetch all network contacts to show as suggested
      fetch('/api/network/contacts')
        .then(res => res.ok ? res.json() : [])
        .then(contacts => {
          // Transform to match search result format
          const formatted = contacts.map((c: any) => ({
            type: 'contact',
            id: c.id,
            email: c.email,
            firstName: c.firstName,
            lastName: c.lastName,
            name: `${c.firstName} ${c.lastName}`.trim()
          }));
          setRecentContacts(formatted.slice(0, 10)); // Show first 10 contacts
        })
        .catch(() => setRecentContacts([]));
    }
  }, [isInviteMode]);

  // Search contacts when query changes
  useEffect(() => {
    const searchContacts = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }
      
      setIsSearching(true);
      try {
        const response = await fetch(`/api/contacts/search?q=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const results = await response.json();
          setSearchResults(results);
        }
      } catch (error) {
      } finally {
        setIsSearching(false);
      }
    };
    
    const timeoutId = setTimeout(searchContacts, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Invite individual function
  const inviteIndividual = async (email: string, firstName?: string, lastName?: string) => {
    try {
      // Check if we have an individual share for this vault
      let individualShareId = individualShare?.id;
      
      if (!individualShareId) {
        // Create individual share first
        const shareResponse = await fetch(`/api/vaults/${vaultId}/shares`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shareType: 'individual',
            shareName: 'Individual Access',
            accessMode: 'invite_only',
            permissionLevel: invitePermission,
            requireNda: vault?.defaultRequireNda || false,
            watermark: vault?.defaultWatermark || false,
            isActive: true,
          }),
        });
        
        if (!shareResponse.ok) throw new Error('Failed to create individual share');
        const shareData = await shareResponse.json();
        individualShareId = shareData.share?.id || shareData.id;
        setIndividualShare(shareData.share || shareData);
      }
      
      // Add authorized email
      const response = await fetch(`/api/vault-shares/${individualShareId}/authorized-emails`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          firstName: firstName || email.split('@')[0],
          lastName: lastName || '',
        }),
      });
      
      if (response.ok) {
        // Invalidate all relevant queries to refresh the UI
        queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/shares`] });
        queryClient.invalidateQueries({ queryKey: [`/api/vault-shares/${individualShareId}/authorized-emails`] });
        
        // Exit invite mode
        setIsInviteMode(false);
        setSearchQuery("");
        
        toast({
          title: "Added to vault",
          description: `${email} now has ${invitePermission} access`,
        });
      } else {
        const error = await response.json();
        toast({
          title: "Failed to invite",
          description: error.error || "Could not send invitation",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to invite",
        description: "An error occurred while sending the invitation",
        variant: "destructive",
      });
    }
  };

  // Fetch placement data to get primary contact - MUST be before any conditional returns
  const { data: placement } = useQuery<any>({
    queryKey: [`/api/deals/${dealId}/placements/${selectedLender?.lender?.id}`],
    enabled: !!selectedLender?.lender?.id && !!dealId,
  });

  // Fetch lender contacts - MUST be before any conditional returns
  const { data: lenderContacts } = useQuery<any[]>({
    queryKey: [`/api/lenders/${selectedLender?.lender?.id}/contacts`],
    enabled: !!selectedLender?.lender?.id,
  });

  // Search for contacts when query changes
  useEffect(() => {
    if (!isInviteMode || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const searchTimeout = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(`/api/contacts/search?q=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const results = await response.json();
          setSearchResults(results);
        }
      } catch (error) {
      }
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery, isInviteMode]);

  // Search view for adding new contacts
  if (isInviteMode) {
    const isValidEmail = searchQuery.includes('@') && searchQuery.includes('.');
    
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="default" size="sm">
            <Share className="w-4 h-4 mr-1" />
            Share
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[460px] p-0">
          {/* Invite Header */}
          <div className="flex items-center justify-between px-4 pt-2.5 pb-2 border-b">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsInviteMode(false);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
                className="text-muted-foreground hover:text-foreground p-1 -m-1"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium">Invite</span>
            </div>
          </div>

          {/* Search input with permission selector - MATCH MAIN VIEW HEIGHT */}
          <div className="px-4 pt-4">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  placeholder="Email or group, separated by commas"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pr-24"
                  autoFocus
                />
                {/* Permission selector inside input */}
                <div className="absolute right-1 top-1 bottom-1">
                  <Select value={invitePermission} onValueChange={setInvitePermission}>
                    <SelectTrigger className="h-full border-0 bg-transparent text-xs text-muted-foreground px-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full access</SelectItem>
                      <SelectItem value="view">View only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button 
                onClick={() => {
                  if (isValidEmail) {
                    inviteIndividual(searchQuery);
                  }
                }}
                disabled={!isValidEmail}
                className="h-8 px-3"
              >
                Invite
              </Button>
            </div>
          </div>

          {/* Search results */}
          <div className="max-h-[300px] overflow-y-auto">
            <div className="px-2 mt-4 pb-2 flex flex-col gap-1">
              {/* Show Suggested contacts - either search results or initial contacts */}
              {(searchQuery.length > 0 ? searchResults : recentContacts).length > 0 && (
                <>
                  <div className="text-xs font-medium text-muted-foreground px-2">
                    Suggested
                  </div>
                  {(searchQuery.length > 0 ? searchResults : recentContacts).map((result) => (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => inviteIndividual(result.email, result.firstName, result.lastName)}
                      className="w-full flex items-center gap-2 p-2 text-sm hover:bg-muted rounded-md text-left"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {(result.firstName?.charAt(0) || result.email?.charAt(0))?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left">
                        <div className="font-medium text-sm">
                          {result.firstName && result.lastName 
                            ? `${result.firstName} ${result.lastName}`
                            : result.name || result.email}
                        </div>
                        <div className="text-xs text-muted-foreground">{result.email}</div>
                      </div>
                    </button>
                  ))}
                </>
              )}

              {/* "Keep typing" section - ALWAYS show for ANY typed text */}
              <div className={searchResults.length > 0 ? "mt-4" : ""}>
                <div className="text-xs font-medium text-muted-foreground px-2">
                  {searchQuery.length === 0 ? "Keep typing an email to invite" : "Keep typing an email to invite"}
                </div>
                {searchQuery.length > 0 ? (
                  <button
                    onClick={() => {
                      if (isValidEmail) {
                        inviteIndividual(searchQuery);
                      }
                    }}
                    className={`w-full flex items-center gap-2 p-2 text-sm rounded-md text-left ${
                      isValidEmail ? 'hover:bg-muted' : 'opacity-50 cursor-default'
                    }`}
                  >
                    <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                      <UserPlus className="h-3 w-3" />
                    </div>
                    <span className="font-medium">"{searchQuery}"</span>
                  </button>
                ) : (
                  <div className="text-sm text-muted-foreground p-2">
                    Start typing to add an email
                  </div>
                )}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  // Helper function to get access mode label without description
  const getAccessModeLabel = (mode: string) => {
    switch (mode) {
      case 'anyone_at_org': return 'Anyone at Organization';
      case 'my_contacts': return 'My Contacts';
      case 'invite_only': return 'Invite Only';
      case 'public': return 'Public';
      default: return mode;
    }
  };

  // Lender detail view
  if (selectedLender) {
    
    // Use the actual share data from vault_shares, fallback to vault defaults if no share exists yet
    const originalShare = selectedShare || {
      shareType: 'lender',
      lenderId: selectedLender.lender?.id,
      shareName: `${selectedLender.lender?.name} Vault Access`,
      // Use vault defaults if no share exists yet
      accessMode: vault?.defaultAccessMode || 'anyone_at_org',
      permissionLevel: vault?.defaultPermissionLevel || 'view',
      requireNda: vault?.defaultRequireNda ?? false,
      watermark: vault?.defaultWatermark ?? false,
    };
    
    // Merge original with edits
    const currentShare = {
      ...originalShare,
      ...editedSettings
    };

    const handlePermissionChange = (field: string, value: any) => {
      // Update edited settings
      setEditedSettings((prev: any) => ({
        ...prev,
        [field]: value
      }));
      // Mark as changed to show footer
      setLenderSettingsChanged(true);
    };
    
    const saveLenderSettings = async () => {
      if (selectedShare?.id) {
        // Only send updatable fields, not timestamps
        const updateData = {
          accessMode: currentShare.accessMode,
          permissionLevel: currentShare.permissionLevel,
          requireNda: currentShare.requireNda,
          watermark: currentShare.watermark,
        };
        
        // Update existing share with only the fields that should be updated
        const response = await fetch(`/api/vault-shares/${selectedShare.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData),
        });
        
        if (response.ok) {
          // Invalidate queries to refresh data
          queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/shares`] });
          queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/lenders`] });
          setLenderSettingsChanged(false);
          setEditedSettings({});
          toast({
            title: "Settings saved",
            description: "Lender vault permissions have been updated.",
          });
        } else {
          toast({
            title: "Save failed",
            description: "Failed to update lender settings. Please try again.",
            variant: "destructive",
          });
        }
      } else {
        // Create new share - only send necessary fields
        const createData = {
          shareType: 'lender',
          lenderId: selectedLender.lender?.id,
          shareName: `${selectedLender.lender?.name} Vault Access`,
          accessMode: currentShare.accessMode,
          permissionLevel: currentShare.permissionLevel,
          requireNda: currentShare.requireNda,
          watermark: currentShare.watermark,
        };
        
        await createOrUpdateShareMutation.mutateAsync(createData);
        setLenderSettingsChanged(false);
        setEditedSettings({});
      }
    };

    const handleCopyLenderLink = async () => {
      if (selectedShare?.id) {
        // Generate new access token for existing share
        generateAccessTokenMutation.mutate(selectedShare.id);
      } else {
        // Create share first, then generate token
        const result = await createOrUpdateShareMutation.mutateAsync(currentShare);
        if (result?.id || result?.share?.id) {
          const shareId = result?.id || result?.share?.id;
          generateAccessTokenMutation.mutate(shareId);
        }
      }
    };

    const handlePreviewVault = async () => {
      if (selectedShare?.id) {
        // Generate new access token for existing share and open preview
        const response = await fetch(`/api/vault-shares/${selectedShare.id}/generate-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            email: 'preview@test.com', // Test email for preview
            expiresIn: 3600 // 1 hour
          }),
        });
        if (response.ok) {
          const data = await response.json();
          window.open(`/v/${data.token}`, '_blank');
        } else {
          toast({
            title: "Preview failed",
            description: "Could not generate preview link",
            variant: "destructive",
          });
        }
      } else {
        // Create share first, then generate token and preview
        const result = await createOrUpdateShareMutation.mutateAsync(currentShare);
        if (result?.id || result?.share?.id) {
          const shareId = result?.id || result?.share?.id;
          const response = await fetch(`/api/vault-shares/${shareId}/generate-token`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              email: 'preview@test.com', // Test email for preview
              expiresIn: 3600 // 1 hour
            }),
          });
          if (response.ok) {
            const data = await response.json();
            window.open(`/v/${data.token}`, '_blank');
          } else {
            toast({
              title: "Preview failed",
              description: "Could not generate preview link",
              variant: "destructive",
            });
          }
        }
      }
    };

    return (
      <Popover
        open={true}
        onOpenChange={(open) => !open && setSelectedLender(null)}
      >
        <PopoverTrigger asChild>
          <Button variant="default" size="sm">
            <Share className="w-4 h-4 mr-1" />
            Share
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[460px] p-0">
          {/* Top nav with X on left, copy/email buttons on right */}
          <div className="flex items-center justify-between p-2 border-b">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setSelectedLender(null)}
            >
              <ArrowLeftToLine className="h-3 w-3" />
            </Button>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={handlePreviewVault}
              >
                <Eye className="h-3 w-3 mr-1" />
                Preview
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={handleCopyLenderLink}
              >
                <Link className="h-3 w-3 mr-1" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => {
                  toast({
                    title: "Email feature",
                    description: "Email sending will be implemented soon",
                  });
                }}
              >
                <Mail className="h-3 w-3 mr-1" />
                Send
              </Button>
            </div>
          </div>

          {/* Lender info - above tabs */}
          <div className="px-4 pt-3 pb-2">
            <div className="flex items-center gap-2">
              <LenderLogo
                logoUrl={selectedLender.lender?.logoUrl}
                squareLogoUrl={selectedLender.lender?.squareLogoUrl}
                name={selectedLender.lender?.name || ""}
                size="sm"
              />
              <div>
                <div className="text-sm font-medium">
                  {selectedLender.lender?.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {selectedLender.lender?.type}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs with UNDERLINE variant */}
          <Tabs defaultValue="access" className="w-full">
            {/* Tab List - ONLY TabsList gets variant="underline", TabsTrigger gets NOTHING */}
            <div className="px-4 pt-2 border-b">
              <TabsList variant="underline">
                <TabsTrigger variant="underline" value="access">
                  Access
                </TabsTrigger>
                <TabsTrigger variant="underline" value="contacts">
                  Contacts
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Access Tab Content */}
            <TabsContent value="access" className={`m-0 max-h-[400px] overflow-y-auto ${lenderSettingsChanged ? 'pb-20' : ''}`}>
                {/* Access control */}
                <div className="px-4 py-3">
                  <div className="text-xs font-medium text-muted-foreground mb-2">
                    Who can access this vault from this Lender
                  </div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between font-normal"
                      >
                        {getAccessModeLabel(currentShare.accessMode)}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0" align="start">
                      <Command>
                        <CommandList>
                          <CommandGroup>
                            <CommandItem
                              value="anyone_at_org"
                              onSelect={() => handlePermissionChange('accessMode', 'anyone_at_org')}
                            >
                              <div className="flex flex-col">
                                <div className="font-medium">Anyone at Organization</div>
                                <div className="text-xs text-muted-foreground">
                                  Anyone with the lender's email domain can access
                                </div>
                              </div>
                              {currentShare.accessMode === "anyone_at_org" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </CommandItem>
                            <CommandItem
                              value="my_contacts"
                              onSelect={() => handlePermissionChange('accessMode', 'my_contacts')}
                            >
                              <div className="flex flex-col">
                                <div className="font-medium">My Contacts</div>
                                <div className="text-xs text-muted-foreground">
                                  Only contacts in your system can access
                                </div>
                              </div>
                              {currentShare.accessMode === "my_contacts" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </CommandItem>
                            <CommandItem
                              value="invite_only"
                              onSelect={() => handlePermissionChange('accessMode', 'invite_only')}
                            >
                              <div className="flex flex-col">
                                <div className="font-medium">Invite Only</div>
                                <div className="text-xs text-muted-foreground">
                                  Only specific invited emails can access
                                </div>
                              </div>
                              {currentShare.accessMode === "invite_only" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </CommandItem>
                            <CommandItem
                              value="public"
                              onSelect={() => handlePermissionChange('accessMode', 'public')}
                            >
                              <div className="flex flex-col">
                                <div className="font-medium">Public</div>
                                <div className="text-xs text-muted-foreground">
                                  Anyone with the link can access
                                </div>
                              </div>
                              {currentShare.accessMode === "public" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </CommandItem>
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Permissions - WHAT they can do */}
                <div className="px-4 pb-3">
                  <div className="text-xs font-medium text-muted-foreground mb-3">
                    Permissions
                  </div>

                  <RadioCardGroup
                    value={currentShare.permissionLevel}
                    onValueChange={(value) => handlePermissionChange('permissionLevel', value)}
                  >
                    <RadioCard
                      value="full"
                      checked={currentShare.permissionLevel === "full"}
                      onSelect={() => handlePermissionChange('permissionLevel', 'full')}
                      title="Full Access"
                      description="Can view, download, upload, sign and request files"
                    />
                    <RadioCard
                      value="view"
                      checked={currentShare.permissionLevel === "view"}
                      onSelect={() => handlePermissionChange('permissionLevel', 'view')}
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

                  {/* NDA toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Require NDA</span>
                    </div>
                    <Switch 
                      checked={currentShare.requireNda}
                      onCheckedChange={(checked) => handlePermissionChange('requireNda', checked)}
                    />
                  </div>

                  {/* Watermark toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Watermark</span>
                    </div>
                    <Switch 
                      checked={currentShare.watermark}
                      onCheckedChange={(checked) => handlePermissionChange('watermark', checked)}
                    />
                  </div>
                </div>
            </TabsContent>

            {/* Contacts Tab Content */}
            <TabsContent value="contacts" className={`m-0 max-h-[360px] overflow-y-auto ${lenderSettingsChanged ? 'pb-20' : ''}`}>
                <div className="px-2 pt-3 pb-2 flex flex-col gap-1">
                  {/* Primary contact from placement */}
                  {placement?.primaryContactEmail && (
                    <div className="relative flex items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {placement.primaryContactName?.charAt(0) || placement.primaryContactEmail.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grow min-w-0">
                        <div className="text-sm font-medium">
                          {placement.primaryContactName || 'Primary Contact'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {placement.primaryContactEmail}
                        </div>
                      </div>
                      <div className="ml-auto shrink-0">
                        <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                          currentShare.accessMode === 'anyone_at_org' || 
                          currentShare.accessMode === 'my_contacts' || 
                          currentShare.accessMode === 'public' 
                            ? 'bg-green-500' 
                            : 'bg-red-500'
                        }`}>
                          {currentShare.accessMode === 'anyone_at_org' || 
                           currentShare.accessMode === 'my_contacts' || 
                           currentShare.accessMode === 'public' ? (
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
                    if (contact.email === placement?.primaryContactEmail) return null;
                    
                    const hasAccess = currentShare.accessMode === 'anyone_at_org' || 
                                     currentShare.accessMode === 'my_contacts' || 
                                     currentShare.accessMode === 'public';
                    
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
                          <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                            hasAccess ? 'bg-green-500' : 'bg-red-500'
                          }`}>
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
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                        currentShare.accessMode === 'anyone_at_org' || currentShare.accessMode === 'public'
                          ? 'bg-green-500'
                          : 'bg-red-500'
                      }`}>
                        {currentShare.accessMode === 'anyone_at_org' || currentShare.accessMode === 'public' ? (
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

          {/* Sticky footer - Show save button when settings changed, otherwise show private vault */}
          {lenderSettingsChanged ? (
            <div className="absolute bottom-0 left-0 right-0 p-3 border-t bg-background flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setLenderSettingsChanged(false);
                  // Reset any unsaved changes
                  setEditedSettings({});
                }}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                className="flex-1"
                onClick={saveLenderSettings}
              >
                Save Changes
              </Button>
            </div>
          ) : (
            <div className="p-3 border-t bg-muted/30">
              <Button
                variant="ghost"
                className="w-full text-muted-foreground"
                onClick={() => {
                  toast({
                    title: "Private vault",
                    description: `Creating private vault for ${selectedLender.lender?.name}...`,
                  });
                }}
              >
                <CopyPlus className="h-3 w-3 mr-2" />
                Create Private Vault
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    );
  }

  // Main share view
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="default" size="sm" data-tour="share-button">
          <Share className="w-4 h-4 mr-1" />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[460px] p-0" data-tour="share-popover-content">
        <Tabs defaultValue="share" className="w-full">
          {/* Tab List */}
          <div className="px-4 pt-2 border-b">
            <TabsList variant="underline">
              <TabsTrigger variant="underline" value="share">
                Share
              </TabsTrigger>
              <TabsTrigger variant="underline" value="settings">
                Settings
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Share Tab Content */}
          <TabsContent value="share" className="m-0">
            <div className="max-h-[420px] overflow-y-auto">
              {/* Group: Invite */}
              <div className="px-4 pt-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Email or group, separated by commas"
                    value=""
                    onFocus={() => setIsInviteMode(true)}
                    className="flex-1 h-8"
                    readOnly
                  />
                  <Button
                    onClick={() => setIsInviteMode(true)}
                    className="h-8 px-3"
                  >
                    Invite
                  </Button>
                </div>
              </div>

              {/* Group: Team Access */}
              {/* Group Wrapper */}
              <div className="px-2 mt-4 flex flex-col gap-1">
                {/* Group Label */}
                <div className="text-xs font-medium text-muted-foreground px-2">
                  Team Access
                </div>
                {/* Each item in Group */}
                <div className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                  {/* Group Item: Avatar */}
                  <div className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  {/* Group Item: Stacked Text */}
                  <div className="grow min-w-0">
                    <div className="text-sm font-medium">
                      Everyone at {companyName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Your team
                    </div>
                  </div>
                  {/* Group Item: Actions & Buttons */}
                  <div className="ml-auto flex shrink-0">
                    <Select defaultValue="everyone">
                      <SelectTrigger className="w-auto h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="everyone">Everyone</SelectItem>
                        <SelectItem value="deal-team">
                          Deal Team Only
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sponsor row if deal has a sponsor */}
                {sponsor && (
                  <div className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                    {/* Group Item: Avatar */}
                    <div className="h-8 w-8 rounded-md overflow-hidden shrink-0">
                      <img
                        src={sponsor.logoUrl || defaultSponsorLogo}
                        alt={sponsor.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {/* Group Item: Stacked Text */}
                    <div className="grow min-w-0">
                      <div className="text-sm font-medium truncate">
                        {sponsor.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {(() => {
                          // Find the vault share for this sponsor
                          const sponsorShare = vaultShares.find(s => s.sponsorId === sponsor.id);
                          const accessMode = sponsorShare?.accessMode || vault?.defaultAccessMode || "anyone_at_org";
                          return getAccessModeLabel(accessMode);
                        })()}
                      </div>
                    </div>
                    {/* Group Item: Permissions Display */}
                    <div className="ml-auto flex items-center gap-2 shrink-0">
                      <span className="text-sm text-muted-foreground">
                        {(() => {
                          const sponsorShare = vaultShares.find(s => s.sponsorId === sponsor.id);
                          const permissionLevel = sponsorShare?.permissionLevel || vault?.defaultPermissionLevel || "full";
                          return permissionLevel === "full" ? "Full Access" : "View Only";
                        })()}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Group: Individuals - Only show if there are authorized emails */}
              {authorizedEmails.length > 0 && (
                <div className="px-2 mt-4 flex flex-col gap-1">
                  <div className="text-xs font-medium text-muted-foreground px-2">
                    Individuals
                  </div>
                  {authorizedEmails.map((authEmail) => (
                    <div
                      key={authEmail.id}
                      className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {authEmail.firstName?.charAt(0) || authEmail.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grow min-w-0">
                        <div className="text-sm font-medium truncate">
                          {authEmail.firstName && authEmail.lastName
                            ? `${authEmail.firstName} ${authEmail.lastName}`
                            : authEmail.email}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {authEmail.email}
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-2 shrink-0">
                        <span className="text-sm text-muted-foreground">
                          {individualShare?.permissionLevel === 'full' ? 'Full Access' : 'View Only'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Group: Lenders */}
              {/* Group Wrapper */}
              <div className="px-2 mt-4 mb-2 flex flex-col gap-1">
                {/* Group Label */}
                <div className="text-xs font-medium text-muted-foreground px-2">
                  Lenders
                </div>
                {vaultLenders && vaultLenders.length > 0 ? (
                  vaultLenders.map((vaultLender) => {
                    const isLocked = !vaultLender.isActive;
                    const share = vaultShares.find(s => s.lenderId === vaultLender.lender?.id);
                    const accessMode = share?.accessMode || vault?.defaultAccessMode || "anyone_at_org";
                    
                    return (
                      // Each item in Group
                      <TooltipProvider key={vaultLender.id}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={cn(
                                "relative flex cursor-pointer items-center p-2 rounded-md bg-white space-x-2 transition-colors group",
                                isLocked ? "opacity-60" : "hover:bg-muted",
                              )}
                              onClick={() =>
                                !isLocked && setSelectedLender(vaultLender)
                              }
                            >
                              {/* Group Item: Avatar */}
                              <div className="relative">
                                <LenderLogo
                                  logoUrl={vaultLender.lender?.logoUrl}
                                  squareLogoUrl={vaultLender.lender?.squareLogoUrl}
                                  name={vaultLender.lender?.name || ""}
                                  size="sm"
                                  className="relative shrink-0"
                                />
                                {isLocked && (
                                  // Avatar Overlay Icon - Lock
                                  <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-white rounded-full flex items-center justify-center border">
                                    <Lock className="h-2.5 w-2.5 text-muted-foreground" />
                                  </div>
                                )}
                                {!isLocked && (
                                  // Avatar Overlay Icon - Send (on hover)
                                  <div className="absolute inset-0 bg-secondary rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Send className="h-4 w-4 text-secondary-foreground" />
                                  </div>
                                )}
                              </div>
                              {/* Group Item: Stacked Text */}
                              <div className="grow min-w-0">
                                <div className="text-sm font-medium truncate">
                                  {vaultLender.lender?.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {getAccessModeLabel(accessMode)}
                                </div>
                              </div>

                              {/* Group Item: Permissions Display */}
                              <div className="ml-auto flex items-center gap-2 shrink-0">
                                <span className="text-sm text-muted-foreground">
                                  {isLocked ? "No access" : (() => {
                                    const permissionLevel = share?.permissionLevel || vault?.defaultPermissionLevel || "view";
                                    return permissionLevel === "full" ? "Full Access" : "View Only";
                                  })()}
                                </span>
                                {!isLocked && (
                                  <div className="flex items-center">
                                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </TooltipTrigger>
                          {!isLocked && (
                            <TooltipContent side="left" className="max-w-xs">
                              <div>
                                <span className="font-medium">{getAccessModeLabel(accessMode)}</span>: {getAccessModeDescription(accessMode)}
                              </div>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })
                ) : (
                  // Empty state explanation row
                  <div className="relative flex cursor-default items-center p-2 rounded-md bg-muted border space-x-2">
                    {/* Left aligned text */}
                    <div className="grow min-w-0 ">
                      <h5 className="text-xs text-foreground font-medium">No Lenders</h5>
                      <div className="text-xs text-muted-foreground">
                        Add lenders to this deal to share this vault.{" "} <a className="underline inline">Learn more.</a>
                      </div>
                    </div>
                    {/* Right aligned button */}
                    <div className="ml-auto shrink-0">
                      <Button
                        variant="default"
                        size="sm"
                        onClick={handleAddLenders}
                        className="h-8"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Group: Sticky Footer - Only show when ALL lenders are locked */}
            {(() => {
              // Check if we have lenders and if ALL of them are locked
              const hasLenders = vaultLenders && vaultLenders.length > 0;
              const allLendersLocked = hasLenders && vaultLenders.every((vaultLender) => !vaultLender.isActive);
              
              // Only show footer if ALL lenders are locked
              if (!allLendersLocked) return null;
              
              return (
                <div className="relative flex cursor-default items-center p-2 rounded-md bg-yellow-50 border border-yellow-200 space-x-2">
                  {/* Left aligned text */}
                  <div className="grow min-w-0 ">
                    <div className="text-xs text-muted-foreground">
                      Launch the lenders on this deal to give them access to this Vault. Each lender will have their own link to manage access and tracking.{" "} <a className="underline inline">Learn more.</a>
                    </div>
                  </div>
                  {/* Right aligned button */}
                </div>
              );
            })()}
          </TabsContent>

          {/* Settings Tab Content */}
          <TabsContent value="settings" className="m-0 relative">
            <div className={`max-h-[400px] overflow-y-auto ${settingsChanged ? 'pb-16' : ''}`}>
              {/* Access control */}
              <div className="px-4 py-3">
                <div className="flex flex-col text-sm font-medium text-foreground mb-2">
                  Lender Team Access
                  <div className="text-xs font-normal text-muted-foreground">
                    When launching to Lenders, which members have access to the vault.
                  </div>
                </div>
                <Popover open={accessModeOpen} onOpenChange={setAccessModeOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={accessModeOpen}
                      className="w-full justify-between font-normal"
                    >
                      {getAccessModeLabel(defaultAccessMode)}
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
                              setDefaultAccessMode("anyone_at_org");
                              setSettingsChanged(true);
                              setAccessModeOpen(false);
                            }}
                          >
                            <div className="flex flex-col">
                              <div className="font-medium">Anyone at Organization</div>
                              <div className="text-xs text-muted-foreground">
                                Anyone with the lender's email domain can access
                              </div>
                            </div>
                            {defaultAccessMode === "anyone_at_org" && (
                              <Check className="ml-auto h-4 w-4" />
                            )}
                          </CommandItem>
                          <CommandItem
                            value="my_contacts"
                            onSelect={() => {
                              setDefaultAccessMode("my_contacts");
                              setSettingsChanged(true);
                              setAccessModeOpen(false);
                            }}
                          >
                            <div className="flex flex-col">
                              <div className="font-medium">My Contacts</div>
                              <div className="text-xs text-muted-foreground">
                                Only contacts in your system can access
                              </div>
                            </div>
                            {defaultAccessMode === "my_contacts" && (
                              <Check className="ml-auto h-4 w-4" />
                            )}
                          </CommandItem>
                          <CommandItem
                            value="invite_only"
                            onSelect={() => {
                              setDefaultAccessMode("invite_only");
                              setSettingsChanged(true);
                              setAccessModeOpen(false);
                            }}
                          >
                            <div className="flex flex-col">
                              <div className="font-medium">Invite Only</div>
                              <div className="text-xs text-muted-foreground">
                                Only specific invited emails can access
                              </div>
                            </div>
                            {defaultAccessMode === "invite_only" && (
                              <Check className="ml-auto h-4 w-4" />
                            )}
                          </CommandItem>
                          <CommandItem
                            value="public"
                            onSelect={() => {
                              setDefaultAccessMode("public");
                              setSettingsChanged(true);
                              setAccessModeOpen(false);
                            }}
                          >
                            <div className="flex flex-col">
                              <div className="font-medium">Public</div>
                              <div className="text-xs text-muted-foreground">
                                Anyone with the link can access
                              </div>
                            </div>
                            {defaultAccessMode === "public" && (
                              <Check className="ml-auto h-4 w-4" />
                            )}
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Permissions - WHAT they can do */}
              <div className="px-4 pb-3">
                <div className="text-sm font-medium text-foreground mb-2">
                  Lender Team Permissions
                  <div className="text-xs font-normal text-muted-foreground">
                    What can Lenders do in this vault
                  </div>
                </div>

                <RadioCardGroup
                  value={defaultPermissionLevel}
                  onValueChange={(value) => {
                    setDefaultPermissionLevel(value);
                    setSettingsChanged(true);
                  }}
                >
                  <RadioCard
                    value="full"
                    checked={defaultPermissionLevel === "full"}
                    onSelect={() => {
                      setDefaultPermissionLevel("full");
                      setSettingsChanged(true);
                    }}
                    title="Full Access"
                    description="Can view, download, upload, sign and request files"
                  />
                  <RadioCard
                    value="view"
                    checked={defaultPermissionLevel === "view"}
                    onSelect={() => {
                      setDefaultPermissionLevel("view");
                      setSettingsChanged(true);
                    }}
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
                    checked={defaultRequireNda}
                    onCheckedChange={(checked) => {
                      setDefaultRequireNda(checked);
                      setSettingsChanged(true);
                    }}
                  />
                </div>

                {/* Watermark toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Watermark</span>
                  </div>
                  <Switch 
                    checked={defaultWatermark}
                    onCheckedChange={(checked) => {
                      setDefaultWatermark(checked);
                      setSettingsChanged(true);
                    }}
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
            
            {/* Sticky save footer - only show when settings have changed */}
            {settingsChanged && (
              <div className="absolute bottom-0 left-0 right-0 bg-background border-t p-4">
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    variant="outline"
                    onClick={() => saveDefaultSettingsMutation.mutate()}
                    disabled={saveDefaultSettingsMutation.isPending || applyToAllMutation.isPending}
                  >
                    {saveDefaultSettingsMutation.isPending ? "Saving..." : "Save for New Lenders"}
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={() => applyToAllMutation.mutate()}
                    disabled={saveDefaultSettingsMutation.isPending || applyToAllMutation.isPending}
                  >
                    {applyToAllMutation.isPending ? "Applying..." : "Apply to All Lenders"}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
