import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Plus, Check, CircleDotDashed, User } from "lucide-react";
import { SiGooglesheets } from "react-icons/si";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/components/ui/status-badge";
import type { User as UserType, Task as TaskType } from "@shared/schema";

interface TaskFiltersProps {
  onStatusFilter: (status: string | null) => void;
  onAssigneeFilter: (assigneeId: string | null) => void;
  onCreateTask: () => void;
  onCreateSection?: () => void;
  selectedStatus: string | null;
  selectedAssignee: string | null;
  users: UserType[];
  tasks: TaskType[];
}

export function TaskFilters({
  onStatusFilter,
  onAssigneeFilter,
  onCreateTask,
  onCreateSection,
  selectedStatus,
  selectedAssignee,
  users,
  tasks
}: TaskFiltersProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [assigneeOpen, setAssigneeOpen] = useState(false);

  // Status options with proper formatting from the central config - no more hardcoded status values
  const statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label
  }));



  return (
    <div className="flex items-center gap-2 px-6 py-2">
      {/* Status Filter */}
      <Popover open={statusOpen} onOpenChange={setStatusOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant={selectedStatus ? "secondary" : "outline"}
            size="sm"
            className="rounded-full"
            data-testid="button-status-filter"
          >
            <CircleDotDashed className="h-4 w-4" />
            Status
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Filter status..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup>
                {statusOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => {
                      // Toggle: if already selected, clear the filter; otherwise apply it
                      onStatusFilter(selectedStatus === option.value ? "" : option.value);
                      setStatusOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "",
                        selectedStatus === option.value
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Assignee Filter */}
      <Popover open={assigneeOpen} onOpenChange={setAssigneeOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant={selectedAssignee ? "secondary" : "outline"}
            size="sm"
            className="rounded-full"
            data-testid="button-assignee-filter"
          >
            <User className="h-4 w-4" />
            Assignee
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Filter assignee..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup>
                {users.map((user) => (
                  <CommandItem
                    key={user.id}
                    value={user.id}
                    onSelect={() => {
                      // Toggle: if already selected, clear the filter; otherwise apply it
                      onAssigneeFilter(selectedAssignee === user.id ? "" : user.id);
                      setAssigneeOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "",
                        selectedAssignee === user.id
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {user.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>



      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          data-testid="button-sync-sheet"
        >
          <SiGooglesheets className="w-4 h-4 text-green-500" />
          Sync Sheet
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              data-testid="button-add">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2" align="end">
            <div className="flex flex-col gap-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className="justify-start"
                onClick={onCreateTask}
                data-testid="button-new-task"
              >
                <Plus className="w-4 h-4" />
                New Task
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="justify-start"
                onClick={onCreateSection}
                data-testid="button-new-section"
              >
                <Plus className="w-4 h-4" />
                New Section
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}