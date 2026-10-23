import type { SongOriginInfo } from './song-origin.ts';

export interface MusicTrackResult {
  id: string;
  title: string;
  artist: string;
  album: string;
  releaseDate?: string;
  artworkUrl?: string;
  confidence: number; // 0 - 100
  duration?: string;
  timestampOffset?: string;
  genre?: string;
  bpm?: number;
  musicalKey?: string;
  lyricsPreview?: string;
  previewAudioUrl?: string;
  links: {
    spotify: string;
    appleMusic: string;
    youtube: string;
    shazam: string;
    deezer: string;
  };
  source: 'file' | 'link' | 'mic' | 'sample';
  recognizedAt: string;
  summary?: string;
  origin?: SongOriginInfo;
}

export function generatePlatformLinks(title: string, artist: string): MusicTrackResult['links'] {
  const query = encodeURIComponent(`${title} ${artist}`.trim());
  return {
    spotify: `https://open.spotify.com/search/${query}`,
    appleMusic: `https://music.apple.com/search?term=${query}`,
    youtube: `https://www.youtube.com/results?search_query=${query}`,
    shazam: `https://www.shazam.com/search/${query}`,
    deezer: `https://www.deezer.com/search/${query}`,
  };
}

export function normalizeConfidence(rawScore: number | string | undefined): number {
  if (rawScore === undefined || rawScore === null) return 85;
  const num = typeof rawScore === 'string' ? parseFloat(rawScore) : rawScore;
  if (isNaN(num)) return 85;
  // If score is between 0 and 1, convert to percentage
  if (num > 0 && num <= 1) {
    return Math.round(num * 100);
  }
  return Math.min(100, Math.max(10, Math.round(num)));
}

export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function validateFileSize(fileSizeBytes: number, maxMb: number = 100): boolean {
  const maxBytes = maxMb * 1024 * 1024;
  return fileSizeBytes > 0 && fileSizeBytes <= maxBytes;
}
