import React from 'react';
import { Radio, Music2, ArrowUpRight } from 'lucide-react';

interface HeaderProps {
  onSelectMode: (mode: 'file' | 'link' | 'mic' | 'sample') => void;
  onOpenHistory: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({ onSelectMode, onOpenHistory, historyCount }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#090a0f]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Brand wordmark (single text element with minimal icon, no subtitles) */}
        <a 
          href="/" 
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff6b2b] to-[#ff8f5a] flex items-center justify-center text-white shadow-sm shadow-[#ff6b2b]/30">
            <Radio className="w-4 h-4" />
          </div>
          <span>Tuneora</span>
        </a>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            onClick={() => onSelectMode('file')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 text-left"
          >
            Upload Media
          </button>
          <button
            onClick={() => onSelectMode('link')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 text-left"
          >
            Video Links
          </button>
          <button
            onClick={() => onSelectMode('mic')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 text-left flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b2b]" />
            Live Mic
          </button>
          <a
            href="#how-it-works"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#faq"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            FAQ
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {historyCount > 0 && (
            <button
              onClick={onOpenHistory}
              className="text-xs font-medium text-slate-300 hover:text-white px-3 py-2 rounded-lg border border-white/10 hover:border-white/20 transition-all flex items-center gap-1.5"
            >
              <Music2 className="w-3.5 h-3.5 text-[#ff6b2b]" />
              <span>History ({historyCount})</span>
            </button>
          )}

          <button
            onClick={() => {
              const el = document.getElementById('recognition-station');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#ff6b2b] hover:bg-[#e85b1e] rounded-lg shadow-sm shadow-[#ff6b2b]/25 transition-all transform active:scale-95 whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <span>Identify Song</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
