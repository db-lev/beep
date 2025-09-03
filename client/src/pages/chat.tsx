import { useState, useRef, useEffect, useContext } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LevSparkle } from "@/components/icons/lev-sparkle";
import { Separator } from "@/components/ui/separator";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { 
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { ChatMessageRenderer } from "@/components/chat-message-renderer";
import { 
  ArrowLeft,
  Send,
  SquarePen,
  Copy,
  RefreshCw,
  Sparkles,
  MessageSquare,
  Paperclip,
  FolderOpen,
  Home,
  Settings,
  Compass,
  ChevronsUpDown,
  Building2,
  FileText,
  Check,
  Cloud,
  User,
  Mail,
  Folder,
  Upload
} from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { AIThinkingFeed } from "@/components/ai-thinking-feed";
import { useQuery } from "@tanstack/react-query";
import { Deal } from "@shared/schema";
import { SiGoogledrive, SiDropbox, SiSalesforce, SiGmail, SiNotion } from "react-icons/si";
import brokerLogoPath from "@assets/broker-logo_1754250219302.png";
import { getDemoScenario, DemoMessage } from "@/data/demo-scenarios";
import { useCompanySettings } from "@/hooks/use-company-settings";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
}

// Custom Chat Sidebar Component
function ChatSidebar({ 
  sessions, 
  currentSessionId, 
  onNewChat, 
  onSelectSession,
  onGoHome,
  companyName 
}: {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (session: ChatSession) => void;
  onGoHome: () => void;
  companyName: string;
}) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  
  // Group sessions by date
  const todaySessions = sessions.filter(s => {
    const today = new Date();
    return s.createdAt.toDateString() === today.toDateString();
  });
  
  const yesterdaySessions = sessions.filter(s => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return s.createdAt.toDateString() === yesterday.toDateString();
  });
  
  const olderSessions = sessions.filter(s => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const today = new Date();
    return s.createdAt.toDateString() !== today.toDateString() && 
           s.createdAt.toDateString() !== yesterday.toDateString();
  });

  return (
    <Sidebar collapsible="icon" className="border-gray-200">
      <SidebarHeader className="border-gray-200">
        <div className={`relative flex items-center py-2 justify-between ${isCollapsed ? 'px-0 justify-center' : 'px-2'}`}>
          <button onClick={onGoHome} className="inline-flex">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-green-950">
              <LevSparkle className="size-5 text-white" fill="currentColor" />
            </div>
          </button>
          {isCollapsed ? (
            <SidebarTrigger className="absolute h-8 w-8 opacity-0 hover:opacity-100 transition-opacity" style={{ top: '8px', left: '50%', transform: 'translateX(-50%)' }} />
          ) : (
            <SidebarTrigger />
          )}
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {/* Action Buttons */}
        <SidebarGroup className="border-gray-200">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={onNewChat}>
                  <SquarePen className="size-4" />
                  <span>New Chat</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Dialog>
                  <DialogTrigger asChild>
                    <SidebarMenuButton>
                      <Compass className="size-4" />
                      <span>Explore {companyName} AI</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Welcome to {companyName} AI</DialogTitle>
                      <DialogDescription className="space-y-3 pt-3">
                        <p>
                          {companyName} AI is your intelligent assistant for managing commercial real estate deals and documents.
                        </p>
                        <div className="space-y-2">
                          <h4 className="font-semibold">What {companyName} AI can access:</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            <li>All your deals and their current status</li>
                            <li>Files and documents across your organization</li>
                            <li>Deal packages and vaults</li>
                            <li>Task checklists and completion status</li>
                            <li>Email attachments and communications</li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-semibold">How to use {companyName} AI:</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            <li>Ask about specific deals or properties</li>
                            <li>Request document summaries or analysis</li>
                            <li>Get updates on task progress</li>
                            <li>Search across all your files and folders</li>
                            <li>Generate reports and insights</li>
                          </ul>
                        </div>
                      </DialogDescription>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={onGoHome}>
                  <ArrowLeft className="size-4" />
                  <span>Back to Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {/* Recent Chats */}
        <SidebarGroup className="border-gray-200">
          <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {todaySessions.length > 0 && (
                <>
                  <div className="px-2 py-1">
                    <p className="text-xs font-medium text-muted-foreground">Today</p>
                  </div>
                  {todaySessions.map(session => (
                    <SidebarMenuItem key={session.id}>
                      <SidebarMenuButton 
                        onClick={() => onSelectSession(session)}
                        className={cn(
                          currentSessionId === session.id && "bg-accent"
                        )}
                      >
                        <MessageSquare className="size-4" />
                        <span className="truncate">{session.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </>
              )}
              
              {yesterdaySessions.length > 0 && (
                <>
                  <div className="px-2 py-1 mt-2">
                    <p className="text-xs font-medium text-muted-foreground">Yesterday</p>
                  </div>
                  {yesterdaySessions.map(session => (
                    <SidebarMenuItem key={session.id}>
                      <SidebarMenuButton 
                        onClick={() => onSelectSession(session)}
                        className={cn(
                          currentSessionId === session.id && "bg-accent"
                        )}
                      >
                        <MessageSquare className="size-4" />
                        <span className="truncate">{session.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </>
              )}
              
              {olderSessions.length > 0 && (
                <>
                  <div className="px-2 py-1 mt-2">
                    <p className="text-xs font-medium text-muted-foreground">Previous</p>
                  </div>
                  {olderSessions.map(session => (
                    <SidebarMenuItem key={session.id}>
                      <SidebarMenuButton 
                        onClick={() => onSelectSession(session)}
                        className={cn(
                          currentSessionId === session.id && "bg-accent"
                        )}
                      >
                        <MessageSquare className="size-4" />
                        <span className="truncate">{session.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </>
              )}
              
              {sessions.length === 0 && !isCollapsed && (
                <div className="px-2 py-4 text-center">
                  <p className="text-xs text-muted-foreground">No chat history</p>
                </div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="border-gray-200">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={brokerLogoPath} alt="Broker" />
                    <AvatarFallback className="rounded-lg">BN</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Broker Name</span>
                    <span className="truncate text-xs">broker@gmail.com</span>
                  </div>
                  <ChevronsUpDown className="ml-auto h-4 w-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src={brokerLogoPath} alt="Broker" />
                      <AvatarFallback className="rounded-lg">BN</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">Broker Name</span>
                      <span className="truncate text-xs">broker@gmail.com</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuItem>Support</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

export default function ChatPage() {
  const [, setLocation] = useLocation();
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [contextOpen, setContextOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string[]>([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [thinkingSteps, setThinkingSteps] = useState<Array<{ id: string; content: string; timestamp: Date }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const mentionStartRef = useRef<number>(0);
  
  // Get company settings
  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "Tuff Capital";

  // Fetch real data from database
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });

  const { data: files = [] } = useQuery<any[]>({
    queryKey: ["/api/files"],
  });

  const { data: folders = [] } = useQuery<any[]>({
    queryKey: ["/api/folders"],
  });

  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  const { data: emails = [] } = useQuery<any[]>({
    queryKey: ["/api/emails"],
  });

  // Get recent files (top 5)
  const recentFiles = files.slice(0, 5);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  // Load initial message from URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    const demoId = params.get('demo');
    const skipAnimation = params.get('skipAnimation') === 'true';
    
    if (query) {
      const decodedQuery = decodeURIComponent(query);
      
      if (demoId) {
        // Handle demo scenario
        const scenario = getDemoScenario(demoId);
        if (scenario) {
          if (skipAnimation) {
            // Skip typing animation since it was already done on homepage
            setChatInput("");
            handleDemoMessage(decodedQuery, scenario);
          } else {
            // Animate typing the prompt (for direct navigation)
            animateTyping(decodedQuery, () => {
              handleDemoMessage(decodedQuery, scenario);
            });
          }
        } else {
          handleSendMessage(decodedQuery);
        }
      } else {
        handleSendMessage(decodedQuery);
      }
      
      // Clear URL parameters after processing
      window.history.replaceState({}, document.title, '/chat');
    }
  }, []);
  
  // Animate typing in the text field
  const animateTyping = (text: string, onComplete: () => void) => {
    let currentIndex = 0;
    const typingSpeed = 30; // milliseconds per character
    
    const typeNextChar = () => {
      if (currentIndex < text.length) {
        setChatInput(text.substring(0, currentIndex + 1));
        currentIndex++;
        setTimeout(typeNextChar, typingSpeed);
      } else {
        // Typing complete, wait a moment then submit
        setTimeout(() => {
          setChatInput(""); // Clear input
          onComplete();
        }, 300);
      }
    };
    
    // Start typing animation
    setTimeout(typeNextChar, 500); // Initial delay before starting
  };

  const handleDemoMessage = async (message: string, scenario: any) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setThinkingSteps([]); // Clear previous steps

    // Process demo messages sequentially
    for (const msg of scenario.messages) {
      if (msg.type === 'thinking' || msg.type === 'source_search') {
        // Add to thinking feed
        const newStep = {
          id: Date.now().toString() + Math.random(),
          content: msg.content,
          timestamp: new Date()
        };
        setThinkingSteps(prev => [...prev, newStep]);
        await new Promise(resolve => setTimeout(resolve, msg.duration || 1000));
      } else if (msg.type === 'response') {
        setIsLoading(false);
        
        // Simulate typing animation for response
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: msg.content,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, assistantMessage]);
        
        // Clear thinking steps after response
        setTimeout(() => {
          setThinkingSteps([]);
        }, 2000);
      }
    }
    
    setIsLoading(false);
  };

  const handleSendMessage = async (message?: string) => {
    const textToSend = message || chatInput;
    if (!textToSend.trim() || isLoading) return;

    if (!message) setChatInput("");
    
    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setThinkingSteps([]); // Clear previous steps

    try {
      // Add thinking steps
      const steps = [
        "Analyzing your request...",
        "Searching relevant information...",
        "Generating response..."
      ];
      
      for (const step of steps) {
        setThinkingSteps(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          content: step,
          timestamp: new Date()
        }]);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Call the AI chat endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: textToSend }),
      }).then(res => res.json());

      // Add assistant response
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.response || "I couldn't process your request. Please try again.",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, assistantMessage]);
      
      // Clear thinking steps after response
      setTimeout(() => {
        setThinkingSteps([]);
      }, 2000);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I encountered an error processing your request. Please check your internet connection and try again.",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions) {
      const allMentions = [
        ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name })),
        ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name }))
      ].filter(item => 
        item.name.toLowerCase().includes(mentionSearch.toLowerCase())
      );

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % allMentions.length);
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + allMentions.length) % allMentions.length);
        return;
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (allMentions.length > 0) {
          insertMention(allMentions[mentionIndex]);
        }
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowMentions(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const insertMention = (item: { type: string; id: string; name: string }) => {
    const text = chatInput;
    const beforeMention = text.substring(0, mentionStartRef.current);
    const afterMention = text.substring(cursorPosition);
    const newText = `${beforeMention}@${item.name} ${afterMention}`;
    
    setChatInput(newText);
    setShowMentions(false);
    setMentionSearch("");
    setMentionIndex(0);
    
    // Set cursor position after the mention
    setTimeout(() => {
      if (inputRef.current) {
        const newPosition = mentionStartRef.current + item.name.length + 2;
        inputRef.current.setSelectionRange(newPosition, newPosition);
        inputRef.current.focus();
      }
    }, 0);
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

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const regenerateLastResponse = () => {
    if (chatMessages.length >= 2) {
      const lastUserMessage = [...chatMessages].reverse().find(m => m.role === 'user');
      if (lastUserMessage) {
        // Remove last assistant message
        setChatMessages(prev => prev.slice(0, -1));
        handleSendMessage(lastUserMessage.content);
      }
    }
  };

  const startNewChat = () => {
    // Save current chat to sessions if it has messages
    if (chatMessages.length > 0) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: chatMessages[0].content.slice(0, 50) + (chatMessages[0].content.length > 50 ? '...' : ''),
        messages: chatMessages,
        createdAt: new Date()
      };
      setSessions(prev => [newSession, ...prev]);
    }
    
    setChatMessages([]);
    setCurrentSessionId(null);
    inputRef.current?.focus();
  };

  return (
    <SidebarProvider>
      {/* Chat Sidebar */}
      <ChatSidebar 
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={startNewChat}
        onSelectSession={(session) => {
          setChatMessages(session.messages);
          setCurrentSessionId(session.id);
        }}
        onGoHome={() => setLocation('/')}
        companyName={companyName}
      />

      {/* Main Chat Area */}
      <SidebarInset>
        <div className="relative h-full flex flex-col">
          {/* Chat Header - Fixed Position at top */}
          <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 border-b bg-white shadow-sm">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="sm:hidden h-8 w-8" />
              <span className="text-sm sm:text-base font-medium">{companyName} AI Chat</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button size="icon" variant="ghost" className="hidden sm:flex h-8 w-8">
                <FolderOpen className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="default" className="text-xs sm:text-sm px-2 sm:px-3 h-7 sm:h-8">
                Share
              </Button>
            </div>
          </div>

        {/* Messages Area - Scrollable with padding for fixed header and input */}
        <div className="flex-1 overflow-y-auto pt-16 pb-40 sm:pb-44 px-2 sm:px-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <div className="max-w-3xl mx-auto py-2 sm:py-8">
            {chatMessages.length === 0 ? (
              <div className="text-center py-8 sm:py-12 px-4">
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-muted rounded-2xl mb-3 sm:mb-4">
                  <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
                </div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">
                  How can I help you today?
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Ask me about your deals, files, or any questions you have
                </p>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      message.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div className={cn(
                      "max-w-[85%] sm:max-w-[70%]",
                      message.role === "user" ? "space-y-2" : ""
                    )}>
                      {message.role === "user" ? (
                        <div className="px-3 sm:px-4 py-2 sm:py-3 bg-green-950 text-white rounded-2xl rounded-br-none inline-block">
                          <p className="text-sm sm:text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <ChatMessageRenderer 
                            content={message.content} 
                            onActionClick={(action) => {
                              // Handle action button clicks
                              // For now, just send as a new message
                              handleSendMessage(`Please ${action.toLowerCase()}`);
                            }}
                          />
                        </div>
                      )}
                      
                      {message.role === "assistant" && (
                        <div className="flex items-center gap-1 sm:gap-2 mt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 sm:h-7 px-1.5 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => copyMessage(message.content)}
                          >
                            <Copy className="h-3 w-3 sm:mr-1" />
                            <span className="hidden sm:inline">Copy</span>
                          </Button>
                          {chatMessages[chatMessages.length - 1].id === message.id && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 sm:h-7 px-1.5 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
                              onClick={regenerateLastResponse}
                            >
                              <RefreshCw className="h-3 w-3 sm:mr-1" />
                              <span className="hidden sm:inline">Regenerate</span>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {(isLoading || thinkingSteps.length > 0) && (
                  <div className="flex justify-start">
                    <AIThinkingFeed 
                      steps={thinkingSteps}
                      isThinking={isLoading}
                      className="max-w-[85%] sm:max-w-[70%]"
                    />
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area - Fixed Position at bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-20 p-2 sm:p-4 bg-white shadow-lg safe-area-inset-bottom">
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <textarea
                ref={inputRef}
                value={chatInput}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type your message... Type @ to mention"
                className="w-full min-h-[60px] sm:min-h-[80px] max-h-[120px] px-3 sm:px-4 py-3 sm:py-3 pr-12 sm:pr-12 pb-10 sm:pb-10 text-sm sm:text-base border border-gray-200 rounded-xl focus:border-green-950 focus:outline-none transition-colors resize-none"
                rows={2}
                disabled={isLoading}
              />
              
              {/* Mention Dropdown */}
              {showMentions && (
                <div className="absolute left-1.5 sm:left-4 bottom-14 sm:bottom-20 z-50 w-60 sm:w-72 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 sm:max-h-64 overflow-auto">
                  <div className="py-1">
                    {[
                      ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name, icon: Building2 })),
                      ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name, icon: FileText }))
                    ]
                      .filter(item => item.name.toLowerCase().includes(mentionSearch.toLowerCase()))
                      .map((item, index) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={`${item.type}-${item.id}`}
                            onClick={() => insertMention(item)}
                            onMouseEnter={() => setMentionIndex(index)}
                            className={`w-full px-2 sm:px-3 py-2 text-left flex items-center gap-2 hover:bg-gray-100 transition-colors ${
                              index === mentionIndex ? 'bg-gray-100' : ''
                            }`}
                          >
                            <Icon className="h-4 w-4 text-gray-500 flex-shrink-0" />
                            <span className="text-xs sm:text-sm truncate">{item.name}</span>
                            <span className="text-xs text-gray-400 ml-auto">{item.type}</span>
                          </button>
                        );
                      })}
                    {[
                      ...deals.slice(0, 5).map(d => ({ type: 'deal', id: d.id, name: d.name })),
                      ...recentFiles.map(f => ({ type: 'file', id: f.id, name: f.name }))
                    ].filter(item => item.name.toLowerCase().includes(mentionSearch.toLowerCase())).length === 0 && (
                      <div className="px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-500">No matches found</div>
                    )}
                  </div>
                </div>
              )}
              
              <Button
                onClick={() => handleSendMessage()}
                size="icon"
                className="absolute right-2 bottom-2 sm:right-2 sm:bottom-2 bg-green-950 hover:bg-green-800 text-white rounded-lg h-7 w-7 sm:h-8 sm:w-8"
                disabled={!chatInput.trim() || isLoading}
              >
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Button>
              
              {/* Context buttons */}
              <div className="absolute left-2 sm:left-3 bottom-2 sm:bottom-2 flex items-center gap-1 sm:gap-2">
                <Popover open={contextOpen} onOpenChange={setContextOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 sm:h-7 px-2 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Paperclip className="h-3 w-3" />
                      <span className="hidden sm:inline ml-1">Add Context</span>
                      <span className="sm:hidden ml-0.5">Context</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Add files, folders, docs..." />
                      <CommandList>
                        <CommandEmpty>No results found.</CommandEmpty>
                        
                        {/* Recent */}
                        <CommandGroup heading="Recent">
                          {deals.slice(0, 2).map((deal) => (
                            <CommandItem
                              key={deal.id}
                              value={deal.name}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `deal:${deal.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 truncate">{deal.name}</span>
                              {selectedContext.includes(`deal:${deal.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                          {files.slice(0, 2).map((file) => (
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
                        
                        {/* Deals */}
                        <CommandGroup heading="Deals">
                          {deals.slice(0, 4).map((deal) => (
                            <CommandItem
                              key={deal.id}
                              value={deal.name}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `deal:${deal.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 truncate">{deal.name}</span>
                              {selectedContext.includes(`deal:${deal.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        {/* Contacts */}
                        <CommandGroup heading="Contacts">
                          {users.slice(0, 3).map((user) => (
                            <CommandItem
                              key={user.id}
                              value={user.name || user.username}
                              onSelect={() => {
                                setSelectedContext(prev => [...prev, `contact:${user.id}`]);
                                setContextOpen(false);
                              }}
                            >
                              <User className="mr-2 h-4 w-4 text-muted-foreground" />
                              <span className="flex-1 truncate">{user.name || user.username}</span>
                              {selectedContext.includes(`contact:${user.id}`) && (
                                <Check className="ml-2 h-4 w-4 text-primary" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        
                        {/* Files */}
                        <CommandGroup heading="Files">
                          {files.slice(0, 5).map((file) => (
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
                        
                        {/* Emails */}
                        <CommandGroup heading="Emails">
                          {emails.slice(0, 3).map((email) => (
                            <CommandItem
                              key={email.id}
                              value={email.subject}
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
                  </PopoverContent>
                </Popover>
                
                <Popover open={sourcesOpen} onOpenChange={setSourcesOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 sm:h-7 px-2 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <FolderOpen className="h-3 w-3" />
                      <span className="hidden sm:inline ml-1">Sources</span>
                      <span className="sm:hidden ml-0.5">Sources</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 sm:w-96 p-3 sm:p-4" align="start">
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">Connect your data sources to import documents and information.</p>
                      
                      {/* Enabled Sources */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Connected Sources</h4>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <SiGmail className="h-4 w-4 text-red-500" />
                              <span className="text-sm">Gmail</span>
                            </div>
                            <div className="text-xs text-green-600">Connected</div>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <SiGoogledrive className="h-4 w-4 text-blue-500" />
                              <span className="text-sm">Google Drive</span>
                            </div>
                            <div className="text-xs text-green-600">Connected</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Available Sources */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Available Sources</h4>
                        <div className="space-y-2">
                          <button className="w-full flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-2">
                              <SiDropbox className="h-4 w-4 text-blue-600" />
                              <span className="text-sm">Dropbox</span>
                            </div>
                            <div className="text-xs text-gray-500">Connect</div>
                          </button>
                          <button className="w-full flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-2">
                              <SiSalesforce className="h-4 w-4 text-blue-500" />
                              <span className="text-sm">Salesforce</span>
                            </div>
                            <div className="text-xs text-gray-500">Connect</div>
                          </button>
                          <button className="w-full flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-2">
                              <SiNotion className="h-4 w-4 text-gray-800" />
                              <span className="text-sm">Notion</span>
                            </div>
                            <div className="text-xs text-gray-500">Connect</div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            
          </div>
        </div>
      </div>
    </SidebarInset>
    </SidebarProvider>
  );
}