import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  Mail, 
  Inbox, 
  Plus, 
  Search,
  Filter,
  MoreHorizontal,
  MessageSquare,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { queryClient } from '@/lib/queryClient';
import { ThreadedEmailView } from '@/components/emails/threaded-email-view';
import { ComposeEmailDialog } from '@/components/emails/compose-email-dialog';
import { apiRequest } from '@/lib/queryClient';
import { LenderCompanyAvatar } from "@/components/lenders/LenderCard";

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
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface Email {
  id: string;
  sender: string;
  senderName: string;
  recipients: string[];
  cc?: string[] | null;
  subject: string;
  body: string;
  threadId: string | null;
  receivedAt: string;
  isRead: boolean;
  importance: string;
}

interface Deal {
  id: string;
  name: string;
  address: string;
}

interface EmailThread {
  placement: PlacementWithDetails;
  emails: Email[];
  threadId: string;
  lastEmail: Email;
  unreadCount: number;
}

function EmailInboxRow({ thread, onClick }: { thread: EmailThread; onClick: () => void }) {
  const contactName = thread.placement.primaryContact?.firstName && thread.placement.primaryContact?.lastName
    ? `${thread.placement.primaryContact.firstName} ${thread.placement.primaryContact.lastName}`
    : thread.placement.primaryContact?.email || 'No Contact';

  const previewText = thread.lastEmail.body
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 100);

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      'sent': 'Sent',
      'lender_reviewing': 'Reviewing',
      'closed': 'Closed',
      'new': 'New'
    };
    return statusMap[status] || status.replace(/_/g, ' ');
  };

  return (
    <div 
      className="flex items-center px-4 py-2 hover:bg-muted/30 cursor-pointer border-b transition-colors text-sm hover:bg-muted"
      onClick={onClick}
    >
      {/* Name with Avatar - Fixed width */}
      <div className="w-[200px] pr-4 flex-shrink-0 flex items-center gap-2">
        <LenderCompanyAvatar 
          src={thread.placement.lender.squareLogoUrl || thread.placement.lender.logoUrl || undefined} 
          size="sm"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className={cn(
              "truncate",
              thread.unreadCount > 0 && "font-semibold"
            )}>
              {thread.placement.lender.name}
            </div>
            {thread.emails.length > 1 && (
              <Badge variant="outline" className="text-xs px-1 py-0 h-4 min-w-[20px] flex items-center justify-center">
                {thread.emails.length}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Subject + Preview on single line with overlaid status */}
      <div className="flex-1 min-w-0 relative pr-12">
        <p className="truncate">
          <span className="font-medium">
            {thread.lastEmail.subject || 'No Subject'}
          </span>
          {previewText && (
            <>
              <span className="pl-3 text-muted-foreground">{previewText}</span>
            </>
          )}
        </p>
        {/* Status overlay - positioned like Notion */}
        <div className="absolute top-1/2 -translate-y-1/2 right-0">
          <span className={cn(
            "text-xs px-2 py-0.5 rounded",
            thread.placement.status === 'closed' ? 'bg-muted text-muted-foreground' :
            thread.placement.status === 'sent' ? 'bg-blue-100 text-blue-700' :
            thread.placement.status === 'lender_reviewing' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-700'
          )}>
            {getStatusLabel(thread.placement.status)}
          </span>
        </div>
      </div>

      {/* Date - Fixed width */}
      <div className="w-[80px] text-right text-muted-foreground flex-shrink-0">
        {format(new Date(thread.lastEmail.receivedAt), 'MMM d')}
      </div>
    </div>
  );
}

// ReplyComposer removed - using ComposeEmailDialog instead

