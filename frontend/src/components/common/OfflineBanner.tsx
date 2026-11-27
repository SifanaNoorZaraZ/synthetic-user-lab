import React from 'react';
import { AlertCircle, Server, RefreshCw } from 'lucide-react';
import { useLab } from '../../context/LabContext';

export const OfflineBanner: React.FC = () => {
  const { status, refreshAllData, refreshing } = useLab();

  if (status.online) return null;

  return (
    <div className="mb-6 rounded-2xl border border-wine-600/40 bg-burgundy-950/80 p-5 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-luxury">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-wine-500/20 text-rose-300 border border-wine-500/30 shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-serif font-bold text-ivory-50">FastAPI Backend Unreachable</h4>
          <p className="text-xs text-ivory-300/75 mt-0.5 font-sans">
            Could not connect to <code className="font-mono bg-espresso-950 px-1.5 py-0.5 rounded text-gold-300">http://127.0.0.1:8000</code>.
            Start the server via <code className="font-mono bg-espresso-950 px-1.5 py-0.5 rounded text-gold-300">.\start_platform.bat</code>.
          </p>
        </div>
      </div>
      <button
        onClick={refreshAllData}
        disabled={refreshing}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-500/20 hover:bg-gold-500/30 border border-gold-500/30 text-gold-300 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
        <span>Retry Ping</span>
      </button>
    </div>
  );
};
