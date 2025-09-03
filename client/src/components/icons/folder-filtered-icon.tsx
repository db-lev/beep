import folderFilteredIcon from "@assets/Folder Dynamic_1754579163966.png";

export function FolderFilteredIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <img 
      src={folderFilteredIcon}
      alt="Filtered Folder"
      className={className}
    />
  );
}