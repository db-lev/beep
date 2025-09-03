import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { File, Deal } from "@shared/schema";
import { Check, ChevronRight, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FileIconComponent } from "@/components/ui/file-icon";
import { FolderFilteredIcon } from "@/components/icons/folder-filtered-icon";
import { FolderBuildingIcon } from "@/components/icons/folder-building-icon";

interface AddFromStorageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  vaultId?: string; // Optional vault ID for vault context
  onComplete?: () => void;
}

type TabType = 'from-deal' | 'recent' | 'by-deal' | 'by-type';

export function AddFromStorageDialog({ 
  open, 
  onOpenChange, 
  dealId,
  vaultId,
  onComplete 
}: AddFromStorageDialogProps) {
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<TabType>(vaultId ? 'from-deal' : 'by-deal');
  const [currentPath, setCurrentPath] = useState<{ id: string; name: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // Fetch all files from central storage
  const { data: allFiles = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ['/api/files'],
    enabled: open,
  });

  // Fetch files already in this deal
  const { data: dealFiles = [], isLoading: dealFilesLoading } = useQuery<File[]>({
    queryKey: [`/api/deals/${dealId}/files`],
    enabled: open && !!dealId,
  });

  // Fetch files already in this vault (if vault context)
  const { data: vaultFiles = [], isLoading: vaultFilesLoading } = useQuery<File[]>({
    queryKey: [`/api/vaults/${vaultId}/files`],
    enabled: open && !!vaultId,
  });

  // Fetch all deals for "By Deal" tab
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
    enabled: open && activeTab === 'by-deal',
  });

  // Pre-select files based on context - only on initial load
  useEffect(() => {
    if (!open) return;
    
    if (vaultId && vaultFiles.length > 0) {
      // In vault context, pre-select vault files
      const vaultFileIds = new Set(vaultFiles.map(f => f.id));
      setSelectedFileIds(vaultFileIds);
    } else if (!vaultId && dealFiles.length > 0) {
      // In deal context, pre-select deal files
      const dealFileIds = new Set(dealFiles.map(f => f.id));
      setSelectedFileIds(dealFileIds);
    }
  }, [open]); // Only run when dialog opens

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset search when dialog opens
  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setDebouncedSearchQuery('');
    }
  }, [open]);

  // Mutation to update deal files
  const updateDealFiles = useMutation({
    mutationFn: async (data: { addFileIds: string[], removeFileIds: string[] }) => {
      const response = await apiRequest('PATCH', `/api/deals/${dealId}/files`, data);
      return response.json();
    },
    onSuccess: () => {
      onComplete?.();
      onOpenChange(false);
    },
  });

  // Mutation to update vault files
  const updateVaultFiles = useMutation({
    mutationFn: async (data: { fileIds: string[], folderId?: string | null, addedBy?: string }) => {
      const response = await apiRequest('POST', `/api/vaults/${vaultId}/files`, data);
      return response.json();
    },
    onSuccess: () => {
      onComplete?.();
      onOpenChange(false);
    },
  });

  const handleFileToggle = (fileId: string) => {
    setSelectedFileIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  };

  const handleSave = () => {
    if (vaultId) {
      // Vault context: only add files that aren't already in the vault
      const vaultFileIds = new Set(vaultFiles.map(f => f.id));
      const filesToAdd = Array.from(selectedFileIds).filter(id => !vaultFileIds.has(id));
      
      if (filesToAdd.length > 0) {
        updateVaultFiles.mutate({ 
          fileIds: filesToAdd, 
          addedBy: 'f16aed57-3e58-4788-a1e4-3358eb01845e' // Dave's user ID
        });
      } else {
        onOpenChange(false);
      }
    } else {
      // Deal context: update deal files
      const dealFileIds = new Set(dealFiles.map(f => f.id));
      
      // Find files to add (selected but not in deal)
      const addFileIds = Array.from(selectedFileIds).filter(id => !dealFileIds.has(id));
      
      // Find files to remove (in deal but not selected)
      const removeFileIds = dealFiles
        .map(f => f.id)
        .filter(id => !selectedFileIds.has(id));

      updateDealFiles.mutate({ addFileIds, removeFileIds });
    }
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentPath([]);
  };

  const handleFolderClick = (folderId: string, folderName: string) => {
    setCurrentPath([...currentPath, { id: folderId, name: folderName }]);
  };

  const handleBreadcrumbClick = (index: number) => {
    setCurrentPath(currentPath.slice(0, index));
  };

  const isLoading = filesLoading || dealFilesLoading || vaultFilesLoading;
  
  // Filter files based on active tab and current path
  const getFilteredContent = () => {
    // Filter out folders from files
    let nonFolderFiles = allFiles.filter(f => f.type !== 'folder');
    
    // Apply search filter if there's a search query
    if (debouncedSearchQuery.trim()) {
      const searchLower = debouncedSearchQuery.toLowerCase();
      nonFolderFiles = nonFolderFiles.filter(file => {
        const nameMatch = file.name?.toLowerCase().includes(searchLower);
        const docTypeMatch = file.documentType?.toLowerCase().includes(searchLower);
        return nameMatch || docTypeMatch;
      });
    }
    
    if (activeTab === 'from-deal') {
      // Show files that are in the deal but NOT in the vault
      const vaultFileIds = new Set(vaultFiles.map(f => f.id));
      return {
        folders: [],
        files: dealFiles.filter(f => !vaultFileIds.has(f.id))
      };
    } else if (activeTab === 'recent') {
      // Show files from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return {
        folders: [],
        files: nonFolderFiles.filter(f => {
          const fileDate = f.lastModified ? new Date(f.lastModified) : new Date();
          return fileDate >= thirtyDaysAgo;
        })
      };
    } else if (activeTab === 'by-deal') {
      if (currentPath.length === 0) {
        // Show deal folders (can't filter these by search)
        const dealFolders = deals.map(deal => ({
          id: deal.id,
          name: deal.address || 'Untitled Deal',
          type: 'deal-folder' as const,
          fileCount: 0 // We can't count files per deal without dealId
        }));
        return { folders: dealFolders, files: [] };
      } else {
        // For now, show all files when a deal is selected
        // This needs to be updated when we have proper deal-file associations
        return {
          folders: [],
          files: nonFolderFiles
        };
      }
    } else if (activeTab === 'by-type') {
      if (currentPath.length === 0) {
        // Group files by document type
        const typeGroups = new Map<string, number>();
        nonFolderFiles.forEach(file => {
          const type = file.documentType || 'Other';
          typeGroups.set(type, (typeGroups.get(type) || 0) + 1);
        });
        
        const typeFolders = Array.from(typeGroups.entries()).map(([type, count]) => ({
          id: type,
          name: type,
          type: 'type-folder' as const,
          fileCount: count
        }));
        return { folders: typeFolders, files: [] };
      } else {
        // Show files of selected type
        const selectedType = currentPath[0].id;
        return {
          folders: [],
          files: nonFolderFiles.filter(f => 
            (f.documentType || 'Other') === selectedType
          )
        };
      }
    }
    
    return { folders: [], files: nonFolderFiles };
  };

  const { folders, files } = getFilteredContent();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add files from Central Storage</DialogTitle>
        </DialogHeader>
        
        {/* Tabs - Context-aware based on vault or deal */}
        <div className="flex space-x-2">
          {vaultId && (
            <Button
              variant={activeTab === 'from-deal' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleTabChange('from-deal')}
              className={activeTab === 'from-deal' ? 'bg-tan-50 text-black hover:bg-tan-50' : ''}
            >
              From This Deal
            </Button>
          )}
          <Button
            variant={activeTab === 'by-deal' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleTabChange('by-deal')}
            className={activeTab === 'by-deal' ? 'bg-tan-50 text-black hover:bg-tan-50' : ''}
          >
            By Deal
          </Button>
          <Button
            variant={activeTab === 'by-type' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleTabChange('by-type')}
            className={activeTab === 'by-type' ? 'bg-tan-50 text-black hover:bg-tan-50' : ''}
          >
            By Type
          </Button>
          <Button
            variant={activeTab === 'recent' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleTabChange('recent')}
            className={activeTab === 'recent' ? 'bg-tan-50 text-black hover:bg-tan-50' : ''}
          >
            Recent
          </Button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search files..."
            className="pl-10 bg-white border-gray-200 rounded-lg"
            data-testid="input-search-add-storage"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Breadcrumb navigation */}
        {currentPath.length > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground py-2">
            <span>Storage</span>
            <span>/</span>
            <button
              className="text-foreground hover:underline transition-colors"
              onClick={() => setCurrentPath([])}
            >
              {activeTab === 'recent' ? 'Recent' : activeTab === 'by-deal' ? 'Deals' : 'Types'}
            </button>
            {currentPath.map((path, index) => (
              <div key={index} className="flex items-center gap-1">
                <span>/</span>
                <button
                  className="text-foreground hover:underline transition-colors"
                  onClick={() => handleBreadcrumbClick(index + 1)}
                >
                  {path.name}
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="border-t">
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : files.length === 0 && folders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {activeTab === 'recent' ? 'No recent files from the last 30 days' :
                 activeTab === 'by-deal' && currentPath.length === 0 ? 'No deals available' :
                 activeTab === 'by-type' && currentPath.length === 0 ? 'No files to categorize' :
                 'No files available'}
              </div>
            ) : (
              <div>
              {/* Display folders */}
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => handleFolderClick(folder.id, folder.name)}
                  className="w-full px-2 py-2 flex items-center justify-between transition-colors border-b last:border-b-0 hover:bg-accent"
                  data-testid={`folder-item-${folder.id}`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                      {folder.type === 'type-folder' ? (
                        <FolderFilteredIcon className="w-5 h-5" />
                      ) : folder.type === 'deal-folder' ? (
                        <FolderBuildingIcon className="w-5 h-5" />
                      ) : (
                        <FileIconComponent type="folder" className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-sm">{folder.name}</span>
                  </div>
                  <div className="h-6 w-6 rounded-sm flex items-center justify-center hover:bg-secondary">
                    <ChevronRight className="h-3 w-3" />
                  </div>
                </button>
              ))}

              {/* Display files */}
              {files.map((file) => {
                const isInDeal = dealFiles.some(df => df.id === file.id);
                return (
                  <div
                    key={file.id}
                    className="w-full px-2 py-2 flex items-center transition-colors border-b last:border-b-0 hover:bg-accent cursor-pointer"
                    onClick={() => handleFileToggle(file.id)}
                    data-testid={`file-item-${file.id}`}
                  >
                    <Checkbox
                      checked={selectedFileIds.has(file.id)}
                      onCheckedChange={() => handleFileToggle(file.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mr-3"
                      data-testid={`checkbox-${file.id}`}
                    />
                    
                    {/* File icon and name */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <FileIconComponent 
                          type={file.type} 
                          className="w-5 h-5" 
                        />
                      </div>
                      <span className="text-sm truncate" title={file.name}>
                        {file.name}
                      </span>
                    </div>

                    {/* Document Type */}
                    <div className="mr-3">
                      {file.documentType && (
                        <Badge variant="secondary" className="text-xs">
                          {file.documentType.length > 15 ? `${file.documentType.substring(0, 15)}...` : file.documentType}
                        </Badge>
                      )}
                    </div>

                    {/* Check icon for files already in deal */}
                    {isInDeal && (
                      <Check className="h-4 w-4 text-green-600" />
                    )}
                  </div>
                );
              })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={updateDealFiles.isPending || isLoading}
            data-testid="button-save-selection"
          >
            {updateDealFiles.isPending ? "Saving..." : "Save Selection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}