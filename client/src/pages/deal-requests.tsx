import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DealNavigationEnhanced } from "@/components/layout/deal-navigation-enhanced";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { FileText, Clock, CheckCircle2, XCircle, Plus } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { toast } from "sonner";
import { RequestFileDialog } from "@/components/dialogs/request-file-dialog";
import { useState } from "react";

interface Deal {
  id: string;
  name: string;
  address: string;
  status: string;
  createdAt: string;
}

interface Vault {
  id: string;
  dealId: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
}

interface DocumentType {
  id: number;
  documentType: string;
  documentScope: "borrower" | "deal" | "deal_book";
}

interface FileRequest {
  id: string;
  dealId: string;
  requestedBy: string;
  requestedFromEmail: string;
  requestedFromName?: string;
  documentTypeIds: number[];
  emailBody?: string;
  status: "pending" | "fulfilled" | "cancelled";
  fulfilledFileId?: string;
  requestedAt: string;
  fulfilledAt?: string;
  dueDate?: string;
}

export default function DealRequestsPage() {
  const { id } = useParams();
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  
  const { data: deals } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });
  
  const { data: vaults } = useQuery<Vault[]>({
    queryKey: ["/api/vaults"],
  });
  
  const { data: fileRequests, isLoading } = useQuery<FileRequest[]>({
    queryKey: [`/api/deals/${id}/file-requests`],
    enabled: !!id,
  });
  
  const { data: documentTypes } = useQuery<DocumentType[]>({
    queryKey: ["/api/document-types"],
  });
  
  const deal = deals?.find(d => d.id === id);
  const vault = vaults?.find(v => v.dealId === id);
  
  const cancelRequest = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("PUT", `/api/file-requests/${requestId}`, {
        status: "cancelled"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/deals/${id}/file-requests`] });
      toast.success("Request cancelled");
    },
    onError: () => {
      toast.error("Failed to cancel request");
    }
  });
  
  if (!deal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-muted-foreground">Deal not found</div>
      </div>
    );
  }
  
  const getDocumentTypeNames = (ids: number[]) => {
    if (!documentTypes) return [];
    return ids.map(id => {
      const type = documentTypes.find(dt => dt.id === id);
      return type?.documentType || "Unknown";
    });
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "fulfilled":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "cancelled":
        return <XCircle className="h-4 w-4 text-gray-400" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "fulfilled":
        return <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">Fulfilled</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="bg-gray-100 text-gray-600">Cancelled</Badge>;
      default:
        return <Badge variant="default" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
    }
  };
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header with Deal Navigation */}
      <DealNavigationEnhanced 
        dealName={deal.name}
        dealAddress={deal.address}
        dealStatus={deal.status}
        dealId={deal.id}
        vaultId={vault?.id}
        activeTab="requests"
      />
      
      {/* Requests Content */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold">File Requests</h2>
              <p className="text-muted-foreground mt-1">Track and manage document requests for this deal</p>
            </div>
            <Button 
              onClick={() => setIsRequestDialogOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              New Request
            </Button>
          </div>
          
          {/* Requests List */}
          {isLoading ? (
            <Card>
              <CardContent className="p-8">
                <div className="text-center text-muted-foreground">Loading requests...</div>
              </CardContent>
            </Card>
          ) : fileRequests && fileRequests.length > 0 ? (
            <div className="space-y-4">
              {fileRequests.map((request) => (
                <Card key={request.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {/* Recipient Avatar */}
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="text-sm font-medium">
                            {request.requestedFromName ? 
                              request.requestedFromName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) :
                              request.requestedFromEmail.slice(0, 2).toUpperCase()
                            }
                          </AvatarFallback>
                        </Avatar>
                        
                        {/* Request Details */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-medium">
                              {request.requestedFromName || request.requestedFromEmail}
                            </h3>
                            {getStatusBadge(request.status)}
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-3">
                            Requested on {format(new Date(request.requestedAt), "MMM d, yyyy 'at' h:mm a")}
                          </p>
                          
                          {/* Requested Documents */}
                          <div className="mb-3">
                            <p className="text-sm font-medium mb-2">Requested documents:</p>
                            <div className="flex flex-wrap gap-2">
                              {getDocumentTypeNames(request.documentTypeIds).map((docType, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  <FileText className="h-3 w-3 mr-1" />
                                  {docType}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          {/* Email Message */}
                          {request.emailBody && (
                            <div className="bg-gray-50 rounded-lg p-3 mt-3">
                              <p className="text-sm text-gray-600">{request.emailBody}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Actions */}
                      {request.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => cancelRequest.mutate(request.id)}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                          >
                            Send Reminder
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No file requests yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start by requesting documents from team members, sponsors, or lenders
                  </p>
                  <Button onClick={() => setIsRequestDialogOpen(true)}>
                    Create First Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      {/* Request File Dialog */}
      <RequestFileDialog 
        dealId={deal.id}
        open={isRequestDialogOpen}
        onOpenChange={setIsRequestDialogOpen}
      />
    </div>
  );
}