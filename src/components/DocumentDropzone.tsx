import React, { useState, useRef } from 'react';
import { UploadCloud, FileCheck, AlertCircle, File, CheckCircle2 } from 'lucide-react';

interface DocumentDropzoneProps {
  onTextExtracted: (text: string, filename: string) => void;
}

export const DocumentDropzone: React.FC<DocumentDropzoneProps> = ({ onTextExtracted }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUploaded, setLastUploaded] = useState<{ name: string; size: string; count: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Read file contents
  const processFile = async (file: globalThis.File) => {
    setErrorMsg(null);
    setLoading(true);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let extractedText = '';

      if (['txt', 'md', 'srt', 'vtt', 'json', 'csv'].includes(ext || '')) {
        extractedText = await file.text();
      } else if (ext === 'docx') {
        // Simple client-side text extractor for docx (reads plain string segments from XML structure)
        const arrayBuffer = await file.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const content = decoder.decode(arrayBuffer);
        // Extract plain words between xml tags
        const stripped = content
          .replace(/<[^>]+>/g, ' ')
          .replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        extractedText = stripped.length > 50 ? stripped : 'Gagal mengekstrak teks penuh dari berkas DOCX.';
      } else if (ext === 'pdf') {
        // Read text streams from binary PDF
        const arrayBuffer = await file.arrayBuffer();
        const decoder = new TextDecoder('latin1');
        const text = decoder.decode(arrayBuffer);
        const matches = text.match(/\((.*?)\)\s*Tj/g) || text.match(/\[(.*?)\]\s*TJ/g);
        if (matches && matches.length > 0) {
          extractedText = matches
            .map((m) => m.replace(/^[(\[]|[)\]]\s*T[jJ]$/g, '').replace(/\\([()\\])/g, '$1'))
            .join(' ')
            .trim();
        } else {
          // Fallback text extraction
          const cleanText = text
            .replace(/<[^>]+>/g, ' ')
            .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          extractedText = cleanText.slice(0, 4000);
        }
      } else {
        // Try generic text reading
        extractedText = await file.text();
      }

      // Clean multiple spaces and non-printable noise
      extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

      if (!extractedText || extractedText.length < 5) {
        throw new Error('Berkas tidak mengandung teks yang dapat dibaca.');
      }

      setLastUploaded({
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        count: extractedText.split(/\s+/).length,
      });

      onTextExtracted(extractedText, file.name);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses berkas.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  return (
    <div className="bg-[#0D1322] border border-slate-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Media & Dokumen Upload
          </h2>
        </div>
        <span className="text-[11px] text-slate-400">TXT · DOCX · PDF · MD</span>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
          isDragging
            ? 'border-cyan-400 bg-cyan-950/20'
            : 'border-slate-700/80 hover:border-slate-500 bg-[#090D17]/60 hover:bg-[#090D17]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.pdf,.docx,.srt,.json,.csv"
          onChange={handleFileChange}
          className="hidden"
        />

        {loading ? (
          <div className="py-2 flex flex-col items-center gap-2 text-cyan-400">
            <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium">Mengekstrak naskah dari berkas...</span>
          </div>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full bg-slate-800/80 flex items-center justify-center mb-2 text-cyan-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-200 mb-1">
              Tarik & Letakkan naskah ke sini, atau klik untuk unggah
            </p>
            <p className="text-[11px] text-slate-400">
              Mendukung naskah berita, skenario podcast, naskah iklan, dan dokumen teks
            </p>
          </>
        )}
      </div>

      {lastUploaded && (
        <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className="font-medium truncate max-w-[200px]">{lastUploaded.name}</span>
            <span className="text-emerald-500/80 font-mono text-[10px]">({lastUploaded.size})</span>
          </div>
          <span className="font-mono text-emerald-400 font-semibold">
            +{lastUploaded.count} kata diekstrak
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mt-3 p-2.5 rounded-lg bg-rose-950/30 border border-rose-800/40 flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
