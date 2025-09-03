import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { FileIconComponent } from "@/components/ui/file-icon";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { VaultSidebar } from "@/components/vault/vault-sidebar";
import { toast } from "sonner";
import { ArrowLeft, Send, Users, Mail, Plus, Upload, Bold, Italic, Underline, Strikethrough, Link, List, AlignLeft, Type, Palette, Sparkles, ChevronDown, Check, Search, Paperclip, X } from "lucide-react";
import type { Deal, Email } from "@shared/schema";
import { useDemo } from "@/contexts/DemoContext";

interface PlacementWithDetails {
  id: string;
  dealId: string;
  lenderId: string;
  lenderContactId: string | null;
  status: string;
  nextSteps: string | null;
  lender: {
    id: string;
    name: string;
    logoUrl?: string;
    squareLogoUrl?: string;
  };
  primaryContact?: {
    id: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

export default function LaunchEmailPage() {
  const { id: dealId } = useParams();
  const [, setLocation] = useLocation();
  const { isDemoMode } = useDemo();
  
  const [selectedPlacements, setSelectedPlacements] = useState<Set<string>>(new Set());
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [emailVariables] = useState([
    { id: 'lender_name', label: 'Lender Name', category: 'Lender' },
    { id: 'contact_first_name', label: 'Contact First Name', category: 'Contact' },
    { id: 'contact_last_name', label: 'Contact Last Name', category: 'Contact' },
    { id: 'contact_email', label: 'Contact Email', category: 'Contact' },
    { id: 'deal_name', label: 'Deal Name', category: 'Deal' },
    { id: 'deal_address', label: 'Deal Address', category: 'Deal' },
    { id: 'loan_amount', label: 'Loan Amount', category: 'Deal' },
    { id: 'asset_type', label: 'Asset Type', category: 'Deal' },
    { id: 'company_name', label: 'Company Name', category: 'Company' },
    { id: 'broker_name', label: 'Broker Name', category: 'Company' }
  ]);
  const [selectedFormatting, setSelectedFormatting] = useState<string[]>([]);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [selectedAttachments, setSelectedAttachments] = useState<Set<string>>(new Set());
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [attachmentSearch, setAttachmentSearch] = useState("");

  // Initialize attachments from sessionStorage
  useEffect(() => {
    if (dealId) {
      const storageKey = `launch-email-attachments-${dealId}`;
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        try {
          const attachmentIds = JSON.parse(stored);
          setSelectedAttachments(new Set(attachmentIds));
        } catch (e) {
        }
      }
    }
  }, [dealId]);

  // Save attachments to sessionStorage whenever they change
  useEffect(() => {
    if (dealId) {
      const storageKey = `launch-email-attachments-${dealId}`;
      if (selectedAttachments.size > 0) {
        sessionStorage.setItem(storageKey, JSON.stringify(Array.from(selectedAttachments)));
      } else {
        sessionStorage.removeItem(storageKey);
      }
    }
  }, [selectedAttachments, dealId]);

  // Clear attachments when navigating away from the launch email flow
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Clear on page refresh/close
      if (dealId) {
        const storageKey = `launch-email-attachments-${dealId}`;
        sessionStorage.removeItem(storageKey);
      }
    };

