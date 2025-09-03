import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useQuery } from "@tanstack/react-query";
import { 
  Copy, 
  Lock,
  Share,
  Users,
  Building2,
  UserPlus,
  ChevronRight,
  ChevronLeft,
  Info,
  Link2,
  Mail,
  Shield,
  Send,
  LinkIcon,
  Eye,
  Download,
  Upload,
  FileQuestion,
  FileText,
  Droplets,
  Folder,
  File,
  ExternalLink
} from "lucide-react";
import { UserAvatar } from "@/components/ui/user-avatar";
import { LenderLogo } from "@/components/lenders/lender-logo";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { isVaultAccessible } from "@shared/placement-status";
import { useCompanySettings } from "@/hooks/use-company-settings";
import { FileIconComponent } from "@/components/ui/file-icon";
import defaultSponsorLogo from "@assets/image_1755283419282.png";

interface VaultSidebarProps {
  dealId: string;
  vaultId?: string;
  onInsertVaultLink?: () => void;
}

export function VaultSidebar({ dealId, vaultId, onInsertVaultLink }: VaultSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLender, setSelectedLender] = useState<any>(null);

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

  // Fetch placements with details
  const { data: placements } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/placements-with-details`],
    enabled: !!dealId
  });

  // Fetch deal files
  const { data: dealFiles = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/files`],
    enabled: !!dealId,
  });

  // Filter accessible lenders
  const accessibleLenders = placements?.filter(p => isVaultAccessible(p.status)) || [];

  // Lender detail view (nested)
  if (selectedLender) {
    return (
      <div className="space-y-3">
        {/* Header Card */}
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-2">Vault</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Include a link to Vault in your email! Each lender gets access to everything in your vault, with unique links to make sure it's secure, manage permissions, track activity.{' '}
            <button className="underline hover:text-foreground">Learn more</button>
          </p>
          <Button 
            variant="outline" 
            size="xs" 
            className="absolute top-4 right-4"
            onClick={onInsertVaultLink}
          >
            Insert Dynamic Vault Link
          </Button>
        </Card>

        {/* Main Vault Card - Lender Detail View */}
        <Card className="overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Header with back button */}
            <div className="px-3 py-2 border-b">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedLender(null)}
                className="gap-2 -ml-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
            </div>

            {/* Lender info */}
            <div className="px-2 pb-2 pt-3">
              <div className="relative flex cursor-default items-center p-2 rounded-md bg-white space-x-2">
                <LenderLogo
                  logoUrl={selectedLender.lender?.logoUrl}
                  squareLogoUrl={selectedLender.lender?.squareLogoUrl}
                  name={selectedLender.lender?.name || ""}
                  size="sm"
                  className="relative shrink-0"
                />
                <div className="grow min-w-0">
                  <div className="text-sm font-medium truncate">
                    {selectedLender.lender?.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {selectedLender.lender?.type}
                  </div>
                </div>
              </div>
            </div>

            {/* Access control */}
            <div className="px-4 pb-3">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                Access
              </div>
              <Select defaultValue="anyone">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="anyone">
                    <div className="space-y-0.5">
                      <div className="font-medium">Anyone</div>
                      <div className="text-xs text-muted-foreground">
                        All team members from this lender can access
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="primary_manage">
                    <div className="space-y-0.5">
                      <div className="font-medium">Primary Contact can Manage</div>
                      <div className="text-xs text-muted-foreground">
                        Primary contact controls access and can invite their team
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="primary_view">
                    <div className="space-y-0.5">
                      <div className="font-medium">Primary Contact can View</div>
                      <div className="text-xs text-muted-foreground">
                        Only the primary contact has access
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="invite_only">
                    <div className="space-y-0.5">
                      <div className="font-medium">Invite Only</div>
                      <div className="text-xs text-muted-foreground">
                        You manually control who from this lender can access
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Permissions */}
            <div className="px-2 pb-2">
              <div className="text-xs font-medium text-muted-foreground px-2 mb-1">
                Permissions
              </div>
              
              {/* Permission toggles */}
              <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                <div className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">Can download files</div>
                    <div className="text-xs text-muted-foreground">
                      Allow downloading documents from the vault
                    </div>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">Can upload files</div>
                    <div className="text-xs text-muted-foreground">
                      Allow adding new documents to the vault
                    </div>
                  </div>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                <div className="flex items-center gap-2">
                  <FileQuestion className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">Can request files</div>
                    <div className="text-xs text-muted-foreground">
                      Allow requesting additional documents
                    </div>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">Require NDA</div>
                    <div className="text-xs text-muted-foreground">
                      Must sign NDA before accessing vault
                    </div>
                  </div>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">Watermark</div>
                    <div className="text-xs text-muted-foreground">
                      Add watermark to downloaded documents
                    </div>
                  </div>
                </div>
                <Switch />
              </div>
            </div>

            {/* Sticky footer */}
            <div className="mt-auto p-3 border-t bg-muted/30 space-y-2">
              <div className="flex gap-2">
                <Button 
                  variant="default" 
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    const vaultLink = `${window.location.origin}/vault/${vaultId || dealId}?lender=${selectedLender.lender?.id}`;
                    navigator.clipboard.writeText(vaultLink);
                    toast({
                      title: "Link copied",
                      description: `Vault link for ${selectedLender.lender?.name} copied to clipboard`,
                    });
                  }}
                >
                  <Copy className="h-3 w-3 mr-2" />
                  Copy Link
                </Button>
                <Button 
                  variant="default" 
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    toast({
                      title: "Email feature",
                      description: "Email sending will be implemented soon",
                    });
                  }}
                >
                  <Mail className="h-3 w-3 mr-2" />
                  Send Email
                </Button>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full text-muted-foreground"
                onClick={() => {
                  toast({
                    title: "Private vault",
                    description: `Creating private vault for ${selectedLender.lender?.name}...`,
                  });
                }}
              >
                <LinkIcon className="h-3 w-3 mr-2" />
                Create Private Vault
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Main view
  return (
    <div className="space-y-3">
      {/* Header Card */}
      <Card className="p-4 relative">
        <div className="flex justify-between content-center pb-2">
          <h3 className="text-lg font-semibold mb-2">Vault</h3>
          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              size="xs" 
            >
              <Eye className="h-3 w-3" />
              Preview
            </Button>
            <Button 
              variant="outline" 
              size="xs" 
              onClick={onInsertVaultLink}
            >
              <Link2 className="h-3 w-3" />
              Insert Dynamic Link
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Include a link to Vault in your email! Each lender gets access to everything in your vault, with unique links to make sure it's secure, manage permissions, track activity.{' '}
          <button className="underline hover:text-foreground">Learn more</button>
        </p>
      </Card>

      {/* Main Vault Card - Matches Popover Exactly */}
      <Card className="overflow-hidden">
        <Tabs defaultValue="files" className="w-full">
          <div className="px-4 pt-2 border-b">
            <TabsList variant="underline">
              <TabsTrigger variant="underline" value="files">Files</TabsTrigger>
              <TabsTrigger variant="underline" value="settings">Settings</TabsTrigger>
            </TabsList>
          </div>


          <TabsContent value="files" className="m-0">
            <div className="p-4">
              <div className="flex flex-col text-sm font-medium text-foreground mb-2">
                Files in this vault
              </div>
              <div className="space-y-1">
                {dealFiles.map((file) => (
                  <div key={file.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-muted">
                    <FileIconComponent type={file.type} className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm truncate">{file.name}</div>
                      {file.documentType && (
                        <div className="text-xs text-muted-foreground">{file.documentType}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="m-0">
            <div className="max-h-[400px] overflow-y-auto">
              {/* Access control */}
              <div className="px-4 py-3">
                <div className="flex flex-col text-sm font-medium text-foreground mb-2">
                  Default Lender Access
                  <div className="text-xs font-normal text-muted-foreground">
                    When this deal is launched to a new Lenders, which members
                    have access to the vault
                  </div>
                </div>
                <Select defaultValue="anyone">
                  <SelectTrigger className="w-full text-left">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="start">
                    <SelectItem value="anyone">Anyone</SelectItem>
                    <SelectItem value="primary_manage">
                      Primary Contact can Manage
                    </SelectItem>
                    <SelectItem value="primary_view">
                      Primary Contact can View
                    </SelectItem>
                    <SelectItem value="invite_only">Invite Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Permissions - WHAT they can do */}
              <div className="px-4 pb-3">
                <div className="text-sm font-medium text-foreground mb-2">
                  Default Lender Permissions
                  <div className="text-xs font-normal text-muted-foreground">
                    What can Lenders do in this vault
                  </div>
                </div>

                {/* Download toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Download className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Can download files</span>
                  </div>
                  <Switch defaultChecked />
                </div>

                {/* Upload toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Can upload files</span>
                  </div>
                  <Switch />
                </div>

                {/* Request files toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <FileQuestion className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Can request files</span>
                  </div>
                  <Switch defaultChecked />
                </div>

                {/* NDA toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Require NDA</span>
                  </div>
                  <Switch />
                </div>

                {/* Watermark toggle */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Watermark</span>
                  </div>
                  <Switch />
                </div>
              </div>
              <div className="px-4 pb-3">
                <div className="text-xs font-normal text-muted-foreground">
                  You can customize these permissions for individuall lenders as
                  you launch this deal.
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}