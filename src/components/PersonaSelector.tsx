import React from 'react';
import { Radio, Tv, Mic, Sparkles, Volume2, User } from 'lucide-react';
import { PERSONAS, VOICES, type BroadcastPersona, type VoiceOption } from '../data/personas.ts';

interface PersonaSelectorProps {
  selectedPersona: 'radio' | 'news' | 'podcast' | 'gaul';
  onSelectPersona: (persona: 'radio' | 'news' | 'podcast' | 'gaul') => void;
  selectedVoice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  onSelectVoice: (voice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr') => void;
  onPreviewSample: (persona: BroadcastPersona) => void;
  isGenerating?: boolean;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  selectedPersona,
  onSelectPersona,
  selectedVoice,
  onSelectVoice,
  onPreviewSample,
  isGenerating = false,
}) => {
  const getPersonaIcon = (id: string) => {
    switch (id) {
      case 'news':
        return <Tv className="w-4 h-4" />;
      case 'radio':
        return <Radio className="w-4 h-4" />;
      case 'podcast':
        return <Mic className="w-4 h-4" />;
      case 'gaul':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Mic className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      {/* Broadcast Persona Cards */}
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Persona & Gaya Siaran
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">Pilih karakter pembawa acara</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PERSONAS.map((p) => {
            const isSelected = selectedPersona === p.id;
            return (
              <div
                key={p.id}
                onClick={() => onSelectPersona(p.id)}
                className={`relative rounded-xl p-4 cursor-pointer transition-all duration-200 border text-left flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#121B30] border-amber-500/80 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/30'
                    : 'bg-[#090D17]/80 border-slate-800/80 hover:border-slate-700 hover:bg-[#0D1424]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${p.accentColor}20`,
                          color: p.accentColor,
                        }}
                      >
                        {getPersonaIcon(p.id)}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-100">{p.name}</h3>
                        <p className="text-[10px] text-slate-400">{p.tagline}</p>
                      </div>
                    </div>

                    <span
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold"
                      style={{
                        backgroundColor: `${p.accentColor}25`,
                        color: p.accentColor,
                      }}
                    >
                      {p.badgeLabel}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    {p.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-auto">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    Bawaan: {p.defaultVoice} ({p.gender})
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreviewSample(p);
                    }}
                    disabled={isGenerating}
                    className="text-[11px] font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Uji Suara</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice Timbre & Speaker Selection */}
      <div className="pt-2 border-t border-slate-800/80">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Karakter Vokal & Timbre Suara
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">Pilih nada dasar pembicara</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {VOICES.map((v) => {
            const isSelected = selectedVoice === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVoice(v.id)}
                className={`p-2.5 rounded-lg border text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/80 text-cyan-300 shadow-xs'
                    : 'bg-[#090D17] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-200">{v.id}</span>
                  <span className="text-[10px] font-mono text-slate-400">{v.gender}</span>
                </div>
                <p className="text-[10px] text-slate-400 truncate" title={v.timbre}>
                  {v.timbre}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
