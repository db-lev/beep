import { useState, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowUpDown, MoreHorizontal, Send, X } from "lucide-react";
import { FolderPendingIcon } from "@/components/ui/folder-pending-icon";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface FileRequest {
  id: string;
  dealId: string;
  requestedBy: string;
  requestedFrom?: string | null;
  requestedFromEmail: string;
  requestedFromName: string;
  documentTypeIds: number[];
  documentTypes?: string[]; // Will be populated from document types lookup
  emailBody?: string | null;
  status: "pending" | "fulfilled" | "cancelled";
  fulfilledFileId?: string | null;
  requestedAt: string | Date;
  fulfilledAt?: string | Date | null;
  dueDate?: string | Date | null;
  requestedByUser?: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

interface FileRequestsTableProps {
  fileRequests: FileRequest[];
  documentTypes: Array<{ id: number; documentType: string }>;
  users: Array<{ id: string; name: string; email: string; avatarUrl?: string }>;
  dealId: string;
}

export function FileRequestsTable({ 
  fileRequests, 
  documentTypes, 
  users, 
  dealId 
}: FileRequestsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Map document type IDs to names
  const enrichedRequests = useMemo(() => {
    return fileRequests.map(request => {
      const requestedByUser = users.find(u => u.id === request.requestedBy);
      const docTypes = request.documentTypeIds
        .map(id => documentTypes.find(dt => dt.id === id)?.documentType)
        .filter(Boolean) as string[];
      
      return {
        ...request,
        requestedByUser,
        documentTypes: docTypes,
      };
    });
  }, [fileRequests, documentTypes, users]);

  // Send Again mutation
  const sendAgainMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await fetch(`/api/file-requests/${requestId}/resend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to resend request");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request sent",
        description: "The file request has been resent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/file-requests`] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to resend the request. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await fetch(`/api/file-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (!response.ok) throw new Error("Failed to cancel request");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request cancelled",
        description: "The file request has been cancelled.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/file-requests`] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel the request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const columns: ColumnDef<typeof enrichedRequests[0]>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-name"
        >
          Request
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => {
        const request = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
              <FolderPendingIcon className="w-8 h-8" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-gray-700 truncate">
                Request to {request.requestedFromName}
              </h3>
              <p className="text-sm text-gray-500 truncate">
                Requested by {request.requestedByUser?.name || "Unknown"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "documentTypes",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-type"
        >
          Type
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => {
        const types = row.original.documentTypes || [];
        const displayTypes = types.slice(0, 2);
        const remainingCount = types.length - displayTypes.length;

        return (
          <div className="flex flex-wrap gap-1">
            {displayTypes.map((type, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {type.length > 20 ? `${type.substring(0, 20)}...` : type}
              </Badge>
            ))}
            {remainingCount > 0 && (
              <Badge variant="outline" className="text-xs">
                +{remainingCount}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "requestedAt",
      header: ({ column }) => (
        <Button
          variant="tableheader"
          size="xs"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-sent"
        >
          Sent At
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = row.original.requestedAt;
        const formattedDate = date instanceof Date 
          ? format(date, "MMM d, yyyy")
          : format(new Date(date), "MMM d, yyyy");
        
        return (
          <div className="text-sm text-gray-700">
            {formattedDate}
          </div>
        );
      },
    },
    {
      accessorKey: "requestedFromEmail",
      header: "Recipient",
      cell: ({ row }) => {
        const request = row.original;
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs">
                {request.requestedFromName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">
                {request.requestedFromName}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {request.requestedFromEmail}
              </div>
            </div>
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
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-status"
        >
          Status
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge 
            variant={
              status === "fulfilled" ? "default" :
              status === "cancelled" ? "destructive" :
              "secondary"
            }
            className="text-xs"
          >
            {status === "fulfilled" ? "Fulfilled" :
             status === "cancelled" ? "Cancelled" :
             "Pending"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const request = row.original;
        
        // Don't show actions for fulfilled or cancelled requests
        if (request.status !== "pending") {
          return null;
        }

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => sendAgainMutation.mutate(request.id)}
                disabled={sendAgainMutation.isPending}
              >
                <Send className="mr-2 h-4 w-4" />
                Send Again
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => cancelMutation.mutate(request.id)}
                disabled={cancelMutation.isPending}
                className="text-destructive"
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: enrichedRequests,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  });

  return (
    <div className="rounded-md border">
      <Table>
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
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No file requests found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}