import React from 'react';
import { History, Trash2, ExternalLink, Music, ArrowRight } from 'lucide-react';
import { MusicTrackResult } from '../utils/recognition-engine.ts';

interface RecentHistoryProps {
  history: MusicTrackResult[];
  onSelectTrack: (track: MusicTrackResult) => void;
  onClearHistory: () => void;
}

export const RecentHistory: React.FC<RecentHistoryProps> = ({ history, onSelectTrack, onClearHistory }) => {
  if (history.length === 0) return null;

  return (
    <section className="w-full max-w-5xl mx-auto mt-16 px-6">
      <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#ff6b2b]" />
          <h2 className="text-base font-semibold text-white">
            Recent Song Identifications
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">({history.length})</span>
        </div>

        <button
          onClick={onClearHistory}
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {history.slice(0, 6).map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectTrack(item)}
            className="p-3.5 rounded-xl bg-[#12141c] border border-white/[0.08] hover:border-white/20 transition-all cursor-pointer group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#181a24] border border-white/10">
                {item.artworkUrl ? (
                  <img
                    src={item.artworkUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#ff6b2b]">
                    <Music className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-white truncate group-hover:text-[#ff6b2b] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  {item.artist}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                  <span className="tabular-nums">{item.confidence}% match</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.source}</span>
                </div>
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
};
