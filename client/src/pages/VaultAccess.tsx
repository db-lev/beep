import React, { useState, useEffect } from "react";
import { useRoute, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, Download, Upload, FileText, Lock, Mail, Building, Users, Shield, ChevronRight, FolderOpen, FileIcon, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface VaultFile {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  docTypeId?: number;
  folderId?: string;
}

interface VaultFolder {
  id: string;
  name: string;
  description?: string;
  fileCount: number;
}

interface VaultPermissions {
  canDownload: boolean;
  canUpload: boolean;
  canRequest: boolean;
  watermark: boolean;
  requireNda: boolean;
}

interface VaultShare {
  id: string;
  shareName: string;
  shareType: 'lender' | 'sponsor' | 'law_firm' | 'individual';
  accessMode: 'anyone_at_org' | 'specific_people';
  lender?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  sponsor?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
}

interface VaultData {
  dealName?: string;
  dealId?: string;
}

interface VaultAccessResponse {
  vault: any;
  share: any;
  accessToken: {
    id: string;
    permissions: {
      canDownload: boolean;
      canUpload: boolean;
      canRequest: boolean;
    };
  };
}

export function VaultAccess() {
  const [, params] = useRoute("/vault/access/:token");
  const token = params?.token;
  const [email, setEmail] = useState("");
  const [isBlurred, setIsBlurred] = useState(true);
  const [showEmailForm, setShowEmailForm] = useState(false);

  // Verify access token and get vault data
  const { data: vaultAccess, error: accessError, isLoading } = useQuery<VaultAccessResponse>({
    queryKey: [`/api/vault/access/${token}`],
    enabled: !!token,
  });

  // Request access mutation
  const requestAccessMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch(`/api/vault/access/${token}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to request access');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      if (data.granted) {
        setIsBlurred(false);
        toast({
          title: "Access granted",
          description: "You now have access to this vault",
        });
      } else {
        toast({
          title: "Access requested",
          description: "Your request has been sent. You'll receive an email once approved.",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Request failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Fetch vault files
  const { data: files = [] } = useQuery<VaultFile[]>({
    queryKey: [`/api/vault/access/${token}/files`],
    enabled: !!token && !isBlurred && !!vaultAccess,
  });

  // Fetch vault folders
  const { data: folders = [] } = useQuery<VaultFolder[]>({
    queryKey: [`/api/vault/access/${token}/folders`],
    enabled: !!token && !isBlurred && !!vaultAccess,
  });

  // Check if user has access (for now, always require email verification)
  useEffect(() => {
    if (vaultAccess) {
      // For initial load, always show email form to verify access
      setIsBlurred(true);
      setShowEmailForm(true);
    }
  }, [vaultAccess]);

  // Handle file download
  const handleDownload = async (fileId: string, fileName: string) => {
    if (!vaultAccess?.accessToken?.permissions?.canDownload) {
      toast({
        title: "Download disabled",
        description: "You don't have permission to download files from this vault",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/vault/access/${token}/files/${fileId}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download file",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading vault...</p>
        </div>
      </div>
    );
  }

  if (accessError || !vaultAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <CardTitle>Invalid or Expired Link</CardTitle>
            </div>
            <CardDescription>
              This vault link is invalid or has expired. Please contact the sender for a new link.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {vaultAccess.share?.lender && (
                <div className="flex items-center gap-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={vaultAccess.share.lender.logoUrl} />
                    <AvatarFallback>
                      {vaultAccess.share.lender.name?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-lg font-semibold">
                      {vaultAccess.share.shareName || `${vaultAccess.share.lender.name} Vault`}
                    </h1>
                    <p className="text-xs text-muted-foreground">
                      Shared by {vaultAccess.vault?.dealName || 'Private Vault'}
                    </p>
                  </div>
                </div>
              )}
              {vaultAccess.share?.sponsor && (
                <div className="flex items-center gap-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={vaultAccess.share.sponsor.logoUrl} />
                    <AvatarFallback>
                      {vaultAccess.share.sponsor.name?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-lg font-semibold">
                      {vaultAccess.share.shareName || `${vaultAccess.share.sponsor.name} Vault`}
                    </h1>
                    <p className="text-xs text-muted-foreground">
                      Shared by {vaultAccess.vault?.dealName || 'Private Vault'}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {vaultAccess.accessToken?.permissions && (
                <div className="flex gap-1">
                  {vaultAccess.accessToken.permissions.canDownload && (
                    <Badge variant="secondary" className="text-xs">
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Badge>
                  )}
                  {vaultAccess.accessToken.permissions.canUpload && (
                    <Badge variant="secondary" className="text-xs">
                      <Upload className="h-3 w-3 mr-1" />
                      Upload
                    </Badge>
                  )}
                  {vaultAccess.share?.watermark && (
                    <Badge variant="secondary" className="text-xs">
                      <Shield className="h-3 w-3 mr-1" />
                      Watermarked
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Blurred/Access Request Overlay */}
        {isBlurred && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="min-h-screen flex items-center justify-center p-4">
              <Card className="max-w-md w-full">
                <CardHeader className="text-center">
                  <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <CardTitle>This Vault is Protected</CardTitle>
                  <CardDescription>
                    Enter your email address to request access to this vault
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      requestAccessMutation.mutate(email);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        Email Address
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full"
                      />
                      {vaultAccess.share?.accessMode === 'anyone_at_org' && vaultAccess.share?.lender && (
                        <p className="text-xs text-muted-foreground">
                          Members of {vaultAccess.share.lender.name} will get instant access
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={requestAccessMutation.isPending}
                    >
                      {requestAccessMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Requesting...
                        </>
                      ) : (
                        <>
                          <Mail className="h-4 w-4 mr-2" />
                          Request Access
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* File Explorer */}
        <div className={cn("space-y-6", isBlurred && "blur-md pointer-events-none")}>
          {/* Folders */}
          {folders.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FolderOpen className="h-5 w-5" />
                Folders
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {folders.map((folder) => (
                  <Card
                    key={folder.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <FolderOpen className="h-10 w-10 text-primary" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{folder.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {folder.fileCount} files
                          </p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Files */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileIcon className="h-5 w-5" />
              Files
            </h2>
            <Card>
              <ScrollArea className="h-[600px]">
                <div className="p-4 space-y-2">
                  {files.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <FileIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No files in this vault</p>
                    </div>
                  ) : (
                    files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <FileText className="h-10 w-10 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{file.fileName}</p>
                            <p className="text-sm text-muted-foreground">
                              {file.fileType} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownload(file.id, file.fileName)}
                            disabled={!vaultAccess.accessToken?.permissions?.canDownload}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}