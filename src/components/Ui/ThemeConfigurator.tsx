"use client";

import { useState, useEffect, useRef } from "react";

interface ThemeConfiguratorProps {
  activeColor: string;
  setActiveColor: (hex: string) => void;
  colors: { name: string; hex: string }[];
}

const AUDIO_TRACKS = [
  {
    id: "default",
    name: "Default",
    genre: "LO-FI / CHILL",
    url: "https://archive.org/download/loyalty-freak-music-lofi-ambient-songs/Loyalty%20Freak%20Music%20-%20LOFI%20AMBIENT%20SONGS%20%21%20-%2003%20Lack%20of%20Color%20-%20Aeroplane.mp3",
  },
  {
    id: "minimalism",
    name: "Digital Minimalism",
    genre: "AMBIENT / ELECTRONIC",
    url: "https://archive.org/download/MINIMALAMBIENTBOUNCE/Loyalty%20Freak%20Music%20-%20MINIMAL%20AMBIENT%20BOUNCE%20-%2003%20Old%20Key.mp3",
  },
];

export default function ThemeConfigurator({
  activeColor,
  setActiveColor,
  colors,
}: ThemeConfiguratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState(AUDIO_TRACKS[1].id);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(AUDIO_TRACKS[1].url);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.4;
    audioRef.current.preload = "none";

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleSelectTrack = (trackId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const track = AUDIO_TRACKS.find(t => t.id === trackId);
    if (!track) return;
    if (!audioRef.current) return;

    setAudioError("");
    if (currentTrackId !== trackId) {
      audioRef.current.pause();
      audioRef.current.src = track.url;
      audioRef.current.load();
      setCurrentTrackId(trackId);
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        setIsPlaying(false);
        setAudioError(err instanceof Error ? `Audio playback failed: ${err.message}` : "Audio playback failed.");
      });
    } else {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch((err) => {
          setAudioError(err instanceof Error ? `Audio playback failed: ${err.message}` : "Audio playback failed.");
        });
      }
    }
  };

  const toggleMasterPower = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        setAudioError(err instanceof Error ? `Audio playback failed: ${err.message}` : "Audio playback failed.");
      });
    }
  };

  return (
    <>
    <div className="fixed top-1/2 -translate-y-1/2 right-0 z-[99999] pointer-events-auto flex flex-col items-end">
      {/* Animated Gear Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded flex items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer hover:scale-105 z-[99999] pointer-events-auto"
        style={{ backgroundColor: activeColor }}
        title="Toggle Global Config"
      >
        <svg 
          className={`w-4 h-4 text-slate-950 transition-transform duration-500 ${isOpen ? "rotate-90" : "hover:rotate-45"}`}
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.2" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" 
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </div>
    {/* Sliding Config Panel Drawer */}
      <div className={`fixed top-[calc(50%-150px)] -translate-y-1/2 right-0 w-80 max-h-[85vh] overflow-y-auto bg-[#0d1117]/95 border border-slate-800 p-6 rounded-2xl backdrop-blur-md shadow-2xl text-white transition-all duration-300 origin-right z-[999] pointer-events-auto ${
        isOpen ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" : "opacity-0 scale-95 -translate-x-2 pointer-events-none"
      }`}>
        <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 block">System</span>
            <h3 className="text-xs font-bold tracking-wider text-slate-300">GLOBAL CONFIG</h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
            Close
          </span>
        </div>

        {/* [01] Core Theme Color Swatches */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[11px] font-mono text-slate-400">Theme Switch</span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {colors.map((item) => (
              <button
                key={item.hex}
                type="button"
                onClick={() => setActiveColor(item.hex)}
                className={`w-4 h-4 rounded-full transition-all duration-300 flex items-center justify-center cursor-pointer ${
                  activeColor === item.hex ? "ring-2 ring-offset-2 ring-offset-slate-950 scale-110" : "opacity-60 hover:opacity-100"
                }`}
                style={{ backgroundColor: item.hex }}
                title={item.name}
              />
            ))}
          </div>
        </div>

        {/* Interactive audio player */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[11px] font-mono text-slate-400">AUDIO PLAYER</span>
            <button 
              type="button"
              onClick={toggleMasterPower}
              className={`text-[10px] font-mono px-3 py-1 rounded transition-colors cursor-pointer ${
                isPlaying ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {isPlaying ? "ON" : "OFF"}
            </button>
          </div>

          {audioError && (
            <p className="mb-3 text-xs text-red-300" role="alert">
              {audioError}
            </p>
          )}

          <div className="space-y-2">
            {AUDIO_TRACKS.map((track) => {
              const isActive = currentTrackId === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={(e) => handleSelectTrack(track.id, e)}
                  className={`w-full text-left p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isActive && isPlaying
                      ? "bg-slate-900 border-emerald-500/50 shadow-lg" 
                      : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className={`text-xs font-bold ${isActive && isPlaying ? "text-emerald-400" : "text-slate-200"}`}>
                      {track.name}
                    </div>
                    <div className="text-[10px] text-slate-400">{track.genre}</div>
                  </div>

                  {/* Animated Equalizer Wave when playing */}
                  {isActive && isPlaying && (
                    <div className="flex items-end gap-0.5 h-3">
                      <span className="w-0.5 bg-emerald-400 animate-pulse h-full"></span>
                      <span className="w-0.5 bg-emerald-400 animate-pulse h-2 delay-75"></span>
                      <span className="w-0.5 bg-emerald-400 animate-pulse h-2.5 delay-150"></span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </>
  );
}