import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CollectibleItemDto } from '../api/client';

interface CollectibleModelProps {
  item: CollectibleItemDto;
  onCollect: (item: CollectibleItemDto) => void;
}

/** Hidden low-poly collectible props (cat statue, crystal, compass, etc.) */
export function CollectibleModel({ item, onCollect }: CollectibleModelProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.y = t * 0.9;
      ref.current.position.y = item.posY + Math.sin(t * 2.2) * 0.08;
    }
  });

  if (item.isFound) return null;

  return (
    <group
      ref={ref}
      position={[item.posX, item.posY, item.posZ]}
      onClick={(e) => {
        e.stopPropagation();
        onCollect(item);
      }}
    >
      {/* Subtle aura */}
      <pointLight color="#fde047" intensity={0.9} distance={4.5} />

      {item.iconKey === 'cat' ? (
        <group>
          {/* Wooden cat statue */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.26, 0.5, 7]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} flatShading />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.65} flatShading />
          </mesh>
          {/* Cat ears */}
          <mesh position={[-0.1, 0.56, 0]} rotation={[0, 0, 0.2]}>
            <coneGeometry args={[0.07, 0.16, 4]} />
            <meshStandardMaterial color="#f59e0b" flatShading />
          </mesh>
          <mesh position={[0.1, 0.56, 0]} rotation={[0, 0, -0.2]}>
            <coneGeometry args={[0.07, 0.16, 4]} />
            <meshStandardMaterial color="#f59e0b" flatShading />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={0.8}
              roughness={0.25}
              metalness={0.4}
              flatShading
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.035, 6, 18]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}
