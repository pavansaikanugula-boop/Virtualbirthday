import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { HappyBirthdayPlayer } from '../utils/happyBirthday';

export interface AudioPlayerHandle {
  play: () => void;
  pause: () => void;
}

interface AudioPlayerProps {
  /** When true, the music auto-starts. When flipped false→true, playback begins. */
  autoPlay?: boolean;
}

const AudioPlayer = forwardRef<AudioPlayerHandle, AudioPlayerProps>(function AudioPlayer(
  { autoPlay = false },
  ref
) {
  const synthRef = useRef<HappyBirthdayPlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'synth' | 'custom'>('synth');
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [customName, setCustomName] = useState<string | null>(null);
  const [customUrl, setCustomUrl] = useState<string | null>(null);

  useEffect(() => {
    synthRef.current = new HappyBirthdayPlayer();
    return () => {
      synthRef.current?.destroy();
      if (customUrl) URL.revokeObjectURL(customUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    synthRef.current?.setVolume(volume);
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const doPlay = () => {
    if (mode === 'synth') {
      synthRef.current?.start(volume);
    } else if (mode === 'custom' && audioRef.current) {
      audioRef.current.play().catch((e) => console.error(e));
    }
    setPlaying(true);
  };

  const doPause = () => {
    synthRef.current?.stop();
    if (audioRef.current) audioRef.current.pause();
    setPlaying(false);
  };

  useImperativeHandle(ref, () => ({
    play: doPlay,
    pause: doPause,
  }));

  // Auto-play effect: when autoPlay flips to true, start playing.
  // When autoPlay flips to false, stop playing (celebration dismissed).
  const prevAutoPlay = useRef(autoPlay);
  useEffect(() => {
    if (autoPlay && !prevAutoPlay.current) {
      doPlay();
    } else if (!autoPlay && prevAutoPlay.current) {
      doPause();
    }
    prevAutoPlay.current = autoPlay;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay]);

  const handlePlayPause = () => {
    if (playing) doPause();
    else doPlay();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (customUrl) URL.revokeObjectURL(customUrl);

    const url = URL.createObjectURL(file);
    setCustomUrl(url);
    setCustomName(file.name);
    setMode('custom');

    synthRef.current?.stop();

    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = volume;
    audioRef.current = audio;

    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('play', () => setPlaying(true));

    audio.play()
      .then(() => setPlaying(true))
      .catch((err) => console.error('Auto-play blocked', err));
  };

  const switchToSynth = () => {
    if (audioRef.current) audioRef.current.pause();
    setMode('synth');
    setPlaying(false);
  };

  return (
    <div className="mt-4 bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20 shadow-2xl">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎵</span>
          <h3 className="text-white font-bold text-lg">
            Background Music{' '}
            {autoPlay && !playing && (
              <span className="text-xs text-yellow-300">(will play after blowing candles)</span>
            )}
          </h3>
        </div>

        <button
          onClick={handlePlayPause}
          className={`px-5 py-2 rounded-lg font-semibold transition-all shadow ${
            playing
              ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:scale-105'
              : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:scale-105'
          }`}
        >
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>

      <p className="text-white/60 text-xs mb-3">
        🎶 Music will auto-start once you blow out all the candles. You can also upload your own song.
      </p>

      <div className="grid md:grid-cols-2 gap-3">
        <button
          onClick={switchToSynth}
          className={`p-3 rounded-xl border-2 transition-all text-left ${
            mode === 'synth'
              ? 'border-pink-400 bg-pink-500/20'
              : 'border-white/20 bg-white/5 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎹</span>
            <div>
              <div className="text-white font-semibold">Happy Birthday (Default)</div>
              <div className="text-white/60 text-xs">Synthesized melody</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className={`p-3 rounded-xl border-2 transition-all text-left ${
            mode === 'custom'
              ? 'border-pink-400 bg-pink-500/20'
              : 'border-white/20 bg-white/5 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">📁</span>
            <div className="min-w-0 flex-1">
              <div className="text-white font-semibold truncate">
                {customName ? `Custom: ${customName}` : 'Upload Your Song'}
              </div>
              <div className="text-white/60 text-xs">MP3, WAV, OGG, etc.</div>
            </div>
          </div>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-white/70 text-sm">🔈</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1 accent-pink-500"
        />
        <span className="text-white/70 text-sm">🔊</span>
        <span className="text-white text-sm font-mono w-10 text-right">
          {Math.round(volume * 100)}%
        </span>
      </div>
    </div>
  );
});

export default AudioPlayer;
