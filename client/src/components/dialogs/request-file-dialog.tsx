import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { apiRequest } from "@/lib/queryClient";
import { User as TeamUser, SponsorContact, LenderContact } from "@shared/schema";

// Document type interface matching backend response
interface DocumentType {
  id: number;
  documentType: string;
  documentScope: string;
}

interface RequestFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
}

interface ContactOption {
  id: string;
  name: string;
  email: string;
  type: "team" | "sponsor" | "lender" | "custom";
  title?: string;
}

export function RequestFileDialog({ open, onOpenChange, dealId }: RequestFileDialogProps) {
  const [selectedDocTypes, setSelectedDocTypes] = useState<number[]>([]);
  const [docTypesOpen, setDocTypesOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<ContactOption | null>(null);
  const [emailBody, setEmailBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  // Fetch document types
  const { data: documentTypes = [] } = useQuery<DocumentType[]>({
    queryKey: ['/api/document-types'],
    enabled: open,
  });

  // Fetch team members
  const { data: teamMembers = [] } = useQuery<TeamUser[]>({
    queryKey: ['/api/users'],
    enabled: open,
  });

  // Fetch sponsor contacts for this deal
  const { data: sponsorContacts = [] } = useQuery<SponsorContact[]>({
    queryKey: [`/api/deals/${dealId}/sponsor-contacts`],
    enabled: open && !!dealId,
  });

  // Fetch lender contacts for this deal
  const { data: lenderContacts = [] } = useQuery<LenderContact[]>({
    queryKey: [`/api/deals/${dealId}/lender-contacts`],
    enabled: open && !!dealId,
  });



  // Create file request mutation
  const createFileRequest = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/file-requests", data);
    },
    onSuccess: () => {
      toast.success("File request sent successfully");
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/file-requests`] });
      onOpenChange(false);
      resetForm();
    },
    onError: (error) => {
      toast.error("Failed to send file request");
    },
  });

  const resetForm = () => {
    setSelectedDocTypes([]);
    setSelectedContact(null);
    setEmailBody("");
  };

  const handleSubmit = async () => {
    if (selectedDocTypes.length === 0) {
      toast.error("Please select at least one document type");
      return;
    }

    if (!selectedContact) {
      toast.error("Please select a recipient");
      return;
    }

    const recipient = selectedContact;

    setIsSubmitting(true);
    try {
      // Get current user ID - Using Dave's ID as default
      const currentUserId = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      await createFileRequest.mutateAsync({
        dealId,
        requestedBy: currentUserId,
        documentTypeIds: selectedDocTypes,
        requestedFromEmail: recipient.email,
        requestedFromName: recipient.name,
        emailBody: emailBody || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDocType = (typeId: number) => {
    setSelectedDocTypes(prev =>
      prev.includes(typeId)
        ? prev.filter(id => id !== typeId)
        : [...prev, typeId]
    );
  };

  const removeDocType = (typeId: number) => {
    setSelectedDocTypes(prev => prev.filter(id => id !== typeId));
  };



  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Request Files</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          {/* Document Types Multi-Select */}
          <div className="grid gap-2">
            <Label htmlFor="document-types">Document Types *</Label>
            <Popover open={docTypesOpen} onOpenChange={setDocTypesOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={docTypesOpen}
                  className="w-full justify-between min-h-[40px] h-auto"
                  data-testid="button-select-doc-types"
                >
                  <div className="flex flex-wrap gap-1">
                    {selectedDocTypes.length > 0 ? (
                      selectedDocTypes.map(typeId => {
                        const docType = documentTypes.find(dt => dt.id === typeId);
                        return docType ? (
                          <Badge 
                            key={typeId} 
                            variant="secondary"
                            className="mr-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeDocType(typeId);
                            }}
                          >
                            {docType.documentType}
                            <X className="ml-1 h-3 w-3 cursor-pointer" />
                          </Badge>
                        ) : null;
                      })
                    ) : (
                      <span className="text-muted-foreground">Select document types...</span>
                    )}
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[550px] p-0">
                <Command>
                  <CommandInput placeholder="Search document types..." />
                  <CommandList>
                    <CommandEmpty>No document type found.</CommandEmpty>
                    <CommandGroup>
                      {documentTypes.map((docType) => (
                        <CommandItem
                          key={docType.id}
                          value={docType.documentType}
                          onSelect={() => toggleDocType(docType.id)}
                          data-testid={`doc-type-${docType.id}`}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedDocTypes.includes(docType.id) ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex-1">
                            <div>{docType.documentType}</div>
                            {docType.documentScope && (
                              <div className="text-xs text-muted-foreground capitalize">
                                {docType.documentScope.replace("_", " ")}
                              </div>
                            )}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {selectedDocTypes.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {selectedDocTypes.length} document type{selectedDocTypes.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {/* Recipient Selection */}
          <div className="grid gap-2">
            <Label>Select recipient *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full justify-between"
                >
                  {selectedContact ? (
                    <span className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {selectedContact.name?.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{selectedContact.name}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Select recipient...</span>
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[400px] p-0">
                <Command>
                  <CommandInput placeholder="Search user..." />
                  <CommandList>
                    <CommandEmpty>No users found.</CommandEmpty>
                    {teamMembers.length > 0 && (
                      <CommandGroup heading="Team Members">
                        {teamMembers.map((member) => (
                          <CommandItem
                            key={member.id}
                            value={`${member.name} ${member.email}`}
                            onSelect={() => {
                              setSelectedContact({
                                id: member.id || "",
                                name: member.name || "",
                                email: member.email || "",
                                type: "team",
                                title: member.role || "Team Member",
                              });
                            }}
                          >
                            <div className="flex items-center gap-3 w-full">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {member.name?.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col flex-1">
                                <span className="font-medium">{member.name}</span>
                                <span className="text-sm text-muted-foreground">{member.email}</span>
                              </div>
                              {selectedContact?.id === member.id && (
                                <Check className="h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                    {sponsorContacts.length > 0 && (
                      <CommandGroup heading="Sponsor Contacts">
                        {sponsorContacts.map((contact) => (
                          <CommandItem
                            key={contact.id}
                            value={`${contact.name} ${contact.email}`}
                            onSelect={() => {
                              setSelectedContact({
                                id: contact.id || "",
                                name: contact.name || "",
                                email: contact.email || "",
                                type: "sponsor",
                                title: contact.title || "Sponsor Contact",
                              });
                            }}
                          >
                            <div className="flex items-center gap-3 w-full">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {contact.name?.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col flex-1">
                                <span className="font-medium">{contact.name}</span>
                                <span className="text-sm text-muted-foreground">{contact.email}</span>
                              </div>
                              {selectedContact?.id === contact.id && (
                                <Check className="h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                    {lenderContacts.length > 0 && (
                      <CommandGroup heading="Lender Contacts">
                        {lenderContacts.map((contact) => (
                          <CommandItem
                            key={contact.id}
                            value={`${contact.name} ${contact.email}`}
                            onSelect={() => {
                              setSelectedContact({
                                id: contact.id || "",
                                name: contact.name || "",
                                email: contact.email || "",
                                type: "lender",
                                title: contact.title || "Lender Contact",
                              });
                            }}
                          >
                            <div className="flex items-center gap-3 w-full">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {contact.name?.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col flex-1">
                                <span className="font-medium">{contact.name}</span>
                                <span className="text-sm text-muted-foreground">{contact.email}</span>
                              </div>
                              {selectedContact?.id === contact.id && (
                                <Check className="h-4 w-4" />
                              )}
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Email Body */}
          <div className="grid gap-2">
            <Label htmlFor="email-body">Message (Optional)</Label>
            <Textarea
              id="email-body"
              placeholder="Add a custom message to your file request..."
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              rows={4}
              className="resize-none"
              data-testid="textarea-email-body"
            />
            <p className="text-xs text-muted-foreground">
              This message will be included in the email request sent to the recipient.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || (selectedDocTypes.length === 0) || !selectedContact}
            data-testid="button-send-request"
          >
            {isSubmitting ? "Sending..." : "Send Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}