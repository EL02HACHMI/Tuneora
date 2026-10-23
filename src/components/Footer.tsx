import React from 'react';
import { Radio, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-white/[0.08] bg-[#07080c] mt-28 py-12 px-6 text-slate-400">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 mb-10">
        {/* Brand column */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 text-lg font-bold text-white mb-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ff6b2b] to-[#ff8f5a] flex items-center justify-center text-white">
              <Radio className="w-4 h-4" />
            </div>
            <span>Tuneora</span>
          </div>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-4">
            Next-generation online music identification. Recognize songs from audio files, social video links, and live microphone input with high-precision acoustic fingerprinting.
          </p>
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Ephemeral audio processing — Zero media storage guarantee</span>
          </div>
        </div>

        {/* Navigation column */}
        <div className="md:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Quick Navigation
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <a href="#recognize-file" className="hover:text-white transition-colors">
                Identify from Audio File
              </a>
            </li>
            <li>
              <a href="#recognize-link" className="hover:text-white transition-colors">
                Recognize from Video Link
              </a>
            </li>
            <li>
              <a href="#live-mic" className="hover:text-white transition-colors">
                Live Microphone Listener
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="hover:text-white transition-colors">
                Acoustic Fingerprint Tech
              </a>
            </li>
            <li>
              <a href="#faq" className="hover:text-white transition-colors">
                FAQ & Formats
              </a>
            </li>
          </ul>
        </div>

        {/* Formats & Privacy column */}
        <div className="md:col-span-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Supported Sources
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            MP3, WAV, AAC, FLAC, M4A, OGG · MP4, MOV, WEBM, MKV · YouTube, TikTok, Instagram Reels, X/Twitter, SoundCloud.
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tuneora respects musical intellectual property and artists' rights. All streaming platform links point to authorized distribution services.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          © 2026 Tuneora. All rights reserved. Built for fast online music discovery.
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <span>Acoustic AI Engine</span>
          <span aria-hidden="true">·</span>
          <span>v2.1 Production</span>
        </div>
      </div>
    </footer>
  );
};
