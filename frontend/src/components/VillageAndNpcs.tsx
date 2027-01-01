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
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.7, 2.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.75, 1.65, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0.9, 3.7, -0.6]} castShadow>
        <boxGeometry args={[0.45, 1.1, 0.45]} />
        <meshStandardMaterial color="#57534e" flatShading />
      </mesh>
      <mesh position={[0, 0.85, 1.42]}>
        <boxGeometry args={[0.75, 1.65, 0.08]} />
        <meshStandardMaterial color="#5c4033" flatShading />
      </mesh>
      {[-0.95, 0.95].map((wx, i) => (
        <mesh key={i} position={[wx, 1.45, 1.42]}>
          <boxGeometry args={[0.55, 0.55, 0.06]} />
          <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 1.5, 2.2]} color="#fde047" intensity={1.0} distance={7} />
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
      <mesh ref={leftLegRef} position={[-0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.16, 0.7, 0.16]} />
        <meshStandardMaterial color="#334155" flatShading />
      </mesh>
      <mesh ref={rightLegRef} position={[0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.16, 0.7, 0.16]} />
        <meshStandardMaterial color="#334155" flatShading />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.46, 0.65, 0.26]} />
        <meshStandardMaterial color={shirtColor} flatShading />
      </mesh>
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

/** Distant animated low-poly car with glowing headlights & taillights */
function DistantCar({
  z,
  speed,
  direction,
  color,
  offset = 0,
}: {
  z: number;
  speed: number;
  direction: 1 | -1;
  color: string;
  offset?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const span = 46;
    const raw = ((clock.getElapsedTime() * speed + offset) % span) - span / 2;
    ref.current.position.set(raw * direction, 0.45, z);
    ref.current.rotation.y = direction === 1 ? 0 : Math.PI;
  });

  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[2.2, 0.65, 1.1]} />
        <meshStandardMaterial color={color} roughness={0.4} flatShading />
      </mesh>
      <mesh position={[-0.1, 0.5, 0]}>
        <boxGeometry args={[1.2, 0.45, 0.95]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.25} flatShading />
      </mesh>
      {/* Headlights */}
      <mesh position={[1.12, 0, 0.35]}>
        <boxGeometry args={[0.06, 0.18, 0.2]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position={[1.12, 0, -0.35]}>
        <boxGeometry args={[0.06, 0.18, 0.2]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      {/* Taillights */}
      <mesh position={[-1.12, 0, 0.35]}>
        <boxGeometry args={[0.06, 0.16, 0.2]} />
        <meshStandardMaterial color="#f87171" emissive="#ef4444" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[-1.12, 0, -0.35]}>
        <boxGeometry args={[0.06, 0.16, 0.2]} />
        <meshStandardMaterial color="#f87171" emissive="#ef4444" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function VillageAndNpcs({ orderIndex }: { orderIndex: number }) {
  // Map 2: Lakeside village on dry land AROUND the lagoon (radius 8.5 at z=-4)
  if (orderIndex === 2) {
    return (
      <group>
        <VillageCottage position={[-11.5, 0, -4.5]} rotationY={1.1} wallColor="#d6d3d1" roofColor="#0f766e" />
        <VillageCottage position={[-10.5, 0, 1.5]} rotationY={0.8} wallColor="#e7e5e4" roofColor="#065f46" />
        <VillageCottage position={[11.5, 0, -5.0]} rotationY={-1.1} wallColor="#e7e5e4" roofColor="#0f766e" />
        <VillageCottage position={[10.5, 0, 1.5]} rotationY={-0.8} wallColor="#d6d3d1" roofColor="#115e59" />
        <VillageCottage position={[-8.5, 0, -12.5]} rotationY={0.45} wallColor="#e2e8f0" roofColor="#065f46" />
        <VillageCottage position={[8.5, 0, -12.5]} rotationY={-0.45} wallColor="#f1f5f9" roofColor="#0f766e" />
        <WalkingVillager startX={-2.5} endX={2.5} z={5.8} shirtColor="#10b981" speed={1.0} />
        <WalkingVillager startX={-1.8} endX={1.8} z={4.8} shirtColor="#38bdf8" speed={0.85} />
        <ChattingPair
          position={[-3.2, 0, 5.2]}
          lineA="Gölün kıyısındaki evler çok huzurlu!"
          lineB="Nilüferlerin yanına baktın mı?"
        />
        <ChattingPair
          position={[8.8, 0, 3.2]}
          lineA="Akşam serinliği çökmeye başladı."
          lineB="Evet, fenerler de yandı."
        />
      </group>
    );
  }

  // Map 4: Dense Pine Forest Village
  if (orderIndex === 4) {
    return (
      <group>
        <VillageCottage position={[-8.2, 0, -2.5]} rotationY={0.65} wallColor="#e2d5c3" roofColor="#7c2d12" />
        <VillageCottage position={[8.4, 0, -4.5]} rotationY={-0.55} wallColor="#d6cbb9" roofColor="#9a3412" />
        <VillageCottage position={[-7.5, 0, -9.2]} rotationY={0.35} wallColor="#e7e5e4" roofColor="#854d0e" />
        <VillageCottage position={[9.2, 0, 2.2]} rotationY={-0.9} wallColor="#e2d5c3" roofColor="#7c2d12" />
        <VillageCottage position={[-9.5, 0, 3.0]} rotationY={0.95} wallColor="#d6cbb9" roofColor="#9a3412" />
        <VillageCottage position={[7.0, 0, -10.5]} rotationY={-0.4} wallColor="#e7e5e4" roofColor="#854d0e" />
        <WalkingVillager startX={-3.5} endX={3.5} z={1.5} shirtColor="#ef4444" speed={1.15} />
        <WalkingVillager startX={2.5} endX={-3.0} z={-3.2} shirtColor="#22c55e" speed={0.85} />
        <WalkingVillager startX={-4.0} endX={4.0} z={3.8} shirtColor="#f59e0b" speed={0.95} />
        <ChattingPair
          position={[3.4, 0, -1.5]}
          lineA="Ağaçların arkasında kedi heykeli gördüm!"
          lineB="Fotoğrafçı arkadaş onu arıyor olabilir."
        />
        <ChattingPair
          position={[-4.2, 0, 2.4]}
          lineA="Ateşböcekleri yolu aydınlatıyor."
          lineB="Köy meydanı bugün çok hareketli."
        />
      </group>
    );
  }

  // Map 7: Rainy Night City (distant cars + distant pedestrians)
  if (orderIndex === 7) {
    return (
      <group>
        {/* Distant avenue asphalt */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -16]}>
          <planeGeometry args={[52, 6.5]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
        <DistantCar z={-14.5} speed={7.5} direction={1} color="#ef4444" offset={0} />
        <DistantCar z={-14.5} speed={7.5} direction={1} color="#3b82f6" offset={18} />
        <DistantCar z={-17.5} speed={8.5} direction={-1} color="#eab308" offset={7} />
        <DistantCar z={-17.5} speed={8.5} direction={-1} color="#e2e8f0" offset={26} />
        {/* Distant pedestrians on far sidewalk */}
        <WalkingVillager startX={-12} endX={12} z={-11.5} shirtColor="#38bdf8" speed={1.1} />
        <WalkingVillager startX={10} endX={-10} z={-12.0} shirtColor="#f472b6" speed={0.9} />
      </group>
    );
  }

  // Map 8: Sunset Wind Hills Village
  if (orderIndex === 8) {
    return (
      <group>
        <VillageCottage position={[-8.5, 0, -4.0]} rotationY={0.5} wallColor="#fef3c7" roofColor="#b45309" />
        <VillageCottage position={[8.5, 0, -2.5]} rotationY={-0.6} wallColor="#fde68a" roofColor="#c2410c" />
        <VillageCottage position={[-9.5, 0, 2.5]} rotationY={0.85} wallColor="#fef3c7" roofColor="#9a3412" />
        <VillageCottage position={[9.8, 0, 3.0]} rotationY={-0.9} wallColor="#fde68a" roofColor="#b45309" />
        <VillageCottage position={[-6.5, 0, -10.5]} rotationY={0.3} wallColor="#fef3c7" roofColor="#c2410c" />
        <VillageCottage position={[11.0, 0, -8.5]} rotationY={-0.5} wallColor="#fde68a" roofColor="#9a3412" />
        <WalkingVillager startX={-4} endX={4.5} z={0.8} shirtColor="#f97316" speed={1.05} />
        <WalkingVillager startX={3.5} endX={-3.5} z={3.5} shirtColor="#ec4899" speed={0.9} />
        <ChattingPair
          position={[3.4, 0, -3.5]}
          lineA="Gün batımında tepeler harika görünüyor."
          lineB="Yel değirmeninin orada bir parça parlıyor!"
        />
        <ChattingPair
          position={[-3.8, 0, 2.8]}
          lineA="Rüzgar bugün değirmeni hızlı çeviriyor."
          lineB="Köyün manzarasına diyecek yok."
        />
      </group>
    );
  }

  return null;
}
