import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/** Flickering flame group — scales to 0 when extinguished */
function Flame({
  flameRef,
  lightRef,
  lit,
  position,
}: {
  flameRef: React.RefObject<THREE.Group | null>;
  lightRef: React.RefObject<THREE.PointLight | null>;
  lit: boolean;
  position: [number, number, number];
}) {
  useFrame((state, delta) => {
    if (flameRef.current) {
      if (lit) {
        const t = state.clock.elapsedTime;
        const flicker = 0.9 + Math.sin(t * 20 + position[0] * 10) * 0.08 + Math.cos(t * 15) * 0.06;
        flameRef.current.scale.set(flicker, flicker * 1.1, flicker);
        flameRef.current.visible = true;
      } else {
        const s = flameRef.current.scale.x;
        const next = THREE.MathUtils.lerp(s, 0, Math.min(1, delta * 10));
        flameRef.current.scale.setScalar(next);
        if (next < 0.01) flameRef.current.visible = false;
      }
    }
    if (lightRef.current) {
      lightRef.current.intensity = lit ? 0.9 + Math.sin(state.clock.elapsedTime * 18) * 0.1 : 0;
    }
  });

  return (
    <group ref={flameRef} position={position}>
      <mesh>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshBasicMaterial color="#ffb347" transparent opacity={0.35} />
      </mesh>
      <mesh scale={[0.7, 1.3, 0.7]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#ffd54a" />
      </mesh>
      <mesh scale={[0.35, 0.9, 0.35]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight ref={lightRef} color="#ffb060" intensity={0.9} distance={3} decay={1.5} />
    </group>
  );
}

interface NumberCandleProps {
  digit: string;
  position: [number, number, number];
  color: string;
  lit: boolean;
}

/**
 * A flat number-shaped candle (like the plastic ones used on real cakes).
 * Rectangular body with the digit printed on the front, wick on top, flame above.
 */
function NumberCandle({ digit, position, color, lit }: NumberCandleProps) {
  const flameRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Mesh>(null);
  const smokeStart = useRef<number | null>(null);
  const prevLit = useRef(lit);

  // Body dimensions
  const bodyW = 0.5;
  const bodyH = 0.85;
  const bodyD = 0.12;
  const baseY = 0; // relative to position

  useFrame((state) => {
    // Smoke puff when extinguished
    if (!lit && prevLit.current) {
      smokeStart.current = state.clock.elapsedTime;
      if (smokeRef.current) {
        smokeRef.current.visible = true;
        smokeRef.current.scale.setScalar(0.2);
      }
    }
    if (smokeRef.current && smokeStart.current !== null) {
      const elapsed = state.clock.elapsedTime - smokeStart.current;
      if (elapsed < 2.0) {
        smokeRef.current.position.y = baseY + bodyH + 0.25 + elapsed * 0.9;
        smokeRef.current.scale.setScalar(0.2 + elapsed * 0.4);
        const mat = smokeRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 1 - elapsed / 2.0) * 0.6;
        smokeRef.current.visible = true;
      } else {
        smokeRef.current.visible = false;
      }
    }
    prevLit.current = lit;
  });

  return (
    <group position={position}>
      {/* Candle body (flat rectangle) */}
      <mesh castShadow position={[0, baseY + bodyH / 2, 0]}>
        <boxGeometry args={[bodyW, bodyH, bodyD]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
      </mesh>

      {/* Border/outline for the candle body */}
      <mesh position={[0, baseY + bodyH / 2, -bodyD / 2 - 0.005]}>
        <boxGeometry args={[bodyW + 0.04, bodyH + 0.04, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>

      {/* Number digit on front face */}
      <Text
        position={[0, baseY + bodyH / 2, bodyD / 2 + 0.01]}
        fontSize={0.55}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {digit}
      </Text>

      {/* Back face digit (so readable from other side too) */}
      <Text
        position={[0, baseY + bodyH / 2, -bodyD / 2 - 0.01]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.55}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {digit}
      </Text>

      {/* Small base that sticks into the cake */}
      <mesh castShadow position={[0, baseY - 0.08, 0]}>
        <boxGeometry args={[bodyW * 0.4, 0.16, bodyD * 0.8]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>

      {/* Wick on top */}
      <mesh position={[0, baseY + bodyH + 0.04, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.08, 6]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Flame */}
      <Flame
        flameRef={flameRef}
        lightRef={lightRef}
        lit={lit}
        position={[0, baseY + bodyH + 0.18, 0]}
      />

      {/* Smoke puff */}
      <mesh ref={smokeRef} position={[0, baseY + bodyH + 0.2, 0]} visible={false}>
        <sphereGeometry args={[0.15, 10, 10]} />
        <meshBasicMaterial color="#cccccc" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** A small strawberry decoration */
function Berry({ position, size = 0.08 }: { position: [number, number, number]; size?: number }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <sphereGeometry args={[size, 14, 14]} />
        <meshStandardMaterial color="#e63946" roughness={0.5} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * size * 0.7, -size * 0.3 + (i % 2) * size * 0.2, Math.sin(a) * size * 0.7]}
          >
            <sphereGeometry args={[size * 0.12, 6, 6]} />
            <meshStandardMaterial color="#ffd54a" />
          </mesh>
        );
      })}
      <mesh position={[0, size * 0.9, 0]}>
        <coneGeometry args={[size * 0.7, size * 0.4, 5]} />
        <meshStandardMaterial color="#2a9d4a" />
      </mesh>
    </group>
  );
}

interface Cake3DProps {
  name: string;
  candleStates: boolean[];
  age: number | null;
}

const CANDLE_COLORS = ['#ff6b9d', '#c471f5', '#70e1f5', '#ffd166', '#ff9a76'];

