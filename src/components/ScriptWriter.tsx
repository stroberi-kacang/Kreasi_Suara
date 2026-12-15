import React, { useRef } from 'react';
import {
  FileText,
  Copy,
  Trash2,
  Clock,
  Sparkles,
  Check,
  PlusCircle,
  FileCode,
} from 'lucide-react';
import { SCRIPT_PRESETS, type ScriptPreset } from '../data/personas.ts';

interface ScriptWriterProps {
  script: string;
  setScript: (val: string) => void;
  onApplyPreset?: (preset: ScriptPreset) => void;
  onClear: () => void;
}

export const ScriptWriter: React.FC<ScriptWriterProps> = ({
  script,
  setScript,
  onApplyPreset,
  onClear,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Statistics calculation
  const trimmed = script.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const charCount = script.length;
  // Standard Indonesian speech is ~130 to 150 words per minute
  const estimatedSeconds = Math.round((wordCount / 140) * 60);
  const estMins = Math.floor(estimatedSeconds / 60);
  const estSecs = estimatedSeconds % 60;
  const durationEstimate = `${estMins}m ${estSecs}s`;

  // Insert pause or SSML tag at cursor
  const handleInsertTag = (tag: string) => {
    const el = textareaRef.current;
    if (!el) {
      setScript(script + (script.endsWith(' ') ? '' : ' ') + tag + ' ');
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = script.substring(0, start);
    const after = script.substring(end);
    const insertText = (before.endsWith(' ') || before.length === 0 ? '' : ' ') + tag + ' ';
    const updated = before + insertText + after;
    setScript(updated);

    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + insertText.length;
    }, 0);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col h-full">
      {/* Header bar: Title, Preset Picker & Action Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80 mb-3.5">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Script Writer & Editor
          </h2>
        </div>

        {/* Script Preset Selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="script-preset-select" className="text-xs text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Preset Script:</span>
          </label>
          <select
            id="script-preset-select"
            onChange={(e) => {
              const selected = SCRIPT_PRESETS.find((p) => p.title === e.target.value);
              if (selected && onApplyPreset) {
                onApplyPreset(selected);
              }
            }}
            defaultValue=""
            className="bg-slate-900 border border-slate-700 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:border-amber-500 focus:outline-hidden cursor-pointer"
          >
            <option value="" disabled>Pilih Contoh Naskah...</option>
            {SCRIPT_PRESETS.map((preset) => (
              <option key={preset.title} value={preset.title}>
                {preset.category} — {preset.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Pause & Nuance Tags Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-3 bg-[#0A0F1B] p-2 rounded-lg border border-slate-800/60">
        <span className="text-[11px] font-medium text-slate-400 mr-1 flex items-center gap-1">
          <PlusCircle className="w-3 h-3 text-slate-400" />
          Sisipkan Jeda:
        </span>
        <button
          type="button"
          onClick={() => handleInsertTag('[jeda 0.5s]')}
          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded text-[11px] font-mono transition-colors border border-slate-700/60 cursor-pointer"
          title="Jeda koma / setengah detik"
        >
          + Jeda 0.5s
        </button>
        <button
          type="button"
          onClick={() => handleInsertTag('[jeda 1.0s]')}
          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded text-[11px] font-mono transition-colors border border-slate-700/60 cursor-pointer"
          title="Jeda titik / kalimat"
        >
          + Jeda 1.0s
        </button>
        <button
          type="button"
          onClick={() => handleInsertTag('[tarik napas]')}
          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded text-[11px] font-mono transition-colors border border-slate-700/60 cursor-pointer"
          title="Efek hembusan/tarikan napas alami podcast"
        >
          + Tarik Napas
        </button>
        <button
          type="button"
          onClick={() => handleInsertTag('[penekanan]')}
          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded text-[11px] font-mono transition-colors border border-slate-700/60 cursor-pointer"
          title="Penekanan intonasi kata penting"
        >
          + Emfasis
        </button>
      </div>

      {/* Direct Write-Down Textarea */}
      <div className="flex-1 relative min-h-[220px]">
        <textarea
          ref={textareaRef}
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Tuliskan naskah siaran bahasa Indonesia di sini, atau tempel teks dari dokumen... Anda juga dapat menggunakan tombol jeda di atas untuk menghasilkan ritme siaran yang presisi."
          className="w-full h-full min-h-[220px] bg-[#080C16] border border-slate-800 rounded-lg p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-600 focus:outline-hidden focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/30 resize-none font-sans"
        />
      </div>

      {/* Footer Meta & Editor Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 mt-3 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="font-mono tabular-nums text-slate-300 font-semibold">
            {wordCount} <span className="font-sans font-normal text-slate-400">kata</span>
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono tabular-nums text-slate-300 font-semibold">
            {charCount} <span className="font-sans font-normal text-slate-400">karakter</span>
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="flex items-center gap-1 font-mono tabular-nums text-amber-400">
            <Clock className="w-3.5 h-3.5" />
            <span>~{durationEstimate}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!script}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors border border-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!script}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-850 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 transition-colors border border-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
