import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';
import { DealStatusBadge } from '@/components/deal-status-badge';
import type { Deal } from '@shared/schema';

interface LenderDealsContentProps {
  lenderId: string;
}

export function LenderDealsContent({ lenderId }: LenderDealsContentProps) {
  const [, setLocation] = useLocation();
  const { data: deals, isLoading, error } = useQuery<Deal[]>({
    queryKey: [`/api/lenders/${lenderId}/deals`],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-destructive">Failed to load deals</p>
      </div>
    );
  }

  if (!deals || deals.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground">No deals found for this lender</p>
        <p className="text-xs text-muted-foreground mt-1">Deals will appear here once placements are made</p>
      </div>
    );
  }

  const handleRowClick = (dealId: string) => {
    setLocation(`/deals/${dealId}`);
  };

  return (
    <div className="px-0 pb-6 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deal Name</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Loan Amount</TableHead>
            <TableHead>Asset Type</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow 
              key={deal.id}
              onClick={() => handleRowClick(deal.id)}
              className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
            >
              <TableCell className="font-medium">
                {deal.name}
              </TableCell>
              <TableCell>
                <div className="space-y-0.5">
                  {deal.addressStreet && (
                    <div className="text-sm">{deal.addressStreet}</div>
                  )}
                  {(deal.addressCity || deal.addressState || deal.addressZip) && (
                    <div className="text-sm text-muted-foreground">
                      {[deal.addressCity, deal.addressState, deal.addressZip]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  )}
                  {!deal.addressStreet && !deal.addressCity && !deal.addressState && (
                    <div className="text-sm text-muted-foreground">No address</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <DealStatusBadge status={deal.status} />
              </TableCell>
              <TableCell className="text-right">
                {deal.loanAmount ? formatCurrency(Number(deal.loanAmount)) : 'N/A'}
              </TableCell>
              <TableCell className="text-sm">
                {deal.assetType || '-'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}