import * as React from "react";
import { useState } from "react";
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
import { ArrowUpDown, ChevronDown, MoreHorizontal, Edit2, Move, Trash2, Download, MessageSquare, CheckSquare, ClipboardList, Paperclip, Sparkles, X, Mail, Lock, Users, Globe, Check, ChevronsUpDown, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FolderFilteredIcon } from "@/components/icons/folder-filtered-icon";
import { FolderBuildingIcon } from "@/components/icons/folder-building-icon";
import { FolderSponsorIcon } from "@/components/icons/folder-sponsor-icon";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DocumentTypeDropdown } from "./document-type-dropdown";
import { FileIconComponent } from "@/components/ui/file-icon";
import { UserAvatar } from "@/components/ui/user-avatar";
import { MoveFileCombobox } from "@/components/dialogs/move-file-combobox";
import { RenameFileDialog } from "@/components/dialogs/rename-file-dialog";
import { FileAccessModal } from "@/components/vault/file-access-modal";
import { mockUsers, getDealById } from "@/lib/mock-data";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { documentTypeEnum } from "@shared/schema";
import { cn } from "@/lib/utils";

// AccessBadge Component
function AccessBadge({ file }: { file: FileData }) {
  if (file.isFolder || file.isCategory || file.isDealFolder || file.isTypeFolder) {
    return <span className="text-muted-foreground text-sm">--</span>;
  }

  const accessConfig = {
    private: { icon: Lock, text: "Private", tooltip: null },
    shared: { icon: Users, text: "Shared", tooltip: "Accessible to deal team members only" },
    invite: { 
      icon: Users, 
      text: `Invite only (${file.invitedUsers?.length || 0})`, 
      tooltip: `Shared with ${file.invitedUsers?.length || 0} specific team member${file.invitedUsers?.length !== 1 ? 's' : ''}` 
    },
  };

  const config = accessConfig[file.teamAccess as keyof typeof accessConfig] || {
    icon: Globe,
    text: "Public",
    tooltip: "Accessible to all company members"
  };

  const { icon: Icon, text, tooltip } = config;
  
  const content = (
    <div className="flex items-center gap-1">
      <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      <span className="text-sm text-foreground">{text}</span>
    </div>
  );

  return tooltip ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-help">{content}</div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : content;
}

// DealBadges Component
function DealBadges({ file, deals }: { file: FileData, deals: any[] }) {
  // Get all deal IDs from either dealIds array or single dealId
  const dealIds = file.dealIds || (file.dealId ? [file.dealId] : []);
  
  if (dealIds.length === 0) {
    return <span className="text-muted-foreground text-sm">--</span>;
  }
  
  const maxBadges = 3;
  const visibleDealIds = dealIds.slice(0, maxBadges);
  const remainingCount = dealIds.length - maxBadges;
  
  return (
    <div className="flex gap-1 flex-wrap max-w-[280px]">
      {visibleDealIds.map((dealId: string) => {
        const deal = deals?.find((d: any) => d.id === dealId);
        const text = deal?.address || deal?.name || 'Unknown Deal';
        const truncated = text.length > 12 ? `${text.substring(0, 12)}...` : text;
        
        return (
          <Badge key={dealId} variant="outline" className="text-xs">
            {truncated}
          </Badge>
        );
      })}
      {remainingCount > 0 && (
        <Badge variant="outline" className="text-xs">
          +{remainingCount}
        </Badge>
      )}
    </div>
  );
}



export type FileData = {
  id: string;
  name: string;
  type: "folder" | "pdf" | "excel" | "property" | "document" | "image" | "lev-memo" | "request";
  folder?: string;
  folderId?: string; // The actual folder ID (not the name)
  uploadedBy?: string;
  lastModified?: Date;
  dealId?: string;
  dealIds?: string[]; // Array of deal IDs for files in multiple deals
  size?: string;
  isCategory?: boolean;
  isDealFolder?: boolean; // Dynamic folder representing a deal
  isFolder?: boolean; // Regular custom folder
  isTypeFolder?: boolean; // Dynamic folder representing a document type
  isSponsorFolder?: boolean; // Dynamic folder representing a sponsor
  sponsorId?: string; // The sponsor ID for sponsor folders
  teamAccess?: "shared" | "private" | "invite";
  invitedUsers?: string[];
  dealName?: string;
  dealNames?: string[]; // Array of deal names for files in multiple deals
  source?: string | null;
  documentType?: string;
  // Email and AI fields
  emailId?: string;
  emailSender?: string;
  emailSenderName?: string;
  isUnread?: boolean;
  aiConfidenceScore?: number;
  aiExtractedContext?: any;
  addedByAI?: boolean;
  aiReason?: string;
  aiConfidence?: number;
  userAction?: string;
  // File content fields
  hasContent?: boolean; // Whether file has stored content
  contentType?: string; // MIME type of stored content
  // Additional optional fields
  isEmpty?: boolean;
  url?: string;
  documentTypeId?: string | number;
};

