import folderSponsorIcon from '/sponsor-folder.png';

export function FolderSponsorIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <img 
      src={folderSponsorIcon}
      alt="Sponsor Folder"
      className={className}
    />
  );
}