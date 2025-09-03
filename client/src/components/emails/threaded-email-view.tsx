import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { ChevronLeft, Mail, Trash2, Paperclip, MoreHorizontal, ArrowRightToLine, Reply, Forward, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { EmailAttachments } from './email-attachments';

interface Email {
  id: string;
  sender: string;
  senderName: string;
  recipients: string[];
  cc?: string[] | null;
  bcc?: string[] | null;
  subject: string;
  body: string;
  threadId: string | null;
  receivedAt: string;
  isRead: boolean;
  importance: string;
}

interface ThreadedEmailViewProps {
  emails: Email[];
  subject?: string;
  className?: string;
  showActions?: boolean;
  onReply?: (email: Email) => void;
  onForward?: (email: Email) => void;
  status?: string;
}

interface EmailMessageProps {
  email: Email;
  isExpanded: boolean;
  onToggle: () => void;
  isLast: boolean;
}

function EmailMessage({ email, isExpanded, onToggle, isLast }: EmailMessageProps) {
  // Extract preview text (first line of body, cleaned up)
  const previewText = email.body
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 100);

  // Parse recipient names from email addresses
  const getNameFromEmail = (emailAddress: string) => {
    const match = emailAddress.match(/^([^@]+)/);
    return match ? match[1].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : emailAddress;
  };

  const recipientNames = email.recipients.map(getNameFromEmail).join(', ');
  const ccNames = email.cc ? email.cc.map(getNameFromEmail).join(', ') : '';

  return (
    <div 
      className={cn(
        "border-b last:border-b-0 transition-colors cursor-pointer",
        !isExpanded && "hover:bg-muted",
        isExpanded && "bg-background"
      )}
      onClick={!isExpanded ? onToggle : undefined}
    >
      {/* Email Header - Always visible */}
      <div className="px-4 py-3">
        <div className="grid grid-cols-[1fr_auto] gap-2">
            {/* Top row: Sender name and time */}
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="text-sm font-medium truncate cursor-pointer">
                      {email.senderName}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="text-sm">
                      <div className="font-medium">{email.senderName}</div>
                      <div className="text-muted-foreground">{email.sender}</div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <span className="text-sm font-light text-muted-foreground">
              {format(new Date(email.receivedAt), 'MMM d, h:mm a')}
            </span>
          </div>
          
          {/* Bottom row: Preview or Recipients */}
          <div className="col-span-2 mt-1">
            {!isExpanded ? (
              <p className="text-sm text-muted-foreground truncate">
                {previewText}
              </p>
            ) : (
              <>
                <div className="text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span>To:</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="cursor-pointer hover:text-foreground transition-colors">
                            {recipientNames}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-sm">
                            {email.recipients.map((recipient, idx) => (
                              <div key={idx}>
                                <div className="font-medium">{getNameFromEmail(recipient)}</div>
                                <div className="text-muted-foreground">{recipient}</div>
                              </div>
                            ))}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </span>
                </div>
                {email.cc && email.cc.length > 0 && (
                  <div className="text-sm text-muted-foreground mt-1">
                    <span className="inline-flex items-center gap-1">
                      <span>Cc:</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer hover:text-foreground transition-colors">
                              {ccNames}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-sm">
                              {email.cc.map((cc, idx) => (
                                <div key={idx}>
                                  <div className="font-medium">{getNameFromEmail(cc)}</div>
                                  <div className="text-muted-foreground">{cc}</div>
                                </div>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
      </div>

      {/* Email Body - Only visible when expanded */}
      {isExpanded && (
        <div className="px-4 pb-4">
          <div className="prose prose-sm max-w-none mt-3">
            <pre className="whitespace-pre-wrap font-sans text-sm text-foreground bg-transparent p-0 m-0">
              {email.body}
            </pre>
          </div>
          
          {/* Email Attachments */}
          <div className="mt-3">
            <EmailAttachments emailId={email.id} mode="view" />
          </div>
        </div>
      )}
    </div>
  );
}

export function ThreadedEmailView({ 
  emails, 
  subject,
  className = "",
  showActions = false,
  onReply,
  onForward,
  status 
}: ThreadedEmailViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [expandedEmails, setExpandedEmails] = useState<Set<string>>(new Set());
  
  // Sort emails by date (oldest first for display)
  const sortedEmails = [...emails].sort((a, b) => 
    new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime()
  );

  // Calculate stats
  const totalAttachments = 0; // Will be implemented when attachments are added
  const totalMessages = sortedEmails.length;

  // Expand the last email by default and scroll to bottom on mount
  useEffect(() => {
    if (sortedEmails.length > 0) {
      const lastEmailId = sortedEmails[sortedEmails.length - 1].id;
      setExpandedEmails(new Set([lastEmailId]));
      
      // Scroll to bottom after a brief delay to ensure content is rendered
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [emails]);

  const toggleEmail = (emailId: string) => {
    setExpandedEmails(prev => {
      const newSet = new Set(prev);
      if (newSet.has(emailId)) {
        newSet.delete(emailId);
      } else {
        newSet.add(emailId);
      }
      return newSet;
    });
  };

  // Use the subject from the first email if not provided
  const emailSubject = subject || sortedEmails[0]?.subject || 'No Subject';

  return (
    <div className={cn("flex flex-col h-full bg-background", className)}>
      {/* Header */}
      <div className="border-b">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between p-2">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowRightToLine className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Archive className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Reply className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Forward className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Subject Line */}
        <div className="px-4 py-3 flex flex-col space-y-1">
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{totalMessages} messages</span>
              {totalAttachments > 0 && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" />
                    {totalAttachments} attachments
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium">{emailSubject}</h2>
            {status && (
              <Badge variant={status === 'closed' ? 'outline' : status === 'sent' ? 'default' : status === 'lender_reviewing' ? 'secondary' : 'outline'} className="text-xs">
                {status === 'sent' ? 'Sent' : status === 'lender_reviewing' ? 'Reviewing' : status === 'closed' ? 'Closed' : status}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Email Messages */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {sortedEmails.map((email, index) => (
          <EmailMessage
            key={email.id}
            email={email}
            isExpanded={expandedEmails.has(email.id)}
            onToggle={() => toggleEmail(email.id)}
            isLast={index === sortedEmails.length - 1}
          />
        ))}
      </div>
    </div>
  );
}