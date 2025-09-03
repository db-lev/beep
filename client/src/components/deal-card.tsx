import { MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { useLocation } from "wouter";

// Function to generate property image URLs based on asset type
function getPropertyImageUrl(assetType: string | undefined, dealId: string): string {
  // Generate unique gradients based on asset type and deal ID
  const assetTypeColors: Record<string, string[]> = {
    "Office": ["from-blue-400", "to-indigo-600"],
    "Retail": ["from-purple-400", "to-pink-600"],
    "Industrial": ["from-gray-400", "to-gray-700"],
    "Hospitality": ["from-amber-400", "to-orange-600"],
    "Senior Housing": ["from-teal-400", "to-cyan-600"],
    "Single Family Residential": ["from-green-400", "to-emerald-600"],
    "Land": ["from-lime-400", "to-green-600"],
    "Specialty": ["from-violet-400", "to-purple-600"],
    "Multifamily": ["from-rose-400", "to-pink-600"]
  };

  const colors = assetTypeColors[assetType || ""] || ["from-gray-300", "to-gray-500"];
  
  // Use Picsum service for reliable placeholder images with seed for consistency
  const seed = dealId.replace(/-/g, '').substring(0, 10);
  const imageId = parseInt(seed, 36) % 1000; // Convert to number between 0-999
  
  return `url(https://picsum.photos/seed/${imageId}/400/200)`;
}

interface DealCardProps {
  deal: {
    id: string;
    name: string;
    status: string;
    assetType?: string;
    loanAmount?: string;
    loanType?: string;
    transactionType?: string;
    addressCity?: string;
    addressState?: string;
    imageUrl?: string;
  };
  onClick?: () => void;
  className?: string;
  size?: "default" | "compact";
}

export function DealCard({ deal, onClick, className = "", size = "default" }: DealCardProps) {
  const [, setLocation] = useLocation();
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setLocation(`/deals/${deal.id}`);
    }
  };

  const isCompact = size === "compact";
  const cardWidth = isCompact ? "w-full max-w-md" : "flex-shrink-0 w-64";
  const imageHeight = isCompact ? "h-32" : "h-40";
  const padding = isCompact ? "p-3" : "p-4";

  return (
    <Card 
      className={`${cardWidth} overflow-hidden hover:shadow-lg transition-all cursor-pointer border-gray-200 ${className}`}
      onClick={handleClick}
    >
      {/* Property Image with fixed height */}
      <div 
        className={`${imageHeight} bg-gradient-to-br from-gray-100 to-gray-200 relative p-2`}
        style={{
          backgroundImage: deal.imageUrl 
            ? `url(${deal.imageUrl})`
            : getPropertyImageUrl(deal.assetType || undefined, deal.id),
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        {/* Status Badge in image area */}
        <DealStatusBadge status={deal.status} className="bg-white"/>
      </div>
      
      <CardContent className={padding}>
        {/* Address Line 1 - small text with foreground color */}
        <h3 className="text-sm text-foreground mb-1">
          {deal.name}
        </h3>
        
        {/* Loan summary line - XS and muted */}
        <div className="text-xs text-muted-foreground mb-1">
          {deal.loanAmount && `$${(Number(deal.loanAmount) / 1000000).toFixed(0)}M`}
          {deal.loanType && ` ${deal.loanType}`}
          {deal.transactionType && ` ${deal.transactionType}`}
        </div>
        
        {/* Location and Asset Type line - XS and muted */}
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          <span>
            {deal.addressCity && deal.addressState 
              ? `${deal.addressCity}, ${deal.addressState}` 
              : "Location TBD"}
            {deal.assetType && ` • ${deal.assetType}`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}