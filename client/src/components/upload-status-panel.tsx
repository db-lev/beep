"use client"

import { useState, useEffect } from "react"
import { X, Sparkles, Check, ChevronUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DocumentTypeDropdown } from "./vault/document-type-dropdown"
import { FileIconComponent } from "@/components/ui/file-icon"
import { cn } from "@/lib/utils"

export interface UploadedFile {
  id: string
  name: string
  type: string
  dealId?: string
  vaultId?: string
  documentTypeId?: number
  documentType?: string
  folderId?: string
  folderPath?: string
  aiClassification?: {
    type: string
    confidence: string
  }
}

interface UploadStatusPanelProps {
  files: UploadedFile[]
  onClose: () => void
  dealId?: string
  dealName?: string
  vaultName?: string
}

export function UploadStatusPanel({ files, onClose, dealId, dealName, vaultName }: UploadStatusPanelProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isMinimized, setIsMinimized] = useState(false)

  if (!isVisible || files.length === 0) return null

  const handleClose = () => {
    setIsVisible(false)
    onClose()
  }

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized)
  }

  // Minimized view - simple bar at bottom
  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <div className="bg-green-600 text-white rounded-full shadow-lg flex items-center gap-3 px-4 py-2">
          <Check className="h-4 w-4" />
          <span className="text-sm font-medium">
            {files.length} upload{files.length > 1 ? 's' : ''} complete
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 hover:bg-green-700 text-white"
            onClick={toggleMinimize}
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 hover:bg-green-700 text-white"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  // Expanded view - full panel
  const hasVault = files.some(f => f.vaultId);
  const hasDeal = files.some(f => f.dealId);
  const hasAITagged = files.some(f => f.aiClassification);
  
  return (
    <div className="fixed bottom-4 right-4 z-50 w-[420px]">
      <div className="bg-background border rounded-lg shadow-lg">
        {/* Header */}
        <div className="p-3 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-600" />
              <span className="font-medium text-sm">
                {files.length} {files.length === 1 ? 'file' : 'files'} uploaded successfully
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={toggleMinimize}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={handleClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {/* Subheader */}
          <div className="flex items-center gap-1 mt-1">
            {hasAITagged && (
              <>
                <Sparkles className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-muted-foreground">AI Tagged</span>
                <span className="text-xs text-muted-foreground">•</span>
              </>
            )}
            <span className="text-xs text-muted-foreground">
              Files added to {dealName || (hasDeal && 'Deal')}{hasVault && hasDeal && ' and '}{vaultName || (hasVault && 'Vault')}
            </span>
          </div>
        </div>

        {/* File List */}
        <div className="max-h-[400px] overflow-y-auto">
          {files.map((file) => {
            // Build folder path display
            let locationText = 'Uploaded to ';
            if (file.folderPath) {
              // Has folder path
              const pathPrefix = file.vaultId ? 'Vault' : 'Deal';
              const fullPath = `${pathPrefix}/${file.folderPath}`;
              locationText += fullPath.length > 40 ? fullPath.substring(0, 37) + '...' : fullPath;
            } else {
              // Root folder
              locationText += file.vaultId ? 'Vault' : 'Deal';
            }
            
            return (
              <div key={file.id} className="border-b last:border-b-0">
                <div className="p-3">
                  {/* Single row layout */}
                  <div className="flex items-center gap-3">
                    {/* Smaller Icon */}
                    <FileIconComponent type={file.type as any} className="w-6 h-6 flex-shrink-0" />
                    
                    {/* Title and Location stacked */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{locationText}</p>
                    </div>
                    
                    {/* Type badge on far right */}
                    <div className="flex-shrink-0">
                      <DocumentTypeDropdown
                        fileId={file.id}
                        currentTypeId={file.documentTypeId}
                        currentTypeName={file.documentType}
                        dealId={file.dealId || dealId}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )
}