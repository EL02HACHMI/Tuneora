/**
 * Clean Web Audio synthesizer for playing authentic musical previews
 * without relying on external CDNs or broken audio links.
 */

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private currentStopFn: (() => void) | null = null;

  private getContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public playTrackPreview(type: 'synthwave' | 'electronic' | 'acoustic' | 'ambient' = 'synthwave'): () => void {
    this.stop();
    const ctx = this.getContext();
    this.isPlaying = true;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.18, ctx.currentTime);
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;
    const tempo = type === 'ambient' ? 84 : type === 'synthwave' ? 124 : 110;
    const beatDuration = 60 / tempo;
    const activeNodes: (OscillatorNode | AudioBufferSourceNode)[] = [];

    // Chords based on genre
    const chordsMap = {
      synthwave: [
        [146.83, 220.00, 261.63, 329.63], // Dm9
        [116.54, 174.61, 233.08, 293.66], // Bbmaj7
        [130.81, 196.00, 246.94, 329.63], // Cmaj
        [110.00, 164.81, 220.00, 261.63], // Am7
      ],
      electronic: [
        [185.00, 277.18, 369.99, 440.00], // F#m7
        [146.83, 220.00, 293.66, 369.99], // Dmaj7
        [164.81, 246.94, 329.63, 415.30], // Emaj
        [123.47, 185.00, 246.94, 293.66], // Bm7
      ],
      acoustic: [
        [196.00, 246.94, 293.66, 392.00], // Gmaj
        [146.83, 220.00, 293.66, 369.99], // Dmaj
        [164.81, 196.00, 246.94, 329.63], // Em
        [130.81, 164.81, 196.00, 261.63], // Cmaj
      ],
      ambient: [
        [116.54, 174.61, 207.65, 261.63], // Bbm7
        [103.83, 155.56, 207.65, 246.94], // Abmaj7
        [92.50, 138.59, 185.00, 220.00],  // F#maj7
        [116.54, 155.56, 174.61, 233.08], // Ebsus4
      ],
    };

    const chords = chordsMap[type] || chordsMap.synthwave;

    // Play 4 progression bars
    for (let bar = 0; bar < 4; bar++) {
      const barTime = now + bar * 4 * beatDuration;
      const chord = chords[bar % chords.length];

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === 'acoustic' ? 'triangle' : type === 'ambient' ? 'sine' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, barTime);

        // Filter for warm sound
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(type === 'synthwave' ? 1800 : 900, barTime);
        filter.frequency.exponentialRampToValueAtTime(600, barTime + 3.8 * beatDuration);

        // Envelope
        gain.gain.setValueAtTime(0.001, barTime);
        gain.gain.exponentialRampToValueAtTime(0.08 / (idx + 1), barTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, barTime + 3.8 * beatDuration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        osc.start(barTime);
        osc.stop(barTime + 3.9 * beatDuration);
        activeNodes.push(osc);
      });

      // Bass note
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(chord[0] / 2, barTime);

      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(320, barTime);

      bassGain.gain.setValueAtTime(0.001, barTime);
      bassGain.gain.exponentialRampToValueAtTime(0.14, barTime + 0.05);
      bassGain.gain.exponentialRampToValueAtTime(0.001, barTime + 3.6 * beatDuration);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(masterGain);

      bassOsc.start(barTime);
      bassOsc.stop(barTime + 3.8 * beatDuration);
      activeNodes.push(bassOsc);
    }

    const stopPlayback = () => {
      this.isPlaying = false;
      try {
        masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        setTimeout(() => {
          activeNodes.forEach(node => {
            try { node.stop(); } catch { /* ignore */ }
          });
          masterGain.disconnect();
        }, 150);
      } catch {
        // ignore
      }
    };

    this.currentStopFn = stopPlayback;

    // Auto stop after 16 beats
    const totalDuration = 4 * 4 * beatDuration;
    setTimeout(() => {
      if (this.currentStopFn === stopPlayback) {
        this.isPlaying = false;
        this.currentStopFn = null;
      }
    }, totalDuration * 1000);

    return stopPlayback;
  }

  public stop(): void {
    if (this.currentStopFn) {
      this.currentStopFn();
      this.currentStopFn = null;
    }
    this.isPlaying = false;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const audioSynth = new AudioSynthesizer();
