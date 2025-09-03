import { useState, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Settings, FolderPlus, FileInput, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilesDataTable } from "./files-data-table";
import { FilePreview } from "./file-preview";
import { CreateFolderDialog } from "@/components/dialogs/create-folder-dialog";
import { GlobalSearchCommand } from "@/components/global-search-command";
import { RequestFileDialog } from "@/components/dialogs/request-file-dialog";
import { AddContentPopover } from "@/components/add-content-popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getDisplayType } from "@/lib/file-utils";
import { FileWithReferences } from "@shared/schema";
import { toast } from "sonner";
import { showUploadToast } from "@/lib/upload-toast";

export function SharedFilesContainer() {
  const queryClient = useQueryClient();
  
  // State
  const [activeFilter, setActiveFilter] = useState("Recent");
  const [currentDeal, setCurrentDeal] = useState<string | null>(null);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isRequestFileOpen, setIsRequestFileOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileWithReferences | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  // Data fetching
  const { data: files = [], isLoading } = useQuery<FileWithReferences[]>({
    queryKey: ["/api/files"],
  });
  
  // Fetch deal-specific files when in "By Deal" mode and a deal is selected
  // This returns files WITH folder information for that specific deal context
  const { data: dealSpecificFiles = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${currentDeal}/files`],
    enabled: activeFilter === "By Deal" && !!currentDeal,
  });
  
  const { data: folders = [] } = useQuery<any[]>({
    queryKey: ["/api/folders"],
  });
  
  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });
  
  const { data: deals = [] } = useQuery<any[]>({
    queryKey: ["/api/deals"],
  });
  
  const { data: sponsors = [] } = useQuery<any[]>({
    queryKey: ["/api/sponsors"],
  });
  
  // Get shared files only (exclude private files and folders)
  const baseFiles = useMemo(() => {
    // Filter to show only shared files (teamAccess !== 'private')
    return files.filter(f => f.type !== 'folder' && f.teamAccess !== 'private') as any[];
  }, [files]);
  
  // Map file to table data format - with folder validation for current context
  const mapFileToTableData = (file: any, dealContext?: string): any => {
    const fileType = file.type?.toLowerCase() === 'lev-memo' ? 'lev-memo' : getDisplayType(file.type);
    // Use the first dealId for backwards compatibility
    const primaryDealId = file.dealIds?.[0] || null;
    const deal = primaryDealId ? deals?.find((d: any) => d.id === primaryDealId) : null;
    
    // If we're in a deal context, validate the folder ID
    let validatedFolderId = file.folderId;
    if (dealContext) {
      const dealFolders = folders.filter((f: any) => f.dealId === dealContext);
      const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
      // Clear folderId if it's not valid for this deal
      if (file.folderId && !validFolderIds.has(file.folderId)) {
        validatedFolderId = undefined;
      }
    }
    
    return {
      ...file,
      type: fileType,
      documentType: file.documentType || undefined,  // Explicitly preserve document type
      documentTypeId: file.documentTypeId || undefined,  // Explicitly preserve document type ID
      folder: validatedFolderId, // Use validated folder ID
      folderId: validatedFolderId, // Clear invalid folder IDs
      dealId: primaryDealId, // For backwards compatibility
      dealIds: file.dealIds || [], // New: array of all deals
      dealName: deal?.name,
      dealCount: file.dealIds?.length || 0, // New: show how many deals this file is in
      size: file.size ? (typeof file.size === 'string' ? file.size : `${Math.round(file.size / 1024)}KB`) : undefined,
      lastModified: file.lastModified ? new Date(file.lastModified) : undefined,
      hasContent: Boolean(file.content),
      contentType: file.contentType || undefined,
      // Extract email metadata if present (backend returns it nested)
      emailSender: file.emailMetadata?.sender || file.emailSender || undefined,
      emailSenderName: file.emailMetadata?.senderName || file.emailSenderName || undefined,
    };
  };
  
  // Process files based on active filter
  const processedFiles = useMemo(() => {
    let result: any[] = [];
    
    switch (activeFilter) {
      case "Recent":
        // Recent means files modified within the last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        result = baseFiles
          .filter(f => {
            // Only include files modified within the last 7 days
            const modifiedDate = new Date(f.lastModified || f.createdAt || 0);
            return modifiedDate >= sevenDaysAgo;
          })
          .sort((a, b) => {
            // Sort by lastModified date descending (newest first)
            const dateA = new Date(a.lastModified || a.createdAt || 0);
            const dateB = new Date(b.lastModified || b.createdAt || 0);
            return dateB.getTime() - dateA.getTime();
          })
          .slice(0, 20) // Maximum of 20 most recent files
          .map(file => mapFileToTableData(file));
        break;
        
      case "By Deal":
        if (currentDeal === null) {
          // Show ALL deals as folders, including those with no files
          result = deals.map(deal => {
            const dealFiles = baseFiles.filter(f => f.dealIds.includes(deal.id));
            const latestModified = dealFiles
              .filter(f => f.lastModified)
              .sort((a, b) => new Date(b.lastModified!).getTime() - new Date(a.lastModified!).getTime())[0]?.lastModified;
            
            return {
              id: `deal-${deal.id}`,
              name: deal.name || 'Unnamed Deal',
              type: "folder" as const,
              lastModified: latestModified ? new Date(latestModified) : undefined,
              dealId: deal.id,
              dealName: deal.name,
              size: dealFiles.length === 0 ? '0 files' : `${dealFiles.length} ${dealFiles.length === 1 ? 'file' : 'files'}`,
              isCategory: true,
              isDealFolder: true,
              isEmpty: dealFiles.length === 0, // Flag for empty deals
            };
          });
        } else {
          // Inside a deal - use deal-specific files that have folder information!
          // This is the KEY - we use dealSpecificFiles which have folderId for this deal
          const dealFilesWithFolders = dealSpecificFiles; // These have the correct folderId!
          const dealFolders = folders.filter(f => f.dealId === currentDeal);
          
          // Get valid folder IDs for this deal
          const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
          
          if (currentFolder) {
            // Inside a specific folder in a deal
            // Find the folder by name or ID
            const folder = dealFolders.find((f: any) => 
              f.name === currentFolder || f.id === currentFolder.replace('folder-', '')
            );
            
            if (folder) {
              // Show sub-folders of the current folder
              const subFolders = dealFolders
                .filter((f: any) => f.parentId === folder.id)
                .map((subFolder: any) => {
                  const folderFiles = dealFilesWithFolders.filter(f => f.folderId === subFolder.id);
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
              // Use dealFilesWithFolders which have the correct folderId
              const filesInFolder = dealFilesWithFolders
                .filter(f => f.folderId === folder.id)
                .map(file => mapFileToTableData(file, currentDeal));
              
              result = [...subFolders, ...filesInFolder];
            } else {
              // Folder not found, go back to root
              setCurrentFolder(null);
              result = [];
            }
          } else {
            // At deal root - show root level items
            // Create folder items (only root folders, no parentId)
            const folderItems = dealFolders
              .filter((f: any) => !f.parentId)
              .map((folder: any) => {
                const folderFiles = dealFilesWithFolders.filter(f => f.folderId === folder.id);
                return {
                  id: `folder-${folder.id}`,
                  name: folder.name,
                  type: "folder" as const,
                  lastModified: folder.updatedAt ? new Date(folder.updatedAt) : undefined,
                  size: `${folderFiles.length} files`,
                  isFolder: true,
                };
              });
            
            // Get root files (files with no folderId - they already have correct folder info from API)
            // dealFilesWithFolders already have the correct folderId for this deal context
            const rootFiles = dealFilesWithFolders
              .filter(f => !f.folderId)
              .map(file => mapFileToTableData(file, currentDeal));
            
            result = [...folderItems, ...rootFiles];
          }
        }
        break;
        
      case "By Type":
        if (currentFolder === null) {
          // Show document types as folders
          const filesByType = new Map<string, any[]>();
          
          baseFiles.forEach(file => {
            const docType = file.documentType || file.type || 'Other';
            if (!filesByType.has(docType)) {
              filesByType.set(docType, []);
            }
            filesByType.get(docType)!.push(file);
          });
          
          result = Array.from(filesByType.entries()).map(([docType, typeFiles]) => {
            const latestModified = typeFiles
              .filter(f => f.lastModified)
              .sort((a, b) => new Date(b.lastModified!).getTime() - new Date(a.lastModified!).getTime())[0]?.lastModified;
            
            return {
              id: `type-${docType.replace(/\s+/g, '-').toLowerCase()}`,
              name: docType,
              type: "folder" as const,
              lastModified: latestModified ? new Date(latestModified) : undefined,
              size: `${typeFiles.length} files`,
              isCategory: true,
              isTypeFolder: true,
            };
          });
        } else {
          // Inside a type folder
          result = baseFiles
            .filter(f => (f.documentType || f.type || 'Other') === currentFolder)
            .map(file => mapFileToTableData(file));
        }
        break;
        
      case "By Sponsor":
        if (currentFolder === null) {
          // Show sponsors as folders - Group files with "borrower" documentScope by sponsor
          // Get all files with borrower scope
          const borrowerFiles = baseFiles.filter(f => f.documentScope === 'borrower');
          
          // Group borrower files by sponsor through their deals
          const sponsorFilesMap = new Map<string, any[]>();
          
          borrowerFiles.forEach(file => {
            // Files can have multiple dealIds
            const fileDealIds = file.dealIds || [];
            
            fileDealIds.forEach((dealId: string) => {
              const deal = deals.find(d => d.id === dealId);
              if (deal && deal.sponsorId) {
                const sponsor = sponsors.find(s => s.id === deal.sponsorId);
                if (sponsor) {
                  const sponsorKey = sponsor.id;
                  if (!sponsorFilesMap.has(sponsorKey)) {
                    sponsorFilesMap.set(sponsorKey, []);
                  }
                  // Add file only once per sponsor (avoid duplicates)
                  const sponsorFilesList = sponsorFilesMap.get(sponsorKey)!;
                  if (!sponsorFilesList.some(f => f.id === file.id)) {
                    sponsorFilesList.push(file);
                  }
                }
              }
            });
          });
          
          // Create folder items for sponsors that have borrower files
          result = Array.from(sponsorFilesMap.entries()).map(([sponsorId, files]) => {
            const sponsor = sponsors.find(s => s.id === sponsorId);
            return {
              id: `sponsor-${sponsorId}`,
              name: sponsor?.name || sponsor?.company || 'Unnamed Sponsor',
              type: "folder" as const,
              size: `${files.length} files`,
              isCategory: true,
              isSponsorFolder: true,
              sponsorId: sponsorId,
            };
          });
        } else {
          // Inside a sponsor folder - show borrower files for this sponsor
          const sponsorId = currentFolder.replace('sponsor-', '');
          const sponsor = sponsors.find(s => s.id === sponsorId || s.name === currentFolder);
          
          if (sponsor) {
            // Get all borrower files that belong to deals associated with this sponsor
            result = baseFiles.filter(f => {
              if (f.documentScope !== 'borrower') return false;
              
              const fileDealIds = f.dealIds || [];
              return fileDealIds.some((dealId: string) => {
                const deal = deals.find(d => d.id === dealId);
                return deal?.sponsorId === sponsor.id;
              });
            }).map(file => mapFileToTableData(file));
          }
        }
        break;
        
      default:
        result = baseFiles.map(file => mapFileToTableData(file));
    }
    
    return result;
  }, [baseFiles, activeFilter, currentDeal, currentFolder, deals, folders, sponsors, dealSpecificFiles]);
  
  // Use processed files directly (search is handled by command panel)
  const tableData = processedFiles;
  
  // Handle file/folder click
  const handleFileClick = (data: any) => {
    if (data.isDealFolder) {
      setCurrentDeal(data.dealId);
      setCurrentFolder(null);
    } else if (data.isTypeFolder) {
      setCurrentFolder(data.name);
    } else if (data.isSponsorFolder) {
      setCurrentFolder(data.name);
    } else if (data.isFolder) {
      setCurrentFolder(data.name);
    } else {
      // Open file preview
      const originalFile = files.find(f => f.id === data.id);
      if (originalFile) {
        setPreviewFile(originalFile);
        setIsPreviewOpen(true);
      }
    }
  };
  
  // Breadcrumb navigation
  const handleBreadcrumbClick = (folder: string | null, deal: string | null = null) => {
    setCurrentFolder(folder);
    setCurrentDeal(deal);
  };
  
  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar with Search and Add Content */}
      <div className="px-6 md:py-4 py-2 bg-white">
        <div className="flex flex-col md:flex-row items-center justify-between">
          {/* Search Button styled as Input */}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setIsGlobalSearchOpen(true)}
            className="rounded-full bg-gray-100 justify-start font-normal text-muted-foreground hover:text-foreground md:max-w-md w-full"
            data-testid="search-input-button"
          >
            <Search className="w-4 h-4 mr-2" />
            Search to find, add, or create content...
          </Button>

          {/* Right side buttons */}
          <div className="fixed md:static bottom-0 inset-x-0 md:bottom-auto md:inset-auto flex flex-col md:flex-row items-end justify-end z-10 p-2 md:p-0 space-x-2 space-y-2" data-demo-target="feature-buttons">
            {/* Request File Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-10 h-10"
                    size="icon"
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
            
            {/* Create Folder Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-10 h-10"
                    size="icon"
                    onClick={() => setIsCreateFolderOpen(true)}
                    data-testid="button-create-folder"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Create Folder</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* Add Content Popover */}
            <div data-demo-target="add-content">
              <AddContentPopover
                dealId={undefined}
                folderId={currentFolder || undefined}
                onUploadComplete={(result: any) => {
                // Show AI-tagged toast notification
                if (result && result.successful) {
                  showUploadToast(result, "Shared Files");
                }
                // Refresh file list
                queryClient.invalidateQueries({ queryKey: ["/api/files"] });
                queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
              }}
              onStorageComplete={() => {
                queryClient.invalidateQueries({ queryKey: ["/api/files"] });
                toast.success("Selected files have been added to storage");
              }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-6 py-3 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2" data-demo-target="filter-tabs">
            {["Recent", "By Deal", "By Type", "By Sponsor"].map((filter) => (
              <Button
                key={filter}
                variant={activeFilter === filter ? "secondary" : "ghost"}
                size="sm"
                onClick={() => {
                  // Reset navigation state when switching filters
                  if (activeFilter !== filter) {
                    setCurrentFolder(null);
                    setCurrentDeal(null);
                  }
                  setActiveFilter(filter);
                }}
                className={`rounded-full ${activeFilter === filter ? "" : "opacity-50"}`}
                data-testid={`filter-${filter.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Breadcrumb Header */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center justify-between">
          <div>
            {/* Breadcrumbs */}
            {(currentDeal || currentFolder) && (
              <div className="flex items-center text-sm text-gray-500 mb-1">
                <button 
                  onClick={() => handleBreadcrumbClick(null, null)}
                  className="hover:text-gray-700"
                  data-testid="breadcrumb-all-files"
                >
                  All Files
                </button>
                {currentDeal && (
                  <>
                    <span className="mx-1">/</span>
                    <button 
                      onClick={() => handleBreadcrumbClick(null, currentDeal)}
                      className="hover:text-gray-700"
                      data-testid="breadcrumb-deal"
                    >
                      {deals?.find(d => d.id === currentDeal)?.name || 'Deal'}
                    </button>
                  </>
                )}
                {currentFolder && (
                  <>
                    <span className="mx-1">/</span>
                    <span className="text-gray-900">{currentFolder}</span>
                  </>
                )}
              </div>
            )}
            
            {/* Title */}
            <div>
              <div className="flex items-center space-x-3" data-demo-target="all-files-title">
                <h1 className="text-2xl font-semibold text-foreground">
                  {(() => {
                    if (activeFilter === "By Deal") {
                      if (currentFolder) return currentFolder;
                      if (currentDeal) return deals?.find(d => d.id === currentDeal)?.name || 'Deal';
                      return "All Files";
                    }
                    if (activeFilter === "By Type") {
                      return currentFolder || "All Files";
                    }
                    if (activeFilter === "By Sponsor") {
                      return currentFolder || "By Sponsor";
                    }
                    return currentFolder || "All Files";
                  })()}
                </h1>
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
              {/* Files not on deals count - only show when "By Deal" filter is active and at root */}
              {activeFilter === "By Deal" && !currentDeal && !currentFolder && (() => {
                const filesNotOnDeals = baseFiles.filter(f => !f.dealIds || f.dealIds.length === 0);
                return filesNotOnDeals.length > 0 ? (
                  <p className="text-sm text-muted-foreground mt-1">
                    {filesNotOnDeals.length} {filesNotOnDeals.length === 1 ? 'file' : 'files'} on no deals
                  </p>
                ) : null;
              })()}
            </div>
          </div>
          
          {/* Right side action buttons */}

        </div>
      </div>
      
      {/* Table */}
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
        ) : (
          <FilesDataTable 
            data={tableData} 
            onFileClick={handleFileClick} 
            deals={deals} 
            users={users} 
            currentFolder={currentFolder} 
            showDealsColumn={true} 
          />
        )}
      </div>
      
      {/* File Preview */}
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
      
      {/* Global Search */}
      <GlobalSearchCommand
        open={isGlobalSearchOpen}
        onOpenChange={setIsGlobalSearchOpen}
      />
      
      {/* Create Folder Dialog */}
      <CreateFolderDialog
        open={isCreateFolderOpen}
        onOpenChange={setIsCreateFolderOpen}
        dealId={currentDeal || undefined}
        parentFolderId={currentFolder || undefined}
        parentFolderName={currentFolder || undefined}
      />
      
      {/* Request File Dialog */}
      <RequestFileDialog
        open={isRequestFileOpen}
        onOpenChange={setIsRequestFileOpen}
        dealId={currentDeal || ""}
      />
    </div>
  );
}