import React from 'react';
import { History, Play, Pause, Download, ArrowUpRight, Sparkles, Wifi } from 'lucide-react';
import type { GeneratedTrack } from '../hooks/useStudioAudio.ts';
import { formatTime, downloadBlob } from '../utils/audioUtils.ts';

interface SessionHistoryProps {
  history: GeneratedTrack[];
  onPlayTrack: (track: GeneratedTrack) => void;
  onLoadScript: (text: string) => void;
  isPlaying: boolean;
  currentTrackId?: string;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({
  history,
  onPlayTrack,
  onLoadScript,
  isPlaying,
  currentTrackId,
}) => {
  if (history.length === 0) {
    return (
      <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl text-center">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80 mb-4 justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Riwayat Sesi Siaran
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">0 rekaman</span>
        </div>
        <div className="py-8 text-center text-slate-400 text-xs">
          <History className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
          <p>Belum ada audio yang dihasilkan dalam sesi ini.</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Ketik naskah di editor atau unggah dokumen lalu klik &apos;Sintesis &amp; Putar Audio&apos;.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Riwayat Sesi Siaran
          </h2>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">{history.length} rekaman tersimpan</span>
      </div>

      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {history.map((track) => {
          const isCurrentActive = currentTrackId === track.id && isPlaying;
          return (
            <div
              key={track.id}
              className={`p-3 rounded-lg border transition-all duration-150 flex items-center justify-between gap-3 ${
                isCurrentActive
                  ? 'bg-amber-950/20 border-amber-500/60'
                  : 'bg-[#090D17] border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {track.title}
                  </span>
                  <span className="text-[10px] font-mono text-amber-400/90 shrink-0">
                    {track.persona} · {track.voice}
                  </span>
                  {track.engine === 'gemini' ? (
                    <span className="text-[9px] font-mono px-1 py-0.2 bg-amber-500/10 text-amber-300 rounded shrink-0 flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> AI
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono px-1 py-0.2 bg-cyan-500/10 text-cyan-300 rounded shrink-0 flex items-center gap-0.5">
                      <Wifi className="w-2.5 h-2.5" /> Offline
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <span>{formatTime(track.duration, false)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Speed {track.speed.toFixed(2)}x</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(track.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className={`p-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrentActive
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                  title={isCurrentActive ? 'Jeda' : 'Putar rekaman ini'}
                >
                  {isCurrentActive ? (
                    <Pause className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                </button>

                {track.audioBlob && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(track.audioBlob!, `${track.title.replace(/\s+/g, '_')}.wav`)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Unduh WAV"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onLoadScript(track.text)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                  title="Muat teks kembali ke Editor"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
