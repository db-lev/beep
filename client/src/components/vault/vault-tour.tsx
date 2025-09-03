import { useDemo } from '@/contexts/DemoContext';
import { TooltipTour } from '@/components/ui/tooltip-tour';
import { TourIntroModal } from '@/components/vault/tour-intro-modal';
import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';

export function VaultTour() {
  const { isDemoMode, setIsDemoMode } = useDemo();
  const [showTooltip, setShowTooltip] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [location, setLocation] = useLocation();
  const prevDemoMode = useRef(isDemoMode);

  // Show tooltip when demo mode is activated or reactivated (reset)
  useEffect(() => {
    // Reset dismissed state when demo mode is turned back on (for reset functionality)
    if (!prevDemoMode.current && isDemoMode) {
      setDismissed(false);
    }
    prevDemoMode.current = isDemoMode;
    
    if (isDemoMode && !dismissed && location !== '/files/shared') {
      setShowTooltip(true);
    }
  }, [isDemoMode, dismissed, location]);

  // Don't show this tour if we're already on the All Files page
  // The AllFilesTour will handle the tour for that page
  useEffect(() => {
    if (isDemoMode && location === '/files/shared') {
      setDismissed(true);
      setShowTooltip(false);
    }
  }, [location, isDemoMode]);

  // Only show if demo mode is on, not dismissed, and NOT on the storage page
  if (!isDemoMode || dismissed || location === '/files/shared') {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    setIsDemoMode(false);
  };

  const handleAction = () => {
    // Navigate to All Files page
    setLocation('/files/shared');
    // Don't turn off demo mode - let the All Files tour take over
  };

  return (
    <>
      {showTooltip && (
        <TooltipTour
          target='[data-demo-target="all-files"]'
          title="Let's Start with All Files"
          description="Click on 'All Files' to explore the document management system. This is a central hub for organizing all files across deals, types, sponsors, and files that haven't been used yet."
          placement="right"
          isVisible={showTooltip}
          onDismiss={handleDismiss}
          onAction={handleAction}
          actionText="Next"
        />
      )}
    </>
  );
}