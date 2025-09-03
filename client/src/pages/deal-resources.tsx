import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DealNavigationEnhanced } from "@/components/layout/deal-navigation-enhanced";
import { DealResourcesContainer } from "@/components/vault/deal-resources-container";

interface Deal {
  id: string;
  name: string;
  address: string;
  status: string;
  createdAt: string;
}

interface Vault {
  id: string;
  dealId: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
}

export default function DealResourcesPage() {
  const { id } = useParams();
  
  const { data: deals } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });
  
  const { data: vaults } = useQuery<Vault[]>({
    queryKey: ["/api/vaults"],
  });
  
  const { data: files } = useQuery<any[]>({
    queryKey: [`/api/deals/${id}/files`],
    enabled: !!id,
  });
  
  const { data: folders } = useQuery<any[]>({
    queryKey: [`/api/deals/${id}/folders`],
    enabled: !!id,
  });
  
  const deal = deals?.find(d => d.id === id);
  const vault = vaults?.find(v => v.dealId === id);
  
  
  if (!deal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-muted-foreground">Deal not found</div>
      </div>
    );
  }
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header with Deal Navigation */}
      <DealNavigationEnhanced 
        dealName={deal.name}
        dealAddress={deal.address}
        dealStatus={deal.status}
        dealId={deal.id}
        activeTab="resources"
      />
      
      {/* Resources View - Same layout as All Files page */}
      <DealResourcesContainer dealId={deal.id} />
    </div>
  );
}