import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Search, X, Check, AlertCircle } from "lucide-react";
import { LenderCompanyAvatar } from "@/components/lenders/LenderCard";
import type { Lender, Deal, Placement } from "@shared/schema";

interface PlacementWithDetails extends Placement {
  lender?: {
    id: string;
    name: string;
  };
}

export default function LenderSetupPage() {
  const { id: dealId } = useParams();
  const [, setLocation] = useLocation();
  const [selectedLenders, setSelectedLenders] = useState<Set<string>>(
    new Set(),
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch deal details
  const { data: deal } = useQuery<Deal>({
    queryKey: [`/api/deals/${dealId}`],
    enabled: !!dealId,
  });

  // Fetch all lenders
  const { data: lenders = [], isLoading: lendersLoading } = useQuery<Lender[]>({
    queryKey: ["/api/lenders"],
  });

  // Fetch existing placements for this deal
  const { data: existingPlacements = [], isLoading: placementsLoading } = useQuery<PlacementWithDetails[]>({
    queryKey: [`/api/deals/${dealId}/placements-with-details`],
    enabled: !!dealId,
  });

  // Get IDs of lenders that already have placements
  const existingLenderIds = useMemo(() => {
    return new Set(existingPlacements.map(p => p.lenderId));
  }, [existingPlacements]);

  // Filter out lenders that already have placements
  const availableLenders = useMemo(() => {
    return lenders.filter(lender => !existingLenderIds.has(lender.id));
  }, [lenders, existingLenderIds]);

  // Filter available lenders based on search
  const filteredLenders = useMemo(() => {
    if (!searchQuery) return availableLenders;
    const query = searchQuery.toLowerCase();
    return availableLenders.filter(
      (lender) =>
        lender.name?.toLowerCase().includes(query) ||
        lender.type?.toLowerCase().includes(query),
    );
  }, [availableLenders, searchQuery]);

  // Create placements mutation
  const createPlacements = useMutation({
    mutationFn: async (lenderIds: string[]) => {
      const response = await fetch(`/api/deals/${dealId}/placements/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lenderIds }),
      });
      if (!response.ok) throw new Error("Failed to create placements");
      return response.json();
    },
    onSuccess: async () => {
      // Invalidate AND refetch to ensure data is fresh
      await queryClient.invalidateQueries({
        queryKey: [`/api/deals/${dealId}/placements-with-details`],
      });
      await queryClient.refetchQueries({
        queryKey: [`/api/deals/${dealId}/placements-with-details`],
      });
      // Navigate back to outreach tab
      setLocation(`/deals/${dealId}/outreach`);
    },
  });

  const handleFinish = () => {
    if (selectedLenders.size > 0) {
      createPlacements.mutate(Array.from(selectedLenders));
    }
  };

  const toggleLender = (lenderId: string) => {
    const newSelected = new Set(selectedLenders);
    if (newSelected.has(lenderId)) {
      newSelected.delete(lenderId);
    } else {
      newSelected.add(lenderId);
    }
    setSelectedLenders(newSelected);
  };

  const isLoading = lendersLoading || placementsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">Loading lenders...</p>
      </div>
    );
  }

  // Show message if all lenders are already added
  if (availableLenders.length === 0 && lenders.length > 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <div>
            <h2 className="text-lg font-semibold">All lenders already added</h2>
            <p className="text-muted-foreground mt-2">
              All {lenders.length} lenders have already been added to this deal.
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {existingPlacements.length} placement{existingPlacements.length !== 1 ? 's' : ''} exist for this deal.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation(`/deals/${dealId}/outreach`)}
          >
            Back to Outreach
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-base font-medium">Add Lenders to the Deal</h1>
              {existingPlacements.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {existingPlacements.length} lender{existingPlacements.length !== 1 ? 's' : ''} already added • 
                  {availableLenders.length} available to add
                </p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleFinish}
            disabled={selectedLenders.size === 0 || createPlacements.isPending}
          >
            {createPlacements.isPending ? "Adding..." : "Finish"}
          </Button>
        </div>
      </div>

      {/* Main Section with Sidebar */}
      <div className="flex min-h-[calc(100vh-64px)]">
        {/* Sidebar with Filters */}
        <div className="flex basis-64 flex-col gap-1 border-r">
          <div className="flex flex-col gap-1 p-4 border-b">
            <Button variant="secondary" className="justify-between">
              Suggested Lenders
              <Badge variant="outline" className="gap-1">
                {filteredLenders.length}
              </Badge>
            </Button>
            <Button variant="ghost" className="justify-between">
              My Network
              <Badge variant="outline" className="gap-1">
                {filteredLenders.length}
              </Badge>
            </Button>
            <Button variant="ghost" className="justify-start">
              Other Lenders
            </Button>
          </div>
          <div className="flex flex-col gap-2 p-4 border-b">
            <h4 className="text-sm font-semibold text-foreground">
              Filter by Lender Type
            </h4>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                data-state="checked"
                className="flex items-center gap-2"
              ></Checkbox>
              Bank
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                data-state="checked"
                className="flex items-center gap-2"
              ></Checkbox>
              Credit Unions
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                data-state="checked"
                className="flex items-center gap-2"
              ></Checkbox>
              Debt Funds
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                className="flex items-center gap-2"
              ></Checkbox>
              Life Insurance Companies
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                className="flex items-center gap-2"
              ></Checkbox>
              Hard Money Lenders
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-root-text-secondary">
              <Checkbox
                id="bank"
                className="flex items-center gap-2"
              ></Checkbox>
              CMBS
            </label>
          </div>
          <div className="flex flex-col gap-1 p-4">
            <Button variant="outline">Add New Contact</Button>
          </div>
        </div>
        {/* Main content */}
        <div className="p-0 flex-1">
          {/* Search bar */}
          <div className="flex items-center justify-between py-2 px-4 border-b">
            <div className="flex items-center gap-4">
              <h3 className="text-base font-medium">
                {selectedLenders.size > 0 
                  ? `${selectedLenders.size} lender${selectedLenders.size !== 1 ? 's' : ''} selected`
                  : `${availableLenders.length} available lender${availableLenders.length !== 1 ? 's' : ''}`
                }
              </h3>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline">Add All</Button>
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search lenders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Lender grid */}
          <div className="grid grid-cols-1 gap-4 p-4 bg-muted">
            {existingPlacements.length > 0 && filteredLenders.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="text-sm text-muted-foreground">
                    {existingPlacements.length} lender{existingPlacements.length !== 1 ? 's have' : ' has'} already been added to this deal and {existingPlacements.length !== 1 ? 'are' : 'is'} hidden from this list.
                    Only lenders without existing placements are shown.
                  </div>
                </div>
              </div>
            )}
            {filteredLenders.map((lender) => (
              <Card
                key={lender.id}
                className={`p-4 cursor-pointer transition-all ${
                  selectedLenders.has(lender.id)
                    ? "ring-2 ring-primary bg-primary/5"
                    : "hover:shadow-md"
                }`}
                onClick={() => toggleLender(lender.id)}
              >
                <div className="space-y-3">
                  {/* Header with checkbox */}
                  <div className="flex items-start justify-between border-b pb-2">
                    <div className="flex gap-2">
                      <LenderCompanyAvatar src={lender.squareLogoUrl} size="md" />
                      {/* Lender info */}
                      <div className="flex flex-col">
                        <h3 className="font-medium text-sm">{lender.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {lender.types?.slice(0, 2).join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedLenders.has(lender.id)}
                        onCheckedChange={() => toggleLender(lender.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>

                  {/* Basic info */}
                  <div className="flex flex-1 space-x-4">
                    <div className="flex gap-2 text-xs font-medium items-center">
                      <div className="w-fit whitespace-nowrap rounded-full transition-colors text-sm text-green-900 bg-green-100 p-1">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                      Loan Size
                    </div>
                    <div className="flex gap-2 text-xs font-medium items-center">
                      <div className="w-fit whitespace-nowrap rounded-full transition-colors text-sm text-green-900 bg-green-100 p-1">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                      Max LTV
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {filteredLenders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No lenders found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
