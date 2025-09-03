import { FileText, User, Mail, Phone, Calendar, DollarSign, MapPin, Building, Globe, MapPin as LocationIcon, ExternalLink, TrendingUp, ChevronRight, Sparkles, Star, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DealCard as SharedDealCard } from "@/components/deal-card";

// Import placeholder logos
import libertyBankersLogo from "@/assets/lender-logos/liberty-bankers.png";
import deutscheBankLogo from "@/assets/lender-logos/deutsche-bank.png";
import goldmanSachsLogo from "@/assets/lender-logos/goldman-sachs.png";

// Logo mapping for lenders
const lenderLogos: Record<string, string> = {
  "Liberty Bankers Life": libertyBankersLogo,
  "Deutsche Bank": deutscheBankLogo,
  "Goldman Sachs": goldmanSachsLogo,
};

// Deal Card Component - using shared component
interface DealCardProps {
  deal: {
    id: string;
    name: string;
    status: string;
    price?: string;
    location?: string;
    assetType?: string;
    loanAmount?: string;
    expectedClose?: string;
    addressCity?: string;
    addressState?: string;
    loanType?: string;
    transactionType?: string;
    imageUrl?: string;
  };
}

export function DealCard({ deal }: DealCardProps) {
  // Transform the deal data to match the shared component interface
  const transformedDeal = {
    ...deal,
    // Use location as fallback for addressCity/addressState
    addressCity: deal.addressCity || (deal.location ? deal.location.split(',')[0]?.trim() : undefined),
    addressState: deal.addressState || (deal.location ? deal.location.split(',')[1]?.trim() : undefined),
  };

  return (
    <SharedDealCard 
      deal={transformedDeal} 
      size="compact"
    />
  );
}

// Contact Card Component
interface ContactCardProps {
  contact: {
    id: string;
    name: string;
    title?: string;
    company?: string;
    email?: string;
    phone?: string;
    type?: string;
  };
}

