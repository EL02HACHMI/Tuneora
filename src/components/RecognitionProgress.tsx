import React, { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';

interface RecognitionProgressProps {
  statusMessage?: string;
  sourceType: 'file' | 'link' | 'mic' | 'sample';
}

const PROGRESS_STEPS = [
  'Decoding audio stream and extracting spectrum...',
  'Extracting acoustic frequency peaks & tempo...',
  'Comparing against music fingerprint index...',
  'Resolving track metadata, key & streaming links...',
];

export const RecognitionProgress: React.FC<RecognitionProgressProps> = ({ statusMessage, sourceType }) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-xl mx-auto p-8 rounded-2xl bg-[#12141c] border border-white/10 shadow-2xl flex flex-col items-center text-center">
      {/* Vinyl / Soundwave Icon */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-full bg-[#181b26] border border-white/15 flex items-center justify-center animate-spin [animation-duration:6s]">
          <Disc3 className="w-10 h-10 text-[#ff6b2b]" />
        </div>
        <div className="absolute inset-0 rounded-full border border-[#ff6b2b]/30 animate-ping [animation-duration:2.5s]" />
      </div>

      {/* Frequency bars animation */}
      <div className="flex items-end justify-center gap-1.5 h-12 mb-6" aria-hidden="true">
        {[40, 75, 55, 90, 65, 100, 70, 85, 45, 95, 60, 80, 50, 70, 40].map((height, i) => (
          <span
            key={i}
            className="w-1.5 bg-gradient-to-t from-[#ff6b2b] to-[#ffaa75] rounded-full transition-all duration-300"
            style={{
              height: `${Math.max(16, (height * ((i + stepIndex) % 4 + 1)) / 4)}%`,
            }}
          />
        ))}
      </div>

      <h3 className="text-lg font-semibold text-white mb-2">
        {sourceType === 'mic' ? 'Listening & Identifying...' : 'Analyzing Media...'}
      </h3>
      
      <p className="text-sm text-slate-400 mb-6 min-h-[20px] transition-opacity duration-200">
        {statusMessage || PROGRESS_STEPS[stepIndex]}
      </p>

      {/* Progress Steps Indicators */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 px-2">
        {PROGRESS_STEPS.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
              idx <= stepIndex ? 'bg-[#ff6b2b]' : 'bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
