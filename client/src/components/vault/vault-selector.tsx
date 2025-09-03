import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChevronDown, Plus, FileText, Users, User, Info, Check, Eye } from "lucide-react";
import { VaultCreationWizard } from "./vault-creation-wizard";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface Vault {
  id: string;
  dealId: string;
  name: string;
  description?: string;
  isLenderSpecific?: boolean;
  createdAt: Date | string;
}

interface VaultSelectorProps {
  vaults: Vault[];
  currentVaultId?: string;
  dealId: string;
  onVaultChange?: (vaultId: string) => void;
}

export function VaultSelector({ 
  vaults, 
  currentVaultId, 
  dealId,
  onVaultChange 
}: VaultSelectorProps) {
  const [, setLocation] = useLocation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const { data: deal } = useQuery<{ id: string; name: string; address?: string }>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId
  });
  
  const currentVault = vaults.find(v => v.id === currentVaultId) || vaults[0];
  
  const handleVaultSelect = (vaultId: string) => {
    if (onVaultChange) {
      onVaultChange(vaultId);
    } else {
      // Default behavior: update to VaultStandalone
      setLocation(`/vault/${vaultId}`);
    }
  };

  const getVaultIcon = (vault: Vault) => {
    if (vault.isLenderSpecific) {
      return <User className="h-4 w-4" />;
    }
    return <Users className="h-4 w-4" />;
  };

  const getVaultTypeLabel = (vault: Vault) => {
    if (vault.isLenderSpecific) {
      return "Lender-specific";
    }
    return "Shared";
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="has-[>svg]:px-1 has-[>svg]:py-1 h-auto"
              data-tour="vault-title-dropdown"
            >
              {currentVault ? `${currentVault.name}: ${deal?.name || "Unknown Deal"}` : "Select Vault"}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[280px]">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Vaults</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-5 w-5 text-muted-foreground"
                    >
                      <Info className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-xs">
                    <p className="font-medium mb-1">About Vaults</p>
                    <p className="text-xs">
                      Vaults let you organize and share different sets of documents with lenders. Create multiple vaults to customize what each lender group sees.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator />
            
            {/* List of vaults */}
            {vaults.map((vault) => (
              <DropdownMenuItem
                key={vault.id}
                onClick={() => handleVaultSelect(vault.id)}
                className="flex items-start gap-3 py-2"
              >
                <div className="mt-0.5">
                  {getVaultIcon(vault)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">
                      {vault.name}: {deal?.name || "Unknown Deal"}
                    </span>
                    {vault.id === currentVaultId && (
                      <Check className="h-3 w-3 text-primary shrink-0" />
                    )}
                  </div>
                  {vault.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {vault.description}
                    </p>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {getVaultTypeLabel(vault)}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
            
            <DropdownMenuSeparator />
            
            {/* Create new vault option */}
            <DropdownMenuItem
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 text-primary"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Vault</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

      </div>

      {/* Create Vault Modal */}
      <VaultCreationWizard
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        dealId={dealId}
        sourceVaultId={currentVaultId}
      />
    </>
  );
}