import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { RichCard } from '@/components/chat-rich-cards';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useQuery } from '@tanstack/react-query';
import { Deal } from '@shared/schema';
import { LayoutGrid, List, Building, MapPin, Globe, Star, TrendingUp } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface ChatMessageRendererProps {
  content: string;
  className?: string;
  onActionClick?: (action: string) => void;
}

// Sample data - in real app, this would come from API
const sampleDeals = [
  {
    id: "005cc630-8957-48d9-bc51-db0978504a6f",
    name: "19 Danforth Street",
    status: "Closing",
    price: "$42.5M",
    location: "Boston, MA",
    assetType: "Senior Housing",
    loanAmount: "$28.5M Bridge Loan",
    expectedClose: "Next Thursday"
  }
];

const sampleContacts = [
  {
    id: "lender-contact-1",
    name: "Sarah Johnson",
    title: "Senior Director",
    company: "Liberty Bankers Life",
    email: "sjohnson@libertybankers.com",
    phone: "(617) 555-0123",
    type: "Lender"
  },
  {
    id: "attorney-contact-1",
    name: "Michael Brown",
    title: "Partner",
    company: "Real Estate Law Group",
    email: "mbrown@realestatelaw.com",
    phone: "(617) 555-0456",
    type: "Attorney"
  }
];

const sampleFiles = [
  {
    id: "appraisal-1",
    name: "Riverside_Apartments_Appraisal_Final.pdf",
    type: "Appraisal",
    size: "2.4 MB",
    uploadedBy: "C&W Appraiser",
    uploadedDate: "2 days ago",
    dealName: "Riverside Apartments"
  },
  {
    id: "appraisal-2",
    name: "Pine_Street_Plaza_MAI_Appraisal.pdf",
    type: "MAI Appraisal",
    size: "1.8 MB",
    uploadedBy: "CBRE Analyst",
    uploadedDate: "Yesterday",
    dealName: "Pine Street Plaza"
  },
  {
    id: "appraisal-3",
    name: "Middlepoint_Business_Appraisal_Draft.pdf",
    type: "Draft Appraisal",
    size: "3.1 MB",
    uploadedBy: "JLL Team",
    uploadedDate: "4 days ago",
    dealName: "Middlepoint Business Park"
  }
];

const sampleLenders = [
  {
    id: "liberty-bankers",
    name: "Liberty Bankers Life",
    type: "Life Insurance Company",
    city: "Oklahoma City",
    state: "OK",
    website: "www.libertybankers.com",
    notes: "Specializes in senior housing and healthcare financing with competitive rates."
  },
  {
    id: "deutsche-bank",
    name: "Deutsche Bank",
    type: "Regional Bank",
    city: "New York",
    state: "NY",
    website: "www.db.com",
    notes: "Global banking with strong commercial real estate lending division."
  },
  {
    id: "lmf-commercial",
    name: "LMF Commercial",
    type: "Middle Market Debt Fund",
    city: "Chicago",
    state: "IL",
    website: "www.lmfcommercial.com",
    notes: "Bridge lending specialist for office and retail properties."
  },
  {
    id: "goldman-sachs",
    name: "Goldman Sachs",
    type: "Investment Bank",
    city: "New York",
    state: "NY",
    website: "www.goldmansachs.com",
    notes: "Global investment banking and institutional lending for large-scale deals."
  }
];