export default function EmailTestingEnhanced() {
  const [selectedDealId, setSelectedDealId] = useState<string>('14981'); // Nutex Orlando
  const [selectedThread, setSelectedThread] = useState<EmailThread | null>(null);
  const [showReply, setShowReply] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposeDialog, setShowComposeDialog] = useState(false);
  const [showReplyDialog, setShowReplyDialog] = useState(false);

  // Fetch deals for selector
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
  });

  // Fetch placements for selected deal
  const { data: placements = [], refetch: refetchPlacements } = useQuery<PlacementWithDetails[]>({
    queryKey: [`/api/deals/${selectedDealId}/placements-with-details`],
    enabled: !!selectedDealId,
    staleTime: 0, // Force fresh data
    refetchOnMount: 'always',
  });

  // Create email threads from placements
  const [emailThreads, setEmailThreads] = useState<EmailThread[]>([]);

  // Fetch emails for each placement and create threads
  useEffect(() => {
    const fetchEmailsForPlacements = async () => {
      const threads: EmailThread[] = [];
      
      for (const placement of placements) {
        try {
          const response = await fetch(`/api/placements/${placement.id}/emails`);
          if (response.ok) {
            const emails = await response.json();
            if (emails.length > 0) {
              threads.push({
                placement,
                emails,
                threadId: emails[0].threadId || `thread-${placement.id}`,
                lastEmail: emails[emails.length - 1],
                unreadCount: emails.filter((e: Email) => !e.isRead).length,
              });
            }
          }
        } catch (error) {
          console.error(`Error fetching emails for placement ${placement.id}:`, error);
        }
      }
      
      // Sort threads by last email date
      threads.sort((a, b) => 
        new Date(b.lastEmail.receivedAt).getTime() - new Date(a.lastEmail.receivedAt).getTime()
      );
      
      setEmailThreads(threads);
    };

    if (placements.length > 0) {
      fetchEmailsForPlacements();
    }
  }, [placements]);

  // Filter threads based on search
  const filteredThreads = emailThreads.filter(thread => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      thread.placement.lender.name.toLowerCase().includes(query) ||
      thread.placement.primaryContact?.email?.toLowerCase().includes(query) ||
      thread.lastEmail.subject?.toLowerCase().includes(query) ||
      thread.lastEmail.body.toLowerCase().includes(query)
    );
  });

  // Handle reply from ComposeEmailDialog
  const handleSendReply = (email: any) => {
    if (!selectedThread) return;
    
    // Update thread with new email
    const updatedThread = {
      ...selectedThread,
      emails: [...selectedThread.emails, email],
      lastEmail: email
    };
    setSelectedThread(updatedThread);
    
    // Update threads list
    setEmailThreads(prev => 
      prev.map(t => t.threadId === selectedThread.threadId ? updatedThread : t)
    );
    
    // Close reply dialog
    setShowReplyDialog(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Top Navigation */}
      <div className="border-b">
        <div className="flex items-center justify-between px-6 h-14">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Inbox className="h-5 w-5" />
              <span className="font-semibold">Email Inbox</span>
            </div>
            
            <Select value={selectedDealId} onValueChange={setSelectedDealId}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Select a deal" />
              </SelectTrigger>
              <SelectContent>
                {deals.map(deal => (
                  <SelectItem key={deal.id} value={deal.id}>
                    {deal.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => setShowComposeDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Compose
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-[300px]"
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto">
        {filteredThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Mail className="h-12 w-12 mb-3" />
            <p className="text-lg font-medium">No emails yet</p>
            <p className="text-sm">Emails will appear here when placements respond</p>
          </div>
        ) : (
          <div>
            {filteredThreads.map((thread) => (
              <EmailInboxRow
                key={thread.threadId}
                thread={thread}
                onClick={() => setSelectedThread(thread)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Email Thread Sheet - 50% width, no overlay */}
      <Sheet 
          open={!!selectedThread} 
          onOpenChange={(open) => {
            if (!open) {
              setSelectedThread(null);
              setShowReply(false);
            }
          }}
        >
        <SheetContent 
          className="w-[50vw] max-w-[50vw] [&>button]:hidden p-0"
          overlayClassName="bg-transparent"
          >
          {selectedThread && (
            <div className="flex flex-col h-full">
              {/* Thread View */}
              <div className="flex-1 overflow-hidden">
                <ThreadedEmailView
                  emails={selectedThread.emails}
                  subject={selectedThread.lastEmail.subject}
                  className="h-full"
                  showActions={false}
                  onReply={() => setShowReplyDialog(true)}
                  status={selectedThread.placement.status}
                />
              </div>
              
              {/* Quick Reply Button */}
              <div className="border-t p-4">
                <Button 
                  onClick={() => setShowReplyDialog(true)}
                  className="w-full"
                  variant="outline"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Reply
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Compose Email Dialog */}
      <ComposeEmailDialog
        open={showComposeDialog}
        onOpenChange={setShowComposeDialog}
        dealId={selectedDealId}
      />

      {/* Reply Dialog - using the same ComposeEmailDialog */}
      {selectedThread && (
        <ComposeEmailDialog
          open={showReplyDialog}
          onOpenChange={setShowReplyDialog}
          defaultTo={selectedThread.placement.primaryContact?.email || ''}
          defaultSubject={`Re: ${selectedThread.lastEmail.subject}`}
          replyTo={{
            emailId: selectedThread.lastEmail.id,
            threadId: selectedThread.threadId,
          }}
          placementId={selectedThread.placement.id}
          dealId={selectedThread.placement.dealId}
          onSend={handleSendReply}
        />
      )}
    </div>
  );
}