import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Radio, AlertCircle, Sparkles } from 'lucide-react';

interface LiveMicrophoneSectionProps {
  onRecognize: (fileBase64: string, mimeType: string, fileName: string, offsetSeconds: number) => Promise<void>;
  isLoading: boolean;
}

export const LiveMicrophoneSection: React.FC<LiveMicrophoneSectionProps> = ({ onRecognize, isLoading }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState(6);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, []);

  const cleanupAudio = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
  };

  const drawVisualizer = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      ctx.fillStyle = '#12141c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.85;

        // Gradient from orange to amber
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#ff6b2b');
        gradient.addColorStop(1, '#ffaa75');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1.5;
      }
    };

    render();
  };

  const startListening = async () => {
    setError(null);
    chunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Microphone access is not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup Web Audio Analyser
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      drawVisualizer();

      // Setup MediaRecorder
      const options = { mimeType: 'audio/webm' };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        cleanupAudio();
        setIsRecording(false);

        if (chunksRef.current.length > 0) {
          const mime = recorder.mimeType || 'audio/webm';
          const audioBlob = new Blob(chunksRef.current, { type: mime });
          const reader = new FileReader();
          reader.onload = async () => {
            const dataUrl = reader.result as string;
            const base64 = dataUrl.split(',')[1];
            await onRecognize(base64, mime, 'live_mic_snippet.webm', 0);
          };
          reader.readAsDataURL(audioBlob);
        }
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setCountdown(6);

      // Countdown timer
      let timeLeft = 6;
      const interval = setInterval(() => {
        timeLeft -= 1;
        setCountdown(timeLeft);
        if (timeLeft <= 0) {
          clearInterval(interval);
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }
      }, 1000);

    } catch (err: unknown) {
      cleanupAudio();
      setIsRecording(false);
      setError('Microphone permission denied or device not found. Please allow microphone access to identify ambient songs.');
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="w-full">
      <div className="p-8 rounded-2xl bg-[#12141c] border border-white/10 text-center flex flex-col items-center">
        {/* Canvas Visualizer or Inactive State */}
        <div className="relative w-full max-w-md h-32 rounded-xl overflow-hidden bg-[#181a24] border border-white/10 mb-6 flex items-center justify-center">
          {isRecording ? (
            <canvas
              ref={canvasRef}
              width={420}
              height={128}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500">
              <Radio className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-xs">Live audio spectrum will render here</span>
            </div>
          )}

          {isRecording && (
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-[11px] font-mono text-rose-300 flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span>RECORDING {countdown}s</span>
            </div>
          )}
        </div>

        {/* Center Mic Button */}
        <div className="mb-4">
          <button
            onClick={isRecording ? stopListening : startListening}
            disabled={isLoading}
            aria-label={isRecording ? 'Stop listening' : 'Start listening to identify ambient song'}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-xl ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/30'
                : 'bg-gradient-to-tr from-[#ff6b2b] to-[#ff8f5a] text-white hover:brightness-110 shadow-[#ff6b2b]/30'
            }`}
          >
            {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
        </div>

        <h3 className="text-base font-semibold text-white mb-1">
          {isRecording ? `Listening to audio... (${countdown}s left)` : 'Identify Playing Music Around You'}
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mb-4">
          Hold your device near the speakers or audio source. We capture a 6-second acoustic signature to find the song.
        </p>

        {error && (
          <div className="w-full max-w-md p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <span>Private and secure: audio is processed strictly for music fingerprint matching and never stored permanently.</span>
        </div>
      </div>
    </div>
  );
};
