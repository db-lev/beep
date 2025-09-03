import { ArrowUpDown, Building2, MoreHorizontal } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { EnhancedLender } from "@shared/schema";

interface LendersTableProps {
  lenders: EnhancedLender[];
  loading: boolean;
  onLenderClick: (lender: EnhancedLender) => void;
  hasActiveFilters?: boolean;
  activeFilters?: {
    location: string[];
    assetType: string[];
    lenderType: string[];
  };
}

export function LendersTable({
  lenders,
  loading,
  onLenderClick,
  hasActiveFilters = false,
  activeFilters,
}: LendersTableProps) {
  
  const getLenderName = (lender: EnhancedLender): string => {
    return lender.name || 'Unknown Lender';
  };
  
  const getLenderLocation = (lender: EnhancedLender): string => {
    if (lender.headquarterCity && lender.headquarterState) {
      return `${lender.headquarterCity}, ${lender.headquarterState}`;
    }
    return '';
  };
  
  const getLenderLogo = (lender: EnhancedLender): string | null => {
    return lender.squareLogoUrl || lender.logoUrl || null;
  };
  
  const getLenderTypes = (lender: EnhancedLender): string[] => {
    return lender.types || [];
  };

  const humanReadable = (type: string): string => {
    // Convert database type to human readable format
    const typeMap: Record<string, string> = {
      'community_bank': 'Community Bank',
      'credit_union': 'Credit Union',
      'investment_bank': 'Investment Bank',
      'private_lender': 'Private Lender',
      'life_insurance': 'Life Insurance',
      'regional_bank': 'Regional Bank',
      'national_bank': 'National Bank',
    };
    return typeMap[type] || type.charAt(0).toUpperCase() + type.slice(1);
  };
  
  if (loading) {
    return (
      <div className="px-0 pb-6">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[980px]">
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="tableheader" size="xs" className="group">
                    Lender
                    <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="tableheader" size="xs" className="group">
                    Location
                    <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="tableheader" size="xs" className="group">
                    Type
                    <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                  </Button>
                </TableHead>
                {hasActiveFilters && (activeFilters?.location?.length || 0) > 0 && (
                  <TableHead>
                    <Button variant="tableheader" size="xs" className="group">
                      Program Location
                      <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                    </Button>
                  </TableHead>
                )}
                {hasActiveFilters && (activeFilters?.assetType?.length || 0) > 0 && (
                  <TableHead>
                    <Button variant="tableheader" size="xs" className="group">
                      Asset Type
                      <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                    </Button>
                  </TableHead>
                )}
                {hasActiveFilters && (activeFilters?.location.length > 0 || activeFilters?.assetType.length > 0) && (
                  <TableHead>
                    <Button variant="tableheader" size="xs" className="group">
                      Loan Amount
                      <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                    </Button>
                  </TableHead>
                )}
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 8 }).map((_, index) => (
                <TableRow key={index} className="group hover:bg-tan-25 transition-colors border-b border-gray-200">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  {hasActiveFilters && (activeFilters?.location?.length || 0) > 0 && (
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  )}
                  {hasActiveFilters && (activeFilters?.assetType?.length || 0) > 0 && (
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  )}
                  {hasActiveFilters && (activeFilters?.location.length > 0 || activeFilters?.assetType.length > 0) && (
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  )}
                  <TableCell>
                    <Skeleton className="h-8 w-8 rounded" />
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
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Lender
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Location
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Type
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lenders.map((lender) => {
              const types = getLenderTypes(lender);
              const primaryType = types[0] || 'Lender';
              
              return (
                <TableRow 
                  key={lender.id}
                  className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
                  onClick={() => onLenderClick(lender)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8 rounded">
                        <AvatarImage src={getLenderLogo(lender) || undefined} />
                        <AvatarFallback className="rounded bg-muted">
                          {getLenderLogo(lender) ? (
                            <img src={getLenderLogo(lender)!} alt="" className="h-full w-full object-cover rounded" />
                          ) : (
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium truncate max-w-[200px]" title={getLenderName(lender)}>
                          {getLenderName(lender)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm truncate max-w-[180px]" title={getLenderLocation(lender) || '-'}>
                      {getLenderLocation(lender) || '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="default">
                        {humanReadable(primaryType)}
                      </Badge>
                      {types.slice(1, 3).map((type) => (
                        <Badge key={type} variant="outline" className="text-xs">
                          {humanReadable(type)}
                        </Badge>
                      ))}
                      {types.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{types.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  {hasActiveFilters && (activeFilters?.location?.length || 0) > 0 && (
                    <TableCell>
                      <span className="text-sm">
                        {lender.programDetails?.filteredStates.join(', ') || '—'}
                      </span>
                    </TableCell>
                  )}
                  {hasActiveFilters && (activeFilters?.assetType?.length || 0) > 0 && (
                    <TableCell>
                      <span className="text-sm">
                        {lender.programDetails?.filteredAssetTypes.join(', ') || '—'}
                      </span>
                    </TableCell>
                  )}
                  {hasActiveFilters && (activeFilters?.location.length > 0 || activeFilters?.assetType.length > 0) && (
                    <TableCell>
                      <span className="text-sm">
                        {lender.programDetails?.loanAmountRange?.min && lender.programDetails?.loanAmountRange?.max
                          ? `$${Number(lender.programDetails.loanAmountRange.min).toLocaleString()} - $${Number(lender.programDetails.loanAmountRange.max).toLocaleString()}`
                          : lender.programDetails?.loanAmountRange?.min
                          ? `$${Number(lender.programDetails.loanAmountRange.min).toLocaleString()}+`
                          : lender.programDetails?.loanAmountRange?.max
                          ? `Up to $${Number(lender.programDetails.loanAmountRange.max).toLocaleString()}`
                          : '—'
                        }
                      </span>
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="flex items-center justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            onLenderClick(lender);
                          }}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            Contact
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            Add to Deal
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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