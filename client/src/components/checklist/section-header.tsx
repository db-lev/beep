import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit2, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TaskSection } from "@shared/schema";

interface SectionHeaderProps {
  section: TaskSection;
  taskCount: number;
  isCollapsed: boolean;
  onToggle: () => void;
  dealId: string;
}

export function SectionHeader({ section, taskCount, isCollapsed, onToggle, dealId }: SectionHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(section.name);
  const queryClient = useQueryClient();

  const updateSectionMutation = useMutation({
    mutationFn: async (newName: string) => {
      const response = await fetch(`/api/task-sections/${section.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (!response.ok) throw new Error("Failed to update section");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "task-sections"] });
      setIsEditing(false);
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/task-sections/${section.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete section");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "task-sections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "tasks"] });
    },
  });

  const handleSave = () => {
    if (name.trim() && name.trim() !== section.name) {
      updateSectionMutation.mutate(name.trim());
    } else {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setName(section.name);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete the "${section.name}" section? All tasks in this section will also be deleted.`)) {
      deleteSectionMutation.mutate();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  return (
    <div className="flex items-center justify-between px-2 py-1">
      <div className="flex items-center gap-2 flex-1" onClick={onToggle}>
        {isEditing ? (
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyPress}
            className="text-sm font-medium"
            autoFocus
            onClick={(e) => e.stopPropagation()}
            data-testid={`input-edit-section-${section.id}`}
          />
        ) : (
          <span className="text-sm font-medium text-foreground">
            {section.name} ({taskCount})
          </span>
        )}
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem 
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            <Edit2 className="w-3 h-3 mr-2" />
            Edit Name
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            className="text-red-600"
          >
            <Trash2 className="w-3 h-3 mr-2" />
            Delete Section
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}