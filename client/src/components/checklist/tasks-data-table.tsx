import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Task, TaskSection, User as UserType } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/ui/user-avatar";
import { 
  ChevronDown, 
  ChevronRight, 
  MoreHorizontal,
  User,
  ListTree,
  GripVertical,
  Paperclip,
  MessageSquare
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { TaskDetailDrawer } from "./task-detail-drawer";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { SectionHeader } from "./section-header";

interface TaskWithSection extends Task {
  section?: TaskSection;
  assignee?: UserType;
  subtaskCount?: number;
}

interface TasksDataTableProps {
  dealId?: string;
  statusFilter?: string | null;
  assigneeFilter?: string | null;
  searchFilter?: string;
}

export function TasksDataTable({ 
  dealId = "83756a4c-026c-41ab-a046-1201b85b9dc6",
  statusFilter,
  assigneeFilter,
  searchFilter
}: TasksDataTableProps) {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteTaskOpen, setDeleteTaskOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<{ id: string; title: string } | null>(null);
  
  const queryClient = useQueryClient();

  // Fetch tasks for the deal
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/deals", dealId, "tasks"],
    enabled: !!dealId,
  });

  // Fetch task sections for the deal
  const { data: sections = [], isLoading: sectionsLoading } = useQuery<TaskSection[]>({
    queryKey: ["/api/deals", dealId, "task-sections"],
    enabled: !!dealId,
  });

  // Fetch users for assignee display
  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  // Fetch subtask counts for all tasks
  const { data: subtaskCounts = new Map() } = useQuery({
    queryKey: ["/api/tasks", "subtask-counts"],
    queryFn: async () => {
      const counts = new Map<string, number>();
      for (const task of tasks) {
        if (!task.parentId) { // Only count for parent tasks
          const response = await fetch(`/api/tasks/${task.id}/subtasks`);
          if (response.ok) {
            const subtasks = await response.json();
            counts.set(task.id, subtasks.length);
          }
        }
      }
      return counts;
    },
    enabled: tasks.length > 0,
  });

  // Fetch attachment counts for all tasks
  const { data: attachmentCounts = new Map() } = useQuery({
    queryKey: ["/api/tasks", "attachment-counts", dealId],
    queryFn: async () => {
      const counts = new Map<string, number>();
      for (const task of tasks) {
        if (!task.parentId) { // Only count for parent tasks
          const response = await fetch(`/api/tasks/${task.id}/attachments`);
          if (response.ok) {
            const attachments = await response.json();
            counts.set(task.id, attachments.length);
          }
        }
      }
      return counts;
    },
    enabled: tasks.length > 0,
    staleTime: 0, // Always refetch when invalidated
  });

  // Fetch comment counts for all tasks
  const { data: commentCounts = new Map() } = useQuery({
    queryKey: ["/api/tasks", "comment-counts", dealId],
    queryFn: async () => {
      const counts = new Map<string, number>();
      for (const task of tasks) {
        if (!task.parentId) { // Only count for parent tasks
          const response = await fetch(`/api/tasks/${task.id}/comments`);
          if (response.ok) {
            const comments = await response.json();
            counts.set(task.id, comments.length);
          }
        }
      }
      return counts;
    },
    enabled: tasks.length > 0,
    staleTime: 0, // Always refetch when invalidated
  });

  const isLoading = tasksLoading || sectionsLoading;

  // Apply filters and group tasks by section
  let filteredTasks = tasks;

  // Apply status filter
  if (statusFilter) {
    filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
  }

  // Apply assignee filter
  if (assigneeFilter) {
    filteredTasks = filteredTasks.filter(task => task.assigneeId === assigneeFilter);
  }

  // Apply search filter
  if (searchFilter) {
    const searchLower = searchFilter.toLowerCase();
    filteredTasks = filteredTasks.filter(task => 
      task.title.toLowerCase().includes(searchLower) ||
      (task.description && task.description.toLowerCase().includes(searchLower))
    );
  }

  const tasksWithSections: TaskWithSection[] = filteredTasks.map(task => ({
    ...task,
    section: sections.find(s => s.id === task.sectionId),
    assignee: users.find(u => u.id === task.assigneeId),
  }));

  const groupedTasks = sections
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .map(section => ({
      section,
      tasks: tasksWithSections.filter(task => task.sectionId === section.id),
    }));

  const toggleSection = (sectionId: string) => {
    setCollapsedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId);
    setDrawerOpen(true);
  };

  const handleSubtaskClick = (subtaskId: string) => {
    setSelectedTaskId(subtaskId);
    setDrawerOpen(true);
  };

  const handleDeleteTask = (task: TaskWithSection) => {
    setTaskToDelete({ id: task.id, title: task.title });
    setDeleteTaskOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (groupedTasks.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <div className="text-lg font-medium">No tasks found</div>
        <div className="text-sm">Tasks will appear here once they are created for this deal.</div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-6 p-0"></TableHead>
            <TableHead colSpan={2}>Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead className="w-12 text-center"></TableHead>
            <TableHead className="w-12 text-center"></TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groupedTasks.map(({ section, tasks: sectionTasks }) => [
              // Section Header Row
              <TableRow
                key={`section-${section.id}`}
                className="bg-tan-25 hover:bg-tan-25 cursor-pointer"
                onClick={() => toggleSection(section.id)}
                data-testid={`row-section-${section.id}`}
              >
                <TableCell className="w-6 p-0"></TableCell>
                <TableCell className="p-2 w-8">
                  {collapsedSections.has(section.id) ? (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </TableCell>
                <TableCell colSpan={7} className="p-0">
                  <SectionHeader 
                    section={section}
                    taskCount={sectionTasks.length}
                    isCollapsed={collapsedSections.has(section.id)}
                    onToggle={() => toggleSection(section.id)}
                    dealId={dealId}
                  />
                </TableCell>
              </TableRow>,
              
              // Task Rows
              ...(!collapsedSections.has(section.id) ? sectionTasks.map((task) => (
                <TableRow
                  key={task.id}
                  className="group hover:bg-tan-25 cursor-pointer"
                  onClick={() => handleTaskClick(task.id)}
                  data-testid={`row-task-${task.id}`}
                >
                  {/* Drag Handle Column */}
                  <TableCell className="p-1 w-6">
                    <GripVertical 
                      className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
                      onClick={(e) => e.stopPropagation()}
                      data-testid={`drag-handle-${task.id}`}
                    />
                  </TableCell>
                  
                  {/* Checkbox Column */}
                  <TableCell className="p-2">
                    <Checkbox 
                      className="border-border group-hover:border-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </TableCell>
                  
                  {/* Task Title */}
                  <TableCell className="p-2">
                    <div className="flex items-center gap-2">
                      <span>{task.title}</span>
                      {subtaskCounts.get(task.id) > 0 && (
                        <div className="flex items-center gap-1 text-gray-500">
                          <ListTree className="w-3 h-3" />
                          <span className="text-xs">{subtaskCounts.get(task.id)}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Task Status */}
                  <TableCell className="p-2">
                    <StatusBadge status={task.status} />
                  </TableCell>

                  {/* Task Assignee */}
                  <TableCell className="p-2">
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        <UserAvatar 
                          name={task.assignee.name} 
                          avatar={task.assignee.avatar}
                          size="sm"
                        />
                        <span className="text-sm">{task.assignee.name}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-500">
                        <User className="w-4 h-4" />
                        <span className="text-sm">Unassigned</span>
                      </div>
                    )}
                  </TableCell>
                  
                  {/* Due Date */}
                  <TableCell className="p-2 text-sm text-gray-600">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"}
                  </TableCell>

                  {/* Attachment Count */}
                  <TableCell className="p-2 text-center">
                    {attachmentCounts.get(task.id) > 0 ? (
                      <div className="flex items-center justify-center gap-1 text-gray-500">
                        <Paperclip className="w-3 h-3" />
                        <span className="text-xs">{attachmentCounts.get(task.id)}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Paperclip className="w-3 h-3 text-gray-300" />
                        <span className="text-xs text-gray-300 ml-1">0</span>
                      </div>
                    )}
                  </TableCell>

                  {/* Comment Count */}
                  <TableCell className="p-2 text-center">
                    {commentCounts.get(task.id) > 0 ? (
                      <div className="flex items-center justify-center gap-1 text-gray-500">
                        <MessageSquare className="w-3 h-3" />
                        <span className="text-xs">{commentCounts.get(task.id)}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <MessageSquare className="w-3 h-3 text-gray-300" />
                        <span className="text-xs text-gray-300 ml-1">0</span>
                      </div>
                    )}
                  </TableCell>
                  
                  <TableCell className="p-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleTaskClick(task.id)}>
                          Edit Task
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteTask(task)}
                          className="text-red-600"
                        >
                          Delete Task
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : [])
            ]).flat()}
        </TableBody>
      </Table>

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSubtaskClick={handleSubtaskClick}
      />

      {/* Delete Task Dialog */}
      {taskToDelete && (
        <DeleteTaskDialog
          open={deleteTaskOpen}
          onOpenChange={setDeleteTaskOpen}
          taskId={taskToDelete.id}
          taskTitle={taskToDelete.title}
          onSuccess={() => {
            setTaskToDelete(null);
            queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "tasks"] });
          }}
        />
      )}
    </div>
  );
}