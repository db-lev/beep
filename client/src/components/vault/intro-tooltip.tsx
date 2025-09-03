import { useState, useEffect } from 'react';
import { TooltipTour } from '@/components/ui/tooltip-tour';

export function IntroTooltip() {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    // Check if the intro has been dismissed before
    const introDismissed = localStorage.getItem('introTooltipDismissed');
    if (!introDismissed) {
      // Show intro after a brief delay to ensure sidebar is rendered
      setTimeout(() => setShowIntro(true), 500);
    }
  }, []);

  const handleDismiss = () => {
    setShowIntro(false);
    localStorage.setItem('introTooltipDismissed', 'true');
  };

  const handleAction = () => {
    setShowIntro(false);
    localStorage.setItem('introTooltipDismissed', 'true');
  };

  if (!showIntro) {
    return null;
  }

  return (
    <TooltipTour
      target='[data-demo-target="what-is-vault"]'
      title="Get familiar with Vault"
      description="'What is Vault?' opens a modal explaining the product. Keep the Tour toggle on for an interactive walkthrough."
      placement="right"
      isVisible={showIntro}
      onDismiss={handleDismiss}
      onAction={handleAction}
      actionText="Got it"
    />
  );
}