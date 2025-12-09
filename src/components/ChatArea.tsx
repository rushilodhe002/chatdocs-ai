import { useRef, useEffect } from "react";
import { Menu, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatMessage, TypingIndicator, Message } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { cn } from "@/lib/utils";

interface ChatAreaProps {
  isSidebarOpen: boolean;
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onToggleSidebar: () => void;
}

export const ChatArea = ({
  isSidebarOpen,
  messages,
  isLoading,
  onSendMessage,
  onToggleSidebar,
}: ChatAreaProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div
      className={cn(
        "flex-1 flex flex-col h-screen transition-[margin] duration-300 ease-in-out",
        isSidebarOpen ? "lg:ml-72" : "lg:ml-0"
      )}
    >
      {/* Header */}
      <header className="h-16 border-b border-border flex items-center justify-between px-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onToggleSidebar}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <h2 className="font-semibold text-foreground">Chat</h2>
          <Button
            variant="ghost"
            size="sm"
            className="hidden lg:inline-flex items-center gap-2 text-xs text-muted-foreground"
            onClick={onToggleSidebar}
            aria-pressed={isSidebarOpen}
          >
            {isSidebarOpen ? (
              <>
                <ChevronLeft className="w-4 h-4" />
                Hide sidebar
              </>
            ) : (
              <>
                <ChevronRight className="w-4 h-4" />
                Show sidebar
              </>
            )}
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
          <Sparkles className="w-3 h-3 text-primary" />
          <span>AI Powered</span>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Welcome to AI Chat
            </h3>
            <p className="text-muted-foreground max-w-md">
              Upload a PDF using the sidebar and ask any question you like. I'll
              respond directly to what you say or type - no predefined prompts.
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-background">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSend={onSendMessage} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
};