function formatDate(date: Date | string | null | undefined): string {
  // Handle various date formats and null/undefined cases
  if (!date) {
    return "Unknown";
  }

  let parsedDate: Date;

  if (date instanceof Date) {
    parsedDate = date;
  } else if (typeof date === 'string') {
    parsedDate = new Date(date);
    // Check if the date is invalid
    if (isNaN(parsedDate.getTime())) {
      return "Unknown";
    }
  } else {
    return "Unknown";
  }

  const now = new Date();
  const diffInDays = Math.floor((now.getTime() - parsedDate.getTime()) / (1000 * 60 * 60 * 24));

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
      year: "numeric" 
    });
  }
}


const getFileColumns = (
  onFileClick?: (file: FileData) => void, 
  deals?: any[], 
  users?: any[], 
  currentFolder?: string | null, 
  taskConnections?: Map<string, any[]>, 
  showDealsColumn?: boolean,
  onMoveFile?: (file: FileData) => void,
  onRenameFile?: (file: FileData) => void,
  onManageAccess?: (file: FileData) => void
): ColumnDef<FileData>[] => {
  // Create a local getUserById function using the real users data
  const getUserById = (id: string) => {
    return users?.find(user => user.id === id);
  };

  const getFileSubtext = (file: FileData) => {
    if (file.isCategory || file.isFolder) {
      return file.size; // Shows "X files"
    }
    if (file.source === 'email' && file.emailSender) {
      return `via email from ${file.emailSenderName || file.emailSender}`;
    }
    if (file.source === 'Lev' || file.source === 'Lev AI Generated') {
      const uploader = getUserById(file.uploadedBy || "");
      return uploader ? `Made in Lev by ${uploader.name}` : 'Made in Lev';
    }
    const uploader = getUserById(file.uploadedBy || "");
    return uploader ? `Uploaded by ${uploader.name}` : "Uploaded by Unknown user";
  };

  const baseColumns: ColumnDef<FileData>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-name"
      >
        Name
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const file = row.original;
      return (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 relative">
            {file.isSponsorFolder ? (
              <FolderSponsorIcon className="w-8 h-8" />
            ) : file.isTypeFolder ? (
              <FolderFilteredIcon className="w-8 h-8" />
            ) : file.isDealFolder ? (
              <FolderBuildingIcon className={`w-8 h-8 ${file.isEmpty ? 'opacity-50' : ''}`} />
            ) : (
              <>
                <FileIconComponent 
                  type={file.type} 
                  className="w-8 h-8" 
                  url={file.url || undefined}
                />
                {/* Email attachment indicator */}
                {file.source === 'email' && (
                  <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                    <Paperclip className="w-3 h-3 text-gray-500" />
                  </div>
                )}
                {/* Unread notification dot */}
                {file.isUnread && (
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-500 rounded-full border border-white" />
                )}
              </>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 
              className="font-medium truncate hover:text-primary cursor-pointer transition-colors" 
              onClick={() => onFileClick?.(file)}
              data-testid={`file-name-${file.id}`}
              title={file.name}
            >
              {file.name}
            </h3>
            <p className="text-sm text-muted-foreground truncate">
              {getFileSubtext(file)}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "documentType",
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
      const file = row.original;

      // For folders, don't show document type selector
      if (file.isFolder || file.isCategory || file.isDealFolder || file.isTypeFolder) {
        return <span className="text-gray-400 text-sm">--</span>;
      }

      // Use the new DocumentTypeDropdown component that fetches from API
      return (
        <DocumentTypeDropdown
          fileId={file.id}
          currentTypeId={typeof file.documentTypeId === 'string' ? parseInt(file.documentTypeId, 10) : file.documentTypeId}
          currentTypeName={file.documentType}
          dealId={file.dealId}
        />
      );
    },
  },
  {
    accessorKey: "lastModified",
    header: ({ column }) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-modified"
      >
        Modified
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }) => {
      const file = row.original;
      const uploader = getUserById(file.uploadedBy || "");

      return (
        <div className="text-sm text-gray-700">
          {formatDate(file.lastModified || new Date())}
        </div>
      );
    },
  },
  // Team Access column
  {
    accessorKey: "teamAccess",
    header: ({ column }: any) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-access"
      >
        Access
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }: any) => <AccessBadge file={row.original} />
  },
  // Activity column (unified for all views) - COMMENTED OUT FOR NOW, TO BE BROUGHT BACK LATER
  /* {
    accessorKey: "activity",
    header: ({ column }: any) => (
      <Button
        variant="tableheader"
        size="xs"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        data-testid="sort-activity"
      >
        Activity
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </Button>
    ),
    cell: ({ row }: any) => {
      const file = row.original;

      // Get task count - for real files, use fetched data; for categories, calculate aggregate
      let taskCount = 0;
      if (file.isCategory) {
        // For category folders, this would require additional logic to aggregate from all files
        // For now, we'll show 0 for category folders since they represent containers
        taskCount = 0;
      } else {
        // For real files, use the fetched task connections
        const fileTasks = taskConnections?.get(file.id) || [];
        taskCount = fileTasks.length;
      }

      return (
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <ClipboardList className="w-4 h-4" />
            <span>{taskCount}</span>
          </div>
        </div>
      );
    },
  }, */
  // Conditionally show Deals column based on context (not folder level)
  ...(showDealsColumn !== false ? [
    {
      accessorKey: "deals",
      header: ({ column }: any) => (
        <Button
          variant="tableheader"
          size="xs"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          data-testid="sort-deals"
          className="max-w-[280px]"
        >
          Deals
          <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
        </Button>
      ),
      cell: ({ row }: any) => <DealBadges file={row.original} deals={deals || []} />,
      size: 280,
    }
  ] : []),
  // AI column - shows AI recommendations and insights (always visible)
  {
    accessorKey: "ai",
      header: ({ column }: any) => (
        <span></span>
      ),
      cell: ({ row }: any) => {
        const file = row.original;

        // Only show AI indicator if file was added by AI
        if (!file.addedByAI) {
          return null;
        }

        return (
          <div className="flex items-center">
            <div className="inline-flex rounded-md shadow-sm">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 py-0 rounded-r-none border-r-0 bg-purple-50 hover:bg-purple-100 text-purple-700 hover:text-purple-700 "
                    >
                      <Sparkles className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">AI Recommendation</p>
                      <p className="text-xs text-gray-600">
                        {file.aiReason || 'AI identified this file as relevant to this deal'}
                      </p>
                      {file.aiConfidence && (
                        <p className="text-xs text-gray-500">
                          Confidence: {Math.round(file.aiConfidence * 100)}%
                        </p>
                      )}
                      {file.aiExtractedContext && (
                        <div className="text-xs text-gray-500 pt-1 border-t">
                          {file.aiExtractedContext.keyTerms && (
                            <p>Key terms: {file.aiExtractedContext.keyTerms.join(', ')}</p>
                          )}
                          {file.aiExtractedContext.entities && (
                            <p>Entities: {file.aiExtractedContext.entities.join(', ')}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Remove button that appears on row hover */}
              {file.userAction === 'pending' && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2 py-0 bg-purple-50 hover:bg-red-100 text-red-600 hover:text-red-600 rounded-l-none border-l border-purple-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Handle remove AI assignment
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>
        );
      },
    },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const file = row.original;

      return (
        <>
          <div className="flex items-center justify-end space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-menu-${file.id}`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem 
                  data-testid={`menu-manage-access-${file.id}`}
                  disabled={file.isCategory || file.isDealFolder || file.isFolder}
                  onSelect={() => onManageAccess?.(file)}
                >
                  <Users className="w-4 h-4" />
                  Manage Access
                </DropdownMenuItem>
                <DropdownMenuItem 
                  data-testid={`menu-rename-${file.id}`}
                  disabled={file.isCategory || file.isDealFolder || file.isFolder}
                  onSelect={() => onRenameFile?.(file)}
                >
                  <Edit2 className="w-4 h-4" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem 
                  data-testid={`menu-move-${file.id}`}
                  disabled={file.isCategory || file.isDealFolder || file.isFolder}
                  onSelect={() => onMoveFile?.(file)}
                >
                  <Move className="w-4 h-4" />
                  Move
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  data-testid={`menu-delete-${file.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      );
    },
  },
];

  return baseColumns;
};

interface FilesDataTableProps {
  data: FileData[];
  onFileClick?: (file: FileData) => void;
  deals?: any[];
  users?: any[];
  currentFolder?: string | null;
  showDealsColumn?: boolean; // New prop to control Deals column visibility
}

export function FilesDataTable({ data, onFileClick, deals, users, currentFolder, showDealsColumn = true }: FilesDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [selectedFileForMove, setSelectedFileForMove] = React.useState<FileData | null>(null);
  const [selectedFileForRename, setSelectedFileForRename] = React.useState<FileData | null>(null);
  const [selectedFileForAccess, setSelectedFileForAccess] = React.useState<FileData | null>(null);

  // Fetch task connections for all files - parallelize requests for performance
  const { data: taskConnections = new Map() } = useQuery({
    queryKey: ["/api/files", "task-connections", currentFolder],
    queryFn: async () => {
      const connections = new Map<string, any[]>();

      // Create all fetch promises at once (parallel execution)
      const promises = data.map(async (file) => {
        // For category folders (synthetic IDs), skip individual file lookup
        if (file.isCategory) {
          return { fileId: file.id, tasks: [] };
        }

        try {
          const response = await fetch(`/api/files/${file.id}/tasks`);
          if (response.ok) {
            const tasks = await response.json();
            return { fileId: file.id, tasks };
          }
          return { fileId: file.id, tasks: [] };
        } catch (error) {
          return { fileId: file.id, tasks: [] };
        }
      });

      // Wait for all requests to complete in parallel
      const results = await Promise.all(promises);

      // Populate the connections map with results
      results.forEach(({ fileId, tasks }) => {
        connections.set(fileId, tasks);
      });

      return connections;
    },
    enabled: false, // Disable task fetching for now - not critical for file display
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to reduce re-fetching
  });

  const handleMoveFile = (file: FileData) => {
    if (!file.isCategory && !file.isDealFolder && !file.isFolder) {
      setSelectedFileForMove(file);
    }
  };

  const handleRenameFile = (file: FileData) => {
    if (!file.isCategory && !file.isDealFolder && !file.isFolder) {
      setSelectedFileForRename(file);
    }
  };

  const handleManageAccess = (file: FileData) => {
    if (!file.isCategory && !file.isDealFolder && !file.isFolder) {
      setSelectedFileForAccess(file);
    }
  };

  const columns = getFileColumns(onFileClick, deals, users, currentFolder, taskConnections, showDealsColumn, handleMoveFile, handleRenameFile, handleManageAccess);

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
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
                    className="group hover:bg-tan-25 transition-colors"
                    data-testid={`file-row-${row.original.id}`}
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
                    No files found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Move File Combobox - Portal rendered */}
      {selectedFileForMove && (
        <MoveFileCombobox
          fileId={selectedFileForMove.id}
          fileName={selectedFileForMove.name}
          currentFolderId={selectedFileForMove.folderId || selectedFileForMove.folder}
          dealId={selectedFileForMove.dealId}
          onSuccess={() => setSelectedFileForMove(null)}
          onClose={() => setSelectedFileForMove(null)}
        />
      )}

      {/* Rename File Dialog */}
      {selectedFileForRename && (
        <RenameFileDialog
          isOpen={!!selectedFileForRename}
          onClose={() => setSelectedFileForRename(null)}
          fileId={selectedFileForRename.id}
          currentName={selectedFileForRename.name}
          dealId={selectedFileForRename.dealId}
        />
      )}

      {/* Manage Access Modal */}
      {selectedFileForAccess && (
        <FileAccessModal
          isOpen={!!selectedFileForAccess}
          onClose={() => setSelectedFileForAccess(null)}
          fileId={selectedFileForAccess.id}
          fileName={selectedFileForAccess.name}
          dealId={selectedFileForAccess.dealId}
          currentAccess={selectedFileForAccess.teamAccess || 'public'}
        />
      )}
    </div>
  );
}