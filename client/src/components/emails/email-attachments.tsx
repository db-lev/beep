import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { 
  Paperclip, 
  FileText, 
  FileSpreadsheet, 
  FileImage, 
  File,
  X,
  Download,
  Plus
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { EmailAttachment, File as FileType } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface EmailAttachmentsProps {
  emailId: string;
  mode: 'view' | 'compose';
  onAttachmentsChange?: (attachments: EmailAttachment[]) => void;
  placementId?: string;
  dealId?: string;
}

// Get icon based on file type
function getFileIcon(type: string) {
  const lowerType = type.toLowerCase();
  if (lowerType === 'pdf') return FileText;
  if (lowerType === 'excel' || lowerType === 'xlsx' || lowerType === 'xls') return FileSpreadsheet;
  if (lowerType === 'image' || lowerType === 'jpg' || lowerType === 'jpeg' || lowerType === 'png') return FileImage;
  return File;
}

export function EmailAttachments({ 
  emailId, 
  mode = 'view', 
  onAttachmentsChange,
  placementId,
  dealId 
}: EmailAttachmentsProps) {
  const [showFileSelector, setShowFileSelector] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  // Fetch attachments for this email
  const { data: attachments = [], isLoading } = useQuery<EmailAttachment[]>({
    queryKey: [`/api/emails/${emailId}/attachments`],
    enabled: !!emailId && mode === 'view',
  });

  // Fetch files to populate attachment details
  const { data: files = [] } = useQuery<FileType[]>({
    queryKey: ['/api/files'],
    enabled: attachments.length > 0 || mode === 'compose',
  });

  // Fetch vault files for this deal
  const { data: vaultFiles = [] } = useQuery<FileType[]>({
    queryKey: dealId ? [`/api/deals/${dealId}/files`] : null,
    enabled: !!dealId && mode === 'compose',
  });

  // Create attachment mutation
  const createAttachment = useMutation({
    mutationFn: async (fileId: string) => {
      return await apiRequest(`/api/emails/${emailId}/attachments`, {
        method: 'POST',
        body: JSON.stringify({
          fileId,
          attachmentType: 'vault',
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/emails/${emailId}/attachments`] });
    },
  });

  // Delete attachment mutation
  const deleteAttachment = useMutation({
    mutationFn: async (attachmentId: string) => {
      return await apiRequest(`/api/email-attachments/${attachmentId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/emails/${emailId}/attachments`] });
    },
  });

  // Get file details for an attachment
  const getFileForAttachment = (attachment: EmailAttachment) => {
    return files.find(f => f.id === attachment.fileId);
  };

  // Handle adding files in compose mode
  const handleAddFiles = () => {
    selectedFiles.forEach(fileId => {
      createAttachment.mutate(fileId);
    });
    setSelectedFiles([]);
    setShowFileSelector(false);
  };

  if (mode === 'view' && attachments.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      {/* View mode: Display attachments */}
      {mode === 'view' && attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2 bg-muted/30 rounded-md">
          {attachments.map((attachment) => {
            const file = getFileForAttachment(attachment);
            if (!file) return null;
            
            const Icon = getFileIcon(file.type);
            
            return (
              <div
                key={attachment.id}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border rounded-md hover:bg-muted/50 cursor-pointer group"
                data-testid={`attachment-${attachment.id}`}
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{attachment.attachmentName || file.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {file.type.toUpperCase()}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 opacity-0 group-hover:opacity-100"
                >
                  <Download className="h-3 w-3" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Compose mode: Add attachments */}
      {mode === 'compose' && (
        <>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFileSelector(true)}
              className="gap-2"
            >
              <Paperclip className="h-4 w-4" />
              Attach Files
            </Button>
            {attachments.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {attachments.length} file{attachments.length !== 1 ? 's' : ''} attached
              </span>
            )}
          </div>

          {/* Display selected attachments in compose mode */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 p-2 bg-muted/30 rounded-md">
              {attachments.map((attachment) => {
                const file = getFileForAttachment(attachment);
                if (!file) return null;
                
                const Icon = getFileIcon(file.type);
                
                return (
                  <div
                    key={attachment.id}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white border rounded-md group"
                  >
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{file.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4"
                      onClick={() => deleteAttachment.mutate(attachment.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* File selector dialog */}
      <Dialog open={showFileSelector} onOpenChange={setShowFileSelector}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Select Files to Attach</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {vaultFiles.map((file) => {
                const Icon = getFileIcon(file.type);
                const isSelected = selectedFiles.includes(file.id);
                
                return (
                  <div
                    key={file.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-md border cursor-pointer hover:bg-muted/50",
                      isSelected && "bg-primary/10 border-primary"
                    )}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedFiles(selectedFiles.filter(id => id !== file.id));
                      } else {
                        setSelectedFiles([...selectedFiles, file.id]);
                      }
                    }}
                    data-testid={`file-option-${file.id}`}
                  >
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {file.type.toUpperCase()} • {file.size ? `${(file.size / 1024).toFixed(1)} KB` : 'Unknown size'}
                      </p>
                    </div>
                    <Badge variant={isSelected ? "default" : "secondary"}>
                      {isSelected ? "Selected" : "Select"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowFileSelector(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddFiles}
              disabled={selectedFiles.length === 0}
            >
              Attach {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}