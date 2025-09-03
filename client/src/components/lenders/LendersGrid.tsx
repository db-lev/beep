import { Lender } from "@shared/schema";
import { LenderCard } from "./LenderCard";

interface LendersGridProps {
  lenders: Lender[];
  onLenderClick?: (lender: Lender) => void;
}

export function LendersGrid({ lenders, onLenderClick }: LendersGridProps) {
  if (lenders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No lenders found matching your criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lenders.map((lender) => (
        <LenderCard 
          key={lender.id} 
          lender={lender}
          onClick={() => onLenderClick?.(lender)}
        />
      ))}
    </div>
  );
}