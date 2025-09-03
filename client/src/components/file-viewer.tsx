import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Download, Maximize2, Minimize2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface FileViewerProps {
  fileId: string;
  fileName: string;
  open: boolean;
  onClose: () => void;
}

export function FileViewer({ fileId, fileName, open, onClose }: FileViewerProps) {
  const [fileData, setFileData] = useState<{ content: string; contentType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (open && fileId) {
      loadFileContent();
    }
  }, [open, fileId]);

  const loadFileContent = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/files/${fileId}/content`);
      if (!response.ok) {
        if (response.status === 404) {
          setError("File content not available");
        } else {
          throw new Error("Failed to load file");
        }
        return;
      }
      const data = await response.json();
      setFileData(data);
    } catch (err) {
      setError("Failed to load file content");
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = () => {
    if (!fileData) return;
    
    // Convert base64 to blob
    const byteCharacters = atob(fileData.content);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: fileData.contentType });
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full max-w-md" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-96 text-muted-foreground">
          <p>{error}</p>
        </div>
      );
    }

    if (!fileData) {
      return null;
    }

    // Handle different file types
    if (fileData.contentType.startsWith("image/")) {
      return (
        <img 
          src={`data:${fileData.contentType};base64,${fileData.content}`}
          alt={fileName}
          className="max-w-full h-auto"
        />
      );
    }

    if (fileData.contentType === "application/pdf") {
      // For PDFs, we'll use an iframe with the base64 data
      return (
        <iframe
          src={`data:application/pdf;base64,${fileData.content}`}
          className="w-full h-full min-h-[600px]"
          title={fileName}
        />
      );
    }

    if (fileData.contentType.startsWith("text/") || 
        fileData.contentType === "application/json" ||
        fileData.contentType === "application/javascript") {
      // For text files, decode and display
      const text = atob(fileData.content);
      return (
        <pre className="p-4 bg-muted rounded-md overflow-auto max-h-[600px]">
          <code>{text}</code>
        </pre>
      );
    }

    // For other file types, show download option
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-muted-foreground">Preview not available for this file type</p>
        <Button onClick={downloadFile} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download File
        </Button>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className={isFullscreen ? "max-w-full h-full m-0" : "max-w-4xl max-h-[80vh]"}>
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>{fileName}</DialogTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFullscreen(!isFullscreen)}
              data-testid="button-toggle-fullscreen"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            {fileData && (
              <Button
                variant="ghost"
                size="icon"
                onClick={downloadFile}
                data-testid="button-download-file"
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-viewer"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        <div className="overflow-auto">
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}