export function ContactCard({ contact }: ContactCardProps) {
  return (
    <Card className="w-full max-w-md border border-gray-200 hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-medium text-sm text-gray-900">{contact.name}</h3>
              {contact.type && (
                <Badge variant="secondary" className="text-xs">
                  {contact.type}
                </Badge>
              )}
            </div>
            
            <div className="mt-1 space-y-1">
              {contact.title && (
                <p className="text-xs text-gray-600">{contact.title}</p>
              )}
              {contact.company && (
                <p className="text-xs text-gray-600">{contact.company}</p>
              )}
              {contact.email && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Mail className="w-3 h-3" />
                  <span className="truncate">{contact.email}</span>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Phone className="w-3 h-3" />
                  <span>{contact.phone}</span>
                </div>
              )}
            </div>
            
            <div className="mt-2 sm:mt-3 flex gap-1 sm:gap-2">
              <Button variant="outline" size="sm" className="text-xs h-6 sm:h-7 px-2 sm:px-3 flex-1">
                Contact
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Lender Card Component
interface LenderCardProps {
  lender: {
    id: string;
    name: string;
    type: string;
    city?: string;
    state?: string;
    logoUrl?: string;
    website?: string;
    notes?: string;
  };
}

export function LenderCard({ lender }: LenderCardProps) {
  // Get the placeholder logo or use default
  const logoUrl = lenderLogos[lender.name] || lender.logoUrl;
  
  // Mock data for ratings and metrics (for demo purposes)
  const rating = 4.5;
  const deals = Math.floor(Math.random() * 50) + 10;
  const avgDealSize = `$${Math.floor(Math.random() * 50) + 10}M`;
  
  return (
    <Card className="w-full max-w-md border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-200 bg-white/50 backdrop-blur-sm group">
      <CardContent className="p-5">
        {/* Header with logo and type badge */}
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0 relative">
            {logoUrl ? (
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                <img 
                  src={logoUrl} 
                  alt={`${lender.name} logo`}
                  className="w-full h-full object-contain p-1"
                />
              </div>
            ) : (
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                <Building className="w-6 h-6 text-white" />
              </div>
            )}
            {/* Trust badge */}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
              <Shield className="w-3 h-3 text-white" />
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-base text-gray-900 group-hover:text-indigo-600 transition-colors">
                  {lender.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 border-indigo-200">
                    {lender.type}
                  </Badge>
                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium text-gray-700">{rating}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Deals</div>
            <div className="text-sm font-semibold text-gray-900">{deals}</div>
          </div>
          <div className="text-center border-x border-gray-200">
            <div className="text-xs text-gray-500 mb-1">Avg Size</div>
            <div className="text-sm font-semibold text-gray-900">{avgDealSize}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Response</div>
            <div className="text-sm font-semibold text-green-600">Fast</div>
          </div>
        </div>
        
        {/* Info Section */}
        <div className="space-y-2 mb-4">
          {(lender.city || lender.state) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <LocationIcon className="w-3.5 h-3.5 text-gray-400" />
              <span>
                {lender.city && lender.state 
                  ? `${lender.city}, ${lender.state}` 
                  : lender.city || lender.state}
              </span>
            </div>
          )}
          {lender.website && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="w-3.5 h-3.5 text-gray-400" />
              <a href={`https://${lender.website}`} target="_blank" rel="noopener noreferrer" 
                 className="hover:text-indigo-600 transition-colors truncate">
                {lender.website}
              </a>
            </div>
          )}
          {lender.notes && (
            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
              <div className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-indigo-700 leading-relaxed">{lender.notes}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            variant="default" 
            size="sm" 
            className="flex-1 h-9 text-sm font-medium bg-gray-900 hover:bg-gray-800 text-white group/btn"
          >
            View Details
            <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
          {lender.website && (
            <Button 
              variant="outline" 
              size="sm" 
              className="h-9 px-3 border-gray-200 hover:bg-gray-50"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Active</span>
          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">Verified</span>
          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">Premium</span>
        </div>
      </CardContent>
    </Card>
  );
}

// File Card Component
interface FileCardProps {
  file: {
    id: string;
    name: string;
    type?: string;
    size?: string;
    uploadedBy?: string;
    uploadedDate?: string;
    dealName?: string;
  };
}

export function FileCard({ file }: FileCardProps) {
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return FileText; // You can expand this with specific file type icons
  };

  const Icon = getFileIcon(file.name);

  return (
    <Card className="w-full max-w-md border border-gray-200 hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm text-gray-900 truncate">{file.name}</h3>
            
            <div className="mt-1 space-y-1">
              {file.type && (
                <Badge variant="outline" className="text-xs">
                  {file.type}
                </Badge>
              )}
              {file.dealName && (
                <p className="text-xs text-gray-600">Deal: {file.dealName}</p>
              )}
              {file.size && (
                <p className="text-xs text-gray-500">{file.size}</p>
              )}
              {file.uploadedBy && (
                <p className="text-xs text-gray-500">By: {file.uploadedBy}</p>
              )}
              {file.uploadedDate && (
                <p className="text-xs text-gray-500">{file.uploadedDate}</p>
              )}
            </div>
            
            <div className="mt-2 sm:mt-3 flex gap-1 sm:gap-2">
              <Button variant="outline" size="sm" className="text-xs h-6 sm:h-7 px-2 sm:px-3 flex-1">
                View File
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Rich Card Container
interface RichCardProps {
  type: 'deal' | 'contact' | 'file' | 'lender';
  data: any;
}

export function RichCard({ type, data }: RichCardProps) {
  switch (type) {
    case 'deal':
      return <DealCard deal={data} />;
    case 'contact':
      return <ContactCard contact={data} />;
    case 'file':
      return <FileCard file={data} />;
    case 'lender':
      return <LenderCard lender={data} />;
    default:
      return null;
  }
}