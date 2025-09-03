import folderBuildingIcon from "@assets/Folder Building (1)_1754579169409.png";

export function FolderBuildingIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <img 
      src={folderBuildingIcon}
      alt="Building Folder"
      className={className}
    />
  );
}