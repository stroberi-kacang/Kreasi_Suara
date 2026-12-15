import { useState, useRef, useEffect, useCallback } from 'react';
import { audioBufferToWav, renderProcessedAudio, generateSyntheticOfflineAudio } from '../utils/audioUtils.ts';
import { PERSONAS } from '../data/personas.ts';

export interface GeneratedTrack {
  id: string;
  title: string;
  text: string;
  persona: string;
  voice: string;
  speed: number;
  pitch: number;
  timestamp: number;
  duration: number;
  audioBuffer: AudioBuffer | null;
  audioBlob: Blob | null;
  audioUrl: string | null;
  engine: 'gemini' | 'offline';
}

export function useStudioAudio() {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [currentBuffer, setCurrentBuffer] = useState<AudioBuffer | null>(null);
  const [history, setHistory] = useState<GeneratedTrack[]>([]);
  const [engineMode, setEngineMode] = useState<'gemini' | 'offline'>('gemini');
  const [onlineStatus, setOnlineStatus] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Web Audio Nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseOffsetRef = useRef<number>(0);

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => {
      setOnlineStatus(false);
      setEngineMode('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialize Audio Context lazily
  const getAudioContext = useCallback((): AudioContext => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;

      const gain = ctx.createGain();
      gain.gain.value = 1.0;

      gain.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserNodeRef.current = analyser;
      gainNodeRef.current = gain;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Stop current playback
  const stopPlayback = useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // Source node might already have finished
      }
      sourceNodeRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  // Play audio buffer through Web Audio DSP
  const playBuffer = useCallback(
    (
      buffer: AudioBuffer,
      startOffset: number = 0,
      speed: number = 1.0,
      pitchSemitones: number = 0,
      volume: number = 1.0,
      onEndedCallback?: () => void
    ) => {
      stopPlayback();
      const ctx = getAudioContext();
      if (!gainNodeRef.current || !analyserNodeRef.current) return;

      gainNodeRef.current.gain.value = volume;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = speed;
      if (source.detune) {
        source.detune.value = pitchSemitones * 100;
      }

      source.connect(gainNodeRef.current);

      const calculatedDuration = buffer.duration / speed;
      setDuration(calculatedDuration);

      const offsetSeconds = Math.min(startOffset, calculatedDuration);
      source.start(0, offsetSeconds * speed);
      startTimeRef.current = ctx.currentTime - offsetSeconds;
      pauseOffsetRef.current = offsetSeconds;

      source.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        pauseOffsetRef.current = 0;
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
        }
        if (onEndedCallback) onEndedCallback();
      };

      sourceNodeRef.current = source;
      setIsPlaying(true);

      // Animation tick for time tracking
      const updateTimer = () => {
        if (!sourceNodeRef.current) return;
        const elapsed = ctx.currentTime - startTimeRef.current;
        if (elapsed <= calculatedDuration) {
          setCurrentTime(elapsed);
          pauseOffsetRef.current = elapsed;
          animFrameRef.current = requestAnimationFrame(updateTimer);
        } else {
          setCurrentTime(calculatedDuration);
        }
      };
      animFrameRef.current = requestAnimationFrame(updateTimer);
    },
    [getAudioContext, stopPlayback]
  );

  // Generate TTS Audio via Gemini API or Offline Fallback
  const synthesizeSpeech = useCallback(
    async (
      text: string,
      personaId: 'radio' | 'news' | 'podcast' | 'gaul',
      voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr',
      speed: number = 1.0,
      pitch: number = 0,
      volume: number = 1.0,
      forceOffline: boolean = false
    ) => {
      if (!text || text.trim().length === 0) {
        setErrorNotice('Teks tidak boleh kosong.');
        return null;
      }

      setErrorNotice(null);
      setIsGenerating(true);
      stopPlayback();

      const ctx = getAudioContext();
      let renderedBuffer: AudioBuffer | null = null;
      let usedEngine: 'gemini' | 'offline' = 'gemini';

      // Determine whether to use Gemini online or offline
      if (!forceOffline && onlineStatus && engineMode === 'gemini') {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text,
              persona: personaId,
              voiceName,
              speed,
              pitch,
            }),
          });

          const data = await res.json();
          if (data.success && data.audioBase64) {
            // Decode WAV base64 into binary ArrayBuffer
            const binaryString = atob(data.audioBase64);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            renderedBuffer = await ctx.decodeAudioData(bytes.buffer);
            usedEngine = 'gemini';
          } else {
            console.warn('Gemini TTS error, falling back to local offline synthesis:', data.error);
            setErrorNotice(`Model online: ${data.error || 'Gagal'}. Beralih ke sintesis lokal.`);
            usedEngine = 'offline';
          }
        } catch (err: unknown) {
          console.warn('Network error calling /api/tts, falling back offline:', err);
          usedEngine = 'offline';
        }
      } else {
        usedEngine = 'offline';
      }

      // If online failed or offline requested, synthesize local speech
      if (!renderedBuffer) {
        usedEngine = 'offline';
        // Check if Web Speech API is available in browser
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            // Synthesize offline buffer using formant model for guaranteed WAV export
            const basePitch = voiceName === 'Charon' || voiceName === 'Fenrir' ? 120 : voiceName === 'Kore' ? 220 : 170;
            renderedBuffer = generateSyntheticOfflineAudio(text, speed, pitch, basePitch);

            // Also trigger native browser speech if supported for high-definition playback
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'id-ID';
            utterance.rate = speed;
            utterance.pitch = Math.max(0.5, Math.min(1.5, 1.0 + pitch / 24));
            utterance.volume = volume;

            const voices = window.speechSynthesis.getVoices();
            const idVoice = voices.find(
              (v) =>
                v.lang.toLowerCase().includes('id') ||
                v.name.toLowerCase().includes('indonesia') ||
                v.name.toLowerCase().includes('gadis')
            );
            if (idVoice) utterance.voice = idVoice;

            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
          } catch {
            renderedBuffer = generateSyntheticOfflineAudio(text, speed, pitch);
          }
        } else {
          renderedBuffer = generateSyntheticOfflineAudio(text, speed, pitch);
        }
      }

      setIsGenerating(false);

      if (renderedBuffer) {
        setCurrentBuffer(renderedBuffer);

        // Pre-render WAV Blob for instant export
        const processed = await renderProcessedAudio(renderedBuffer, speed, pitch, volume);
        const wavBlob = audioBufferToWav(processed);
        const url = URL.createObjectURL(wavBlob);

        const personaObj = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];
        const newTrack: GeneratedTrack = {
          id: 'track_' + Date.now(),
          title: text.slice(0, 32).trim() + (text.length > 32 ? '...' : ''),
          text,
          persona: personaObj.name,
          voice: voiceName,
          speed,
          pitch,
          timestamp: Date.now(),
          duration: processed.duration,
          audioBuffer: processed,
          audioBlob: wavBlob,
          audioUrl: url,
          engine: usedEngine,
        };

        setHistory((prev) => [newTrack, ...prev.slice(0, 15)]);

        // Play the generated buffer with user DSP settings
        playBuffer(renderedBuffer, 0, speed, pitch, volume);
        return newTrack;
      }

      return null;
    },
    [getAudioContext, onlineStatus, engineMode, playBuffer, stopPlayback]
  );

  return {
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
    analyserNode: analyserNodeRef.current,
    playBuffer,
    stopPlayback,
    synthesizeSpeech,
  };
}
