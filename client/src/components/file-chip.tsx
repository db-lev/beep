import { Button } from "@/components/ui/button";
import { FileIconComponent } from "@/components/ui/file-icon";
import { File } from "@/shared/schema";

interface FileChipProps {
  file: File;
  onClick?: () => void;
}

export function FileChip({ file, onClick }: FileChipProps) {
  // Truncate filename if too long
  const displayName = file.name.length > 20 
    ? file.name.substring(0, 17) + '...' 
    : file.name;

  return (
    <Button 
      variant="outline" 
      size="sm"
      onClick={onClick}
      className="h-7 py-1 px-2 flex items-center gap-1 max-w-[150px]"
    >
      <FileIconComponent type={file.type} className="h-3.5 w-3.5 flex-shrink-0" />
      <span className="truncate text-xs">{displayName}</span>
    </Button>
  );
}