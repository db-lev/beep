import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { File, User, Deal } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Share,
  Info,
  Download,
  Edit2,
  Move,
  Trash2,
  MoreHorizontal,
  Building,
  CheckSquare,
  Maximize2,
  FileText,
  Eye,
} from "lucide-react";
import { FileIconComponent } from "@/components/ui/file-icon";
import { getDisplayType } from "@/lib/file-utils";

export function FilePage() {
  const { fileId } = useParams();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"preview" | "activity">("preview");

  // Fetch file data
  const { data: files = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ['/api/files'],
  });

  // Fetch users for collaborator info
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Fetch deals for the add to deal popover
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
  });

  // Fetch tasks associated with this file
  const { data: fileTasks = [] } = useQuery({
    queryKey: [`/api/files/${fileId}/tasks`],
    enabled: !!fileId,
  });

  // Find the current file
  const file = files.find(f => f.id === fileId);

  // Find uploader
  const uploader = file ? users.find(u => u.id === file.uploadedBy) : null;

  // Get collaborators based on team access
  const collaborators = file?.teamAccess === "invite" && file?.invitedUsers
    ? users.filter(u => file.invitedUsers?.includes(u.id))
    : [];

  const handleBack = () => {
    // Navigate back to the previous page or default to storage
    window.history.back();
  };

  const renderFilePreview = () => {
    if (!file) return null;

    // For different file types, we'd render different previews
    // For now, we'll show a placeholder
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-white rounded-lg p-8">
        <FileIconComponent 
          type={getDisplayType(file.type)} 
          className="w-16 h-16 mb-4" 
        />
        <h3 className="text-lg font-medium mb-2">{file.name}</h3>
        <p className="text-sm text-muted-foreground mb-4">
          {file.type.toUpperCase()} • {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Unknown size'}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            Open in Viewer
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </div>
    );
  };

  const renderActivityFeed = () => {
    // Placeholder for activity feed
    return (
      <div className="space-y-4">
        <div className="text-center py-8 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No activity yet</p>
        </div>
      </div>
    );
  };

  if (filesLoading) {
    return (
      <div className="flex flex-col h-screen bg-tan-25">
        <div className="bg-white border-b">
          <div className="px-6 py-4">
            <Skeleton className="h-8 w-64" />
          </div>
        </div>
        <div className="flex-1 p-6">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <FileText className="w-16 h-16 mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold mb-2">File not found</h2>
        <p className="text-muted-foreground mb-4">The file you're looking for doesn't exist.</p>
        <Button onClick={handleBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-tan-25">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-2 md:px-4 py-2">
          <div className="flex items-start justify-between">
            {/* Left side - Back button and file info */}
            <div className="flex items-start gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="text-gray-500 hover:text-gray-700"
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  {file.name}
                </h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  <span>
                    Uploaded {file.lastModified
                      ? new Date(file.lastModified).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )
                      : ""}
                  </span>
                  <div className="flex items-center gap-1">
                    <Building className="w-3 h-3" />
                    <span>
                      {fileTasks.length > 0 ? fileTasks.length : "0"} Task{fileTasks.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {file.documentType && (
                    <Badge variant="secondary">
                      {file.documentType}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Right side - Actions */}
            <div className="flex items-center gap-2">
              {/* Collaborator avatars */}
              <div className="flex -space-x-1 mr-2">
                {collaborators.slice(0, 3).map((user) => (
                  <UserAvatar
                    key={user.id}
                    name={user.name}
                    avatar={user.avatar}
                    size="sm"
                    className="border-2 border-white"
                  />
                ))}
                {collaborators.length > 3 && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs text-gray-600">
                    +{collaborators.length - 3}
                  </div>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                data-testid="share-file-button"
              >
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="file-details-popover"
                  >
                    <Info className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96">
                  <div className="space-y-4">
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">File Type</span>
                        <span className="font-medium">{file.type.toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Document Type</span>
                        <span className="font-medium">{file.documentType || "Not specified"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uploaded By</span>
                        <span className="font-medium">{uploader?.name || "Unknown"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created Date</span>
                        <span className="font-medium">
                          {file.lastModified
                            ? new Date(file.lastModified).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })
                            : "Unknown"}
                        </span>
                      </div>
                    </div>

                    {/* Tasks Section */}
                    <div className="border-t pt-3">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Connected Tasks</span>
                        <span className="text-sm font-medium">
                          {Array.isArray(fileTasks) ? fileTasks.length : 0} tasks
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(fileTasks) && fileTasks.length > 0 ? (
                          fileTasks.slice(0, 3).map((task: any) => (
                            <Badge
                              key={task.id}
                              variant="outline"
                              className="text-xs"
                            >
                              <CheckSquare className="w-3 h-3 text-blue-600 mr-1" />
                              {task.title.length > 20
                                ? `${task.title.substring(0, 20)}...`
                                : task.title}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No tasks connected
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="file-actions-menu"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Move className="w-4 h-4 mr-2" />
                    Move
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Tabs Section - Now with proper Tabs component */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "preview" | "activity")} className="flex-1 flex flex-col">
          <div className="px-6 py-2 border-t">
            <div className="flex items-center justify-between">
              <TabsList variant="underline">
                <TabsTrigger value="preview" data-testid="preview-tab">
                  Preview
                </TabsTrigger>
                <TabsTrigger value="activity" data-testid="activity-tab">
                  Activity
                </TabsTrigger>
              </TabsList>
              
              {/* Add to Deal button */}
              <Button variant="outline" size="sm">
                <Building className="w-4 h-4 mr-2" />
                Add to Deal
              </Button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6">
            <TabsContent value="preview" className="h-full mt-0">
              {renderFilePreview()}
            </TabsContent>
            <TabsContent value="activity" className="mt-0">
              {renderActivityFeed()}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}