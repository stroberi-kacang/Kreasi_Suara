import { GoogleGenAI } from '@google/genai';
import { PERSONAS } from '../src/data/personas.ts';

export async function handleTTSRequest(reqBody: {
  text: string;
  persona?: string;
  voiceName?: string;
  speed?: number;
  pitch?: number;
}) {
  const { text, persona = 'radio', voiceName = 'Puck' } = reqBody;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('Teks script wajib diisi.');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY tidak terdeteksi. Silakan gunakan mode lokal atau periksa pengaturan API key.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Find persona configuration
  const matchedPersona = PERSONAS.find((p) => p.id === persona) || PERSONAS[0];

  // Clean script & process custom pause markers into natural punctuation/cadence
  let processedText = text
    .replace(/\[jeda\s*(\d+(\.\d+)?)s?\]/gi, '... ')
    .replace(/\[jeda\s*singkat\]/gi, ', ')
    .replace(/\[tarik\s*napas\]/gi, ' <breath> ')
    .replace(/\[napas\]/gi, ' <breath> ')
    .replace(/\[penekanan\]/gi, '')
    .trim();

  // Selected prebuilt voice (must be one of 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr')
  const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
  const finalVoice = allowedVoices.includes(voiceName) ? voiceName : matchedPersona.defaultVoice;

  // We use gemini-3.8-flash-lite-tts for high efficiency audio synthesis
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: processedText,
            speechMetadata: {
              style: matchedPersona.promptStyle,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: finalVoice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!base64Audio) {
    throw new Error('Tidak ada data audio yang dihasilkan dari model.');
  }

  return {
    audioBase64: base64Audio,
    mimeType: 'audio/wav',
    voice: finalVoice,
    persona: matchedPersona.id,
  };
}
