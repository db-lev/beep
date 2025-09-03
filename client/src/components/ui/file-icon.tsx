// Import custom file type icons from assets - need explicit imports for Vite
import folderIconUrl from "@assets/Folder_1754277133903.png";
import folderPendingIconUrl from "@assets/Folder-Pending_1755464326611.png";
import folderSharedIconUrl from "@assets/Folder Shared_1754277133903.png";
import folderDealIconUrl from "@assets/Folder Building_1754277133903.png";
import excelIconUrl from "@assets/Excel_1754277133903.png";
import wordDocIconUrl from "@assets/Word Doc_1754277133903.png";
import pdfIconUrl from "@assets/PDF_1754277133904.png";
import photoIconUrl from "@assets/Photo_1754277133903.png";
import levMemoIconUrl from "@assets/Lev Magic_1754277133903.png";
import { getDisplayType } from "@/lib/file-utils";
import { Globe } from "lucide-react";

interface FileIconProps {
  type: string;
  className?: string;
  url?: string; // For link type files
}

export function FileIconComponent({ type, className = "w-8 h-8", url }: FileIconProps) {
  const getIconSrc = () => {
    const lowerType = type?.toLowerCase() || '';
    
    // Check for link type files
    if (lowerType === "link" && url) {
      try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname.replace('www.', '');
        // Use Google's favicon service for links
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      } catch {
        // If URL is invalid, return undefined to use default icon
        return undefined;
      }
    }
    
    // Check for lev-memo FIRST before anything else
    if (lowerType === "lev-memo" || lowerType === "memo") {
      return levMemoIconUrl;
    }
    
    // Check for special folder types
    if (lowerType === "folder") return folderIconUrl;
    if (lowerType === "folder-request") return folderPendingIconUrl; // Use gray folder icon for requests
    if (lowerType === "folder-shared") return folderSharedIconUrl;
    if (lowerType === "deal-folder" || lowerType === "property") return folderDealIconUrl;
    
    // Use the centralized function to get the display type for everything else
    const displayType = getDisplayType(type);
    
    switch (displayType) {
      case "image":
        return photoIconUrl;
      case "excel":
        return excelIconUrl;
      case "pdf":
        return pdfIconUrl;
      case "property":
        return folderDealIconUrl;
      case "document":
      default:
        return wordDocIconUrl;
    }
  };

  const iconSrc = getIconSrc();
  const lowerType = type?.toLowerCase() || '';
  
  // For links without a valid favicon, show a Globe icon
  if (lowerType === "link" && !iconSrc) {
    return <Globe className={className} />;
  }

  return (
    <img 
      src={iconSrc} 
      alt={`${type} icon`}
      className={className}
      style={{ objectFit: 'contain' }}
      onError={(e) => {
        // If favicon fails to load, replace with Globe icon
        if (type?.toLowerCase() === "link") {
          const parent = e.currentTarget.parentElement;
          if (parent) {
            e.currentTarget.style.display = 'none';
            // Render a Globe icon as fallback
            const globeWrapper = document.createElement('div');
            globeWrapper.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="' + className + '"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';
            parent.appendChild(globeWrapper.firstChild as Node);
          }
        }
      }}
    />
  );
}