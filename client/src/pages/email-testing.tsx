import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Send, 
  Mail, 
  Building,
  User,
  Calendar,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Zap,
  Users,
  FileText,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import { PLACEMENT_STATUSES, getPlacementStatusLabel, isPositiveResponse } from '@shared/placement-status';
import type { Placement } from '@shared/schema';
import { format } from 'date-fns';

interface EmailWithReferences {
  id: string;
  subject: string;
  body: string;
  sender: string;
  recipients: string[];
  receivedAt: string;
  createdAt: string;
  dealId?: string;
  dealName?: string;
  placementIds: string[];
}

interface PlacementWithLender {
  id: string;
  lenderId: string;
  status: string;
  nextSteps?: string;
  createdAt: string;
  lender: {
    id: string;
    name: string;
    logoUrl?: string;
  };
}

export default function EmailTestingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [selectedEmail, setSelectedEmail] = useState<EmailWithReferences | null>(null);
  const [responseType, setResponseType] = useState<string>('');
  const [responseSubject, setResponseSubject] = useState<string>('');
  const [responseBody, setResponseBody] = useState<string>('');
  const [selectedPlacementId, setSelectedPlacementId] = useState<string>('');
  const [showResponseDialog, setShowResponseDialog] = useState(false);

  // Fetch all sent emails from launch history
  const { data: emails = [], isLoading: emailsLoading } = useQuery<EmailWithReferences[]>({
    queryKey: ['email-testing', 'sent-emails'],
    queryFn: async () => {
      const response = await fetch('/api/emails/testing/sent-history');
      if (!response.ok) throw new Error('Failed to fetch sent emails');
      return response.json();
    }
  });

  // Fetch placements for selected email
  const { data: emailPlacements = [] } = useQuery<PlacementWithLender[]>({
    queryKey: ['email-testing', 'placements', selectedEmail?.id],
    queryFn: async () => {
      if (!selectedEmail) return [];
      const response = await fetch(`/api/emails/${selectedEmail.id}/placements`);
      if (!response.ok) throw new Error('Failed to fetch placements');
      return response.json();
    },
    enabled: !!selectedEmail
  });

  // Simulate lender response mutation
  const simulateResponseMutation = useMutation({
    mutationFn: async (data: {
      placementId: string;
      newStatus: string;
      responseSubject: string;
      responseBody: string;
    }) => {
      // Update placement status
      const placementResponse = await fetch(`/api/placements/${data.placementId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: data.newStatus,
          nextSteps: getNextStepsForStatus(data.newStatus)
        })
      });

      if (!placementResponse.ok) {
        throw new Error('Failed to update placement status');
      }

      // Create simulated response email
      const emailResponse = await fetch('/api/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: data.responseSubject,
          body: data.responseBody,
          sender: getPlacementEmail(data.placementId),
          recipients: 'user@levfinance.com',
          receivedAt: new Date(),
          isSimulated: true
        })
      });

      if (!emailResponse.ok) {
        throw new Error('Failed to create response email');
      }

      const responseEmailData = await emailResponse.json();

      // Link response email to placement
      await fetch('/api/email-references', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailId: responseEmailData.id,
          entityType: 'placement',
          entityId: data.placementId
        })
      });

      return { placement: placementResponse.json(), email: responseEmailData };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-testing'] });
      queryClient.invalidateQueries({ queryKey: ['/api/deals'] });
      queryClient.invalidateQueries({ queryKey: ['placements'] });
      
      toast({
        title: 'Response simulated',
        description: 'Lender response has been simulated and placement status updated.',
      });

      setShowResponseDialog(false);
      resetResponseForm();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to simulate lender response. Please try again.',
        variant: 'destructive',
      });
      console.error('Error simulating response:', error);
    }
  });

  const getPlacementEmail = (placementId: string): string => {
    const placement = emailPlacements.find(p => p.id === placementId);
    return placement ? `${placement.lender.name.toLowerCase().replace(/\s+/g, '')}@example.com` : 'lender@example.com';
  };

  const getNextStepsForStatus = (status: string): string => {
    switch (status) {
      case 'not_interested': return 'Placement declined';
      case 'lender_reviewing': return 'Reviewing materials';
      case 'requested_info': return 'Requested additional information';
      case 'willing_to_negotiate': return 'Interested in negotiations';
      case 'terms_received': return 'Terms sheet received';
      case 'term_sheet_received': return 'Term sheet under review';
      default: return 'Status updated';
    }
  };

  const resetResponseForm = () => {
    setResponseType('');
    setResponseSubject('');
    setResponseBody('');
    setSelectedPlacementId('');
  };

  const generateResponseContent = (type: string, placement?: PlacementWithLender) => {
    const lenderName = placement?.lender?.name || 'Lender';
    const dealName = selectedEmail?.dealName || 'the deal';
    
    switch (type) {
      case 'not_interested':
        return {
          subject: `Re: Deal Opportunity: ${dealName}`,
          body: `Thank you for thinking of ${lenderName} for this opportunity.\n\nUnfortunately, this deal doesn't align with our current investment criteria. We appreciate you reaching out and please keep us in mind for future opportunities.\n\nBest regards,\n${lenderName} Team`
        };
      case 'lender_reviewing':
        return {
          subject: `Re: Deal Opportunity: ${dealName}`,
          body: `Thank you for sharing this opportunity with ${lenderName}.\n\nWe have received your materials and are currently reviewing the deal. We will get back to you within the next few business days with our initial thoughts.\n\nBest regards,\n${lenderName} Team`
        };
      case 'requested_info':
        return {
          subject: `Re: Deal Opportunity: ${dealName} - Additional Information Needed`,
          body: `Thank you for the opportunity to review ${dealName}.\n\nWe are interested and would like to request some additional information:\n\n- Updated rent roll\n- Recent property management reports\n- Capital expenditure history\n\nPlease let us know if you can provide these documents.\n\nBest regards,\n${lenderName} Team`
        };
      case 'willing_to_negotiate':
        return {
          subject: `Re: Deal Opportunity: ${dealName} - Interest to Proceed`,
          body: `Thank you for presenting this opportunity to ${lenderName}.\n\nAfter reviewing the materials, we are interested in moving forward with this deal. We would like to schedule a call to discuss terms and next steps.\n\nPlease let us know your availability for a conversation this week.\n\nBest regards,\n${lenderName} Team`
        };
      case 'terms_received':
        return {
          subject: `Re: Deal Opportunity: ${dealName} - Initial Terms`,
          body: `Thank you for your interest in working with ${lenderName} on ${dealName}.\n\nPlease find our initial term sheet attached. We are committed to providing competitive financing for this opportunity.\n\nLet's schedule a call to discuss the terms in detail.\n\nBest regards,\n${lenderName} Team`
        };
      default:
        return {
          subject: `Re: Deal Opportunity: ${dealName}`,
          body: `Thank you for reaching out to ${lenderName}.\n\n[Response content]\n\nBest regards,\n${lenderName} Team`
        };
    }
  };

  const handleResponseTypeChange = (type: string) => {
    setResponseType(type);
    
    const selectedPlacement = emailPlacements.find(p => p.id === selectedPlacementId);
    const content = generateResponseContent(type, selectedPlacement);
    
    setResponseSubject(content.subject);
    setResponseBody(content.body);
  };

  const handleSimulateResponse = () => {
    if (!selectedPlacementId || !responseType || !responseSubject || !responseBody) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all fields to simulate a response.',
        variant: 'destructive',
      });
      return;
    }

    simulateResponseMutation.mutate({
      placementId: selectedPlacementId,
      newStatus: responseType,
      responseSubject,
      responseBody
    });
  };

  const getStatusIcon = (status: string) => {
    if (isPositiveResponse(status)) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else if (status === 'not_interested') {
      return <XCircle className="h-4 w-4 text-red-600" />;
    } else {
      return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  if (emailsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading email testing interface...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-background border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/deals')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Deals
            </Button>
            <div>
              <h1 className="text-xl font-semibold">Email Testing System</h1>
              <p className="text-sm text-muted-foreground">
                Simulate lender email responses to test placement workflows
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Sent Emails */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Sent Launch Emails
                </CardTitle>
                <CardDescription>
                  Click on an email to view details and simulate lender responses
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {emails.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Mail className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p>No sent emails found</p>
                    <p className="text-sm mt-1">Launch a deal to see emails here</p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {emails.map((email) => (
                      <button
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className={`w-full p-4 text-left hover:bg-muted transition-colors border-b last:border-b-0 ${
                          selectedEmail?.id === email.id ? 'bg-muted' : ''
                        }`}
                        data-testid={`email-${email.id}`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <p className="font-medium text-sm truncate pr-2">
                              {email.subject}
                            </p>
                            <Badge variant="secondary" className="text-xs shrink-0">
                              {email.placementIds.length} lenders
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Building className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground truncate">
                              {email.dealName || 'Unknown Deal'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(email.receivedAt), 'MMM dd, yyyy')}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Email Details & Response Simulation */}
          <div className="lg:col-span-2">
            {!selectedEmail ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-medium mb-2">Select an Email</h3>
                  <p className="text-muted-foreground">
                    Choose a sent email from the list to view details and simulate lender responses
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Email Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Email Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4">
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground">SUBJECT</Label>
                        <p className="font-medium">{selectedEmail.subject}</p>
                      </div>
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground">FROM</Label>
                        <p>{selectedEmail.sender}</p>
                      </div>
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground">SENT</Label>
                        <p>{format(new Date(selectedEmail.receivedAt), 'MMM dd, yyyy \'at\' h:mm a')}</p>
                      </div>
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground">BODY</Label>
                        <div className="bg-muted p-3 rounded-md text-sm whitespace-pre-line max-h-32 overflow-y-auto">
                          {selectedEmail.body}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Placement Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Lender Placements
                      <Badge variant="outline">{emailPlacements.length}</Badge>
                    </CardTitle>
                    <CardDescription>
                      Current status of each lender placement
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {emailPlacements.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                        <p>No placements found for this email</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {emailPlacements.map((placement) => (
                          <div
                            key={placement.id}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                                <Building className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="font-medium">{placement.lender.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {placement.nextSteps || 'No next steps'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(placement.status)}
                              <Badge 
                                variant={isPositiveResponse(placement.status) ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {getPlacementStatusLabel(placement.status)}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Response Simulation */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Simulate Lender Response
                    </CardTitle>
                    <CardDescription>
                      Create a simulated email response from a lender to test status changes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
                      <DialogTrigger asChild>
                        <Button 
                          onClick={() => {
                            resetResponseForm();
                            setShowResponseDialog(true);
                          }}
                          data-testid="button-simulate-response"
                          className="w-full"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Simulate Response
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Simulate Lender Response</DialogTitle>
                          <DialogDescription>
                            Create a simulated email response to test how the system handles different lender replies
                          </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-4 py-4">
                          <div>
                            <Label htmlFor="placement-select">Responding Lender</Label>
                            <Select
                              value={selectedPlacementId}
                              onValueChange={setSelectedPlacementId}
                            >
                              <SelectTrigger data-testid="select-lender">
                                <SelectValue placeholder="Choose a lender" />
                              </SelectTrigger>
                              <SelectContent>
                                {emailPlacements.map((placement) => (
                                  <SelectItem key={placement.id} value={placement.id}>
                                    {placement.lender.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="response-type">Response Type</Label>
                            <Select
                              value={responseType}
                              onValueChange={handleResponseTypeChange}
                            >
                              <SelectTrigger data-testid="select-response-type">
                                <SelectValue placeholder="Choose response type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="not_interested">Not Interested</SelectItem>
                                <SelectItem value="lender_reviewing">Under Review</SelectItem>
                                <SelectItem value="requested_info">Requested More Info</SelectItem>
                                <SelectItem value="willing_to_negotiate">Interested to Proceed</SelectItem>
                                <SelectItem value="terms_received">Providing Terms</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="response-subject">Email Subject</Label>
                            <Input
                              id="response-subject"
                              value={responseSubject}
                              onChange={(e) => setResponseSubject(e.target.value)}
                              placeholder="Email subject line"
                              data-testid="input-response-subject"
                            />
                          </div>

                          <div>
                            <Label htmlFor="response-body">Email Body</Label>
                            <Textarea
                              id="response-body"
                              value={responseBody}
                              onChange={(e) => setResponseBody(e.target.value)}
                              placeholder="Email content from lender"
                              rows={6}
                              data-testid="textarea-response-body"
                            />
                          </div>
                        </div>

                        <DialogFooter>
                          <Button 
                            variant="outline" 
                            onClick={() => setShowResponseDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleSimulateResponse}
                            disabled={simulateResponseMutation.isPending}
                            data-testid="button-send-response"
                          >
                            {simulateResponseMutation.isPending ? 'Simulating...' : 'Send Response'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}