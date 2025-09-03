import { Dialog,
         DialogClose,
         DialogContent,
         DialogDescription,
         DialogFooter,
         DialogHeader,
         DialogTitle,
         DialogTrigger, } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area'
import { ArrowRight, X } from 'lucide-react';
import centralStorageAsset from '@assets/Central Storage_1755315811841.png';
import vaultAsset from '@assets/Vault Settingas_1755318294684.png';
import checklistAsset from '@assets/Checklist new (1)_1755318362133.png';
import lenderPortalAsset from '@assets/Vault Settingas (1)_1755318448421.png';

interface TourIntroModalProps {
  isOpen: boolean;
  onContinue: () => void;
  onClose: () => void;
}

export function TourIntroModal({ isOpen, onContinue, onClose }: TourIntroModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='mb-8 flex h-screen min-w-[100vw] flex-col justify-between gap-0 p-0 border-0 bg-green-950'>
        <ScrollArea className='flex flex-col justify-between overflow-hidden'>
          <div className="flex flex-col h-full">
            {/* Content */}
            <div className="flex flex-col gap-10 overflow-y-auto px-10 py-8 bg-green-950">
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-6 top-6 z-50 text-white hover:bg-green-800 rounded-full"
                onClick={onClose}
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </Button>
              {/* Header */}
              <div className="flex flex-col gap-2 text-white">
                <h2 className="text-2xl font-bold text-white mb-2">Welcome to the Vault Domain</h2>
                <p className="text-green-100">
                  The Vault ecosystem consists of four distinct products that address the full lifecycle of CRE file management and sharing. While each can function independently, together they create the complete infrastructure for how Lev handles documents.
                </p>
              </div>
              {/* Cards */}
              <div className="flex flex-col gap-4">
                {/* 3 Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Central Storage Card */}
                  <div className="bg-green-700 rounded-lg overflow-hidden">
                    {/* Top: Content */}
                    <div className="p-6 text-white">
                      <h3 className="text-xl font-semibold">Central Storage</h3>
                      <p className="text-sm">
                        The foundation for all file operations at Lev - our centralized drive for organizing and managing documents before they're shared externally. This enables efficient file discovery, reuse across multiple deals and vaults, and internal collaboration. Without proper file management, external sharing becomes chaotic.
                      </p>
                    </div>
                    {/* Bottom: Asset/Mockup */}
                    <div className="bg-green-700 pl-6">
                      <img 
                        src={centralStorageAsset} 
                        alt="Central Storage" 
                        className="w-full object-contain rounded-tl-lg"
                      />
                    </div>
                  </div>

                  {/* Vaults Card */}
                  <div className="bg-green-700 rounded-lg overflow-hidden">
                    {/* Top: Content */}
                    <div className="p-6 text-white">
                      <h3 className="text-xl font-semibold">Lev Vault</h3>
                      <p className="text-sm">
                        The secure data room for external file sharing - what we currently call 'Deal Room' but reimagined. Vaults provide controlled access for lenders and other external parties to specific deal documents. This is just one quarter of the Vault domain, focused solely on the external sharing workflow.
                      </p>
                    </div>
                    {/* Bottom: Asset/Mockup */}
                    <div className="bg-green-700 pl-6">
                      <img 
                        src={vaultAsset} 
                        alt="Lev Vault" 
                        className="w-full object-contain rounded-tl-lg"
                      />
                    </div>
                  </div>

                  {/* Closing Checklist Card */}
                  <div className="bg-green-700 rounded-lg overflow-hidden">
                    {/* Top: Content */}
                    <div className="p-6 text-white">
                      <h3 className="text-xl font-semibold">Closing Checklist</h3>
                      <p className="text-sm">
                        Our expansion beyond term sheet to actually closing deals with lenders. While not technically part of file sharing, the checklist lives here because closing is primarily about collecting, reviewing, and approving documents. This helps Lev deliver value through the entire transaction lifecycle, not just initial lender connection.
                      </p>
                    </div>
                    {/* Bottom: Asset/Mockup */}
                    <div className="bg-green-700 pl-6">
                      <img 
                        src={checklistAsset} 
                        alt="Closing Checklist" 
                        className="w-full object-contain rounded-tl-lg"
                      />
                    </div>
                  </div>
                </div>


                {/* Full Width Banner - Lender Portal */}
                <div className="bg-green-700 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-5 content-center items-stretch gap-8">
                    <div className="col-span-3 flex flex-col py-6 pl-6 text-white justify-center gap-2">
                      <h3 className="text-xl font-semibold">Lender Portal</h3>
                        <p className="text-sm">
                        The external-facing layer where lenders experience all of the above. A dedicated portal for lenders to access their vaults, receive notifications, and engage with deals across multiple sponsors. This transforms Vault from a broker tool into a true two-sided platform.
                      </p>
                    </div>
                    <div className="col-span-2 pt-10">
                      <img 
                        src={lenderPortalAsset} 
                        alt="Lender Portal Preview" 
                        className="w-full object-contain rounded-tl-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}