import { Button } from "@/components/ui/button";
import { LenderLogo } from "@/components/lenders/lender-logo";

interface LenderChipProps {
  name: string;
  logoUrl?: string | null;
  squareLogoUrl?: string | null;
  onClick?: () => void;
}

export function LenderChip({ name, logoUrl, squareLogoUrl, onClick }: LenderChipProps) {
  // Truncate name if too long
  const displayName = name.length > 20 
    ? name.substring(0, 17) + '...' 
    : name;


  return (
    <Button 
      variant="outline" 
      size="sm"
      onClick={onClick}
      className="h-7 py-1 px-2 flex items-center gap-1 max-w-[150px]"
    >
      <LenderLogo
        logoUrl={logoUrl}
        squareLogoUrl={squareLogoUrl}
        name={name}
        size="sm"
        className="h-3.5 w-3.5 rounded"
      />
      <span className="truncate text-xs">{displayName}</span>
    </Button>
  );
}