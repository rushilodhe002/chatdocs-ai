import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionConfig {
  onTranscriptionComplete?: (text: string) => void;
}

type SpeakOptions = {
  onEnd?: () => void;
};

const getSpeechRecognitionConstructor = () => {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

export const useSpeechRecognition = ({
  onTranscriptionComplete,
}: SpeechRecognitionConfig) => {
  const [isSupported, setIsSupported] = useState<boolean>(() => {
    return Boolean(getSpeechRecognitionConstructor());
  });
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionConstructor = getSpeechRecognitionConstructor();

    if (!SpeechRecognitionConstructor) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.lang = "en-IN";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      setInterimTranscript("");
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map((result: SpeechRecognitionResult) => result[0].transcript)
        .join(" ");
      setInterimTranscript(transcript);

      const lastResult = event.results[event.results.length - 1];
      if (lastResult?.isFinal) {
        const finalText = transcript.trim();
        if (finalText && onTranscriptionComplete) {
          onTranscriptionComplete(finalText);
        }
        setInterimTranscript("");
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const message =
        event?.error === "not-allowed"
          ? "Microphone permission blocked. Please allow mic access."
          : "Voice input is unavailable. Please try again.";
      setError(message);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onTranscriptionComplete]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn("Speech recognition start failed:", err);
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      startListening();
    }
  }, [isListening, startListening]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    startListening,
    stopListening,
    toggleListening,
  };
};

export const useVoicePlayback = () => {
  const [isVoiceSupported, setIsVoiceSupported] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return "speechSynthesis" in window;
  });
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !isVoiceSupported) return;

    const populateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length) {
        voicesRef.current = voices;
      }
    };

    populateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", populateVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", populateVoices);
    };
  }, [isVoiceSupported]);

  const pickVoice = useCallback(() => {
    const voices = voicesRef.current;
    if (!voices.length) return null;

    const matchesLang = (voice: SpeechSynthesisVoice, target: string) =>
      (voice.lang || "").toLowerCase().startsWith(target);

    // Prioritize English India (en-IN)
    const indianEnglishVoice = voices.find((voice) =>
      matchesLang(voice, "en-in")
    );

    // Also allow Hindi India (hi-IN) to keep the Indian accent if en-IN is missing
    const indianHindiVoice = voices.find((voice) =>
      matchesLang(voice, "hi-in")
    );

    // Fallback to voices with "India" in the name
    const indianNamedVoice = voices.find((voice) =>
      voice.name.toLowerCase().includes("india") ||
      voice.name.toLowerCase().includes("indian")
    );

    // Fallback to any English voice (en-US, en-GB, etc.)
    const englishVoice = voices.find((voice) => matchesLang(voice, "en"));

    return indianEnglishVoice || indianHindiVoice || indianNamedVoice || englishVoice || voices[0];
  }, []);

  const speak = useCallback(
    (text: string, options?: SpeakOptions) => {
      if (!text || typeof window === "undefined" || !isVoiceSupported) {
        options?.onEnd?.();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickVoice();

      if (voice) {
        utterance.voice = voice;
        // If the voice is Hindi, force English locale to encourage English number pronunciation
        if (voice.lang.toLowerCase().startsWith("hi")) {
          utterance.lang = "en-IN";
        } else {
          utterance.lang = voice.lang;
        }
      } else {
        utterance.lang = "en-IN";
      }

      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.onend = () => {
        options?.onEnd?.();
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [isVoiceSupported, pickVoice]
  );

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !isVoiceSupported) return;
    window.speechSynthesis.cancel();
  }, [isVoiceSupported]);

  return { speak, stop, isVoiceSupported };
};
