import { MusicTrackResult } from '../utils/recognition-engine.ts';

export interface SampleTrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  releaseYear: string;
  duration: string;
  bpm: number;
  musicalKey: string;
  artworkUrl: string;
  previewAudioUrl?: string;
  lyricsPreview: string;
  description: string;
  waveformType: 'synthwave' | 'electronic' | 'acoustic' | 'ambient';
}

export const SAMPLE_TRACKS: SampleTrackItem[] = [
  {
    id: 'sample-1',
    title: 'Resonance',
    artist: 'HOME',
    album: 'Odyssey',
    genre: 'Synthwave / Chillwave',
    releaseYear: '2014',
    duration: '3:32',
    bpm: 105,
    musicalKey: 'F# Minor',
    artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/4f/13/65/4f1365b0-e97c-c469-c438-2f7d8f204355/872133025584_cover.jpg/600x600bb.jpg',
    previewAudioUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/33/bb/1a/33bb1a1a-1448-3118-6891-639e61784145/mzaf_3810752549913623044.plus.aac.p.m4a',
    lyricsPreview: 'Iconic analog synthesizer anthem with warm detuned oscillators and driving bassline.',
    description: 'Analog synthesizer lead with iconic tape warmth and nostalgic dreamscape cadence.',
    waveformType: 'synthwave',
  },
  {
    id: 'sample-2',
    title: 'Midnight City',
    artist: 'M83',
    album: "Hurry Up, We're Dreaming",
    genre: 'Indie Pop / Electronic',
    releaseYear: '2011',
    duration: '4:03',
    bpm: 105,
    musicalKey: 'B Minor',
    artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/cb/7b/a9/cb7ba903-b5f1-cc21-90db-7a81b7aa0997/724596951057.jpg/600x600bb.jpg',
    previewAudioUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/24/09/79/2409794c-3d5d-af26-580e-7dc00ee4f207/mzaf_369629549966021675.plus.aac.p.m4a',
    lyricsPreview: 'The city is my church / It wraps me in the blinding twilight / Waiting in a car...',
    description: 'Vocal chop synthesizer intro building into soaring drums and epic closing saxophone solo.',
    waveformType: 'electronic',
  },
  {
    id: 'sample-3',
    title: 'Get Lucky',
    artist: 'Daft Punk feat. Pharrell Williams',
    album: 'Random Access Memories',
    genre: 'Disco / Funk / Electronic',
    releaseYear: '2013',
    duration: '4:08',
    bpm: 116,
    musicalKey: 'F# Minor',
    artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/e8/43/5f/e8435ffa-b6b9-b171-40ab-4ff3959ab661/886443919266.jpg/600x600bb.jpg',
    previewAudioUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/57/a5/85/57a585aa-f1bc-7619-881b-f8a04a5541d5/mzaf_6906185026678279401.plus.aac.p.m4a',
    lyricsPreview: "We've come too far to give up who we are / So let's raise the bar and our cups to the stars...",
    description: 'Grammy Record of the Year featuring Nile Rodgers rhythm guitar and Pharrell vocals.',
    waveformType: 'acoustic',
  },
  {
    id: 'sample-4',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    genre: 'Synthpop / 80s Pop',
    releaseYear: '2019',
    duration: '3:20',
    bpm: 171,
    musicalKey: 'F Minor',
    artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/61/e7/3f/61e73f94-018d-5f50-50ec-8521952bc72e/20UM1IM11629.rgb.jpg/600x600bb.jpg',
    previewAudioUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/12/73/ca/1273ca46-233a-5331-189b-25ac1d656533/mzaf_976341070785891411.plus.aac.p.m4a',
    lyricsPreview: "I said, ooh, I'm blinded by the lights / No, I can't sleep until I feel your touch...",
    description: 'Global billboard record hit with energetic 80s drum machine and analog synth hooks.',
    waveformType: 'ambient',
  },
];

export function convertSampleToTrackResult(sample: SampleTrackItem): MusicTrackResult {
  const query = encodeURIComponent(`${sample.title} ${sample.artist}`);
  return {
    id: `track-${sample.id}-${Date.now()}`,
    title: sample.title,
    artist: sample.artist,
    album: sample.album,
    releaseDate: sample.releaseYear,
    artworkUrl: sample.artworkUrl,
    previewAudioUrl: sample.previewAudioUrl,
    confidence: 99,
    duration: sample.duration,
    timestampOffset: '00:15',
    genre: sample.genre,
    bpm: sample.bpm,
    musicalKey: sample.musicalKey,
    lyricsPreview: sample.lyricsPreview,
    links: {
      spotify: `https://open.spotify.com/search/${query}`,
      appleMusic: `https://music.apple.com/search?term=${query}`,
      youtube: `https://www.youtube.com/results?search_query=${query}`,
      shazam: `https://www.shazam.com/search/${query}`,
      deezer: `https://www.deezer.com/search/${query}`,
    },
    source: 'sample',
    recognizedAt: new Date().toISOString(),
    summary: `${sample.genre} classic featuring ${sample.bpm} BPM in ${sample.musicalKey}.`,
  };
}
