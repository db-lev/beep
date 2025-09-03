import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ExternalLink } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";

export type LenderData = {
  id: string;
  name: string;
  type: string;
  city: string | null;
  state: string | null;
  logoUrl: string | null;
  website: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

interface LendersDataTableProps {
  data: LenderData[];
}

// Lender type badge component
function LenderTypeBadge({ type }: { type: string }) {
  return (
    <Badge variant="secondary">
      {type}
    </Badge>
  );
}

export function LendersDataTable({ data }: LendersDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [, setLocation] = useLocation();

  const columns: ColumnDef<LenderData>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-lender-name"
        >
          Lender Name
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.logoUrl && (
            <img
              src={row.original.logoUrl}
              alt={`${row.getValue("name")} logo`}
              className="w-8 h-8 rounded-full object-contain bg-gray-50"
            />
          )}
          <div className="font-medium truncate max-w-[180px]" title={row.getValue("name") as string}>{row.getValue("name")}</div>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-type"
        >
          Type
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => (
        <LenderTypeBadge type={row.getValue("type")} />
      ),
    },
    {
      id: "location",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-location"
        >
          Location
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: (row) => {
        // Create sortable value from location fields
        return `${row.city || ''} ${row.state || ''}`.trim();
      },
      cell: ({ row }) => {
        const lender = row.original;

        if (lender.city || lender.state) {
          return (
            <div className="text-sm truncate max-w-[120px]" title={[lender.city, lender.state].filter(Boolean).join(", ")}>
              {[lender.city, lender.state]
                .filter(Boolean)
                .join(", ")}
            </div>
          );
        }

        return <div className="text-sm text-muted-foreground">—</div>;
      },
    },
    {
      accessorKey: "website",
      header: () => (
        <div className="text-xs text-muted-foreground">
          Website
        </div>
      ),
      cell: ({ row }) => {
        const website = row.getValue("website") as string | null;
        if (website) {
          // Extract domain name from URL for display
          const domain = website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
          return (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="truncate max-w-[140px]" title={domain}>{domain}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          );
        }
        return <div className="text-sm text-muted-foreground">—</div>;
      },
    },
    {
      id: "activeDeals",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-active-deals"
        >
          Active Deals
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      accessorFn: () => {
        // This would be populated from deal-lender relationships
        // For now returning a placeholder
        return Math.floor(Math.random() * 5);
      },
      cell: ({ row }) => {
        const count = row.getValue("activeDeals") as number;
        return (
          <div className="text-sm font-medium">
            {count > 0 ? count : "—"}
          </div>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          className="group"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-last-activity"
        >
          Last Activity
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = new Date(row.getValue("updatedAt"));
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        let displayText = "";
        if (diffDays === 0) {
          displayText = "Today";
        } else if (diffDays === 1) {
          displayText = "Yesterday";
        } else if (diffDays < 7) {
          displayText = `${diffDays} days ago`;
        } else if (diffDays < 30) {
          const weeks = Math.floor(diffDays / 7);
          displayText = `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
        } else {
          const months = Math.floor(diffDays / 30);
          displayText = `${months} ${months === 1 ? 'month' : 'months'} ago`;
        }

        return (
          <div className="text-sm text-muted-foreground">
            {displayText}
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

  const handleRowClick = (lenderId: string) => {
    // For now, we'll just log the click
    // Later this could navigate to a lender detail page
  };

  return (
    <div className="w-full">
      <div className="rounded-md border overflow-x-auto">
        <div className="min-w-[600px]">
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
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleRowClick(row.original.id)}
                    data-testid={`lender-row-${row.original.id}`}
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
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}