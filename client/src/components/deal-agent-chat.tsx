import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { AIThinkingAnimation } from "@/components/ai-thinking-animation";
import { useCompanySettings } from "@/hooks/use-company-settings";
import { 
  Send,
  Copy,
  RefreshCw,
  Sparkles,
  Maximize2,
  Plus,
  X,
  PenTool,
  FileText,
  CheckSquare,
  Languages
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface DealAgentChatProps {
  dealId: string;
  dealName: string;
  onClose?: () => void;
  vaultMode?: boolean;
}

export function DealAgentChat({ dealId, dealName, onClose, vaultMode = false }: DealAgentChatProps) {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { data: companySettings } = useCompanySettings();
  const companyName = companySettings?.companyName || "Tuff Capital";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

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

    try {
      // Add deal context to the message
      const contextualMessage = `[Context: Deal "${dealName}" (ID: ${dealId})] ${textToSend}`;
      
      // Call the AI chat endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: contextualMessage }),
      }).then(res => res.json());

      // Add assistant response
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.response || "I couldn't process your request. Please try again.",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, assistantMessage]);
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
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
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

  const openFullWindow = () => {
    window.open(`/chat?deal=${dealId}`, '_blank');
  };

  const startNewChat = () => {
    setChatMessages([]);
    setChatInput("");
  };

  if (vaultMode) {
    return (
      <div className="h-full flex flex-col">
        {/* Messages Area - Full Height */}
        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto py-8 px-4">
          {chatMessages.length === 0 ? (
            <div className="py-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-muted rounded-xl mb-4">
                <Sparkles className="h-6 w-6 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">
                Ask Anything
              </h2>
              <p className="text-sm text-muted-foreground mb-8">
                You can ask {companyName} anything about this deal, property, sponsor, or files to help you in your decision
              </p>
              
              {/* Notion-style prompt buttons */}
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Outline relevant insights or updates for this deal")}
                >
                  <div className="flex items-center gap-3">
                    <PenTool className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Outline relevant insights or updates</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Summarize the key information and metrics for this deal")}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Summarize this deal</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Find action items and next steps for this transaction")}
                >
                  <div className="flex items-center gap-3">
                    <CheckSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Find action items</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Compare this deal to similar market transactions")}
                >
                  <div className="flex items-center gap-3">
                    <Languages className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Compare to market</span>
                  </div>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[70%]",
                    message.role === "user" ? "space-y-2" : ""
                  )}>
                    {message.role === "user" ? (
                      <div className="px-4 py-3 bg-green-950 text-white rounded-2xl rounded-br-none inline-block">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    )}
                    
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => copyMessage(message.content)}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                        {chatMessages[chatMessages.length - 1].id === message.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={regenerateLastResponse}
                          >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Regenerate
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[70%]">
                    <AIThinkingAnimation />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
          </div>
        </ScrollArea>

        {/* Input Area - Fixed Bottom, No Background */}
        <div className="p-4">
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <textarea
                ref={inputRef}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask about ${dealName}... Type @ to mention`}
                className="w-full min-h-[80px] max-h-[120px] px-4 py-3 pr-12 text-base border border-gray-200 rounded-xl focus:border-green-950 focus:outline-none transition-colors resize-none"
                rows={2}
                disabled={isLoading}
              />
              
              <Button
                onClick={() => handleSendMessage()}
                size="icon"
                className="absolute right-2 bottom-2 bg-green-950 hover:bg-green-800 text-white rounded-lg h-8 w-8"
                disabled={!chatInput.trim() || isLoading}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Add Context and Sources Buttons */}
            <div className="flex items-center gap-2 mt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 sm:h-7 px-2 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <Plus className="h-3 w-3" />
                <span className="hidden sm:inline ml-1">Add Context</span>
                <span className="sm:hidden ml-0.5">Add Context</span>
              </Button>
              
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 sm:h-7 px-2 sm:px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <FileText className="h-3 w-3" />
                <span className="hidden sm:inline ml-1">Sources</span>
                <span className="sm:hidden ml-0.5">Sources</span>
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground mt-2 text-center">
              AI can make mistakes. Please verify important information.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={openFullWindow}
            title="Open in full window"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium">Ask {companyName} AI</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={startNewChat}
            title="New chat"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
            title="Close panel"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-4">
        <div className="max-w-3xl mx-auto py-8">
          {chatMessages.length === 0 ? (
            <div className="py-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-muted rounded-xl mb-4">
                <Sparkles className="h-6 w-6 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">
                Ask Anything
              </h2>
              <p className="text-sm text-muted-foreground mb-8">
                You can ask {companyName} anything about this deal, property, sponsor, or files to help you in your decision
              </p>
              
              {/* Notion-style prompt buttons */}
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Outline relevant insights or updates for this deal")}
                >
                  <div className="flex items-center gap-3">
                    <PenTool className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Outline relevant insights or updates</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Summarize the key information and metrics for this deal")}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Summarize this deal</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Find action items and next steps for this transaction")}
                >
                  <div className="flex items-center gap-3">
                    <CheckSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Find action items</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Compare this deal to similar market transactions")}
                >
                  <div className="flex items-center gap-3">
                    <Languages className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">Compare to market</span>
                  </div>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[70%]",
                    message.role === "user" ? "space-y-2" : ""
                  )}>
                    {message.role === "user" ? (
                      <div className="px-4 py-3 bg-green-950 text-white rounded-2xl rounded-br-none inline-block">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    )}
                    
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => copyMessage(message.content)}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                        {chatMessages[chatMessages.length - 1].id === message.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={regenerateLastResponse}
                          >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Regenerate
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[70%]">
                    <AIThinkingAnimation />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex">
            <textarea
              ref={inputRef}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask about ${dealName}...`}
              className="w-full min-h-[80px] max-h-[120px] px-4 py-3 pr-12 text-base border border-gray-200 rounded-xl focus:border-green-950 focus:outline-none transition-colors resize-none"
              rows={2}
              disabled={isLoading}
            />
            
            <Button
              onClick={() => handleSendMessage()}
              size="icon"
              className="absolute right-2 bottom-2 bg-green-950 hover:bg-green-800 text-white rounded-lg h-8 w-8"
              disabled={!chatInput.trim() || isLoading}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-2 text-center">
            AI can make mistakes. Please verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}