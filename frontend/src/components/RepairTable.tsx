import { Outlines } from '@react-three/drei';
import type { CameraAbility } from '../api/client';
import { getToonGradientMap } from '../utils/toonMaterials';
import { CameraPartModel } from './CameraPartModels';

interface RepairTableProps {
  position: [number, number, number];
  unlockedAbilities: CameraAbility[];
  activeAbility: CameraAbility;
  onToggleAbility: (ability: CameraAbility) => void;
}

const SLOTS: { ability: CameraAbility; x: number }[] = [
  { ability: 1, x: -0.76 },
  { ability: 2, x: -0.38 },
  { ability: 3, x: 0 },
  { ability: 4, x: 0.38 },
  { ability: 5, x: 0.76 },
];

export function RepairTable({
  position,
  unlockedAbilities,
  activeAbility,
  onToggleAbility,
}: RepairTableProps) {
  const gradientMap = getToonGradientMap();

  return (
    <group position={position}>
      {/* Masa Tablası */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[2.1, 0.1, 0.9]} />
        <meshToonMaterial color="#b45309" gradientMap={gradientMap} />
        <Outlines thickness={0.03} color="#09090b" />
      </mesh>
      {/* Masa Matı */}
      <mesh position={[0, 0.84, 0]}>
        <boxGeometry args={[1.95, 0.02, 0.74]} />
        <meshToonMaterial color="#1e293b" gradientMap={gradientMap} />
      </mesh>
      {/* Masa Ayakları */}
      {[
        [-0.9, 0.38, -0.34],
        [0.9, 0.38, -0.34],
        [-0.9, 0.38, 0.34],
        [0.9, 0.38, 0.34],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.1, 0.76, 0.1]} />
          <meshToonMaterial color="#78350f" gradientMap={gradientMap} />
          <Outlines thickness={0.025} color="#09090b" />
        </mesh>
      ))}

      {/* 5 Kamera Parçası Slotu */}
      {SLOTS.map(({ ability, x }) => {
        const isUnlocked = unlockedAbilities.includes(ability);
        const isEquipped = activeAbility === ability;
        return (
          <group
            key={ability}
            position={[x, 1.04, 0]}
            onClick={(e) => {
              e.stopPropagation();
              if (isUnlocked) {
                onToggleAbility(ability);
              }
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
              <ringGeometry args={[0.12, 0.16, 20]} />
              <meshBasicMaterial
                color={isEquipped ? '#f59e0b' : isUnlocked ? '#10b981' : '#52525b'}
              />
            </mesh>
            <CameraPartModel
              ability={ability}
              ghost={!isUnlocked}
              equipped={isEquipped}
              scale={0.34}
            />
          </group>
        );
      })}
    </group>
  );
}
