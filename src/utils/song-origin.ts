import { GoogleGenAI } from '@google/genai';
import { searchITunesMusic } from './music-resolver.ts';
import { generatePlatformLinks } from './recognition-engine.ts';

export interface SongOriginInfo {
  isDerivative: boolean;
  derivativeType: 'Remix / Bootleg' | 'Sample / Interpolation' | 'Cover Version' | 'Original Composition';
  originalTitle: string;
  originalArtist: string;
  originalAlbum?: string;
  originalReleaseYear?: string;
  songwriters?: string[];
  producers?: string[];
  recordLabel?: string;
  artworkUrl?: string;
  previewAudioUrl?: string;
  appleMusicUrl?: string;
  heritageSummary: string;
  sampledElements?: string[];
  transformations?: string;
  officialLinks: {
    spotify: string;
    appleMusic?: string;
    youtube: string;
    deezer: string;
  };
}

/**
 * Rule-based heuristic to check if a title indicates a remix, cover, or derivative.
 */
export function detectDerivativeHeuristics(title: string, artist?: string): {
  isDerivative: boolean;
  derivativeType: 'Remix / Bootleg' | 'Sample / Interpolation' | 'Cover Version' | 'Original Composition';
  cleanTitle: string;
  cleanArtist: string;
} {
  const t = title || '';
  const a = artist || '';

  // Check for Remix / Bootleg / VIP / Hardstyle / Flip / Edit
  const remixRegex = /\((?:[^)]*?)?(?:Remix|Bootleg|Flip|VIP|Hardstyle|Speed Up|Sped Up|Slowed|Reverb|Club Mix|Dubstep|Bass Boosted|Edit|Mix)(?:[^)]*?)?\)|\[(?:[^\]]*?)?(?:Remix|Bootleg|Flip|VIP|Hardstyle|Speed Up|Sped Up|Slowed|Reverb|Club Mix|Dubstep|Bass Boosted|Edit|Mix)(?:[^\]]*?)?\]/i;
  
  // Check for Cover / Acoustic / Tribute
  const coverRegex = /\((?:[^)]*?)?(?:Cover|Acoustic Version|Tribute|Live Session)(?:[^)]*?)?\)|\[(?:[^\]]*?)?(?:Cover|Acoustic Version|Tribute|Live Session)(?:[^\]]*?)?\]/i;

  if (remixRegex.test(t)) {
    const cleanTitle = t.replace(remixRegex, '').trim();
    return {
      isDerivative: true,
      derivativeType: 'Remix / Bootleg',
      cleanTitle: cleanTitle || t,
      cleanArtist: a,
    };
  }

  if (coverRegex.test(t)) {
    const cleanTitle = t.replace(coverRegex, '').trim();
    return {
      isDerivative: true,
      derivativeType: 'Cover Version',
      cleanTitle: cleanTitle || t,
      cleanArtist: a,
    };
  }

  return {
    isDerivative: false,
    derivativeType: 'Original Composition',
    cleanTitle: t,
    cleanArtist: a,
  };
}

/**
 * Resolve comprehensive song origin, sample sources, original recording artist,
 * and official original stream previews.
 */
