import { Outlines } from '@react-three/drei';
import type { CameraAbility } from '../api/client';
import { getToonGradientMap } from '../utils/toonMaterials';

interface CameraPartModelProps {
  ability: CameraAbility;
  ghost?: boolean;
  equipped?: boolean;
  scale?: number;
  dimmed?: boolean;
}

export function CameraPartModel({
  ability,
  ghost = false,
  equipped = false,
  scale = 1,
  dimmed = false,
}: CameraPartModelProps) {
  const gradientMap = getToonGradientMap();
  const opacity = ghost ? 0.24 : 1;
  const transparent = ghost;
  const emissiveBoost = dimmed ? 0 : equipped ? 0.7 : 0.22;

  switch (ability) {
    // 1: Ana Lens (Objektif Halkası)
    case 1:
      return (
        <group scale={scale}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 0.36, 20]} />
            <meshToonMaterial
              color="#27272a"
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.04} color="#09090b" />}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.14]}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 20]} />
            <meshToonMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={emissiveBoost}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={ghost ? 0.25 : 0.9}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.41, 0.045, 8, 20]} />
            <meshToonMaterial
              color="#f59e0b"
              emissive="#d97706"
              emissiveIntensity={emissiveBoost}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    // 2: Telefoto Zoom Halkası
    case 2:
      return (
        <group scale={scale}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.34, 0.68, 20]} />
            <meshToonMaterial
              color="#3f3f46"
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.04} color="#09090b" />}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.34]}>
            <cylinderGeometry args={[0.22, 0.22, 0.08, 20]} />
            <meshToonMaterial
              color="#a78bfa"
              emissive="#7c3aed"
              emissiveIntensity={emissiveBoost}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.1]}>
            <torusGeometry args={[0.33, 0.045, 8, 20]} />
            <meshToonMaterial
              color="#fbbf24"
              emissive="#d97706"
              emissiveIntensity={emissiveBoost}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    // 3: Flaş Modülü
    case 3:
      return (
        <group scale={scale}>
          <mesh>
            <boxGeometry args={[0.52, 0.36, 0.28]} />
            <meshToonMaterial
              color="#18181b"
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.04} color="#09090b" />}
          </mesh>
          <mesh position={[0, 0.04, 0.15]}>
            <boxGeometry args={[0.38, 0.18, 0.04]} />
            <meshToonMaterial
              color="#fef08a"
              emissive="#facc15"
              emissiveIntensity={dimmed ? 0 : equipped ? 1.1 : 0.45}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[0.24, 0.1, 0.18]} />
            <meshToonMaterial
              color="#a1a1aa"
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    // 4: X-Ray Sensör Filtresi
    case 4:
      return (
        <group scale={scale}>
          <mesh>
            <boxGeometry args={[0.56, 0.56, 0.08]} />
            <meshToonMaterial
              color="#0f172a"
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.04} color="#09090b" />}
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.42, 0.42, 0.03]} />
            <meshToonMaterial
              color="#2dd4bf"
              emissive="#14b8a6"
              emissiveIntensity={emissiveBoost + 0.25}
              gradientMap={gradientMap}
              transparent
              opacity={ghost ? 0.2 : 0.85}
            />
          </mesh>
        </group>
      );

    // 5: Ana Gövde Prizması / Çekirdeği
    case 5:
    default:
      return (
        <group scale={scale}>
          <mesh>
            <cylinderGeometry args={[0.34, 0.42, 0.42, 5]} />
            <meshToonMaterial
              color="#f59e0b"
              emissive="#b45309"
              emissiveIntensity={emissiveBoost}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.04} color="#09090b" />}
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshToonMaterial
              color="#e879f9"
              emissive="#c026d3"
              emissiveIntensity={emissiveBoost + 0.25}
              gradientMap={gradientMap}
              transparent={transparent}
              opacity={opacity}
            />
            {!ghost && <Outlines thickness={0.03} color="#09090b" />}
          </mesh>
        </group>
      );
  }
}
