/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  Link2, 
  Mic, 
  Sparkles, 
  Radio, 
  Music, 
  CheckCircle2, 
  ShieldCheck, 
  Zap,
  Volume2
} from 'lucide-react';
import { Header } from './components/Header.tsx';
import { FileUploadSection } from './components/FileUploadSection.tsx';
import { LinkRecognitionSection } from './components/LinkRecognitionSection.tsx';
import { LiveMicrophoneSection } from './components/LiveMicrophoneSection.tsx';
import { SampleShowcaseSection } from './components/SampleShowcaseSection.tsx';
import { RecognitionProgress } from './components/RecognitionProgress.tsx';
import { RecognitionResultModal } from './components/RecognitionResultModal.tsx';
import { RecentHistory } from './components/RecentHistory.tsx';
import { HowItWorks } from './components/HowItWorks.tsx';
import { FaqSection } from './components/FaqSection.tsx';
import { Footer } from './components/Footer.tsx';
import { MusicTrackResult } from './utils/recognition-engine.ts';
import { SampleTrackItem } from './data/sample-tracks.ts';

type InputMode = 'file' | 'link' | 'mic' | 'sample';

export default function App() {
  const [activeMode, setActiveMode] = useState<InputMode>('file');
  const [isLoading, setIsLoading] = useState(false);
  const [progressStatus, setProgressStatus] = useState<string | undefined>(undefined);
  const [currentResult, setCurrentResult] = useState<MusicTrackResult | null>(null);
  const [history, setHistory] = useState<MusicTrackResult[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('tuneora_recent_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save to history helper
  const addToHistory = (result: MusicTrackResult) => {
    setCurrentResult(result);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.title !== result.title || item.artist !== result.artist);
      const updated = [result, ...filtered].slice(0, 15);
      try {
        localStorage.setItem('tuneora_recent_history', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    // Scroll to result station
    setTimeout(() => {
      const el = document.getElementById('recognition-station');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('tuneora_recent_history');
    } catch {
      // ignore
    }
  };

  // Recognize file upload or mic audio
  const handleRecognizeFile = async (
    fileBase64: string,
    mimeType: string,
    fileName: string,
    offsetSeconds: number
  ) => {
    setIsLoading(true);
    setGlobalError(null);
    setCurrentResult(null);
    setProgressStatus('Uploading media slice & analyzing acoustic spectrum...');

    try {
      const res = await fetch('/api/recognize/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64,
          mimeType,
          fileName,
          offsetSeconds,
          source: activeMode === 'mic' ? 'mic' : 'file',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Audio recognition failed. Please try again.');
      }

      addToHistory(data.result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Audio recognition failed.';
      setGlobalError(message);
    } finally {
      setIsLoading(false);
      setProgressStatus(undefined);
    }
  };

  // Recognize media URL
  const handleRecognizeLink = async (url: string, offsetSeconds: number) => {
    setIsLoading(true);
    setGlobalError(null);
    setCurrentResult(null);
    setProgressStatus('Fetching online video stream and parsing audio signature...');

    try {
      const res = await fetch('/api/recognize/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, offsetSeconds }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Link recognition failed. Please verify the link.');
      }

      addToHistory(data.result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Link recognition failed.';
      setGlobalError(message);
    } finally {
      setIsLoading(false);
      setProgressStatus(undefined);
    }
  };

  // Recognize studio sample
  const handleSelectSample = async (sample: SampleTrackItem) => {
    setIsLoading(true);
    setGlobalError(null);
    setCurrentResult(null);
    setProgressStatus(`Extracting acoustic signature for "${sample.title}"...`);

    try {
      const res = await fetch('/api/recognize/sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleId: sample.id }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sample recognition failed.');
      }

      addToHistory(data.result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sample recognition failed.';
      setGlobalError(message);
    } finally {
      setIsLoading(false);
      setProgressStatus(undefined);
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-sans selection:bg-[#ff6b2b]/30 selection:text-white">
      {/* 3-Zone Top Navigation */}
      <Header
        onSelectMode={(mode) => {
          setActiveMode(mode);
          setCurrentResult(null);
          const el = document.getElementById('recognition-station');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenHistory={() => {
          const el = document.getElementById('recent-history-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        historyCount={history.length}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-16 md:pt-16 md:pb-24 px-6 overflow-hidden">
          {/* Subtle Ambient Radial Glow */}
          <div 
            aria-hidden="true" 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#ff6b2b]/10 blur-[140px] pointer-events-none rounded-full"
          />

          <div className="max-w-5xl mx-auto text-center relative z-10">
            {/* Editorial Kicker */}
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] sm:text-xs text-slate-300 mb-6 max-w-full">
              <span className="flex items-center gap-1 text-[#ff6b2b]">
                <Zap className="w-3.5 h-3.5" />
                <span className="font-medium">Acoustic AI</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="text-slate-400">Audio, Video & Social Links</span>
            </div>

            {/* Display Headline */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.15] mb-5 text-balance max-w-4xl mx-auto">
              Identify Any Song from Audio Files, Videos & Links
            </h1>

            {/* Subtitle Value Proposition */}
            <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Fast, free online music recognition. Upload MP3/MP4 files, paste links from YouTube, TikTok and Instagram, or listen in real time with your microphone.
            </p>

            {/* Quick Trust Highlights */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-slate-400 mb-10 max-w-lg sm:max-w-none mx-auto text-left sm:text-center">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Up to 100MB Files</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>YouTube & TikTok</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Offset Scrubber</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Streaming Links</span>
              </span>
            </div>
          </div>

          {/* Recognition Station Container */}
          <div id="recognition-station" className="max-w-3xl mx-auto relative z-10">
            {/* Mode Switcher Tabs - Responsive scrollable & compact on mobile */}
            <div className="flex items-center justify-start sm:justify-center p-1.5 bg-[#12141c] border border-white/10 rounded-2xl mb-6 shadow-xl gap-1 overflow-x-auto">
              <button
                onClick={() => {
                  setActiveMode('file');
                  setCurrentResult(null);
                }}
                className={`flex-1 min-w-[76px] py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
                  activeMode === 'file'
                    ? 'bg-[#1e2230] text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UploadCloud className="w-4 h-4 text-[#ff6b2b] shrink-0" />
                <span><span className="inline sm:hidden">File</span><span className="hidden sm:inline">Upload Media</span></span>
              </button>

              <button
                onClick={() => {
                  setActiveMode('link');
                  setCurrentResult(null);
                }}
                className={`flex-1 min-w-[76px] py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
                  activeMode === 'link'
                    ? 'bg-[#1e2230] text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Link2 className="w-4 h-4 text-[#ff6b2b] shrink-0" />
                <span><span className="inline sm:hidden">Link</span><span className="hidden sm:inline">Video Link</span></span>
              </button>

              <button
                onClick={() => {
                  setActiveMode('mic');
                  setCurrentResult(null);
                }}
                className={`flex-1 min-w-[76px] py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
                  activeMode === 'mic'
                    ? 'bg-[#1e2230] text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mic className="w-4 h-4 text-[#ff6b2b] shrink-0" />
                <span><span className="inline sm:hidden">Mic</span><span className="hidden sm:inline">Live Mic</span></span>
              </button>

              <button
                onClick={() => {
                  setActiveMode('sample');
                  setCurrentResult(null);
                }}
                className={`flex-1 min-w-[76px] py-2.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
                  activeMode === 'sample'
                    ? 'bg-[#1e2230] text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Radio className="w-4 h-4 text-[#ff6b2b] shrink-0" />
                <span><span className="inline sm:hidden">Samples</span><span className="hidden sm:inline">Studio Samples</span></span>
              </button>
            </div>

            {/* Global Error Banner */}
            {globalError && (
              <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center justify-between gap-3">
                <span>{globalError}</span>
                <button
                  onClick={() => setGlobalError(null)}
                  className="text-rose-400 hover:text-white font-medium"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Recognition Dynamic Content: Loading | Result | Input Panels */}
            {isLoading ? (
              <RecognitionProgress
                statusMessage={progressStatus}
                sourceType={activeMode}
              />
            ) : currentResult ? (
              <RecognitionResultModal
                result={currentResult}
                onReset={() => setCurrentResult(null)}
              />
            ) : (
              <div className="transition-all duration-300">
                {activeMode === 'file' && (
                  <FileUploadSection
                    onRecognize={handleRecognizeFile}
                    isLoading={isLoading}
                  />
                )}

                {activeMode === 'link' && (
                  <LinkRecognitionSection
                    onRecognize={handleRecognizeLink}
                    isLoading={isLoading}
                  />
                )}

                {activeMode === 'mic' && (
                  <LiveMicrophoneSection
                    onRecognize={handleRecognizeFile}
                    isLoading={isLoading}
                  />
                )}

                {activeMode === 'sample' && (
                  <SampleShowcaseSection
                    onSelectSample={handleSelectSample}
                    isLoading={isLoading}
                  />
                )}
              </div>
            )}
          </div>
        </section>


        {/* Recent History Section */}
        <div id="recent-history-section">
          <RecentHistory
            history={history}
            onSelectTrack={(track) => {
              setCurrentResult(track);
              const el = document.getElementById('recognition-station');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            onClearHistory={handleClearHistory}
          />
        </div>

        {/* How It Works 3-Step Guide */}
        <HowItWorks />

        {/* FAQ Section */}
        <FaqSection />
      </main>

      {/* Quiet Footer with Legal & Ephemeral Processing Notice */}
      <Footer />
    </div>
  );
}
