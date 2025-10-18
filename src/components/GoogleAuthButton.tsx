import { LogIn, LogOut, Calendar } from 'lucide-react';

interface GoogleAuthButtonProps {
  isAuthenticated: boolean;
  onAuth: () => void;
  onLogout: () => void;
}

export default function GoogleAuthButton({ isAuthenticated, onAuth, onLogout }: GoogleAuthButtonProps) {
  return (
    <div className="flex items-center gap-4">
      {isAuthenticated ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
            <Calendar className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">Connected</span>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Disconnect</span>
          </button>
        </div>
      ) : (
        <button
          onClick={onAuth}
          className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-gray-300 rounded-xl hover:border-blue-500 hover:shadow-lg transition-all duration-300 group"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            <LogIn className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <div className="font-semibold text-gray-800">Connect Calendar</div>
            <div className="text-xs text-gray-500">Sign in with Google</div>
          </div>
        </button>
      )}
    </div>
  );
}
