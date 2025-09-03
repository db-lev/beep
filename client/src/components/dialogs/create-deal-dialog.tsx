import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { InsertDeal } from "@shared/schema";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { DealStatus } from "@/components/deal-status-badge";

const createDealSchema = z.object({
  name: z.string().min(1, "Deal name is required"),
  addressStreet: z.string().min(1, "Street address is required"),
  addressCity: z.string().min(1, "City is required"),
  addressState: z.string().min(2, "State is required").max(2, "Use 2-letter state code"),
  addressZip: z.string().min(5, "ZIP code is required"),
  status: z.string().min(1, "Status is required"),
  sponsorId: z.string().optional(),
  loanAmount: z.string().optional(),
  loanType: z.enum(["Permanent", "Bridge", "Land", "Construction"]).optional(),
  transactionType: z.enum(["Refinance", "Acquisition"]).optional(),
  assetType: z.enum(["Office", "Retail", "Industrial", "Hospitality", "Senior Housing", "Single Family Residential", "Land", "Specialty", "Multifamily"]).optional(),
});

type CreateDealFormData = z.infer<typeof createDealSchema>;

interface CreateDealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEAL_STATUSES: { value: DealStatus; label: string }[] = [
  { value: "Lead", label: "Lead" },
  { value: "Preparing Materials", label: "Preparing Materials" },
  { value: "Reaching out to Lenders", label: "Reaching out to Lenders" },
  { value: "Negotiating & Selecting", label: "Negotiating & Selecting" },
  { value: "Closing", label: "Closing" },
  { value: "Closed", label: "Closed" },
  { value: "Archived", label: "Archived" },
];

export function CreateDealDialog({ open, onOpenChange }: CreateDealDialogProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Fetch users to get current user (dave@levhq.com)
  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/users"],
    enabled: open,
  });
  
  // Fetch sponsors for the dropdown
  const { data: sponsors = [] } = useQuery<any[]>({
    queryKey: ["/api/sponsors"],
    enabled: open,
  });
  
  // Get the current user (dave@levhq.com)
  const currentUser = users.find(u => u.email === "dave@levhq.com");

  const form = useForm<CreateDealFormData>({
    resolver: zodResolver(createDealSchema),
    defaultValues: {
      name: "",
      addressStreet: "",
      addressCity: "",
      addressState: "",
      addressZip: "",
      status: "Lead",
      sponsorId: "",
      loanAmount: "",
      loanType: undefined,
      transactionType: undefined,
      assetType: undefined,
    },
  });

  const createDealMutation = useMutation({
    mutationFn: async (data: CreateDealFormData) => {
      // Combine address fields into a single address string for backward compatibility
      const fullAddress = `${data.addressStreet}, ${data.addressCity}, ${data.addressState} ${data.addressZip}`;
      
      const dealData: Partial<InsertDeal> = {
        name: data.name,
        address: fullAddress,
        addressStreet: data.addressStreet,
        addressCity: data.addressCity,
        addressState: data.addressState,
        addressZip: data.addressZip,
        status: data.status,
        sponsorId: data.sponsorId || null,
        loanAmount: data.loanAmount || null,
        loanType: data.loanType || null,
        transactionType: data.transactionType || null,
        assetType: data.assetType || null,
        createdBy: currentUser?.id || null,
      };

      const response = await fetch("/api/deals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dealData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create deal");
      }
      
      return response.json();
    },
    onSuccess: (newDeal: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
      toast({
        title: "Deal created",
        description: `${form.getValues("name")} has been created successfully.`,
      });
      form.reset();
      onOpenChange(false);
      // Navigate to the new deal
      setLocation(`/deals/${newDeal.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create deal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateDealFormData) => {
    createDealMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Deal</DialogTitle>
          <DialogDescription>
            Add a new commercial real estate deal to your portfolio.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 123 Main St Acquisition" 
                      {...field} 
                      data-testid="input-deal-name"
                      data-demo-target="deal-name-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="text-sm font-medium">Property Address</div>
              
              <FormField
                control={form.control}
                name="addressStreet"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="123 Main Street" 
                        {...field} 
                        data-testid="input-address-street"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="addressCity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="New York" 
                          {...field} 
                          data-testid="input-address-city"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={form.control}
                    name="addressState"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="NY" 
                            maxLength={2}
                            {...field} 
                            data-testid="input-address-state"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="addressZip"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="10001" 
                            {...field} 
                            data-testid="input-address-zip"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-status">
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DEAL_STATUSES.map((status) => (
                        <SelectItem 
                          key={status.value} 
                          value={status.value}
                          data-testid={`option-status-${status.value}`}
                        >
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="sponsorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-sponsor">
                        <SelectValue placeholder="Select a sponsor (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sponsors.map((sponsor: any) => (
                        <SelectItem 
                          key={sponsor.id} 
                          value={sponsor.id}
                          data-testid={`option-sponsor-${sponsor.id}`}
                        >
                          {sponsor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Optionally associate this deal with a sponsor
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* New Real Estate Fields */}
            <div className="space-y-4 border-t pt-4">
              <div className="text-sm font-medium text-muted-foreground">Optional Deal Information</div>
              
              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        placeholder="e.g., 5000000" 
                        {...field} 
                        data-testid="input-loan-amount"
                      />
                    </FormControl>
                    <FormDescription>Enter amount without commas</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="loanType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-loan-type">
                            <SelectValue placeholder="Select loan type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Permanent">Permanent</SelectItem>
                          <SelectItem value="Bridge">Bridge</SelectItem>
                          <SelectItem value="Land">Land</SelectItem>
                          <SelectItem value="Construction">Construction</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="transactionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-transaction-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Refinance">Refinance</SelectItem>
                          <SelectItem value="Acquisition">Acquisition</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="assetType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Asset Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-asset-type">
                          <SelectValue placeholder="Select asset type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Office">Office</SelectItem>
                        <SelectItem value="Retail">Retail</SelectItem>
                        <SelectItem value="Industrial">Industrial</SelectItem>
                        <SelectItem value="Hospitality">Hospitality</SelectItem>
                        <SelectItem value="Senior Housing">Senior Housing</SelectItem>
                        <SelectItem value="Single Family Residential">Single Family Residential</SelectItem>
                        <SelectItem value="Land">Land</SelectItem>
                        <SelectItem value="Specialty">Specialty</SelectItem>
                        <SelectItem value="Multifamily">Multifamily</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createDealMutation.isPending}
                data-testid="button-create-deal-submit"
              >
                {createDealMutation.isPending ? "Creating..." : "Create Deal"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}