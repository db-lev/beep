/**
 * Shared utility for showing AI-tagged upload notifications
 */

import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { UploadStatusPanel, type UploadedFile as UploadedFileType } from "@/components/upload-status-panel";

interface UploadedFile {
  id?: string;
  name: string;
  size?: number;
  dealId?: string;
  vaultId?: string;
  folderId?: string;
  folderPath?: string;
  meta?: {
    name: string;
    documentType?: string;
    aiConfidence?: string;
    isAIGenerated?: boolean;
  };
}

interface UploadResult {
  successful: UploadedFile[];
  failed?: any[];
  dealId?: string;
  dealName?: string;
  vaultId?: string;
  vaultName?: string;
  folderId?: string;
  folderPath?: string;
}

// Store active panel and accumulated files
let activePanel: { container: HTMLDivElement; root: any; files: UploadedFileType[] } | null = null;

/**
 * Shows an AI-tagged upload status panel for uploaded files
 * @param result - The upload result from ObjectUploader
 * @param targetName - Name of the target location (e.g., "Deal Resources", "Shared Files")
 */
export function showUploadToast(result: UploadResult, targetName: string = "storage") {
  if (!result.successful || result.successful.length === 0) return;

  // Convert the uploaded files to the format expected by UploadStatusPanel
  const newFiles: UploadedFileType[] = result.successful.map((file) => ({
    id: file.id || `temp-${Math.random()}`,
    name: file.meta?.name || file.name,
    type: getFileType(file.name),
    dealId: file.dealId || result.dealId,
    vaultId: file.vaultId || result.vaultId,
    folderId: file.folderId || result.folderId,
    folderPath: file.folderPath || result.folderPath,
    documentType: file.meta?.documentType,
    documentTypeId: getDocumentTypeId(file.meta?.documentType),
    aiClassification: file.meta?.isAIGenerated ? {
      type: file.meta.documentType || 'Other',
      confidence: file.meta.aiConfidence || 'Medium'
    } : undefined
  }));

  // If panel exists, accumulate files
  if (activePanel) {
    // Add new files to existing list
    const accumulatedFiles = [...activePanel.files, ...newFiles];
    activePanel.files = accumulatedFiles;

    // Re-render with accumulated files
    activePanel.root.render(
      <QueryClientProvider client={queryClient}>
        <UploadStatusPanel 
          files={accumulatedFiles}
          dealName={result.dealName}
          vaultName={result.vaultName}
          onClose={() => {
            activePanel!.root.unmount();
            activePanel!.container.remove();
            activePanel = null;
          }}
        />
      </QueryClientProvider>
    );
  } else {
    // Create a new panel for first upload
    const container = document.createElement('div');
    document.body.appendChild(container);

    // Create React root and render the panel with QueryClientProvider
    const root = createRoot(container);
    root.render(
      <QueryClientProvider client={queryClient}>
        <UploadStatusPanel 
          files={newFiles}
          dealName={result.dealName}
          vaultName={result.vaultName}
          onClose={() => {
            root.unmount();
            container.remove();
            activePanel = null;
          }}
        />
      </QueryClientProvider>
    );

    // Store reference to active panel with files
    activePanel = { container, root, files: newFiles };
  }
}

/**
 * Clear the upload toast when navigating to a different page
 */
export function clearUploadToast() {
  if (activePanel) {
    activePanel.root.unmount();
    activePanel.container.remove();
    activePanel = null;
  }
}

// Helper function to get file type from name
function getFileType(fileName: string): string {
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
    case 'jpg':
    case 'jpeg':
    case 'png':
      return 'image';
    default:
      return 'document';
  }
}

// Helper function to map document type name to ID
function getDocumentTypeId(documentType?: string): number | undefined {
  if (!documentType) return undefined;
  
  const typeToIdMap: Record<string, number> = {
    'A/R Aging Report': 1,
    'ALTA Property Survey': 2,
    'Appraisal': 3,
    'Articles Of Organization/Incorporation': 4,
    'Sponsor Bio': 5,
    'Balance Sheet': 6,
    'Certificate Of Good Standing': 7,
    'Construction Or Renovation Budget': 8,
    'Current Rent Roll': 9,
    'Current Utility Bills': 10,
    'Environmental Report': 11,
    'Estoppel Certificate': 12,
    'Existing Property Management Agreement': 13,
    'Historical Operating Expenses': 14,
    'Insurance Certificate': 15,
    'Insurance Policy': 16,
    'Lease Agreement': 17,
    'Legal Opinion': 18,
    'Letter Of Intent (LOI)': 19,
    'Offering Memorandum (OM) / Project Overview': 20,
    'Operating Agreement': 21,
    'Partnership Agreement': 22,
    'Personal Financial Statement (PFS)': 23,
    'Phase I Environmental': 24,
    'Principal/Sponsor\'s Driver License': 25,
    'Pro Forma': 26,
    'Property Bank Statement': 27,
    'Property Insurance': 28,
    'Property Photos / Renderings': 29,
    'Property Tax Bill': 30,
    'Purchase Agreement': 31,
    'Purchase And Sale Agreement (PSA)': 32,
    'Renovation Plan': 33,
    'Schedule of Real Estate Owned (SREO)': 34,
    'Sources And Uses': 35,
    'Survey': 36,
    'Title Report': 37,
    'Trailing 12 (TTM / T-12) Operating Statement/P&L': 38,
    'Upcoming Capex Breakdown': 39,
    'Utility Bill': 40,
    'Vendor Contracts': 41,
    'Zoning Report': 42,
    'Other': 43
  };
  
  return typeToIdMap[documentType] || 43;
}