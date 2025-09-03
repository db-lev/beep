import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Send, X } from "lucide-react";
import { EmailAttachments } from "./email-attachments";
import { useToast } from "@/hooks/use-toast";
import type { EmailAttachment } from "@shared/schema";

interface ComposeEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTo?: string;
  defaultSubject?: string;
  defaultBody?: string;
  replyTo?: {
    emailId: string;
    threadId: string;
  };
  placementId?: string;
  dealId?: string;
  onSend?: (email: any) => void;
}

export function ComposeEmailDialog({
  open,
  onOpenChange,
  defaultTo = "",
  defaultSubject = "",
  defaultBody = "",
  replyTo,
  placementId,
  dealId,
  onSend,
}: ComposeEmailDialogProps) {
  const { toast } = useToast();
  const [to, setTo] = useState(defaultTo);
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [tempEmailId] = useState(`temp-${Date.now()}`); // Temporary ID for attachments

  // Send email mutation
  const sendEmail = useMutation({
    mutationFn: async () => {
      // Create the email
      const emailData = {
        sender: "ben.thompson@lev.com", // Current user's email
        senderName: "Ben Thompson",
        recipients: to.split(',').map(r => r.trim()).filter(Boolean),
        cc: cc ? cc.split(',').map(r => r.trim()).filter(Boolean) : [],
        subject,
        body,
        threadId: replyTo?.threadId || null,
        receivedAt: new Date().toISOString(),
        ownerId: "f16aed57-3e58-4788-a1e4-3358eb01845e", // Current user ID
      };

      const newEmail = await apiRequest('/api/emails', {
        method: 'POST',
        body: JSON.stringify(emailData),
      });

      // Transfer attachments from temp ID to real email ID
      if (attachments.length > 0) {
        await Promise.all(
          attachments.map(att =>
            apiRequest(`/api/emails/${newEmail.id}/attachments`, {
              method: 'POST',
              body: JSON.stringify({
                fileId: att.fileId,
                attachmentName: att.attachmentName,
                attachmentType: att.attachmentType,
              }),
            })
          )
        );
      }

      // Create email reference if placementId is provided
      if (placementId) {
        await apiRequest('/api/email-references', {
          method: 'POST',
          body: JSON.stringify({
            emailId: newEmail.id,
            entityType: 'placement',
            entityId: placementId,
          }),
        });
      }

      return newEmail;
    },
    onSuccess: (newEmail) => {
      toast({
        title: "Email sent",
        description: "Your email has been sent successfully.",
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/emails'] });
      if (placementId) {
        queryClient.invalidateQueries({ queryKey: [`/api/placements/${placementId}/emails`] });
      }
      
      // Call onSend callback if provided
      if (onSend) {
        onSend(newEmail);
      }
      
      // Reset form and close dialog
      setTo(defaultTo);
      setCc("");
      setSubject(defaultSubject);
      setBody(defaultBody);
      setAttachments([]);
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to send email",
        description: "There was an error sending your email. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!to || !subject || !body) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields (To, Subject, Body).",
        variant: "destructive",
      });
      return;
    }
    sendEmail.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {replyTo ? "Reply to Email" : "Compose Email"}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-4 py-4">
          {/* To Field */}
          <div className="space-y-2">
            <Label htmlFor="to">To</Label>
            <Input
              id="to"
              placeholder="recipient@example.com"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              data-testid="compose-to-input"
            />
          </div>

          {/* CC Field */}
          <div className="space-y-2">
            <Label htmlFor="cc">CC (optional)</Label>
            <Input
              id="cc"
              placeholder="cc@example.com"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              data-testid="compose-cc-input"
            />
          </div>

          {/* Subject Field */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="Email subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              data-testid="compose-subject-input"
            />
          </div>

          {/* Body Field */}
          <div className="space-y-2">
            <Label htmlFor="body">Message</Label>
            <Textarea
              id="body"
              placeholder="Type your message here..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[200px]"
              data-testid="compose-body-input"
            />
          </div>

          {/* Attachments */}
          <div className="space-y-2">
            <Label>Attachments</Label>
            <EmailAttachments
              emailId={tempEmailId}
              mode="compose"
              onAttachmentsChange={setAttachments}
              placementId={placementId}
              dealId={dealId}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sendEmail.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={sendEmail.isPending}
            className="gap-2"
            data-testid="compose-send-button"
          >
            <Send className="h-4 w-4" />
            {sendEmail.isPending ? "Sending..." : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}