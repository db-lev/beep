import { useQuery } from "@tanstack/react-query";

export interface CompanySettings {
  id: string;
  companyName: string;
  logo?: string | null;
  primaryColor?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function useCompanySettings() {
  return useQuery<CompanySettings>({
    queryKey: ["/api/company-settings"],
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
  });
}