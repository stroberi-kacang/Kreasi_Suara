/**
 * SuaraStudio ID — Professional Indonesian Text-to-Speech Studio
 * High-fidelity broadcast personas: TV News Anchor, FM Radio Announcer, Podcast Host, Jakarta Gaul
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Mic2,
  Radio,
  Sliders,
  Sparkles,
  Wifi,
  WifiOff,
  Download,
  AlertTriangle,
  HelpCircle,
  Volume2,
} from 'lucide-react';

import { useStudioAudio, type GeneratedTrack } from './hooks/useStudioAudio.ts';
import { PERSONAS, SCRIPT_PRESETS, type BroadcastPersona, type ScriptPreset } from './data/personas.ts';
import { AudioVisualizer } from './components/AudioVisualizer.tsx';
import { ScriptWriter } from './components/ScriptWriter.tsx';
import { DocumentDropzone } from './components/DocumentDropzone.tsx';
import { PersonaSelector } from './components/PersonaSelector.tsx';
import { AudioControls } from './components/AudioControls.tsx';
import { ExportModal } from './components/ExportModal.tsx';
import { SessionHistory } from './components/SessionHistory.tsx';

const STORAGE_KEY = 'suarastudio_draft_text';

export default function App() {
  const [script, setScript] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved.trim().length > 0) return saved;
    }
    return SCRIPT_PRESETS[0].text;
  });

  const [selectedPersona, setSelectedPersona] = useState<'radio' | 'news' | 'podcast' | 'gaul'>('news');
  const [selectedVoice, setSelectedVoice] = useState<'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'>('Charon');
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1.0);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [activeTrackId, setActiveTrackId] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    isPlaying,
    isGenerating,
    currentTime,
    duration,
    currentBuffer,
    history,
    engineMode,
    setEngineMode,
    onlineStatus,
    errorNotice,
    setErrorNotice,
    analyserNode,
    playBuffer,
    stopPlayback,
    synthesizeSpeech,
  } = useStudioAudio();

  // Auto-save script draft to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, script);
    }
  }, [script]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  // When persona changes, update default voice and recommended acoustic parameters
  const handleSelectPersona = (id: 'radio' | 'news' | 'podcast' | 'gaul') => {
    setSelectedPersona(id);
    const target = PERSONAS.find((p) => p.id === id);
    if (target) {
      setSelectedVoice(target.defaultVoice);
      setSpeed(target.sampleAudioSpeed);
      setPitch(target.sampleAudioPitch);
    }
  };

  // Main synthesis action
  const handleSynthesize = async () => {
    if (!script.trim()) {
      showToast('Naskah belum diisi. Silakan tulis atau pilih naskah contoh.');
      return;
    }
    const track = await synthesizeSpeech(
      script,
      selectedPersona,
      selectedVoice,
      speed,
      pitch,
      volume,
      engineMode === 'offline'
    );
    if (track) {
      setActiveTrackId(track.id);
      showToast(`Audio selesai disintesis dengan persona ${track.persona}!`);
    }
  };

  // Preview sample script for persona
  const handlePreviewSample = async (persona: BroadcastPersona) => {
    handleSelectPersona(persona.id);
    setScript(persona.sampleScript);
    const track = await synthesizeSpeech(
      persona.sampleScript,
      persona.id,
      persona.defaultVoice,
      persona.sampleAudioSpeed,
      persona.sampleAudioPitch,
      volume,
      engineMode === 'offline'
    );
    if (track) {
      setActiveTrackId(track.id);
    }
  };

  // Apply script preset
  const handleApplyPreset = (preset: ScriptPreset) => {
    setScript(preset.text);
    handleSelectPersona(preset.personaId);
    showToast(`Naskah preset "${preset.title}" berhasil dimuat.`);
  };

  // Text extracted from drag-and-drop
  const handleTextExtracted = (extracted: string, filename: string) => {
    setScript(extracted);
    showToast(`Teks berhasil diekstrak dari ${filename}.`);
  };

  // Play track from history
  const handlePlayHistoryTrack = (track: GeneratedTrack) => {
    if (activeTrackId === track.id && isPlaying) {
      stopPlayback();
    } else if (track.audioBuffer) {
      setActiveTrackId(track.id);
      playBuffer(track.audioBuffer, 0, track.speed, track.pitch, volume);
    }
  };

  // Seek timeline
  const handleSeek = (newTime: number) => {
    if (currentBuffer) {
      playBuffer(currentBuffer, newTime, speed, pitch, volume);
    }
  };

  // Replay from start
  const handleReplay = () => {
    if (currentBuffer) {
      playBuffer(currentBuffer, 0, speed, pitch, volume);
    }
  };

  const currentPersonaObj = PERSONAS.find((p) => p.id === selectedPersona) || PERSONAS[0];

  return (
    <div className="min-h-screen bg-[#080C14] text-slate-100 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-300">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#090D17]/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex flex-col whitespace-nowrap shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-md">
                <Mic2 className="w-4 h-4" />
              </div>
              <a href="/" className="text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                <span>SuaraStudio</span>
                <span className="text-amber-400 font-mono text-xs px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                  ID
                </span>
              </a>
            </div>
            <p className="text-[11px] text-slate-400 leading-none mt-1.5">
              Created by. Apri Setiawan, 2026
            </p>
          </div>

          {/* Zone 2: 4-5 clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-400">
            <a href="#editor-section" className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              Script Editor
            </a>
            <a href="#persona-section" className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              Persona Siaran
            </a>
            <a href="#monitor-section" className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              Studio Monitor
            </a>
            <a href="#controls-section" className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              Kontrol Akustik
            </a>
            <a href="#history-section" className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              Riwayat Sesi
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400 mr-1">
              {onlineStatus ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Wifi className="w-3 h-3" /> Online
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-400">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>

            <button
              onClick={() => setIsExportOpen(true)}
              disabled={!currentBuffer}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Audio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Offline Alert Banner if offline */}
      {!onlineStatus && (
        <div className="bg-amber-950/40 border-b border-amber-700/50 px-4 py-2 text-center text-xs text-amber-300 flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <span>
            Mode Offline Aktif — Sintesis audio berjalan langsung di browser tanpa sambungan internet.
          </span>
        </div>
      )}

      {/* Error Notice */}
      {errorNotice && (
        <div className="bg-rose-950/40 border-b border-rose-800/50 px-4 py-2 text-center text-xs text-rose-300 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{errorNotice}</span>
          <button
            onClick={() => setErrorNotice(null)}
            className="ml-3 text-[11px] underline text-rose-200 hover:text-white cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/50 text-slate-100 text-xs py-2.5 px-4 rounded-xl shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Studio Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Studio Hero Kicker & Status */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-800/60">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
              <span>Studio Text-to-Speech Bahasa Indonesia</span>
              <span aria-hidden="true">·</span>
              <span>24kHz Studio RIFF WAV</span>
              <span aria-hidden="true">·</span>
              <span>Dual-Engine Gemini & Web Speech</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
              Transformasi Naskah ke Suara Siaran Alami
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Persona Aktif</p>
              <p className="text-xs font-semibold text-amber-400">{currentPersonaObj.name}</p>
            </div>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${currentPersonaObj.accentColor}15`,
                borderColor: `${currentPersonaObj.accentColor}40`,
                color: currentPersonaObj.accentColor,
              }}
            >
              <Radio className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 2-Column Responsive Broadcast Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (Span 6): Script Writing & Drag-and-Drop Ingestion */}
          <div className="lg:col-span-6 space-y-6" id="editor-section">
            <ScriptWriter
              script={script}
              setScript={setScript}
              onApplyPreset={handleApplyPreset}
              onClear={() => setScript('')}
            />

            <DocumentDropzone onTextExtracted={handleTextExtracted} />
          </div>

          {/* Right Column (Span 6): Studio Visualizer, Personas, Acoustic Controls, History */}
          <div className="lg:col-span-6 space-y-6">
            {/* Studio Monitor & Waveform */}
            <div id="monitor-section">
              <AudioVisualizer
                analyserNode={analyserNode}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                onPlayPauseToggle={() => {
                  if (isPlaying) {
                    stopPlayback();
                  } else if (currentBuffer) {
                    playBuffer(currentBuffer, currentTime, speed, pitch, volume);
                  } else {
                    handleSynthesize();
                  }
                }}
                onSeek={handleSeek}
                onReplay={handleReplay}
                activePersonaColor={currentPersonaObj.accentColor}
                isGenerating={isGenerating}
              />
            </div>

            {/* Persona & Voice Timbre Selection */}
            <div id="persona-section">
              <PersonaSelector
                selectedPersona={selectedPersona}
                onSelectPersona={handleSelectPersona}
                selectedVoice={selectedVoice}
                onSelectVoice={setSelectedVoice}
                onPreviewSample={handlePreviewSample}
                isGenerating={isGenerating}
              />
            </div>

            {/* Acoustic Sliders & DSP Controls */}
            <div id="controls-section">
              <AudioControls
                speed={speed}
                setSpeed={setSpeed}
                pitch={pitch}
                setPitch={setPitch}
                volume={volume}
                setVolume={setVolume}
                engineMode={engineMode}
                setEngineMode={setEngineMode}
                onlineStatus={onlineStatus}
                isPlaying={isPlaying}
                isGenerating={isGenerating}
                onSynthesizeAndPlay={handleSynthesize}
                onStop={stopPlayback}
                onOpenExport={() => setIsExportOpen(true)}
                hasAudio={!!currentBuffer}
              />
            </div>

            {/* Session History & Saved Generations */}
            <div id="history-section">
              <SessionHistory
                history={history}
                onPlayTrack={handlePlayHistoryTrack}
                onLoadScript={(text) => {
                  setScript(text);
                  showToast('Teks naskah dimuat kembali ke editor.');
                }}
                isPlaying={isPlaying}
                currentTrackId={activeTrackId}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        currentBuffer={currentBuffer}
        speed={speed}
        pitch={pitch}
        volume={volume}
        personaName={currentPersonaObj.name}
      />

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070A12] py-6 px-6 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">SuaraStudio ID</span>
            <span aria-hidden="true">·</span>
            <span>Studio Text-to-Speech Penyiaran Indonesia</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Presenter TV</span>
            <span aria-hidden="true">·</span>
            <span>Penyiar Radio FM</span>
            <span aria-hidden="true">·</span>
            <span>Host Podcast</span>
            <span aria-hidden="true">·</span>
            <span>Jakarta Gaul</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