export default function Cake3D({ name, candleStates, age }: Cake3DProps) {
  // Compute digits for number candles (fallback to "1" if age unknown)
  const digits = useMemo(() => {
    if (age === null || age < 0) return ['1'];
    return String(age).split('');
  }, [age]);

  // Position each digit candle centered on cake top, towards the back
  const candlePositions = useMemo<[number, number, number][]>(() => {
    const count = digits.length;
    if (count === 0) return [];
    const spacing = 0.58;
    const totalWidth = (count - 1) * spacing;
    const startX = -totalWidth / 2;
    const y = 1.65; // on top of cake
    const z = -0.35; // slightly back so "Happy Birthday" text is visible in front
    return Array.from({ length: count }, (_, i) => [startX + i * spacing, y, z]);
  }, [digits.length]);

  const cakeRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (cakeRef.current) {
      cakeRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.03;
    }
  });

  return (
    <group ref={cakeRef}>
      {/* Plate */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.2, 0.08, 48]} />
        <meshStandardMaterial color="#f5f5f5" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* ============ BOTTOM LAYER ============ */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.6, 0.7, 48]} />
        <meshStandardMaterial color="#d4a574" roughness={0.8} />
      </mesh>
      {/* Bottom frosting band */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[1.63, 1.6, 0.08, 48]} />
        <meshStandardMaterial color="#fff0f5" roughness={0.4} />
      </mesh>

      {/* ============ MIDDLE LAYER ============ */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.2, 0.6, 48]} />
        <meshStandardMaterial color="#f4c2a1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.17, 0]}>
        <cylinderGeometry args={[1.23, 1.2, 0.07, 48]} />
        <meshStandardMaterial color="#ffd4e5" roughness={0.4} />
      </mesh>

      {/* ============ TOP LAYER ============ */}
      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 0.95, 0.45, 48]} />
        <meshStandardMaterial color="#e8b894" roughness={0.8} />
      </mesh>
      {/* Top frosting */}
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.98, 0.95, 0.05, 48]} />
        <meshStandardMaterial color="#ffb6d9" roughness={0.3} />
      </mesh>

      {/* ============ SPRINKLES on sides ============ */}
      {Array.from({ length: 50 }).map((_, i) => {
        const layer = i % 3;
        const radius = layer === 0 ? 1.61 : layer === 1 ? 1.21 : 0.96;
        const y = layer === 0 ? 0.2 + (i / 50) * 0.4 : layer === 1 ? 0.75 + (i / 50) * 0.35 : 1.32 + (i / 50) * 0.2;
        const angle = (i / 50) * Math.PI * 2 + layer * 0.5;
        const colors = ['#ff6b9d', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#c471f5', '#70e1f5'];
        return (
          <mesh key={i} position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color={colors[i % colors.length]} />
          </mesh>
        );
      })}

      {/* ============ "HAPPY BIRTHDAY" TEXT ON TOP FRONT ============ */}
      <Text
        position={[0, 1.655, 0.45]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.14}
        color="#8b1d4d"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.006}
        outlineColor="#ffffff"
      >
        Happy Birthday
      </Text>

      {/* ============ BERRIES on top (around front of cake, near text) ============ */}
      {Array.from({ length: 5 }).map((_, i) => {
        const angle = (i / 5) * Math.PI + Math.PI * 0.1; // front half only
        const r = 0.7;
        return (
          <Berry
            key={`berry-${i}`}
            position={[Math.cos(angle) * r, 1.66, Math.sin(angle) * r * 0.9]}
            size={0.08}
          />
        );
      })}

      {/* Chocolate drizzle on top */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const r = 0.55;
        return (
          <mesh
            key={`drizzle-${i}`}
            position={[Math.cos(angle) * r, 1.65, Math.sin(angle) * r]}
            rotation={[Math.PI / 2, 0, angle]}
          >
            <torusGeometry args={[0.04, 0.015, 8, 12]} />
            <meshStandardMaterial color="#3e2723" roughness={0.6} />
          </mesh>
        );
      })}

      {/* ============ NAME PLATE ON FRONT ============ */}
      <mesh position={[0, 0.85, 1.22]}>
        <boxGeometry args={[1.6, 0.38, 0.04]} />
        <meshStandardMaterial color="#fffbe6" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.85, 1.215]}>
        <boxGeometry args={[1.68, 0.44, 0.02]} />
        <meshStandardMaterial color="#ffd166" roughness={0.4} metalness={0.2} />
      </mesh>
      <Text
        position={[0, 0.85, 1.26]}
        fontSize={0.22}
        color="#d63384"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.4}
        outlineWidth={0.01}
        outlineColor="#ffffff"
      >
        {name}
      </Text>
      <Text position={[-0.7, 0.85, 1.26]} fontSize={0.12} color="#ffd166" anchorX="center" anchorY="middle">
        ★
      </Text>
      <Text position={[0.7, 0.85, 1.26]} fontSize={0.12} color="#ffd166" anchorX="center" anchorY="middle">
        ★
      </Text>

      {/* Candy hearts on middle layer */}
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2 + 0.3;
        const r = 1.22;
        return (
          <mesh
            key={`heart-${i}`}
            position={[Math.cos(angle) * r, 0.95, Math.sin(angle) * r]}
          >
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color={['#ff6b9d', '#ffd166', '#c471f5', '#70e1f5', '#ef476f', '#06d6a0'][i]} roughness={0.4} />
          </mesh>
        );
      })}

      {/* ============ NUMBER CANDLES ============ */}
      {digits.map((digit, i) => (
        <NumberCandle
          key={i}
          digit={digit}
          position={candlePositions[i]}
          color={CANDLE_COLORS[i % CANDLE_COLORS.length]}
          lit={candleStates[i] ?? true}
        />
      ))}
    </group>
  );
}
