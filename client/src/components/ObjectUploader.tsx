import { useState, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Upload, X, FileText, Check, ChevronsUpDown, Sparkles, Trash2, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { classifyDocument, getConfidenceLevel } from "@/lib/documentClassifier";
import { Badge } from "@/components/ui/badge";
import { FileIconComponent } from "@/components/ui/file-icon";
import { AnimatedFolder } from "@/components/ui/animated-folder";

// File types available in the system
const FILE_TYPES = [
  { value: "pdf", label: "PDF Document" },
  { value: "excel", label: "Excel Spreadsheet" },
  { value: "document", label: "Word Document" },
  { value: "presentation", label: "PowerPoint Presentation" },
  { value: "image", label: "Image" },
  { value: "text", label: "Text File" },
  { value: "archive", label: "Archive (ZIP, RAR)" },
  { value: "property", label: "Property Document" },
];

// Document types from schema
const DOCUMENT_TYPES = [
  "Personal Financial Statement (PFS)",
  "Articles Of Organization/Incorporation", 
  "Sponsor Bio",
  "Operating Agreement",
  "Certificate Of Good Standing",
  "Form W9 Individual",
  "Form W9 LLC", 
  "Principal/Sponsor's Driver License",
  "Principal/Sponsor's Passport",
  "Schedule of Real Estate Owned (SREO)",
  "Organizational Chart",
  "Trust Documents / Agreement",
  "Certificate of Formation",
  "Verification of Liquidity",
  "K-1s",
  "Borrower Track Record",
  "Guarantor P&L",
  "Guarantor Balance Sheet",
  "KYC Report",
  "Offering Memorandum (OM) / Project Overview",
  "Underwriting/Financial Model", 
  "Term Sheet",
  "Letter Of Intent (LOI)",
  "Countersigned LOI",
  "Purchase And Sale Agreement (PSA)",
  "Current Rent Roll",
  "Lease Agreements",
  "Lease Amendments", 
  "Lease Abstract",
  "Estoppel Certificate",
  "Trailing 12 (TTM / T-12) Operating Statement/P&L",
  "Trailing 12 (TTM / T-12)",
  "Operating Statement",
  "Profit & Loss (P&L)",
  "Property Bank Statement",
  "Sponsor/Principal Bank Statement",
  "A/R Aging Report",
  "Sources And Uses",
  "Construction Or Renovation Budget",
  "Upcoming Capex Breakdown",
  "Property Tax Bill",
  "Utility Bill",
  "Property Photos / Renderings",
  "ALTA Property Survey",
  "Appraisal", 
  "Phase I Environmental",
  "Phase II Environmental",
  "Property Conditions Report",
  "Zoning Report",
  "Title",
  "Title Commitment",
  "Title Insurance",
  "Loan Application",
  "Loan Documents",
  "EIN Letter",
  "Certificate of Liability Insurance",
  "Evidence of Property Insurance",
  "LLC Filing Receipt",
  "Phase I Environmental Questionnaire",
  "TIC Agreement",
  "Proforma",
  "Occupancy History",
  "Credit Authorization Form",
  "Borrower/Sponsor Principal Litigation Form",
  "Maintenance Call Logs",
  "Property Management Agreement",
  "Financing Package",
  "Summary of Sponsor Equity / Total Capitalization",
  "Service Maintenance Contracts",
  "Tenant Financials",
  "Sublease Agreement",
  "HUD/Settlement Statement",
  "Certificate of Occupancy",
  "Payoff Letter from Existing Lender",
  "Reliance Letter",
  "Beneficial Ownership Certification",
  "Letter of Explanation",
  "Closing Protection Letter",
  "Lease Up Schedule",
  "Draw Schedule",
  "Business Financials",
  "Business License",
  "Unit Mix Summary",
  "General Contactor Contract",
  "Architectural Contract", 
  "Engineering Contract",
  "Permits",
  "Franchise Agreement",
  "Hospitality Third Party Contracts",
  "STR Report",
  "Business Tax Returns",
  "Principal/Guarantor Tax Returns", 
  "Property Tax Returns",
  "Historical Capital Improvements",
  "Existing Debt",
  "Market Analysis",
  "Sale and Lease Comps",
  "Site Plan",
  "Other"
];

const uploadFormSchema = z.object({
  dealId: z.string().optional(),
  documentType: z.string().optional(), // Made optional for bulk uploads
});

type UploadFormData = z.infer<typeof uploadFormSchema>;

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  onComplete?: (result: any) => void;
  buttonClassName?: string;
  children: ReactNode;
  folderId?: string;
  visibility?: "public" | "private";
  defaultDealId?: string; // Pre-selected deal ID for Resources view
  vaultId?: string; // Vault ID for dual-write support
  openImmediately?: boolean; // Open upload modal immediately on mount
  allowFolders?: boolean; // Enable folder selection instead of files
}

