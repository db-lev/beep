import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Settings } from "lucide-react";
import { DealStatusBadge } from "@/components/deal-status-badge";

interface DealNavigationProps {
  dealName?: string;
  dealAddress?: string;
  dealStatus?: string;
  dealId?: string;
  vaultId?: string;
  activeTab: "overview" | "outreach" | "resources" | "requests" | "checklist" | "vault2" | "settings";
}

export function DealNavigation({ dealName, dealAddress, dealStatus, dealId, activeTab }: DealNavigationProps) {
  if (!dealId) return null;
  
  // Extract just the first line of the address (street address)
  const firstLineAddress = dealAddress ? dealAddress.split(',')[0].trim() : dealName || 'Deal';
  
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-3 md:px-6 py-2">
        {/* Deal info - hidden on mobile */}
        <div className="hidden md:flex items-center gap-3">
          <h1 className="text-base font-medium text-gray-900">{firstLineAddress}</h1>
          {dealStatus && <DealStatusBadge status={dealStatus} />}
          <Button 
            variant="ghost" 
            size="icon"
            className="h-6 w-6"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Navigation - full width on mobile, right-aligned on desktop */}
        <div 
          className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto [&::-webkit-scrollbar]:hidden"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          <Link href={`/deals/${dealId}`}>
            <Button 
              variant={activeTab === "overview" ? "secondary" : "ghost"} 
              size="sm"
              className={`${activeTab === "overview" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
            >
              Overview
            </Button>
          </Link>
          <Link href={`/deals/${dealId}/outreach`}>
            <Button 
              variant={activeTab === "outreach" ? "secondary" : "ghost"} 
              size="sm"
              className={`${activeTab === "outreach" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
            >
              Outreach
            </Button>
          </Link>
          <Link href={`/deals/${dealId}/resources`}>
            <Button 
              variant={activeTab === "resources" ? "secondary" : "ghost"} 
              size="sm"
              className={`${activeTab === "resources" ? "text-gray-900" : "text-gray-500 hover:text-gray-700"} whitespace-nowrap`}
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