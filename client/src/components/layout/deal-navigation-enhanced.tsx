import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MoreHorizontal, Settings, Copy, Archive } from "lucide-react";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { PlacementNotifications } from "@/components/notifications/placement-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DealNavigationEnhancedProps {
  dealName?: string;
  dealAddress?: string;
  dealStatus?: string;
  dealId?: string;
  activeTab: "overview" | "outreach" | "resources" | "requests" | "checklist" | "vault2" | "settings";
}

export function DealNavigationEnhanced({ 
  dealName, 
  dealAddress, 
  dealStatus, 
  dealId, 
  activeTab 
}: DealNavigationEnhancedProps) {
  if (!dealId) return null;
  
  // Extract just the first line of the address (street address)
  const firstLineAddress = dealAddress ? dealAddress.split(',')[0].trim() : dealName || 'Deal';
  
  return (
    <div className="bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-2 md:px-4 py-2">
          {/* Deal info - hidden on mobile */}
          <div className="hidden md:flex items-center gap-3">
            <h1 className="text-base font-medium text-gray-900">{firstLineAddress}</h1>
            {dealStatus && <DealStatusBadge status={dealStatus} />}
            <PlacementNotifications dealId={dealId} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-6 w-6"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          {/* Navigation - full width on mobile, right-aligned on desktop */}
          <div className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto">
            <Link href={`/deals/${dealId}`}>
              <Button 
                variant={activeTab === "overview" ? "secondary" : "ghost"} 
                size="sm"
                className={`${activeTab === "overview" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
                data-tour="overview-tab"
              >
                Overview
              </Button>
            </Link>
            <Link href={`/deals/${dealId}/outreach`}>
              <Button 
                variant={activeTab === "outreach" ? "secondary" : "ghost"} 
                size="sm"
                className={`${activeTab === "outreach" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
                data-tour="outreach-tab"
              >
                Outreach
              </Button>
            </Link>
            <Link href={`/deals/${dealId}/resources`}>
              <Button 
                variant={activeTab === "resources" ? "secondary" : "ghost"} 
                size="sm"
                className={`${activeTab === "resources" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
                data-tour="resources-tab"
              >
                Resources
              </Button>
            </Link>

            <Link href={`/deals/${dealId}/checklist`}>
              <Button 
                variant={activeTab === "checklist" ? "secondary" : "ghost"} 
                size="sm"
                className={`${activeTab === "checklist" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
                data-tour="checklist-tab"
              >
                Checklist
              </Button>
            </Link>
          </div>
        </div>
      </div>
  );
}