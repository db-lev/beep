import * as React from "react";
import { Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileIconComponent } from "@/components/ui/file-icon";
import { cn } from "@/lib/utils";

export type VaultFileData = {
  id: string;
  name: string;
  type: "folder" | "pdf" | "excel" | "property" | "document" | "image" | "lev-memo";
  size?: string;
  documentType?: string;
  isFolder?: boolean;
  isCategory?: boolean;
  isDealFolder?: boolean;
  isTypeFolder?: boolean;
  url?: string;
};

interface VaultFilesTableProps {
  files: VaultFileData[];
  onFileClick?: (file: VaultFileData) => void;
  currentFolder?: string | null;
}

export function VaultFilesTable({ files, onFileClick, currentFolder }: VaultFilesTableProps) {
  return (
    <div className="w-full">
      {files.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No files found.
        </div>
      ) : (
        <div className="divide-y">
          {files.map((file) => (
            <div
              key={file.id}
              className="group relative flex items-center px-2 py-2 hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => onFileClick?.(file)}
            >
              {/* File Icon */}
              <div className="w-6 h-6 flex items-center justify-center flex-shrink-0 mr-3">
                <FileIconComponent 
                  type={file.type} 
                  className="w-6 h-6" 
                  url={file.url}
                />
              </div>
              
              {/* File Info */}
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {file.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {file.isFolder || file.isCategory || file.isDealFolder || file.isTypeFolder
                    ? file.size
                    : `${file.size || "--"} • ${
                        file.documentType 
                          ? (file.documentType.length > 22 
                              ? `${file.documentType.substring(0, 22)}...` 
                              : file.documentType)
                          : file.type || "Document"
                      }`}
                </p>
              </div>
              
              {/* Action Buttons - Show on hover */}
              {!file.isFolder && !file.isCategory && !file.isDealFolder && !file.isTypeFolder && (
                <div className="absolute right-2 flex items-center gap-1">
                  {/* Preview Button - Shows on hover */}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFileClick?.(file);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  
                  {/* Download Button - Always visible */}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (file.url) {
                        window.open(file.url, '_blank');
                      }
                    }}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}