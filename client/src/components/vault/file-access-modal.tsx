/**
 * File Access Modal Component
 * 
 * Manages file access permissions with three-tier access system:
 * - Public: All company members can access
 * - Shared: Only deal team members can access  
 * - Private: Only file owner can access
 */

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useCompanySettings } from "@/hooks/use-company-settings";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Globe,
  Users,
  Lock,
  Check,
  ChevronsUpDown,
} from "lucide-react";

interface FileAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string;
  fileName: string;
  dealId?: string | null;
  currentAccess: string;
}

interface User {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

interface DealMember {
  id: string;
  dealId: string;
  userId: string;
  role: string;
  addedBy?: string;
  addedAt?: Date;
}

interface Deal {
  id: string;
  name: string;
  address?: string;
}

interface FileData {
  id: string;
  name: string;
  uploadedBy?: string;
  dealIds?: string[];
  teamAccess?: string;
}

type AccessType = "public" | "shared" | "private";

const getAccessLabel = (access: AccessType): string => {
  switch (access) {
    case "public":
      return "Public";
    case "shared":
      return "Shared";
    case "private":
      return "Private";
    default:
      return "Public";
  }
};

export function FileAccessModal({
  isOpen,
  onClose,
  fileId,
  fileName,
  dealId,
  currentAccess,
}: FileAccessModalProps) {
  const { toast } = useToast();
  const [accessType, setAccessType] = useState<AccessType>(currentAccess as AccessType);
  const [accessComboboxOpen, setAccessComboboxOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch company settings
  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "Tuff Capital";

  // Fetch file details including which deals it's in
  const { data: file } = useQuery<FileData>({
    queryKey: [`/api/files/${fileId}`],
    enabled: isOpen && !!fileId,
  });

  // Fetch all users to identify the file owner
  const { data: allUsers = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
    enabled: isOpen,
  });

  // Fetch all deals to show which deals this file is in
  const { data: allDeals = [] } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
    enabled: isOpen,
  });

  // Get file owner
  const fileOwner = allUsers.find(u => u.id === file?.uploadedBy);

  // Get deals this file is in
  const fileDeals = file?.dealIds 
    ? allDeals.filter(d => file.dealIds?.includes(d.id))
    : dealId 
    ? allDeals.filter(d => d.id === dealId)
    : [];

  // Fetch members for the first deal (if any) - always fetch to show who would have access
  const firstDealId = fileDeals[0]?.id || dealId;
  const { data: firstDealMembers = [] } = useQuery<DealMember[]>({
    queryKey: [`/api/deals/${firstDealId}/members`],
    enabled: isOpen && !!firstDealId,
  });

  // Fetch members for the second deal (if any)
  const secondDealId = fileDeals[1]?.id;
  const { data: secondDealMembers = [] } = useQuery<DealMember[]>({
    queryKey: [`/api/deals/${secondDealId}/members`],
    enabled: isOpen && !!secondDealId,
  });

  // Fetch members for the third deal (if any)
  const thirdDealId = fileDeals[2]?.id;
  const { data: thirdDealMembers = [] } = useQuery<DealMember[]>({
    queryKey: [`/api/deals/${thirdDealId}/members`],
    enabled: isOpen && !!thirdDealId,
  });

  // Get unique deal members across all deals this file is in
  // Always fetch members regardless of access type to show who would have access
  const allDealMemberIds = new Set<string>();
  const dealMembersWithDetails: Array<{member: DealMember, user: User | undefined, dealName: string}> = [];

  if (fileDeals.length > 0) {
    // Combine members from all deals
    const allMemberArrays = [
      { members: firstDealMembers, deal: fileDeals[0] },
      { members: secondDealMembers, deal: fileDeals[1] },
      { members: thirdDealMembers, deal: fileDeals[2] },
    ].filter(item => item.deal && item.members.length > 0);

    allMemberArrays.forEach(({ members, deal }) => {
      members.forEach(member => {
        if (!allDealMemberIds.has(member.userId)) {
          allDealMemberIds.add(member.userId);
          const user = allUsers.find(u => u.id === member.userId);
          dealMembersWithDetails.push({ member, user, dealName: deal.name });
        }
      });
    });
  }

  // Update file access mutation
  const updateAccessMutation = useMutation({
    mutationFn: async (newAccess: AccessType) => {
      const response = await apiRequest('PATCH', `/api/files/${fileId}`, { 
        teamAccess: newAccess 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/files`] });
      queryClient.invalidateQueries({ queryKey: [`/api/files/${fileId}`] });
      if (dealId) {
        queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      }
      toast({
        description: `File access updated to ${getAccessLabel(accessType)}`,
      });
      setHasChanges(false);
      onClose();
    },
    onError: () => {
      toast({
        description: "Failed to update file access",
        variant: "destructive",
      });
    },
  });

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setAccessType(currentAccess as AccessType);
      setHasChanges(false);
    }
  }, [isOpen, currentAccess]);

  const handleAccessChange = (newAccess: AccessType) => {
    setAccessType(newAccess);
    setHasChanges(newAccess !== currentAccess);
  };

  const handleSave = () => {
    if (hasChanges) {
      updateAccessMutation.mutate(accessType);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[460px] p-0" aria-describedby="file-access-description">
        <span id="file-access-description" className="sr-only">
          Manage who can access this file
        </span>
        <DialogHeader className="px-4 py-3 border-b">
          <DialogTitle className="text-base">Access of {fileName}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[400px] overflow-y-auto">
          {/* Company Access Section */}
          <div className="px-2 mt-4 flex flex-col gap-1">
            <div className="text-xs font-medium text-muted-foreground px-2">
              Company Access
            </div>
            <div className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
              <div className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center shrink-0">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div className="grow min-w-0">
                <div className="text-sm font-medium">
                  Everyone at {companyName}
                </div>
                <div className="text-xs text-muted-foreground">
                  Your team
                </div>
              </div>
              <div className="ml-auto flex shrink-0">
                <Popover open={accessComboboxOpen} onOpenChange={setAccessComboboxOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={accessComboboxOpen}
                      className="w-[120px] justify-between font-normal h-8"
                    >
                      <div className="flex items-center gap-2">
                        {accessType === "public" && <Globe className="w-3 h-3" />}
                        {accessType === "shared" && <Users className="w-3 h-3" />}
                        {accessType === "private" && <Lock className="w-3 h-3" />}
                        {getAccessLabel(accessType)}
                      </div>
                      <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0" align="end">
                    <Command>
                      <CommandList>
                        <CommandGroup>
                          <CommandItem
                            value="public"
                            onSelect={() => {
                              handleAccessChange("public");
                              setAccessComboboxOpen(false);
                            }}
                          >
                            <div className="flex items-start gap-3 w-full">
                              <Globe className="w-4 h-4 mt-0.5" />
                              <div className="flex flex-col flex-1">
                                <div className="font-medium">Public</div>
                                <div className="text-xs text-muted-foreground">
                                  Accessible to all company members
                                </div>
                              </div>
                              {accessType === "public" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                          <CommandItem
                            value="shared"
                            onSelect={() => {
                              handleAccessChange("shared");
                              setAccessComboboxOpen(false);
                            }}
                          >
                            <div className="flex items-start gap-3 w-full">
                              <Users className="w-4 h-4 mt-0.5" />
                              <div className="flex flex-col flex-1">
                                <div className="font-medium">Shared</div>
                                <div className="text-xs text-muted-foreground">
                                  Only shared with specific team members. Adding this file to any deal will share it with all deal team members
                                </div>
                              </div>
                              {accessType === "shared" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                          <CommandItem
                            value="private"
                            onSelect={() => {
                              handleAccessChange("private");
                              setAccessComboboxOpen(false);
                            }}
                          >
                            <div className="flex items-start gap-3 w-full">
                              <Lock className="w-4 h-4 mt-0.5" />
                              <div className="flex flex-col flex-1">
                                <div className="font-medium">Private</div>
                                <div className="text-xs text-muted-foreground">
                                  Only accessible to you
                                </div>
                              </div>
                              {accessType === "private" && (
                                <Check className="ml-auto h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* People with Access */}
          <div className="px-2 mt-4 flex flex-col gap-1">
            <div className="text-xs font-medium text-muted-foreground px-2">
              People with Access
            </div>
            
            {/* File Owner */}
            {fileOwner && (
              <div className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="text-xs">
                    {fileOwner.firstName?.charAt(0) || fileOwner.username?.charAt(0)?.toUpperCase()}
                    {fileOwner.lastName?.charAt(0) || ''}
                  </AvatarFallback>
                </Avatar>
                <div className="grow min-w-0">
                  <div className="text-sm font-medium truncate">
                    {fileOwner.firstName && fileOwner.lastName
                      ? `${fileOwner.firstName} ${fileOwner.lastName}`
                      : fileOwner.username}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {fileOwner.email || `${fileOwner.username}@lev.co`}
                  </div>
                </div>
                <div className="ml-auto flex shrink-0">
                  <span className="text-xs text-muted-foreground">Owner</span>
                </div>
              </div>
            )}

            {/* Deal Team Members - Show when shared OR to preview who would have access */}
            {dealMembersWithDetails.length > 0 && (
              <>
                {dealMembersWithDetails.map(({ member, user }) => {
                  // Don't show the owner again
                  if (user?.id === fileOwner?.id) return null;
                  
                  return (
                    <div key={member.id} className="relative flex cursor-default items-center p-2 rounded-md bg-white hover:bg-muted space-x-2">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="text-xs">
                          {user?.firstName?.charAt(0) || user?.username?.charAt(0)?.toUpperCase()}
                          {user?.lastName?.charAt(0) || ''}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grow min-w-0">
                        <div className="text-sm font-medium truncate">
                          {user?.firstName && user?.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user?.username || 'Unknown User'}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {user?.email || `${user?.username}@lev.co`}
                        </div>
                      </div>
                      <div className="ml-auto flex shrink-0">
                        <span className="text-xs text-muted-foreground">Deal Team Member</span>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Show message for Public access when no team members */}
            {accessType === "public" && dealMembersWithDetails.length === 0 && (
              <div className="text-xs text-muted-foreground px-2 py-2">
                All company members have access to this file
              </div>
            )}

            {/* Show message for Private access */}
            {accessType === "private" && dealMembersWithDetails.length === 0 && (
              <div className="text-xs text-muted-foreground px-2 py-2">
                Only you have access to this file
              </div>
            )}
          </div>

          {/* Deals this file is in */}
          {fileDeals.length > 0 && (
            <div className="px-2 mt-4 mb-4 flex flex-col gap-1">
              <div className="text-xs font-medium text-muted-foreground px-2">
                Deals
              </div>
              <div className="flex flex-wrap gap-2 px-2">
                {fileDeals.map(deal => (
                  <Badge key={deal.id} variant="outline">
                    {deal.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-4 py-3 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges || updateAccessMutation.isPending}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}