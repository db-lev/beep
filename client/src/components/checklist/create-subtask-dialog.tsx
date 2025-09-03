import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { User as UserType, InsertTask } from "@shared/schema";

interface CreateSubtaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentTask: {
    id: string;
    dealId: string;
    sectionId: string;
  };
  users: UserType[];
}

export function CreateSubtaskDialog({ open, onOpenChange, parentTask, users }: CreateSubtaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");

  const queryClient = useQueryClient();

  const createSubtaskMutation = useMutation({
    mutationFn: async (taskData: InsertTask) => {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });
      if (!response.ok) throw new Error("Failed to create subtask");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", parentTask.id, "subtasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      handleClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createSubtaskMutation.mutate({
      title: title.trim(),
      description: description.trim() || undefined,
      dealId: parentTask.dealId,
      sectionId: parentTask.sectionId,
      parentId: parentTask.id,
      assigneeId: assigneeId || undefined,
      status: "pending",
      labels: [],
    });
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    setAssigneeId("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-create-subtask">
        <DialogHeader>
          <DialogTitle>Create Sub-task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subtask Title */}
          <div className="space-y-2">
            <Label htmlFor="subtask-title">Sub-task Title *</Label>
            <Input
              id="subtask-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter sub-task title..."
              required
              data-testid="input-subtask-title"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="subtask-description">Description</Label>
            <Textarea
              id="subtask-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              rows={2}
              data-testid="textarea-subtask-description"
            />
          </div>

          {/* Assignee */}
          <div className="space-y-2">
            <Label>Assignee</Label>
            <Select value={assigneeId || "unassigned"} onValueChange={(value) => setAssigneeId(value === "unassigned" ? "" : value)}>
              <SelectTrigger data-testid="select-subtask-assignee">
                <SelectValue placeholder="Select assignee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">No assignee</SelectItem>
                {users.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-testid="button-cancel-create-subtask"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || createSubtaskMutation.isPending}
              data-testid="button-submit-create-subtask"
            >
              {createSubtaskMutation.isPending ? "Creating..." : "Create Sub-task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}