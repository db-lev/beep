import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Users, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Building,
  Shield,
  Crown,
  FolderOpen,
  Settings,
  CheckCircle,
  AlertTriangle,
  Copy,
  Move,
  Plus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import { PLACEMENT_STATUSES, isPositiveResponse, isNegativeResponse, getPlacementStatusLabel } from '@shared/placement-status';
import type { VaultTemplate, Placement } from '@shared/schema';
import { VaultTemplateService, TEMPLATE_ICON_MAP } from '@/lib/vault-templates';
import { LenderLogo } from '@/components/lenders/lender-logo';
import { cn } from '@/lib/utils';

const TEMPLATE_ICONS = {
  'shield': Shield,
  'crown': Crown,
  'folder-open': FolderOpen,
  'file-text': FileText,
  'settings': Settings,
  'building': Building,
};

interface VaultCreationWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  sourceVaultId?: string; // The vault to clone from
  suggestedLenderId?: string; // Lender that triggered creation
}

type WizardStep = 'template' | 'lenders' | 'configure' | 'confirm';

export function VaultCreationWizard({
  open,
  onOpenChange,
  dealId,
  sourceVaultId,
  suggestedLenderId
}: VaultCreationWizardProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Wizard state
  const [currentStep, setCurrentStep] = useState<WizardStep>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<VaultTemplate | null>(null);
  const [vaultName, setVaultName] = useState('');
  const [vaultDescription, setVaultDescription] = useState('');
  const [cloneFiles, setCloneFiles] = useState(true);
  const [selectedLenders, setSelectedLenders] = useState<Set<string>>(new Set());

  // Fetch deal data
  const { data: deal } = useQuery<any>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Fetch all placements for the deal
  const { data: placements = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/placements-with-details`],
    enabled: !!dealId && currentStep === 'lenders',
  });

  // Fetch all templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['vault-templates', 'all'],
    queryFn: async () => {
      return VaultTemplateService.getAllTemplates();
    },
    enabled: open, // Only fetch when modal is open
  });

  // Helper function to determine status grouping
  function getStatusGroup(status: string): string {
    const lowerStatus = status.toLowerCase();
    
    if (lowerStatus === PLACEMENT_STATUSES.NEW) {
      return 'Not Yet Contacted';
    } else if (isPositiveResponse(lowerStatus)) {
      return 'Engaged';
    } else if (lowerStatus === PLACEMENT_STATUSES.SENT || lowerStatus === PLACEMENT_STATUSES.LENDER_REVIEWING) {
      return 'Pending Response';
    } else if (isNegativeResponse(lowerStatus)) {
      return 'Not Interested';
    } else {
      return 'Other';
    }
  }

  // Group placements by status
  const groupedPlacements = useMemo(() => {
    const groups: Record<string, typeof placements> = {};
    
    placements.forEach((placement) => {
      const status = placement.status || 'new';
      const groupKey = getStatusGroup(status);
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(placement);
    });
    
    return groups;
  }, [placements]);

  // Auto-generate vault name based on template and context
  const generateVaultName = (template: VaultTemplate) => {
    const selectedLenderNames = placements
      .filter(p => selectedLenders.has(p.lenderId))
      .map(p => p.lender?.name || 'Lender')
      .slice(0, 2); // Just first two lenders for name
    
    return VaultTemplateService.generateVaultName(template, {
      dealName: deal?.name || deal?.address,
      lenderNames: selectedLenderNames,
      fallbackName: 'Deal'
    });
  };

  // Handle template selection
  const handleTemplateSelect = (template: VaultTemplate) => {
    setSelectedTemplate(template);
    setVaultDescription(template.description);
    setCloneFiles(!!template.defaultCloneFiles);
    
    // Pre-select suggested lender if provided
    if (suggestedLenderId) {
      setSelectedLenders(new Set([suggestedLenderId]));
    }
    
    setCurrentStep('lenders');
  };

  // Toggle lender selection
  const toggleLender = (lenderId: string) => {
    const newSelection = new Set(selectedLenders);
    if (newSelection.has(lenderId)) {
      newSelection.delete(lenderId);
    } else {
      newSelection.add(lenderId);
    }
    setSelectedLenders(newSelection);
  };

  // Create vault mutation
  const createVaultMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/vaults/create-from-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealId,
          templateId: selectedTemplate?.id,
          name: vaultName,
          description: vaultDescription,
          sourceVaultId,
          cloneFiles,
          lendersToMove: Array.from(selectedLenders),
          lendersToCopy: [], // Not using copy anymore
          triggerType: suggestedLenderId ? 'status_change' : 'manual'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create vault');
      }

      return response.json();
    },
    onSuccess: (vault) => {
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/vaults`] });
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}`] });
      
      toast({
        title: 'Vault created',
        description: `${vault.name} has been created successfully.`,
      });

      onOpenChange(false);
      setLocation(`/deals/${dealId}/vault?vaultId=${vault.id}`);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create vault. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleNext = () => {
    if (currentStep === 'template') {
      // Template already selected in handleTemplateSelect
    } else if (currentStep === 'lenders') {
      // Generate vault name after lenders are selected
      if (selectedTemplate) {
        setVaultName(generateVaultName(selectedTemplate));
      }
      setCurrentStep('configure');
    } else if (currentStep === 'configure') {
      if (!vaultName.trim()) {
        toast({
          title: 'Vault name required',
          description: 'Please enter a name for the vault.',
          variant: 'destructive',
        });
        return;
      }
      setCurrentStep('confirm');
    }
  };

  const handleBack = () => {
    if (currentStep === 'lenders') {
      setCurrentStep('template');
    } else if (currentStep === 'configure') {
      setCurrentStep('lenders');
    } else if (currentStep === 'confirm') {
      setCurrentStep('configure');
    }
  };

  const handleCreate = () => {
    createVaultMutation.mutate();
  };

  const renderTemplateSelection = () => {
    if (templatesLoading) {
      return (
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">Loading templates...</div>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {templates.map((template) => {
          const IconComponent = TEMPLATE_ICONS[template.icon as keyof typeof TEMPLATE_ICONS] || FileText;
          return (
            <button
              key={template.id}
              onClick={() => handleTemplateSelect(template)}
              className="w-full flex items-center gap-3 p-3 text-left border rounded hover:bg-muted transition-colors"
              data-testid={`template-${template.id}`}
            >
              <IconComponent className="h-5 w-5 text-muted-foreground shrink-0" />
              <div className="flex-1">
                <div className="font-medium text-sm">{template.name}</div>
                <div className="text-xs text-muted-foreground">{template.description}</div>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const renderLenderSelection = () => {
    // Order for status groups
    const statusGroupOrder = ['Engaged', 'Pending Response', 'Not Yet Contacted', 'Not Interested', 'Other'];

    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Select lenders to share this vault with. This will move them to the new vault and remove their access from the previous one.
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          {placements.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">
              No lenders added to this deal yet.
            </div>
          ) : (
            statusGroupOrder.map((groupName) => {
              const groupPlacements = groupedPlacements[groupName];
              if (!groupPlacements || groupPlacements.length === 0) return null;

              return (
                <div key={groupName} className="space-y-1">
                  {/* Group Header */}
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2">
                    {groupName}
                  </div>

                  {/* Lenders in this group */}
                  {groupPlacements.map((placement) => {
                    const isSelected = selectedLenders.has(placement.lenderId);
                    return (
                      <div
                        key={placement.id}
                        className={cn(
                          "relative flex cursor-pointer items-center p-2 rounded-md bg-white space-x-2 transition-colors group",
                          "hover:bg-muted"
                        )}
                        onClick={() => toggleLender(placement.lenderId)}
                      >
                        {/* Avatar */}
                        <LenderLogo
                          logoUrl={placement.lender?.logoUrl}
                          squareLogoUrl={placement.lender?.squareLogoUrl}
                          name={placement.lender?.name || ""}
                          size="sm"
                          className="relative shrink-0"
                        />
                        
                        {/* Stacked Text */}
                        <div className="grow min-w-0">
                          <div className="text-sm font-medium truncate">
                            {placement.lender?.name || 'Unknown Lender'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {placement.primaryContact ? 
                              `${placement.primaryContact.firstName} ${placement.primaryContact.lastName}` :
                              getPlacementStatusLabel(placement.status)
                            }
                          </div>
                        </div>

                        {/* Checkbox on the right */}
                        <div className="ml-auto flex items-center gap-2 shrink-0">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => {}}
                            onClick={(e) => e.stopPropagation()}
                            className="pointer-events-none"
                            data-testid={`checkbox-lender-${placement.lenderId}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {selectedLenders.size > 0 && (
          <div className="text-xs text-muted-foreground">
            {selectedLenders.size} lender{selectedLenders.size !== 1 ? 's' : ''} selected
          </div>
        )}
      </div>
    );
  };

  const renderConfiguration = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="vault-name">Vault Name</Label>
        <Input
          id="vault-name"
          value={vaultName}
          onChange={(e) => setVaultName(e.target.value)}
          placeholder="Enter vault name"
          data-testid="input-vault-name"
        />
      </div>

      <div>
        <Label htmlFor="vault-description">Description (optional)</Label>
        <Textarea
          id="vault-description"
          value={vaultDescription}
          onChange={(e) => setVaultDescription(e.target.value)}
          placeholder="Brief description of this vault's purpose"
          rows={3}
          data-testid="textarea-vault-description"
        />
      </div>

      {sourceVaultId && (
        <div className="flex items-start space-x-3">
          <Checkbox
            id="clone-files"
            checked={cloneFiles}
            onCheckedChange={(checked) => setCloneFiles(!!checked)}
            data-testid="checkbox-clone-files"
          />
          <div className="text-sm">
            <Label htmlFor="clone-files" className="font-normal cursor-pointer">
              Bring over existing files
            </Label>
            <p className="text-xs text-muted-foreground mt-1">
              Copy all files from the current vault to this new one
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderConfirmation = () => {
    const selectedLendersList = placements.filter(p => selectedLenders.has(p.lenderId));
    
    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Review and confirm your vault settings.
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <div className="font-medium">Name</div>
            <div className="text-muted-foreground">{vaultName}</div>
          </div>

          {vaultDescription && (
            <div>
              <div className="font-medium">Description</div>
              <div className="text-muted-foreground">{vaultDescription}</div>
            </div>
          )}

          {selectedTemplate && (
            <div>
              <div className="font-medium">Template</div>
              <div className="text-muted-foreground">{selectedTemplate.name}</div>
            </div>
          )}

          {sourceVaultId && (
            <div>
              <div className="font-medium">Files</div>
              <div className="text-muted-foreground">
                {cloneFiles ? 'Will copy files from existing vault' : 'Starting with empty vault'}
              </div>
            </div>
          )}

          {selectedLendersList.length > 0 && (
            <div>
              <div className="font-medium">Lenders to Move</div>
              <div className="text-muted-foreground">
                {selectedLendersList.map(p => p.lender?.name || 'Unknown').join(', ')}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                These lenders will be moved to this vault and lose access to the previous one
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const getStepContent = () => {
    switch (currentStep) {
      case 'template':
        return renderTemplateSelection();
      case 'lenders':
        return renderLenderSelection();
      case 'configure':
        return renderConfiguration();
      case 'confirm':
        return renderConfirmation();
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'template':
        return 'Choose Template';
      case 'lenders':
        return 'Who to Share With';
      case 'configure':
        return 'Configure Vault';
      case 'confirm':
        return 'Review & Create';
      default:
        return '';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'template':
        return 'Select a template that matches your vault purpose';
      case 'lenders':
        return 'Choose which lenders will have access to this vault';
      case 'configure':
        return 'Customize your vault settings';
      case 'confirm':
        return 'Confirm everything looks good';
      default:
        return '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{getStepTitle()}</DialogTitle>
          <DialogDescription>
            {getStepDescription()}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {getStepContent()}
        </div>

        <DialogFooter>
          <div className="flex justify-between w-full">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 'template' || createVaultMutation.isPending}
              className={currentStep === 'template' ? 'invisible' : ''}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createVaultMutation.isPending}
              >
                Cancel
              </Button>
              
              {currentStep === 'confirm' ? (
                <Button
                  onClick={handleCreate}
                  disabled={createVaultMutation.isPending}
                  data-testid="button-create-vault"
                >
                  {createVaultMutation.isPending ? (
                    <>Creating...</>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-1" />
                      Create Vault
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={
                    (currentStep === 'lenders' && selectedLenders.size === 0) ||
                    createVaultMutation.isPending
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}