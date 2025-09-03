import { ArrowUpDown, Calendar } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LenderLogo } from "@/components/lenders/lender-logo";
import { PulseIcon, getCategoryLabel, type LenderPulseCategoryEnum } from "./PulseIcon";
import type { PulseItem } from "@shared/schema";

interface PulseTableProps {
  pulseItems: PulseItem[];
  loading: boolean;
  lenders: Array<{ id: string; name: string; type?: string; squareLogoUrl?: string | null; logoUrl?: string | null }>;
}

export function PulseTable({
  pulseItems,
  loading,
  lenders,
}: PulseTableProps) {
  
  const getLenderById = (lenderId: number) => {
    return lenders.find(l => l.id === lenderId.toString());
  };
  
  const formatDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="px-0 pb-6">
        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[220px]">Lender</TableHead>
                <TableHead className="w-[220px]">Category</TableHead>
                <TableHead className="w-[400px]">Pulse</TableHead>
                <TableHead className="w-[120px]">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 8 }).map((_, index) => (
                <TableRow key={index} className="group hover:bg-muted/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded" />
                      <div className="flex flex-col gap-1">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-6 h-6 rounded-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-full max-w-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-3 w-16" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }
  
  return (
    <div className="px-0 pb-6">
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[220px]">Lender</TableHead>
              <TableHead className="w-[220px]">Category</TableHead>
              <TableHead className="w-[400px]">Pulse</TableHead>
              <TableHead className="w-[120px]">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pulseItems.map((item) => {
              const lender = getLenderById(item.lenderId);
              
              return (
                <TableRow 
                  key={item.id}
                  className="group hover:bg-muted/50 transition-colors"
                  data-testid={`row-pulse-item-${item.id}`}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <LenderLogo
                        logoUrl={lender?.logoUrl}
                        squareLogoUrl={lender?.squareLogoUrl}
                        name={lender?.name || 'Unknown Lender'}
                        size="sm"
                      />
                      <div className="flex flex-col">
                        <div className="font-medium text-sm" title={lender?.name || 'Unknown Lender'}>
                          {lender?.name || 'Unknown Lender'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {lender?.type || 'Unknown Type'}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <PulseIcon 
                        category={item.category as LenderPulseCategoryEnum} 
                        size={10}
                      />
                      <span className="text-sm">
                        {getCategoryLabel(item.category as LenderPulseCategoryEnum)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[400px]">
                      <p className="text-sm truncate" title={item.signal}>
                        {item.signal}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(item.signalDate)}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}