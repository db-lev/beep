import { useState, useMemo, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { ChevronRight, FolderPlus, X, Search } from 'lucide-react';
import { FileIconComponent } from '@/components/ui/file-icon';

interface MoveFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileId: string;
  fileName: string;
  currentFolderId?: string;
  dealId?: string;
}

interface FolderType {
  id: string;
  name: string;
  dealId: string | null;
  parentId: string | null;
}

export function MoveFileDialog({
  open,
  onOpenChange,
  fileId,
  fileName,
  currentFolderId,
  dealId,
}: MoveFileDialogProps) {
  const queryClient = useQueryClient();
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(currentFolderId || null);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  
  // Reset to root level when dialog opens
  useEffect(() => {
    if (open) {
      setCurrentPath([]);
      setSelectedFolderId(currentFolderId || null);
      setSearchQuery('');
      setDebouncedSearchQuery('');
    }
  }, [open, currentFolderId]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch all folders
  const { data: allFolders } = useQuery<FolderType[]>({
    queryKey: ['/api/folders'],
    enabled: open,
  });

  // Move file mutation
  const moveFileMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('PATCH', `/api/files/${fileId}`, {
        folderId: selectedFolderId
      });
    },
    onSuccess: () => {
      toast({
        title: "File moved",
        description: `"${fileName}" has been moved successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to move file.",
        variant: "destructive",
      });
    },
  });

  // Create folder mutation
  const createFolderMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/folders', {
        name: newFolderName,
        dealId: dealId,
        parentId: currentPath[currentPath.length - 1] || null
      });
    },
    onSuccess: (newFolder) => {
      toast({
        title: "Folder created",
        description: `"${newFolderName}" has been created.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/folders'] });
      setNewFolderName('');
      setShowCreateFolder(false);
      setSelectedFolderId(newFolder.id);
    },
    onError: (error: any) => {
      toast({
        title: "Error creating folder",
        description: error.message || "Failed to create folder.",
        variant: "destructive",
      });
    },
  });

  // Get all folders for the current deal
  const dealFolders = useMemo(() => {
    if (!allFolders) return [];
    // Filter folders to only show those for the current deal
    return allFolders.filter(f => f.dealId === dealId);
  }, [allFolders, dealId]);

  // Get folders at current level
  const currentLevelFolders = useMemo(() => {
    const currentParentId = currentPath[currentPath.length - 1] || null;
    let folders = dealFolders.filter(f => f.parentId === currentParentId);
    
    // Apply search filter if there's a search query
    if (debouncedSearchQuery.trim()) {
      const searchLower = debouncedSearchQuery.toLowerCase();
      folders = folders.filter(folder => 
        folder.name.toLowerCase().includes(searchLower)
      );
    }
    
    return folders;
  }, [dealFolders, currentPath, debouncedSearchQuery]);

  // Get breadcrumb items
  const breadcrumbs = useMemo(() => {
    const items: { id: string | null; name: string }[] = [
      { id: null, name: 'Resources' }
    ];
    
    currentPath.forEach((folderId) => {
      const folder = dealFolders.find(f => f.id === folderId);
      if (folder) {
        items.push({ id: folderId, name: folder.name });
      }
    });
    
    return items;
  }, [currentPath, dealFolders]);

  const handleFolderClick = (folderId: string) => {
    setCurrentPath([...currentPath, folderId]);
    setSelectedFolderId(folderId);
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index === 0) {
      setCurrentPath([]);
      setSelectedFolderId(null);
    } else {
      const newPath = currentPath.slice(0, index);
      setCurrentPath(newPath);
      setSelectedFolderId(newPath[newPath.length - 1] || null);
    }
  };

  const handleMove = () => {
    if (selectedFolderId !== currentFolderId) {
      moveFileMutation.mutate();
    }
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolderMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Move 1 item to...</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search folders..."
              className="pl-10 bg-white border-gray-200 rounded-lg"
              data-testid="input-search-move-dialog"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Breadcrumbs */}
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Deal</span>
            {breadcrumbs.map((item, index) => (
              <div key={item.id || 'root'} className="flex items-center gap-1">
                <span>/</span>
                <button
                  onClick={() => handleBreadcrumbClick(index)}
                  className="text-foreground hover:underline transition-colors"
                >
                  {item.name}
                </button>
              </div>
            ))}
          </div>

          {/* Folder list */}
          <div className="border-t">
            <div className="max-h-96 overflow-y-auto">
              {currentLevelFolders.length === 0 && !showCreateFolder && (
                <div className="p-8 text-center text-muted-foreground">
                  No folders at this level
                </div>
              )}
              
              {currentLevelFolders.map((folder) => {
                const isCurrent = currentFolderId === folder.id;
                return (
                  <button
                    key={folder.id}
                    onClick={() => handleFolderClick(folder.id)}
                    className={`w-full px-2 py-2 flex items-center justify-between transition-colors border-b last:border-b-0 group ${
                      isCurrent ? 'bg-green-100 hover:bg-green-100' : 'hover:bg-accent'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <FileIconComponent type="folder" className="w-5 h-5" />
                      </div>
                      <span className="text-sm">{folder.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isCurrent && (
                        <span className="text-sm text-muted-foreground">Current</span>
                      )}
                      <div className="h-6 w-6 rounded-sm flex items-center justify-center group-hover:bg-secondary">
                        <ChevronRight className="h-3 w-3" />
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Create folder inline form */}
              {showCreateFolder && (
                <div className="px-2 py-2 border-b flex items-center gap-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <FileIconComponent type="folder" className="w-5 h-5" />
                  </div>
                  <Input
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateFolder();
                      if (e.key === 'Escape') {
                        setShowCreateFolder(false);
                        setNewFolderName('');
                      }
                    }}
                    placeholder="Folder name"
                    className="flex-1 h-9 text-sm"
                    autoFocus
                  />
                  <Button 
                    size="default" 
                    variant="secondary"
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim() || createFolderMutation.isPending}
                    className=""
                  >
                    Create
                  </Button>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={() => {
                      setShowCreateFolder(false);
                      setNewFolderName('');
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Create new folder button */}
            {!showCreateFolder && (
              <button
                onClick={() => setShowCreateFolder(true)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-accent transition-colors border-t text-sm"
              >
                <FolderPlus className="h-4 w-4" />
                <span>Create new folder</span>
              </button>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleMove}
            disabled={moveFileMutation.isPending || selectedFolderId === currentFolderId}
          >
            {moveFileMutation.isPending ? "Moving..." : "Move"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}