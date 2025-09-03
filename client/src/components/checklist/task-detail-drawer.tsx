import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { CalendarIcon, MessageSquare, Paperclip, Clock, User, Tag, MoreHorizontal, Trash2, Archive, ListTree, Plus, Circle, Edit2, Share, MessageSquareText, X, Expand, ListEnd, GripVertical, FileText, Maximize2, Download, ArrowRightToLine } from "lucide-react";
import { CreateSubtaskDialog } from "./create-subtask-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import type { Task, User as UserType, TaskComment, TaskSection, TaskAttachment, File } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { StatusBadge, STATUS_CONFIG } from "@/components/ui/status-badge";
import { DndContext, closestCenter, DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface TaskDetailDrawerProps {
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubtaskClick?: (subtaskId: string) => void;
}

// Convert STATUS_CONFIG to options array for the select dropdown
const statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
  value,
  label: config.label
}));

// Sortable subtask row component
interface SortableSubtaskRowProps {
  subtask: Task;
  onSubtaskClick?: (subtaskId: string) => void;
  onDelete: (subtaskId: string) => void;
}

function SortableSubtaskRow({ subtask, onSubtaskClick, onDelete }: SortableSubtaskRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subtask.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className="group hover:bg-tan-25 cursor-pointer"
      onClick={() => onSubtaskClick?.(subtask.id)}
      data-testid={`subtask-row-${subtask.id}`}
    >
      {/* Drag Handle */}
      <TableCell className="p-2 w-8">
        <div 
          className="cursor-grab transition-colors"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-gray-200 group-hover:text-muted-foreground" />
        </div>
      </TableCell>
      
      {/* Task Title */}
      <TableCell className="p-2 font-medium">
        {subtask.title}
      </TableCell>

      {/* Status Badge */}
      <TableCell className="p-2">
        <StatusBadge status={subtask.status} />
      </TableCell>

      {/* Actions Menu */}
      <TableCell className="p-2 w-8">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              onSubtaskClick?.(subtask.id);
            }}>
              <Edit2 className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              onDelete(subtask.id);
            }}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export function TaskDetailDrawer({ taskId, open, onOpenChange, onSubtaskClick }: TaskDetailDrawerProps) {
  const [comment, setComment] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const [createSubtaskOpen, setCreateSubtaskOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch task details
  const { data: task, isLoading } = useQuery<Task>({
    queryKey: ["/api/tasks", taskId],
    enabled: !!taskId && open,
  });

  // Fetch parent task if this is a subtask
  const { data: parentTask } = useQuery<Task>({
    queryKey: ["/api/tasks", task?.parentId],
    enabled: !!task?.parentId && open,
  });

  // Fetch users for assignee selection
  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
    enabled: open,
  });

  // Fetch task comments
  const { data: comments = [] } = useQuery<TaskComment[]>({
    queryKey: ["/api/tasks", taskId, "comments"],
    enabled: !!taskId && open,
  });

  // Fetch task attachments
  const { data: attachments = [] } = useQuery<TaskAttachment[]>({
    queryKey: [`/api/tasks/${taskId}/attachments`],
    enabled: !!taskId && open,
  });

  // Fetch available files for attaching
  const { data: availableFiles = [] } = useQuery<File[]>({
    queryKey: ["/api/files"],
    enabled: open,
  });

  // Fetch subtasks for this task
  const { data: subtasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks", taskId, "subtasks"],
    enabled: !!taskId && open,
  });

  // Fetch sections for breadcrumb
  const { data: sections = [] } = useQuery<TaskSection[]>({
    queryKey: ["/api/deals", task?.dealId, "task-sections"],
    enabled: !!task?.dealId && open,
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: async (updates: Partial<Task>) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update task");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
    },
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (commentData: { taskId: string; content: string }) => {
      const response = await fetch("/api/task-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commentData),
      });
      if (!response.ok) throw new Error("Failed to add comment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "comments"] });
      setComment("");
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      onOpenChange(false);
    },
  });

  // Create attachment mutation
  const createAttachmentMutation = useMutation({
    mutationFn: async (attachmentData: { taskId: string; fileId: string }) => {
      const response = await fetch("/api/task-attachments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attachmentData),
      });
      if (!response.ok) throw new Error("Failed to attach file");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tasks/${taskId}/attachments`] });
      // Also invalidate the attachment counts query used by the main table
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", "attachment-counts"] });
      // Force a refetch by also invalidating the specific deal's counts
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", "attachment-counts", task?.dealId] });
    },
  });

  // Delete attachment mutation
  const deleteAttachmentMutation = useMutation({
    mutationFn: async (attachmentId: string) => {
      const response = await fetch(`/api/task-attachments/${attachmentId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to remove attachment");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tasks/${taskId}/attachments`] });
      // Also invalidate the attachment counts query used by the main table
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", "attachment-counts"] });
      // Force a refetch by also invalidating the specific deal's counts
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", "attachment-counts", task?.dealId] });
    },
  });



  // Attach file to task
  const handleAttachFile = (fileId: string) => {
    if (!taskId) return;
    createAttachmentMutation.mutate({ taskId, fileId });
  };

  // Detach file from task
  const handleDetachFile = (attachmentId: string) => {
    deleteAttachmentMutation.mutate(attachmentId);
  };

  // Delete subtask
  const handleDeleteSubtask = async (subtaskId: string) => {
    if (!confirm("Are you sure you want to delete this sub-task?")) return;
    
    try {
      const response = await fetch(`/api/tasks/${subtaskId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete subtask");
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "subtasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    } catch (error) {
    }
  };

  // Reorder subtasks mutation
  const reorderSubtasksMutation = useMutation({
    mutationFn: async (subtaskIds: string[]) => {
      const response = await fetch(`/api/tasks/${taskId}/reorder-subtasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtaskIds }),
      });
      if (!response.ok) throw new Error("Failed to reorder subtasks");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "subtasks"] });
    },
  });

  // Handle drag end event
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = subtasks.findIndex((subtask) => subtask.id === active.id);
    const newIndex = subtasks.findIndex((subtask) => subtask.id === over.id);

    // Create new array with reordered items
    const reorderedSubtasks = [...subtasks];
    const [movedItem] = reorderedSubtasks.splice(oldIndex, 1);
    reorderedSubtasks.splice(newIndex, 0, movedItem);

    // Optimistically update the order by refetching immediately
    queryClient.setQueryData(["/api/tasks", taskId, "subtasks"], reorderedSubtasks);

    // Send the new order to the server
    const subtaskIds = reorderedSubtasks.map((subtask) => subtask.id);
    reorderSubtasksMutation.mutate(subtaskIds);
  };

  const handleStatusChange = (status: string) => {
    updateTaskMutation.mutate({ status });
  };



  const handleAssigneeChange = (assigneeId: string) => {
    updateTaskMutation.mutate({ assigneeId: assigneeId === "unassigned" ? null : assigneeId });
  };

  const handleSectionChange = (sectionId: string) => {
    updateTaskMutation.mutate({ sectionId });
  };

  const handleDueDateChange = (date: Date | undefined) => {
    updateTaskMutation.mutate({ dueDate: date || null });
  };

  const handleTitleUpdate = () => {
    if (task && titleValue.trim() && titleValue !== task.title) {
      updateTaskMutation.mutate({ title: titleValue.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleDescriptionUpdate = (description: string) => {
    updateTaskMutation.mutate({ description });
  };

  const handleAddComment = () => {
    if (comment.trim() && taskId) {
      addCommentMutation.mutate({ taskId, content: comment.trim() });
    }
  };

  const assignedUser = users.find(u => u.id === task?.assigneeId);
  const taskSection = sections.find(s => s.id === task?.sectionId);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        className="w-[800px] sm:max-w-[800px] p-0 [&>button]:hidden max-h-screen overflow-y-scroll" 
        data-testid="task-detail-sheet"
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : task ? (
          <>
            {/* Sheet Nav - Standardized header */}
            <div className="p-2">
              <div className="flex items-center justify-between">
                {/* Close & Expand Button */}
                <div className="flex items-center text-sm text-muted-foreground gap-2">
                  {/* Close Button */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => onOpenChange(false)}
                    className="px-2 py-2 text-gray-500"
                    data-testid="close-task-button"
                  >
                    <ArrowRightToLine className="w-4 h-4" />
                  </Button>
                  {/* Expand Button */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="px-2 py-2 text-gray-500"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                  <Select value={task?.sectionId || ""} onValueChange={handleSectionChange}>
                    <SelectTrigger 
                      className="text-muted-foreground border-none shadow-none px-2 py-1 h-8 hover:bg-accent hover:text-accent-foreground rounded focus:ring-0 focus:border-none w-32 text-sm"
                      data-testid="select-task-section-header"
                    >
                      <SelectValue>
                        <span className="text-muted-foreground">{taskSection?.name || "No section"}</span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {sections.map(section => (
                        <SelectItem key={section.id} value={section.id}>
                          <span className="text-sm">{section.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Right Nav Actions */}
                <div className="flex items-center gap-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="px-2 py-2 text-gray-500"
                  >
                    <Share className="w-4 h-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="px-2 py-2 text-gray-500" data-testid="task-actions-menu">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => deleteTaskMutation.mutate()} data-testid="button-delete-task">
                        <Trash2 />
                        Delete Task
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid="button-archive-task">
                        <Archive />
                        Archive Task
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              {/* Task Title */}
              <div className="px-6 py-4">
                <div className="flex-1">
                    {isEditingTitle ? (
                      <Input
                        value={titleValue}
                        onChange={(e) => setTitleValue(e.target.value)}
                        onBlur={handleTitleUpdate}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleTitleUpdate();
                          if (e.key === "Escape") setIsEditingTitle(false);
                        }}
                        className="text-lg font-medium border-none h-auto focus-visible:ring-0 bg-transparent shadow-none outline-none px-2 py-1 -mx-2 rounded !text-lg !font-medium"
                        style={{ fontSize: '1.125rem', fontWeight: '600', lineHeight: '1.75rem' }}
                        autoFocus
                        data-testid="input-task-title"
                      />
                    ) : (
                      <span
                        className="text-lg font-medium cursor-pointer hover:bg-tan-25 rounded px-2 py-1 -mx-2 inline-block"
                        onClick={() => {
                          setTitleValue(task?.title || "");
                          setIsEditingTitle(true);
                        }}
                        data-testid="text-task-title"
                      >
                        {task?.title || "Untitled Task"}
                      </span>
                    )}
                  </div>

                  {/* Subtask Indicator */}
                  {task?.parentId && parentTask && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1 mb-3">
                      <ListEnd className="w-4 h-4" />
                      <span>Subtask of</span>
                      <span 
                        className="font-medium text-brand-900 cursor-pointer hover:text-brand-950 transition-colors"
                        onClick={() => onSubtaskClick?.(parentTask.id)}
                      >
                        {parentTask.title}
                      </span>
                    </div>
                  )}
              </div>

              {/* Properties Section - Notion Style */}
              <div className="px-6 pb-4 flex-col space-y-1">

                  {/* Status */}
                  <div className="flex items-center">
                    <div className="flex items-center gap-2 w-24 text-sm font-medium text-muted-foreground">
                      Status
                    </div>
                    <div className="flex-1">
                      <Select value={task?.status || "todo"} onValueChange={handleStatusChange}>
                        <SelectTrigger 
                          className="border-none shadow-none p-2 h-auto hover:bg-tan-25 rounded focus:ring-0 focus:border-none"
                          data-testid="select-task-status"
                        >
                          <SelectValue>
                            <StatusBadge status={task?.status || "todo"} />
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map(status => (
                            <SelectItem key={status.value} value={status.value}>
                              <StatusBadge status={status.value} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Assignee */}
                  <div className="flex items-center">
                    <div className="flex items-center gap-2 w-24 text-sm font-medium text-muted-foreground">
                      Assignee
                    </div>
                    <div className="flex-1">
                      <Select value={task?.assigneeId || "unassigned"} onValueChange={handleAssigneeChange}>
                        <SelectTrigger 
                          className="border-none shadow-none px-2 py-1 h-auto hover:bg-tan-25 rounded focus:ring-0 focus:border-none"
                          data-testid="select-task-assignee"
                        >
                          <SelectValue>
                            {assignedUser ? (
                              <div className="flex items-center gap-2">
                                <UserAvatar 
                                  name={assignedUser.name} 
                                  avatar={assignedUser.avatar}
                                  size="sm"
                                />
                                <span className="text-sm">{assignedUser.name}</span>
                              </div>
                            ) : (
                              <span className="text-gray-500 text-sm">Unassigned</span>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">
                            <span className="text-gray-500">Unassigned</span>
                          </SelectItem>
                          {users.map(user => (
                            <SelectItem key={user.id} value={user.id}>
                              <div className="flex items-center gap-2">
                                <UserAvatar 
                                  name={user.name} 
                                  avatar={user.avatar}
                                  size="sm"
                                />
                                <span className="text-sm">{user.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Due Date */}
                  <div className="flex items-center">
                    <div className="flex items-center gap-2 w-24 text-sm font-medium text-muted-foreground">
                      Due Date
                    </div>
                    <div className="flex-1">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            className="px-2 py-1 h-auto border-none shadow-none hover:bg-tan-25 justify-start text-left font-normal text-sm"
                            data-testid="button-task-due-date"
                          >
                            {task?.dueDate ? format(new Date(task.dueDate), "MMM d, yyyy") : <span className="text-gray-500">No due date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={task?.dueDate ? new Date(task.dueDate) : undefined}
                            onSelect={handleDueDateChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
              </div>

              {/* Description Section */}
              <div className="px-6 py-4">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Description</label>
                <Textarea
                  value={task?.description || ""}
                  onChange={(e) => handleDescriptionUpdate(e.target.value)}
                  placeholder="Add a description..."
                  className="min-h-[100px] resize-none border-0 bg-transparent shadow-none outline-none px-2 py-1 -mx-2"
                  data-testid="textarea-task-description"
                />
              </div>

              {/* Attachments Section */}
              <div className="px-6 py-4 border-b">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Paperclip className="w-4 h-4" />
                    Attachments ({attachments.length})
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="px-2 py-1 h-8"
                        data-testid="button-add-attachment"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Attach
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 max-h-60 overflow-y-auto">
                      {availableFiles
                        .filter(file => !attachments.some(att => {
                          // Find the attachment's file details
                          const attachedFile = availableFiles.find(f => f.id === att.fileId);
                          return attachedFile?.id === file.id;
                        }))
                        .slice(0, 20)
                        .map(file => (
                          <DropdownMenuItem 
                            key={file.id}
                            onClick={() => handleAttachFile(file.id)}
                            className="flex items-center gap-3 p-3"
                          >
                            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">{file.name}</div>
                              <div className="text-xs text-muted-foreground truncate">{file.documentType || 'Document'}</div>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      {availableFiles.filter(file => !attachments.some(att => {
                        const attachedFile = availableFiles.find(f => f.id === att.fileId);
                        return attachedFile?.id === file.id;
                      })).length === 0 && (
                        <DropdownMenuItem disabled className="p-3 text-center text-muted-foreground">
                          All files already attached
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Attachment Cards */}
                <div className="space-y-2">
                  {attachments.map(attachment => {
                    const file = availableFiles.find(f => f.id === attachment.fileId);
                    if (!file) return null;

                    return (
                      <div 
                        key={attachment.id} 
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-accent transition-colors"
                        data-testid={`attachment-${attachment.id}`}
                      >
                        <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 bg-red-50 rounded">
                          <FileText className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-foreground truncate">{file.name}</div>
                          <div className="text-xs text-muted-foreground truncate">Root folder</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDetachFile(attachment.id)}
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`detach-${attachment.id}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                  
                  {attachments.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      No attachments yet. Click "Attach" to add files to this task.
                    </div>
                  )}
                </div>
              </div>

              {/* Subtasks Section - Mini Table */}
              {subtasks.length > 0 && (
                <div className="px-6 py-4 border-b">
                  <div className="flex items-center justify-between border-b pb-2 text-muted-foreground">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <ListTree className="w-4 h-4" />
                      Sub-tasks
                      <span className="font-normal">
                        ({subtasks.filter(s => s.status === 'complete').length}/{subtasks.length})
                      </span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="px-2 py-1 h-8"
                      onClick={() => setCreateSubtaskOpen(true)}
                      data-testid="button-add-subtask"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  </div>
                  
                  {/* Subtasks Table - Matches Main Task Table Styling */}
                  <div>
                    <DndContext 
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext 
                        items={subtasks.map(s => s.id)} 
                        strategy={verticalListSortingStrategy}
                      >
                        <Table>
                          <TableBody>
                            {subtasks
                              .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                              .map(subtask => (
                                <SortableSubtaskRow
                                  key={subtask.id}
                                  subtask={subtask}
                                  onSubtaskClick={onSubtaskClick}
                                  onDelete={handleDeleteSubtask}
                                />
                              ))}
                          </TableBody>
                        </Table>
                      </SortableContext>
                    </DndContext>
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div className="px-6 py-4">
                <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                  <MessageSquare className="w-4 h-4 " />
                  <span className="text-sm font-medium">
                    Comments ({comments.length})
                  </span>
                </div>

                {/* Add Comment */}
                <div className="space-y-3 mb-6">
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="min-h-[80px] resize-none"
                    data-testid="textarea-add-comment"
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleAddComment}
                      disabled={!comment.trim() || addCommentMutation.isPending}
                      size="sm"
                      data-testid="button-add-comment"
                    >
                      Add Comment
                    </Button>
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.map(comment => {
                    const commentUser = users.find(u => u.id === comment.userId);
                    return (
                      <div key={comment.id} className="flex gap-3" data-testid={`comment-${comment.id}`}>
                        <UserAvatar 
                          name={commentUser?.name || "User"}
                          avatar={commentUser?.avatar}
                          size="md"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{commentUser?.name || "User"}</span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(comment.createdAt || new Date()), "MMM d, yyyy 'at' h:mm a")}
                            </span>
                          </div>
                          <div className="text-sm text-foreground bg-muted rounded-lg p-3">
                            {comment.content}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Task not found
          </div>
        )}
      </SheetContent>

      {/* Create Subtask Dialog */}
      {task && (
        <CreateSubtaskDialog
          open={createSubtaskOpen}
          onOpenChange={setCreateSubtaskOpen}
          parentTask={{
            id: task.id,
            dealId: task.dealId || "",
            sectionId: task.sectionId || ""
          }}
          users={users}
        />
      )}
    </Sheet>
  );
}