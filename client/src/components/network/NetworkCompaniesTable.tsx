import { useMemo } from "react";
import { MoreHorizontal, Building2, ArrowUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { Sponsor, Lender, SponsorContact, LenderContact } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

interface NetworkCompaniesTableProps {
  companies: Array<Sponsor | Lender>;
  loading: boolean;
  onCompanyClick: (company: Sponsor | Lender) => void;
  filterType: 'all' | 'sponsor' | 'lender';
}

export function NetworkCompaniesTable({
  companies,
  loading,
  onCompanyClick,
  filterType,
}: NetworkCompaniesTableProps) {
  // Fetch sponsor contacts to get primary contacts
  const { data: sponsorContacts = [] } = useQuery<SponsorContact[]>({
    queryKey: ['/api/sponsor-contacts'],
    queryFn: async () => {
      const response = await fetch('/api/sponsor-contacts');
      if (!response.ok) throw new Error('Failed to fetch sponsor contacts');
      return response.json();
    },
  });
  
  // Fetch lender contacts to get primary contacts
  const { data: lenderContacts = [] } = useQuery<LenderContact[]>({
    queryKey: ['/api/lender-contacts'],
    queryFn: async () => {
      const response = await fetch('/api/lender-contacts');
      if (!response.ok) throw new Error('Failed to fetch lender contacts');
      return response.json();
    },
  });
  
  // Create a map of company ID to primary contact and contact count
  const companyContactInfo = useMemo(() => {
    const info = new Map<string, { primaryContact: string | null; contactCount: number }>();
    
    // Process sponsor contacts
    const sponsorContactsByCompany = new Map<string, SponsorContact[]>();
    sponsorContacts.forEach(contact => {
      const contacts = sponsorContactsByCompany.get(contact.sponsorId) || [];
      contacts.push(contact);
      sponsorContactsByCompany.set(contact.sponsorId, contacts);
    });
    
    sponsorContactsByCompany.forEach((contacts, sponsorId) => {
      const primaryContact = contacts.find(c => c.isPrimary);
      info.set(sponsorId, {
        primaryContact: primaryContact ? `${primaryContact.firstName} ${primaryContact.lastName}`.trim() : null,
        contactCount: contacts.length,
      });
    });
    
    // Process lender contacts
    const lenderContactsByCompany = new Map<string, LenderContact[]>();
    lenderContacts.forEach(contact => {
      const contacts = lenderContactsByCompany.get(contact.lenderId) || [];
      contacts.push(contact);
      lenderContactsByCompany.set(contact.lenderId, contacts);
    });
    
    lenderContactsByCompany.forEach((contacts, lenderId) => {
      // Since lenderContacts don't have isPrimary field, use the first contact as primary
      const primaryContact = contacts[0];
      info.set(lenderId, {
        primaryContact: primaryContact 
          ? `${primaryContact.firstName} ${primaryContact.lastName}`.trim() 
          : null,
        contactCount: contacts.length,
      });
    });
    
    return info;
  }, [sponsorContacts, lenderContacts]);
  
  const getCompanyType = (company: Sponsor | Lender): 'sponsor' | 'lender' => {
    return 'accountType' in company ? 'sponsor' : 'lender';
  };
  
  const getCompanyName = (company: Sponsor | Lender): string => {
    if ('accountType' in company) {
      // Sponsor
      return company.company || company.name;
    } else {
      // Lender
      return company.name;
    }
  };
  
  const getCompanyLocation = (company: Sponsor | Lender): string => {
    if ('accountType' in company && company.city && company.state) {
      return `${company.city}, ${company.state}`;
    } else if ('city' in company && 'state' in company && company.city && company.state) {
      return `${company.city}, ${company.state}`;
    }
    return '';
  };
  
  const getCompanyLogo = (company: Sponsor | Lender): string | null => {
    if ('squareLogoUrl' in company) {
      return company.squareLogoUrl;
    }
    return null;
  };
  
  const getCompanyInitials = (company: Sponsor | Lender): string => {
    const name = getCompanyName(company);
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  const getLenderTypes = (lender: Lender): string[] => {
    // Use the types array from schema, or fall back to the main type
    return lender.types && lender.types.length > 0 ? lender.types : [lender.type];
  };
  
  if (loading) {
    return (
      <div className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Contact Type</TableHead>
              <TableHead>Primary Contact</TableHead>
              <TableHead>Contacts</TableHead>
              <TableHead>Last Contact</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-8 h-8 rounded" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </TableCell>
                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                <TableCell>-</TableCell>
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }
  
  return (
    <div className="w-full text-sm bg-white overflow-x-auto">
      <div className="min-w-[980px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Company
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Contact Type
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Primary Contact
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Contacts
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Last Contact
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {companies.map((company) => {
              const type = getCompanyType(company);
              const contactInfo = companyContactInfo.get(company.id) || { 
                primaryContact: null, 
                contactCount: 0 
              };
              
              return (
                <TableRow 
                  key={company.id}
                  className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
                  onClick={() => onCompanyClick(company)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8 rounded">
                      <AvatarImage src={getCompanyLogo(company) || undefined} />
                      <AvatarFallback className="rounded bg-muted">
                        {getCompanyLogo(company) ? (
                          <img src={getCompanyLogo(company)!} alt="" className="h-full w-full object-cover rounded" />
                        ) : (
                          <Building2 className="h-5 w-5 text-muted-foreground" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium truncate max-w-[200px]" title={getCompanyName(company)}>{getCompanyName(company)}</div>
                      {getCompanyLocation(company) && (
                        <div className="text-sm text-muted-foreground truncate max-w-[180px]">
                          {getCompanyLocation(company)}
                        </div>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <Badge variant={type === 'sponsor' ? 'secondary' : 'default'}>
                      {type === 'sponsor' ? 'Sponsor' : 'Lender'}
                    </Badge>
                    {type === 'lender' && (
                      <div className="flex flex-wrap gap-1">
                        {getLenderTypes(company as Lender).map((lenderType) => (
                          <Badge key={lenderType} variant="outline" className="text-xs">
                            {lenderType}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm truncate max-w-[120px]" title={contactInfo.primaryContact || '-'}>
                    {contactInfo.primaryContact || '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-medium truncate max-w-[80px]" title={contactInfo.contactCount.toString()}>
                    {contactInfo.contactCount || 0}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">-</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        onCompanyClick(company);
                      }}>
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => e.stopPropagation()}
                        className="text-destructive"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}