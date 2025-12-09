import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Loader2, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const ChatInput = ({ onSend, isLoading, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  const enterFullscreen = () => {
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) return;

    const element = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
      msRequestFullscreen?: () => Promise<void>;
      mozRequestFullScreen?: () => Promise<void>;
    };

    const request =
      element.requestFullscreen ||
      element.webkitRequestFullscreen ||
      element.msRequestFullscreen ||
      element.mozRequestFullScreen;

    if (request) {
      request.call(element).catch(() => {
        // Ignore fullscreen errors; navigation should still proceed.
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading && !disabled) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        150
      )}px`;
    }
  }, [message]);

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative flex items-end bg-card border border-border rounded-2xl shadow-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/50 transition-all">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          disabled={isLoading || disabled}
          rows={1}
          className={cn(
            "flex-1 bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none scrollbar-thin",
            "min-h-[48px] max-h-[150px]"
          )}
        />
        <div className="flex items-center gap-1 pr-2 pb-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => {
              enterFullscreen();
              navigate("/voice");
            }}
            disabled={disabled}
            className={cn(
              "rounded-xl transition-all duration-200",
              "bg-muted text-muted-foreground hover:text-foreground"
            )}
            aria-label="Open voice mode"
          >
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            type="submit"
            size="icon"
            disabled={!message.trim() || isLoading || disabled}
            className={cn(
              "rounded-xl transition-all duration-200",
              message.trim() && !isLoading
                ? "bg-primary hover:bg-primary/90 animate-pulse-glow"
                : "bg-muted text-muted-foreground"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
      <div className="mt-2 space-y-1 text-[10px] text-center">
        <p className="text-muted-foreground">
          Press Enter to send, Shift + Enter for new line
        </p>
        <div className="flex items-center justify-center gap-2 text-primary text-xs">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>Tap the mic to enter voice-to-voice mode.</span>
        </div>
      </div>
    </form>
  );
};
