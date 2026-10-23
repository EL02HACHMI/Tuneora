import React, { useState } from 'react';
import { Link2, Sparkles, AlertCircle, X, CheckCircle2, Clock } from 'lucide-react';
import { parseAndValidateMediaUrl } from '../utils/url-validator.ts';

interface LinkRecognitionSectionProps {
  onRecognize: (url: string, offsetSeconds: number) => Promise<void>;
  isLoading: boolean;
}

export const LinkRecognitionSection: React.FC<LinkRecognitionSectionProps> = ({ onRecognize, isLoading }) => {
  const [url, setUrl] = useState('');
  const [offsetMinutes, setOffsetMinutes] = useState('0');
  const [offsetSeconds, setOffsetSeconds] = useState('0');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const parsed = url.trim() ? parseAndValidateMediaUrl(url) : null;

  const handleClear = () => {
    setUrl('');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!url.trim()) {
      setErrorMessage('Please paste a media URL from YouTube, TikTok, Instagram, or a direct audio/video link.');
      return;
    }

    const validation = parseAndValidateMediaUrl(url);
    if (!validation.isValid) {
      setErrorMessage(validation.errorMessage || 'Invalid URL');
      return;
    }

    const totalOffsetSeconds = Math.max(0, parseInt(offsetMinutes || '0', 10) * 60 + parseInt(offsetSeconds || '0', 10));
    await onRecognize(validation.cleanedUrl, totalOffsetSeconds);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="p-6 rounded-2xl bg-[#12141c] border border-white/10">
        <label htmlFor="media-url-input" className="block text-xs font-semibold text-slate-300 mb-2">
          Paste Social Video or Direct Media URL
        </label>

        {/* Input bar */}
        <div className="relative flex items-center bg-[#171922] border border-white/15 focus-within:border-[#ff6b2b] rounded-xl px-4 py-3 transition-colors">
          <Link2 className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
          <input
            id="media-url-input"
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setErrorMessage(null);
            }}
            placeholder="e.g. https://www.youtube.com/watch?v=... or TikTok / Instagram Reel"
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />

          {url && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors ml-2"
              title="Clear input"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Real-time platform identification badge */}
        {parsed && (
          <div className="mt-3 flex items-center justify-between text-xs px-1">
            {parsed.isValid ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="capitalize">{parsed.platform}</span> source detected ({parsed.mediaType})
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-400">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Verify URL format (YouTube, TikTok, Instagram, X, SoundCloud, or .mp3/.mp4)</span>
              </span>
            )}

            {parsed.mediaId && (
              <span className="text-slate-400 font-mono text-[11px]">
                ID: {parsed.mediaId}
              </span>
            )}
          </div>
        )}

        {/* Quick Example Links */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px] mr-1">Quick Test:</span>
          <button
            type="button"
            onClick={() => {
              setUrl('https://youtu.be/lfPqq_djoak?list=RDlfPqq_djoak');
              setErrorMessage(null);
            }}
            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] border border-white/10 transition-colors"
          >
            Rihanna - S&M (Hardstyle Remix)
          </button>
          <button
            type="button"
            onClick={() => {
              setUrl('https://www.youtube.com/watch?v=4NRXx6U8ABQ');
              setErrorMessage(null);
            }}
            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] border border-white/10 transition-colors"
          >
            The Weeknd - Blinding Lights
          </button>
        </div>

        {/* Supported platforms strip */}
        <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span className="font-medium text-slate-300">Supported:</span>
          <span>YouTube & Shorts</span>
          <span aria-hidden="true">·</span>
          <span>TikTok Videos</span>
          <span aria-hidden="true">·</span>
          <span>Instagram Reels</span>
          <span aria-hidden="true">·</span>
          <span>X / Twitter Videos</span>
          <span aria-hidden="true">·</span>
          <span>Direct Audio & Video</span>
        </div>
      </div>

      {/* Start Timestamp Offset */}
      <div className="mt-4 p-4 rounded-xl bg-[#12141c] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#ff6b2b]" />
          <div>
            <label htmlFor="link-timestamp-minutes" className="text-xs font-medium text-slate-200 block">
              Start Recognition At Timestamp (Optional)
            </label>
            <span className="text-[11px] text-slate-400">
              Useful if the song starts later in a long video or stream
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#171922] border border-white/15 rounded-lg px-2.5 py-1.5 focus-within:border-[#ff6b2b]">
            <input
              id="link-timestamp-minutes"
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
        type="submit"
        disabled={isLoading || !url.trim()}
        className={`w-full mt-4 py-3.5 px-6 rounded-xl text-sm font-semibold text-white shadow-lg flex items-center justify-center gap-2 transition-all ${
          isLoading || !url.trim()
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
            : 'bg-[#ff6b2b] hover:bg-[#ff7b42] shadow-[#ff6b2b]/25 active:scale-[0.99] cursor-pointer'
        }`}
      >
        <Sparkles className="w-4 h-4" />
        <span>{isLoading ? 'Recognizing Link...' : 'Identify Music from Link'}</span>
      </button>
    </form>
  );
};
