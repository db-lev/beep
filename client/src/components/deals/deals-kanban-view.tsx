import * as React from "react";
import { useLocation } from "wouter";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Building2, MapPin } from "lucide-react";
import leadIcon from "@assets/Step=Pre-Launch_1754581946749.png";
import preparingIcon from "@assets/Step=Preparing Materials_1754581946749.png";
import reachingOutIcon from "@assets/Step=Out To Market_1754581946749.png";
import negotiatingIcon from "@assets/Step=Negotiating & Selecting_1754581946749.png";
import closingIcon from "@assets/Step=Closing_1754581946749.png";
import closedIcon from "@assets/Step=Closed_1754581946748.png";

export interface DealFullData {
  id: string;
  name: string;
  addressStreet?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  addressZip?: string | null;
  address?: string | null;
  status: string;
  loanAmount?: string | null;
  loanType?: string | null;
  transactionType?: string | null;
  assetType?: string | null;
  sponsorId?: string | null;
  sponsorName?: string | null;
  sponsorCompany?: string | null;
  fileCount: number;
  lastUpdated?: string | Date | null;
  teamMembers?: Array<{
    userId: string;
    name: string;
    avatar?: string | null;
    role: string;
  }>;
  placementCount?: number;
  taskCount?: number;
}

interface DealsKanbanViewProps {
  data: DealFullData[];
}

const statusColumns = [
  { status: "Lead", label: "Lead", count: 0, icon: leadIcon },
  { status: "Preparing Materials", label: "Preparing Materials", count: 0, icon: preparingIcon },
  { status: "Reaching out to Lenders", label: "Reaching Out To Lenders", count: 0, icon: reachingOutIcon },
  { status: "Negotiating & Selecting", label: "Negotiating And Selecting", count: 0, icon: negotiatingIcon },
  { status: "Closing", label: "Closing", count: 0, icon: closingIcon },
  { status: "Closed", label: "Closed", count: 0, icon: closedIcon },
];

export function DealsKanbanView({ data }: DealsKanbanViewProps) {
  const [, setLocation] = useLocation();

  // Group deals by status
  const dealsByStatus = React.useMemo(() => {
    const grouped: Record<string, DealFullData[]> = {};
    
    statusColumns.forEach(col => {
      grouped[col.status] = [];
    });

    data.forEach(deal => {
      // Map old statuses to new ones for compatibility
      let status = deal.status;
      if (status === "Active" || status === "Pending" || status === "Under Review") {
        status = "Lead";
      }
      
      if (grouped[status]) {
        grouped[status].push(deal);
      } else {
        // Default to Lead if status not recognized
        grouped["Lead"].push(deal);
      }
    });

    return grouped;
  }, [data]);

  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return "";
    const num = parseFloat(value);
    if (isNaN(num)) return "";
    
    // Format as millions
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `$${(num / 1000).toFixed(0)}K`;
    }
    return `$${num.toFixed(0)}`;
  };

  const getAssetTypeIcon = (assetType: string | null | undefined) => {
    switch (assetType) {
      case "Multifamily": return "🏢";
      case "Office": return "🏢";
      case "Retail": return "🏪";
      case "Industrial": return "🏭";
      case "Hospitality": return "🏨";
      case "Senior Housing": return "🏥";
      case "Land": return "🌳";
      default: return "🏢";
    }
  };

  const formatLocation = (deal: DealFullData) => {
    if (deal.addressCity && deal.addressState) {
      return `${deal.addressCity}, ${deal.addressState}`;
    }
    if (deal.address) {
      const parts = deal.address.split(",");
      if (parts.length >= 2) {
        return parts.slice(-2).join(",").trim();
      }
      return deal.address;
    }
    return "";
  };

  const formatTransactionType = (deal: DealFullData) => {
    const amount = formatCurrency(deal.loanAmount);
    const type = deal.transactionType || deal.loanType || "";
    
    if (amount && type) {
      return `${amount} ${type}`;
    } else if (amount) {
      return amount;
    } else if (type) {
      return type;
    }
    return "";
  };

  const handleDealClick = (dealId: string) => {
    setLocation(`/deals/${dealId}`);
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-200px)]">
      {/* Kanban columns container */}
      <div className="flex w-full overflow-x-auto">
        {statusColumns.map((column, index) => {
          const deals = dealsByStatus[column.status] || [];
          const count = deals.length;

          return (
            <div 
              key={column.status} 
              className={`flex flex-col bg-gray-50 ${index > 0 ? 'border-l border-gray-300' : ''}`}
              style={{ minWidth: "312px", width: "312px" }}
            >
              {/* Column header - fixed */}
              <div className="flex items-center gap-2 p-4 border-b border-gray-200 bg-gray-50">
                <img 
                  src={column.icon} 
                  alt={`${column.status} status`}
                  className="w-5 h-5 flex-shrink-0"
                />
                <span className="text-sm font-medium text-foreground">
                  {column.label}
                </span>
                <span className="text-sm font-medium text-muted-foreground ml-auto">
                  {count}
                </span>
              </div>

              {/* Cards container - scrollable */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="space-y-3">
                  {deals.map((deal) => {
                    const sponsor = deal.sponsorCompany || deal.sponsorName;
                    const location = formatLocation(deal);
                    const transactionInfo = formatTransactionType(deal);
                    
                    return (
                      <div
                        key={deal.id}
                        onClick={() => handleDealClick(deal.id)}
                        className="group flex w-full shadow-sm hover:shadow-md flex-col items-center justify-start overflow-hidden rounded-lg border hover:border-gray-300 border-gray-200 bg-white hover:bg-gray-50 transition-all duration-200 cursor-pointer"
                        data-testid={`kanban-deal-${deal.id}`}
                      >
                        {/* Card content */}
                        <div className="w-full p-3 space-y-2">
                          {/* Deal name */}
                          <h3 className="font-medium text-foreground line-clamp-1">
                            {deal.name}
                          </h3>
                          
                          {/* Transaction info */}
                          {transactionInfo && (
                            <p className="text-sm text-primary font-medium">
                              {transactionInfo}
                            </p>
                          )}
                          
                          {/* Sponsor */}
                          {sponsor && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Building2 className="w-3 h-3" />
                              <span className="line-clamp-1">{sponsor}</span>
                            </div>
                          )}
                          
                          {/* Asset type and location row */}
                          <div className="flex items-center justify-between text-sm">
                            {/* Asset type */}
                            {deal.assetType && (
                              <div className="flex items-center gap-1">
                                <span>{getAssetTypeIcon(deal.assetType)}</span>
                                <span className="text-muted-foreground">
                                  {deal.assetType}
                                </span>
                              </div>
                            )}
                            
                            {/* Location */}
                            {location && (
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="w-3 h-3" />
                                <span className="line-clamp-1">{location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}