// Component to render lenders in table view
function LenderTableView({ lenders }: { lenders: any[] }) {
  // Define consistent metrics for each lender
  const lenderMetrics: Record<string, { rating: number; deals: number; avgSize: string; response: string }> = {
    'liberty-bankers': { rating: 4.5, deals: 36, avgSize: '$19M', response: 'Fast' },
    'deutsche-bank': { rating: 4.5, deals: 44, avgSize: '$42M', response: 'Fast' },
    'goldman-sachs': { rating: 4.7, deals: 28, avgSize: '$75M', response: 'Moderate' },
    'lmf-commercial': { rating: 4.2, deals: 52, avgSize: '$15M', response: 'Very Fast' }
  };
  
  return (
    <div className="w-full overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px]">Lender</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-center">Rating</TableHead>
            <TableHead className="text-center">Deals</TableHead>
            <TableHead>Avg Size</TableHead>
            <TableHead>Response</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lenders.map((lender) => {
            const metrics = lenderMetrics[lender.id] || { rating: 4.0, deals: 25, avgSize: '$20M', response: 'Fast' };
            const responseColors = {
              'Very Fast': 'bg-green-100 text-green-700',
              'Fast': 'bg-green-100 text-green-700',
              'Moderate': 'bg-yellow-100 text-yellow-700',
              'Slow': 'bg-gray-100 text-gray-700'
            };
            
            return (
              <TableRow key={lender.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded flex items-center justify-center">
                      <Building className="w-4 h-4 text-white" />
                    </div>
                    <span>{lender.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">
                    {lender.type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin className="w-3 h-3" />
                    {lender.city}, {lender.state}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{metrics.rating}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center text-sm">{metrics.deals}</TableCell>
                <TableCell className="text-sm font-semibold">{metrics.avgSize}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={`text-xs ${responseColors[metrics.response as keyof typeof responseColors] || responseColors['Fast']}`}>
                    {metrics.response}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" className="h-7 text-xs">
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

// Component to render lenders with toggle between card and table view
function LenderListSection({ lenders, title = "Your Direct Relationships:" }: { lenders: any[], title?: string }) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as 'cards' | 'table')}>
          <ToggleGroupItem value="cards" size="sm" className="gap-1">
            <LayoutGrid className="h-3 w-3" />
            Cards
          </ToggleGroupItem>
          <ToggleGroupItem value="table" size="sm" className="gap-1">
            <List className="h-3 w-3" />
            Table
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      
      {viewMode === 'cards' ? (
        <div className="space-y-3">
          {lenders.map((lender) => (
            <RichCard key={lender.id} type="lender" data={lender} />
          ))}
        </div>
      ) : (
        <LenderTableView lenders={lenders} />
      )}
    </div>
  );
}

// Component to render a real Deal Card by fetching from database
function RealDealCard({ dealId }: { dealId: string }) {
  const { data: deals, isLoading } = useQuery<Deal[]>({
    queryKey: ['/api/deals']
  });
  
  const deal = deals?.find(d => d.id === dealId);
  
  if (isLoading) {
    return (
      <div className="p-4 border rounded-lg bg-gray-50 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }
  
  if (!deal) {
    return (
      <div className="p-4 border rounded-lg bg-gray-50 text-gray-500">
        Deal not found (ID: {dealId})
      </div>
    );
  }
  
  // Transform to match the RichCard interface
  const transformedDeal = {
    id: deal.id,
    name: deal.name,
    status: deal.status,
    addressCity: deal.addressCity,
    addressState: deal.addressState,
    assetType: deal.assetType,
    loanType: deal.loanType,
    transactionType: deal.transactionType,
    dealSize: deal.dealSize,
    imageUrl: deal.imageUrl
  };
  
  return <RichCard type="deal" data={transformedDeal} />;
}

// Component to render an Action Button
function ActionButton({ text, onClick }: { text: string; onClick?: () => void }) {
  const handleClick = () => {
    if (onClick) {
      onClick(text);
    }
    // Log the action for now
  };
  
  return (
    <Button 
      variant="default" 
      className="bg-green-950 hover:bg-green-800 text-white mt-2"
      onClick={handleClick}
    >
      {text}
    </Button>
  );
}

// Rich content parser - extracts embedded cards and action buttons from markdown
function parseRichContent(content: string) {
  const cardPattern = /\[([A-Z]+):([^\]]+)\]/g;
  const actionPattern = /\[ACTION_BUTTON:([^\]]+)\]/g;
  const items: Array<{ type: 'deal' | 'contact' | 'file' | 'lender' | 'action' | 'real-deal'; data: any; placeholder: string }> = [];
  let match;

  // First, find all action buttons
  while ((match = actionPattern.exec(content)) !== null) {
    const [fullMatch, buttonText] = match;
    items.push({
      type: 'action',
      data: { text: buttonText },
      placeholder: fullMatch
    });
  }

  // Then find all cards (but skip ACTION_BUTTON patterns)
  while ((match = cardPattern.exec(content)) !== null) {
    const [fullMatch, type, id] = match;
    
    // Skip if this is an ACTION_BUTTON
    if (type === 'ACTION_BUTTON') continue;
    
    const cardType = type.toLowerCase() as 'deal' | 'contact' | 'file' | 'lender';
    
    // For deals, always use real data from database
    if (cardType === 'deal') {
      items.push({
        type: 'real-deal',
        data: { id },
        placeholder: fullMatch
      });
      continue;
    }
    
    // For other types, use sample data for now
    let data = null;
    switch (cardType) {
      case 'contact':
        data = sampleContacts.find(c => c.id === id);
        break;
      case 'file':
        data = sampleFiles.find(f => f.id === id);
        break;
      case 'lender':
        data = sampleLenders.find(l => l.id === id);
        break;
    }

    if (data) {
      items.push({
        type: cardType,
        data,
        placeholder: fullMatch
      });
    }
  }

  return items;
}

export function ChatMessageRenderer({ content, className = "", onActionClick }: ChatMessageRendererProps) {
  const items = parseRichContent(content);
  
  // If no rich content, render simple markdown
  if (items.length === 0) {
    return (
      <div className={`${className} prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700`}>
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            // Custom styling for markdown elements
            h1: ({ children }) => <h1 className="text-lg font-semibold text-gray-900 mb-2">{children}</h1>,
            h2: ({ children }) => <h2 className="text-base font-semibold text-gray-900 mb-2">{children}</h2>,
            h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-900 mb-1">{children}</h3>,
            p: ({ children }) => <p className="text-sm text-gray-700 mb-2 leading-relaxed">{children}</p>,
            ul: ({ children }) => <ul className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ol>,
            li: ({ children }) => <li className="text-sm">{children}</li>,
            strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
            em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
            code: ({ children }) => <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
            pre: ({ children }) => <pre className="bg-gray-50 p-3 rounded-md text-xs font-mono overflow-x-auto mb-2">{children}</pre>,
            blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-200 pl-3 italic text-gray-600 mb-2">{children}</blockquote>,
            a: ({ href, children }) => <a href={href} className="text-green-700 hover:text-green-800 underline" target="_blank" rel="noopener noreferrer">{children}</a>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  }

  // Check if content has "Your Direct Relationships:" and multiple lenders
  const hasDirectRelationships = content.includes("Your Direct Relationships:");
  const lenderItems = items.filter(item => item.type === 'lender');
  
  // If we have multiple lenders following "Your Direct Relationships:", group them
  if (hasDirectRelationships && lenderItems.length > 1) {
    // Split content into parts and render with grouped lenders
    let processedContent = content;
    const parts: Array<{ type: 'text' | 'item' | 'lender-group'; content: string; itemData?: any; lenders?: any[] }> = [];
    
    // Replace lender placeholders with group placeholder
    let lenderGroupPlaceholder = '__LENDER_GROUP__';
    lenderItems.forEach(item => {
      processedContent = processedContent.replace(item.placeholder, '');
    });
    
    // Insert the lender group placeholder after "Your Direct Relationships:"
    processedContent = processedContent.replace('Your Direct Relationships:', `Your Direct Relationships:\n${lenderGroupPlaceholder}`);
    
    // Replace other items
    items.filter(item => item.type !== 'lender').forEach((item, index) => {
      const placeholder = `__ITEM_${index}__`;
      processedContent = processedContent.replace(item.placeholder, placeholder);
    });
    
    // Split by placeholders
    const segments = processedContent.split(/(__ITEM_\d+__|__LENDER_GROUP__)/);
    
    segments.forEach(segment => {
      if (segment === '__LENDER_GROUP__') {
        parts.push({
          type: 'lender-group',
          content: segment,
          lenders: lenderItems.map(item => item.data)
        });
      } else {
        const itemMatch = segment.match(/^__ITEM_(\d+)__$/);
        if (itemMatch) {
          const itemIndex = parseInt(itemMatch[1]);
          const item = items.filter(i => i.type !== 'lender')[itemIndex];
          if (item) {
            parts.push({
              type: 'item',
              content: segment,
              itemData: item
            });
          }
        } else if (segment.trim()) {
          parts.push({
            type: 'text',
            content: segment
          });
        }
      }
    });
    
    return (
      <div className={className}>
        {parts.map((part, index) => {
          if (part.type === 'lender-group' && part.lenders) {
            return (
              <div key={index} className="my-3">
                <LenderListSection lenders={part.lenders} />
              </div>
            );
          } else if (part.type === 'item' && part.itemData) {
            // Handle action buttons
            if (part.itemData.type === 'action') {
              return (
                <div key={index} className="my-3">
                  <ActionButton 
                    text={part.itemData.data.text}
                    onClick={onActionClick}
                  />
                </div>
              );
            }
            // Handle real deal cards from database
            if (part.itemData.type === 'real-deal') {
              return (
                <div key={index} className="my-3">
                  <RealDealCard dealId={part.itemData.data.id} />
                </div>
              );
            }
            // Handle other rich cards
            return (
              <div key={index} className="my-3">
                <RichCard type={part.itemData.type} data={part.itemData.data} />
              </div>
            );
          } else {
            return (
              <div key={index} className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h1 className="text-lg font-semibold text-gray-900 mb-2">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-base font-semibold text-gray-900 mb-2">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-900 mb-1">{children}</h3>,
                    p: ({ children }) => <p className="text-sm text-gray-700 mb-2 leading-relaxed">{children}</p>,
                    ul: ({ children }) => <ul className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-sm">{children}</li>,
                    strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                    em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
                    code: ({ children }) => <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                    pre: ({ children }) => <pre className="bg-gray-50 p-3 rounded-md text-xs font-mono overflow-x-auto mb-2">{children}</pre>,
                    blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-200 pl-3 italic text-gray-600 mb-2">{children}</blockquote>,
                    a: ({ href, children }) => <a href={href} className="text-green-700 hover:text-green-800 underline" target="_blank" rel="noopener noreferrer">{children}</a>,
                  }}
                >
                  {part.content}
                </ReactMarkdown>
              </div>
            );
          }
        })}
      </div>
    );
  }

  // Default processing for non-lender group content
  let processedContent = content;
  const parts: Array<{ type: 'text' | 'item'; content: string; itemData?: any }> = [];
  
  items.forEach((item, index) => {
    const placeholder = `__ITEM_${index}__`;
    processedContent = processedContent.replace(item.placeholder, placeholder);
  });

  // Split by item placeholders
  const segments = processedContent.split(/(__ITEM_\d+__)/);
  
  segments.forEach(segment => {
    const itemMatch = segment.match(/^__ITEM_(\d+)__$/);
    if (itemMatch) {
      const itemIndex = parseInt(itemMatch[1]);
      const item = items[itemIndex];
      parts.push({
        type: 'item',
        content: segment,
        itemData: item
      });
    } else if (segment.trim()) {
      parts.push({
        type: 'text',
        content: segment
      });
    }
  });

  return (
    <div className={className}>
      {parts.map((part, index) => {
        if (part.type === 'item' && part.itemData) {
          // Handle action buttons
          if (part.itemData.type === 'action') {
            return (
              <div key={index} className="my-3">
                <ActionButton 
                  text={part.itemData.data.text}
                  onClick={onActionClick}
                />
              </div>
            );
          }
          // Handle real deal cards from database
          if (part.itemData.type === 'real-deal') {
            return (
              <div key={index} className="my-3">
                <RealDealCard dealId={part.itemData.data.id} />
              </div>
            );
          }
          // Handle other rich cards (contacts, files, lenders - still using sample data)
          return (
            <div key={index} className="my-3">
              <RichCard type={part.itemData.type} data={part.itemData.data} />
            </div>
          );
        } else {
          return (
            <div key={index} className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => <h1 className="text-lg font-semibold text-gray-900 mb-2">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-semibold text-gray-900 mb-2">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-900 mb-1">{children}</h3>,
                  p: ({ children }) => <p className="text-sm text-gray-700 mb-2 leading-relaxed">{children}</p>,
                  ul: ({ children }) => <ul className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ul>,
                  ol: ({ children }) => <ol className="text-sm text-gray-700 mb-2 ml-4 space-y-1">{children}</ol>,
                  li: ({ children }) => <li className="text-sm">{children}</li>,
                  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                  em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
                  code: ({ children }) => <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                  pre: ({ children }) => <pre className="bg-gray-50 p-3 rounded-md text-xs font-mono overflow-x-auto mb-2">{children}</pre>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-200 pl-3 italic text-gray-600 mb-2">{children}</blockquote>,
                  a: ({ href, children }) => <a href={href} className="text-green-700 hover:text-green-800 underline" target="_blank" rel="noopener noreferrer">{children}</a>,
                }}
              >
                {part.content}
              </ReactMarkdown>
            </div>
          );
        }
      })}
    </div>
  );
}