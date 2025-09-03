import { useState } from "react";
import { TasksDataTable } from "./tasks-data-table";
import { TaskFilters } from "./task-filters";
import { CreateTaskDialog } from "./create-task-dialog";
import { CreateSectionDialog } from "./create-section-dialog";
import { useQuery } from "@tanstack/react-query";
import type { TaskSection, User as UserType, Task } from "@shared/schema";

interface ChecklistPageProps {
  dealId?: string;
}

export function ChecklistPage({ dealId }: ChecklistPageProps) {
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [assigneeFilter, setAssigneeFilter] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [createSectionOpen, setCreateSectionOpen] = useState(false);

  // Fetch sections and users for the dialogs
  const { data: sections = [] } = useQuery<TaskSection[]>({
    queryKey: ["/api/deals", dealId, "task-sections"],
    enabled: !!dealId,
  });

  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/deals", dealId, "tasks"],
    enabled: !!dealId,
  });

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Task Filters */}
      <TaskFilters
        onStatusFilter={setStatusFilter}
        onAssigneeFilter={setAssigneeFilter}
        onCreateTask={() => setCreateTaskOpen(true)}
        onCreateSection={() => setCreateSectionOpen(true)}
        selectedStatus={statusFilter}
        selectedAssignee={assigneeFilter}
        users={users}
        tasks={tasks}
      />

      {/* Data Table */}
      <div className="flex-1 min-h-0">
        <TasksDataTable 
          dealId={dealId}
          statusFilter={statusFilter}
          assigneeFilter={assigneeFilter}
          searchFilter={searchFilter}
        />
      </div>

      {/* Create Task Dialog */}
      <CreateTaskDialog
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
        sections={sections}
        users={users}
        dealId={dealId || ""}
      />

      {/* Create Section Dialog */}
      <CreateSectionDialog
        open={createSectionOpen}
        onOpenChange={setCreateSectionOpen}
        dealId={dealId || ""}
      />
    </div>
  );
}