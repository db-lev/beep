"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { FilesDataTable } from "./files-data-table";
import { FileRequestsTable } from "./file-requests-table";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  FileInput, 
  Sparkles, 
  Settings, 
  FolderPlus,
  Download,
  Folder,
  Type,
  Share2,
  Users,
  Info,
  ChevronRight,
  Vault,
  MoreHorizontal,
  BarChart3,
  Circle,
  Plus
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { CreateFolderDialog } from "@/components/dialogs/create-folder-dialog";
import { FilePreview } from "./file-preview";
import { GlobalSearchCommand } from "@/components/global-search-command";
import { RequestFileDialog } from "@/components/dialogs/request-file-dialog";
import { AddContentPopover } from "@/components/add-content-popover";
import { getDisplayType } from "@/lib/file-utils";
import { toast } from "@/hooks/use-toast";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { FileWithDeal } from "@shared/schema";
import { showUploadToast } from "@/lib/upload-toast";
import { ManagePermissionsModal } from "./manage-permissions-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileIconComponent } from "@/components/ui/file-icon";

interface DealResourcesContainerProps {
  dealId: string;
}

export function DealResourcesContainer({ dealId }: DealResourcesContainerProps) {
  const [, navigate] = useLocation();
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isRequestFileOpen, setIsRequestFileOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileWithDeal | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showFolderInfoModal, setShowFolderInfoModal] = useState(false);
  const [showOrganizeFilesModal, setShowOrganizeFilesModal] = useState(false);
  const [showRenameFilesModal, setShowRenameFilesModal] = useState(false);
  const [showVaultsModal, setShowVaultsModal] = useState(false);

  // Fetch files for this specific deal (returns FileWithDeal type)
  const { data: files = [], isLoading } = useQuery<FileWithDeal[]>({
    queryKey: [`/api/deals/${dealId}/files`],
    queryFn: async () => {
      const response = await fetch(`/api/deals/${dealId}/files`);
      const data = await response.json();
      return data;
    }
  });

  const { data: folders = [] } = useQuery<any[]>({
    queryKey: ["/api/folders"],
  });

  const { data: deals = [] } = useQuery<any[]>({
    queryKey: ["/api/deals"],
  });

  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  // Fetch file requests for this deal
  const { data: fileRequests = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/file-requests`],
    enabled: !!dealId,
    queryFn: async () => {
      const response = await fetch(`/api/deals/${dealId}/file-requests`);
      const data = await response.json();
      return data;
    }
  });

  // Fetch document types for file requests table
  const { data: documentTypes = [] } = useQuery<any[]>({
    queryKey: ["/api/document-types"],
  });

  // Get current deal info
  const currentDeal = deals.find((d: any) => d.id === dealId);

  // Fetch all vaults data for the modal
  const { data: allVaults = [] } = useQuery({
    queryKey: ["/api/vaults"],
    enabled: showVaultsModal
  });

  // Filter vaults for this deal
  const dealVaultsData = allVaults.filter((vault: any) => vault.dealId === dealId);

  // Get featured files for vault thumbnails
  const getFeaturedFile = (vault: any) => {
    if (!vault.featuredFileId || !files) return null;
    return files.find((file: any) => file.id === vault.featuredFileId);
  };

  // Get folders for this specific deal
  const dealFolders = useMemo(() => {
    return folders.filter((f: any) => f.dealId === dealId);
  }, [folders, dealId]);

  // Filter files for this deal only (files already come filtered from the API endpoint)
  // IMPORTANT: Files with folder IDs that don't belong to this deal should be treated as root files
  // Don't memoize - let it recalculate on every render to ensure real-time updates
  const dealFiles = (() => {
    const filtered = files.filter(f => f.type !== 'folder');
    
    // Create a set of valid folder IDs for this deal
    const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
    
    // Log which files have invalid folder IDs
    filtered.forEach(f => {
      if (f.folderId && !validFolderIds.has(f.folderId)) {
      } else if (!f.folderId) {
      } else {
      }
    });
    
    return filtered;
  })();

  // Map file to table data format
  const mapFileToTableData = (file: FileWithDeal): any => {
    const fileType = file.type?.toLowerCase() === 'lev-memo' ? 'lev-memo' : getDisplayType(file.type);
    const deal = deals?.find((d: any) => d.id === file.dealId);
    
    // Check if the file's folder ID is valid for this deal
    const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
    const hasValidFolder = file.folderId && validFolderIds.has(file.folderId);
    
    // IMPORTANT: Clear both folder and folderId for files with invalid folders
    // to ensure they appear at root level
    return {
      ...file,
      id: file.id,
      name: file.name,
      type: fileType,
      // Clear BOTH folder and folderId if folder is invalid
      folder: hasValidFolder ? file.folderId : undefined,
      folderId: hasValidFolder ? file.folderId : undefined,
      uploadedBy: file.uploadedBy || undefined,
      lastModified: file.lastModified ? new Date(file.lastModified) : undefined,
      dealId: file.dealId || undefined,
      dealName: deal?.address || deal?.name,
      size: file.size ? (typeof file.size === 'string' ? file.size : `${Math.round(file.size / 1024)}KB`) : undefined,
      documentType: file.documentType || undefined,
      hasContent: Boolean(file.content),
      contentType: file.contentType || undefined,
    };
  };

  // Get filtered data based on active filter
  const getFilteredData = () => {
    switch (activeFilter) {
      case "All":
        // If we're inside a folder, show its contents
        if (currentFolder) {
          // Find the folder by name
          const folder = dealFolders.find((f: any) => f.name === currentFolder);
          if (folder) {
            // Show sub-folders of the current folder
            const subFolders = dealFolders
              .filter((f: any) => f.parentId === folder.id)
              .map((subFolder: any) => {
                const folderFiles = dealFiles.filter(f => f.folderId === subFolder.id);
                return {
                  id: `folder-${subFolder.id}`,
                  name: subFolder.name,
                  type: "folder" as const,
                  lastModified: subFolder.updatedAt ? new Date(subFolder.updatedAt) : undefined,
                  size: `${folderFiles.length} files`,
                  isFolder: true,
                };
              });
            
            // Show files in the current folder
            const filesInFolder = dealFiles
              .filter(f => f.folderId === folder.id)
              .map(mapFileToTableData);
            
            return [...subFolders, ...filesInFolder];
          }
        }
        
        // If not in a folder, show root level items
        const folderItems = dealFolders.filter((f: any) => !f.parentId).map((folder: any) => {
          const folderFiles = dealFiles.filter(f => f.folderId === folder.id);
          return {
            id: `folder-${folder.id}`,
            name: folder.name,
            type: "folder" as const,
            lastModified: folder.updatedAt ? new Date(folder.updatedAt) : undefined,
            size: `${folderFiles.length} files`,
            isFolder: true,
          };
        });
        
        // Get root files (files with no folder or invalid folder)
        const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
        const rootFiles = dealFiles
          .filter(f => !f.folderId || !validFolderIds.has(f.folderId))
          .map(mapFileToTableData);
        
        return [...folderItems, ...rootFiles];

      case "Recent":
        // Show recently modified files
        return dealFiles
          .filter(f => f.lastModified)
          .sort((a, b) => new Date(b.lastModified!).getTime() - new Date(a.lastModified!).getTime())
          .slice(0, 10)
          .map(mapFileToTableData);

      case "By Type":
        // Group files by document type (not file extension!)
        if (!currentFolder) {
          const typeGroups = dealFiles.reduce((acc, file) => {
            const docType = file.documentType || file.type || 'Other';
            if (!acc[docType]) acc[docType] = [];
            acc[docType].push(file);
            return acc;
          }, {} as Record<string, any[]>);

          return Object.entries(typeGroups).map(([docType, files]) => ({
            id: `type-${docType.replace(/\s+/g, '-').toLowerCase()}`,
            name: docType,
            type: "folder" as const,
            size: `${files.length} files`,
            isCategory: true,
            isTypeFolder: true,
          }));
        } else {
          // Show files of selected document type
          return dealFiles
            .filter(f => (f.documentType || f.type || 'Other') === currentFolder)
            .map(mapFileToTableData);
        }

      case "Lev AI":
        // Show only files added by AI
        return dealFiles
          .filter(f => f.addedByAI === true)
          .map(mapFileToTableData);

      case "Requests":
        // Show file requests with a gray folder icon
        const requestTableData = fileRequests.map((request: any) => ({
          id: request.id,
          name: request.requestedFromName || request.requestedFromEmail || 'Unknown',
          type: 'folder-request' as const, // Special type for gray folder icon
          lastModified: request.requestedAt ? new Date(request.requestedAt) : undefined,
          size: `${request.documentTypeIds.length} documents requested`,
          status: request.status,
          documentTypeIds: request.documentTypeIds,
          isFileRequest: true,
        }));
        return requestTableData;

      default:
        return dealFiles.map(mapFileToTableData);
    }
  };

  const tableData = getFilteredData();

  // Handle file/folder click
  const handleFileClick = (data: any) => {
    if (data.isFolder || data.isCategory) {
      setCurrentFolder(data.name);
    } else if (data.isTypeFolder) {
      setCurrentFolder(data.name);
    } else {
      // Check if it's a link type file
      const originalFile = files.find(f => f.id === data.id);
      if (originalFile && originalFile.type === 'link' && originalFile.url) {
        // Open link in new tab
        window.open(originalFile.url, '_blank', 'noopener,noreferrer');
      } else if (originalFile) {
        // Open file preview for non-link files
        setPreviewFile(originalFile);
        setIsPreviewOpen(true);
      }
    }
  };

  // Breadcrumb navigation
  const handleBreadcrumbClick = (folder: string | null) => {
    setCurrentFolder(folder);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar with Search and Add Content - EXACTLY LIKE ALL FILES */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center justify-between">
          {/* Search Button styled as Input - EXACTLY LIKE ALL FILES */}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setIsGlobalSearchOpen(true)}
            className="rounded-full bg-gray-100 justify-start font-normal text-muted-foreground hover:text-foreground max-w-md w-full"
            data-testid="search-input-button"
          >
            <Search className="w-4 h-4 mr-2" />
            Search to find, add, or create content...
          </Button>

          {/* Right side buttons - EXACTLY LIKE ALL FILES */}
          <div className="fixed md:static bottom-0 inset-x-0 md:bottom-auto md:inset-auto flex flex-col md:flex-row items-end justify-end z-10 p-2 md:p-0 space-x-2 space-y-2" data-demo-target="feature-buttons">
            {/* Vaults Button */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowVaultsModal(true)}
              data-testid="button-vaults"
            >
              <Vault className="w-4 h-4 mr-2" />
              Vaults
            </Button>
            
            {/* Add Content Popover - EXACTLY LIKE ALL FILES */}
            <div data-tour="add-content-button">
              <AddContentPopover
                dealId={dealId}
                folderId={currentFolder ? dealFolders.find((f: any) => f.name === currentFolder)?.id : undefined}
                onUploadComplete={(result: any) => {
                  // Show AI-tagged toast notification
                  if (result && result.successful) {
                    // Add deal name and folder path to the result
                    const enhancedResult = {
                      ...result,
                      dealName: currentDeal?.name || currentDeal?.address,
                      folderPath: currentFolder || undefined
                    };
                    
                    // Update each file with folder path if uploading to folder
                    if (currentFolder && result.successful) {
                      enhancedResult.successful = result.successful.map((file: any) => ({
                        ...file,
                        folderPath: currentFolder
                      }));
                    }
                    
                    showUploadToast(enhancedResult, "Deal Resources");
                  }
                  // Refresh file list
                  queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
                  queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
                }}
                onStorageComplete={() => {
                  queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
                  toast({ description: "Selected files have been added to storage" });
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs - EXACTLY LIKE ALL FILES but with deal-specific filters */}
      <div className="px-6 py-3 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {["All", "Recent", "By Type", "Lev AI", "Requests"].map((filter) => (
              <Button
                key={filter}
                variant={activeFilter === filter ? "secondary" : "ghost"}
                size="sm"
                onClick={() => {
                  // Reset navigation state when switching filters
                  if (activeFilter !== filter) {
                    setCurrentFolder(null);
                  }
                  setActiveFilter(filter);
                }}
                className={`rounded-full ${activeFilter === filter ? "" : "opacity-50"}`}
                data-testid={`filter-${filter.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {filter === "Lev AI" && <Sparkles className="w-3 h-3 mr-1" />}
                {filter}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Breadcrumb Header - EXACTLY LIKE ALL FILES */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center justify-between">
          <div>
            {/* Breadcrumbs */}
            {currentFolder && (
              <div className="flex items-center text-sm text-gray-500 mb-1">
                <button 
                  onClick={() => handleBreadcrumbClick(null)}
                  className="hover:text-gray-700"
                  data-testid="breadcrumb-all-files"
                >
                  Deal Resources
                </button>
                <span className="mx-1">/</span>
                <span className="text-gray-900">{currentFolder}</span>
              </div>
            )}
            
            {/* Title */}
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-semibold text-foreground">
                {currentFolder || 'Deal Resources'}
              </h1>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Settings className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {/* Download All */}
                  <DropdownMenuItem onClick={() => {
                    // TODO: Implement download all functionality
                    toast({ description: "Downloading all files..." });
                  }}>
                    <Download className="w-4 h-4" />
                    Download All
                  </DropdownMenuItem>

                  {/* Organize with submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Folder className="w-4 h-4" />
                      Organize
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => setShowOrganizeFilesModal(true)}>
                        <Folder className="w-4 h-4" />
                        Organize Files
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setShowRenameFilesModal(true)}>
                        <Type className="w-4 h-4" />
                        Rename Files
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  <DropdownMenuSeparator />

                  {/* Share */}
                  <DropdownMenuItem onClick={() => setShowShareModal(true)}>
                    <Share2 className="w-4 h-4" />
                    Share
                  </DropdownMenuItem>

                  {/* Manage Permissions */}
                  <DropdownMenuItem onClick={() => setShowPermissionsModal(true)}>
                    <Users className="w-4 h-4" />
                    Manage Permissions
                  </DropdownMenuItem>

                  {/* Folder Info */}
                  <DropdownMenuItem onClick={() => setShowFolderInfoModal(true)}>
                    <Info className="w-4 h-4" />
                    Folder Info
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          {/* Right side action buttons */}
          <div className="flex items-center space-x-2">
            {/* Search Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsGlobalSearchOpen(true)}
                    data-testid="button-global-search"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Search All Files</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* Add Folder Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsCreateFolderOpen(true)}
                    data-testid="button-create-folder"
                    data-tour="add-folder-button"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Create Folder</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* Request File Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setIsRequestFileOpen(true)}
                    data-testid="button-request-file"
                  >
                    <FileInput className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Request a File</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
      
      {/* Table - EXACTLY LIKE ALL FILES */}
      <div>
        {isLoading ? (
          <div className="px-6 py-8">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                  <Skeleton className="h-4 w-[100px]" />
                </div>
              ))}
            </div>
          </div>
        ) : activeFilter === "Requests" ? (
          <FileRequestsTable 
            fileRequests={fileRequests}
            documentTypes={documentTypes}
            users={users}
            dealId={dealId}
          />
        ) : (
          <FilesDataTable 
            data={tableData} 
            onFileClick={handleFileClick} 
            deals={deals} 
            users={users} 
            currentFolder={currentFolder} 
            showDealsColumn={false} 
          />
        )}
      </div>

      {/* Dialogs - EXACTLY LIKE ALL FILES */}
      <CreateFolderDialog
        open={isCreateFolderOpen}
        onOpenChange={setIsCreateFolderOpen}
        parentFolderId={currentFolder ? dealFolders.find((f: any) => f.name === currentFolder)?.id : undefined}
        parentFolderName={currentFolder || undefined}
        dealId={dealId}
      />

      <FilePreview
        file={previewFile}
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewFile(null);
        }}
        users={users}
        deals={deals}
      />

      <GlobalSearchCommand
        open={isGlobalSearchOpen}
        onOpenChange={setIsGlobalSearchOpen}
        currentDealId={dealId}
      />

      <RequestFileDialog
        open={isRequestFileOpen}
        onOpenChange={setIsRequestFileOpen}
        dealId={dealId}
      />

      {/* Share Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Deal Resources</DialogTitle>
            <DialogDescription>
              Deal resources are shared through Vaults. Vaults provide secure, controlled access to your files for external parties like lenders.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              To share these files with lenders or other external parties, you'll need to create a vault. Vaults allow you to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground mb-4">
              <li>Control who has access to specific files</li>
              <li>Set permissions for viewing, downloading, or uploading</li>
              <li>Track access and engagement</li>
              <li>Require NDAs or add watermarks</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                // TODO: Navigate to vault creation
                setShowShareModal(false);
                toast({ description: "Redirecting to vault creation..." });
              }}
            >
              Create New Vault
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Permissions Modal */}
      <ManagePermissionsModal 
        open={showPermissionsModal}
        onOpenChange={setShowPermissionsModal}
        dealId={dealId}
        dealName={currentDeal?.name || currentDeal?.address || 'this deal'}
      />

      {/* Folder Info Modal */}
      <Dialog open={showFolderInfoModal} onOpenChange={setShowFolderInfoModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About Deal Resources</DialogTitle>
            <DialogDescription>
              Your central repository for all deal-related documents
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">What are Deal Resources?</h4>
              <p className="text-sm text-muted-foreground">
                Deal Resources is your private workspace for organizing all documents related to this deal. Files stored here are only accessible to your internal team.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Organization Tips:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Create folders to organize files by category</li>
                <li>Use consistent naming conventions</li>
                <li>Upload files in bulk using drag and drop</li>
                <li>Request missing documents from team members</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Sharing with External Parties:</h4>
              <p className="text-sm text-muted-foreground">
                To share files with lenders or investors, create a Vault. Vaults let you control exactly what files are shared and with whom.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowFolderInfoModal(false)}>
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Organize Files Modal */}
      <Dialog open={showOrganizeFilesModal} onOpenChange={setShowOrganizeFilesModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Organize Files</DialogTitle>
            <DialogDescription>
              Organize files into folders based on Lev's recommendation
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              {/* Entity Docs */}
              <div className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Entity Docs</span>
              </div>
              
              {/* Project Budget & Plans */}
              <div className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Project Budget & Plans</span>
              </div>
              
              {/* Sponsor Info */}
              <div className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Lev Info</span>
              </div>
              
              {/* Third Party Reports */}
              <div className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Third Party Reports</span>
              </div>
              
              {/* UW, OM, Terms */}
              <div className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">UW, OM, Terms</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrganizeFilesModal(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              // TODO: Implement organize functionality
              toast({ description: "Files organized successfully" });
              setShowOrganizeFilesModal(false);
            }}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Files Modal (Placeholder) */}
      <Dialog open={showRenameFilesModal} onOpenChange={setShowRenameFilesModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Files</DialogTitle>
            <DialogDescription>
              Bulk rename files with consistent naming conventions
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              File renaming modal will be implemented here. This will allow you to:
            </p>
            <ul className="list-disc list-inside space-y-1 mt-2 text-sm text-muted-foreground">
              <li>Rename multiple files at once</li>
              <li>Apply naming patterns</li>
              <li>Add prefixes or suffixes</li>
              <li>Replace text in file names</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRenameFilesModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Vaults Modal */}
      <Dialog open={showVaultsModal} onOpenChange={setShowVaultsModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle>Deal Vaults</DialogTitle>
                <DialogDescription>
                  Manage and share secure deal vaults with lenders
                </DialogDescription>
              </div>
              <Button 
                size="sm"
                data-testid="button-create-vault"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Vault
              </Button>
            </div>
          </DialogHeader>
          <div className="py-4">
            <div className="px-0 pb-6 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vault Name</TableHead>
                    <TableHead>Total Files</TableHead>
                    <TableHead># of Lenders</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dealVaultsData.length > 0 ? (
                    dealVaultsData.map((vault: any) => (
                      <TableRow key={vault.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => navigate(`/vault/${vault.id}`)}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                              {(() => {
                                const featuredFile = getFeaturedFile(vault);
                                if (featuredFile) {
                                  return (
                                    <FileIconComponent 
                                      type={featuredFile.type || 'document'} 
                                      className="w-6 h-6" 
                                    />
                                  );
                                }
                                return <Vault className="w-4 h-4 text-gray-500" />;
                              })()} 
                            </div>
                            <div className="font-medium truncate max-w-[180px]" title={vault.name}>{vault.name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{vault.fileCount || 0}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{vault.lenderCount || 0}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="flex items-center gap-1 w-fit">
                            <Circle 
                              className={`h-2 w-2 fill-current ${vault.isActive ? 'text-green-500' : 'text-gray-400'}`}
                            />
                            {vault.isActive ? 'Yes' : 'No'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8"
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No vaults found for this deal
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVaultsModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}