/**
 * A file upload component that renders as a button and provides a modal interface for
 * file management.
 * 
 * Features:
 * - Renders as a customizable button that opens a file upload modal
 * - Provides a modal interface for:
 *   - File selection
 *   - File preview
 *   - Upload progress tracking
 *   - Upload status display
 * 
 * The component uses Uppy under the hood to handle all file upload functionality.
 * All file management features are automatically handled by the Uppy dashboard modal.
 * 
 * @param props - Component props
 * @param props.maxNumberOfFiles - Maximum number of files allowed to be uploaded
 *   (default: 1)
 * @param props.maxFileSize - Maximum file size in bytes (default: 10MB)
 * @param props.onGetUploadParameters - Function to get upload parameters (method and URL).
 *   Typically used to fetch a presigned URL from the backend server for direct-to-S3
 *   uploads.
 * @param props.onComplete - Callback function called when upload is complete. Typically
 *   used to make post-upload API calls to update server state and set object ACL
 *   policies.
 * @param props.buttonClassName - Optional CSS class name for the button
 * @param props.children - Content to be rendered inside the button
 * @param props.dealId - Optional deal ID to associate uploaded files with
 * @param props.folderId - Optional folder ID to organize uploaded files
 * @param props.visibility - File visibility setting ("public" or "private")
 */
