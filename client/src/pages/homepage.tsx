import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, 
  Clock, 
  Building2, 
  FileText, 
  Paperclip, 
  FolderOpen,
  Folder as FolderIcon,
  Mail,
  Check,
  Upload,
  User,
  Sparkles
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { SiSalesforce, SiGmail, SiGoogledrive, SiNotion } from 'react-icons/si';
import UpcomingEventsCalendar from '@/components/upcoming-events-calendar';
import levIconPath from '@assets/Lev Icon_1754925966221.png';
import { DealCard } from '@/components/deal-card';
import { FileCard, ContactCard } from '@/components/chat-rich-cards';
import { demoScenarios } from '@/data/demo-scenarios';
import type { Deal, File, Folder, Email, User as UserType } from '@shared/schema';
import { useDemo } from '@/contexts/DemoContext';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { toast } from 'sonner';

export function HomePage() {
  const [, setLocation] = useLocation();
  const [chatInput, setChatInput] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const { isDemoMode, setIsDemoMode } = useDemo();
  const [mentionIndex, setMentionIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [selectedContext, setSelectedContext] = useState<string[]>([]);
  const [contextOpen, setContextOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const mentionStartRef = useRef<number>(0);
  const animationTimeoutRef = useRef<NodeJS.Timeout>();
  const mentionMetadata = useRef<Array<{ type: string; id: string; name: string; text: string }>>([]);

  // Fetch data for mention system
  const { data: deals = [] } = useQuery<Deal[]>({ queryKey: ['/api/deals'] });
  const { data: files = [] } = useQuery<File[]>({ queryKey: ['/api/files'] });
  const { data: folders = [] } = useQuery<Folder[]>({ queryKey: ['/api/folders'] });
  const { data: emails = [] } = useQuery<Email[]>({ queryKey: ['/api/emails'] });
  const { data: users = [] } = useQuery<UserType[]>({ queryKey: ['/api/users'] });

  // Recent files for mention system
  const recentFiles = files.slice(0, 10);

  // Filter recent deals (deals with recent activity)
  const recentDeals = deals.slice(0, 6);

  // Cleanup animation timeout on unmount
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    // Check if this input matches a demo scenario
    const matchingDemo = demoScenarios.find(scenario => 
      scenario.prompt.toLowerCase() === chatInput.toLowerCase()
    );
    
    // Navigate to chat with the input as a query parameter
    const query = encodeURIComponent(chatInput);
    const context = selectedContext.length > 0 ? `&context=${selectedContext.join(',')}` : '';
    const demo = matchingDemo ? `&demo=${matchingDemo.id}` : '';
    setLocation(`/chat?q=${query}${context}${demo}`);
  };

  const animateTyping = (text: string, onComplete: () => void) => {
    setIsAnimating(true);
    setChatInput(''); // Clear input first
    let currentIndex = 0;
    const typingSpeed = 30; // milliseconds per character
    
    const typeNextChar = () => {
      if (currentIndex < text.length) {
        setChatInput(text.substring(0, currentIndex + 1));
        currentIndex++;
        animationTimeoutRef.current = setTimeout(typeNextChar, typingSpeed);
      } else {
        // Typing complete, wait a moment then navigate
        animationTimeoutRef.current = setTimeout(() => {
          setIsAnimating(false);
          onComplete();
        }, 300);
      }
    };
    
    // Start typing animation with initial delay
    animationTimeoutRef.current = setTimeout(typeNextChar, 100);
  };

  const handlePromptClick = (promptItem: { id: string, prompt: string }) => {
    if (isAnimating) return; // Prevent multiple clicks during animation
    
    // Animate typing the prompt
    animateTyping(promptItem.prompt, () => {
      // Navigate to chat after animation completes
      const query = encodeURIComponent(promptItem.prompt);
      setLocation(`/chat?q=${query}&demo=${promptItem.id}&skipAnimation=true`);
    });
  };

  const insertMention = (item: { type: string; id: string; name: string }) => {
    const currentValue = chatInput;
    const beforeMention = currentValue.substring(0, mentionStartRef.current);
    const afterCursor = currentValue.substring(cursorPosition);
    const mentionText = `@${item.name}`;
    const newValue = beforeMention + mentionText + ' ' + afterCursor;
    
    setChatInput(newValue);
    setShowMentions(false);
    
    // Store mention metadata for hover cards (could be used for sending to backend)
    if (!mentionMetadata.current) {
      mentionMetadata.current = [];
    }
    mentionMetadata.current.push({
      type: item.type,
      id: item.id,
      name: item.name,
      text: mentionText
    });
    
    // Set cursor position after the mention
    setTimeout(() => {
      const newPosition = beforeMention.length + mentionText.length + 1;
      if (inputRef.current) {
        inputRef.current.setSelectionRange(newPosition, newPosition);
        inputRef.current.focus();
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions) {
      const mentionItems = [
        ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name, icon: Building2 })),
        ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name, icon: FileText })),
        ...users.map(u => ({ type: 'contact', id: u.id, name: u.username, icon: User }))
      ].filter(item => item.name.toLowerCase().includes(mentionSearch.toLowerCase()));

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % mentionItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + mentionItems.length) % mentionItems.length);
      } else if (e.key === 'Enter' && mentionItems.length > 0) {
        e.preventDefault();
        insertMention(mentionItems[mentionIndex]);
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    setChatInput(value);
    setCursorPosition(cursorPos);

    // Check if user typed @
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
      // Check if @ is not followed by a space (still typing)
      if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
        setShowMentions(true);
        setMentionSearch(textAfterAt);
        mentionStartRef.current = lastAtIndex;
        setMentionIndex(0);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  // Starter prompts from demo scenarios
  // Map the 5 specific demo flows to starter prompts
  const starterPrompts = [
    { id: 'create-memo', prompt: "Create a memo for the Danforth Street deal" },
    { id: 'lender-search', prompt: "What lenders do I know doing industrial in Dallas?" },
    { id: 'deal-status', prompt: "What's the status of the Midland County deal?" },
    { id: 'seattle-deals', prompt: "What deals have I looked at in Seattle?" },
    { id: 'jpmorgan-contact', prompt: "Who is my guy at JP Morgan?" }
  ];


  return (
    <div className="flex flex-col items-center justify-center min-h-full bg-muted px-6 py-8">
      <div className="w-full max-w-4xl">
        {/* Lev Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
            <img src={levIconPath} alt="Lev" className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-semibold text-gray-900 mb-2">
            How can I help you today?
          </h1>
          <p className="text-gray-600">Ask about your deals, files, and transactions</p>
        </div>

        {/* Chat Input - Standalone, no card wrapper */}
        <form onSubmit={handleSubmit} className="relative mb-8">
          <div className="relative flex">
            <textarea
              ref={inputRef}
              value={chatInput}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Plan, search, build anything... Type @ to mention"
              className={`w-full min-h-[80px] max-h-[120px] px-4 py-3 pr-12 text-base border rounded-xl focus:outline-none transition-all resize-none ${
                isAnimating ? 'border-green-950 bg-green-50/30' : 'border-gray-200 focus:border-green-950'
              }`}
              rows={4}
              disabled={isAnimating}
            />
            
            {/* Mention Dropdown */}
            {showMentions && (
              <div className="absolute left-4 bottom-20 z-50 w-72 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-auto">
                <div className="py-1">
                  {[
                    ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name, icon: Building2 })),
                    ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name, icon: FileText })),
                    ...users.map(u => ({ type: 'contact', id: u.id, name: u.username, icon: User }))
                  ]
                    .filter(item => item.name.toLowerCase().includes(mentionSearch.toLowerCase()))
                    .map((item, index) => {
                      const Icon = item.icon;
                      return (
                        <HoverCard key={`${item.type}-${item.id}`}>
                          <HoverCardTrigger asChild>
                            <button
                              onClick={() => insertMention(item)}
                              onMouseEnter={() => setMentionIndex(index)}
                              className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-gray-100 transition-colors ${
                                index === mentionIndex ? 'bg-gray-100' : ''
                              }`}
                            >
                              <Icon className="h-4 w-4 text-gray-500 flex-shrink-0" />
                              <span className="text-sm truncate">{item.name}</span>
                              <span className="text-xs text-gray-400 ml-auto">{item.type}</span>
                            </button>
                          </HoverCardTrigger>
                          <HoverCardContent side="right" className="w-80 p-0">
                            {item.type === 'deal' && (() => {
                              const deal = deals.find(d => d.id === item.id);
                              if (deal) {
                                return (
                                  <DealCard 
                                    deal={{
                                      id: deal.id,
                                      name: deal.name,
                                      status: deal.status,
                                      assetType: deal.assetType || undefined,
                                      loanAmount: deal.loanAmount || undefined,
                                      loanType: deal.loanType || undefined,
                                      transactionType: deal.transactionType || undefined,
                                      addressCity: deal.addressCity || undefined,
                                      addressState: deal.addressState || undefined,
                                      imageUrl: deal.imageUrl || undefined
                                    }}
                                    size="compact"
                                  />
                                );
                              }
                              return null;
                            })()}
                            {item.type === 'file' && (() => {
                              const file = files.find(f => f.id === item.id);
                              if (file) {
                                return (
                                  <FileCard 
                                    file={{
                                      id: file.id,
                                      name: file.name,
                                      type: file.type,
                                      size: file.size ? `${(file.size / 1024).toFixed(1)} KB` : undefined,
                                      uploadedBy: file.uploadedBy
                                    }}
                                  />
                                );
                              }
                              return null;
                            })()}
                            {item.type === 'contact' && (() => {
                              const user = users.find(u => u.id === item.id);
                              if (user) {
                                return (
                                  <ContactCard 
                                    contact={{
                                      id: user.id,
                                      name: user.username,
                                      email: user.email,
                                      title: user.role || undefined
                                    }}
                                  />
                                );
                              }
                              return null;
                            })()}
                          </HoverCardContent>
                        </HoverCard>
                      );
                    })}
                  {[
                    ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name })),
                    ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name })),
                    ...users.map(u => ({ type: 'contact', id: u.id, name: u.username }))
                  ].filter(item => item.name.toLowerCase().includes(mentionSearch.toLowerCase())).length === 0 && (
                    <div className="px-3 py-2 text-sm text-gray-500">No matches found</div>
                  )}
                </div>
              </div>
            )}
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
              {/* Send Button */}
              <Button
                type="submit"
                size="icon"
                className="bg-green-950 hover:bg-green-800 text-white rounded-lg h-9 w-9"
                disabled={!chatInput.trim() || isAnimating}
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            
            {/* XS Context Buttons at bottom left */}
            <div className="absolute left-3 bottom-2 flex items-center gap-2">
              <Popover open={contextOpen} onOpenChange={setContextOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs text-gray-500 hover:text-gray-700"
                  >
                    <Paperclip className="h-3 w-3" />
                    Add Context
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-4" align="start">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Add context to your question by selecting relevant items.</p>
                    
                    <Command className="border-none p-0">
                      <CommandInput placeholder="Search for deals, files, or folders..." className="h-8" />
                      <CommandList className="max-h-64">
                        <CommandEmpty>No results found.</CommandEmpty>
                        
                        {/* Recent Deals */}
                        <CommandGroup heading="Recent Deals">
                          {deals.slice(0, 5).map((deal) => (
                            <CommandItem
                              key={deal.id}
                              value={deal.name}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `deal:${deal.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1">{deal.name}</span>
                              {selectedContext.includes(`deal:${deal.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        {/* Recent Files */}
                        <CommandGroup heading="Recent Files">
                          {recentFiles.map((file) => (
                            <CommandItem
                              key={file.id}
                              value={file.name}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `file:${file.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 truncate">{file.name}</span>
                              {selectedContext.includes(`file:${file.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        {/* Folders */}
                        <CommandGroup heading="Folders">
                          {folders.slice(0, 3).map((folder) => (
                            <CommandItem
                              key={folder.id}
                              value={folder.name}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `folder:${folder.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <FolderIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1">{folder.name}</span>
                              {selectedContext.includes(`folder:${folder.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        {/* Emails */}
                        <CommandGroup heading="Emails">
                          {emails.slice(0, 3).map((email) => (
                            <CommandItem
                              key={email.id}
                              value={email.subject || ""}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `email:${email.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 truncate">{email.subject}</span>
                              {selectedContext.includes(`email:${email.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        <CommandSeparator />
                        
                        {/* Upload file option */}
                        <CommandGroup>
                          <CommandItem
                            value="upload-file"
                            onSelect={() => {
                              // TODO: Implement file upload
                              setContextOpen(false);
                            }}
                          >
                            <Upload className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span>Upload file</span>
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </div>
                </PopoverContent>
              </Popover>
              
              <Popover open={sourcesOpen} onOpenChange={setSourcesOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs text-gray-500 hover:text-gray-700"
                  >
                    <FolderOpen className="h-3 w-3" />
                    Sources
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-4" align="start">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Connect your data sources to import documents and information.</p>
                    
                    {/* Enabled Sources */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <SiSalesforce className="h-5 w-5 text-blue-500" />
                          <span className="text-sm font-medium">Salesforce</span>
                        </div>
                        <div className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                          Connected
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <SiGmail className="h-5 w-5 text-red-500" />
                          <span className="text-sm font-medium">Gmail</span>
                        </div>
                        <div className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                          Connected
                        </div>
                      </div>
                    </div>
                    
                    {/* Available Sources */}
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Available Integrations</p>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <SiGoogledrive className="h-5 w-5 text-green-500" />
                          <span className="text-sm font-medium">Google Drive</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs">
                          Link account
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <Mail className="h-5 w-5 text-blue-600" />
                          <span className="text-sm font-medium">Outlook</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs">
                          Link account
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 bg-gradient-to-br from-purple-500 to-pink-500 rounded" />
                          <span className="text-sm font-medium">Monday.com</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs">
                          Link account
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <SiNotion className="h-5 w-5" />
                          <span className="text-sm font-medium">Notion</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs">
                          Link account
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-indigo-600" />
                          <span className="text-sm font-medium">CompStak</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs">
                          Link account
                        </Button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </form>

        {/* Starter Prompts - Horizontal Scrolling */}
        <div className="mb-12">
          <div className="relative">
            <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {starterPrompts.map((promptItem) => (
                <button
                  key={promptItem.id}
                  onClick={() => handlePromptClick(promptItem)}
                  className="flex-shrink-0 text-left px-4 py-3 text-sm text-gray-600 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-white transition-all whitespace-nowrap"
                >
                  {promptItem.prompt}
                </button>
              ))}
            </div>
            {/* Fade out gradient on the right */}
            <div className="absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-muted to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Recent Deals Section */}
        {recentDeals.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-gray-400" />
              <h2 className="text-sm font-medium text-gray-600">Recent deals</h2>
            </div>
            
            <div className="relative">
              <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide horizontal-scroll">
                {recentDeals.map((deal) => (
                  <DealCard 
                    key={deal.id}
                    deal={{
                      ...deal,
                      assetType: deal.assetType || undefined,
                      loanAmount: deal.loanAmount || undefined,
                      loanType: deal.loanType || undefined,
                      transactionType: deal.transactionType || undefined,
                      addressCity: deal.addressCity || undefined,
                      addressState: deal.addressState || undefined,
                      imageUrl: deal.imageUrl || undefined
                    }}
                  />
                ))}
              </div>
              
              {/* Fade out gradient on the right */}
              <div className="absolute top-0 right-0 h-full w-16 bg-gradient-to-l from-muted to-transparent pointer-events-none" />
            </div>
          </>
        )}

        {/* Upcoming Events Calendar */}
        <div className="mt-12">
          <UpcomingEventsCalendar />
        </div>
      </div>
    </div>
  );
}