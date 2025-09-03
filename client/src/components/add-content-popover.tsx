import { useState, useRef } from "react";
import { 
  Upload, 
  FolderOpen, 
  FolderUp,
  Sparkles,
  Cloud,
  Link
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  SiDropbox, 
  SiBox, 
  SiGoogledrive
} from 'react-icons/si';
import { ObjectUploader } from "@/components/ObjectUploader";
import { AddFromStorageDialog } from "@/components/dialogs/add-from-storage-dialog";
import { AddLinkModal } from "@/components/dialogs/add-link-modal";
import type { UploadResult } from "@uppy/core";

interface AddContentPopoverProps {
  dealId?: string;
  vaultId?: string; // Add vaultId for vault context
  folderId?: string;
  onUploadComplete?: (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => void;
  onStorageComplete?: () => void;
  visibility?: "public" | "private"; // Add visibility prop
}

export function AddContentPopover({ 
  dealId, 
  vaultId,
  folderId, 
  onUploadComplete,
  onStorageComplete,
  visibility = "public" // Default to public for shared files
}: AddContentPopoverProps) {
  const [storageDialogOpen, setStorageDialogOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const uploadContainerRef = useRef<HTMLDivElement>(null);
  const folderUploadContainerRef = useRef<HTMLDivElement>(null);

  const handleUploadClick = () => {
    // Find and click the button inside the ObjectUploader
    const button = uploadContainerRef.current?.querySelector('button');
    if (button) {
      button.click();
    }
  };

  const handleFolderUploadClick = () => {
    // Find and click the button inside the ObjectUploader
    const button = folderUploadContainerRef.current?.querySelector('button');
    if (button) {
      button.click();
    }
  };

  const handleStorageClick = () => {
    setStorageDialogOpen(true);
  };

  const handleCreateMemo = () => {
    // TODO: Implement memo creation
  };

  const handleCloudStorage = (provider: string) => {
    // TODO: Implement cloud storage integration
  };

  const handleAddWebShortcut = () => {
    setLinkModalOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="lg" variant="outline" className="w-10 sm:w-auto">
            <Upload className="w-4 h-4" />
            <div className="hidden sm:block">Add content</div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>Add</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleUploadClick}>
              <Upload className="w-4 h-4" />
              Upload Files
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleFolderUploadClick}>
              <FolderUp className="w-4 h-4" />
              Upload Folder
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleStorageClick}>
              <FolderOpen className="w-4 h-4" />
              Add from Storage
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleAddWebShortcut}>
              <Link className="w-4 h-4" />
              Add Web Shortcut
            </DropdownMenuItem>
          </DropdownMenuGroup>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuLabel>Cloud Storage</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => handleCloudStorage('Dropbox')}>
              <SiDropbox className="w-4 h-4" />
              Dropbox
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCloudStorage('Box')}>
              <SiBox className="w-4 h-4" />
              Box
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCloudStorage('Google Drive')}>
              <SiGoogledrive className="w-4 h-4" />
              Google Drive
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCloudStorage('OneDrive')}>
              <Cloud className="w-4 h-4" />
              OneDrive
            </DropdownMenuItem>
          </DropdownMenuGroup>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={handleCreateMemo}>
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Create Memo</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Hidden Upload Buttons - Positioned off-screen */}
      <div style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}>
        <div ref={uploadContainerRef}>
          <ObjectUploader
            onComplete={onUploadComplete}
            folderId={folderId}
            visibility={visibility}
            defaultDealId={dealId}
            vaultId={vaultId}
          >
            Upload Files
          </ObjectUploader>
        </div>
        
        <div ref={folderUploadContainerRef}>
          <ObjectUploader
            onComplete={onUploadComplete}
            folderId={folderId}
            visibility={visibility}
            defaultDealId={dealId}
            vaultId={vaultId}
            allowFolders={true}
          >
            Upload Folder
          </ObjectUploader>
        </div>
      </div>

      {/* Add from Storage Dialog */}
      <AddFromStorageDialog
        open={storageDialogOpen}
        onOpenChange={setStorageDialogOpen}
        dealId={dealId || ''}
        vaultId={vaultId}
        onComplete={onStorageComplete}
      />

      {/* Add Link Modal */}
      <AddLinkModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        dealId={dealId}
        folderId={folderId || null}
      />
    </>
  );
}