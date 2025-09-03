import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipTourProps {
  target: string; // CSS selector for the target element
  title: string;
  description: string;
  placement?: TooltipPlacement;
  isVisible?: boolean;
  onDismiss?: () => void;
  onAction?: () => void;
  actionText?: string;
}

export function TooltipTour({
  target,
  title,
  description,
  placement = 'left',
  isVisible = true,
  onDismiss,
  onAction,
  actionText = 'Got it',
}: TooltipTourProps) {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [isReady, setIsReady] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isVisible) {
      setIsReady(false);
      return;
    }

    const updatePosition = () => {
      const targetElement = document.querySelector(target);
      
      if (!targetElement) {
        // Retry after a short delay if element not found
        setTimeout(updatePosition, 100);
        return;
      }
      
      const rect = targetElement.getBoundingClientRect();
      const tooltipWidth = 320;
      const tooltipHeight = 160;
      const arrowSize = 8;
      const gap = 12;
      
      let top = 0;
      let left = 0;

      switch (placement) {
        case 'top':
          top = rect.top - tooltipHeight - arrowSize - gap;
          left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
          break;
        case 'bottom':
          top = rect.bottom + arrowSize + gap;
          left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
          break;
        case 'left':
          top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
          left = rect.left - tooltipWidth - arrowSize - gap;
          break;
        case 'right':
          top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
          left = rect.right + arrowSize + gap;
          break;
      }

      // Ensure tooltip stays within viewport
      const padding = 20;
      left = Math.max(padding, Math.min(left, window.innerWidth - tooltipWidth - padding));
      top = Math.max(padding, Math.min(top, window.innerHeight - tooltipHeight - padding));

      setPosition({ top, left });
      setIsReady(true);
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(updatePosition, 100);

    // Update position on scroll or resize
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isVisible, target, placement]);

  if (!isVisible || !isReady) {
    return null;
  }

  return createPortal(
    <div
      ref={tooltipRef}
      className="fixed z-[9999] w-[320px] pointer-events-none"
      style={{ top: position.top, left: position.left }}
    >
      {/* Tooltip Card */}
      <div className="relative bg-black rounded-lg shadow-xl p-4 pointer-events-auto">
        {/* Arrow pointing to target */}
        <div
          className={`absolute w-0 h-0 ${
            placement === 'right' 
              ? 'left-[-8px] top-1/2 -translate-y-1/2 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[8px] border-r-[var(--black)]'
              : placement === 'left'
              ? 'right-[-8px] top-1/2 -translate-y-1/2 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[8px] border-l-[var(--black)]'
              : placement === 'top'
              ? 'bottom-[-8px] left-1/2 -translate-x-1/2 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-[var(--black)]'
              : 'top-[-8px] left-1/2 -translate-x-1/2 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-[var(--black)]'
          }`}
        />
        
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h5 className="text-sm font-bold text-white">
            {title}
          </h5>
          {onDismiss && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mt-1 -mr-1 text-white hover:text-white hover:bg-white/10"
              onClick={onDismiss}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
        
        {/* Description */}
        <p className="text-sm text-white/80 mb-4">
          {description}
        </p>
        
        {/* Action Button */}
        {onAction && (
          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={onAction}
              className="h-8"
            >
              {actionText}
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}