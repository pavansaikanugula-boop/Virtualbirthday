import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import Cake3D from '../components/Cake3D';
import AudioPlayer, { AudioPlayerHandle } from '../components/AudioPlayer';
import Balloons from '../components/Balloons';
import Sparkles from '../components/Sparkles';
import { useBlowDetection } from '../hooks/useBlowDetection';
import confetti from 'canvas-confetti';

interface CelebrationProps {
  name: string;
  dob: string;
  onReset: () => void;
}

export default function Celebration({ name, dob, onReset }: CelebrationProps) {
  // Compute age
  const age = useMemo<number | null>(() => {
    if (!dob) return null;
    const today = new Date();
    const b = new Date(dob);
    let a = today.getFullYear() - b.getFullYear();
    const m = today.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < b.getDate())) a--;
    return a < 0 ? null : a;
  }, [dob]);

  // Number of candles = number of digits in age
  const digits = useMemo(() => (age === null ? [] : String(age).split('')), [age]);
  const CANDLE_COUNT = Math.max(1, digits.length); // at least 1

  const [candles, setCandles] = useState<boolean[]>(() => Array(CANDLE_COUNT).fill(true));
  const [enabled, setEnabled] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const [shouldPlayMusic, setShouldPlayMusic] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioPlayerRef = useRef<AudioPlayerHandle | null>(null);

  const allOut = candles.every((c) => !c);

  const triggerCelebration = useCallback(() => {
    if (celebrated) return;
    setCelebrated(true);
    setShouldPlayMusic(true);
    const colors = ['#ff6b9d', '#c471f5', '#70e1f5', '#ffd166', '#06d6a0', '#ef476f'];
    const duration = 4500;
    const end = Date.now() + duration;
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 75,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 75,
        origin: { x: 1, y: 0.7 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    confetti({ particleCount: 250, spread: 130, origin: { y: 0.5 }, colors });
  }, [celebrated]);

  const handleBlow = useCallback(() => {
    setCandles((prev) => {
      const next = [...prev];
      let toExtinguish = 1;
      for (let i = 0; i < next.length && toExtinguish > 0; i++) {
        if (next[i]) {
          next[i] = false;
          toExtinguish--;
        }
      }
      return next;
    });
  }, []);

  const { status, metrics, start, stop } = useBlowDetection({
    videoRef,
    onBlow: handleBlow,
    enabled,
    sustainMs: 280,
    puckerThreshold: 0.25,
  });

  useEffect(() => {
    if (allOut && !celebrated && candles.length > 0) {
      const timer = setTimeout(() => triggerCelebration(), 400);
      return () => clearTimeout(timer);
    }
  }, [allOut, celebrated, candles.length, triggerCelebration]);

  // Auto-dismiss the celebration effects after 8 seconds so it doesn't loop forever
  useEffect(() => {
    if (!celebrated) return;
    const timer = setTimeout(() => {
      setCelebrated(false);
      setShouldPlayMusic(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, [celebrated]);

  const handleEnable = async () => {
    setEnabled(true);
    await start();
  };

  const handleDisable = () => {
    setEnabled(false);
    stop();
  };

  const handleRelight = () => {
    setCandles(Array(CANDLE_COUNT).fill(true));
    setCelebrated(false);
    setShouldPlayMusic(false);
    audioPlayerRef.current?.pause();
  };

  const handleBlowAllManual = () => {
    setCandles(Array(CANDLE_COUNT).fill(false));
  };

  const statusInfo = (() => {
    switch (status) {
      case 'idle': return { text: 'Off', color: 'text-gray-300', emoji: '⏸️' };
      case 'requesting-camera': return { text: 'Requesting camera…', color: 'text-yellow-300', emoji: '🔒' };
      case 'loading-model': return { text: 'Loading face model…', color: 'text-yellow-300', emoji: '⏳' };
      case 'ready': return { text: 'Ready — purse your lips 💨', color: 'text-green-300', emoji: '👀' };
      case 'blowing': return { text: 'Blowing detected! 💨', color: 'text-orange-300 animate-pulse', emoji: '💨' };
      case 'no-face': return { text: 'Show your face to the camera', color: 'text-amber-300', emoji: '👤' };
      case 'denied': return { text: 'Camera denied — use manual button', color: 'text-red-300', emoji: '🚫' };
      case 'error': return { text: 'Error — use manual button', color: 'text-red-300', emoji: '⚠️' };
      default: return { text: status, color: 'text-gray-300', emoji: '⏸️' };
    }
  })();

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Balloons & sparkles (celebration effects) */}
      <Balloons active={celebrated} count={35} />
      <Sparkles active={celebrated} count={30} />

      {/* Starry background */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-twinkle"
            style={{
              left: `${(i * 13) % 100}%`,
              top: `${(i * 17) % 100}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              opacity: 0.4 + (i % 5) * 0.1,
              animationDelay: `${(i % 4) * 0.5}s`,
              animationDuration: `${2 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 pt-5 px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent drop-shadow-lg">
          🎉 Happy Birthday, {name}! 🎉
        </h1>
        <p className="text-pink-200 mt-2 text-sm md:text-base">
          {age !== null ? `🎂 Celebrating ${age} wonderful year${age === 1 ? '' : 's'}! ` : ''}
          ✨ Make a wish and blow out your candles ✨
        </p>
      </div>

      {/* 3D Scene */}
      <div className="relative z-10 w-full h-[48vh] md:h-[55vh]">
        <Canvas
          shadows
          camera={{ position: [0, 2.8, 5.8], fov: 45 }}
          gl={{ antialias: true }}
        >
          <color attach="background" args={['#1a0b2e']} />
          <fog attach="fog" args={['#1a0b2e', 8, 18]} />

          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 8, 5]} intensity={0.6} castShadow />
          <pointLight position={[-4, 3, -4]} intensity={0.3} color="#ff6b9d" />
          <pointLight position={[4, 3, -4]} intensity={0.3} color="#c471f5" />

          <Cake3D name={name} candleStates={candles} age={age} />

          <ContactShadows position={[0, -0.1, 0]} opacity={0.6} scale={6} blur={2} />
          <Environment preset="night" />

          <OrbitControls
            enablePan={false}
            minDistance={3.5}
            maxDistance={9}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 1.2, 0]}
          />
        </Canvas>

        {/* Camera preview overlay */}
        {enabled && (
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md rounded-xl overflow-hidden border-2 border-white/30 shadow-2xl">
            <div className="px-2 py-1 text-xs text-white bg-black/40 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${status === 'blowing' ? 'bg-orange-400 animate-pulse' : status === 'ready' ? 'bg-green-400' : 'bg-yellow-400'}`} />
                {statusInfo.emoji} Camera
              </span>
            </div>
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-52 h-40 md:w-64 md:h-48 object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
              {/* Face positioning guide */}
              {(status === 'ready' || status === 'no-face' || status === 'blowing') && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="rounded-full border-2 border-dashed"
                    style={{
                      width: '75%',
                      height: '85%',
                      borderColor: status === 'no-face' ? 'rgba(255,255,255,0.5)' : 'rgba(74, 222, 128, 0.4)',
                    }}
                  />
                </div>
              )}
              {/* Blow progress ring */}
              {metrics.blowProgress > 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <svg width="90" height="90" className="drop-shadow-lg">
                    <circle cx="45" cy="45" r="38" fill="rgba(0,0,0,0.3)" stroke="rgba(255,255,255,0.3)" strokeWidth="5" />
                    <circle
                      cx="45"
                      cy="45"
                      r="38"
                      fill="none"
                      stroke="url(#progressGrad)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 38}
                      strokeDashoffset={2 * Math.PI * 38 * (1 - metrics.blowProgress)}
                      transform="rotate(-90 45 45)"
                      style={{ transition: 'stroke-dashoffset 80ms linear' }}
                    />
                    <defs>
                      <linearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#ef4444" />
                      </linearGradient>
                    </defs>
                    <text x="45" y="52" textAnchor="middle" fill="white" fontSize="22">
                      💨
                    </text>
                  </svg>
                </div>
              )}
              {/* No face overlay */}
              {status === 'no-face' && (
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center bg-black/60 py-1 pointer-events-none">
                  <span className="text-white text-[10px] font-semibold">👤 Position face in oval</span>
                </div>
              )}
            </div>
            {/* Lips pucker indicator */}
            <div className="px-2 py-1.5 bg-black/40 space-y-1.5">
              <div>
                <div className="flex items-center justify-between text-[10px] text-white/80 mb-0.5">
                  <span className="flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${metrics.pursedLips ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]' : 'bg-gray-500'}`} />
                    👄 Lips Pucker
                  </span>
                  <span className="font-mono">{Math.round(metrics.puckerScore * 100)}</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-400 to-pink-600 transition-all duration-75"
                    style={{ width: `${Math.min(100, metrics.puckerScore * 150)}%` }}
                  />
                </div>
              </div>

              {metrics.blowProgress > 0 && (
                <div className="text-[10px] text-orange-300 font-bold text-center animate-pulse">
                  💨 {Math.round(metrics.blowProgress * 100)}% — Almost there!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="relative z-10 px-4 pb-5 max-w-3xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20 shadow-2xl">
          <div className="mb-4">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold">
                  Detection: <span className={statusInfo.color}>{statusInfo.text}</span>
                </span>
              </div>
              {!enabled ? (
                <button
                  onClick={handleEnable}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold hover:scale-105 transition-transform shadow-lg"
                >
                  📸 Enable Camera
                </button>
              ) : (
                <button
                  onClick={handleDisable}
                  className="px-4 py-2 rounded-lg bg-gray-700 text-white font-semibold hover:bg-gray-600 transition-colors"
                >
                  Disable
                </button>
              )}
            </div>

            {enabled && (
              <div className="text-xs text-white/70 bg-white/5 rounded-lg p-2 space-y-1">
                <p>💡 <strong>How to blow:</strong> Face the camera, then <em>pucker your lips</em> (like blowing a kiss). Hold the pucker for a moment — the ring fills in ~0.3s and the candle goes out!</p>
                {status === 'loading-model' && (
                  <div className="flex items-center gap-2 text-yellow-300">
                    <div className="w-3 h-3 border-2 border-yellow-300 border-t-transparent rounded-full animate-spin" />
                    Loading face model (first time ~10–20s)…
                  </div>
                )}
                {status === 'error' && (
                  <p className="text-red-300">Could not load face model. Check internet connection or use the manual button.</p>
                )}
                {status === 'denied' && (
                  <p className="text-red-300">Camera permission denied. Enable it in browser settings or use the manual button.</p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleBlowAllManual}
              disabled={allOut}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold hover:scale-105 transition-transform shadow disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              💨 Blow All (Manual)
            </button>
            <button
              onClick={handleRelight}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-pink-500 text-white font-semibold hover:scale-105 transition-transform shadow"
            >
              🕯️ Relight Candles
            </button>
            <button
              onClick={onReset}
              className="px-4 py-2 rounded-lg bg-white/20 text-white font-semibold hover:bg-white/30 transition-colors ml-auto"
            >
              ← Start Over
            </button>
          </div>

          {/* Candles indicator */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xl">
            {candles.map((lit, i) => (
              <div
                key={i}
                className={`flex items-center justify-center w-8 h-8 rounded-lg font-bold transition-all ${
                  lit
                    ? 'bg-gradient-to-br from-yellow-300 to-orange-400 text-purple-900 shadow-lg'
                    : 'bg-gray-700 text-gray-500 line-through'
                }`}
              >
                {digits[i]}
              </div>
            ))}
          </div>
        </div>

        <AudioPlayer ref={audioPlayerRef} autoPlay={shouldPlayMusic} />
      </div>

      {/* Celebration overlay */}
      {celebrated && allOut && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="bg-gradient-to-r from-pink-500/90 via-purple-500/90 to-indigo-500/90 backdrop-blur-xl rounded-3xl px-10 py-8 shadow-2xl text-center pointer-events-auto border-2 border-white/50 animate-pop-in max-w-md mx-4 relative">
            {/* Floating emojis around the card */}
            <div className="absolute -top-6 -left-6 text-4xl animate-bounce">🎈</div>
            <div
              className="absolute -top-4 -right-6 text-4xl"
              style={{ animation: 'float-slow 3s ease-in-out infinite' }}
            >
              🎉
            </div>
            <div
              className="absolute -bottom-6 -left-4 text-4xl"
              style={{ animation: 'float-slow 4s ease-in-out 0.5s infinite' }}
            >
              🎊
            </div>
            <div
              className="absolute -bottom-4 -right-4 text-4xl"
              style={{ animation: 'float-slow 3.5s ease-in-out 1s infinite' }}
            >
              🎁
            </div>
            <div
              className="absolute top-1/2 -left-8 text-3xl"
              style={{ animation: 'float-slow 2.8s ease-in-out 0.3s infinite' }}
            >
              ✨
            </div>
            <div
              className="absolute top-1/2 -right-8 text-3xl"
              style={{ animation: 'float-slow 3.2s ease-in-out 0.7s infinite' }}
            >
              💖
            </div>

            {/* Close button */}
            <button
              onClick={() => {
                setCelebrated(false);
                setShouldPlayMusic(false);
              }}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 text-white font-bold text-lg flex items-center justify-center transition-colors backdrop-blur-sm z-10"
              aria-label="Close"
            >
              ✕
            </button>

            <div className="text-7xl mb-3">🎂</div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-2">
              Happy Birthday!
            </h2>
            <p className="text-white/90 text-lg">
              Wishing you a magical year ahead, <strong>{name}</strong>! ✨
              {age !== null && <div className="mt-1 text-2xl">🎂 Turning {age}! 🎂</div>}
            </p>
            <div className="flex justify-center gap-2 text-3xl mt-3">
              <span className="animate-bounce" style={{ animationDelay: '0ms' }}>🎈</span>
              <span className="animate-bounce" style={{ animationDelay: '100ms' }}>🎉</span>
              <span className="animate-bounce" style={{ animationDelay: '200ms' }}>🎊</span>
              <span className="animate-bounce" style={{ animationDelay: '300ms' }}>🎁</span>
              <span className="animate-bounce" style={{ animationDelay: '400ms' }}>✨</span>
            </div>
            <div className="mt-5 flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={() => {
                  setCelebrated(false);
                  handleRelight();
                }}
                className="px-6 py-3 rounded-xl bg-white text-purple-700 font-bold hover:scale-105 transition-transform shadow-lg"
              >
                🎂 Celebrate Again
              </button>
              <button
                onClick={() => {
                  setCelebrated(false);
                  setShouldPlayMusic(false);
                }}
                className="px-6 py-3 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold transition-colors backdrop-blur-sm"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-white/60 text-xs mt-3">This will auto-close in a few seconds…</p>
          </div>
        </div>
      )}
    </div>
  );
}
