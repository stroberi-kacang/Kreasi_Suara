import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, Radio } from 'lucide-react';
import { formatTime } from '../utils/audioUtils.ts';

interface AudioVisualizerProps {
  analyserNode: AnalyserNode | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPauseToggle: () => void;
  onSeek: (seconds: number) => void;
  onReplay: () => void;
  activePersonaColor?: string;
  isGenerating?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  analyserNode,
  isPlaying,
  currentTime,
  duration,
  onPlayPauseToggle,
  onSeek,
  onReplay,
  activePersonaColor = '#F59E0B',
  isGenerating = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vuLeftRef = useRef<HTMLDivElement | null>(null);
  const vuRightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const bufferLength = analyserNode ? analyserNode.frequencyBinCount : 32;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Draw studio grid background
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (analyserNode && isPlaying) {
        analyserNode.getByteFrequencyData(dataArray);

        // Calculate average volume for VU meter
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const vuPercent = Math.min(100, (avg / 140) * 100);

        if (vuLeftRef.current) {
          vuLeftRef.current.style.width = `${vuPercent}%`;
        }
        if (vuRightRef.current) {
          vuRightRef.current.style.width = `${Math.min(100, vuPercent * (0.92 + Math.random() * 0.16))}%`;
        }

        // Draw frequency bars
        const barCount = 36;
        const gap = 3;
        const barWidth = (width - gap * (barCount - 1)) / barCount;

        for (let i = 0; i < barCount; i++) {
          const dataIndex = Math.floor((i / barCount) * (bufferLength / 2));
          const val = dataArray[dataIndex] || 0;
          const barHeight = Math.max(4, (val / 255) * (height - 12));
          const x = i * (barWidth + gap);
          const y = height - barHeight;

          // Gradient for studio bars
          const gradient = ctx.createLinearGradient(0, height, 0, 0);
          gradient.addColorStop(0, `${activePersonaColor}55`);
          gradient.addColorStop(0.7, activePersonaColor);
          gradient.addColorStop(1, '#FFFFFF');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
          ctx.fill();
        }
      } else {
        // Idle state: subtle resting pulse or standby line
        if (vuLeftRef.current) vuLeftRef.current.style.width = '0%';
        if (vuRightRef.current) vuRightRef.current.style.width = '0%';

        const barCount = 36;
        const gap = 3;
        const barWidth = (width - gap * (barCount - 1)) / barCount;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';

        for (let i = 0; i < barCount; i++) {
          const x = i * (barWidth + gap);
          const restingHeight = isGenerating ? 4 + Math.sin(Date.now() / 150 + i) * 6 : 3;
          ctx.beginPath();
          ctx.roundRect(x, height - restingHeight, barWidth, restingHeight, [2, 2, 0, 0]);
          ctx.fill();
        }
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [analyserNode, isPlaying, activePersonaColor, isGenerating]);

  // Handle timeline seek
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(percent * duration);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-2xl relative overflow-hidden">
      {/* Top Monitor Bar: ON AIR & Track Meta */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
        <div className="flex items-center gap-3">
          {/* Studio ON AIR Lamp */}
          <div
            className={`flex items-center gap-2 px-2.5 py-1 rounded text-xs font-bold tracking-wider uppercase transition-all duration-300 ${
              isPlaying
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 glow-crimson animate-pulse'
                : 'bg-slate-800/40 text-slate-500 border border-slate-700/40'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'ON AIR' : 'STANDBY'}</span>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>24kHz Studio Output</span>
            <span aria-hidden="true">·</span>
            <span>PCM Lossless</span>
          </div>
        </div>

        {/* Tabular Numerals Timer */}
        <div className="font-mono tabular-nums text-sm font-semibold tracking-tight text-slate-200">
          <span className="text-amber-400">{formatTime(currentTime)}</span>
          <span className="text-slate-600 mx-1.5">/</span>
          <span className="text-slate-400">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Real-time Spectrum Canvas */}
      <div className="relative w-full h-28 bg-[#090D17] rounded-lg border border-slate-800/60 overflow-hidden mb-4">
        <canvas
          ref={canvasRef}
          width={720}
          height={112}
          className="w-full h-full block"
        />

        {isGenerating && (
          <div className="absolute inset-0 bg-[#090D17]/80 backdrop-blur-xs flex items-center justify-center gap-2 text-xs font-medium text-amber-400">
            <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span>Memproses Sintesis Audio SuaraStudio...</span>
          </div>
        )}
      </div>

      {/* Stereo LED VU Meters */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="w-4 shrink-0 font-bold text-slate-300">L</span>
          <div className="flex-1 h-2 bg-slate-900 rounded-xs overflow-hidden border border-slate-800 relative">
            <div
              ref={vuLeftRef}
              className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 transition-all duration-75"
              style={{ width: '0%' }}
            />
          </div>
          <span className="w-8 text-right text-slate-500">-24dB</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="w-4 shrink-0 font-bold text-slate-300">R</span>
          <div className="flex-1 h-2 bg-slate-900 rounded-xs overflow-hidden border border-slate-800 relative">
            <div
              ref={vuRightRef}
              className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 transition-all duration-75"
              style={{ width: '0%' }}
            />
          </div>
          <span className="w-8 text-right text-slate-500">0dB</span>
        </div>
      </div>

      {/* Scrubbable Audio Timeline */}
      <div
        onClick={handleTimelineClick}
        className="w-full h-2.5 bg-slate-800/80 hover:bg-slate-800 rounded-full cursor-pointer relative overflow-hidden transition-colors mb-4 group"
      >
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: activePersonaColor,
          }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{ left: `calc(${progressPercent}% - 7px)` }}
        />
      </div>

      {/* Studio Transport Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onPlayPauseToggle}
            disabled={duration <= 0}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
              duration <= 0
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : isPlaying
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md'
                : 'bg-white text-slate-950 hover:bg-slate-200 shadow-md'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Jeda (Pause)</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Putar (Play)</span>
              </>
            )}
          </button>

          <button
            onClick={onReplay}
            disabled={duration <= 0}
            title="Mulai Ulang dari Awal"
            className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-lg transition-colors border border-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Volume2 className="w-4 h-4 text-slate-500" />
          <span className="font-mono text-[11px]">Stereo Monitoring Active</span>
        </div>
      </div>
    </div>
  );
};
