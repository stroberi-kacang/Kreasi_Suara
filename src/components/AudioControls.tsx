import React from 'react';
import { Sliders, Gauge, Music, Volume2, Play, Square, Wifi, WifiOff, Download, Sparkles } from 'lucide-react';

interface AudioControlsProps {
  speed: number;
  setSpeed: (val: number) => void;
  pitch: number;
  setPitch: (val: number) => void;
  volume: number;
  setVolume: (val: number) => void;
  engineMode: 'gemini' | 'offline';
  setEngineMode: (mode: 'gemini' | 'offline') => void;
  onlineStatus: boolean;
  isPlaying: boolean;
  isGenerating: boolean;
  onSynthesizeAndPlay: () => void;
  onStop: () => void;
  onOpenExport: () => void;
  hasAudio: boolean;
}

export const AudioControls: React.FC<AudioControlsProps> = ({
  speed,
  setSpeed,
  pitch,
  setPitch,
  volume,
  setVolume,
  engineMode,
  setEngineMode,
  onlineStatus,
  isPlaying,
  isGenerating,
  onSynthesizeAndPlay,
  onStop,
  onOpenExport,
  hasAudio,
}) => {
  const formatPitch = (p: number) => {
    if (p === 0) return '0 st (Normal)';
    return p > 0 ? `+${p} st` : `${p} st`;
  };

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Pengaturan Akustik & Mesin
          </h2>
        </div>

        {/* Engine Toggle: Online Gemini vs Offline Web Speech */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setEngineMode('gemini')}
            disabled={!onlineStatus}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              engineMode === 'gemini'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Studio AI</span>
          </button>

          <button
            type="button"
            onClick={() => setEngineMode('offline')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              engineMode === 'offline'
                ? 'bg-cyan-500 text-slate-950 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {onlineStatus ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3 text-rose-400" />}
            <span>Lokal Offline</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Speed Adjustment Slider */}
        <div className="space-y-2 bg-[#090D17] p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label htmlFor="speed-slider" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              <span>Kecepatan Bicara (Speed)</span>
            </label>
            <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
              {speed.toFixed(2)}x
            </span>
          </div>

          <input
            id="speed-slider"
            type="range"
            min="0.5"
            max="2.0"
            step="0.05"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
          />

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
            <button
              type="button"
              onClick={() => setSpeed(0.8)}
              className="hover:text-amber-400 cursor-pointer"
            >
              0.8x Lambat
            </button>
            <button
              type="button"
              onClick={() => setSpeed(1.0)}
              className="text-slate-300 hover:text-amber-400 font-semibold cursor-pointer"
            >
              1.0x Normal
            </button>
            <button
              type="button"
              onClick={() => setSpeed(1.25)}
              className="hover:text-amber-400 cursor-pointer"
            >
              1.25x Cepat
            </button>
            <button
              type="button"
              onClick={() => setSpeed(1.5)}
              className="hover:text-amber-400 cursor-pointer"
            >
              1.5x Kilat
            </button>
          </div>
        </div>

        {/* Pitch Adjustment Slider */}
        <div className="space-y-2 bg-[#090D17] p-3.5 rounded-lg border border-slate-800/80">
          <div className="flex items-center justify-between">
            <label htmlFor="pitch-slider" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer">
              <Music className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tinggi Nada (Pitch)</span>
            </label>
            <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums">
              {formatPitch(pitch)}
            </span>
          </div>

          <input
            id="pitch-slider"
            type="range"
            min="-12"
            max="12"
            step="1"
            value={pitch}
            onChange={(e) => setPitch(parseInt(e.target.value, 10))}
            className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
          />

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
            <button
              type="button"
              onClick={() => setPitch(-6)}
              className="hover:text-cyan-400 cursor-pointer"
            >
              -6 Bariton
            </button>
            <button
              type="button"
              onClick={() => setPitch(0)}
              className="text-slate-300 hover:text-cyan-400 font-semibold cursor-pointer"
            >
              0 Normal
            </button>
            <button
              type="button"
              onClick={() => setPitch(4)}
              className="hover:text-cyan-400 cursor-pointer"
            >
              +4 Sopran
            </button>
          </div>
        </div>
      </div>

      {/* Volume slider and Main Synthesis Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <label htmlFor="volume-slider" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">Volume:</span>
          </label>
          <input
            id="volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-24 accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
          />
          <span className="font-mono text-xs text-slate-400 tabular-nums w-8">
            {Math.round(volume * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {isPlaying && (
            <button
              type="button"
              onClick={onStop}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-bold border border-rose-600/40 transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Hentikan</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSynthesizeAndPlay}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold tracking-wider uppercase shadow-lg shadow-amber-500/20 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGenerating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Sintesis & Putar Audio</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            disabled={!hasAudio}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            title="Ekspor berkas audio WAV lossless"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ekspor WAV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
