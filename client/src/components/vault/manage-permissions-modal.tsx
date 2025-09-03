"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Users, UserPlus, UserMinus, Shield, Eye, Lock, Globe, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface DealMember {
  id: string;
  dealId: string;
  userId: string;
  role: string;
  addedAt: string;
  addedBy?: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface ManagePermissionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  dealName: string;
}

export function ManagePermissionsModal({
  open,
  onOpenChange,
  dealId,
  dealName,
}: ManagePermissionsModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("member");

  // Fetch all users
  const { data: allUsers = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Fetch deal members
  const { data: dealMembers = [], isLoading: membersLoading } = useQuery<DealMember[]>({
    queryKey: [`/api/deals/${dealId}/members`],
    enabled: open && !!dealId,
  });

  // Get user details for each member
  const membersWithDetails = dealMembers.map(member => {
    const user = allUsers.find(u => u.id === member.userId);
    return {
      ...member,
      user
    };
  });

  // Filter users that are not already members
  const availableUsers = allUsers.filter(
    user => !dealMembers.some(member => member.userId === user.id)
  );

  // Filter available users based on search query
  const filteredUsers = availableUsers.filter(user => {
    const searchLower = searchQuery.toLowerCase();
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
    return user.email.toLowerCase().includes(searchLower) ||
           fullName.includes(searchLower) ||
           user.username.toLowerCase().includes(searchLower);
  });

  // Add member mutation
  const addMemberMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const response = await apiRequest('POST', `/api/deals/${dealId}/members`, { userId, role });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/members`] });
      toast({
        description: "Team member added successfully",
      });
      setSelectedUserId("");
      setSearchQuery("");
    },
    onError: () => {
      toast({
        description: "Failed to add team member",
        variant: "destructive",
      });
    },
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest('DELETE', `/api/deals/${dealId}/members/${userId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/members`] });
      toast({
        description: "Team member removed successfully",
      });
    },
    onError: () => {
      toast({
        description: "Failed to remove team member",
        variant: "destructive",
      });
    },
  });

  const handleAddMember = () => {
    if (!selectedUserId) {
      toast({
        description: "Please select a user to add",
        variant: "destructive",
      });
      return;
    }
    addMemberMutation.mutate({ userId: selectedUserId, role: selectedRole });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Manage Permissions</DialogTitle>
          <DialogDescription>
            Control who has access to {dealName}'s resources and files
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* File Access Levels Explanation */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="text-sm font-medium">File Access Levels:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="flex items-start gap-2">
                <Globe className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <div className="font-medium">Public</div>
                  <div className="text-xs text-muted-foreground">All company members can view</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <div className="font-medium">Shared</div>
                  <div className="text-xs text-muted-foreground">Only deal team members</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <div className="font-medium">Private</div>
                  <div className="text-xs text-muted-foreground">Only file owner</div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Current Team Members */}
          <div>
            <h4 className="text-sm font-medium mb-3">Current Deal Team Members</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {membersLoading ? (
                <div className="text-sm text-muted-foreground">Loading members...</div>
              ) : membersWithDetails.length === 0 ? (
                <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg text-center">
                  No team members added yet. Add members to give them access to shared files.
                </div>
              ) : (
                membersWithDetails.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {member.user?.firstName && member.user?.lastName
                            ? `${member.user.firstName} ${member.user.lastName}`
                            : member.user?.username || 'Unknown User'}
                        </p>
                        <p className="text-xs text-muted-foreground">{member.user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {member.role === 'admin' ? (
                          <>
                            <Shield className="w-3 h-3 mr-1" />
                            Admin
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 mr-1" />
                            Member
                          </>
                        )}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMemberMutation.mutate(member.userId)}
                        disabled={removeMemberMutation.isPending}
                      >
                        <UserMinus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Separator />

          {/* Add New Member */}
          <div>
            <h4 className="text-sm font-medium mb-3">Add Team Member</h4>
            <div className="space-y-4">
              {/* Search Users */}
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* User Selection */}
              {searchQuery && (
                <div className="border rounded-lg max-h-40 overflow-y-auto">
                  {filteredUsers.length === 0 ? (
                    <div className="p-3 text-sm text-muted-foreground text-center">
                      No users found matching "{searchQuery}"
                    </div>
                  ) : (
                    filteredUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => {
                          setSelectedUserId(user.id);
                          setSearchQuery(`${user.firstName || ''} ${user.lastName || ''} (${user.email})`.trim());
                        }}
                        className="w-full text-left p-3 hover:bg-muted transition-colors border-b last:border-b-0"
                      >
                        <div className="text-sm font-medium">
                          {user.firstName && user.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user.username}
                        </div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </button>
                    ))
                  )}
                </div>
              )}

              {/* Role Selection */}
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <Label htmlFor="role">Role</Label>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <span>Member - Can view shared files</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4" />
                          <span>Admin - Full access to all files</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={handleAddMember}
                  disabled={!selectedUserId || addMemberMutation.isPending}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Member
                </Button>
              </div>
            </div>
          </div>

          {/* Information Note */}
          <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              <strong>Note:</strong> When private files are added to this deal, they automatically become "Shared" and accessible to all deal team members listed above.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}