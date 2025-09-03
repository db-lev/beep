import * as React from "react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface RadioCardProps {
  value: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  className?: string;
}

export function RadioCard({
  value,
  checked,
  onSelect,
  title,
  description,
  className
}: RadioCardProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-lg border p-2 cursor-pointer transition-all",
        checked 
          ? "border-green-800 bg-green-25 text-foreground" 
          : "border-border text-muted-foreground hover:border-muted-foreground/50",
        className
      )}
      onClick={onSelect}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <Label 
            htmlFor={value} 
            className={cn(
              "text-sm font-medium cursor-pointer",
              checked ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {title}
          </Label>
          <p className={cn(
            "text-xs pb-1",
            checked ? "text-foreground" : "text-muted-foreground"
          )}>
            {description}
          </p>
        </div>
        <RadioGroupItem 
          value={value} 
          checked={checked}
          className="mt-1"
        />
      </div>
    </div>
  );
}

interface RadioCardGroupProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function RadioCardGroup({
  value,
  onValueChange,
  children,
  className
}: RadioCardGroupProps) {
  return (
    <RadioGroup 
      value={value} 
      onValueChange={onValueChange}
      className={cn("flex flex-col gap-2", className)}
    >
      {children}
    </RadioGroup>
  );
}