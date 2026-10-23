import React from 'react';
import { AudioWaveform, Cpu, Disc3 } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="w-full max-w-5xl mx-auto mt-24 px-6">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#ff6b2b] mb-2 block">
          Acoustic Engineering
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight mb-3">
          How Tuneora Recognizes Any Track
        </h2>
        <p className="text-sm text-slate-400">
          Our three-stage recognition engine matches acoustic signatures in seconds, even with background noise or speech.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Step 1 */}
        <div className="p-6 rounded-2xl bg-[#12141c] border border-white/[0.08] hover:border-white/15 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ff6b2b] mb-5">
              <AudioWaveform className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-500 mb-1 block">01. Stage One</span>
            <h3 className="text-base font-semibold text-white mb-2">
              Acoustic Ingestion & Stream Decoding
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload local audio/video media, paste an online link from YouTube, TikTok or Instagram, or stream directly through your microphone. Audio channels are isolated and normalized.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/[0.06] text-[11px] text-slate-500">
            Supports 12+ audio & video codecs
          </div>
        </div>

        {/* Step 2 */}
        <div className="p-6 rounded-2xl bg-[#12141c] border border-white/[0.08] hover:border-white/15 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ff6b2b] mb-5">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-500 mb-1 block">02. Stage Two</span>
            <h3 className="text-base font-semibold text-white mb-2">
              Spectral Peak & Harmonic Analysis
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Fast Fourier Transforms (FFT) extract time-frequency peak constellations, identifying distinctive chord structures, vocal timbres, BPM tempo, and rhythmic cadences.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/[0.06] text-[11px] text-slate-500">
            Sub-second acoustic fingerprinting
          </div>
        </div>

        {/* Step 3 */}
        <div className="p-6 rounded-2xl bg-[#12141c] border border-white/[0.08] hover:border-white/15 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ff6b2b] mb-5">
              <Disc3 className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-500 mb-1 block">03. Stage Three</span>
            <h3 className="text-base font-semibold text-white mb-2">
              Catalog Match & Metadata Resolution
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The acoustic signature is matched against music indexes. Verified metadata—song title, artist, album, key, lyrics preview, and direct streaming links—is synthesized instantly.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/[0.06] text-[11px] text-slate-500">
            Instant links to Spotify, Apple Music & YouTube
          </div>
        </div>
      </div>
    </section>
  );
};
