import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Building2, Home, Factory, Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export type RecentTermData = {
  id: number;
  insertedAt: string | Date;
  updatedAt: string | Date;
  borrowerId?: number | null;
  dealId?: string | null;
  lenderId?: string | null;
  placementId?: string | null;
  visibility?: string | null;
  amortization?: number | null;
  baseRate?: string | null;
  documentId?: number | null;
  exitFee?: number | string | null;
  extensionFee?: number | string | null;
  floor?: number | string | null;
  floorType?: string | null;
  initialFunding?: number | null;
  ioPeriod?: number | null;
  irDetails?: string | null;
  maxLtc?: number | null;
  maxLtv?: number | null;
  minDebtYield?: number | null;
  minDscr?: number | null;
  notes?: string | null;
  originationFee?: number | string | null;
  prepaymentPenalty?: string | null;
  prepaymentPenaltyDetails?: string | null;
  quoteTitle?: string | null;
  quoteType?: string | null;
  recourse?: string | null;
  secondaryBaseRate?: string | null;
  secondaryFloor?: number | string | null;
  secondaryFloorType?: string | null;
  term?: number | null;
  termSheetUrl?: string | null;
  totalRate?: number | string | null;
  baseRateValue?: number | string | null;
  updatedById?: number | null;
  createdById?: number | null;
  rateType?: string | null;
  recourseType?: string | null;
  effectiveSpread?: number | string | null;
  propertyType?: string | null;
  loanType?: string | null;
  whenIssued?: string | null;
};

interface RecentTermsTableProps {
  data: RecentTermData[];
  isLoading?: boolean;
}

function getPropertyIcon(propertyType?: string | null) {
  switch (propertyType?.toLowerCase()) {
    case 'industrial':
      return Factory;
    case 'office':
      return Building2;
    case 'retail':
      return Store;
    case 'multifamily':
    case 'residential':
      return Home;
    default:
      return Building2;
  }
}

function formatLoanType(loanType?: string | null, quoteType?: string | null) {
  if (loanType) {
    return loanType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
  if (quoteType) {
    return quoteType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
  return 'Term Sheet';
}

function formatRecourse(recourse?: string | null, recourseType?: string | null) {
  if (recourse === 'personal_recourse' || recourseType === 'full') return 'Full';
  if (recourse === 'non_recourse' || recourseType === null) return 'Non-Recourse';
  if (recourse === 'fund_corporate_recourse') return 'Corporate';
  if (recourse) {
    return recourse.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
  return 'Non-Recourse';
}

function formatLenderType(rateType?: string | null) {
  switch (rateType?.toLowerCase()) {
    case 'fixed':
      return 'Fixed Rate';
    case 'floating':
      return 'Floating Rate';
    default:
      return 'Bank';
  }
}

function formatRateDetails(term: RecentTermData) {
  const parts = [];
  
  if (term.totalRate) {
    parts.push(`${term.totalRate}%`);
  }
  
  if (term.rateType === 'fixed') {
    parts.push('Fixed');
  } else if (term.rateType === 'floating') {
    if (term.baseRate && term.effectiveSpread) {
      parts.push(`${term.effectiveSpread}% + ${term.baseRate.replace(/_/g, ' ').toUpperCase()}`);
    } else if (term.effectiveSpread) {
      parts.push(`${term.effectiveSpread}% Floating`);
    } else {
      parts.push('Floating');
    }
  }
  
  if (term.floor) {
    parts.push(`Floor: ${term.floor}%`);
  }
  
  return parts.join(' • ');
}

export function RecentTermsTable({ data, isLoading }: RecentTermsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns: ColumnDef<RecentTermData>[] = [
    {
      id: "property",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-property"
        >
          Property
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.propertyType || '',
      cell: ({ row }) => {
        const term = row.original;
        const PropertyIcon = getPropertyIcon(term.propertyType);
        
        return (
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <PropertyIcon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-medium">
                {term.propertyType ? formatLoanType(term.propertyType) : 'Commercial'}
              </div>
              <div className="text-xs text-muted-foreground">
                Location TBD
              </div>
            </div>
          </div>
        );
      },
    },
    {
      id: "loanRequest",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-loan-request"
        >
          Loan Request
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.initialFunding || 0,
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="space-y-0.5">
            <div className="text-sm font-medium">
              {term.initialFunding ? formatCurrency(term.initialFunding) : 'TBD'}
            </div>
            <div className="text-xs text-muted-foreground">
              {formatLoanType(term.loanType, term.quoteType)}
            </div>
          </div>
        );
      },
    },
    {
      id: "ltv",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-ltv"
        >
          LTV/LTC
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.maxLtv || row.maxLtc || 0,
      cell: ({ row }) => {
        const term = row.original;
        const ltv = term.maxLtv || term.maxLtc;
        
        return (
          <div className="text-sm">
            {ltv ? `${ltv}%` : '—'}
          </div>
        );
      },
    },
    {
      id: "term",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-term"
        >
          Term/Maturity
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.term || 0,
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="space-y-0.5">
            <div className="text-sm font-medium">
              {term.term ? `${Math.round(term.term / 12)} years` : '—'}
            </div>
            {term.amortization && (
              <div className="text-xs text-muted-foreground">
                {Math.round(term.amortization / 12)} years
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "io",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-io"
        >
          IO
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.ioPeriod || 0,
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="text-sm">
            {term.ioPeriod ? `${term.ioPeriod} years` : '—'}
          </div>
        );
      },
    },
    {
      id: "recourse",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-recourse"
        >
          Recourse
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => formatRecourse(row.recourse, row.recourseType),
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="text-sm">
            {formatRecourse(term.recourse, term.recourseType)}
          </div>
        );
      },
    },
    {
      id: "lenderType",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-lender-type"
        >
          Lender Type
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => formatLenderType(row.rateType),
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="text-sm">
            {formatLenderType(term.rateType)}
          </div>
        );
      },
    },
    {
      id: "rate",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-rate"
        >
          Rate
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.totalRate || 0,
      cell: ({ row }) => {
        const term = row.original;
        const rateDetails = formatRateDetails(term);
        
        return (
          <div className="space-y-0.5">
            <div className="text-sm font-medium">
              {term.totalRate ? `${term.totalRate}%` : '—'}
            </div>
            {rateDetails !== (term.totalRate ? `${term.totalRate}%` : '—') && (
              <div className="text-xs text-muted-foreground">
                {rateDetails.replace(/^[\d.]+%\s*•?\s*/, '')}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "whenIssued",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-when-issued"
        >
          When Issued
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.whenIssued || row.insertedAt,
      cell: ({ row }) => {
        const term = row.original;
        
        return (
          <div className="text-sm">
            {term.whenIssued || new Date(term.insertedAt).toLocaleDateString()}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  });

  if (isLoading) {
    return (
      <div className="px-0 pb-6">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[980px]">
            <TableHeader>
              <TableRow>
                {columns.map((_, index) => (
                  <TableHead key={index}>
                    <Skeleton className="h-4 w-20" />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 10 }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((_, colIndex) => (
                    <TableCell key={colIndex}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  ))}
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
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
                  data-testid={`recent-term-row-${row.original.id}`}
                >
                  {row.getVisibleCells().map((cell, index) => (
                    <TableCell 
                      key={cell.id}
                      className={index === 0 ? 'bg-background group-hover:bg-tan-25 px-4 py-3' : ''}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No recent terms available.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}