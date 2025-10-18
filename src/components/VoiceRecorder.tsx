import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface VoiceRecorderProps {
  onTranscription: (data: any) => void;
  userTokens: any;
}

export default function VoiceRecorder({ onTranscription, userTokens }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [transcript, setTranscript] = useState('');
  const finalTranscriptRef = useRef('');

  useEffect(() => {
    const SR: any = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SR) {
      return;
    }
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      const t = Array.from(event.results)
        .map((r: any) => r[0])
        .map((r: any) => r.transcript)
        .join('');
      setTranscript(t);
      finalTranscriptRef.current = t;
    };
    recognition.onend = () => {
      if (isRecording) {
        recognition.start();
      }
    };
    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {}
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stored = localStorage.getItem('googleTokens');
      const tokensFromStorage = stored ? JSON.parse(stored) : null;
      if (!userTokens && !tokensFromStorage) {
        alert('Please connect Google Calendar first');
        return;
      }
      setTranscript('');
      finalTranscriptRef.current = '';
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recognition:', error);
      alert('Speech recognition is not available. Please use a supported browser.');
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;
    setIsRecording(false);
    try {
      recognitionRef.current?.stop();
    } catch {}
    const text = finalTranscriptRef.current.trim();
    if (!text) return;
    setIsProcessing(true);
    try {
      const stored = localStorage.getItem('googleTokens');
      const tokensFromStorage = stored ? JSON.parse(stored) : null;
      const tokensToUse = userTokens || tokensFromStorage;
      const response = await fetch('http://localhost:3001/api/voice/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, tokens: tokensToUse })
      });
      const data = await response.json();
      if (data.needsAuth) {
        alert('Please authenticate with Google Calendar first');
        return;
      }
      onTranscription(data);
    } catch (error) {
      console.error('Error processing text:', error);
      onTranscription({
        error: 'Failed to process text',
        responseText: 'Sorry, there was an error processing your request.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-gray-700 bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-gray-200 min-h-12 w-full max-w-xl text-center">
        {transcript || 'Your speech will appear here...'}
      </div>
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95 ${
          isRecording
            ? 'bg-gradient-to-br from-red-500 to-pink-600 shadow-xl shadow-red-500/50 animate-pulse'
            : 'bg-gradient-to-br from-blue-500 to-cyan-600 shadow-xl shadow-blue-500/50'
        } ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {isProcessing ? (
          <Loader2 className="w-12 h-12 text-white animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-12 h-12 text-white" />
        ) : (
          <Mic className="w-12 h-12 text-white" />
        )}

        {isRecording && (
          <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-sm font-medium text-red-500 animate-pulse">
            Recording...
          </span>
        )}
      </button>

      <div className="text-center">
        <p className="text-lg font-medium text-gray-700">
          {isProcessing
            ? 'Processing your request...'
            : isRecording
            ? 'Click to stop recording'
            : 'Click to start speaking'}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          {isRecording
            ? 'Tell me what to add to your calendar'
            : (localStorage.getItem('googleTokens') ? 'Try: "Schedule a meeting tomorrow at 3 PM"' : 'Connect Google Calendar to start')}
        </p>
      </div>
    </div>
  );
}
