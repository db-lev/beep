import { useState, useEffect, useMemo } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { File, Deal } from "@shared/schema";
import { Sparkles, Plus, Eye, Upload, FileText, FolderPlus, Search, Building, FileQuestion, Check } from "lucide-react";
import { FileIconComponent } from "@/components/ui/file-icon";
import { Badge } from "@/components/ui/badge";
import { getDisplayType } from "@/lib/file-utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";

interface GlobalSearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentDealId?: string;
}


export function GlobalSearchCommand({ 
  open, 
  onOpenChange, 
  currentDealId 
}: GlobalSearchCommandProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Fetch all files
  const { data: allFiles = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ['/api/files'],
    enabled: open,
  });

  // Fetch current deal's files if we have a deal context
  const { data: dealFiles = [] } = useQuery<File[]>({
    queryKey: [`/api/deals/${currentDealId}/files`],
    enabled: open && !!currentDealId,
  });

  // Fetch all deals for context
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
    enabled: open,
  });

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset search when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setSearchQuery("");
      setDebouncedSearchQuery("");
    }
  }, [open]);

  // Get suggested files (recent files not on current deal)
  const suggestedFiles = useMemo(() => {
    if (!currentDealId) return [];
    
    // Filter out folders and files already on the deal
    const dealFileIds = new Set(dealFiles.map(f => f.id));
    const filesNotOnDeal = allFiles.filter(f => 
      f.type !== 'folder' && !dealFileIds.has(f.id)
    );
    
    // Sort by last modified date (most recent first)
    const sortedFiles = [...filesNotOnDeal].sort((a, b) => {
      const dateA = a.lastModified ? new Date(a.lastModified).getTime() : 0;
      const dateB = b.lastModified ? new Date(b.lastModified).getTime() : 0;
      return dateB - dateA;
    });
    
    // Return top 3
    return sortedFiles.slice(0, 3);
  }, [allFiles, dealFiles, currentDealId]);

  // Filter files based on search
  const getFilteredFiles = () => {
    // Filter out folders
    let files = allFiles.filter(f => f.type !== 'folder');
    
    if (!debouncedSearchQuery.trim()) {
      return { dealFiles: [], otherFiles: [] };
    }
    
    const searchLower = debouncedSearchQuery.toLowerCase();
    const filteredFiles = files.filter(file => {
      const nameMatch = file.name?.toLowerCase().includes(searchLower);
      const docTypeMatch = file.documentType?.toLowerCase().includes(searchLower);
      return nameMatch || docTypeMatch;
    });

    // If we have a current deal, separate files into "This Deal" and "Other Files"
    if (currentDealId) {
      const dealFileIds = new Set(dealFiles.map(f => f.id));
      const thisDealFiles = filteredFiles.filter(f => dealFileIds.has(f.id));
      const otherFiles = filteredFiles.filter(f => !dealFileIds.has(f.id));
      return { dealFiles: thisDealFiles, otherFiles };
    }

    // Otherwise, just return all files as "other files"
    return { dealFiles: [], otherFiles: filteredFiles };
  };

  const { dealFiles: thisDealFiles, otherFiles } = getFilteredFiles();

  const handleGenerateMemo = () => {
    toast.info("Generate Memo feature coming soon!");
    onOpenChange(false);
  };

  const handleFileSelect = (file: File) => {
    // Navigate to the file page
    setLocation(`/files/${file.id}`);
    onOpenChange(false);
  };

  // Add file to deal mutation
  const addFileToDealMutation = useMutation({
    mutationFn: async (fileId: string) => {
      if (!currentDealId) throw new Error('No deal selected');
      return apiRequest('POST', `/api/deals/${currentDealId}/files/${fileId}`);
    },
    onSuccess: (_, fileId) => {
      const file = allFiles.find(f => f.id === fileId);
      toast.success(`Added "${file?.name}" to current deal`);
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${currentDealId}/files`] });
      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
    },
    onError: (error) => {
      toast.error('Failed to add file to deal');
    },
  });

  const handleAddToDeal = (e: React.MouseEvent, file: File) => {
    e.stopPropagation();
    e.preventDefault();
    addFileToDealMutation.mutate(file.id);
  };

  return (
    <CommandDialog 
      open={open} 
      onOpenChange={onOpenChange}
    >
      <CommandInput 
        placeholder="Search all files..." 
        value={searchQuery}
        onValueChange={setSearchQuery}
        data-testid="global-search-input"
      />
      <CommandList>
        <CommandEmpty>
          {debouncedSearchQuery ? "No files found." : ""}
        </CommandEmpty>

        {/* Default view when not searching */}
        {!debouncedSearchQuery && (
          <>
            {/* Suggested files section - recent files not on deal */}
            {currentDealId && suggestedFiles.length > 0 && (
              <>
                <CommandGroup heading="Suggestions">
                  {suggestedFiles.map(file => {
                    // Get deal association info
                    const fileDeal = file.dealId ? deals.find(d => d.id === file.dealId) : null;
                    const dealInfo = fileDeal 
                      ? `Deal / ${fileDeal.name.length > 15 ? fileDeal.name.substring(0, 15) + '...' : fileDeal.name}`
                      : 'On No Deals';
                    
                    return (
                      <CommandItem
                        key={file.id}
                        value={`${file.name} ${file.documentType || ''}`}
                        onSelect={() => handleFileSelect(file)}
                        data-testid={`suggested-file-${file.id}`}
                        className="flex items-center gap-2"
                      >
                        <FileIconComponent 
                          type={getDisplayType(file.type)} 
                          className="h-4 w-4 flex-shrink-0" 
                        />
                        <span className="flex-1 truncate">{file.name}</span>
                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-auto">{dealInfo}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}
            
            {/* Quick Actions section - all actions in one group */}
            <CommandGroup heading="Quick Actions">
              <CommandItem
                onSelect={() => {
                  toast.info("Upload File feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-upload-file"
              >
                <Upload className="h-4 w-4" />
                <span>Upload File</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  toast.info("Request File feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-request-file"
              >
                <FileQuestion className="h-4 w-4" />
                <span>Request a File</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  toast.info("Create Memo feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-create-memo"
              >
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span>Create Memo</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  toast.info("Upload Folder feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-upload-folder"
              >
                <FolderPlus className="h-4 w-4" />
                <span>Upload Folder</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  setSearchQuery("pdf");
                }}
                data-testid="quick-search-pdfs"
              >
                <Search className="h-4 w-4" />
                <span>Search PDFs</span>
                <CommandShortcut>pdf</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  setSearchQuery("recent");
                }}
                data-testid="quick-search-recent"
              >
                <Search className="h-4 w-4" />
                <span>Recent Files</span>
                <CommandShortcut>recent</CommandShortcut>
              </CommandItem>
              {currentDealId && (
                <CommandItem
                  onSelect={() => {
                    setSearchQuery("deal");
                  }}
                  data-testid="quick-search-deal"
                >
                  <Building className="h-4 w-4" />
                  <span>Deal Files</span>
                  <CommandShortcut>deal</CommandShortcut>
                </CommandItem>
              )}
            </CommandGroup>
          </>
        )}

        {/* Generate Memo Option - Always visible when searching */}
        {debouncedSearchQuery && (
          <>
            <CommandGroup>
              <CommandItem
                onSelect={handleGenerateMemo}
                data-testid="generate-memo-option"
              >
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span>Generate Memo</span>
                <span className="text-xs text-muted-foreground ml-auto">
                  AI-powered memo for "{debouncedSearchQuery}"
                </span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* This Deal section - only show if we have a current deal and matching files */}
        {currentDealId && thisDealFiles.length > 0 && (
          <>
            <CommandGroup heading="This Deal">
              {thisDealFiles.slice(0, 5).map(file => (
                <CommandItem
                  key={file.id}
                  value={`${file.name} ${file.documentType || ''}`}
                  onSelect={() => handleFileSelect(file)}
                  data-testid={`search-file-${file.id}`}
                  className="flex items-center gap-2"
                >
                  <FileIconComponent 
                    type={getDisplayType(file.type)} 
                    className="h-4 w-4 flex-shrink-0" 
                  />
                  <span className="flex-1 truncate">{file.name}</span>
                  <div className="flex items-center justify-center w-4 h-4 rounded-full bg-green-500 flex-shrink-0">
                    <Check className="h-2.5 w-2.5 text-white" />
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            {otherFiles.length > 0 && <CommandSeparator />}
          </>
        )}

        {/* Other Files section */}
        {otherFiles.length > 0 && (
          <CommandGroup heading={currentDealId ? "Other Files" : "Files"}>
            {otherFiles.slice(0, 10).map(file => {
              // Get deal association info
              const fileDeal = file.dealId ? deals.find(d => d.id === file.dealId) : null;
              const dealInfo = fileDeal 
                ? `Deal / ${fileDeal.name.length > 15 ? fileDeal.name.substring(0, 15) + '...' : fileDeal.name}`
                : 'On No Deals';
              
              return (
                <CommandItem
                  key={file.id}
                  value={`${file.name} ${file.documentType || ''}`}
                  onSelect={() => handleFileSelect(file)}
                  data-testid={`search-file-${file.id}`}
                  className="flex items-center gap-2"
                >
                  <FileIconComponent 
                    type={getDisplayType(file.type)} 
                    className="h-4 w-4 flex-shrink-0" 
                  />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-auto">{dealInfo}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {/* Loading state */}
        {filesLoading && debouncedSearchQuery && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Loading files...
          </div>
        )}

        {/* Quick Actions - Always visible, at bottom when searching */}
        {debouncedSearchQuery && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Quick Actions">
              <CommandItem
                onSelect={() => {
                  toast.info("Upload File feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-upload-file"
              >
                <Upload className="h-4 w-4" />
                <span>Upload File</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  toast.info("Request File feature coming soon!");
                  onOpenChange(false);
                }}
                data-testid="action-request-file"
              >
                <FileQuestion className="h-4 w-4" />
                <span>Request a File</span>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}