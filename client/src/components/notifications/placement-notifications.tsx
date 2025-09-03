import { useState, useEffect, useMemo } from "react";
import { Bell, ChevronRight, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { LenderLogo } from "@/components/lenders/lender-logo";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { isPositiveResponse, getPlacementStatusLabel } from "@shared/placement-status";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

interface PlacementNotificationsProps {
  dealId: string;
}

export function PlacementNotifications({ dealId }: PlacementNotificationsProps) {
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);

  // Fetch notifications for this deal
  const { data: notifications = [], refetch } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/placement-notifications`],
    enabled: !!dealId,
  });

  // Calculate unread count
  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.isRead).length;
  }, [notifications]);

  // Mark all as read when popover opens
  useEffect(() => {
    if (open && unreadCount > 0) {
      // Mark notifications as read after a short delay
      const timer = setTimeout(() => {
        markAllAsRead();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [open, unreadCount]);

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await fetch(`/api/deals/${dealId}/placement-notifications/mark-read`, {
        method: 'POST',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/placement-notifications`] });
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  // Handle vault creation click
  const handleCreateVault = (lenderId: string, lenderName: string) => {
    setOpen(false);
    // Navigate to vault page with params to open creation wizard
    setLocation(`/deals/${dealId}/vault?createVault=true&lenderId=${lenderId}`);
  };

  // Determine if status change is positive or negative
  const getStatusChangeType = (newStatus: string) => {
    if (isPositiveResponse(newStatus)) {
      return 'positive';
    } else if (newStatus === 'lender_passed' || newStatus === 'unresponsive' || newStatus === 'archived') {
      return 'negative';
    }
    return 'neutral';
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className="h-8 w-8 relative"
          data-testid="button-notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-96 p-0" 
        align="end"
        alignOffset={-8}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-medium text-sm">Notifications</h3>
          {notifications.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {notifications.length} update{notifications.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Bell className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Status changes will appear here
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => {
                const statusType = getStatusChangeType(notification.newStatus);
                const isPositive = statusType === 'positive';
                const isNegative = statusType === 'negative';
                
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "px-4 py-3 hover:bg-muted/50 transition-colors",
                      !notification.isRead && "bg-muted/20"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Lender Logo */}
                      <div className="relative shrink-0">
                        <LenderLogo
                          logoUrl={notification.lender?.logoUrl}
                          squareLogoUrl={notification.lender?.squareLogoUrl}
                          name={notification.lender?.name || ""}
                          size="sm"
                        />
                        {/* Status indicator overlay */}
                        <div className={cn(
                          "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background flex items-center justify-center",
                          isPositive && "bg-green-500",
                          isNegative && "bg-red-500",
                          !isPositive && !isNegative && "bg-blue-500"
                        )}>
                          {isPositive && <TrendingUp className="h-2.5 w-2.5 text-white" />}
                          {isNegative && <TrendingDown className="h-2.5 w-2.5 text-white" />}
                          {!isPositive && !isNegative && <div className="h-1.5 w-1.5 bg-white rounded-full" />}
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 flex-1">
                            <p className="text-sm font-medium">
                              {notification.lender?.name || 'Unknown Lender'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Moved to{' '}
                              <span className={cn(
                                "font-medium",
                                isPositive && "text-green-600",
                                isNegative && "text-red-600"
                              )}>
                                {getPlacementStatusLabel(notification.newStatus)}
                              </span>
                              {notification.previousStatus && (
                                <span className="text-muted-foreground">
                                  {' '}from {getPlacementStatusLabel(notification.previousStatus)}
                                </span>
                              )}
                            </p>
                          </div>
                          {!notification.isRead && (
                            <div className="h-2 w-2 bg-primary rounded-full shrink-0 mt-1" />
                          )}
                        </div>
                        
                        {/* Time */}
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notification.changedAt), { addSuffix: true })}
                        </p>
                        
                        {/* Action prompt for positive responses */}
                        {isPositive && (
                          <button
                            onClick={() => handleCreateVault(notification.lenderId, notification.lender?.name || 'Lender')}
                            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            Create new vault for {notification.lender?.name || 'this lender'} to share more files
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
        
        {notifications.length > 5 && (
          <div className="px-4 py-2 border-t">
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full text-xs"
              onClick={() => {
                setOpen(false);
                setLocation(`/deals/${dealId}/activity`);
              }}
            >
              View all activity
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}