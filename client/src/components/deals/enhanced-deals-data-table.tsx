import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Building2, MoreHorizontal } from "lucide-react";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserAvatar } from "@/components/ui/user-avatar";
import { DealStatusBadge } from "@/components/deal-status-badge";

export interface DealFullData {
  id: string;
  name: string;
  addressStreet?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  addressZip?: string | null;
  address?: string | null;
  status: string;
  loanAmount?: string | null;
  loanType?: string | null;
  transactionType?: string | null;
  assetType?: string | null;
  sponsorId?: string | null;
  sponsorName?: string | null;
  sponsorCompany?: string | null;
  fileCount: number;
  lastUpdated?: string | Date | null;
  teamMembers?: Array<{
    userId: string;
    name: string;
    avatar?: string | null;
    role: string;
  }>;
  placementCount?: number;
  taskCount?: number;
}

interface EnhancedDealsDataTableProps {
  data: DealFullData[];
}

export function EnhancedDealsDataTable({ data }: EnhancedDealsDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [, setLocation] = useLocation();

  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return "—";
    const num = parseFloat(value);
    if (isNaN(num)) return "—";
    
    // Format as millions
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `$${(num / 1000).toFixed(0)}K`;
    }
    return `$${num.toFixed(0)}`;
  };

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return "—";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { 
      month: "numeric",
      day: "numeric",
      year: "2-digit"
    });
  };

  const getAssetSubhead = (assetType: string | null | undefined) => {
    switch (assetType) {
      case "Multifamily": return "Apartment complex";
      case "Office": return "Commercial office";
      case "Retail": return "Shopping center";
      case "Industrial": return "Warehouse/Industrial";
      case "Hospitality": return "Hotel/Resort";
      case "Senior Housing": return "Assisted living";
      case "Land": return "Development site";
      default: return "Mixed use";
    }
  };

  const formatAddress = (deal: DealFullData) => {
    if (deal.addressStreet) {
      const parts = [deal.addressCity, deal.addressState].filter(Boolean);
      return parts.length > 0 ? parts.join(", ") : "";
    }
    if (deal.address) {
      const parts = deal.address.split(",").map(s => s.trim());
      if (parts.length > 1) {
        return parts.slice(1).join(", ");
      }
    }
    return "";
  };

  const formatLoanAmount = (deal: DealFullData) => {
    return formatCurrency(deal.loanAmount);
  };

  const formatLoanMetadata = (deal: DealFullData) => {
    const type = deal.transactionType || deal.loanType || "";
    return type || "Financing";
  };

  const columns: ColumnDef<DealFullData>[] = [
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
      accessorFn: (row) => row.name,
      cell: ({ row }) => {
        const deal = row.original;
        const address = formatAddress(deal);
        return (
          <div className="max-w-[200px]">
            <div className="font-medium text-foreground truncate" title={deal.name}>
              {deal.name}
            </div>
            {address && (
              <div className="text-sm text-muted-foreground truncate" title={address}>
                {address}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "assetType",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-asset-type"
        >
          Asset
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.assetType || "",
      cell: ({ row }) => {
        const assetType = row.original.assetType;
        if (!assetType) return <span className="text-muted-foreground">—</span>;
        
        return (
          <div>
            <div className="text-sm font-medium">{assetType}</div>
            <div className="text-xs text-muted-foreground">{getAssetSubhead(assetType)}</div>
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
      accessorFn: (row) => formatLoanAmount(row),
      cell: ({ row }) => (
        <div>
          <div className="text-sm font-medium">{formatLoanAmount(row.original)}</div>
          <div className="text-xs text-muted-foreground">{formatLoanMetadata(row.original)}</div>
        </div>
      ),
    },
    {
      id: "sponsor",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-sponsor"
        >
          Sponsor
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => row.sponsorCompany || row.sponsorName || "",
      cell: ({ row }) => {
        const sponsor = row.original.sponsorCompany || row.original.sponsorName;
        if (!sponsor) return <span className="text-muted-foreground">—</span>;
        return (
          <div className="text-sm max-w-[140px] truncate" title={sponsor}>
            {sponsor}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-status"
        >
          Status
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => (
        <DealStatusBadge status={row.getValue("status")} />
      ),
    },
    {
      accessorKey: "lastUpdated",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-launch-date"
        >
          Launch Date
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-sm">
          {formatDate(row.getValue("lastUpdated"))}
        </div>
      ),
    },
    {
      id: "placements",
      header: "Placements",
      accessorFn: (row) => row.placementCount || 0,
      cell: ({ row }) => {
        const count = row.original.placementCount || 0;
        if (count === 0) return <span className="text-muted-foreground">—</span>;
        return (
          <div className="text-sm">
            <div>{count} Total</div>
            <div className="text-xs text-muted-foreground">0 In Review</div>
          </div>
        );
      },
    },
    {
      id: "terms",
      header: "Terms",
      cell: ({ row }) => {
        // TODO: Terms data not yet implemented in database
        return <span className="text-muted-foreground">—</span>;
      },
    },
    {
      id: "tasks",
      header: "Tasks",
      accessorFn: (row) => row.taskCount || 0,
      cell: ({ row }) => {
        const count = row.original.taskCount || 0;
        return (
          <div className="text-sm">
            {count === 0 ? "—" : count}
          </div>
        );
      },
    },
    {
      id: "teamMembers",
      header: "Team Members",
      size: 140,
      minSize: 120,
      maxSize: 180,
      cell: ({ row }) => {
        const members = row.original.teamMembers || [];
        const displayMembers = members.slice(0, 3);
        const remainingCount = members.length - 3;

        if (members.length === 0) {
          return <span className="text-muted-foreground">—</span>;
        }

        return (
          <div className="flex items-center -space-x-1">
            {displayMembers.map((member, index) => (
              <UserAvatar
                key={member.userId}
                name={member.name}
                avatar={member.avatar}
                size="sm"
                className="border-2 border-background"
                data-testid={`team-member-avatar-${member.userId}`}
              />
            ))}
            {remainingCount > 0 && (
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium border-2 border-background">
                +{remainingCount}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        return (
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
                  handleRowClick(row.original.id);
                }}>
                  View Deal
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={(e) => e.stopPropagation()}
                  className="text-destructive"
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
    columnResizeMode: 'onChange',
    state: {
      sorting,
    },
  });

  const handleRowClick = (dealId: string) => {
    setLocation(`/deals/${dealId}`);
  };

  return (
    <div className="px-0 pb-6">
      <div className="w-full overflow-x-auto">
        <Table className="min-w-[980px]">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => {
                  return (
                    <TableHead 
                      key={header.id} 
                      className={
                        index === 0 
                          ? 'bg-background px-4 py-0' 
                          : header.id === 'teamMembers' 
                            ? 'whitespace-nowrap' 
                            : ''
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  onClick={() => handleRowClick(row.original.id)}
                  className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
                  data-testid={`row-deal-${row.original.id}`}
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
                  No deals found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}