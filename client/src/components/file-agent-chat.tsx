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

interface FileAgentChatProps {
  fileId: string;
  fileName: string;
  onClose?: () => void;
}

export function FileAgentChat({ fileId, fileName, onClose }: FileAgentChatProps) {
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
      // Add file context to the message
      const contextualMessage = `[Context: File "${fileName}" (ID: ${fileId})] ${textToSend}`;
      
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

  const startNewChat = () => {
    setChatMessages([]);
    setChatInput("");
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">
      {/* Header - aligned with main sheet header */}
      <div className="p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="px-2 py-2 text-gray-500"
              onClick={onClose}
              title="Close chat"
            >
              <X className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium text-foreground ml-2">Chat with File</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-500"
              onClick={startNewChat}
              title="New chat"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-4">
        <div className="max-w-full py-4">
          {chatMessages.length === 0 ? (
            <div className="py-4">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-muted rounded-xl mb-4">
                <Sparkles className="h-6 w-6 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold mb-2">
                Ask About This File
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                Ask {companyName} AI anything about this document to understand it better
              </p>
              
              {/* Notion-style prompt buttons */}
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-2 px-3 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Summarize the key points in this document")}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs">Summarize this document</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-2 px-3 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Extract all important numbers and metrics from this document")}
                >
                  <div className="flex items-center gap-2">
                    <PenTool className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs">Extract key metrics</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-2 px-3 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Identify any risks or concerns mentioned in this document")}
                >
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs">Find risks & concerns</span>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-2 px-3 hover:bg-gray-50"
                  onClick={() => handleSendMessage("Explain any technical terms or jargon in this document")}
                >
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs">Explain technical terms</span>
                  </div>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[85%]",
                    message.role === "user" ? "space-y-2" : ""
                  )}>
                    {message.role === "user" ? (
                      <div className="px-3 py-2 bg-green-950 text-white rounded-xl rounded-br-none inline-block">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                            <Sparkles className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <div className="px-3 py-2 bg-gray-50 rounded-xl rounded-tl-none inline-block">
                              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            </div>
                            <div className="flex gap-1 mt-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => copyMessage(message.content)}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                              {chatMessages[chatMessages.length - 1].id === message.id && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={regenerateLastResponse}
                                >
                                  <RefreshCw className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </div>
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
        <div className="relative">
          <textarea
            ref={inputRef}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about this document..."
            className="w-full resize-none rounded-lg bg-muted px-3 py-3 pr-12 text-sm min-h-[56px] max-h-[120px] outline-none focus:ring-1 focus:ring-muted-foreground/20"
            rows={2}
          />
          <Button
            size="icon"
            onClick={() => handleSendMessage()}
            disabled={!chatInput.trim() || isLoading}
            className="absolute bottom-2 right-2 h-8 w-8"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}