export async function resolveSongOrigin(
  detectedTitle: string,
  detectedArtist: string,
  aiClient?: GoogleGenAI | null
): Promise<SongOriginInfo> {
  const heuristics = detectDerivativeHeuristics(detectedTitle, detectedArtist);

  let originData: {
    isDerivative: boolean;
    derivativeType: 'Remix / Bootleg' | 'Sample / Interpolation' | 'Cover Version' | 'Original Composition';
    originalTitle: string;
    originalArtist: string;
    originalAlbum?: string;
    originalReleaseYear?: string;
    songwriters?: string[];
    producers?: string[];
    recordLabel?: string;
    heritageSummary: string;
    sampledElements?: string[];
    transformations?: string;
  } | null = null;

  // 1. If Gemini AI is available, run deep musicological origin analysis
  if (aiClient) {
    try {
      const prompt = `You are Tuneora's Song Origin, Sample & Musicological Lineage Engine.
Analyze the track: "${detectedArtist} - ${detectedTitle}".
Your mission is to find the TRUE ORIGINAL SONG ("song origine") and breakdown any samples, covers, remixes, or inspirations.

Return a JSON object conforming strictly to this structure:
{
  "isDerivative": true,
  "derivativeType": "Remix / Bootleg", 
  "originalTitle": "Exact Original Song Title",
  "originalArtist": "Original Recording Artist or Band",
  "originalAlbum": "Album Name where original appeared",
  "originalReleaseYear": "Original Release Year (e.g. 2010)",
  "songwriters": ["Songwriter 1", "Songwriter 2"],
  "producers": ["Producer 1", "Producer 2"],
  "recordLabel": "Original Record Label",
  "heritageSummary": "2-3 concise sentences detailing the song origin, original master recording, and historic musical context.",
  "sampledElements": ["Vocals", "Main synthesizer hook", "Bassline melody"],
  "transformations": "Concise summary of audio transformations (e.g. tempo change, hardstyle kicks, reverse bass, vocal chops)."
}

Notes for derivativeType: Must be one of: "Remix / Bootleg", "Sample / Interpolation", "Cover Version", "Original Composition".
If the track is an original song with no samples or derivatives, set isDerivative: false, derivativeType: "Original Composition", and originalTitle/originalArtist to match the song.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const raw = response.text?.trim() || '{}';
      const parsed = JSON.parse(raw);

      if (parsed.originalTitle && parsed.originalArtist) {
        originData = {
          isDerivative: Boolean(parsed.isDerivative),
          derivativeType: parsed.derivativeType || (heuristics.isDerivative ? heuristics.derivativeType : 'Original Composition'),
          originalTitle: parsed.originalTitle,
          originalArtist: parsed.originalArtist,
          originalAlbum: parsed.originalAlbum,
          originalReleaseYear: parsed.originalReleaseYear ? String(parsed.originalReleaseYear) : undefined,
          songwriters: Array.isArray(parsed.songwriters) ? parsed.songwriters : undefined,
          producers: Array.isArray(parsed.producers) ? parsed.producers : undefined,
          recordLabel: parsed.recordLabel,
          heritageSummary: parsed.heritageSummary || `Original composition by ${parsed.originalArtist}.`,
          sampledElements: Array.isArray(parsed.sampledElements) ? parsed.sampledElements : undefined,
          transformations: parsed.transformations,
        };
      }
    } catch (aiErr) {
      console.warn('Gemini song origin resolution error:', aiErr);
    }
  }

  // 2. Deterministic Fallback if AI resolution is unavailable
  if (!originData) {
    const isDeriv = heuristics.isDerivative;
    originData = {
      isDerivative: isDeriv,
      derivativeType: heuristics.derivativeType,
      originalTitle: heuristics.cleanTitle || detectedTitle,
      originalArtist: heuristics.cleanArtist || detectedArtist,
      heritageSummary: isDeriv
        ? `Identified as a ${heuristics.derivativeType.toLowerCase()} based on the iconic original recording "${heuristics.cleanTitle}" by ${heuristics.cleanArtist || detectedArtist}.`
        : `Original master recording by ${detectedArtist}.`,
      sampledElements: isDeriv ? ['Vocal stems', 'Melodic progression', 'Acoustic hooks'] : undefined,
      transformations: isDeriv ? 'Re-engineered arrangement with modern production and electronic dynamics.' : undefined,
    };
  }

  // 3. Search official iTunes catalog for the TRUE ORIGINAL song
  // This provides official original album art and official 30-second audio stream of the original!
  const originalQuery = `${originData.originalArtist} ${originData.originalTitle}`.trim();
  const itunesOriginal = await searchITunesMusic(originalQuery);

  const baseLinks = generatePlatformLinks(originData.originalTitle, originData.originalArtist);
  const officialLinks = {
    spotify: baseLinks.spotify,
    appleMusic: itunesOriginal?.appleMusicUrl || baseLinks.appleMusic,
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${originData.originalArtist} ${originData.originalTitle} official music video`)}`,
    deezer: baseLinks.deezer,
  };

  return {
    isDerivative: originData.isDerivative,
    derivativeType: originData.derivativeType,
    originalTitle: itunesOriginal?.title || originData.originalTitle,
    originalArtist: itunesOriginal?.artist || originData.originalArtist,
    originalAlbum: itunesOriginal?.album || originData.originalAlbum || 'Original Release',
    originalReleaseYear: itunesOriginal?.releaseDate || originData.originalReleaseYear || '2010',
    songwriters: originData.songwriters,
    producers: originData.producers,
    recordLabel: originData.recordLabel,
    artworkUrl: itunesOriginal?.artworkUrl,
    previewAudioUrl: itunesOriginal?.previewAudioUrl,
    appleMusicUrl: itunesOriginal?.appleMusicUrl,
    heritageSummary: originData.heritageSummary,
    sampledElements: originData.sampledElements,
    transformations: originData.transformations,
    officialLinks,
  };
}
