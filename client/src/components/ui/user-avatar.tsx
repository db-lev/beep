import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserAvatarProps {
  name: string;
  avatar?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  singleInitial?: boolean;
}

export function UserAvatar({ name, avatar, size = "sm", className = "", singleInitial = false }: UserAvatarProps) {
  const sizeClasses = {
    xs: "w-4 h-4",
    sm: "w-6 h-6",
    md: "w-8 h-8", 
    lg: "w-10 h-10"
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    const initials = name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase();
    return singleInitial ? initials.slice(0, 1) : initials.slice(0, 2);
  };

  const getAvatarColor = () => {
    // Light tan background with dark tan text and medium tan border
    return "bg-secondary text-secondary-foreground border border-tan-300";
  };

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`}>
      {avatar ? (
        <AvatarImage src={avatar} alt={name} />
      ) : null}
      <AvatarFallback className={`${getAvatarColor()} text-xs font-medium`}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
