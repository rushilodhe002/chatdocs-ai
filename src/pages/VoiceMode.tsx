import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Mic, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeechRecognition, useVoicePlayback } from "@/hooks/useVoice";
import { useToast } from "@/hooks/use-toast";

const API_BASE_URL = "http://157.20.215.17:8007";

const VoiceMode = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { speak, stop } = useVoicePlayback();
  const [lastQuestion, setLastQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  async function handleVoiceQuery(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLastQuestion(trimmed);
    setIsProcessing(true);
    setAnswer("");

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      const aiAnswer =
        data.answer ||
        "I received your question. What else would you like to know?";
      setAnswer(aiAnswer);
      speak(aiAnswer, { onEnd: () => startListening() });
    } catch (error) {
      console.error("Voice chat error:", error);
      const fallback =
        "Sorry, I couldn't connect right now. Please try again.";
      setAnswer(fallback);
      speak(fallback, { onEnd: () => startListening() });
      toast({
        title: "Voice chat unavailable",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }

  const {
    isSupported,
    isListening,
    interimTranscript,
    error: voiceError,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    onTranscriptionComplete: handleVoiceQuery,
  });

  useEffect(() => {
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
        // Ignore fullscreen denials; voice mode still works.
      });
    }
  }, []);

  const statusLabel = useMemo(() => {
    if (!isSupported) return "Voice not supported in this browser.";
    if (voiceError) return voiceError;
    if (isProcessing) return "Processing your question...";
    if (isListening) return "Listening... speak naturally.";
    return "Tap the mic to start.";
  }, [isSupported, voiceError, isProcessing, isListening]);

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
      return;
    }
    stop();
    startListening();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-foreground relative overflow-hidden">
      <div className="absolute inset-0 opacity-50 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.15),transparent_25%),radial-gradient(circle_at_80%_10%,rgba(236,72,153,0.12),transparent_25%),radial-gradient(circle_at_30%_80%,rgba(45,212,191,0.12),transparent_25%)]" />

      <div className="max-w-4xl mx-auto px-4 py-8 relative">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center shadow-lg shadow-primary/20">
              <Mic className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary/70">
                Voice to Voice
              </p>
              <h1 className="text-xl font-semibold">Natural Indian Voice Mode</h1>
            </div>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to chat
          </Button>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-3xl p-8 shadow-xl shadow-primary/10 backdrop-blur-lg animate-in fade-in duration-500">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative w-28 h-28">
              <div className="absolute inset-0 rounded-full bg-primary/20 voice-pulse" />
              <button
                type="button"
                onClick={handleToggleListening}
                className="relative z-10 w-28 h-28 rounded-full bg-gradient-to-br from-primary to-indigo-500 text-primary-foreground flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-105 transition-transform"
              >
                {isProcessing ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <Mic className="w-8 h-8 mic-listen" />
                )}
              </button>
            </div>

            <p className="text-sm text-primary font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              {statusLabel}
            </p>

            <div className="flex gap-2 h-12 items-end">
              {[...Array(8)].map((_, idx) => (
                <span
                  key={idx}
                  className="w-2 rounded-full bg-primary/70 voice-wave"
                  style={{
                    animationDelay: `${idx * 0.08}s`,
                    height: `${30 + (idx % 3) * 10}%`,
                  }}
                />
              ))}
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
                <p className="text-xs text-muted-foreground">You said</p>
                <p className="mt-2 text-sm font-medium">
                  {interimTranscript || lastQuestion || "Waiting for your voice..."}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
                <p className="text-xs text-muted-foreground">AI replied</p>
                <p className="mt-2 text-sm font-medium min-h-[48px]">
                  {isProcessing
                    ? "Thinking in natural voice..."
                    : answer || "Reply will play here."}
                </p>
              </div>
            </div>

            {!isSupported && (
              <p className="text-destructive text-xs mt-2">
                Your browser does not support speech recognition.
              </p>
            )}
            {voiceError && (
              <p className="text-destructive text-xs mt-2">{voiceError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceMode;
