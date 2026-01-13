import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  status: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ status }) => {
  return (
    <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-6">
        <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="text-cyan-500 animate-pulse" size={24} />
        </div>
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Analyzing Scene</h2>
      <p className="text-cyan-300 animate-pulse">{status}</p>
    </div>
  );
};

export default LoadingOverlay;