    // Add listener for page unload
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Clear when component unmounts (navigating away)
      // But not if we're in preview mode (still part of the flow)
      if (!isPreview && dealId) {
        const storageKey = `launch-email-attachments-${dealId}`;
        sessionStorage.removeItem(storageKey);
      }
    };
  }, [dealId, isPreview]);

  // Fetch deal details
  const { data: deal } = useQuery<Deal>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Fetch deal files for attachments
  const { data: dealFiles = [] } = useQuery<any[]>({
    queryKey: [`/api/deals/${dealId}/files`],
    enabled: !!dealId,
  });

  // Fetch placements - use array segment format for cache key
  const { data: placements = [], isLoading } = useQuery<PlacementWithDetails[]>({
    queryKey: ["/api/deals", dealId, "placements-with-details"],
    enabled: !!dealId,
  });

  // Fetch current user data
  const { data: users } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  // Get the current user (Dave Bixler in this case)
  const currentUser = users?.find(user => user.id === "f16aed57-3e58-4788-a1e4-3358eb01845e");

  // Helper function to get user initials
  const getUserInitials = (user: any) => {
    if (!user) return "JS";
    const firstName = user.firstName || user.username?.split(' ')[0] || "";
    const lastName = user.lastName || user.username?.split(' ')[1] || "";
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || user.username?.substring(0, 2).toUpperCase() || "JS";
  };

  // Helper function to get user display name and email
  const getUserDisplayName = (user: any) => {
    if (!user) return "John Smith <john@levfinance.com>";
    const firstName = user.firstName || user.username?.split(' ')[0] || "John";
    const lastName = user.lastName || user.username?.split(' ')[1] || "Smith";
    const email = user.email || "john@levfinance.com";
    return `${firstName} ${lastName} <${email}>`;
  };


  // Filter for "new" placements (case-insensitive to handle both "New" and "new")
  const newPlacements = placements.filter(p => p.status?.toLowerCase() === "new");
  

  // Pre-select all new placements
  useEffect(() => {
    if (newPlacements.length > 0 && selectedPlacements.size === 0) {
      setSelectedPlacements(new Set(newPlacements.map(p => p.id)));
    }
  }, [newPlacements]);

  // Pre-fill email template
  useEffect(() => {
    if (deal && !subject) {
      setSubject(`Deal Opportunity: ${deal.name}`);
      setBody(
        `Dear [Lender Name],\n\n` +
        `I wanted to bring to your attention an exciting opportunity:\n\n` +
        `Property: ${deal.name}\n` +
        `Address: ${deal.address || "TBD"}\n` +
        `${deal.loanAmount ? `Loan Amount: $${(Number(deal.loanAmount) / 1000000).toFixed(1)}M\n` : ""}` +
        `${deal.loanType ? `Loan Type: ${deal.loanType}\n` : ""}` +
        `${deal.assetType ? `Asset Type: ${deal.assetType}\n` : ""}` +
        `\n` +
        `Please let me know if you would like to receive more information about this opportunity.\n\n` +
        `Best regards,\n` +
        `[Your Name]`
      );
    }
  }, [deal, subject]);

  const insertVariable = (variable: { id: string; label: string }) => {
    const variableText = `{{${variable.id}}}`;
    setBody(prev => prev + variableText);
  };

  const renderBodyWithVariables = (text: string) => {
    // Split on both {{variable}} and [Variable Name] patterns
    const parts = text.split(/(\{\{[^}]+\}\}|\[[^\]]+\])/);
    return parts.map((part, index) => {
      // Handle {{variable}} pattern
      if (part.match(/\{\{[^}]+\}\}/)) {
        const variableId = part.replace(/[{}]/g, '');
        const variable = emailVariables.find(v => v.id === variableId);
        return (
          <span key={index} className="inline-flex items-center px-1.5 py-0.5 mr-1 bg-gray-50 text-black rounded-md text-sm border border">
            {variable?.label || variableId}
          </span>
        );
      }
      // Handle [Variable Name] pattern
      if (part.match(/\[[^\]]+\]/)) {
        const variableName = part.replace(/[\[\]]/g, '');
        return (
          <span key={index} className="inline-flex items-center px-1.5 py-0.5 mr-1 bg-gray-50 text-black rounded-md text-sm border border">
            {variableName}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const togglePlacement = (placementId: string) => {
    const newSelected = new Set(selectedPlacements);
    if (newSelected.has(placementId)) {
      newSelected.delete(placementId);
    } else {
      newSelected.add(placementId);
    }
    setSelectedPlacements(newSelected);
  };

  const handleLaunch = async () => {
    if (selectedPlacements.size === 0) {
      alert("Please select at least one lender");
      return;
    }

    if (!subject || !body) {
      alert("Please fill in both subject and email body");
      return;
    }

    setIsLaunching(true);

    try {
      // Create email record
      const emailResponse = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          body,
          sender: "user@levfinance.com",
          recipients: Array.from(selectedPlacements).map(id => {
            const placement = newPlacements.find(p => p.id === id);
            return placement?.primaryContact?.email || `${placement?.lender.name}@example.com`;
          }).join(","), // Backend expects comma-separated string
          receivedAt: new Date(),
        }),
      });

      if (!emailResponse.ok) {
        throw new Error("Failed to create email");
      }

      const emailData = await emailResponse.json();

      // Create email references for each placement
      const emailReferencePromises = Array.from(selectedPlacements).map(placementId =>
        fetch("/api/email-references", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emailId: emailData.id,
            entityType: "placement",
            entityId: placementId,
          }),
        })
      );

      // Also create a reference to the deal
      emailReferencePromises.push(
        fetch("/api/email-references", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emailId: emailData.id,
            entityType: "deal",
            entityId: dealId,
          }),
        })
      );

      await Promise.all(emailReferencePromises);

      // Update placement statuses to "sent"
      const updatePromises = Array.from(selectedPlacements).map(placementId =>
        fetch(`/api/placements/${placementId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "sent", // Use correct status value from placement-status.ts
            nextSteps: "Awaiting Response",
          }),
        })
      );

      await Promise.all(updatePromises);

      // Update deal status to "Reaching out to Lenders"
      await fetch(`/api/deals/${dealId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Reaching out to Lenders",
        }),
      });

      // CRITICAL FIX: Add lenders to vault when launching
      // Get vaults for this deal and add lenders to them
      const vaultsResponse = await fetch(`/api/deals/${dealId}/vaults`);
      if (vaultsResponse.ok) {
        const vaults = await vaultsResponse.json();
        
        // For each vault, add all the selected lenders (from sent placements)
        for (const vault of vaults) {
          // Get unique lender IDs from selected placements
          const lenderIds = new Set<string>();
          Array.from(selectedPlacements).forEach(placementId => {
            const placement = newPlacements.find(p => p.id === placementId);
            if (placement?.lenderId) {
              lenderIds.add(placement.lenderId);
            }
          });
          
          // Add each lender to the vault
          for (const lenderId of Array.from(lenderIds)) {
            try {
              await fetch(`/api/vaults/${vault.id}/lenders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  lenderId: lenderId,
                  accessGrantedAt: new Date()
                }),
              });
            } catch (error) {
            }
          }
        }
      }

      // Invalidate queries - using BOTH formats to ensure all components get updated
      // Array format for Outreach page
      await queryClient.invalidateQueries({ queryKey: ["/api/deals", dealId, "placements-with-details"] });
      await queryClient.refetchQueries({ queryKey: ["/api/deals", dealId, "placements-with-details"] });
      // String interpolation format for Share popover
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/placements-with-details`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/placements-with-details`] });
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}`] });
      await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/vaults`] });
      await queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/vaults`] });
      
      // Invalidate vault lenders queries after adding lenders
      const vaultsRefreshResponse = await fetch(`/api/deals/${dealId}/vaults`);
      if (vaultsRefreshResponse.ok) {
        const vaults = await vaultsRefreshResponse.json();
        for (const vault of vaults) {
          await queryClient.invalidateQueries({ queryKey: [`/api/vaults/${vault.id}/lenders`] });
          await queryClient.refetchQueries({ queryKey: [`/api/vaults/${vault.id}/lenders`] });
        }
      }
      
      await queryClient.invalidateQueries({ queryKey: ["/api/emails"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
      
      // Small delay to ensure all queries have updated
      await new Promise(resolve => setTimeout(resolve, 500));

      // Clear attachments from sessionStorage after successful launch
      const storageKey = `launch-email-attachments-${dealId}`;
      sessionStorage.removeItem(storageKey);

      // Always navigate to outreach tab after launch (both demo and normal mode)
      setLocation(`/deals/${dealId}/outreach`);
    } catch (error) {
      alert("Failed to launch deal. Please try again.");
    } finally {
      setIsLaunching(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted p-0">
      {/* Nav */}
      <div className="px-6 py-4">
        <div className="flex">
          <Button
            variant="ghost"
            onClick={() => {
              if (isPreview) {
                setIsPreview(false);
              } else {
                // Clear attachments when leaving the launch email flow
                if (dealId) {
                  const storageKey = `launch-email-attachments-${dealId}`;
                  sessionStorage.removeItem(storageKey);
                }
                setLocation(`/deals/${dealId}/outreach`);
              }
            }}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 py-2 border-b">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-medium">{isPreview ? "Preview your message" : "Edit your message"}</h1>
          <div className="flex justify-start items-center">
            <div className="text-base text-muted-foreground flex items-center gap-8 w-full">
              <span className="grow">
                {isPreview 
                  ? "When you're ready, click 'Send' to proceed to the final step: configuring your follow-up settings before launching your deal."
                  : "Use the space below to compose your message to the lenders in the 'To' field. You can toggle 'Customize by Lender' to create a unique version for each lender. The message will be sent as a reply to the original outreach thread."}
              </span>
              <div className="flex gap-2">
                {!isPreview && (
                  <Button size="sm" variant="outline">
                    <Users className="h-3 w-3" />
                    Customize by Lender
                  </Button>
                )}
                <Button 
                  size="sm" 
                  onClick={() => {
                    if (isPreview) {
                      handleLaunch();
                    } else {
                      setIsPreview(true);
                    }
                  }} 
                  disabled={isLaunching || selectedPlacements.size === 0}
                  data-tour={isPreview ? "send-button" : "preview-send-button"}
                >
                  <Send className="h-3 w-3" />
                  {isPreview ? (isLaunching ? "Sending..." : "Send") : "Preview & Send"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email UI */}
      <div className="px-6 py-0">
        <div className="flex gap-6">
          {/* Left Column - Email Composer */}
          <div className="flex-[2] py-6">
            <div className="flex flex-col gap-2">

              {/* Unified Email Composer - Like Gmail */}
              <div className="bg-white border border-border rounded-lg shadow-sm">
                {isPreview ? (
                  /* Preview Mode - Read-only email body */
                  <>
                    <div className="p-6">
                      <div className="space-y-4">
                        {/* To Field */}
                        <div className="text-sm">
                          <span className="font-medium text-muted-foreground">To: </span>
                          {newPlacements.filter(p => selectedPlacements.has(p.id)).map(placement => placement.lender.name).join(", ")}
                        </div>
                        
                        {/* From Field */}
                        <div className="text-sm">
                          <span className="font-medium text-muted-foreground">From: </span>
                          {getUserDisplayName(currentUser)}
                        </div>
                        
                        {/* Subject Field */}
                        <div className="text-sm">
                          <span className="font-medium text-muted-foreground">Subject: </span>
                          {subject}
                        </div>
                        
                        <div className="border-t pt-4">
                          <div className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
                            {renderBodyWithVariables(body)}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Attachments Footer - Read-only in preview mode */}
                    {selectedAttachments.size > 0 && (
                      <div className="border-t border-border px-4 py-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground">Attachments:</span>
                          {dealFiles
                            .filter(file => selectedAttachments.has(file.id))
                            .map(file => (
                              <div
                                key={file.id}
                                className="h-7 py-1 px-2 flex items-center gap-1 max-w-[150px] border bg-background rounded-md text-xs font-medium whitespace-nowrap"
                              >
                                <FileIconComponent type={file.type} className="h-3 w-3" />
                                <span className="max-w-[150px] truncate">
                                  {file.name}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                {/* Email Header Fields */}
                <div className="p-4 space-y-3">
                  {/* From Field */}
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-muted-foreground w-12 shrink-0">From</label>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs text-primary-foreground font-medium">
                        {getUserInitials(currentUser)}
                      </div>
                      <span className="text-sm">{getUserDisplayName(currentUser)}</span>
                    </div>
                  </div>

                  {/* To Field - Clean Lender Names */}
                  <div className="flex items-start gap-3">
                    <label className="text-sm text-muted-foreground w-12 shrink-0 pt-1">To</label>
                    <div className="flex-1 flex flex-wrap items-center gap-2 min-h-[32px]">
                      {newPlacements.filter(p => selectedPlacements.has(p.id)).map((placement) => {
                        return (
                          <div key={placement.id} className="flex items-center gap-2 bg-blue-50/50 text-blue-700 p-1 pr-3 rounded-full text-sm border border-blue-100">
                            {placement.lender.logoUrl || placement.lender.squareLogoUrl ? (
                              <img 
                                src={placement.lender.logoUrl || placement.lender.squareLogoUrl} 
                                alt={placement.lender.name}
                                className="w-5 h-5 rounded-full object-cover"
                                onError={(e) => {
                                  // Fallback to initials if image fails to load
                                  e.currentTarget.style.display = 'none';
                                  const nextEl = e.currentTarget.nextElementSibling as HTMLElement;
                                  if (nextEl) nextEl.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium" style={{ display: placement.lender.logoUrl || placement.lender.squareLogoUrl ? 'none' : 'flex' }}>
                              {placement.lender.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium">{placement.lender.name}</span>
                          </div>
                        );
                      })}
                      {newPlacements.filter(p => selectedPlacements.has(p.id)).length === 0 && (
                        <span className="text-sm text-muted-foreground py-1">No recipients selected</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" className="text-muted-foreground text-xs h-7">
                        <Plus className="h-3 w-3" />
                        CC
                      </Button>
                    </div>
                  </div>

                  {/* Subject Field */}
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-muted-foreground w-12 shrink-0">Subject</label>
                    <Input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter subject"
                      className="border-0 shadow-none bg-transparent px-0 h-auto py-1 text-sm focus-visible:ring-0 flex-1"
                    />
                  </div>
                </div>

                {/* Rich Text Toolbar */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-white">
                  <div className="flex items-center gap-1">
                    {/* Formatting Tools */}
                    <ToggleGroup type="multiple" value={selectedFormatting} onValueChange={setSelectedFormatting} className="gap-0">
                      <ToggleGroupItem value="bold" aria-label="Bold" size="sm" className="h-8 w-8">
                        <Bold className="h-3 w-3" />
                      </ToggleGroupItem>
                      <ToggleGroupItem value="italic" aria-label="Italic" size="sm" className="h-8 w-8">
                        <Italic className="h-3 w-3" />
                      </ToggleGroupItem>
                      <ToggleGroupItem value="underline" aria-label="Underline" size="sm" className="h-8 w-8">
                        <Underline className="h-3 w-3" />
                      </ToggleGroupItem>
                      <ToggleGroupItem value="strikethrough" aria-label="Strikethrough" size="sm" className="h-8 w-8">
                        <Strikethrough className="h-3 w-3" />
                      </ToggleGroupItem>
                    </ToggleGroup>

                    <Separator orientation="vertical" className="h-6 mx-1" />

                    <ToggleGroup type="multiple" className="gap-0">
                      <ToggleGroupItem value="link" aria-label="Link" size="sm" className="h-8 w-8">
                        <Link className="h-3 w-3" />
                      </ToggleGroupItem>
                      <ToggleGroupItem value="list" aria-label="List" size="sm" className="h-8 w-8">
                        <List className="h-3 w-3" />
                      </ToggleGroupItem>
                    </ToggleGroup>

                    <Separator orientation="vertical" className="h-6 mx-1" />

                    {/* AI Tools */}
                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs">
                      <Sparkles className="h-3 w-3" />
                      Improve
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Variables Dropdown */}
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                          <Type className="h-3 w-3" />
                          Inputs
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-56 p-0" align="end">
                        <div className="p-2">
                          <div className="text-xs font-medium text-muted-foreground mb-2">Insert Variables</div>
                          <Input placeholder="Search attributes..." className="h-8 text-xs mb-2" />

                          {['Lender', 'Contact', 'Deal', 'Company'].map(category => {
                            const categoryVars = emailVariables.filter(v => v.category === category);
                            return (
                              <div key={category} className="mb-3">
                                <div className="text-xs font-medium text-muted-foreground mb-1">{category} attributes</div>
                                <div className="space-y-1">
                                  {categoryVars.map(variable => (
                                    <button
                                      key={variable.id}
                                      onClick={() => insertVariable(variable)}
                                      className="flex items-center gap-2 w-full text-left px-2 py-1 text-xs hover:bg-muted rounded text-foreground"
                                    >
                                      <Users className="h-3 w-3" />
                                      {variable.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Message Body */}
                <div className="p-4 relative">
                  {body.length === 0 ? (
                    /* Show placeholder when empty */
                    <div className="min-h-[400px] text-sm leading-relaxed text-muted-foreground pointer-events-none">
                      Compose your message...
                    </div>
                  ) : (
                    /* Show rich content with variables as badges */
                    <div className="min-h-[400px] text-sm leading-relaxed whitespace-pre-wrap pointer-events-none absolute inset-4 z-10 bg-white">
                      {renderBodyWithVariables(body)}
                    </div>
                  )}

                  {/* Textarea for input - transparent when there's content */}
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Compose your message..."
                    className={`min-h-[400px] text-sm leading-relaxed border-0 shadow-none bg-transparent p-0 focus-visible:ring-0 resize-none w-full relative z-20 ${
                      body.length > 0 ? 'text-transparent caret-black' : ''
                    }`}
                  />
                </div>

                {/* Attachments Footer - Only shown when not in preview */}
                {!isPreview && (
                  <div className="border-t border-border px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      {/* Display selected attachments as chips */}
                      {selectedAttachments.size > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          {dealFiles
                            .filter(file => selectedAttachments.has(file.id))
                            .map(file => (
                              <div
                                key={file.id}
                                className="h-7 py-1 px-2 flex items-center gap-1 max-w-[150px] border bg-background rounded-md text-xs font-medium whitespace-nowrap"
                              >
                                <FileIconComponent type={file.type} className="h-3 w-3" />
                                <span className="max-w-[100px] truncate">
                                  {file.name.length > 15 ? `${file.name.substring(0, 12)}...` : file.name}
                                </span>
                                <button
                                  onClick={() => {
                                    const newAttachments = new Set(selectedAttachments);
                                    newAttachments.delete(file.id);
                                    setSelectedAttachments(newAttachments);
                                  }}
                                  className="ml-1 hover:bg-muted-foreground/20 rounded p-0.5"
                                >
                                  <X className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                    
                    {/* Attachments Button */}
                    <Popover open={attachmentsOpen} onOpenChange={setAttachmentsOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Paperclip className="h-3 w-3" />
                          Attachments
                          {selectedAttachments.size > 0 && (
                            <Badge variant="secondary" className="ml-1 h-4 px-1 text-xs">
                              {selectedAttachments.size}
                            </Badge>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-0" align="end">
                        <Command className="border-none">
                          <CommandInput
                            placeholder="Search files..."
                            value={attachmentSearch}
                            onValueChange={setAttachmentSearch}
                            className="border-none"
                          />
                          <CommandList className="max-h-[300px]">
                            <CommandEmpty>No files found.</CommandEmpty>
                            <CommandGroup heading="Deal Files">
                              {dealFiles
                                .filter(file => 
                                  file.name.toLowerCase().includes(attachmentSearch.toLowerCase()) ||
                                  file.documentType?.toLowerCase().includes(attachmentSearch.toLowerCase())
                                )
                                .map((file) => {
                                  const isSelected = selectedAttachments.has(file.id);
                                  return (
                                    <CommandItem
                                      key={file.id}
                                      value={file.name}
                                      onSelect={() => {
                                        const newAttachments = new Set(selectedAttachments);
                                        if (isSelected) {
                                          newAttachments.delete(file.id);
                                        } else {
                                          newAttachments.add(file.id);
                                        }
                                        setSelectedAttachments(newAttachments);
                                        // Keep popover open for multi-select
                                      }}
                                      className="flex items-center justify-between cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <FileIconComponent type={file.type} className="h-4 w-4 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                          <div className="text-sm truncate">{file.name}</div>
                                          {file.documentType && (
                                            <div className="text-xs text-muted-foreground truncate">
                                              {file.documentType}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <Check className="h-4 w-4 text-primary flex-shrink-0" />
                                      )}
                                    </CommandItem>
                                  );
                                })}
                            </CommandGroup>
                          </CommandList>
                          <CommandSeparator />
                          <div className="p-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full justify-start gap-2"
                              onClick={() => {
                                // This would open file upload modal
                                // For demo purposes, just show a message
                                alert("Upload file feature coming soon!");
                              }}
                            >
                              <Upload className="h-3 w-3" />
                              Upload new file
                            </Button>
                          </div>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Vault Sidebar */}
          {!isPreview && (
          <div className="flex-1">
            <div className="py-6">
              <VaultSidebar 
                dealId={dealId!} 
                onInsertVaultLink={() => {
                  // Insert vault link variable into email body
                  setBody(prev => prev + "\n\n{{vault_link}}");
                  toast.success("Vault link added - Dynamic vault link variable has been added to your email");
                }}
              />
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}