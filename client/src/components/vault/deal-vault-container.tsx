import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DealNavigationEnhanced } from "@/components/layout/deal-navigation-enhanced";
import { DealVaultView } from "./deal-vault-view";

interface Deal {
  id: string;
  name: string;
  address: string;
  status: string;
  createdAt: string;
  loanAmount?: number;
  loanType?: string;
  transactionType?: string;
  assetType?: string;
}

interface Vault {
  id: string;
  dealId: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Lender {
  id: string;
  name: string;
  type: string;
  city?: string;
  state?: string;
  website?: string;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface Sponsor {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface VaultLender {
  vaultId: string;
  lenderId: string;
  accessGrantedAt: Date;
  accessExpiresAt?: Date;
}

export function DealVaultContainer() {
  const params = useParams();
  const dealId = params.id || ""; // Route uses :id not :dealId

  // Fetch deal data
  const { data: deal } = useQuery<Deal>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Fetch vault data
  const { data: vaults } = useQuery<Vault[]>({
    queryKey: [`/api/deals/${dealId}/vaults`],
    enabled: !!dealId,
  });
  const vault = vaults?.[0];

  // Fetch current user
  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });
  const user = users?.[0];

  // Fetch vault lenders
  const { data: vaultLenders } = useQuery<VaultLender[]>({
    queryKey: [`/api/vaults/${vault?.id}/lenders`],
    enabled: !!vault?.id,
  });

  // Fetch all lenders
  const { data: allLenders } = useQuery<Lender[]>({
    queryKey: ["/api/lenders"],
  });

  // Fetch all sponsors
  const { data: allSponsors } = useQuery<Sponsor[]>({
    queryKey: ["/api/sponsors"],
  });


  if (!deal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-muted-foreground">Loading deal...</div>
      </div>
    );
  }


  // View mode with navigation
  return (
    <div className="flex flex-col h-full">
      {/* Enhanced Deal Navigation with vault checking */}
      <DealNavigationEnhanced
        dealId={dealId}
        dealName={deal.name}
        dealAddress={deal.address}
        dealStatus={deal.status}
        activeTab="vault2"
      />

      {vault ? (
        <>
          <DealVaultView
            deal={deal}
            vault={vault}
            user={user}
            vaultLenders={vaultLenders || []}
            allLenders={allLenders || []}
            allSponsors={allSponsors || []}
          />
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-muted-foreground mb-4">No vault exists for this deal yet.</div>
            <div className="text-sm text-muted-foreground">Click the Vault tab to create one.</div>
          </div>
        </div>
      )}
    </div>
  );
}