import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CollectibleItemDto } from '../api/client';

interface CollectibleModelProps {
  item: CollectibleItemDto;
  onCollect: (item: CollectibleItemDto) => void;
}

/** 10 distinct 3D collectible models matching each map's hidden souvenir */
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
      <pointLight color="#fde047" intensity={1.1} distance={5} />

      {item.iconKey === 'crystal' && (
        <group>
          <mesh position={[0, 0.15, 0]}>
            <coneGeometry args={[0.22, 0.75, 6]} />
            <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.4} toneMapped={false} flatShading />
          </mesh>
          <mesh position={[-0.18, 0.05, 0.08]} rotation={[0.2, 0, 0.45]}>
            <coneGeometry args={[0.13, 0.48, 5]} />
            <meshStandardMaterial color="#e879f9" emissive="#d946ef" emissiveIntensity={1.1} toneMapped={false} flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'mushroom' && (
        <group>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.42, 7]} />
            <meshStandardMaterial color="#fef3c7" flatShading />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.36, 0.28, 8]} />
            <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={0.8} flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'compass' && (
        <group rotation={[0.4, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.1, 16]} />
            <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.06, 0.44, 0.04]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}

      {item.iconKey === 'cat' && (
        <group>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.26, 0.5, 7]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} flatShading />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.65} flatShading />
          </mesh>
          <mesh position={[-0.1, 0.56, 0]} rotation={[0, 0, 0.2]}>
            <coneGeometry args={[0.07, 0.16, 4]} />
            <meshStandardMaterial color="#f59e0b" flatShading />
          </mesh>
          <mesh position={[0.1, 0.56, 0]} rotation={[0, 0, -0.2]}>
            <coneGeometry args={[0.07, 0.16, 4]} />
            <meshStandardMaterial color="#f59e0b" flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'key' && (
        <group rotation={[0, 0, 0.4]}>
          <mesh position={[-0.22, 0, 0]}>
            <torusGeometry args={[0.16, 0.05, 8, 16]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.46, 8]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0.26, -0.09, 0]}>
            <boxGeometry args={[0.14, 0.12, 0.05]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.75} />
          </mesh>
        </group>
      )}

      {item.iconKey === 'shell' && (
        <group>
          <mesh rotation={[0.3, 0, 0]}>
            <coneGeometry args={[0.32, 0.45, 7]} />
            <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.6} flatShading />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <sphereGeometry args={[0.24, 8, 6]} />
            <meshStandardMaterial color="#e0f2fe" flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'lantern' && (
        <group>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.28, 0.42, 0.28]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <coneGeometry args={[0.26, 0.16, 4]} />
            <meshStandardMaterial color="#1e293b" flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'gear' && (
        <group>
          <mesh>
            <torusGeometry args={[0.26, 0.08, 6, 12]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
              <boxGeometry args={[0.72, 0.1, 0.08]} />
              <meshStandardMaterial color="#d97706" metalness={0.75} />
            </mesh>
          ))}
        </group>
      )}

      {item.iconKey === 'pearl' && (
        <group>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#cffafe" emissive="#22d3ee" emissiveIntensity={1.4} toneMapped={false} roughness={0.1} />
          </mesh>
          <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.32, 0.22, 0.1, 8]} />
            <meshStandardMaterial color="#64748b" flatShading />
          </mesh>
        </group>
      )}

      {item.iconKey === 'star' && (
        <group>
          <mesh>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.5} toneMapped={false} flatShading />
          </mesh>
          <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={1.1} toneMapped={false} flatShading />
          </mesh>
        </group>
      )}
    </group>
  );
}
