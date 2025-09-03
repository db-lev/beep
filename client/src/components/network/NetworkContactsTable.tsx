import { useMemo } from "react";
import { MoreHorizontal, User, ArrowUpDown } from "lucide-react";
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

interface NetworkContactsTableProps {
  contacts: Array<SponsorContact | LenderContact>;
  loading: boolean;
  onContactClick: (contact: SponsorContact | LenderContact) => void;
  filterType: 'all' | 'sponsor' | 'lender';
}

export function NetworkContactsTable({
  contacts,
  loading,
  onContactClick,
  filterType,
}: NetworkContactsTableProps) {
  // Fetch sponsors to get company names
  const { data: sponsors = [] } = useQuery<Sponsor[]>({
    queryKey: ['/api/sponsors'],
    queryFn: async () => {
      const response = await fetch('/api/sponsors');
      if (!response.ok) throw new Error('Failed to fetch sponsors');
      return response.json();
    },
  });
  
  // Fetch lenders to get company names
  const { data: lenders = [] } = useQuery<Lender[]>({
    queryKey: ['/api/lenders'],
    queryFn: async () => {
      const response = await fetch('/api/lenders');
      if (!response.ok) throw new Error('Failed to fetch lenders');
      return response.json();
    },
  });
  
  // Create maps for quick company lookup
  const sponsorMap = useMemo(() => {
    const map = new Map<string, Sponsor>();
    sponsors.forEach(sponsor => map.set(sponsor.id, sponsor));
    return map;
  }, [sponsors]);
  
  const lenderMap = useMemo(() => {
    const map = new Map<string, Lender>();
    lenders.forEach(lender => map.set(lender.id, lender));
    return map;
  }, [lenders]);
  
  const getContactType = (contact: SponsorContact | LenderContact): 'sponsor' | 'lender' => {
    return 'sponsorId' in contact ? 'sponsor' : 'lender';
  };
  
  const getContactName = (contact: SponsorContact | LenderContact): string => {
    if ('sponsorId' in contact) {
      // Sponsor contact - they have firstName and lastName like lender contacts
      return `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'Unknown';
    } else {
      // Lender contact
      return `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'Unknown';
    }
  };
  
  const getContactInitials = (contact: SponsorContact | LenderContact): string => {
    const name = getContactName(contact);
    if (!name || name === 'Unknown') {
      return '??';
    }
    return name
      .split(' ')
      .filter(word => word.length > 0)
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '??';
  };
  
  const getCompanyName = (contact: SponsorContact | LenderContact): string => {
    if ('sponsorId' in contact) {
      const sponsor = sponsorMap.get(contact.sponsorId);
      return sponsor ? (sponsor.company || sponsor.name) : '-';
    } else {
      const lender = lenderMap.get(contact.lenderId);
      return lender ? lender.name : '-';
    }
  };
  
  const getContactLocation = (contact: SponsorContact | LenderContact): string => {
    if ('city' in contact && 'state' in contact && contact.city && contact.state) {
      return `${contact.city}, ${contact.state}`;
    }
    return '';
  };
  
  const getContactDetails = (contact: SponsorContact | LenderContact): { email?: string; phone?: string } => {
    if ('sponsorId' in contact) {
      return {
        email: contact.email || undefined,
        phone: contact.phone || undefined,
      };
    } else {
      return {
        email: contact.email || undefined,
        phone: 'phone' in contact ? (contact.phone as string) || undefined : undefined,
      };
    }
  };
  
  if (loading) {
    return (
      <div className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Contact Type</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>Last Contact</TableHead>
              <TableHead>Added By</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </TableCell>
                <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </TableCell>
                <TableCell>-</TableCell>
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
                  Contact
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
                  Address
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
                  Details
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
              <TableHead>
                <Button
                  variant="tableheader"
                  size="xs"
                  className="group"
                  onClick={() => {}}
                >
                  Added By
                  <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                </Button>
              </TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.map((contact) => {
              const type = getContactType(contact);
              const details = getContactDetails(contact);
              
              return (
                <TableRow 
                  key={contact.id}
                  className="group hover:bg-tan-25 transition-colors border-b border-gray-200 cursor-pointer"
                  onClick={() => onContactClick(contact)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>
                        {getContactInitials(contact)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium truncate max-w-[180px]" title={getContactName(contact)}>{getContactName(contact)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm">{getCompanyName(contact)}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={type === 'sponsor' ? 'secondary' : 'default'}>
                    {type === 'sponsor' ? 'Sponsor' : 'Lender'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {getContactLocation(contact) || '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {details.email && (
                      <div className="text-muted-foreground">{details.email}</div>
                    )}
                    {details.phone && (
                      <div className="text-muted-foreground">{details.phone}</div>
                    )}
                    {!details.email && !details.phone && (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">-</span>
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
                        onContactClick(contact);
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