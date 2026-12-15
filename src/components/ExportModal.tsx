import React, { useState } from 'react';
import { X, Download, FileAudio, Check, Share2 } from 'lucide-react';
import { downloadBlob, renderProcessedAudio, audioBufferToWav, formatTime } from '../utils/audioUtils.ts';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBuffer: AudioBuffer | null;
  speed: number;
  pitch: number;
  volume: number;
  personaName: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  currentBuffer,
  speed,
  pitch,
  volume,
  personaName,
}) => {
  const [filename, setFilename] = useState<string>(
    `SuaraStudio_${personaName.replace(/\s+/g, '_')}_${Date.now().toString().slice(-6)}.wav`
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !currentBuffer) return null;

  const calculatedDuration = currentBuffer.duration / Math.max(0.25, speed);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      // Render buffer with exact pitch, speed, and volume applied
      const processedBuffer = await renderProcessedAudio(currentBuffer, speed, pitch, volume);
      const wavBlob = audioBufferToWav(processedBuffer);
      downloadBlob(wavBlob, filename.endsWith('.wav') ? filename : `${filename}.wav`);
      onClose();
    } catch (err) {
      console.error('Error rendering export audio:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyAudioUrl = async () => {
    try {
      const processedBuffer = await renderProcessedAudio(currentBuffer, speed, pitch, volume);
      const wavBlob = audioBufferToWav(processedBuffer);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        navigator.clipboard.writeText(base64data);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      };
      reader.readAsDataURL(wavBlob);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#0D1322] border border-slate-700 rounded-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <FileAudio className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Ekspor Berkas Audio</h2>
            <p className="text-xs text-slate-400">Unduh audio master berkualitas siaran</p>
          </div>
        </div>

        {/* File Details Box */}
        <div className="bg-[#090D17] border border-slate-800 rounded-xl p-4 mb-5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Format Ekspor:</span>
            <span className="font-mono font-semibold text-slate-200">Lossless WAV (RIFF)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Sample Rate:</span>
            <span className="font-mono text-slate-200">{currentBuffer.sampleRate} Hz · 16-Bit PCM</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Durasi Terhitung:</span>
            <span className="font-mono text-amber-400 font-semibold">{formatTime(calculatedDuration)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Pengaturan Efek:</span>
            <span className="font-mono text-cyan-400">
              Speed {speed.toFixed(2)}x · Pitch {pitch >= 0 ? `+${pitch}` : pitch}st
            </span>
          </div>
        </div>

        {/* Filename Input */}
        <div className="mb-6">
          <label htmlFor="filename-input" className="block text-xs font-semibold text-slate-300 mb-2">
            Nama Berkas:
          </label>
          <input
            id="filename-input"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-hidden focus:border-amber-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopyAudioUrl}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Data URL Tersalin</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Salin Data URL</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {isExporting ? (
              <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Unduh WAV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
