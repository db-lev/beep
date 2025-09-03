"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { VaultFilesTable, VaultFileData } from "./vault-files-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, ArrowDownToLine, FolderDown } from "lucide-react";
import { FilePreview } from "./file-preview";
import { getDisplayType } from "@/lib/file-utils";
import { Button } from "@/components/ui/button";
import { FileWithDeal } from "@shared/schema";

// Format file size to human-readable format
function formatFileSize(bytes: number | string): string {
  if (!bytes || bytes === 0) return '--';
  
  let size = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  
  if (isNaN(size)) return '--';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  // Format with appropriate decimal places
  if (unitIndex === 0) {
    return `${size} ${units[unitIndex]}`; // No decimals for bytes
  } else if (size >= 100) {
    return `${Math.round(size)} ${units[unitIndex]}`; // No decimals for values >= 100
  } else if (size >= 10) {
    return `${size.toFixed(1)} ${units[unitIndex]}`; // 1 decimal for values >= 10
  } else {
    return `${size.toFixed(2)} ${units[unitIndex]}`; // 2 decimals for values < 10
  }
}

interface VaultFilesContainerProps {
  dealId: string;
  vaultId?: string;
}

export function VaultFilesContainer({ dealId, vaultId }: VaultFilesContainerProps) {
  const [previewFile, setPreviewFile] = useState<FileWithDeal | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);

  // Fetch files for this specific vault (or deal if no vault)
  const { data: files = [], isLoading } = useQuery<FileWithDeal[]>({
    queryKey: vaultId ? [`/api/vaults/${vaultId}/files`] : [`/api/deals/${dealId}/files`],
    queryFn: async () => {
      const endpoint = vaultId 
        ? `/api/vaults/${vaultId}/files`
        : `/api/deals/${dealId}/files`;
      const response = await fetch(endpoint);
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

  // Get current deal info
  const currentDeal = deals.find((d: any) => d.id === dealId);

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
    
    
    return filtered;
  })();

  // Map file to vault table data format
  const mapFileToVaultData = (file: FileWithDeal): VaultFileData => {
    const fileType = file.type?.toLowerCase() === 'lev-memo' ? 'lev-memo' : getDisplayType(file.type);
    
    return {
      id: file.id,
      name: file.name,
      type: fileType as VaultFileData['type'],
      size: formatFileSize(file.size || 0),
      documentType: (file as any).documentTypeName || (file as any).documentType || undefined,
      isFolder: false,
      url: file.url || undefined,
    };
  };

  // Get filtered data for vault view
  const getFilteredData = (): VaultFileData[] => {
    // If we're inside a folder, show its contents
    if (currentFolder) {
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
              size: `${folderFiles.length} files`,
              isFolder: true,
              fileCount: folderFiles.length,
            };
          })
          .filter((folder: any) => folder.fileCount > 0);
        
        // Show files in the current folder
        const filesInFolder = dealFiles
          .filter(f => f.folderId === folder.id)
          .map(mapFileToVaultData);
        
        return [...subFolders, ...filesInFolder];
      }
    }
    
    // If not in a folder, show root level items
    const folderItems = dealFolders
      .filter((f: any) => !f.parentId)
      .map((folder: any) => {
        const folderFiles = dealFiles.filter(f => f.folderId === folder.id);
        return {
          id: `folder-${folder.id}`,
          name: folder.name,
          type: "folder" as const,
          size: `${folderFiles.length} files`,
          isFolder: true,
          fileCount: folderFiles.length,
        };
      })
      .filter((folder: any) => folder.fileCount > 0);
    
    // Get root files
    const validFolderIds = new Set(dealFolders.map((f: any) => f.id));
    const rootFiles = dealFiles
      .filter(f => !f.folderId || !validFolderIds.has(f.folderId))
      .map(mapFileToVaultData);
    
    return [...folderItems, ...rootFiles];
  };

  const vaultFiles = getFilteredData();

  // Handle file/folder click
  const handleFileClick = (data: any) => {
    if (data.isFolder) {
      setCurrentFolder(data.name);
    } else {
      // Check if it's a link type file
      const originalFile = files.find(f => f.id === data.id);
      if (originalFile && originalFile.type === 'link') {
        // For link files, we'd need to fetch the URL from somewhere
        // For now, just show the preview
        setPreviewFile(originalFile);
        setIsPreviewOpen(true);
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
    <div className="flex flex-col h-full bg-white">
      <div className="flex justify-between py-2">
        <p className="font-medium text-base">
          Deal Files
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="text-gray-500"
        >
          <FolderDown className="h-4 w-4" />
          Download
        </Button>
      </div>
      {/* Breadcrumbs - only show when in a folder */}
      {currentFolder && (
        <div className="flex items-center text-sm text-gray-500 px-4 py-2 border-b">
          <button 
            onClick={() => handleBreadcrumbClick(null)}
            className="hover:text-gray-700"
            data-testid="breadcrumb-all-files"
          >
            All Files
          </button>
          <span className="mx-1">/</span>
          <span className="text-gray-900">{currentFolder}</span>
        </div>
      )}

      {/* Main Files Table - Full width, no padding */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            // Render the vault-specific table
            <VaultFilesTable
              files={vaultFiles}
              onFileClick={handleFileClick}
              currentFolder={currentFolder}
            />
          )}
        </div>
      </div>

      {/* File Preview Dialog */}
      {previewFile && (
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
      )}
    </div>
  );
}