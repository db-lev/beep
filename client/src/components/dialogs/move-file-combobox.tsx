import { useState, useMemo, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { FolderPlus, ChevronRight, X, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FileIconComponent } from '@/components/ui/file-icon';

interface MoveFileComboboxProps {
  fileId: string;
  fileName: string;
  currentFolderId?: string;
  dealId?: string;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
  onClose?: () => void;
}

interface FolderType {
  id: string;
  name: string;
  dealId: string | null;
  parentId: string | null;
}

export function MoveFileCombobox({
  fileId,
  fileName,
  currentFolderId,
  dealId,
  trigger,
  onSuccess,
  onClose,
}: MoveFileComboboxProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(!trigger); // Auto-open if no trigger
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [createFolderParentId, setCreateFolderParentId] = useState<string | null>(null);

  // Fetch all folders
  const { data: folders = [] } = useQuery<FolderType[]>({
    queryKey: ['/api/folders'],
    enabled: open,
  });

  // Build folder hierarchy
  const folderHierarchy = useMemo(() => {
    const buildHierarchy = (parentId: string | null, level: number = 0): Array<FolderType & { level: number; path: string[] }> => {
      const result: Array<FolderType & { level: number; path: string[] }> = [];
      
      folders
        .filter(f => f.parentId === parentId)
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(folder => {
          const path = getPathToFolder(folder.id);
          result.push({ ...folder, level, path });
          // Add children recursively
          result.push(...buildHierarchy(folder.id, level + 1));
        });
      
      return result;
    };

    const getPathToFolder = (folderId: string): string[] => {
      const path: string[] = [];
      let currentFolder = folders.find(f => f.id === folderId);
      
      while (currentFolder) {
        path.unshift(currentFolder.name);
        currentFolder = folders.find(f => f.id === currentFolder.parentId);
      }
      
      return path;
    };

    return buildHierarchy(null, 0);
  }, [folders]);

  // Get current folder info
  const currentFolder = useMemo(() => {
    return folders.find(f => f.id === currentFolderId);
  }, [folders, currentFolderId]);

  // Get suggested folders based on the user's requirements
  const suggestedFolders = useMemo(() => {
    const suggestions: Array<FolderType & { isSameLevel?: boolean; isParent?: boolean }> = [];
    
    if (!currentFolderId) {
      // File is at root level - suggest all root-level folders in this deal
      const rootFolders = folders.filter(f => 
        f.parentId === null && 
        f.dealId === dealId
      ).sort((a, b) => a.name.localeCompare(b.name));
      
      rootFolders.forEach(f => {
        suggestions.push({ ...f, isSameLevel: true });
      });
    } else {
      // File is in a folder
      const currentFolder = folders.find(f => f.id === currentFolderId);
      if (currentFolder) {
        // Add sibling folders (same level)
        const siblings = folders.filter(f => 
          f.parentId === currentFolder.parentId && 
          f.id !== currentFolderId &&
          f.dealId === dealId
        ).sort((a, b) => a.name.localeCompare(b.name));
        
        siblings.forEach(f => {
          suggestions.push({ ...f, isSameLevel: true });
        });
        
        // Add parent folder (if not root)
        if (currentFolder.parentId) {
          const parent = folders.find(f => f.id === currentFolder.parentId);
          if (parent) {
            suggestions.push({ ...parent, isParent: true });
          }
        }
      }
    }
    
    return suggestions;
  }, [folders, currentFolderId, dealId]);

  // Filter folders based on search and deal context
  const filteredFolders = useMemo(() => {
    let filtered = folderHierarchy;

    // Filter by deal if we're in a deal context
    if (dealId) {
      filtered = filtered.filter(f => f.dealId === dealId || f.dealId === null);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(f => 
        f.name.toLowerCase().includes(query) ||
        f.path.some(p => p.toLowerCase().includes(query))
      );
    }

    // Exclude current folder to prevent moving to itself
    if (currentFolderId) {
      filtered = filtered.filter(f => f.id !== currentFolderId);
    }

    return filtered;
  }, [folderHierarchy, searchQuery, dealId, currentFolderId]);

  // Move file mutation
  const moveFileMutation = useMutation({
    mutationFn: async ({ targetFolderId }: { targetFolderId: string | null }) => {
      return apiRequest('PATCH', `/api/files/${fileId}`, {
        folderId: targetFolderId,
        dealId: dealId // Pass the dealId for proper folder association
      });
    },
    onSuccess: async () => {
      // Immediately invalidate and refetch all queries BEFORE closing dialog
      if (dealId) {
        queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      queryClient.invalidateQueries({ queryKey: ['/api/folders'] });
      
      // Show success toast
      toast.success(`Moved "${fileName}" successfully`);
      
      // Close dialog
      setOpen(false);
      onSuccess?.();
      onClose?.();
    },
    onError: (error) => {
      toast.error('Failed to move file');
    },
  });

  // Create folder mutation
  const createFolderMutation = useMutation<FolderType, Error, { name: string; parentId: string | null }>({
    mutationFn: async ({ name, parentId }) => {
      const response = await apiRequest('POST', '/api/folders', { 
        name, 
        parentId,
        dealId: dealId || null 
      });
      return await response.json();
    },
    onSuccess: (newFolder) => {
      queryClient.invalidateQueries({ queryKey: ['/api/folders'] });
      toast.success(`Created folder "${newFolder.name}"`);
      setShowCreateFolder(false);
      setNewFolderName('');
      // Immediately move to the new folder
      moveFileMutation.mutate({ targetFolderId: newFolder.id });
    },
    onError: (error) => {
      toast.error('Failed to create folder');
    },
  });

  const handleFolderSelect = (folderId: string | null) => {
    moveFileMutation.mutate({ targetFolderId: folderId });
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolderMutation.mutate({ 
        name: newFolderName.trim(), 
        parentId: createFolderParentId 
      });
    }
  };

  const handleCreateFolderClick = (parentId: string | null = null) => {
    setCreateFolderParentId(parentId);
    setNewFolderName('');
    setShowCreateFolder(true);
  };

  // Auto-open when mounted if no trigger
  useEffect(() => {
    if (!trigger) {
      setOpen(true);
    }
  }, []);

  // Reset when closing
  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      setShowCreateFolder(false);
      setNewFolderName('');
    }
  }, [open]);

  // If we have a trigger, return it to be rendered in place
  if (trigger) {
    return trigger;
  }

  return (
    <>
      <CommandDialog 
        open={open && !showCreateFolder} 
        onOpenChange={(newOpen) => {
          setOpen(newOpen);
          if (!newOpen) {
            onClose?.();
          }
        }}
        title="Move File"
        description={`Move "${fileName}" to a different folder`}
      >
        <CommandInput 
          placeholder="Move page to..."
          value={searchQuery}
          onValueChange={setSearchQuery}
          className="h-9"
        />
        <CommandList>
              <CommandEmpty>No folders found</CommandEmpty>
              
              {/* Suggested section - folders at same level and parent folder */}
              {suggestedFolders.length > 0 && (
                <CommandGroup heading="Suggested">
                  {suggestedFolders.map((folder) => (
                    <CommandItem
                      key={folder.id}
                      value={`suggested-${folder.id}`}
                      onSelect={() => handleFolderSelect(folder.id)}
                      data-testid={`move-to-${folder.id}`}
                    >
                      <FileIconComponent type="folder" className="h-4 w-4" />
                      <span className="flex-1 truncate">{folder.name}</span>
                      {folder.isParent && (
                        <span className="text-xs text-muted-foreground ml-2">(Parent)</span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {/* Show search results if searching */}
              {searchQuery && filteredFolders.length > 0 && (
                <>
                  {suggestedFolders.length > 0 && <CommandSeparator />}
                  <CommandGroup heading="Search Results">
                    {filteredFolders.map((folder) => (
                      <CommandItem
                        key={folder.id}
                        value={`search-${folder.path.join('/')}/${folder.name}`}
                        onSelect={() => handleFolderSelect(folder.id)}
                        className="relative"
                        data-testid={`move-to-search-${folder.id}`}
                      >
                        <div 
                          className="flex items-center w-full"
                          style={{ paddingLeft: `${folder.level * 16}px` }}
                        >
                          {folder.level > 0 && (
                            <ChevronRight className="mr-1 h-3 w-3 text-muted-foreground" />
                          )}
                          <FileIconComponent type="folder" className="h-4 w-4" />
                          <span className="flex-1 truncate">{folder.name}</span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {/* Actions section */}
              <CommandSeparator />
              <CommandGroup heading="Actions">
                {/* Move to Top (Deal Folder) - only show if file is in a folder */}
                {currentFolderId && (
                  <CommandItem
                    value="move-to-top"
                    onSelect={() => handleFolderSelect(null)}
                    data-testid="move-to-top"
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Move to Top (Deal Folder)</span>
                  </CommandItem>
                )}
                
                {/* Create new folder */}
                <CommandItem
                  value="create-new-folder"
                  onSelect={() => handleCreateFolderClick(currentFolderId)}
                  data-testid="create-new-folder"
                >
                  <FolderPlus className="h-4 w-4" />
                  <span>Create new folder</span>
                </CommandItem>
                
                {/* Remove from Deal (if in a deal context) */}
                {dealId && (
                  <CommandItem
                    value="remove-from-deal"
                    onSelect={() => {
                      // TODO: Implement remove from deal functionality
                      toast.info('Remove from deal functionality coming soon');
                    }}
                    data-testid="remove-from-deal"
                  >
                    <X className="h-4 w-4" />
                    <span>Remove from Deal</span>
                  </CommandItem>
                )}
              </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* Create Folder Dialog */}
      <Dialog open={showCreateFolder} onOpenChange={setShowCreateFolder}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Input
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newFolderName.trim()) {
                  handleCreateFolder();
                }
              }}
              autoFocus
              data-testid="new-folder-name-input"
            />
            {createFolderParentId && (
              <div className="text-sm text-muted-foreground">
                Creating in: {folders.find(f => f.id === createFolderParentId)?.name || 'Root'}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateFolder(false);
                setNewFolderName('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim() || createFolderMutation.isPending}
              data-testid="create-folder-confirm"
            >
              {createFolderMutation.isPending ? 'Creating...' : 'Create & Move'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}