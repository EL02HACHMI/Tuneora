/**
 * URL validation and media source extraction for Tuneora.
 */

export interface ParsedMediaUrl {
  isValid: boolean;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'soundcloud' | 'direct' | 'unknown';
  cleanedUrl: string;
  mediaId?: string;
  mediaType: 'video' | 'audio' | 'stream';
  errorMessage?: string;
}

const FORBIDDEN_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254', '::1'];

const DIRECT_AUDIO_EXTENSIONS = ['.mp3', '.wav', '.aac', '.flac', '.ogg', '.m4a', '.wma', '.opus'];
const DIRECT_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.mkv', '.avi', '.m4v'];

export function parseAndValidateMediaUrl(rawUrl: string): ParsedMediaUrl {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return {
      isValid: false,
      platform: 'unknown',
      cleanedUrl: '',
      mediaType: 'stream',
      errorMessage: 'Please enter a valid URL',
    };
  }

  const trimmed = rawUrl.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      isValid: false,
      platform: 'unknown',
      cleanedUrl: trimmed,
      mediaType: 'stream',
      errorMessage: 'Invalid URL format. Include http:// or https://',
    };
  }

  // Security: Prevent SSRF
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return {
      isValid: false,
      platform: 'unknown',
      cleanedUrl: trimmed,
      mediaType: 'stream',
      errorMessage: 'Only HTTP and HTTPS links are supported',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOSTS.some(forbidden => hostname === forbidden || hostname.endsWith(`.${forbidden}`))) {
    return {
      isValid: false,
      platform: 'unknown',
      cleanedUrl: trimmed,
      mediaType: 'stream',
      errorMessage: 'Private and local network addresses are not allowed',
    };
  }

  const pathname = parsed.pathname;

  // YouTube
  if (hostname.includes('youtube.com') || hostname === 'youtu.be') {
    let videoId: string | undefined;
    if (hostname === 'youtu.be') {
      videoId = pathname.slice(1).split('/')[0];
    } else if (pathname.startsWith('/shorts/')) {
      videoId = pathname.replace('/shorts/', '').split('/')[0];
    } else if (pathname.startsWith('/watch')) {
      videoId = parsed.searchParams.get('v') || undefined;
    }

    if (videoId) {
      return {
        isValid: true,
        platform: 'youtube',
        cleanedUrl: `https://www.youtube.com/watch?v=${videoId}`,
        mediaId: videoId,
        mediaType: 'video',
      };
    }
  }

  // TikTok
  if (hostname.includes('tiktok.com')) {
    return {
      isValid: true,
      platform: 'tiktok',
      cleanedUrl: trimmed,
      mediaType: 'video',
    };
  }

  // Instagram
  if (hostname.includes('instagram.com')) {
    if (pathname.includes('/reel/') || pathname.includes('/p/') || pathname.includes('/tv/')) {
      return {
        isValid: true,
        platform: 'instagram',
        cleanedUrl: trimmed,
        mediaType: 'video',
      };
    }
  }

  // Twitter / X
  if (hostname.includes('twitter.com') || hostname === 'x.com') {
    if (pathname.includes('/status/')) {
      return {
        isValid: true,
        platform: 'twitter',
        cleanedUrl: trimmed,
        mediaType: 'video',
      };
    }
  }

  // SoundCloud
  if (hostname.includes('soundcloud.com')) {
    return {
      isValid: true,
      platform: 'soundcloud',
      cleanedUrl: trimmed,
      mediaType: 'audio',
    };
  }

  // Direct Audio / Video file URLs
  const lowerPath = pathname.toLowerCase();
  for (const ext of DIRECT_AUDIO_EXTENSIONS) {
    if (lowerPath.endsWith(ext)) {
      return {
        isValid: true,
        platform: 'direct',
        cleanedUrl: trimmed,
        mediaType: 'audio',
      };
    }
  }

  for (const ext of DIRECT_VIDEO_EXTENSIONS) {
    if (lowerPath.endsWith(ext)) {
      return {
        isValid: true,
        platform: 'direct',
        cleanedUrl: trimmed,
        mediaType: 'video',
      };
    }
  }

  return {
    isValid: false,
    platform: 'unknown',
    cleanedUrl: trimmed,
    mediaType: 'stream',
    errorMessage: 'Unsupported platform or file extension. Supported: YouTube, TikTok, Instagram, X/Twitter, SoundCloud, or direct audio/video files (.mp3, .mp4, .wav, .webm, etc.)',
  };
}

export function parseTimestampToSeconds(timestamp: string | number): number {
  if (typeof timestamp === 'number') {
    return Math.max(0, Math.floor(timestamp));
  }
  if (!timestamp || typeof timestamp !== 'string') return 0;
  
  const parts = timestamp.trim().split(':').map(p => Number(p));
  if (parts.some(p => isNaN(p) || p < 0)) return 0;

  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}
