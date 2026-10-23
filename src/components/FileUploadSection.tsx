import React, { useState, useRef } from 'react';
import { UploadCloud, FileAudio, Video, Clock, AlertCircle, Sparkles, X } from 'lucide-react';
import { validateFileSize } from '../utils/recognition-engine.ts';

interface FileUploadSectionProps {
  onRecognize: (fileBase64: string, mimeType: string, fileName: string, offsetSeconds: number) => Promise<void>;
  isLoading: boolean;
}

export const FileUploadSection: React.FC<FileUploadSectionProps> = ({ onRecognize, isLoading }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [offsetMinutes, setOffsetMinutes] = useState('0');
  const [offsetSeconds, setOffsetSeconds] = useState('0');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    setErrorMessage(null);
    if (!validateFileSize(file.size, 100)) {
      setErrorMessage('File size exceeds the 100MB limit. Please select a smaller media file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setErrorMessage('Please select or drop an audio or video file first.');
      return;
    }

    const totalOffsetSeconds = Math.max(0, parseInt(offsetMinutes || '0', 10) * 60 + parseInt(offsetSeconds || '0', 10));

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result as string;
        // Strip data:mime/type;base64,
        const base64 = dataUrl.split(',')[1];
        await onRecognize(base64, selectedFile.type || 'audio/mp3', selectedFile.name, totalOffsetSeconds);
      };
      reader.onerror = () => {
        setErrorMessage('Failed to read media file. Please try again.');
      };
      reader.readAsDataURL(selectedFile);
    } catch (err) {
      setErrorMessage('An unexpected error occurred while processing the file.');
    }
  };

  return (
    <div className="w-full">
      {/* Drag & Drop Target */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !selectedFile && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 transition-all duration-200 text-center ${
          isDragging
            ? 'border-[#ff6b2b] bg-[#ff6b2b]/5'
            : selectedFile
            ? 'border-emerald-500/40 bg-emerald-500/5 cursor-default'
            : 'border-white/15 bg-[#12141c] hover:border-white/30 cursor-pointer'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,video/*,.mp3,.wav,.flac,.aac,.ogg,.m4a,.wma,.opus,.mp4,.mov,.webm,.mkv,.avi"
          onChange={handleFileChange}
          className="hidden"
          id="media-file-input"
        />

        {selectedFile ? (
          <div className="flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
              {selectedFile.type.startsWith('video') ? (
                <Video className="w-7 h-7" />
              ) : (
                <FileAudio className="w-7 h-7" />
              )}
            </div>

            <div className="flex items-center gap-2 max-w-md mx-auto mb-1">
              <span className="text-base font-semibold text-white truncate">
                {selectedFile.name}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <span className="text-xs text-slate-400">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · {selectedFile.type || 'Media File'}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#181a24] border border-white/10 flex items-center justify-center text-[#ff6b2b] mb-4 shadow-inner">
              <UploadCloud className="w-7 h-7" />
            </div>

            <h3 className="text-base font-semibold text-white mb-1">
              Drop an audio or video file here
            </h3>
            <p className="text-xs text-slate-400 mb-4 max-w-sm">
              Supports MP3, WAV, FLAC, AAC, M4A, OGG or MP4, MOV, WEBM, MKV video files up to 100MB.
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 rounded-xl border border-white/15 transition-all"
            >
              Browse Local Files
            </button>
          </div>
        )}
      </div>

      {/* Timestamp Scrubber Offset Setting */}
      <div className="mt-4 p-4 rounded-xl bg-[#12141c] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#ff6b2b]" />
          <div>
            <label htmlFor="timestamp-minutes" className="text-xs font-medium text-slate-200 block">
              Start Recognition At Timestamp (Optional)
            </label>
            <span className="text-[11px] text-slate-400">
              Select where the song starts in your media file
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#171922] border border-white/15 rounded-lg px-2.5 py-1.5 focus-within:border-[#ff6b2b]">
            <input
              id="timestamp-minutes"
              type="number"
              min="0"
              max="99"
              value={offsetMinutes}
              onChange={(e) => setOffsetMinutes(e.target.value)}
              className="w-8 text-center text-xs font-mono text-white bg-transparent outline-none tabular-nums"
              placeholder="00"
            />
            <span className="text-slate-500 font-mono text-xs">:</span>
            <input
              type="number"
              min="0"
              max="59"
              value={offsetSeconds}
              onChange={(e) => setOffsetSeconds(e.target.value)}
              className="w-8 text-center text-xs font-mono text-white bg-transparent outline-none tabular-nums"
              placeholder="00"
            />
          </div>
          <span className="text-xs text-slate-400">(mm:ss)</span>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isLoading || !selectedFile}
        className={`w-full mt-4 py-3.5 px-6 rounded-xl text-sm font-semibold text-white shadow-lg flex items-center justify-center gap-2 transition-all ${
          isLoading || !selectedFile
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
            : 'bg-[#ff6b2b] hover:bg-[#ff7b42] shadow-[#ff6b2b]/25 active:scale-[0.99] cursor-pointer'
        }`}
      >
        <Sparkles className="w-4 h-4" />
        <span>{isLoading ? 'Recognizing Audio...' : 'Identify Song from File'}</span>
      </button>
    </div>
  );
};
