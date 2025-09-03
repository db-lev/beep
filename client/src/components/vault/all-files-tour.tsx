import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useLocation } from 'wouter';
import { useDemo } from '@/contexts/DemoContext';
import { generateDemoDealData } from '@/lib/demo-data-generator';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

interface TourStep {
  title: string;
  description: string;
  isAction?: boolean;
}

const tourSteps: TourStep[] = [
  {
    title: "All Files",
    description: "This is the central document hub. Here you can view, organize, and manage all documents across your deals. What's important to note is that all files are managed here as a single record, and files can be re-used across multiple deals and vaults."
  },
  {
    title: "Smart Folders",
    description: "Use the filter tabs to view auto-organized foles: These folders group files by recency, by deal, by type, sponsor- and we can create other additional smart folders as needed"
  },
  {
    title: "Create a First Deal",
    description: "Let's create a demo deal to explore how files and documents work within the deal workflow. We'll set up a property with some initial files already added.",
    isAction: true
  }
];

export function AllFilesTour() {
  const { isDemoMode, setIsDemoMode } = useDemo();
  const [location, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isCreatingDeal, setIsCreatingDeal] = useState(false);
  
  // Fetch files to associate with demo deal
  const { data: files = [] } = useQuery<any[]>({
    queryKey: ["/api/files"],
    enabled: isVisible
  });

  // Show tour when user is in demo mode and on the All Files page
  useEffect(() => {
    if (isDemoMode && location === '/files/shared') {
      setIsVisible(true);
      setCurrentStep(0);
    } else {
      setIsVisible(false);
    }
  }, [isDemoMode, location]);
  
  // Log demo mode state
  useEffect(() => {
  }, [isDemoMode, location]);

  if (!isVisible) {
    return null;
  }

  const createDemoDeal = async () => {
    setIsCreatingDeal(true);
    try {
      // Generate demo deal data
      const dealData = generateDemoDealData();
      
      // Create the deal
      const response = await apiRequest('POST', '/api/deals', dealData);
      const newDeal = await response.json();
      
      // Associate 2-3 random files with the deal (simulating AI recommendations)
      if (files.length > 0) {
        const filesToAssociate = files.slice(0, Math.min(3, files.length));
        for (const file of filesToAssociate) {
          await apiRequest('POST', `/api/files/${file.id}/deals`, { dealId: newDeal.id });
        }
      }
      
      // Invalidate and refetch the deals cache to ensure the new deal is available
      await queryClient.invalidateQueries({ queryKey: ['/api/deals'] });
      await queryClient.refetchQueries({ queryKey: ['/api/deals'] });
      
      // Show success message
      toast.success('Demo deal created! Navigating to your deal...');
      
      // Small delay for UI smoothness, then navigate
      setTimeout(() => {
        setLocation(`/deals/${newDeal.id}`);
        // Demo mode continues - DealTour will pick it up
      }, 500);
    } catch (error) {
      toast.error('Failed to create demo deal');
    } finally {
      setIsCreatingDeal(false);
    }
  };

  const handleNext = async () => {
    if (currentStep === tourSteps.length - 1) {
      // Last step - create the demo deal
      await createDemoDeal();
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

  const currentStepData = tourSteps[currentStep];

  return createPortal(
    <div className="fixed bottom-6 right-6 z-[9999] w-[380px]">
      <div className="bg-black rounded-lg shadow-2xl p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h5 className="text-base font-bold text-white pr-2">
            {currentStepData.title}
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
          {currentStepData.description}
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
            disabled={currentStep === 0 || isCreatingDeal}
            className="text-white hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          
          {currentStep === tourSteps.length - 1 ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              disabled={isCreatingDeal}
              className="h-8 min-w-[120px]"
            >
              {isCreatingDeal ? (
                <>
                  <Sparkles className="h-4 w-4 mr-1 animate-pulse" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-1" />
                  Create Demo Deal
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              className="h-8"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}