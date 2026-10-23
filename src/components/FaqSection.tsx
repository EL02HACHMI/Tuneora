import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which audio and video formats are supported?',
    answer: 'Tuneora processes all major audio formats (.mp3, .wav, .aac, .flac, .ogg, .m4a, .wma, .opus) and video containers (.mp4, .mov, .webm, .mkv, .avi). You can upload either audio-only files or video clips with audio tracks.',
  },
  {
    question: 'What is the maximum file size limit for uploads?',
    answer: 'The maximum file size for uploads is 100 MB. For files larger than 100 MB, you can paste an online media URL or select a specific start offset timestamp.',
  },
  {
    question: 'Which social media and streaming video links can I identify?',
    answer: 'You can paste links from YouTube (videos and Shorts), TikTok videos, Instagram Reels and posts, X/Twitter videos, SoundCloud, or direct URLs pointing to .mp3, .wav, or .mp4 files on the web.',
  },
  {
    question: 'My media file or video contains multiple songs. Can I choose where to start?',
    answer: 'Yes! Both the File Upload and Video Link modes include a "Start Recognition At Timestamp" offset control. Simply specify the minutes and seconds (e.g. 02:45) where the desired song starts playing.',
  },
  {
    question: 'How does live microphone recognition work?',
    answer: 'Click the "Live Mic" tab, click the microphone button, and grant browser microphone permission. Tuneora listens to the ambient sound in the room for 6 seconds, captures the acoustic waveform, and identifies the song without saving your voice recording.',
  },
  {
    question: 'Is my uploaded audio or video stored on your servers?',
    answer: 'No. Uploaded files and recorded audio streams are processed ephemerally in memory solely for acoustic fingerprinting and are immediately released. Tuneora never stores or redistributes user media files.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="w-full max-w-4xl mx-auto mt-24 px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#ff6b2b] mb-2 block">
          Knowledge Base
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight mb-3">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-slate-400">
          Everything you need to know about online music identification with Tuneora.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl bg-[#12141c] border border-white/[0.08] overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <span className="text-sm font-semibold text-white">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#ff6b2b]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-white/[0.04] pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
