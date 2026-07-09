import { useMemo } from 'react';

interface BalloonsProps {
  /** When true, balloons are visible and animating upward */
  active: boolean;
  /** Number of balloons to render */
  count?: number;
}

const BALLOON_EMOJIS = ['🎈', '🎉', '🎊', '🎁', '🎀', '✨', '🌟', '💖', '🎆', '🥳', '🎇', '💝'];

interface BalloonConfig {
  left: number;
  emoji: string;
  size: number;
  duration: number;
  delay: number;
  rotateStart: number;
}

export default function Balloons({ active, count = 30 }: BalloonsProps) {
  const balloons = useMemo<BalloonConfig[]>(() => {
    return Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      emoji: BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)],
      size: 1.5 + Math.random() * 2.5,
      duration: 6 + Math.random() * 6,
      delay: Math.random() * 2.5,
      rotateStart: Math.random() * 360,
    }));
  }, [count]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {balloons.map((b, idx) => (
        <div
          key={`${idx}-${b.left.toFixed(2)}`}
          className="absolute"
          style={{
            left: `${b.left}%`,
            bottom: '-15%',
            fontSize: `${b.size}rem`,
            transform: `rotate(${b.rotateStart}deg)`,
            animation: `balloon-rise ${b.duration}s ease-in ${b.delay}s forwards, balloon-sway ${
              b.duration / 2
            }s ease-in-out ${b.delay}s 6 alternate`,
            filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.25))',
          }}
        >
          {b.emoji}
        </div>
      ))}
    </div>
  );
}
