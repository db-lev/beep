// Centralized file type mapping function
export function getDisplayType(fileType: string): "folder" | "pdf" | "excel" | "property" | "document" | "image" {
  const lowerType = fileType?.toLowerCase() || '';
  
  // FIRST check for direct type values from database
  if (lowerType === "image") return "image";
  if (lowerType === "excel") return "excel";
  if (lowerType === "pdf") return "pdf";
  if (lowerType === "property") return "property";
  if (lowerType === "document") return "document";
  if (lowerType === "folder") return "folder";
  
  // THEN check for file extensions (for backward compatibility)
  if (['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg', 'ico', 'tiff', 'tif'].includes(lowerType)) {
    return "image";
  }
  
  if (['xls', 'xlsx', 'xlsm', 'xlsb', 'csv'].includes(lowerType)) {
    return "excel";
  }
  
  // Default to document
  return "document";
}