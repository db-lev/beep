import React, { useState, useEffect } from "react";
import {
  X,
  MoreHorizontal,
  Share,
  MessageSquareText,
  Plus,
  ChevronLeft,
  ChevronRight,
  Users,
  Calendar,
  FileText,
  Download,
  Edit2,
  Move,
  Trash2,
  CheckSquare,
  ClipboardList,
  Info,
  Building,
  Check,
  Sparkles,
  Paperclip,
  ArrowRightToLine,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
// Removed tabs import - no longer using tabs
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { FileIconComponent } from "@/components/ui/file-icon";
import { UserAvatar } from "@/components/ui/user-avatar";
import { RenameFileDialog } from "@/components/dialogs/rename-file-dialog";
import { FileAccessModal } from "@/components/vault/file-access-modal";
import {
  File,
  FileWithDeal,
  FileWithReferences,
  User,
  Deal,
} from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { DocumentTypeDropdown } from "./document-type-dropdown";
import { FileAgentChat } from "@/components/file-agent-chat";

interface FilePreviewProps {
  file: FileWithDeal | FileWithReferences | null;
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  deals: Deal[];
}

interface AddToDealPopoverProps {
  file: FileWithDeal | FileWithReferences;
  deals: Deal[];
  currentDealId?: string; // The deal we're currently viewing
}

function AddToDealPopover({
  file,
  deals,
  currentDealId,
}: AddToDealPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Get the list of deals this file is associated with
  const fileDealIds =
    "dealIds" in file ? file.dealIds : file.dealId ? [file.dealId] : [];

  // Check if file is on the current deal we're viewing
  const isOnCurrentDeal = currentDealId && fileDealIds.includes(currentDealId);

  const addFileToDealMutation = useMutation({
    mutationFn: async ({
      fileId,
      dealId,
    }: {
      fileId: string;
      dealId: string;
    }) => {
      return apiRequest("POST", `/api/files/${fileId}/add-to-deal`, { dealId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      queryClient.invalidateQueries({ queryKey: [`/api/files/${file.id}`] });
      // Also invalidate deal-specific queries
      if (currentDealId) {
        queryClient.invalidateQueries({
          queryKey: [`/api/deals/${currentDealId}/files`],
        });
      }
    },
  });

  const removeFileFromDealMutation = useMutation({
    mutationFn: async ({
      fileId,
      dealId,
    }: {
      fileId: string;
      dealId: string;
    }) => {
      return apiRequest("POST", `/api/files/${fileId}/remove-from-deal`, {
        dealId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      queryClient.invalidateQueries({ queryKey: [`/api/files/${file.id}`] });
      // Also invalidate deal-specific queries
      if (currentDealId) {
        queryClient.invalidateQueries({
          queryKey: [`/api/deals/${currentDealId}/files`],
        });
      }
    },
  });

  const handleDealToggle = (dealId: string) => {
    if (fileDealIds.includes(dealId)) {
      // Remove from deal
      removeFileFromDealMutation.mutate({ fileId: file.id, dealId });
    } else {
      // Add to deal
      addFileToDealMutation.mutate({ fileId: file.id, dealId });
    }
  };

  // If we're on a deal page and the file is already on this deal, show "Added to deal" status
  // but keep it clickable
  const showAddedToDeal = isOnCurrentDeal;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={showAddedToDeal ? "secondary" : "ghost"}
          size="sm"
          className="gap-1 px-2 py-1 h-7 text-gray-500 hover:text-gray-700 text-xs"
          data-testid="add-to-deal-button"
        >
          {showAddedToDeal ? (
            <>
              <img
                src="/attached_assets/checkmark.png"
                alt="Added"
                className="w-3 h-3"
              />
              Added to deal
            </>
          ) : (
            <>
              <Plus className="w-3 h-3" />
              Add to Deal
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <Command>
          <CommandInput placeholder="Search deals..." />
          <CommandEmpty>No deals found.</CommandEmpty>
          <CommandGroup className="max-h-[300px] overflow-y-auto">
            {deals.map((deal) => (
              <CommandItem
                key={deal.id}
                onSelect={() => handleDealToggle(deal.id)}
                className="cursor-pointer"
                data-testid={`deal-option-${deal.id}`}
              >
                <Check
                  className={`mr-2 h-4 w-4 ${
                    fileDealIds.includes(deal.id) ? "opacity-100" : "opacity-0"
                  }`}
                />
                <div className="flex-1">
                  <div className="text-sm">{deal.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {deal.address || "No address"}
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function FilePreview({
  file: initialFile,
  isOpen,
  onClose,
  users,
  deals,
}: FilePreviewProps) {
  // Removed tabs - no longer needed
  // const [activeTab, setActiveTab] = useState("preview");
  const [location, setLocation] = useLocation();
  const [fileContent, setFileContent] = useState<{
    content: string;
    contentType: string;
  } | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Extract current deal ID from URL if we're on a deal page
  const currentDealId = location.startsWith("/deals/")
    ? location.split("/")[2]
    : undefined;

  // Fetch current file data to ensure it's always up-to-date
  const { data: currentFile } = useQuery({
    queryKey: [`/api/files/${initialFile?.id}`],
    queryFn: async () => {
      if (!initialFile?.id) return null;
      const response = await fetch(`/api/files/${initialFile.id}`);
      if (!response.ok) throw new Error("Failed to fetch file");
      return response.json();
    },
    enabled: !!initialFile?.id && isOpen,
    staleTime: 0,
  });

  // Use the current file data if available, otherwise use the initial file
  const file = currentFile || initialFile;

  // Query to get tasks connected to this file (must be before early return)
  const { data: fileTasks = [] } = useQuery({
    queryKey: ["/api/files", file?.id, "tasks"],
    enabled: !!file, // Only run query if file exists
    staleTime: 0,
  });

  // Fetch file content when file changes
  useEffect(() => {
    if (file && isOpen) {
      fetchFileContent();
    }
  }, [file?.id, isOpen]);

  // Create blob URL for PDF content
  useEffect(() => {
    let blobUrl: string | null = null;

    // Create new blob URL if we have PDF content
    if (fileContent?.contentType === "application/pdf" && fileContent.content) {
      try {
        const binaryString = atob(fileContent.content);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "application/pdf" });
        blobUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(blobUrl);
      } catch (error) {
        setPdfBlobUrl(null);
      }
    } else {
      setPdfBlobUrl(null);
    }

    // Cleanup on unmount or when fileContent changes
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [fileContent]);

  const fetchFileContent = async () => {
    if (!file) return;

    setContentLoading(true);
    setContentError(null);
    setFileContent(null);

    try {
      const response = await fetch(`/api/files/${file.id}/content`);
      if (response.ok) {
        const data = await response.json();
        setFileContent(data);
      } else if (response.status === 404) {
        // File content not available - this is ok, just show placeholder
        setFileContent(null);
      } else {
        setContentError("Failed to load file content");
      }
    } catch (error) {
      setContentError("Failed to load file content");
    } finally {
      setContentLoading(false);
    }
  };

  const downloadFile = () => {
    if (!fileContent || !file) return;

    // Convert base64 to blob
    const byteCharacters = atob(fileContent.content);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: fileContent.contentType });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (!file) return null;

  const uploader = file.uploadedBy
    ? users.find((u) => u.id === file.uploadedBy)
    : null;
  // Get the first deal if file has deals (for backward compatibility)
  const fileDealIds =
    "dealIds" in file ? file.dealIds : file.dealId ? [file.dealId] : [];
  const deal =
    fileDealIds.length > 0 ? deals.find((d) => d.id === fileDealIds[0]) : null;

  // Remove complex breadcrumb logic - keeping simple

  // Get first few users for avatar display
  const collaborators = users.slice(0, 3);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const renderFilePreview = () => {
    // Show loading state
    if (contentLoading) {
      return (
        <div className="w-full h-full flex justify-center py-2">
          <div
            className="bg-white shadow-lg"
            style={{ width: "612px", minHeight: "792px" }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <Skeleton className="w-16 h-16 mx-auto rounded" />
                <Skeleton className="w-48 h-6 mx-auto" />
                <Skeleton className="w-32 h-4 mx-auto" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Show error state
    if (contentError) {
      return (
        <div className="w-full h-full flex justify-center py-2">
          <div
            className="bg-white shadow-lg"
            style={{ width: "612px", minHeight: "792px" }}
          >
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <FileIconComponent
                  type={file.type}
                  className="mx-auto w-16 h-16 mb-4"
                />
                <p className="text-lg font-medium text-gray-600 mb-2">
                  {file.name}
                </p>
                <p className="text-sm text-red-500">{contentError}</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Display actual content if available
    if (fileContent) {
      const { content, contentType } = fileContent;

      // Handle PDF files
      if (contentType === "application/pdf" && pdfBlobUrl) {
        return (
          <div className="w-full h-full flex justify-center py-2">
            <div
              className="bg-white shadow-lg"
              style={{ width: "612px", minHeight: "792px" }}
            >
              <iframe
                src={pdfBlobUrl}
                className="w-full h-full"
                style={{ minHeight: "792px" }}
                title={file.name}
              />
            </div>
          </div>
        );
      }

      // Handle image files
      if (contentType?.startsWith("image/")) {
        const imageDataUrl = `data:${contentType};base64,${content}`;
        return (
          <div className="w-full h-full flex justify-center py-2">
            <div
              className="bg-white shadow-lg p-4"
              style={{ width: "612px", minHeight: "792px" }}
            >
              <img
                src={imageDataUrl}
                alt={file.name}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        );
      }

      // Handle text files
      if (
        contentType?.startsWith("text/") ||
        contentType === "application/json"
      ) {
        try {
          const textContent = atob(content);
          return (
            <div className="w-full h-full flex justify-center py-2">
              <div
                className="bg-white shadow-lg p-6"
                style={{ width: "612px", minHeight: "792px" }}
              >
                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-700">
                  {textContent}
                </pre>
              </div>
            </div>
          );
        } catch (error) {
        }
      }
    }

    // Default placeholder for files without content
    return (
      <div className="w-full h-full flex justify-center py-2">
        <div
          className="bg-white shadow-lg"
          style={{ width: "612px", minHeight: "792px" }}
        >
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <FileIconComponent
                type={file.type}
                className="mx-auto w-16 h-16 mb-4"
              />
              <p className="text-lg font-medium text-gray-600 mb-2">
                {file.name}
              </p>
              <p className="text-sm">
                {file.type === "lev-memo"
                  ? "AI-generated content preview coming soon"
                  : "File preview not available"}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Removed renderActivityFeed - activity tab no longer needed

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="p-0 flex flex-row [&>button]:hidden max-h-screen overflow-hidden gap-0"
        style={{ width: "80vw", maxWidth: "80vw" }}
        data-testid="file-preview-sheet"
      >
        {/* Main Content - adjusts width based on chat state */}
        <div className={`${isChatOpen ? 'w-2/3' : 'w-full'} transition-all duration-300 flex flex-col overflow-y-auto`}>
        {/* Sheet Nav - Standardized header */}
        <div className="p-2">
          <div className="flex items-center justify-between">
            {/* Close & Expand Button */}
            <div className="flex items-center text-sm text-muted-foreground gap-1">
              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="px-2 py-2 text-gray-500"
                data-testid="close-preview-button"
              >
                <ArrowRightToLine className="w-4 h-4" />
              </Button>
              {/* File Name - inline next to close button */}
              <span className="text-sm font-medium text-foreground ml-2">
                {file.name}
              </span>
            </div>

            {/* Right Nav Actions */}
            <div className="flex items-center gap-1">
              {!isChatOpen && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-700 px-2 py-1 h-8"
                  onClick={() => setIsChatOpen(true)}
                >
                  <MessageSquareText className="w-4 h-4" />
                  Chat
                </Button>
              )}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-gray-700 px-2 py-1 h-8"
                    data-testid="file-details-popover"
                  >
                    <Info className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96">
                  <div className="">
                    <div className="grid gap-2 text-sm text-muted-foreground">
                      <div className="grid grid-cols-2">
                        File Type
                        <span className="text-foreground text-right font-medium">
                          {file.type}
                        </span>
                      </div>

                      <div className="grid grid-cols-2">
                        Type
                        <div className="text-right">
                          <DocumentTypeDropdown
                            fileId={file.id}
                            currentTypeId={file.documentTypeId}
                            currentTypeName={file.documentType}
                            dealId={
                              file.dealId || (file.dealIds && file.dealIds[0])
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2">
                        Source
                        <div className="text-foreground text-right font-medium">
                          {file.source === "email" &&
                          (file.emailSender || file.emailMetadata?.sender) ? (
                            <div className="flex flex-col items-end">
                              <span>
                                Via email from{" "}
                                {file.emailSenderName ||
                                  file.emailMetadata?.senderName ||
                                  "Unknown"}
                              </span>
                              <span className="text-xs text-gray-400">
                                {file.emailSender || file.emailMetadata?.sender}
                              </span>
                            </div>
                          ) : file.source === "lev-generated" ||
                            file.type === "lev-memo" ? (
                            <span>
                              Created in Lev by {uploader?.name || "Unknown"}
                            </span>
                          ) : (
                            <span>
                              Uploaded by {uploader?.name || "Unknown"}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2">
                        Created Date
                        <span className="text-foreground text-right font-medium">
                          {file.lastModified
                            ? new Date(file.lastModified).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                },
                              )
                            : "Unknown"}
                        </span>
                      </div>
                    </div>

                    {/* Tasks Section */}
                    <div className="grid gap-2 text-sm text-muted-foreground border-t pt-2 mt-2">
                      <div className="grid grid-cols-2">
                        Connected Tasks
                        <span className="text-foreground text-right font-medium">
                          {Array.isArray(fileTasks) ? fileTasks.length : 0}{" "}
                          tasks
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(fileTasks) && fileTasks.length > 0 ? (
                          fileTasks.slice(0, 3).map((task: any) => (
                            <Badge
                              key={task.id}
                              variant="outline"
                              className="text-xs"
                            >
                              <CheckSquare className="w-3 h-3 text-blue-600 mr-1" />
                              {task.title.length > 20
                                ? `${task.title.substring(0, 20)}...`
                                : task.title}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-400">
                            No tasks connected
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Deals Section */}
                    <div className="grid gap-2 text-sm text-muted-foreground border-t pt-2 mt-2">
                      <div className="grid grid-cols-2">
                        Deals
                        <span className="text-foreground text-right font-medium">
                          {(() => {
                            const fileDealIds =
                              "dealIds" in file
                                ? file.dealIds
                                : file.dealId
                                  ? [file.dealId]
                                  : [];
                            return fileDealIds.length;
                          })()}{" "}
                          deals
                        </span>
                      </div>

                      <div className="space-y-1">
                        {(() => {
                          const fileDealIds =
                            "dealIds" in file
                              ? file.dealIds
                              : file.dealId
                                ? [file.dealId]
                                : [];

                          if (fileDealIds.length === 0) {
                            return (
                              <span className="text-sm text-gray-400">
                                This file is not on any deals
                              </span>
                            );
                          }

                          return fileDealIds.map((dealId) => {
                            const deal = deals.find((d) => d.id === dealId);
                            return (
                              <div
                                key={dealId}
                                className="text-sm text-foreground font-medium"
                              >
                                {deal?.name || "Unknown Deal"}
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2 py-2 text-gray-500"
                    data-testid="file-actions-menu"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem 
                    onSelect={() => setShowAccessModal(true)}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Manage Access
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setShowRenameDialog(true)}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Move className="w-4 h-4 mr-2" />
                    Move
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
        {/* Content - Direct preview without tabs */}
        <div className="flex-1 flex flex-col bg-muted relative overflow-y-auto">
          {/* Email Badge - Sticky at Top without padding interference */}
          {file.source === "email" && (
            <div className="sticky top-0 z-10 p-2 grid grid-cols-3 bg-transparent">
              <div className="flex items-center">
              </div>
              <div className="flex items-center justify-center">
                <Badge
                  variant="secondary"
                  className="flex items-center gap-2 px-3 py-1.5"
                >
                  <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                    <Paperclip className="w-3.5 h-3.5 text-gray-600" />
                  </div>
                  <span>
                    from{" "}
                    {file.emailSenderName ||
                      file.emailSender?.split("@")[0] ||
                      "Unknown"}
                  </span>
                </Badge>
              </div>
              <div className="flex items-center justify-end">
                {/* Add to Deal Button */}
                <AddToDealPopover
                  file={file}
                  deals={deals}
                  currentDealId={currentDealId}
                />
              </div>
            </div>
          )}

          {/* Direct file preview with padding */}
          <div className="px-6 pb-8">
            {renderFilePreview()}
          </div>
        </div>
        </div>
        
        {/* Chat Side Panel - shows when open */}
        {isChatOpen && (
          <div className="w-1/3 border-l h-full flex flex-col overflow-hidden">
            <FileAgentChat 
              fileId={file.id} 
              fileName={file.name} 
              onClose={() => setIsChatOpen(false)}
            />
          </div>
        )}
      </SheetContent>
      
      {/* Rename File Dialog */}
      {file && (
        <RenameFileDialog
          isOpen={showRenameDialog}
          onClose={() => setShowRenameDialog(false)}
          fileId={file.id}
          currentName={file.name}
          dealId={fileDealIds[0]}
        />
      )}
      
      {/* Manage Access Modal */}
      {file && (
        <FileAccessModal
          isOpen={showAccessModal}
          onClose={() => setShowAccessModal(false)}
          fileId={file.id}
          fileName={file.name}
          dealId={fileDealIds[0]}
          currentAccess={file.teamAccess || 'public'}
        />
      )}
    </Sheet>
  );
}
