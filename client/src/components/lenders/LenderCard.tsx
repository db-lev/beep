import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Building } from "lucide-react";
import { Lender } from "@shared/schema";
import { LenderDetailDrawer } from "./LenderDetailDrawer";

interface LenderCardProps {
  lender: Lender;
  loanCount?: number;
  originationVolume?: number;
  onClick?: () => void;
}

// Helper function to format large numbers compactly
function formatCompact(num: number): string {
  if (num >= 1000000000) {
    return `$${(num / 1000000000).toFixed(1)}B`;
  } else if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(0)}K`;
  }
  return num.toString();
}

// Helper function to make lender type human readable
export function humanReadable(type: string): string {
  const typeMap: Record<string, string> = {
    'national_bank': 'National Bank',
    'community_bank': 'Community Bank',
    'credit_union': 'Credit Union',
    'regional_bank': 'Regional Bank',
    'middle_market_debt_fund': 'Debt Fund',
    'life_insurance_company': 'Life Insurance',
    'reit': 'REIT',
    'private_equity': 'Private Equity',
    'hedge_fund': 'Hedge Fund',
    'family_office': 'Family Office',
    'pension_fund': 'Pension Fund',
    'equity_investor': 'Equity Investor',
    'non_us_bank': 'Non-US Bank'
  };
  return typeMap[type] || type;
}

// Component for lender logo avatar
export function LenderCompanyAvatar({ 
  src, 
  size = "lg" 
}: { 
  src?: string | null; 
  size?: "sm" | "md" | "lg" 
}) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10", 
    lg: "w-12 h-12"
  };

  return (
    <div className={`${sizeClasses[size]} rounded-lg bg-muted flex items-center justify-center overflow-hidden border`}>
      {src ? (
        <img 
          src={src} 
          alt="Lender logo" 
          className="w-full h-full object-contain"
        />
      ) : (
        <Building className="w-1/2 h-1/2 text-muted-foreground" />
      )}
    </div>
  );
}

export function LenderCard({ lender, loanCount, originationVolume, onClick }: LenderCardProps) {
  const primaryType = lender.types?.[0] || 'unknown';

  return (
    <LenderDetailDrawer lender={lender}>
      <Button
        variant="ghost"
        className="group flex size-full max-w-full flex-col gap-4 rounded-lg px-5 py-6 shadow-sm outline-offset-4 ring-1 ring-inset ring-border transition hover:bg-muted focus-visible:bg-muted focus-visible:ring-ring h-auto"
        data-testid={`lender-card-${lender.id}`}
      >
        <div className="flex w-full max-w-full items-center gap-3">
          <LenderCompanyAvatar size="lg" src={lender.squareLogoUrl || lender.logoUrl} />

          <h4 className="mr-auto truncate text-base font-bold text-left">{lender.name}</h4>
        </div>
        
        <div className="flex w-full flex-wrap gap-5 text-sm">
          {lender.headquarterCity && lender.headquarterState && (
            <div className="flex items-center gap-1 font-medium">
              <MapPin className="text-muted-foreground" size={16} />
              {lender.headquarterCity}, {lender.headquarterState}
            </div>
          )}
          {primaryType && (
            <div className="flex items-center gap-1 font-medium">
              <Building className="text-muted-foreground" size={16} />
              {humanReadable(primaryType)}
            </div>
          )}
        </div>
      </Button>
    </LenderDetailDrawer>
  );
}