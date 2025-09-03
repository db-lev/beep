"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

interface RenameFileDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string;
  currentName: string;
  dealId?: string;
  vaultId?: string;
}

export function RenameFileDialog({
  isOpen,
  onClose,
  fileId,
  currentName,
  dealId,
  vaultId
}: RenameFileDialogProps) {
  const [newName, setNewName] = useState(currentName);
  
  // Get file extension to preserve it
  const lastDotIndex = currentName.lastIndexOf('.');
  const extension = lastDotIndex > -1 ? currentName.substring(lastDotIndex) : '';
  const nameWithoutExtension = lastDotIndex > -1 ? currentName.substring(0, lastDotIndex) : currentName;
  
  const [nameInput, setNameInput] = useState(nameWithoutExtension);

  const renameMutation = useMutation({
    mutationFn: async () => {
      const finalName = extension ? `${nameInput}${extension}` : nameInput;
      
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: finalName })
      });
      
      if (!response.ok) throw new Error('Failed to rename file');
      return response.json();
    },
    onSuccess: () => {
      toast({ description: "File renamed successfully" });
      
      // Invalidate relevant queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      if (dealId) {
        queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      }
      if (vaultId) {
        queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vaultId}/files`] });
      }
      
      onClose();
    },
    onError: (error) => {
      toast({ 
        description: "Failed to rename file", 
        variant: "destructive" 
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nameInput.trim()) {
      toast({ 
        description: "File name cannot be empty", 
        variant: "destructive" 
      });
      return;
    }
    
    renameMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Rename File</DialogTitle>
          <DialogDescription>
            Enter a new name for the file. The file extension will be preserved.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <div className="col-span-3 flex items-center gap-1">
                <Input
                  id="name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1"
                  autoFocus
                  placeholder="Enter file name"
                />
                {extension && (
                  <span className="text-sm text-muted-foreground">{extension}</span>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={renameMutation.isPending}>
              {renameMutation.isPending ? "Renaming..." : "Rename"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}