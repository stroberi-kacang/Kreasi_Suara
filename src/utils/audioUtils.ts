/**
 * Utility functions for Web Audio API processing, WAV encoding, and audio manipulation.
 */

/**
 * Encodes an AudioBuffer into a lossless 16-bit PCM RIFF WAV Blob.
 */
export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // 1 = Linear PCM
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const length = buffer.length;
  const byteRate = sampleRate * blockAlign;
  const dataSize = length * blockAlign;
  const bufferSize = 44 + dataSize;
  const arrayBuffer = new ArrayBuffer(bufferSize);
  const view = new DataView(arrayBuffer);

  // Helper to write string to DataView
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  /* RIFF chunk descriptor */
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');

  /* "fmt " sub-chunk */
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // 16 for PCM
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  /* "data" sub-chunk */
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Interleave channels & write 16-bit PCM samples
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      let sample = channels[c][i];
      // Clamp between -1.0 and 1.0
      sample = Math.max(-1, Math.min(1, sample));
      // Convert to 16-bit signed integer
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return new Blob([view], { type: 'audio/wav' });
}

/**
 * Renders an AudioBuffer with customized speed, pitch, and volume adjustments
 * using an OfflineAudioContext so that the exported WAV includes all user settings.
 */
export async function renderProcessedAudio(
  sourceBuffer: AudioBuffer,
  speed: number = 1.0,
  pitchSemitones: number = 0,
  volume: number = 1.0
): Promise<AudioBuffer> {
  // Speed alters duration proportionally: newDuration = originalDuration / speed
  const effectiveSpeed = Math.max(0.25, Math.min(4.0, speed));
  const newDuration = sourceBuffer.duration / effectiveSpeed;
  const sampleRate = sourceBuffer.sampleRate;
  const numChannels = sourceBuffer.numberOfChannels;
  const totalSamples = Math.ceil(newDuration * sampleRate);

  const offlineCtx = new OfflineAudioContext(numChannels, totalSamples, sampleRate);

  const sourceNode = offlineCtx.createBufferSource();
  sourceNode.buffer = sourceBuffer;
  sourceNode.playbackRate.value = effectiveSpeed;

  // Detune parameter allows pitch shifting in cents (1 semitone = 100 cents)
  // If detune is supported on BufferSourceNode:
  if (sourceNode.detune) {
    sourceNode.detune.value = pitchSemitones * 100;
  }

  const gainNode = offlineCtx.createGain();
  gainNode.gain.value = Math.max(0, Math.min(2.0, volume));

  sourceNode.connect(gainNode);
  gainNode.connect(offlineCtx.destination);

  sourceNode.start(0);

  return await offlineCtx.startRendering();
}

/**
 * Formats seconds into MM:SS.S or MM:SS
 */
export function formatTime(seconds: number, includeSubseconds: boolean = true): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const fraction = Math.floor((seconds % 1) * 10);
  const m = mins.toString().padStart(2, '0');
  const s = secs.toString().padStart(2, '0');
  return includeSubseconds ? `${m}:${s}.${fraction}` : `${m}:${s}`;
}

/**
 * Triggers a client-side file download for a given Blob.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Generates an offline fallback AudioBuffer synthesized using Indonesian acoustic formants
 * if the browser speech synthesis or network is completely unavailable.
 */
export function generateSyntheticOfflineAudio(
  text: string,
  speed: number = 1.0,
  pitchSemitones: number = 0,
  voicePitchBase: number = 180
): AudioBuffer {
  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  const sampleRate = audioCtx.sampleRate;
  
  // Approximate word duration: ~0.35s per word adjusted by speed
  const words = text.trim().split(/\s+/).filter(Boolean);
  const durationPerWord = 0.35 / Math.max(0.5, speed);
  const totalDuration = Math.max(1.0, words.length * durationPerWord + 0.5);
  const totalSamples = Math.floor(sampleRate * totalDuration);

  const buffer = audioCtx.createBuffer(1, totalSamples, sampleRate);
  const data = buffer.getChannelData(0);

  // Pitch calculation: 1 semitone = 2^(semitones / 12)
  const pitchFactor = Math.pow(2, pitchSemitones / 12);
  const baseFreq = voicePitchBase * pitchFactor;

  // Synthesize rhythmic speech cadence with harmonic formants for natural speech warmth
  let currentSample = 0;
  for (let w = 0; w < words.length; w++) {
    const wordSamples = Math.floor(sampleRate * durationPerWord);
    const pauseSamples = Math.floor(sampleRate * 0.08); // micro pause between words

    for (let s = 0; s < wordSamples && currentSample < totalSamples; s++) {
      const t = currentSample / sampleRate;
      const progress = s / wordSamples;
      // Speech envelope (attack, sustain, decay)
      const env = Math.sin(progress * Math.PI) * 0.8;
      
      // Syllable modulation (~4-5 Hz)
      const syllableMod = 0.8 + 0.2 * Math.sin(t * 2 * Math.PI * 4.5);
      
      // Fundamental + vocal harmonics (F1=500Hz, F2=1500Hz, F3=2500Hz)
      const f0 = baseFreq * (1 + 0.05 * Math.sin(progress * Math.PI));
      const s0 = Math.sin(2 * Math.PI * f0 * t);
      const s1 = 0.4 * Math.sin(2 * Math.PI * (f0 * 2) * t);
      const s2 = 0.25 * Math.sin(2 * Math.PI * (f0 * 3) * t);
      const s3 = 0.15 * Math.sin(2 * Math.PI * (f0 * 4) * t);
      const formant1 = 0.2 * Math.sin(2 * Math.PI * 520 * t);
      const formant2 = 0.1 * Math.sin(2 * Math.PI * 1450 * t);

      data[currentSample] = (s0 + s1 + s2 + s3 + formant1 + formant2) * env * syllableMod * 0.4;
      currentSample++;
    }

    // Micro pause between words
    for (let p = 0; p < pauseSamples && currentSample < totalSamples; p++) {
      data[currentSample] = 0;
      currentSample++;
    }
  }

  return buffer;
}
