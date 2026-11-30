import React from 'react';
import { AlertCircle, Server, RefreshCw } from 'lucide-react';
import { useLab } from '../../context/LabContext';

export const OfflineBanner: React.FC = () => {
  const { status, refreshAllData, refreshing } = useLab();

  if (status.online) return null;

  return (
    <div className="mb-6 rounded-2xl border border-[#713B48]/50 bg-[#34231F] p-5 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-[#713B48]/30 text-[#E29CA9] border border-[#713B48]/50 shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-serif font-bold text-[#F5EBDD]">FastAPI Backend Unreachable</h4>
          <p className="text-xs text-[#C6B8AA] mt-0.5 font-sans">
            Could not connect to <code className="font-mono bg-[#211511] px-1.5 py-0.5 rounded text-[#D6B477] border border-[#543D34]/60">http://127.0.0.1:8000</code>.
            Start the server via <code className="font-mono bg-[#211511] px-1.5 py-0.5 rounded text-[#D6B477] border border-[#543D34]/60">.\start_platform.bat</code>.
          </p>
        </div>
      </div>
      <button
        onClick={refreshAllData}
        disabled={refreshing}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#713B48] hover:bg-[#8C4B5A] border border-[#D6B477]/30 text-[#F5EBDD] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0 shadow-sm"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
        <span>Retry Ping</span>
      </button>
    </div>
  );
};
