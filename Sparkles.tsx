import { useMemo } from 'react';

interface SparklesProps {
  active: boolean;
  count?: number;
}

const SPARKLE_EMOJIS = ['✨', '⭐', '🌟', '💫', '✨', '✨'];

export default function Sparkles({ active, count = 25 }: SparklesProps) {
  const sparkles = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 0.8 + Math.random() * 1.8,
        duration: 1.5 + Math.random() * 2,
        delay: Math.random() * 2,
        emoji: SPARKLE_EMOJIS[Math.floor(Math.random() * SPARKLE_EMOJIS.length)],
      })),
    [count]
  );

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-30 overflow-hidden ${
        active ? '' : 'hidden'
      }`}
    >
      {sparkles.map((s, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: `${s.size}rem`,
            animation: `sparkle-twinkle ${s.duration}s ease-in-out ${s.delay}s 4 forwards`,
            filter: 'drop-shadow(0 0 6px rgba(255,215,0,0.8))',
          }}
        >
          {s.emoji}
        </div>
      ))}
    </div>
  );
}
