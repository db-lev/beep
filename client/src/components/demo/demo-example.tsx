// Example usage of the reusable DemoTooltip component
// This shows how to use the component directly without the context wrapper

import { useState } from 'react';
import { DemoTooltip } from '@/components/ui/demo-tooltip';
import { Button } from '@/components/ui/button';

export function DemoExample() {
  const [showTooltip, setShowTooltip] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowTooltip(false);
      setCurrentStep(1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    setShowTooltip(false);
    setCurrentStep(1);
  };

  // Example steps with different placements
  const steps = [
    {
      target: '[data-demo="example-button"]',
      title: 'Top Placement Example',
      description: 'This tooltip appears above the target element. Perfect for elements at the bottom of the screen.',
      placement: 'top' as const,
    },
    {
      target: '[data-demo="example-button"]',
      title: 'Right Placement Example',
      description: 'This tooltip appears to the right of the target element. Great for sidebar items.',
      placement: 'right' as const,
    },
    {
      target: '[data-demo="example-button"]',
      title: 'Bottom Placement Example',
      description: 'This tooltip appears below the target element. The default placement for most use cases.',
      placement: 'bottom' as const,
    },
    {
      target: '[data-demo="example-button"]',
      title: 'Left Placement Example',
      description: 'This tooltip appears to the left of the target element. Useful for right-aligned elements.',
      placement: 'left' as const,
    },
  ];

  const currentStepData = steps[currentStep - 1];

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Button
        onClick={() => setShowTooltip(!showTooltip)}
        data-demo="example-button"
        data-testid="button-demo-example"
      >
        Toggle Demo Tooltip
      </Button>

      {showTooltip && (
        <DemoTooltip
          target={currentStepData.target}
          title={currentStepData.title}
          description={currentStepData.description}
          placement={currentStepData.placement}
          stepNumber={currentStep}
          totalSteps={steps.length}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onSkip={handleSkip}
          isVisible={showTooltip}
        />
      )}
    </div>
  );
}

// Usage in your pages:
// 1. Import the component: import { DemoTooltip } from '@/components/ui/demo-tooltip';
// 2. Add data attributes to target elements: data-demo-target="your-target-id"
// 3. Use the component with proper props:
/*
<DemoTooltip
  target='[data-demo-target="create-deal"]'
  title="Create Your First Deal"
  description="Click here to create a new deal and start organizing your documents."
  placement="right"
  stepNumber={1}
  totalSteps={1}
  onNext={() => console.log('Next clicked')}
  onSkip={() => console.log('Skip clicked')}
  isVisible={true}
/>
*/