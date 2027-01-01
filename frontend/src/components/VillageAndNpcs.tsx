import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

function VillageCottage({
  position,
  rotationY = 0,
  wallColor = '#e2d5c3',
  roofColor = '#9a3412',
}: {
  position: [number, number, number];
  rotationY?: number;
  wallColor?: string;
  roofColor?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main cottage walls */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.7, 2.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} flatShading />
      </mesh>
      {/* Pitched roof */}
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.75, 1.65, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} flatShading />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.9, 3.7, -0.6]} castShadow>
        <boxGeometry args={[0.45, 1.1, 0.45]} />
        <meshStandardMaterial color="#57534e" flatShading />
      </mesh>
      {/* Wooden door */}
      <mesh position={[0, 0.85, 1.42]}>
        <boxGeometry args={[0.75, 1.65, 0.08]} />
        <meshStandardMaterial color="#5c4033" flatShading />
      </mesh>
      {/* Warm glowing windows */}
      {[-0.95, 0.95].map((wx, i) => (
        <mesh key={i} position={[wx, 1.45, 1.42]}>
          <boxGeometry args={[0.55, 0.55, 0.06]} />
          <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 1.5, 2.2]} color="#fde047" intensity={1.1} distance={7} />
    </group>
  );
}

function WalkingVillager({
  startX,
  endX,
  z,
  shirtColor,
  speed = 1.2,
}: {
  startX: number;
  endX: number;
  z: number;
  shirtColor: string;
  speed?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    const pingPong = (Math.sin(t * 0.6) + 1) * 0.5;
    const x = THREE.MathUtils.lerp(startX, endX, pingPong);
    const dir = Math.cos(t * 0.6) >= 0 ? 1 : -1;

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
      groupRef.current.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    const swing = Math.sin(t * 5.5) * 0.45;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
  });

  return (
    <group ref={groupRef}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.16, 0.7, 0.16]} />
        <meshStandardMaterial color="#334155" flatShading />
      </mesh>
      <mesh ref={rightLegRef} position={[0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.16, 0.7, 0.16]} />
        <meshStandardMaterial color="#334155" flatShading />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.46, 0.65, 0.26]} />
        <meshStandardMaterial color={shirtColor} flatShading />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.52, 0]} castShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#fed7aa" flatShading />
      </mesh>
    </group>
  );
}

function ChattingPair({
  position,
  lineA,
  lineB,
}: {
  position: [number, number, number];
  lineA: string;
  lineB: string;
}) {
  const pairRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (pairRef.current) {
      const nod = Math.sin(clock.getElapsedTime() * 3.2) * 0.06;
      pairRef.current.children[0].rotation.x = nod;
      pairRef.current.children[1].rotation.x = -nod;
    }
  });

  return (
    <group position={position}>
      <group ref={pairRef}>
        {/* Villager A */}
        <group position={[-0.55, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.35, 0.7, 0.2]} />
            <meshStandardMaterial color="#1e293b" flatShading />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.44, 0.62, 0.24]} />
            <meshStandardMaterial color="#0284c7" flatShading />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <dodecahedronGeometry args={[0.21, 0]} />
            <meshStandardMaterial color="#fed7aa" flatShading />
          </mesh>
        </group>

        {/* Villager B */}
        <group position={[0.55, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.35, 0.7, 0.2]} />
            <meshStandardMaterial color="#3f3f46" flatShading />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.44, 0.62, 0.24]} />
            <meshStandardMaterial color="#d97706" flatShading />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <dodecahedronGeometry args={[0.21, 0]} />
            <meshStandardMaterial color="#fde68a" flatShading />
          </mesh>
        </group>
      </group>

      {/* Floating dialogue bubbles */}
      <Html position={[0, 2.25, 0]} center distanceFactor={11}>
        <div className="pointer-events-none flex flex-col items-center gap-1 whitespace-nowrap">
          <span className="rounded-xl border border-white/25 bg-slate-900/85 px-2.5 py-1 text-[10px] font-semibold text-amber-200 shadow-lg backdrop-blur-sm">
            💬 {lineA}
          </span>
          <span className="rounded-xl border border-white/20 bg-slate-800/85 px-2.5 py-1 text-[10px] text-sky-200 shadow backdrop-blur-sm">
            {lineB}
          </span>
        </div>
      </Html>
    </group>
  );
}

export function VillageAndNpcs({ orderIndex }: { orderIndex: number }) {
  if (orderIndex === 2) {
    return (
      <group>
        <VillageCottage position={[-7.5, 0, -5.5]} rotationY={0.45} wallColor="#d6d3d1" roofColor="#0f766e" />
        <VillageCottage position={[7.8, 0, -6.2]} rotationY={-0.5} wallColor="#e7e5e4" roofColor="#065f46" />
        <WalkingVillager startX={-4} endX={4} z={0.8} shirtColor="#10b981" speed={1.0} />
        <ChattingPair
          position={[-3.2, 0, -3.4]}
          lineA="Mantarların ışığı bugün çok parlak!"
          lineB="Nilüferlerin yanına baktın mı?"
        />
      </group>
    );
  }

  if (orderIndex === 4) {
    return (
      <group>
        <VillageCottage position={[-7.8, 0, -2.5]} rotationY={0.65} wallColor="#e2d5c3" roofColor="#7c2d12" />
        <VillageCottage position={[8.2, 0, -4.5]} rotationY={-0.55} wallColor="#d6cbb9" roofColor="#9a3412" />
        <VillageCottage position={[-6.5, 0, -9.2]} rotationY={0.3} wallColor="#e7e5e4" roofColor="#854d0e" />
        <WalkingVillager startX={-3.5} endX={3.5} z={1.2} shirtColor="#ef4444" speed={1.15} />
        <WalkingVillager startX={2.5} endX={-3.0} z={-3.2} shirtColor="#22c55e" speed={0.85} />
        <ChattingPair
          position={[3.2, 0, -1.5]}
          lineA="Ağaçların arkasında kedi heykeli gördüm!"
          lineB="Fotoğrafçı arkadaş onu arıyor olabilir."
        />
      </group>
    );
  }

  if (orderIndex === 8) {
    return (
      <group>
        <VillageCottage position={[-8.2, 0, -4.0]} rotationY={0.5} wallColor="#fef3c7" roofColor="#b45309" />
        <VillageCottage position={[8.0, 0, -2.5]} rotationY={-0.6} wallColor="#fde68a" roofColor="#c2410c" />
        <WalkingVillager startX={-4} endX={4.5} z={0.6} shirtColor="#f97316" speed={1.05} />
        <ChattingPair
          position={[3.0, 0, -3.5]}
          lineA="Gün batımında tepeler harika görünüyor."
          lineB="Yel değirmeninin orada bir parça parlıyor!"
        />
      </group>
    );
  }

  return null;
}
