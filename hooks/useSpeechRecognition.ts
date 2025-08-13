import { useState, useEffect, useRef } from 'react';

// --- TypeScript Definitions for Web Speech API ---
// These interfaces provide type safety for the browser's SpeechRecognition API,
// which is not part of the standard TypeScript DOM library.

interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

// A specific interface for the recognition object itself.
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((this: ISpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror: ((this: ISpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onend: ((this: ISpeechRecognition, ev: Event) => any) | null;
  start(): void;
  stop(): void;
}

// The constructor type.
interface ISpeechRecognitionStatic {
  new (): ISpeechRecognition;
}

// --- End of Definitions ---


// Polyfill for cross-browser compatibility
const SpeechRecognition: ISpeechRecognitionStatic | undefined = 
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const useSpeechRecognition = (lang: string) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  useEffect(() => {
    if (!SpeechRecognition) {
      console.error("SpeechRecognition API not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = lang === 'zh' ? 'zh-CN' : 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setText(transcript);
      recognition.stop(); // Stop will trigger onend
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      // The onend event is usually fired after an error, so we can rely on that
      // to set isListening to false.
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    // Cleanup function to stop recognition if the component unmounts
    return () => {
      recognition.stop();
    };
  }, [lang]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setText('');
      setIsListening(true);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Error starting speech recognition:", err);
        setIsListening(false);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      // onend will automatically set isListening to false
    }
  };

  return { text, isListening, startListening, stopListening, hasRecognitionSupport: !!SpeechRecognition };
};
