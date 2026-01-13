import React, { useEffect, useState, useRef } from 'react';
import { LandmarkData } from '../types';
import { playPCMAudio } from '../utils/audioUtils';
import { Volume2, VolumeX, ArrowLeft, ExternalLink, MapPin, Globe } from 'lucide-react';

interface ResultViewProps {
  data: LandmarkData;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ data, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  
  // Initialize audio context on mount
  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    return () => {
      ctx.close();
    };
  }, []);

  const handlePlayAudio = async () => {
    if (!data.audioBase64 || !audioContext) return;
    
    // Resume context if suspended (browser policy)
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    
    setIsPlaying(true);
    try {
      await playPCMAudio(data.audioBase64, audioContext);
      // Rough estimation of duration or just reset playing state after a delay?
      // Since we don't have exact duration easily from the buffer source without keeping ref,
      // we'll just leave the icon active or toggle it off after a while. 
      // For a better UX, playPCMAudio could return the source node to track 'ended'.
      // For this demo, let's just let it play.
    } catch (e) {
      console.error("Audio playback failed", e);
      setIsPlaying(false);
    }
  };

  // Auto-play attempt on mount
  useEffect(() => {
    if (data.audioBase64 && audioContext) {
        // Many browsers block autoplay. We try, but handle failure silently.
        const attemptPlay = async () => {
             if (audioContext.state === 'suspended') {
                 // User interaction needed usually, so this might fail until clicked
             } else {
                 handlePlayAudio();
             }
        };
        attemptPlay();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.audioBase64, audioContext]);

  return (
    <div className="relative h-full w-full bg-black flex flex-col">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`data:image/jpeg;base64,${data.image}`} 
          alt={data.name} 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      {/* Header / Back */}
      <div className="relative z-10 p-4">
        <button 
          onClick={onReset}
          className="p-2 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 transition"
        >
          <ArrowLeft size={24} />
        </button>
      </div>

      {/* Main Content Card (Bottom Sheet style) */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-white/10 backdrop-blur-xl border-t border-white/20 rounded-t-3xl p-6 pb-10 flex flex-col max-h-[70vh] overflow-y-auto">
        
        <div className="w-12 h-1 bg-white/30 rounded-full mx-auto mb-6" />

        {/* Title Section */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 mb-1">
                <MapPin size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Identified Landmark</span>
            </div>
            <h1 className="text-3xl font-bold text-white leading-tight">{data.name}</h1>
          </div>
          
          <button 
            onClick={handlePlayAudio}
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isPlaying ? 'bg-cyan-500 text-black animate-pulse' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            {isPlaying ? <Volume2 size={24} /> : <Volume2 size={24} />}
          </button>
        </div>

        {/* Visual Description (Short) */}
        <p className="text-white/60 text-sm mb-6 italic border-l-2 border-cyan-500/50 pl-3">
            {data.description}
        </p>

        {/* History Content */}
        <div className="prose prose-invert prose-sm max-w-none mb-8">
            <p className="text-lg leading-relaxed text-gray-100">
                {data.historyText}
            </p>
        </div>

        {/* Search Grounding Sources */}
        {data.sources && data.sources.length > 0 && (
          <div className="mt-auto pt-6 border-t border-white/10">
            <h3 className="text-xs font-bold text-white/50 uppercase mb-3 flex items-center gap-2">
                <Globe size={12} />
                Sources
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.sources.map((source, idx) => (
                source.web ? (
                    <a 
                    key={idx}
                    href={source.web.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-cyan-300 transition border border-white/5"
                    >
                    <span>{source.web.title}</span>
                    <ExternalLink size={10} />
                    </a>
                ) : null
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultView;
