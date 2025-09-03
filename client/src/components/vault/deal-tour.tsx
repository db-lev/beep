import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useLocation, useParams } from 'wouter';
import { useDemo } from '@/contexts/DemoContext';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TooltipTour } from '@/components/ui/tooltip-tour';

interface TourStep {
  id: string;
  title: string;
  description: string;
  target?: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  isAction?: boolean;
  onAction?: () => void | Promise<void>;
  showGenerateOption?: boolean;
  onGenerate?: () => void | Promise<void>;
}

export function DealTour() {
  const { isDemoMode, setIsDemoMode } = useDemo();
  const [location, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tourPhase, setTourPhase] = useState<'overview' | 'resources' | 'vault-setup' | 'vault-preview' | 'add-lenders' | 'launch' | 'post-launch' | 'live-vault' | 'complete'>('overview');
  
  // Extract dealId from location path
  const dealIdMatch = location.match(/\/deals\/([^/]+)/);
  const dealId = dealIdMatch ? dealIdMatch[1] : null;
  
  // Fetch deal data - always fetch to check if it's a demo deal
  const { data: deals } = useQuery<any[]>({
    queryKey: ['/api/deals'],
    enabled: !!dealId // Always fetch when we have a dealId
  });
  
  const { data: dealFiles = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/files`],
    enabled: !!dealId // Always fetch when we have a dealId
  });
  
  const { data: dealFolders = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/folders`],
    enabled: !!dealId // Always fetch when we have a dealId
  });
  
  const { data: placements = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/placements-with-details`],
    enabled: !!dealId // Always fetch when we have a dealId
  });
  
  const { data: vaults = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/vaults`],
    enabled: !!dealId
  });
  
  const deal = deals?.find(d => d.id === dealId);
  const hasFiles = dealFiles.length > 2; // More than just the auto-generated file + one more
  const hasFolders = dealFolders.length > 0;
  const hasLenders = placements.length > 0;
  const hasLaunchedLenders = placements.some(p => p.status && p.status.toLowerCase() !== 'new');

  // Define tour steps based on phase
  const getTourSteps = (): TourStep[] => {
    switch (tourPhase) {
      case 'overview':
        // Check if we've already completed the resources phase (have files and folders)
        const shouldShowMemo = hasFiles && hasFolders;
        
        if (shouldShowMemo) {
          return [
            {
              id: 'setup-vault',
              title: 'Set Up Your Vault',
              description: 'Now that your files are organized, let\'s set up your vault for lender distribution. Click here to go to your vault and generate an offering memorandum.',
              target: '[data-tour="prepare-deal-package-step"]',
              placement: 'bottom',
              isAction: true,
              onAction: () => {
                // Navigate to vault
                const vault = vaults?.find(v => v.dealId === dealId);
                if (vault) {
                  setIsVisible(false);
                  setLocation(`/deals/${dealId}/vault/${vault.id}`);
                  // After navigation, show vault setup phase
                  setTimeout(() => {
                    setTourPhase('vault-setup');
                    setCurrentStep(0);
                    setIsVisible(true);
                  }, 500);
                }
              }
            }
          ];
        }
        
        return [
          {
            id: 'resources-tab-intro',
            title: 'Deal Created!',
            description: 'Great! Your demo deal is ready. Let\'s check out the new Resources tab to see how our central storage system works.',
            target: '[data-tour="resources-tab"]',
            placement: 'bottom',
            isAction: true,
            onAction: () => {
              // Hide current modal before navigating
              setIsVisible(false);
              setLocation(`/deals/${dealId}/resources`);
              // After navigation, show resources phase
              setTimeout(() => {
                setTourPhase('resources');
                setCurrentStep(0);
                setIsVisible(true);
              }, 500);
            }
          }
        ];
      
      case 'resources':
        return [
          {
            id: 'resources-overview',
            title: 'Deal Resources 2.0',
            description: 'Notice how your deal already has files? Our AI found and associated relevant documents from email attachments and docs for this sponsor. Everything here is stored in central storage for easy access across all deals.'
          },
          {
            id: 'smart-management',
            title: 'Smart File Management',
            description: 'You can upload files, create folders, pull from past deals, and more. Uploading mutiple files at once now tags them with AI. You can also request files from others.'
          },
          {
            id: 'add-content',
            title: 'Add Content to This Deal',
            description: 'Let\'s add content to demonstrate our file system. We\'ll create a Property Financial Statement and link an existing file to show how documents can be shared across multiple deals.',
            target: '[data-tour="add-content-button"]',
            placement: 'bottom',
            isAction: true,
            showGenerateOption: true,
            onGenerate: async () => {
              await generateDemoFiles();
            }
          },
          {
            id: 'add-folder',
            title: 'Better Organization',
            description: 'Create folders for better organization and send file requests. You can create unlimited folders with any level of nesting.',
            target: '[data-tour="add-folder-button"]',
            placement: 'left',
            isAction: true,
            showGenerateOption: true,
            onGenerate: async () => {
              await generateDemoFolder();
            }
          },
          {
            id: 'organize-files',
            title: 'Files Organized!',
            description: 'Perfect! Your files are now organized in the "Due Diligence Documents" folder. The folder structure helps keep your deal materials organized. Let\'s continue to the Overview tab to prepare your deal package.',
            isAction: true,
            onAction: () => {
              // Hide current tooltip before navigating
              setIsVisible(false);
              // Navigate to overview
              setLocation(`/deals/${dealId}`);
              // After navigation, show the memo generation step
              setTimeout(() => {
                // Move to overview phase to show generate memo step
                setTourPhase('overview');
                setCurrentStep(0);
                setIsVisible(true);
              }, 500);
            }
          }
        ];
      
      case 'vault-setup':
        return [
          {
            id: 'generate-om',
            title: 'Generate Your Offering Memorandum',
            description: 'Click "Generate OM" to create an AI-powered Offering Memorandum. This will become your featured file that lenders see first when accessing your vault.',
            target: '[data-tour="generate-om-button"]',
            placement: 'bottom',
            isAction: true,
            showGenerateOption: true,
            onGenerate: async () => {
              await generateMemo();
            }
          }
        ];
      
      case 'vault-preview':
        return [
          {
            id: 'vault-welcome',
            title: 'Preview your Auto-Created Vault!',
            description: 'This is a preview of your vault. You can choose which files and folders to include and how to organize them. We\'ll offer more robust customization options soon'
          },
          {
            id: 'vault-package',
            title: 'Enhanced Permissions and Tracking',
            description: 'Each lender will get their own unique access link with customizable permissions. Feel free to check out the global Vault settings in the share tab.'
          },
          {
            id: 'vault-ready',
            title: 'Lets add Lender',
            description: 'Let\'s add lenders to your deal so they can access this vault.',
            isAction: true,
            onAction: () => {
              // Navigate to outreach tab
              setIsVisible(false);
              setLocation(`/deals/${dealId}/outreach`);
              setTimeout(() => {
                setTourPhase('add-lenders');
                setCurrentStep(0);
                setIsVisible(true);
              }, 500);
            }
          }
        ];

      case 'add-lenders':
        return [
          {
            id: 'outreach-intro',
            title: 'Add Lenders to Deal',
            description: 'Now let\'s add lenders to your deal. Nothing new here',
            target: '[data-tour="add-lenders-button"]',
            placement: 'bottom',
            isAction: true,
            showGenerateOption: true,
            onGenerate: async () => {
              await generateDemoLenders();
            }
          },
          {
            id: 'lenders-added',
            title: 'Lenders Added!',
            description: 'Great! You\'ve added 5 lenders to your deal. Now let\'s launch the deal and send them your opportunity.',
            target: '[data-tour="launch-deal-button"]',
            placement: 'bottom',
            isAction: true,
            onAction: () => {
              // Navigate to launch page
              setIsVisible(false);
              setLocation(`/deals/${dealId}/launch-email`);
              setTimeout(() => {
                setTourPhase('launch');
                setCurrentStep(0);
                setIsVisible(true);
              }, 500);
            }
          }
        ];
      
      case 'launch':
        return [
          {
            id: 'email-composer',
            title: 'Compose Your Outreach',
            description: 'Just as always, you can customize the message, add variables, and include attachments. Attachments from this deal are easy to add.'
          },
          {
            id: 'vault-sidebar',
            title: 'Vault Access Management',
            description: 'The sidebar shows your vault settings for any last minute changes. You can choose to share unique cvault links with each lender now, or include them in future emails. You can always copy a lenders unique link from the Vault page for adhoc sharing.'
          },
          {
            id: 'attachments',
            title: 'Include Attachments',
            description: 'You can attach files directly in your email. Select any files from your vault to include with the outreach. Feel free to upload new files or pull from existing files not yet on this deal'
          },
          {
            id: 'preview-send',
            title: 'Preview Your Message',
            description: 'Review your email before sending. Make sure everything looks perfect!',
            target: '[data-tour="preview-send-button"]',
            placement: 'left',
            isAction: true,
            onAction: () => {
              // When user clicks Next OR the preview button, show the preview modal
              const previewButton = document.querySelector('[data-tour="preview-send-button"]') as HTMLButtonElement;
              if (previewButton) {
                previewButton.click();
              }
              // Move to next step after a short delay
              setTimeout(() => {
                setCurrentStep(4);
              }, 500);
            }
          },
          {
            id: 'send-ready',
            title: 'Now Let\'s Send It Out!',
            description: 'If you included vault links and attachments, they\'ll be sent. But we can always send them later.',
            target: '[data-tour="send-button"]',
            placement: 'left',
            isAction: true,
            onAction: async () => {
              // Actually launch the deal by clicking the real Send button
              const sendButton = document.querySelector('[data-tour="send-button"]') as HTMLButtonElement;
              if (sendButton) {
                sendButton.click();
              }
            }
          }
        ];
      
      case 'post-launch':
        return [
          {
            id: 'go-to-vault',
            title: 'Great, our deal is launched!',
            description: 'Let\'s go see the vault in its live state! Click on the Vault tab above to continue.',
            target: '[data-tour="vault-tab"]',
            placement: 'bottom',
            isAction: true,
            onAction: () => {
              // Navigate to vault when user clicks Next
              setLocation(`/deals/${dealId}/vault`);
            }
          }
        ];
      
      case 'live-vault':
        return [
          {
            id: 'share-vault-action',
            title: 'Preview the LIVE Vault!!',
            description: 'Come here anytime to manage access and share vaults with lenders and other stakeholders.',
            target: '[data-tour="share-button"]',
            placement: 'left',
            isAction: true,
            onAction: () => {
              // Click the share button to open the popover
              const shareButton = document.querySelector('[data-tour="share-button"]') as HTMLButtonElement;
              if (shareButton) {
                shareButton.click();
              }
              // Move to next step
              setTimeout(() => {
                setCurrentStep(1);
              }, 500);
            }
          },
          {
            id: 'manage-access',
            title: 'Manage Access',
            description: 'Manage access of all lenders in the settings tab, or manage lender access and permissions lender to lender in the Share tab. You can even click into a lender and decide to build them a private vault!',
            target: '[data-tour="share-popover-content"]',
            placement: 'left',
            isAction: false
          },
          {
            id: 'vault-dropdown',
            title: 'Preview and Clone',
            description: 'You\'re previewing your basic vault, shared with all lenders. But you can create private vaults with unique files and share it with individual lenders as deals progress.',
            target: '[data-tour="vault-title-dropdown"]',
            placement: 'right',
            isAction: false
          },
          {
            id: 'tour-complete',
            title: 'What\'s coming next',
            description: 'We\'re building out the checklist functionality as deals move to closing, and working on a better Lender Experience with the ability to share Vaults and request additional files. For now- feel free to go poje around more.',
            placement: 'bottom',
            isAction: true,
            onAction: () => {
              // Clear tour progress for this deal
              localStorage.removeItem(`tourProgress_${dealId}`);
              setIsDemoMode(false);
              setIsVisible(false);
              toast.success('🎉 Tour completed! You\'re ready to manage deals like a pro.');
            }
          }
        ];
      
      default:
        return [];
    }
  };

  const tourSteps = getTourSteps();
  const currentTourStep = tourSteps[currentStep];

  // Save tour progress whenever it changes
  useEffect(() => {
    if (isDemoMode && dealId && isVisible) {
      const progress = {
        dealId,
        tourPhase,
        currentStep,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(`tourProgress_${dealId}`, JSON.stringify(progress));
    }
  }, [tourPhase, currentStep, dealId, isDemoMode, isVisible]);

  // Show tour when arriving at deal page in demo mode
  useEffect(() => {
    
    // Simplified check - if on a deal page
    if (location.startsWith('/deals/') && dealId) {
      // Wait for deals to load
      if (!deals) {
        return;
      }
      
      // Check if this is a demo deal (created by demo user)
      const isDemoDeal = deal?.createdBy === '3c08aba6-b653-429e-8d9b-168c2527c9d4'; // Lev Demo user ID
      
      if (isDemoDeal) {
        // NEW: Detect when we're on outreach tab after launching (placements are sent)
        if (isDemoMode && tourPhase === 'launch' && location.includes('/outreach') && hasLaunchedLenders) {
          setTourPhase('post-launch');
          setCurrentStep(0);
          setIsVisible(true);
          return; // Exit early to let the phase change take effect
        }
        
        // Transition from post-launch to live-vault when arriving at vault
        if (isDemoMode && tourPhase === 'post-launch' && location.includes('/vault')) {
          setTourPhase('live-vault');
          setCurrentStep(0);
          setIsVisible(true);
          return; // Exit early to let the phase change take effect
        }
        
        // Resume feature has been disabled
        // The tour progress is still saved but no longer prompts to resume
        
        if (isDemoMode && !isVisible) {
          // Demo mode is on but tour not visible - show it
          setIsVisible(true);
        }
      } else {
        // Not a demo deal - hide tour
        if (isVisible) {
          setIsVisible(false);
        }
      }
    } else if (!location.startsWith('/deals/')) {
      // Not on a deal page
      setIsVisible(false);
    }
  }, [location, dealId, deals, isDemoMode, tourPhase, hasLaunchedLenders]);

  // Helper functions for generating demo data
  const generateDemoFiles = async () => {
    setIsGenerating(true);
    try {
      toast.info('Generating demo files...');

      // Create 1 new file and link 1 existing file
      const newFile = {
        name: 'Property Financial Statement 2024.pdf',
        type: 'pdf',
        size: 1200000,
        documentTypeId: 30,
        uploadedBy: 'f16aed57-3e58-4788-a1e4-3358eb01845e'
      };

      // Create the new file
      const fileResponse = await apiRequest('POST', '/api/files', newFile);
      const createdFile = await fileResponse.json();
      
      // Link existing "BK LoE Charles.pdf" file (demonstrates multi-deal file sharing)
      const EXISTING_FILE_ID = 'ff41c4e9-adcc-47c4-b47b-2c54b8430686';
      
      // Add both files to the deal (new file + existing file)
      await apiRequest('PATCH', `/api/deals/${dealId}/files`, {
        addFileIds: [createdFile.id, EXISTING_FILE_ID],
        removeFileIds: []
      });

      // CRITICAL FIX: Invalidate and refetch to ensure UI updates immediately
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      
      // Also invalidate and refetch related queries
      await queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/folders`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/folders`] });
      
      // Small delay to ensure UI has time to render the updates
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success('Demo files added successfully!');
      
      // Move to next step
      setCurrentStep(currentStep + 1);
    } catch (error) {
      toast.error('Failed to generate demo files');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateDemoFolder = async () => {
    setIsGenerating(true);
    try {
      toast.info('Creating demo folder...');

      const folderResponse = await apiRequest('POST', '/api/folders', {
        name: 'Due Diligence Documents',
        parentId: null,
        dealId
      });

      const folder = await folderResponse.json();

      // Move some files to the folder
      const filesResponse = await fetch(`/api/deals/${dealId}/files`);
      const files = await filesResponse.json();
      
      if (files.length > 0) {
        const filesToMove = files.slice(0, 2);
        for (const file of filesToMove) {
          await apiRequest('PATCH', `/api/files/${file.id}`, {
            folderId: folder.id,
            dealId
          });
        }
      }

      // CRITICAL FIX: Invalidate and refetch ALL relevant queries to ensure UI updates immediately
      // IMPORTANT: files-view uses /api/folders NOT /api/deals/{id}/folders
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      await queryClient.invalidateQueries({ queryKey: ["/api/folders"] }); // This is what files-view actually uses!
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/folders`] });
      
      // Force refetch to ensure the folder appears immediately
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      await queryClient.refetchQueries({ queryKey: ["/api/folders"] }); // This is what files-view actually uses!
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/folders`] });
      
      // Small delay to ensure UI has time to render the updates
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success('Demo folder created with files!');
      
      // CRITICAL: Advance to next step and ensure it persists
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      
      // Force a slight delay to ensure state updates properly
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      toast.error('Failed to create demo folder');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMemo = async () => {
    setIsGenerating(true);
    try {
      toast.info('Generating deal memo...');
      
      const response = await apiRequest('POST', `/api/deals/${dealId}/create-memo`, {});
      await response.json();
      
      // Invalidate and refetch vault data to ensure it's immediately available
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/vaults`] }); // Fixed: correct query key for vault page
      await queryClient.invalidateQueries({ queryKey: ['/api/vaults'] });
      
      // Force refetch to ensure vault appears immediately
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/vaults`] });
      
      toast.success('Deal package created! Your vault is ready!');
      
      // Hide current tooltip and navigate to vault
      setIsVisible(false);
      setTimeout(() => {
        setLocation(`/deals/${dealId}/vault`);
        // After navigation, show vault preview phase
        setTimeout(() => {
          setTourPhase('vault-preview');
          setCurrentStep(0);
          setIsVisible(true);
        }, 500);
      }, 1000);
    } catch (error) {
      toast.error('Failed to generate memo');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateDemoLenders = async () => {
    setIsGenerating(true);
    try {
      toast.info('Adding demo lenders...');

      const lendersResponse = await fetch('/api/lenders');
      const allLenders = await lendersResponse.json();
      
      const demoLenders = allLenders.slice(0, 5);
      const lenderIds = demoLenders.map((lender: any) => lender.id);
      
      // Use the bulk endpoint to create all placements at once
      await apiRequest('POST', `/api/deals/${dealId}/placements/bulk`, {
        lenderIds
      });

      // CRITICAL FIX: Must invalidate BOTH query key formats!
      // Some components use array format: ["/api/deals", dealId, "placements-with-details"]
      // Others use string format: [`/api/deals/${dealId}/placements-with-details`]
      
      // Array format (for Outreach page)
      await queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "placements-with-details"] });
      await queryClient.refetchQueries({ queryKey: ["/api/deals", dealId, "placements-with-details"] });
      
      // String format (for Launch Email sidebar and other components)
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/placements-with-details`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/placements-with-details`] });
      
      // Also invalidate related queries with both formats
      await queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "placements"] });
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/placements`] });
      await queryClient.refetchQueries({ queryKey: ["/api/deals", dealId, "placements"] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/placements`] });
      
      // Small delay to ensure UI updates
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success('5 lenders added to your deal!');
      setCurrentStep(currentStep + 1);
    } catch (error) {
      toast.error('Failed to add demo lenders');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (currentTourStep?.onAction) {
      currentTourStep.onAction();
    } else if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDemoMode(false);
  };

  if (!isVisible || !currentTourStep) {
    return null;
  }
  

  // Use TooltipTour for action steps with targets
  if (currentTourStep.target) {
    // For steps with generate option, handle it through onAction
    const handleAction = async () => {
      if (currentTourStep.showGenerateOption && currentTourStep.onGenerate) {
        await currentTourStep.onGenerate();
      } else if (currentTourStep.onAction) {
        await currentTourStep.onAction();
      } else {
        handleNext();
      }
    };
    
    return (
      <TooltipTour
        target={currentTourStep.target}
        title={currentTourStep.title}
        description={currentTourStep.description}
        placement={currentTourStep.placement || 'bottom'}
        isVisible={true}
        onDismiss={handleDismiss}
        onAction={handleAction}
        actionText={isGenerating ? "Generating..." : (currentTourStep.showGenerateOption ? "Generate for me" : "Next")}
      />
    );
  }

  // Educational tooltip (bottom-right) - Match VaultTour and AllFilesTour style
  return createPortal(
    <div className="fixed bottom-6 right-6 z-[9999] w-[380px]">
      <div className="bg-black rounded-lg shadow-2xl p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h5 className="text-base font-bold text-white pr-2">
            {currentTourStep.title}
          </h5>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 -mt-1 -mr-1 text-white hover:text-white hover:bg-white/10"
            onClick={handleDismiss}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
        
        {/* Description */}
        <p className="text-sm text-white/90 mb-5 leading-relaxed">
          {currentTourStep.description}
        </p>
        
        {/* Progress Dots */}
        <div className="flex items-center justify-center gap-1.5 mb-4">
          {tourSteps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`h-2 w-2 rounded-full transition-all ${
                index === currentStep 
                  ? 'bg-white w-6' 
                  : 'bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>
        
        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrevious}
            disabled={currentStep === 0 || isGenerating}
            className="text-white hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          
          <div className="flex items-center gap-2">
            {currentTourStep.showGenerateOption && (
              <Button
                variant="secondary"
                size="sm"
                onClick={currentTourStep.onGenerate}
                disabled={isGenerating}
                className="h-8 min-w-[120px]"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                {isGenerating ? 'Generating...' : 'Generate for me'}
              </Button>
            )}
            
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              className="h-8"
            >
              {currentTourStep.isAction ? 'Continue' : 'Next'}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}