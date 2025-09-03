import React, { useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Placement, Lender, LenderContact } from "@shared/schema";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, Search, CloudDownload, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DealNavigationEnhanced } from "@/components/layout/deal-navigation-enhanced";
import { PlacementDetailSheet } from "@/components/placements/PlacementDetailSheet";

interface PlacementWithDetails extends Placement {
  lender: Lender;
  primaryContact?: LenderContact & { firstName?: string; lastName?: string; name?: string };
  modifiedAt?: Date | string | null;
}

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "Unknown";

  let parsedDate: Date;
  if (date instanceof Date) {
    parsedDate = date;
  } else if (typeof date === "string") {
    parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) return "Unknown";
  } else {
    return "Unknown";
  }

  const now = new Date();
  const diffInDays = Math.floor(
    (now.getTime() - parsedDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffInDays === 0) {
    return "Today";
  } else if (diffInDays === 1) {
    return "Yesterday";
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else {
    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
};

// Format status for display (replace underscores with spaces and convert to Title Case)
const formatStatus = (status: string): string => {
  if (!status) return "Unknown";
  return status
    .replace(/_/g, " ")  // Replace underscores with spaces
    .split(" ")          // Split into words
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())  // Title case each word
    .join(" ");          // Join back together
};

const getOutreachColumns = (): ColumnDef<PlacementWithDetails>[] => [
  {
    accessorKey: "lender.name",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-lender"
      >
        Lender
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const placement = row.original;
      return (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
            {placement.lender.squareLogoUrl || placement.lender.logoUrl ? (
              <img
                src={placement.lender.squareLogoUrl || placement.lender.logoUrl || ''}
                alt={`${placement.lender.name} logo`}
                className="w-8 h-8 rounded object-contain bg-gray-50"
              />
            ) : (
              <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                {placement.lender.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className="font-medium truncate hover:text-primary cursor-pointer transition-colors"
              data-testid={`lender-name-${placement.id}`}
              title={placement.lender.name}
            >
              {placement.lender.name}
            </h3>
            <p className="text-sm text-muted-foreground truncate">
              {placement.lender.city && placement.lender.state
                ? `${placement.lender.city}, ${placement.lender.state}`
                : placement.lender.website || "Commercial Lender"}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "primaryContact",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-contact"
      >
        Primary Contact
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const placement = row.original;
      const contact = placement.primaryContact;

      if (!contact) {
        return <span className="text-gray-400 text-sm">--</span>;
      }

      // Handle both name formats
      let firstName = '';
      let lastName = '';
      
      if (contact.firstName && contact.lastName) {
        firstName = contact.firstName;
        lastName = contact.lastName;
      } else if (contact.name) {
        const nameParts = contact.name.split(' ');
        firstName = nameParts[0] || '';
        lastName = nameParts[nameParts.length - 1] || '';
      }

      const initials = `${firstName.charAt(0) || ""}${lastName.charAt(0) || ""}`;

      return (
        <div className="flex items-center space-x-2">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs bg-gray-100">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="text-sm text-gray-700 font-medium">
              {firstName} {lastName}
            </div>
            {contact.title && (
              <div className="text-xs text-gray-500 truncate">
                {contact.title}
              </div>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "modifiedAt",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-modified"
      >
        Last Reply Date
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const modifiedAt = row.original.modifiedAt;
      if (!modifiedAt) {
        return <span className="text-gray-400 text-sm">--</span>;
      }

      return (
        <div className="text-sm text-gray-700">{formatDate(modifiedAt)}</div>
      );
    },
  },
  {
    id: "nextSteps",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-next-steps"
      >
        Next Steps
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: () => <span className="text-gray-400 text-sm">--</span>,
  },
  {
    accessorKey: "description",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-latest-note"
      >
        Latest Note
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const description = row.original.description;
      if (!description) {
        return <span className="text-gray-400 text-sm">--</span>;
      }
      return (
        <div
          className="text-sm text-gray-700 max-w-xs truncate"
          title={description}
        >
          {description.length > 50
            ? `${description.substring(0, 50)}...`
            : description}
        </div>
      );
    },
  },
];

export function OutreachPage() {
  const { id: dealId } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const {
    data: placements = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/deals", dealId, "placements-with-details"],
    queryFn: async () => {
      const response = await fetch(
        `/api/deals/${dealId}/placements-with-details`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch placements");
      }
      return response.json();
    },
    enabled: !!dealId,
  });

  const { data: deal } = useQuery({
    queryKey: ["/api/deals", dealId],
    queryFn: async () => {
      const response = await fetch(`/api/deals/${dealId}`);
      if (!response.ok) throw new Error("Failed to fetch deal");
      return response.json();
    },
    enabled: !!dealId,
  });

  const columns = useMemo(() => getOutreachColumns(), []);

  // Group placements by status
  const groupedPlacements = useMemo(() => {
    const groups: Record<string, PlacementWithDetails[]> = {};
    placements.forEach((placement: PlacementWithDetails) => {
      const status = placement.status || "Unknown";
      if (!groups[status]) {
        groups[status] = [];
      }
      groups[status].push(placement);
    });
    return groups;
  }, [placements]);

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  // Create flattened data for the table with status indicators
  const tableData = useMemo(() => {
    const flatData: (PlacementWithDetails & {
      isStatusHeader?: boolean;
      statusName?: string;
    })[] = [];

    Object.entries(groupedPlacements).forEach(([status, statusPlacements]) => {
      // Add status header row
      flatData.push({
        ...statusPlacements[0], // Use first placement as base
        isStatusHeader: true,
        statusName: status,
        id: `header-${status}`,
      });

      // Add placement rows
      statusPlacements.forEach((placement) => {
        flatData.push(placement);
      });
    });

    return flatData;
  }, [groupedPlacements]);

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
  });

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DealNavigationEnhanced
          dealName={deal?.name}
          dealAddress={deal?.address}
          dealStatus={deal?.status}
          dealId={dealId}
          activeTab="outreach"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-500">Failed to load outreach data</p>
            <p className="text-sm text-gray-400">{(error as Error).message}</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DealNavigationEnhanced
          dealName={deal?.name}
          dealAddress={deal?.address}
          dealStatus={deal?.status}
          dealId={dealId}
          activeTab="outreach"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-500">Loading outreach data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <DealNavigationEnhanced
        dealName={deal?.name}
        dealAddress={deal?.address}
        dealStatus={deal?.status}
        dealId={dealId}
        activeTab="outreach"
      />

      <div>
        {/* Header section with padding - matches Files page exactly */}
        <div className="flex flex-col p-4 sm:flex-row items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search"
                className="pl-10 w-80 h-9"
                data-testid="search-input"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="default">
              Quick Actions
            </Button>
            <Button variant="outline" size="icon">
              <CloudDownload className="h-3 w-3" />
            </Button>
            {placements.some((p: PlacementWithDetails) => p.status?.toLowerCase() === "new") && (
              <Button 
                variant="default" 
                size="default"
                onClick={() => setLocation(`/deals/${dealId}/launch-email`)}
                data-tour="launch-deal-button"
              >
                <Send className="h-3 w-3" />
                Launch Deal
              </Button>
            )}
            <Button 
              variant={placements.some((p: PlacementWithDetails) => p.status === "New") ? "outline" : "default"}
              size="default"
              onClick={() => setLocation(`/deals/${dealId}/setup/lenders`)}
              data-tour="add-lenders-button"
            >
              <Plus className="h-3 w-3" />
              Add Lenders
            </Button>
          </div>
        </div>

        {/* Table section with NO padding - matches Files page exactly */}
        <div>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="h-10">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => {
                  const rowData = row.original as PlacementWithDetails & {
                    isStatusHeader?: boolean;
                    statusName?: string;
                  };

                  // Render status header row
                  if (rowData.isStatusHeader) {
                    return (
                      <TableRow
                        key={row.id}
                        className="bg-blue-50 hover:bg-blue-50"
                      >
                        <TableCell
                          colSpan={columns.length}
                          className="font-medium text-xs text-foreground py-1"
                        >
                          {formatStatus(rowData.statusName!)} (
                          {groupedPlacements[rowData.statusName!]?.length || 0})
                        </TableCell>
                      </TableRow>
                    );
                  }

                  // Render normal placement row with clickable sheet
                  return (
                    <PlacementDetailSheet
                      key={row.id}
                      placement={{
                        ...rowData,
                        lender: rowData.lender,
                        contact: rowData.primaryContact,
                      }}
                    >
                      <TableRow
                        data-state={row.getIsSelected() && "selected"}
                        className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted cursor-pointer"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    </PlacementDetailSheet>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    <div className="flex flex-col gap-4 justify-end items-center text-foreground font-medium">
                      <img
                        src="https://app.lev.com/assets/AddLenders.png"
                        className="w-1/2 m-auto"
                      ></img>
                      No Lenders Added Yet
                      <span className="text-sm text-muted-foreground">
                        You can add lenders from your contact list or explore
                        our recommended lenders.
                      </span>
                    </div>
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