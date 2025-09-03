import { useParams } from "wouter";
import { DealNavigation } from "@/components/layout/deal-navigation";
import { ChecklistPage } from "@/components/checklist/checklist-page";
import { useQuery } from "@tanstack/react-query";

interface Deal {
  id: string;
  name: string;
  address: string;
  status: string;
}

export default function DealChecklist() {
  const { id } = useParams();

  const { data: deal, isLoading } = useQuery<Deal>({
    queryKey: [`/api/deals/${id}`],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Deal not found</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <DealNavigation 
        dealName={deal.name}
        dealAddress={deal.address}
        dealStatus={deal.status}
        dealId={deal.id}
        activeTab="checklist"
      />
      <div className="flex-1">
        <ChecklistPage dealId={deal.id} />
      </div>
    </div>
  );
}