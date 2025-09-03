import React from 'react';
import { Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LenderLogoProps {
  logoUrl?: string | null;
  squareLogoUrl?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LenderLogo({ logoUrl, squareLogoUrl, name, size = 'sm', className }: LenderLogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  // Use squareLogoUrl first (that's where logos are stored), fallback to logoUrl
  const imageUrl = squareLogoUrl || logoUrl;
  
  return (
    <div className={cn(
      sizeClasses[size],
      'rounded-lg bg-muted flex items-center justify-center overflow-hidden border',
      className
    )}>
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={`${name} logo`}
          className="w-full h-full object-contain"
        />
      ) : (
        <Building2 className="w-1/2 h-1/2 text-muted-foreground" />
      )}
    </div>
  );
}