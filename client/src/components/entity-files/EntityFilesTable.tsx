import React from "react";
import { useQuery } from "@tanstack/react-query";
import { File as FileType } from "@shared/schema";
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
import { FileText, Download, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { FileIconComponent } from "@/components/ui/file-icon";

interface EntityFilesTableProps {
  entityType: "lender" | "sponsor";
  entityId: string;
  entityName?: string;
}

// Extended File type to include document type name
interface FileWithDocType extends FileType {
  documentType?: string | null;
}

export function EntityFilesTable({ entityType, entityId, entityName }: EntityFilesTableProps) {
  // Fetch files for the entity
  const { data: files = [], isLoading, error } = useQuery<FileWithDocType[]>({
    queryKey: [`/api/${entityType}s/${entityId}/files`],
    queryFn: async () => {
      const response = await fetch(`/api/${entityType}s/${entityId}/files`);
      if (!response.ok) throw new Error(`Failed to fetch ${entityType} files`);
      return response.json();
    },
    refetchInterval: false,
    staleTime: 0,  // Force fresh data
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium">Files</h3>
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-sm text-destructive">
          Error loading files. Please try again.
        </div>
      </div>
    );
  }

  return (
    <div className="px-0">

      {/* Table */}
      {files.length === 0 ? (
        <div className="p-6 text-center">
          <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No files associated with this {entityType} yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Files will appear here when they're linked to this {entityType}
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-b">
              <TableHead>Name</TableHead>
              <TableHead>Document Type</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Uploaded</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <FileIconComponent type={file.type} className="w-6 h-6" />
                    <span className="font-medium text-sm truncate max-w-[200px]" title={file.name}>{file.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {file.documentType ? (
                    <Badge variant="secondary" className="text-xs">
                      {file.documentType}
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-sm">
                  {formatFileSize(file.size || 0)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {file.createdAt ? formatDistanceToNow(new Date(file.createdAt), { addSuffix: true }) : '-'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remove Link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}