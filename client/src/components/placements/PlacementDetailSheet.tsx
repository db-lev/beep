"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRightToLine,
  Maximize2,
  Share,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Mail,
  ChevronUp
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient } from "@/lib/queryClient";
import type { Placement, Lender, LenderContact, Email } from "@shared/schema";

interface PlacementWithDetails extends Placement {
  lender?: Lender;
  contact?: LenderContact;
  internalNotes?: string;
}

interface PlacementDetailSheetProps {
  placement: PlacementWithDetails;
  children: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
}

// Email Row Component - inline, no sheet-common
function EmailRow({
  email,
  isExpanded,
  onToggle,
}: {
  email: Email;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const isOutbound = email.sender?.includes("@levfinance.com");
  const senderName = email.senderName || email.sender || "Unknown";

  return (
    <div className="border-b">
      <div
        className="px-6 py-4 hover:bg-muted/50 cursor-pointer transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          <button className="mt-1">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {senderName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{senderName}</span>
              {isOutbound && (
                <Badge variant="outline" className="text-xs">
                  Sent
                </Badge>
              )}
              {email.isRead === false && (
                <Badge variant="secondary" className="text-xs">
                  Unread
                </Badge>
              )}
            </div>
            <div className="text-sm text-foreground mt-1">
              {email.subject || "(No subject)"}
            </div>
            {!isExpanded && (
              <div className="text-sm text-muted-foreground mt-1 line-clamp-1">
                {email.body?.replace(/\n/g, " ").substring(0, 100)}...
              </div>
            )}
          </div>

          <div className="text-xs text-muted-foreground">
            {email.receivedAt
              ? new Date(email.receivedAt).toLocaleDateString()
              : ""}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-6 pb-4 pl-16 bg-muted/30">
          <div className="text-sm whitespace-pre-wrap">
            {email.body || "(No content)"}
          </div>
        </div>
      )}
    </div>
  );
}

// Detail Row Component - inline, no sheet-common
function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;

  return (
    <div className="flex justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%]">
        {value}
      </span>
    </div>
  );
}

export function PlacementDetailSheet({
  placement,
  children,
  onOpenChange,
}: PlacementDetailSheetProps) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(placement.internalNotes || "");
  const [expandedEmails, setExpandedEmails] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("details");

  // Fetch emails related to this placement
  const { data: emails = [] } = useQuery<Email[]>({
    queryKey: [`/api/placements/${placement.id}/emails`],
    enabled: open,
  });

  // Save notes mutation
  const saveNotesMutation = useMutation({
    mutationFn: async (notes: string) => {
      const response = await fetch(`/api/placements/${placement.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ internalNotes: notes }),
      });
      if (!response.ok) throw new Error("Failed to save notes");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
    },
  });

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    onOpenChange?.(newOpen);
  };

  const toggleEmail = (emailId: string) => {
    setExpandedEmails((prev) => {
      const next = new Set(prev);
      if (next.has(emailId)) {
        next.delete(emailId);
      } else {
        next.add(emailId);
      }
      return next;
    });
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const contactName = placement.contact
    ? placement.contact.firstName && placement.contact.lastName
      ? `${placement.contact.firstName} ${placement.contact.lastName}`
      : placement.contact.name || "Unknown Contact"
    : "No Contact";

  const statusColor =
    placement.status === "Deal Sent"
      ? "bg-blue-500"
      : placement.status === "Interested"
        ? "bg-green-500"
        : placement.status === "Pass"
          ? "bg-red-500"
          : placement.status === "Need More Info"
            ? "bg-yellow-500"
            : "bg-gray-500";

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-[800px] p-0 flex flex-col [&>button]:hidden max-h-screen overflow-y-scroll">
        {/* Sheet Nav - Standardized header */}
        <div className="p-2">
          <div className="flex items-center justify-between">
            {/* Close & Expand Button */}
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              {/* Close Button */}
              <SheetClose asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="px-2 py-2 text-gray-500"
                >
                  <ArrowRightToLine className="w-4 h-4" />
                </Button>
              </SheetClose>
            </div>

            {/* Navigate Up and Down */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="px-2 py-2 text-gray-500"
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="px-2 py-2 text-gray-500"
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Header Section */}
        <div className="px-6">
          <div className="flex items-start gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{getInitials(contactName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-lg font-medium">{contactName}</h2>
              <p className="text-sm text-muted-foreground">
                {placement.lender?.name || "Unknown Lender"}
              </p>
            </div>
            <Badge className="">
              {placement.status}
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 flex flex-col"
        >
          <div className="px-6 border-b border-gray-100">
            <TabsList variant="underline">
              <TabsTrigger value="details" variant="underline">
                Details
              </TabsTrigger>
              <TabsTrigger value="emails" variant="underline">
                Emails
                {emails.length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                    {emails.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1">
            <TabsContent value="details" className="mt-0">
              <div className="space-y-6 px-6 py-4">
                {/* Lender Information */}
                <div>
                  <h3 className="text-sm font-medium mb-3">
                    Lender Information
                  </h3>
                  <div className="space-y-1">
                    <DetailRow
                      label="Lender Name"
                      value={placement.lender?.name}
                    />
                    <DetailRow
                      label="Lender Type"
                      value={placement.lender?.type}
                    />
                    <DetailRow label="City" value={placement.lender?.city} />
                    <DetailRow label="State" value={placement.lender?.state} />
                    <DetailRow
                      label="Website"
                      value={placement.lender?.website}
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-sm font-medium mb-3">
                    Contact Information
                  </h3>
                  <div className="space-y-1">
                    <DetailRow label="Name" value={contactName} />
                    <DetailRow label="Email" value={placement.contact?.email} />
                    <DetailRow label="Title" value={placement.contact?.title} />
                    <DetailRow label="City" value={placement.contact?.city} />
                    <DetailRow label="State" value={placement.contact?.state} />
                  </div>
                </div>

                {/* Placement Details */}
                <div>
                  <h3 className="text-sm font-medium mb-3">
                    Placement Details
                  </h3>
                  <div className="space-y-1">
                    <DetailRow label="Status" value={placement.status} />
                    <DetailRow
                      label="Created"
                      value={
                        placement.createdAt
                          ? new Date(placement.createdAt).toLocaleDateString()
                          : null
                      }
                    />
                    <DetailRow
                      label="Updated"
                      value={
                        placement.updatedAt
                          ? new Date(placement.updatedAt).toLocaleDateString()
                          : null
                      }
                    />
                  </div>
                </div>

                {/* Notes Section */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-medium">Internal Notes</h3>
                    <Button
                      size="sm"
                      onClick={() => saveNotesMutation.mutate(notes)}
                      disabled={saveNotesMutation.isPending}
                    >
                      {saveNotesMutation.isPending ? "Saving..." : "Save"}
                    </Button>
                  </div>
                  <Textarea
                    placeholder="Add notes about this placement..."
                    className="min-h-[100px]"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="emails" className="mt-0 bg-muted p-6">
              {emails.length === 0 ? (
                <div className="flex flex-col border rounded-md bg-white items-center justify-center py-12 text-center">
                  <Mail className="h-12 w-12 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">No emails yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Emails will appear here when you communicate with this
                    lender
                  </p>
                </div>
              ) : (
                <div className="flex flex-col border rounded-md bg-white items-center justify-center py-12 text-center">
                  {emails.map((email) => (
                    <EmailRow
                      key={email.id}
                      email={email}
                      isExpanded={expandedEmails.has(email.id)}
                      onToggle={() => toggleEmail(email.id)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
