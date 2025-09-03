import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DealStatusBadge, DealStatus } from "@/components/deal-status-badge";

export type DealData = {
  id: string;
  name: string;
  addressStreet?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  addressZip?: string | null;
  address?: string | null;
  status: string;
  fileCount: number | null;
  lastUpdated?: string | Date | null;
};

interface DealsDataTableProps {
  data: DealData[];
}

export function DealsDataTable({ data }: DealsDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [, setLocation] = useLocation();

  const columns: ColumnDef<DealData>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-deal-name"
        >
          Deal Name
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      id: "address",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-address"
        >
          Address
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => {
        // Create sortable value from address fields
        if (row.addressStreet) {
          return `${row.addressStreet} ${row.addressCity || ''} ${row.addressState || ''} ${row.addressZip || ''}`;
        }
        return row.address || '';
      },
      cell: ({ row }) => {
        const deal = row.original;
        
        // If we have structured address data, display it nicely
        if (deal.addressStreet) {
          return (
            <div className="space-y-0.5">
              <div className="text-sm">{deal.addressStreet}</div>
              {(deal.addressCity || deal.addressState || deal.addressZip) && (
                <div className="text-sm text-muted-foreground">
                  {[deal.addressCity, deal.addressState, deal.addressZip]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
            </div>
          );
        }
        
        // Otherwise use the combined address field if available
        if (deal.address) {
          // Try to split it intelligently
          const parts = deal.address.split(",").map(s => s.trim());
          if (parts.length > 1) {
            return (
              <div className="space-y-0.5">
                <div className="text-sm">{parts[0]}</div>
                <div className="text-sm text-muted-foreground">
                  {parts.slice(1).join(", ")}
                </div>
              </div>
            );
          }
          return <div className="text-sm">{deal.address}</div>;
        }
        
        return <div className="text-sm text-muted-foreground">No address</div>;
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

  const handleRowClick = (dealId: string) => {
    setLocation(`/deals/${dealId}`);
  };

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header, index) => {
                return (
                  <TableHead key={header.id}>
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
                className="group hover:bg-tan-25 transition-colors cursor-pointer"
                data-testid={`row-deal-${row.original.id}`}
              >
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell key={cell.id}>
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
  );
}