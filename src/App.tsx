import { useEffect, useState } from 'react';
import VoiceRecorder from './components/VoiceRecorder';
import ResponseDisplay from './components/ResponseDisplay';
import GoogleAuthButton from './components/GoogleAuthButton';
import { Bot, Sparkles } from 'lucide-react';
import TodayEventsPanel from './components/TodayEventsPanel';

function App() {
  const [responseData, setResponseData] = useState<any>(null);
  const [userTokens, setUserTokens] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load tokens from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('googleTokens');
    if (stored) {
      try {
        const tokens = JSON.parse(stored);
        setUserTokens(tokens);
        setIsAuthenticated(true);
        // Fetch events immediately
        fetch('http://localhost:3001/api/voice/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tokens })
        })
          .then(r => r.json())
          .then(d => setResponseData({ responseText: 'Calendar connected successfully!', calendarData: d.calendarData }))
          .catch(() => {});
      } catch {}
    }
  }, []);

  // Listen for tokens from auth popup
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data: any = event.data;
      if (data && data.type === 'GOOGLE_AUTH' && data.tokens) {
        localStorage.setItem('googleTokens', JSON.stringify(data.tokens));
        setUserTokens(data.tokens);
        setIsAuthenticated(true);
        // Fetch events on connect
        fetch('http://localhost:3001/api/voice/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tokens: data.tokens })
        })
          .then(r => r.json())
          .then(d => setResponseData({ responseText: 'Calendar connected successfully!', calendarData: d.calendarData }))
          .catch(err => console.error('Fetch events failed', err));
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    if (responseData && responseData.responseText) {
      const rv = (window as any).responsiveVoice;
      if (rv && typeof rv.speak === 'function') {
        rv.cancel?.();
        rv.speak(responseData.responseText, 'UK English Female');
      }
    }
  }, [responseData]);

  const handleAuth = () => {
    window.open('http://localhost:3001/api/auth/google', '_blank');
  };

  const handleLogout = () => {
    setUserTokens(null);
    setIsAuthenticated(false);
    localStorage.removeItem('googleTokens');
  };

  const handleTranscription = (data: any) => {
    setResponseData(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      <div className="relative z-10">
        <header className="fixed top-0 inset-x-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-xl shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                <Bot className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  AI Calendar Voice Bot
                </h1>
                <p className="text-sm text-gray-600">Manage your calendar with voice commands</p>
              </div>
            </div>
            <GoogleAuthButton
              isAuthenticated={isAuthenticated}
              onAuth={handleAuth}
              onLogout={handleLogout}
            />
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 pt-28 pb-12">
          {/* Intro */}
          <div className="text-center mb-12">
          
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Speak to Your Calendar
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Use natural voice commands to create events, check your schedule, and manage your calendar effortlessly
            </p>
          </div>

          {/* Feature tiles (Top) */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <span className="text-2xl">🎤</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Voice Commands</h3>
              <p className="text-gray-600 text-sm">
                Simply speak naturally to create events or check your schedule
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200">
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-4">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Understanding</h3>
              <p className="text-gray-600 text-sm">
                Powered by Gemini AI to understand your intent and extract details
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <span className="text-2xl">📅</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Calendar Sync</h3>
              <p className="text-gray-600 text-sm">
                Seamlessly integrated with Google Calendar for real-time updates
              </p>
            </div>
          </div>

          {/* Today section (Second) */}
          <div className="mt-12">
            <TodayEventsPanel events={(responseData?.calendarData?.events || []).filter((e:any)=>{
              try {
                const today = new Date();
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth()+1).padStart(2,'0');
                const dd = String(today.getDate()).padStart(2,'0');
                const todayStr = `${yyyy}-${mm}-${dd}`;
                const start = e.start as string;
                if (!start) return false;
                // If all-day event: start like 'YYYY-MM-DD'
                if (/^\d{4}-\d{2}-\d{2}$/.test(start)) {
                  return start === todayStr;
                }
                // If dateTime: convert to local date string 'YYYY-MM-DD'
                const d = new Date(start);
                const ly = d.getFullYear();
                const lm = String(d.getMonth()+1).padStart(2,'0');
                const ld = String(d.getDate()).padStart(2,'0');
                const startLocal = `${ly}-${lm}-${ld}`;
                return startLocal === todayStr;
              } catch { return false; }
            })} />
          </div>

          {/* Upcoming Events removed per request */}

          {/* Recorder (Last) */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-12 mt-12">
            <VoiceRecorder onTranscription={handleTranscription} userTokens={userTokens} />
          </div>

          {/* Audio playback handled client-side by ResponsiveVoice */}

          {responseData && <ResponseDisplay data={responseData} />}
        </main>

        <footer className="border-t border-gray-200 bg-white/60 backdrop-blur-sm mt-20">
          <div className="max-w-7xl mx-auto px-6 py-8 text-center">
            <p className="text-gray-600">
               Designed & Developed by Rajit Chaudhary

            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
