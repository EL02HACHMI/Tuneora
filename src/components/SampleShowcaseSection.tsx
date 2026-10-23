import React, { useState } from 'react';
import { Play, Pause, Sparkles, Disc, Radio } from 'lucide-react';
import { SAMPLE_TRACKS, SampleTrackItem } from '../data/sample-tracks.ts';
import { audioSynth } from '../utils/web-audio-synth.ts';

interface SampleShowcaseSectionProps {
  onSelectSample: (sample: SampleTrackItem) => void;
  isLoading: boolean;
}

export const SampleShowcaseSection: React.FC<SampleShowcaseSectionProps> = ({ onSelectSample, isLoading }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    return () => {
      audioSynth.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayToggle = (sample: SampleTrackItem) => {
    if (playingId === sample.id) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      audioSynth.stop();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioSynth.stop();

      if (sample.previewAudioUrl) {
        try {
          const audio = new Audio(sample.previewAudioUrl);
          audioRef.current = audio;
          audio.play().then(() => {
            setPlayingId(sample.id);
          }).catch(() => {
            audioSynth.playTrackPreview(sample.waveformType);
            setPlayingId(sample.id);
          });
          audio.onended = () => {
            setPlayingId(null);
            audioRef.current = null;
          };
          return;
        } catch {
          // fallback to synth
        }
      }

      audioSynth.playTrackPreview(sample.waveformType);
      setPlayingId(sample.id);
    }
  };

  return (
    <div className="w-full">
      <div className="p-6 rounded-2xl bg-[#12141c] border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Instant Demo Recognition</h3>
            <p className="text-xs text-slate-400">
              Don't have an audio file ready? Try one of our studio samples to test the recognition pipeline.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SAMPLE_TRACKS.map((sample) => {
            const isThisPlaying = playingId === sample.id;
            return (
              <div
                key={sample.id}
                className="p-3.5 rounded-xl bg-[#171922] border border-white/[0.08] hover:border-white/20 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#202330]">
                    <img
                      src={sample.artworkUrl}
                      alt={sample.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <button
                      onClick={() => handlePlayToggle(sample)}
                      aria-label={isThisPlaying ? `Pause ${sample.title}` : `Play preview of ${sample.title}`}
                      className="absolute inset-0 bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-opacity"
                    >
                      {isThisPlaying ? (
                        <Pause className="w-4 h-4 fill-current text-[#ff6b2b]" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-white truncate">
                      {sample.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      {sample.artist} · <span className="text-slate-300 tabular-nums">{sample.bpm} BPM</span>
                    </p>
                    <span className="text-[10px] text-[#ff6b2b] block truncate">
                      {sample.genre}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectSample(sample)}
                  disabled={isLoading}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#ff6b2b] text-slate-200 hover:text-white text-xs font-medium transition-all shrink-0 flex items-center gap-1 active:scale-95"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Recognize</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
