import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Copy, 
  Check, 
  Share2, 
  ExternalLink, 
  RotateCcw, 
  Music, 
  Sparkles,
  Clock,
  Radio,
  GitBranch,
  Disc,
  Layers,
  ArrowRight
} from 'lucide-react';
import { MusicTrackResult } from '../utils/recognition-engine.ts';
import { audioSynth } from '../utils/web-audio-synth.ts';

interface RecognitionResultModalProps {
  result: MusicTrackResult;
  onReset: () => void;
}

export const RecognitionResultModal: React.FC<RecognitionResultModalProps> = ({ result, onReset }) => {
  const [isPlayingIdentified, setIsPlayingIdentified] = useState(false);
  const [isPlayingOriginal, setIsPlayingOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [originImageError, setOriginImageError] = useState(false);
  
  const identifiedAudioRef = React.useRef<HTMLAudioElement | null>(null);
  const originalAudioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioSynth.stop();
      if (identifiedAudioRef.current) {
        identifiedAudioRef.current.pause();
        identifiedAudioRef.current = null;
      }
      if (originalAudioRef.current) {
        originalAudioRef.current.pause();
        originalAudioRef.current = null;
      }
    };
  }, []);

  const stopAllAudio = () => {
    if (identifiedAudioRef.current) {
      identifiedAudioRef.current.pause();
      identifiedAudioRef.current = null;
    }
    if (originalAudioRef.current) {
      originalAudioRef.current.pause();
      originalAudioRef.current = null;
    }
    audioSynth.stop();
    setIsPlayingIdentified(false);
    setIsPlayingOriginal(false);
  };

  const handleToggleIdentifiedPlay = () => {
    if (isPlayingIdentified) {
      stopAllAudio();
    } else {
      stopAllAudio();
      if (result.previewAudioUrl) {
        try {
          const audio = new Audio(result.previewAudioUrl);
          identifiedAudioRef.current = audio;
          audio.play().then(() => {
            setIsPlayingIdentified(true);
          }).catch((err) => {
            console.warn('Real audio preview issue, using fallback synth:', err);
            playSynth();
          });
          audio.onended = () => {
            setIsPlayingIdentified(false);
            identifiedAudioRef.current = null;
          };
          return;
        } catch (err) {
          console.warn('Audio element error:', err);
        }
      }
      playSynth();
    }
  };

  const handleToggleOriginalPlay = () => {
    if (isPlayingOriginal) {
      stopAllAudio();
    } else {
      stopAllAudio();
      const originPreview = result.origin?.previewAudioUrl;
      if (originPreview) {
        try {
          const audio = new Audio(originPreview);
          originalAudioRef.current = audio;
          audio.play().then(() => {
            setIsPlayingOriginal(true);
          }).catch((err) => {
            console.warn('Original audio preview error:', err);
          });
          audio.onended = () => {
            setIsPlayingOriginal(false);
            originalAudioRef.current = null;
          };
        } catch (err) {
          console.warn('Original audio element error:', err);
        }
      }
    }
  };

  const playSynth = () => {
    const type = result.genre?.toLowerCase().includes('synth')
      ? 'synthwave'
      : result.genre?.toLowerCase().includes('acoustic')
      ? 'acoustic'
      : result.genre?.toLowerCase().includes('ambient') || result.genre?.toLowerCase().includes('jazz')
      ? 'ambient'
      : 'electronic';
    
    audioSynth.playTrackPreview(type);
    setIsPlayingIdentified(true);
  };

  const handleCopy = () => {
    let text = `${result.title} by ${result.artist} (${result.album || 'Single'}, ${result.releaseDate || ''})`;
    if (result.origin?.isDerivative) {
      text += `\nOriginal Song: ${result.origin.originalTitle} by ${result.origin.originalArtist} (${result.origin.originalAlbum || ''}, ${result.origin.originalReleaseYear || ''})`;
    }
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${result.title} - ${result.artist}`,
        text: `Identified with Tuneora: ${result.title} by ${result.artist}${result.origin?.isDerivative ? ` (Origin: ${result.origin.originalTitle} by ${result.origin.originalArtist})` : ''}`,
        url: window.location.href,
      }).catch(() => handleCopy());
    } else {
      handleCopy();
    }
  };

  const origin = result.origin;

  return (
    <div 
      className="w-full max-w-4xl mx-auto rounded-3xl bg-[#12141c] border border-white/10 p-6 md:p-8 shadow-2xl transition-all duration-300"
    >
      {/* Header kicker */}
      <div className="flex items-center justify-between pb-6 border-b border-white/[0.08] mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-1 text-[#ff6b2b]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Match Confirmed</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Confidence: <strong className="text-white font-semibold tabular-nums">{result.confidence}%</strong></span>
          {result.timestampOffset && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                <span className="tabular-nums">Offset {result.timestampOffset}</span>
              </span>
            </>
          )}
          {origin?.isDerivative && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ff6b2b]/15 text-[#ff6b2b] text-[11px] font-semibold">
                <GitBranch className="w-3 h-3" />
                <span>{origin.derivativeType}</span>
              </span>
            </>
          )}
        </div>

        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Identify Another</span>
        </button>
      </div>

      {/* Main Track Presentation */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-8">
        {/* Cover Artwork */}
        <div className="md:col-span-5 relative group">
          <div className="aspect-square rounded-2xl overflow-hidden bg-[#181a24] border border-white/10 relative shadow-lg">
            {!imageError && result.artworkUrl ? (
              <img
                src={result.artworkUrl}
                alt={`${result.title} cover artwork`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1c26] to-[#0f1118] text-slate-400 p-6 text-center">
                <Music className="w-16 h-16 text-[#ff6b2b] mb-3 stroke-[1.5]" />
                <span className="text-sm font-semibold text-white">{result.title}</span>
                <span className="text-xs text-slate-400">{result.artist}</span>
              </div>
            )}

            {/* Play/Pause overlay button */}
            <button
              onClick={handleToggleIdentifiedPlay}
              aria-label={isPlayingIdentified ? "Pause audio preview" : "Play audio preview"}
              className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-[#ff6b2b] hover:bg-[#ff8046] text-white flex items-center justify-center shadow-xl shadow-[#ff6b2b]/40 transition-transform transform active:scale-90"
            >
              {isPlayingIdentified ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>
          </div>

          {/* Audio Preview Indicator */}
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <Radio className={`w-3.5 h-3.5 ${isPlayingIdentified ? 'text-[#ff6b2b] animate-pulse' : 'text-slate-500'}`} />
              <span>
                {result.previewAudioUrl
                  ? (isPlayingIdentified ? 'Preview Audio Playing' : '30s Audio Stream Available')
                  : (isPlayingIdentified ? 'Synthesized Preview Playing' : 'Preview Synthesizer Available')}
              </span>
            </span>
            <span className="font-mono tabular-nums">{result.duration || '3:30'}</span>
          </div>
        </div>

        {/* Track Metadata Column */}
        <div className="md:col-span-7 flex flex-col justify-center">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#ff6b2b]">
                {result.genre || 'Identified Track'}
              </span>
              {origin?.isDerivative && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-medium border border-amber-500/20">
                  Derivative Version
                </span>
              )}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight mb-1">
              {result.title}
            </h2>
            <p className="text-lg text-slate-300 font-medium">
              {result.artist}
            </p>
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pb-4 mb-4 border-b border-white/[0.08]">
            <span>Album: <strong className="text-slate-200">{result.album || 'Single'}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Released: <strong className="text-slate-200">{result.releaseDate || '2024'}</strong></span>
            {result.bpm && (
              <>
                <span aria-hidden="true">·</span>
                <span>BPM: <strong className="text-slate-200 tabular-nums">{result.bpm}</strong></span>
              </>
            )}
            {result.musicalKey && (
              <>
                <span aria-hidden="true">·</span>
                <span>Key: <strong className="text-slate-200">{result.musicalKey}</strong></span>
              </>
            )}
          </div>

          {/* Lyrics / Acoustic Signature Snippet */}
          {result.lyricsPreview && (
            <div className="p-3.5 rounded-xl bg-[#171922] border border-white/[0.06] mb-5">
              <span className="text-[11px] font-medium text-slate-400 block mb-1">Acoustic Signature:</span>
              <p className="text-xs text-slate-200 italic leading-relaxed">
                "{result.lyricsPreview}"
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 px-3 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/10 flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Full Details' : 'Copy Track & Origin'}</span>
            </button>

            <button
              onClick={handleShare}
              className="py-2.5 px-3 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/10 flex items-center justify-center gap-1.5 transition-colors"
              title="Share"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>

          {/* Streaming Platforms Links */}
          <div>
            <span className="text-xs font-medium text-slate-400 block mb-2">Listen to Detected Track:</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <a
                href={result.links.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-[#181a24] hover:bg-[#202330] border border-white/10 text-xs font-medium text-slate-200 hover:text-white flex items-center justify-between transition-colors"
              >
                <span>Spotify</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              <a
                href={result.links.appleMusic}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-[#181a24] hover:bg-[#202330] border border-white/10 text-xs font-medium text-slate-200 hover:text-white flex items-center justify-between transition-colors"
              >
                <span>Apple Music</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              <a
                href={result.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-[#181a24] hover:bg-[#202330] border border-white/10 text-xs font-medium text-slate-200 hover:text-white flex items-center justify-between transition-colors"
              >
                <span>{result.source === 'link' ? 'Source Media' : 'YouTube'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* SONG ORIGINE & SAMPLE PEDIGREE CARD */}
      {origin && (
        <div className="pt-6 border-t border-white/[0.08] mt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#ff6b2b]/15 flex items-center justify-center text-[#ff6b2b]">
                <Disc className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Song Origin & Master Heritage</span>
                  <span className="text-xs font-normal text-slate-400">("Song Origine")</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {origin.isDerivative 
                    ? `Identified original composition & samples behind this ${origin.derivativeType.toLowerCase()}`
                    : `Authentic original master recording analysis`}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-300">
              <Layers className="w-3.5 h-3.5 text-[#ff6b2b]" />
              <span>{origin.derivativeType}</span>
            </div>
          </div>

          {/* Original Song Detail Card */}
          <div className="rounded-2xl bg-[#171924] border border-white/10 p-5 md:p-6 shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              
              {/* Original Artwork & Preview */}
              <div className="md:col-span-4 flex flex-col items-center">
                <div className="w-full aspect-square max-w-[200px] rounded-xl overflow-hidden bg-[#10121a] border border-white/10 relative shadow-md">
                  {!originImageError && origin.artworkUrl ? (
                    <img
                      src={origin.artworkUrl}
                      alt={`${origin.originalTitle} original album artwork`}
                      referrerPolicy="no-referrer"
                      onError={() => setOriginImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#151722] text-slate-400 p-4 text-center">
                      <Disc className="w-12 h-12 text-[#ff6b2b] mb-2" />
                      <span className="text-xs font-bold text-white">{origin.originalTitle}</span>
                      <span className="text-[11px] text-slate-400">{origin.originalArtist}</span>
                    </div>
                  )}

                  {/* Play Original Audio Preview */}
                  {origin.previewAudioUrl && (
                    <button
                      onClick={handleToggleOriginalPlay}
                      aria-label={isPlayingOriginal ? "Pause original song preview" : "Play original song preview"}
                      className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-lg transition-transform transform active:scale-95"
                      title="Play original master audio preview"
                    >
                      {isPlayingOriginal ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>
                  )}
                </div>

                {origin.previewAudioUrl ? (
                  <span className="mt-2 text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                    <Radio className={`w-3 h-3 ${isPlayingOriginal ? 'animate-pulse' : ''}`} />
                    <span>{isPlayingOriginal ? 'Playing Original Master' : 'Play Original Preview'}</span>
                  </span>
                ) : (
                  <span className="mt-2 text-[11px] text-slate-500">Official catalog match</span>
                )}
              </div>

              {/* Original Song Lineage Information */}
              <div className="md:col-span-8 flex flex-col">
                <div className="mb-3">
                  <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block mb-0.5">
                    Original Composition
                  </span>
                  <h4 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    <span>{origin.originalTitle}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500 inline" />
                    <span className="text-[#ff6b2b]">{origin.originalArtist}</span>
                  </h4>
                </div>

                {/* Metadata badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-3 pb-3 border-b border-white/[0.06]">
                  {origin.originalAlbum && (
                    <span>Album: <strong className="text-white">{origin.originalAlbum}</strong></span>
                  )}
                  {origin.originalReleaseYear && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span>Original Year: <strong className="text-white">{origin.originalReleaseYear}</strong></span>
                    </>
                  )}
                  {origin.recordLabel && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span>Label: <strong className="text-white">{origin.recordLabel}</strong></span>
                    </>
                  )}
                </div>

                {/* Songwriters & Producers */}
                {(origin.songwriters || origin.producers) && (
                  <div className="text-xs text-slate-400 space-y-1 mb-3">
                    {origin.songwriters && origin.songwriters.length > 0 && (
                      <div>
                        <span className="text-slate-500">Songwriters / Composers: </span>
                        <span className="text-slate-200">{origin.songwriters.join(', ')}</span>
                      </div>
                    )}
                    {origin.producers && origin.producers.length > 0 && (
                      <div>
                        <span className="text-slate-500">Original Producers: </span>
                        <span className="text-slate-200">{origin.producers.join(', ')}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Heritage Summary */}
                <div className="text-xs text-slate-300 leading-relaxed bg-[#12141c]/60 p-3 rounded-xl border border-white/[0.04] mb-3">
                  <p>{origin.heritageSummary}</p>
                </div>

                {/* Sampled Elements & Transformations */}
                {(origin.sampledElements || origin.transformations) && (
                  <div className="space-y-2 mb-4">
                    {origin.sampledElements && origin.sampledElements.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-slate-400 text-[11px] mr-1">Elements Used:</span>
                        {origin.sampledElements.map((elem, i) => (
                          <span 
                            key={i} 
                            className="px-2 py-0.5 rounded-md bg-white/[0.06] text-slate-200 text-[11px] border border-white/[0.06]"
                          >
                            {elem}
                          </span>
                        ))}
                      </div>
                    )}

                    {origin.transformations && (
                      <div className="text-[11px] text-slate-400">
                        <span className="text-slate-500">Acoustic Alterations: </span>
                        <span>{origin.transformations}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Stream the Original Song */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Listen to the Original Master:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={origin.officialLinks.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#10121a] hover:bg-[#1f2230] border border-white/10 text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
                    >
                      <span>Spotify Original</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>

                    {origin.officialLinks.appleMusic && (
                      <a
                        href={origin.officialLinks.appleMusic}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#10121a] hover:bg-[#1f2230] border border-white/10 text-xs font-medium text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition-colors"
                      >
                        <span>Apple Music Master</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    )}

                    <a
                      href={origin.officialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#10121a] hover:bg-[#1f2230] border border-white/10 text-xs font-medium text-red-400 hover:text-red-300 flex items-center gap-1.5 transition-colors"
                    >
                      <span>Official Music Video</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>

                    <a
                      href={origin.officialLinks.deezer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#10121a] hover:bg-[#1f2230] border border-white/10 text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1.5 transition-colors"
                    >
                      <span>Deezer Original</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
