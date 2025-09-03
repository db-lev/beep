import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { LevSparkle } from "@/components/icons/lev-sparkle";
import propertyImage from "@assets/image_1754757881860.png";
import sampleOMImage from "@assets/Sample OM_1754760574906.jpg";

interface DealPackageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  dealName: string;
}

export function DealPackageModal({
  open,
  onOpenChange,
  dealId,
  dealName,
}: DealPackageModalProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [, setLocation] = useLocation();

  const createMemoMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/deals/${dealId}/create-memo`, {
        type: "lev-memo"
      });
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
      
      // Show confirmation modal
      setIsCreating(false);
      setShowConfirmation(true);
    },
    onError: (error: any) => {
      toast({
        title: "Error creating deal package",
        description: error?.message || "Something went wrong",
        variant: "destructive",
      });
      setIsCreating(false);
    },
  });

  const handleBuildWithLev = async () => {
    setIsCreating(true);
    createMemoMutation.mutate();
  };

  const handleUploadOwn = () => {
    toast({
      title: "Coming soon",
      description: "Upload your own memo feature will be available soon",
    });
  };

  const handleContinueToVault = () => {
    toast({
      title: "Deal package created",
      description: "Opening vault to view your new memo...",
    });
    
    // Close both modals and navigate to vault page
    setTimeout(() => {
      setShowConfirmation(false);
      onOpenChange(false);
      // Find the first vault for this deal and navigate to VaultStandalone
      fetch(`/api/deals/${dealId}/vaults`)
        .then(res => res.json())
        .then(vaults => {
          if (vaults.length > 0) {
            setLocation(`/vault/${vaults[0].id}`);
          }
        });
    }, 500);
  };

  return (
    <>
      <Dialog open={open && !showConfirmation} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] p-0">
        <div className="relative">
          {/* Property image header */}
          <div className="relative flex justify-center h-60 p-4 w-full overflow-hidden bg-purple-50 rounded-t-lg">
            <img 
              src={propertyImage} 
              alt="Property" 
              className="w-auto h-full object-cover"
            />
          </div>
        </div>

        <div className="p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">
              Add an Offering Memorandum
            </DialogTitle>
            <DialogDescription className="text-base mt-2">
              Use our AI to generate a professional Offering Memorandum in minutes, or upload your own
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col gap-3 mt-6">
            <Button
              variant="default"
              size="lg"
              onClick={handleBuildWithLev}
              disabled={isCreating}
            >
              <LevSparkle className="mr-2 h-4 w-4" fill="white" />
              Create a Memo
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleUploadOwn}
              disabled={isCreating}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload my own OM
            </Button>
          </div>

          {isCreating && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-4">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700"></div>
              Creating your offering memorandum...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>

    {/* Confirmation Modal */}
    <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
      <DialogContent className="sm:max-w-[550px] p-0">
        <div className="relative">
          {/* Sample OM image header */}
            <div className="relative flex justify-center h-60 p-4 w-full overflow-hidden bg-green-950 rounded-t-lg">
            <img 
              src={sampleOMImage} 
              alt="Lev Memo Preview" 
              className="w-auto h-full object-cover opacity-95"
            />
          </div>
        </div>

        <div className="p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold flex items-center">
              <LevSparkle className="mr-2 h-6 w-6" />
              Lev Memo Created with AI
            </DialogTitle>
            <DialogDescription className="text-base mt-2">
              Your professional Offering Memorandum has been generated and added to the deal files. Click below to open the Vault Editor where you can see your featured memo and configure sharing settings.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col gap-3 mt-6">
            <Button
              variant="default"
              size="lg"
              onClick={handleContinueToVault}
            >
              Continue to Vault Builder
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}