export function ObjectUploader({
  maxNumberOfFiles = 10, // Support bulk uploads
  maxFileSize = 52428800, // 50MB default for business documents
  onComplete,
  buttonClassName,
  children,
  folderId,
  visibility = "private",
  defaultDealId,
  vaultId,
  openImmediately = false,
  allowFolders = false,
}: ObjectUploaderProps) {
  const [showUploadModal, setShowUploadModal] = useState(openImmediately);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: boolean}>({});
  const [folderName, setFolderName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch deals for the dropdown
  const { data: deals = [] } = useQuery<Array<{ id: string; name: string; address: string; status: string }>>({
    queryKey: ['/api/deals'],
    enabled: showUploadModal,
  });

  // Debug: Log deals when loaded
  useEffect(() => {
    if (deals.length > 0) {
    }
  }, [deals]);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      dealId: defaultDealId || "",
      documentType: "",
    },
  });

  // Open modal immediately if requested
  useEffect(() => {
    if (openImmediately) {
      setShowUploadModal(true);
    }
  }, [openImmediately]);

  // Update form dealId when defaultDealId changes
  useEffect(() => {
    if (defaultDealId) {
      form.setValue("dealId", defaultDealId);
    }
  }, [defaultDealId, form]);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    
    // For folder uploads, extract the folder name
    if (allowFolders && fileArray.length > 0) {
      const firstFile = fileArray[0] as any;
      const relativePath = firstFile.webkitRelativePath || '';
      if (relativePath) {
        const extractedFolderName = relativePath.split('/')[0];
        setFolderName(extractedFolderName);
      }
    }
    
    // For folder uploads, we want all files (no limit)
    const newFiles = allowFolders ? fileArray : fileArray.slice(0, maxNumberOfFiles);
    const validFiles = newFiles.filter(file => file.size <= maxFileSize);
    
    // Add to existing files instead of replacing them (up to max limit)
    setSelectedFiles(prev => {
      const combined = [...prev, ...validFiles];
      return combined.slice(0, maxNumberOfFiles);
    });
    setUploadProgress({});
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileType = (fileName: string) => {
    const extension = fileName.toLowerCase().split('.').pop();
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'xls':
      case 'xlsx':
        return 'excel';
      case 'doc':
      case 'docx':
        return 'document';
      case 'ppt':
      case 'pptx':
        return 'presentation';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
      case 'tiff':
        return 'image';
      case 'txt':
      case 'csv':
      case 'rtf':
        return 'text';
      case 'zip':
      case 'rar':
      case '7z':
        return 'archive';
      default:
        return 'document';
    }
  };

  const onSubmit = async (data: UploadFormData) => {
    if (selectedFiles.length === 0) return;
    
    setIsUploading(true);
    const uploadedFiles = [];
    
    try {
      let targetFolderId = folderId;
      
      // For folder uploads, create the folder first
      if (allowFolders && selectedFiles.length > 0) {
        // Extract folder name from the first file's webkitRelativePath
        const firstFile = selectedFiles[0] as any;
        const relativePath = firstFile.webkitRelativePath || '';
        
        // Use the stored folder name or extract from path
        const folderNameToUse = folderName || (relativePath ? relativePath.split('/')[0] : 'Uploaded Folder');
        
        // Create the folder (with vaultId for dual-write support)
        const folderResponse = await fetch("/api/folders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: folderNameToUse,
            parentId: folderId || null,
            dealId: data.dealId || null,
            vaultId: vaultId || null, // Include vaultId for dual-write
          }),
        });
        
        if (folderResponse.ok) {
          const newFolder = await folderResponse.json();
          targetFolderId = newFolder.id;
        } else {
        }
      }
      
      for (const file of selectedFiles) {
        // Mark file as uploading
        setUploadProgress(prev => ({ ...prev, [file.name]: false }));
        
        // Get upload URL from backend
        const uploadUrlResponse = await fetch("/api/files/upload-url", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        if (!uploadUrlResponse.ok) {
          continue;
        }
        
        const { uploadURL } = await uploadUrlResponse.json();
        
        // For mock implementation, skip actual file upload
        // In production, you would upload to the presigned URL
        
        // Mark file as uploaded
        setUploadProgress(prev => ({ ...prev, [file.name]: true }));
        
        // Apply AI classification AFTER upload for toast notification
        const classification = classifyDocument(file.name);
        
        // Complete upload in backend
        const response = await fetch("/api/files/upload-complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uploadURL: uploadURL,
            fileName: file.name,
            fileSize: file.size,
            fileType: getFileType(file.name),
            documentTypeId: classification.documentTypeId, // Use AI-classified type ID
            dealId: data.dealId || null,
            vaultId: vaultId || null, // Include vaultId for dual-write
            folderId: targetFolderId,
            visibility,
          }),
        });

        if (response.ok) {
          const uploadedFile = await response.json();
          uploadedFiles.push({ 
            id: uploadedFile.id, // Include the real file ID from server!
            name: file.name, 
            size: file.size,
            meta: {
              name: file.name,
              documentType: classification.documentType,
              aiConfidence: classification.confidence,
              isAIGenerated: true // Mark as AI-classified
            }
          });
        }
      }
      
      // Invalidate queries to refresh the files list
      await queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/folders'] });
      
      onComplete?.({ successful: uploadedFiles, failed: [] });
      setShowUploadModal(false);
      setSelectedFiles([]);
      setUploadProgress({});
      setFolderName('');
      form.reset();
    } catch (error) {
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <Button 
        onClick={() => setShowUploadModal(true)} 
        size="sm" className={buttonClassName}
        data-testid="button-upload-files"
      >
        {children}
      </Button>

      {/* Simple upload modal */}
      <Dialog open={showUploadModal} onOpenChange={(open) => {
        setShowUploadModal(open);
        if (!open) {
          // Reset state when dialog closes
          setSelectedFiles([]);
          setUploadProgress({});
          setFolderName('');
          form.reset();
        }
      }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload {allowFolders ? 'Folder' : 'Files'}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* File Selection Area */}
            <div className="space-y-4">
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileSelect(e.dataTransfer.files);
                }}
                onDragOver={(e) => e.preventDefault()}
              >
                <AnimatedFolder 
                  isOpen={selectedFiles.length === 0} 
                  className="mx-auto h-10 w-10 mb-3" 
                />
                <p className="text-base text-foreground">
                  {allowFolders ? (
                    <>Click to select a folder</>
                  ) : (
                    <>Drag and drop files here or <span className="text-green-700 hover:text-green-800 font-medium">Choose Files</span></>
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {allowFolders 
                    ? 'Select a folder to upload all its contents' 
                    : `Max ${formatFileSize(maxFileSize)} per file`}
                </p>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                accept={allowFolders ? undefined : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.txt,.csv,.rtf,.zip,.rar,.7z"}
                onChange={(e) => handleFileSelect(e.target.files)}
                data-testid="file-input"
                {...(allowFolders ? { webkitdirectory: "", directory: "" } : {})}
              />
              
              {/* Selected Files List - Simple and Clean */}
              {selectedFiles.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-foreground">
                    {allowFolders && folderName 
                      ? `Folder: ${folderName} (${selectedFiles.length} files)` 
                      : `Uploaded Files`}
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedFiles.map((file, index) => {
                      const fileExtension = file.name.split('.').pop()?.toUpperCase() || 'FILE';
                      
                      return (
                        <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {/* Use the actual FileIconComponent - flex-shrink-0 to prevent icon from shrinking */}
                            <div className="flex-shrink-0">
                              <FileIconComponent type={getFileType(file.name) as any} />
                            </div>
                            
                            {/* File info - min-w-0 enables truncation */}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-black truncate" title={file.name}>
                                {file.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {fileExtension} • {file.size ? formatFileSize(file.size) : '0 Bytes'}
                              </p>
                            </div>
                          </div>
                          
                          {/* Status or Delete button - flex-shrink-0 to prevent button from shrinking */}
                          <div className="flex items-center flex-shrink-0 ml-2">
                            {uploadProgress[file.name] === true ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : uploadProgress[file.name] === false ? (
                              <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                            ) : !isUploading ? (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeFile(index)}
                                className="h-6 w-6 hover:bg-transparent"
                              >
                                <X className="h-4 w-4 text-gray-500" />
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Form */}
            {selectedFiles.length > 0 && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Deal Selection - Only show if not in Resources view */}
                  {!defaultDealId && (
                    <FormField
                      control={form.control}
                      name="dealId"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Deal (Optional)</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={cn(
                                    "justify-between",
                                    !field.value && "text-muted-foreground"
                                  )}
                                  data-testid="select-deal"
                                >
                                  {field.value
                                    ? deals.find((deal) => deal.id === field.value)?.address ||
                                      deals.find((deal) => deal.id === field.value)?.name ||
                                      "Selected deal"
                                    : "Select deal..."}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0">
                              <Command>
                                <CommandInput placeholder="Search deals..." />
                                <CommandEmpty>No deal found.</CommandEmpty>
                                <CommandGroup>
                                  <CommandItem
                                    value=""
                                    onSelect={() => {
                                      form.setValue("dealId", "");
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        !field.value ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    No deal
                                  </CommandItem>
                                  {deals.map((deal) => (
                                    <CommandItem
                                      value={`${deal.name} ${deal.address}`.toLowerCase()}
                                      key={deal.id}
                                      onSelect={() => {
                                        form.setValue("dealId", deal.id);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          deal.id === field.value ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {deal.address || deal.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowUploadModal(false)}
                      disabled={isUploading}
                      data-testid="button-cancel-upload"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isUploading || selectedFiles.length === 0}
                      data-testid="button-confirm-upload"
                    >
                      {isUploading 
                        ? "Uploading..." 
                        : allowFolders 
                          ? `Upload Folder${folderName ? `: ${folderName}` : ''}`
                          : "Upload Files"}
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}