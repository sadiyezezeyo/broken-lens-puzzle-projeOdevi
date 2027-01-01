import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { getSurfaceTexture } from '../utils/proceduralTextures';
import { VillageAndNpcs } from './VillageAndNpcs';

interface MapEnvironmentProps {
  orderIndex: number;
  isDarkMap: boolean;
  flashActive: boolean;
  xrayActive: boolean;
}

function AtmosphericSky({ topColor, midColor, bottomColor }: { topColor: string; midColor: string; bottomColor: string }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(topColor) },
        uMid: { value: new THREE.Color(midColor) },
        uBottom: { value: new THREE.Color(bottomColor) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, -0.2, 1.0);
          vec3 col = h < 0.25
            ? mix(uBottom, uMid, smoothstep(-0.2, 0.25, h))
            : mix(uMid, uTop, smoothstep(0.25, 0.9, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [topColor, midColor, bottomColor]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[95, 32, 20]} />
    </mesh>
  );
}

function FacetedTerrain({
  color,
  speckColor = '#0f172a',
  seed = 1,
  amplitude = 0.85,
}: {
  color: string;
  speckColor?: string;
  seed?: number;
  amplitude?: number;
}) {
  const texture = useMemo(() => getSurfaceTexture(color, speckColor, 16), [color, speckColor]);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(110, 110, 48, 48);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      const playFade = THREE.MathUtils.smoothstep(dist, 5.5, 16);
      const wave =
        Math.sin(x * 0.16 + seed) * Math.cos(z * 0.15 + seed * 1.3) * amplitude +
        Math.sin(x * 0.35 - z * 0.28 + seed) * (amplitude * 0.45);
      const rimLift = THREE.MathUtils.smoothstep(dist, 15, 44) * 6.5;
      pos.setY(i, wave * playFade + rimLift - 0.15);
    }
    geo.computeVertexNormals();
    return geo;
  }, [seed, amplitude]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial map={texture} roughness={0.92} metalness={0.04} flatShading />
    </mesh>
  );
}

function FacetedRock({
  position,
  scale = [1.8, 2.2, 1.6],
  color = '#4c3556',
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  scale?: [number, number, number];
  color?: string;
  rotation?: [number, number, number];
}) {
  return (
    <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0.08} flatShading />
    </mesh>
  );
}

/** Polygon Nature Pack style branching tree with swaying foliage clusters */
function StylizedBranchingTree({
  position,
  scale = 1,
  foliageColor = '#3a7d44',
  accentColor = '#4e9f5a',
  trunkColor = '#5c4033',
}: {
  position: [number, number, number];
  scale?: number;
  foliageColor?: string;
  accentColor?: string;
  trunkColor?: string;
}) {
  const crownRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (crownRef.current) {
      const t = clock.getElapsedTime() + position[0] * 0.7;
      crownRef.current.rotation.z = Math.sin(t * 1.4) * 0.035;
      crownRef.current.rotation.x = Math.cos(t * 1.1) * 0.025;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Main gnarled trunk + roots */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.34, 2.3, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.92} flatShading />
      </mesh>
      {/* Left & Right branches */}
      <mesh position={[-0.42, 1.95, 0.1]} rotation={[0.1, 0, 0.55]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 1.1, 5]} />
        <meshStandardMaterial color={trunkColor} roughness={0.92} flatShading />
      </mesh>
      <mesh position={[0.42, 2.1, -0.1]} rotation={[-0.1, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 1.1, 5]} />
        <meshStandardMaterial color={trunkColor} roughness={0.92} flatShading />
      </mesh>

      {/* Swaying asymmetric faceted foliage clusters */}
      <group ref={crownRef} position={[0, 2.6, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <icosahedronGeometry args={[1.1, 1]} />
          <meshStandardMaterial color={foliageColor} roughness={0.82} flatShading />
        </mesh>
        <mesh position={[-0.85, -0.05, 0.25]} castShadow>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshStandardMaterial color={accentColor} roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0.82, 0.05, -0.2]} castShadow>
          <icosahedronGeometry args={[0.82, 1]} />
          <meshStandardMaterial color={foliageColor} roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0.15, 0.2, 0.78]} castShadow>
          <icosahedronGeometry args={[0.65, 1]} />
          <meshStandardMaterial color={accentColor} roughness={0.82} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/** Swaying low-poly bush & log cluster */
function NaturePropCluster({ position, bushColor = '#3f8a4b' }: { position: [number, number, number]; bushColor?: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.9 + position[0]) * 0.04;
    }
  });
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color={bushColor} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0.38, 0.2, 0.18]} castShadow>
          <dodecahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color={bushColor} roughness={0.85} flatShading />
        </mesh>
      </group>
      <mesh position={[-0.45, 0.12, 0.25]} rotation={[0.2, 0.5, 0]}>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

/** Circling low-poly birds in the sky */
function FlyingBirds({ count = 6, color = '#e2e8f0', height = 9 }: { count?: number; color?: string; height?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const birds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i / count) * Math.PI * 2,
        radius: 10 + (i % 3) * 4,
        yOffset: (i % 2) * 1.6,
        speed: 0.22 + (i % 3) * 0.05,
      })),
    [count],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((bird, idx) => {
      const cfg = birds[idx];
      if (!cfg) return;
      const a = cfg.angle + t * cfg.speed;
      bird.position.set(Math.cos(a) * cfg.radius, height + cfg.yOffset + Math.sin(t * 2 + idx) * 0.3, Math.sin(a) * cfg.radius - 4);
      bird.rotation.y = -a;
      // Wing flap
      const leftWing = bird.children[0];
      const rightWing = bird.children[1];
      const flap = Math.sin(t * 8 + idx) * 0.45;
      if (leftWing) leftWing.rotation.z = flap;
      if (rightWing) rightWing.rotation.z = -flap;
    });
  });

  return (
    <group ref={groupRef}>
      {birds.map((_, i) => (
        <group key={i}>
          <mesh position={[-0.22, 0, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.14]} />
            <meshStandardMaterial color={color} flatShading />
          </mesh>
          <mesh position={[0.22, 0, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.14]} />
            <meshStandardMaterial color={color} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlowingCrystal({
  position,
  color = '#f472b6',
  scale = 1,
  lightIntensity = 1.6,
}: {
  position: [number, number, number];
  color?: string;
  scale?: number;
  lightIntensity?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.1 + position[0]) * 0.04;
      groupRef.current.scale.setScalar(scale * pulse);
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} rotation={[0.04, 0.2, -0.04]}>
        <coneGeometry args={[0.34, 1.8, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} toneMapped={false} roughness={0.18} flatShading />
      </mesh>
      <mesh position={[-0.3, 0.55, 0.14]} rotation={[0.2, 0, 0.42]}>
        <coneGeometry args={[0.2, 1.15, 5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.7} toneMapped={false} flatShading />
      </mesh>
      <mesh position={[0.28, 0.58, -0.12]} rotation={[-0.15, 0.4, -0.38]}>
        <coneGeometry args={[0.22, 1.25, 5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.7} toneMapped={false} flatShading />
      </mesh>
      {lightIntensity > 0 && (
        <pointLight position={[0, 1.1, 0]} color={color} intensity={lightIntensity} distance={12} decay={2} />
      )}
    </group>
  );
}

function FloatingMotes({ count = 52, color = '#fde68a', spread = 18 }: { count?: number; color?: string; spread?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.sin(i * 12.9898) * 0.5 * spread * 2;
      arr[i * 3 + 1] = 0.6 + ((i * 7.23) % 4.5);
      arr[i * 3 + 2] = Math.cos(i * 78.233) * 0.5 * spread * 2 - 4;
    }
    return arr;
  }, [count, spread]);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.getElapsedTime() * 0.7) * 0.25;
      ref.current.rotation.y = clock.getElapsedTime() * 0.03;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.2} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/** 1. Kristal Mağara Gölü */
function Map1CrystalCavern() {
  const perimeterRocks: [number, number, number, number][] = [
    [-11, -10, 3.6, 4.5], [-6, -15, 4.0, 5.0], [0, -17, 4.8, 5.6],
    [6.5, -15, 4.0, 4.8], [11.5, -10, 3.5, 4.2], [-13, -3, 3.0, 3.8],
    [13, -2, 3.0, 3.8], [-11, 5, 2.8, 3.2], [11.5, 5, 2.8, 3.2],
  ];
  const trees: [number, number, number][] = [
    [-8.5, -8.5, 1.1], [-10.5, -5.5, 0.95], [8.5, -9, 1.2], [10.5, -4.5, 1.0],
    [-9.5, 1.5, 1.05], [9.5, 2.0, 0.95], [-5.5, -12, 1.25], [5.5, -12.5, 1.15],
  ];
  return (
    <group>
      <AtmosphericSky topColor="#171133" midColor="#2d1e54" bottomColor="#4c2c73" />
      <fog attach="fog" args={['#251845', 10, 44]} />
      <FacetedTerrain color="#474d61" speckColor="#1e1b4b" seed={1.2} amplitude={0.95} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -5.5]} receiveShadow>
        <circleGeometry args={[4.4, 28]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={1.55} toneMapped={false} roughness={0.15} />
      </mesh>
      <pointLight position={[0, 1.8, -5.5]} color="#67e8f9" intensity={2.2} distance={14} />

      {perimeterRocks.map(([x, z, sx, sy], i) => (
        <FacetedRock key={i} position={[x, sy * 0.45, z]} scale={[sx, sy, sx * 0.85]} color={i % 2 === 0 ? '#4a2c59' : '#3e244d'} />
      ))}
      <FacetedRock position={[2.2, 1.3, -4.2]} scale={[1.1, 1.9, 0.9]} color="#352042" />

      {trees.map(([x, z, s], i) => (
        <StylizedBranchingTree key={i} position={[x, -0.1, z]} scale={s} foliageColor="#3b7a75" accentColor="#4e9c96" />
      ))}
      <NaturePropCluster position={[-4.8, 0, -3.2]} bushColor="#3b7a75" />
      <NaturePropCluster position={[5.8, 0, -3.8]} bushColor="#3b7a75" />
      <NaturePropCluster position={[-3.5, 0, -8.8]} bushColor="#4e9c96" />
      <NaturePropCluster position={[4.5, 0, -9.2]} bushColor="#4e9c96" />

      <GlowingCrystal position={[0, -0.05, -6.2]} color="#f472b6" scale={1.5} lightIntensity={2.5} />
      <GlowingCrystal position={[-3.2, 0, -4.5]} color="#e879f9" scale={0.75} lightIntensity={1.2} />
      <GlowingCrystal position={[4.2, 0.1, -6.0]} color="#f472b6" scale={0.9} lightIntensity={1.4} />
      <GlowingCrystal position={[-7.2, 0.1, -6.5]} color="#c084fc" scale={1.1} lightIntensity={0.8} />
      <GlowingCrystal position={[7.4, 0.1, -6.0]} color="#f472b6" scale={1.0} lightIntensity={0.8} />
      <FloatingMotes count={55} color="#f5d0fe" spread={16} />
    </group>
  );
}

/** 2. Nilüferli Mantar Bataklığı */
function Map2MushroomSwamp() {
  const trees: [number, number, number][] = [
    [-9, -7, 1.25], [-11, -2, 1.1], [-7, -12, 1.3], [8.5, -8, 1.2],
    [11, -3, 1.05], [6.5, -13, 1.35], [-10, 4, 1.0], [10, 4, 1.05],
  ];
  const lilypads: [number, number, number][] = [
    [-2.5, -3.2, 0.7], [2.2, -5.0, 0.85], [-1.2, -6.5, 0.65], [3.5, -2.8, 0.75], [-3.8, -5.5, 0.8],
  ];
  return (
    <group>
      <AtmosphericSky topColor="#1b4332" midColor="#2d6a4f" bottomColor="#6ee7b7" />
      <fog attach="fog" args={['#3b7a57', 9, 44]} />
      <FacetedTerrain color="#40916c" speckColor="#1b4332" seed={2.4} amplitude={0.7} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -4]} receiveShadow>
        <circleGeometry args={[8.5, 28]} />
        <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.75} toneMapped={false} roughness={0.18} />
      </mesh>

      {lilypads.map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, i]} position={[x, 0.01, z]}>
          <circleGeometry args={[r, 8]} />
          <meshStandardMaterial color="#15803d" roughness={0.7} flatShading />
        </mesh>
      ))}

      {trees.map(([x, z, s], i) => (
        <StylizedBranchingTree key={i} position={[x, -0.1, z]} scale={s} foliageColor="#2d6a4f" accentColor="#52b788" />
      ))}
      <NaturePropCluster position={[-5.2, 0, -2.5]} bushColor="#52b788" />
      <NaturePropCluster position={[5.6, 0, -2.2]} bushColor="#40916c" />
      <NaturePropCluster position={[-6.8, 0, -8.5]} bushColor="#52b788" />
      <NaturePropCluster position={[6.8, 0, -9.2]} bushColor="#40916c" />
      <FlyingBirds count={6} color="#ecfdf5" height={8.5} />

      <GlowingCrystal position={[-4.5, 0.2, -7.0]} color="#fb7185" scale={1.15} />
      <GlowingCrystal position={[5.2, 0.1, -8.2]} color="#67e8f9" scale={0.95} />
      <FloatingMotes count={65} color="#a7f3d0" spread={16} />
    </group>
  );
}

/** 3. Yıldız Nehrinde Kristal Kanyon */
function Map3StarlightCanyon() {
  return (
    <group>
      <AtmosphericSky topColor="#0b0820" midColor="#21164d" bottomColor="#44277a" />
      <fog attach="fog" args={['#171036', 10, 48]} />
      <Stars radius={55} depth={30} count={900} factor={3} fade />
      <FacetedTerrain color="#241a38" seed={3.7} amplitude={0.95} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -7]}>
        <planeGeometry args={[5.5, 36]} />
        <meshStandardMaterial color="#38bdf8" emissive="#818cf8" emissiveIntensity={1.45} toneMapped={false} roughness={0.12} />
      </mesh>
      <pointLight position={[0, 2.5, -10]} color="#60a5fa" intensity={2.4} distance={18} />

      <GlowingCrystal position={[-6.5, 0, -9]} color="#a78bfa" scale={1.6} lightIntensity={1.5} />
      <GlowingCrystal position={[6.5, 0, -11]} color="#7dd3fc" scale={1.8} lightIntensity={1.5} />
      <GlowingCrystal position={[0, 3.6, -15.5]} color="#f0abfc" scale={1.4} lightIntensity={2.2} />
      <FacetedRock position={[0, 2.2, -16.5]} scale={[3.8, 3.5, 2.5]} color="#2b1e4a" />
      <FacetedRock position={[-9, 2.5, -14]} scale={[3.5, 4.5, 3]} color="#1f1538" />
      <FacetedRock position={[9, 2.5, -14]} scale={[3.5, 4.5, 3]} color="#1f1538" />
      <FlyingBirds count={4} color="#c4b5fd" height={10} />
      <FloatingMotes count={65} color="#fde047" spread={16} />
    </group>
  );
}

/** 4. Ateşböcekli Çam Ormanı (Dense Pine Forest + Fireflies + Stream) */
function Map4FireflyForest() {
  const pines: [number, number, number][] = [
    [-8, -4, 1.3], [-10, -8, 1.5], [-6, -11, 1.4], [-11.5, -13, 1.6],
    [-3, -15, 1.45], [3, -16, 1.5], [7, -12, 1.55], [9.5, -7, 1.35],
    [11, -2, 1.2], [-10.5, 1.5, 1.25], [10.5, 3, 1.15], [-4.5, -18, 1.7],
    [5.5, -18, 1.65], [-13, -6, 1.4], [13, -10, 1.5],
  ];
  return (
    <group>
      <AtmosphericSky topColor="#0f2936" midColor="#1e4959" bottomColor="#3a6b6b" />
      <fog attach="fog" args={['#1d3d47', 10, 46]} />
      <FacetedTerrain color="#2d4c3b" speckColor="#14532d" seed={4.1} amplitude={0.9} />

      <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[0, -0.02, -6]} receiveShadow>
        <planeGeometry args={[3.4, 34]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.45} roughness={0.15} />
      </mesh>

      {pines.map(([x, z, s], i) => (
        <group key={i} position={[x, -0.1, z]} scale={s}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.28, 2.5, 6]} />
            <meshStandardMaterial color="#4a3222" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0, 2.4, 0]} castShadow>
            <coneGeometry args={[1.25, 2.1, 7]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#1e5631' : '#2e6f40'} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 3.6, 0]} castShadow>
            <coneGeometry args={[0.95, 1.8, 7]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#2e6f40' : '#3d8b52'} roughness={0.82} flatShading />
          </mesh>
          <mesh position={[0, 4.6, 0]} castShadow>
            <coneGeometry args={[0.6, 1.4, 6]} />
            <meshStandardMaterial color="#4a9e61" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}

      <NaturePropCluster position={[-4.2, 0, -4.5]} bushColor="#3d7d59" />
      <NaturePropCluster position={[4.5, 0, -5.5]} bushColor="#3d7d59" />
      <NaturePropCluster position={[-6.8, 0, -5.2]} bushColor="#2e6f40" />
      <FlyingBirds count={7} color="#fef3c7" height={10} />

      <FacetedRock position={[3.8, 2.2, -14]} scale={[2.6, 3.0, 2.2]} color="#57534e" />
      <pointLight position={[3.8, 4.8, -14]} color="#fde047" intensity={2.2} distance={12} />
      <FloatingMotes count={90} color="#fde047" spread={16} />
    </group>
  );
}

/** 5. Antik Portal Tapınağı (Flash Map 1) */
function Map5AncientTemple({ flashActive }: { flashActive: boolean }) {
  return (
    <group>
      <AtmosphericSky topColor="#090717" midColor="#1a1336" bottomColor="#2e1d4f" />
      <fog attach="fog" args={['#0c081c', 6, 34]} />
      <FacetedTerrain color={flashActive ? '#3f3459' : '#161126'} seed={5.3} amplitude={0.6} />

      <group position={[0, 0, -10]}>
        <mesh position={[-2.1, 2.1, 0]} castShadow>
          <boxGeometry args={[0.9, 4.2, 0.9]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[2.1, 2.1, 0]} castShadow>
          <boxGeometry args={[0.9, 4.2, 0.9]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[0, 4.3, 0]} castShadow>
          <boxGeometry args={[5.4, 0.9, 1.0]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <planeGeometry args={[3.2, 3.8]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={flashActive ? 2.2 : 1.0} toneMapped={false} />
        </mesh>
      </group>

      <StylizedBranchingTree position={[-6.8, 0, -7]} scale={1.1} foliageColor="#581c87" accentColor="#7e22ce" />
      <StylizedBranchingTree position={[6.8, 0, -7.5]} scale={1.15} foliageColor="#4c1d95" accentColor="#6d28d9" />
      <GlowingCrystal position={[-3.6, 0, -6.5]} color="#f472b6" scale={0.9} lightIntensity={flashActive ? 2.2 : 0.2} />
      <FloatingMotes count={40} color="#67e8f9" spread={13} />
    </group>
  );
}

/** 6. Buzul Feneri Kıyısı (Flash Map 2) */
function Map6GlacierCoast({ flashActive }: { flashActive: boolean }) {
  return (
    <group>
      <AtmosphericSky topColor="#050b18" midColor="#0f2342" bottomColor="#163a5f" />
      <fog attach="fog" args={['#091426', 6, 36]} />
      <Stars radius={55} depth={25} count={700} factor={2.5} fade />
      <FacetedTerrain color={flashActive ? '#cbd5e1' : '#1e293b'} seed={6.1} amplitude={0.7} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -12]}>
        <planeGeometry args={[90, 26]} />
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={flashActive ? 0.65 : 0.15} roughness={0.18} />
      </mesh>

      <group position={[-8, 0, -18]}>
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.7, 1.1, 7, 8]} />
          <meshStandardMaterial color="#e2e8f0" flatShading />
        </mesh>
        <mesh position={[0, 7.2, 0]}>
          <sphereGeometry args={[0.65, 8, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 7.4, 0]} color="#fde047" intensity={2.5} distance={24} />
      </group>

      <GlowingCrystal position={[3.2, 0, -7.0]} color="#38bdf8" scale={1.1} lightIntensity={flashActive ? 2.2 : 0.2} />
      <FacetedRock position={[6.5, 1.4, -9]} scale={[2.5, 2.8, 2.2]} color="#334155" />
      <FlyingBirds count={5} color="#bae6fd" height={9.5} />
      <FloatingMotes count={45} color="#bae6fd" spread={14} />
    </group>
  );
}

/** 7. Yağmurlu Gece Şehri (X-Ray Map 1) */
function Map7NightCity({ xrayActive }: { xrayActive: boolean }) {
  const buildings = useMemo(
    () => [
      [-16, -24, 5, 16],
      [-9, -27, 6, 22],
      [0, -28, 7, 25],
      [10, -26, 6, 20],
      [18, -23, 5, 15],
    ],
    [],
  );

  return (
    <group>
      <AtmosphericSky topColor="#040612" midColor="#0d132b" bottomColor="#1b2347" />
      <fog attach="fog" args={['#090d20', 10, 48]} />
      <Stars radius={60} depth={25} count={800} factor={3} fade />
      <FacetedTerrain color="#1e2436" seed={7.2} amplitude={0.25} />

      {buildings.map(([x, z, w, h], idx) => (
        <group key={idx} position={[x, h / 2, z]}>
          <mesh>
            <boxGeometry args={[w, h, w]} />
            <meshStandardMaterial color="#111827" roughness={0.8} flatShading />
          </mesh>
          {[-1.2, 0, 1.2].map((wx, wi) =>
            [0.2, 0.4, 0.6, 0.8].map((ry, ri) => (
              <mesh key={`${wi}-${ri}`} position={[wx, -h / 2 + h * ry, w / 2 + 0.04]}>
                <planeGeometry args={[0.45, 0.55]} />
                <meshStandardMaterial
                  color={ri % 2 === 0 ? '#fde68a' : '#7dd3fc'}
                  emissive={ri % 2 === 0 ? '#f59e0b' : '#38bdf8'}
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

      <mesh position={[0, 1.6, -6.5]} castShadow>
        <boxGeometry args={[3.2, 2.8, 2.6]} />
        <meshStandardMaterial
          color={xrayActive ? '#06b6d4' : '#334155'}
          transparent={xrayActive}
          opacity={xrayActive ? 0.22 : 1.0}
          roughness={0.35}
          metalness={0.65}
          depthWrite={!xrayActive}
        />
      </mesh>
      <FloatingMotes count={40} color="#93c5fd" spread={14} />
    </group>
  );
}

/** 8. Gün Batımı Rüzgar Tepeleri (X-Ray Map 2) */
function Map8SunsetHills({ xrayActive }: { xrayActive: boolean }) {
  const bladesRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (bladesRef.current) bladesRef.current.rotation.z = clock.getElapsedTime() * 0.45;
  });

  return (
    <group>
      <AtmosphericSky topColor="#4c1d4b" midColor="#c2410c" bottomColor="#fbbf24" />
      <fog attach="fog" args={['#b45309', 12, 52]} />
      <FacetedTerrain color="#65a30d" seed={8.4} amplitude={1.0} />

      <mesh position={[12, 9, -38]}>
        <sphereGeometry args={[5.5, 20, 20]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      <StylizedBranchingTree position={[-7, 0, -9]} scale={1.15} foliageColor="#d97706" accentColor="#f59e0b" />
      <StylizedBranchingTree position={[8, 0, -11]} scale={1.0} foliageColor="#b45309" accentColor="#fbbf24" />
      <FlyingBirds count={6} color="#451a03" height={8} />

      <group position={[6.5, 0, -16]}>
        <mesh position={[0, 4.5, 0]}>
          <cylinderGeometry args={[1.0, 1.8, 9, 8]} />
          <meshStandardMaterial color="#78350f" flatShading />
        </mesh>
        <group ref={bladesRef} position={[0, 8.2, 1.2]}>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, i) => (
            <mesh key={i} rotation={[0, 0, rot]} position={[Math.cos(rot) * 2.2, Math.sin(rot) * 2.2, 0]}>
              <boxGeometry args={[4.2, 0.35, 0.1]} />
              <meshStandardMaterial color="#fef3c7" flatShading />
            </mesh>
          ))}
        </group>
      </group>

      <mesh position={[-2.5, 1.8, -6.5]} castShadow>
        <boxGeometry args={[3.0, 2.8, 2.6]} />
        <meshStandardMaterial
          color={xrayActive ? '#22d3ee' : '#57534e'}
          transparent={xrayActive}
          opacity={xrayActive ? 0.22 : 1.0}
          roughness={0.7}
          depthWrite={!xrayActive}
        />
      </mesh>
      <FloatingMotes count={50} color="#fef08a" spread={15} />
    </group>
  );
}

/** 9. Batık Taş Harabeler */
function Map9SunkenRuins() {
  return (
    <group>
      <AtmosphericSky topColor="#042f2e" midColor="#0f766e" bottomColor="#2dd4bf" />
      <fog attach="fog" args={['#0d5c57', 8, 42]} />
      <FacetedTerrain color="#115e59" seed={9.1} amplitude={0.7} />

      <group position={[0, 0, -10]}>
        <mesh position={[-3.2, 2.2, 0]}>
          <cylinderGeometry args={[0.5, 0.7, 4.5, 7]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[3.2, 2.2, 0]}>
          <cylinderGeometry args={[0.5, 0.7, 4.5, 7]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[0, 4.5, 0]}>
          <boxGeometry args={[7.4, 0.8, 1.1]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
      </group>

      <GlowingCrystal position={[-4.5, 0, -7]} color="#2dd4bf" scale={1.1} />
      <GlowingCrystal position={[4.5, 0, -8]} color="#f472b6" scale={1.0} />
      <FloatingMotes count={65} color="#5eead4" spread={15} />
    </group>
  );
}

/** 10. Kozmik Gözlemevi */
function Map10CosmicObservatory() {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) ringRef.current.rotation.z = clock.getElapsedTime() * 0.25;
  });

  return (
    <group>
      <AtmosphericSky topColor="#02030f" midColor="#1b1042" bottomColor="#31105e" />
      <fog attach="fog" args={['#0b0820', 12, 56]} />
      <Stars radius={65} depth={35} count={1400} factor={4} fade />
      <FacetedTerrain color="#1a1233" seed={10.5} amplitude={0.5} />

      <group position={[-8, 9.5, -24]}>
        <mesh>
          <icosahedronGeometry args={[3.8, 1]} />
          <meshStandardMaterial color="#a855f7" emissive="#6b21a8" emissiveIntensity={0.85} flatShading />
        </mesh>
        <mesh ref={ringRef} rotation={[1.15, 0.25, 0]}>
          <torusGeometry args={[5.8, 0.24, 8, 40]} />
          <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.2} toneMapped={false} flatShading />
        </mesh>
        <pointLight position={[2, 0, 4]} color="#e879f9" intensity={2.4} distance={30} />
      </group>

      <GlowingCrystal position={[-5, 0, -9]} color="#38bdf8" scale={1.2} />
      <GlowingCrystal position={[5, 0, -9]} color="#f472b6" scale={1.2} />
      <FloatingMotes count={80} color="#e9d5ff" spread={18} />
    </group>
  );
}

/** High surrounding mountain peaks + village dirt path with wooden fence posts & lanterns */
function ValleyMountainsAndPath({
  mountainColor = '#334155',
  pathColor = '#78624a',
  showPath = true,
}: {
  mountainColor?: string;
  pathColor?: string;
  showPath?: boolean;
}) {
  const peaks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const r = 30 + (i % 3) * 5;
        const h = 14 + (i % 4) * 4.5;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r - 4, h, w: 7 + (i % 3) * 2.5, rot: i * 0.6 };
      }),
    [],
  );

  const lanterns: [number, number][] = [
    [-2.4, 3.5], [2.4, 0.5], [-2.4, -2.5], [2.4, -5.5],
  ];

  return (
    <group>
      {/* High mountain ring */}
      {peaks.map((p, i) => (
        <mesh key={i} position={[p.x, p.h * 0.42, p.z]} rotation={[0, p.rot, 0]} castShadow receiveShadow>
          <coneGeometry args={[p.w, p.h, 6]} />
          <meshStandardMaterial color={mountainColor} roughness={0.92} flatShading />
        </mesh>
      ))}

      {showPath && (
        <group>
          {/* Winding dirt/cobble village path */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1]}>
            <planeGeometry args={[3.6, 26]} />
            <meshStandardMaterial color={pathColor} roughness={0.95} flatShading />
          </mesh>
          {/* Wooden fence & glowing lanterns along the path */}
          {lanterns.map(([lx, lz], i) => (
            <group key={i} position={[lx, 0, lz]}>
              <mesh position={[0, 0.9, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.1, 1.8, 6]} />
                <meshStandardMaterial color="#5c4033" flatShading />
              </mesh>
              <mesh position={[0, 1.85, 0]}>
                <dodecahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.8} toneMapped={false} />
              </mesh>
              <pointLight position={[0, 1.85, 0]} color="#fde047" intensity={1.1} distance={6} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

export function MapEnvironment({ orderIndex, isDarkMap, flashActive, xrayActive }: MapEnvironmentProps) {
  const ambientIntensity = isDarkMap ? (flashActive ? 1.15 : 0.16) : 0.65;
  const dirIntensity = isDarkMap ? (flashActive ? 1.5 : 0.2) : 1.05;

  const mountainColors: Record<number, string> = {
    1: '#312047',
    2: '#1b4332',
    3: '#1e163d',
    4: '#1e3a2f',
    5: '#24173d',
    6: '#1e293b',
    7: '#0f172a',
    8: '#7c2d12',
    9: '#134e4a',
    10: '#1b1042',
  };

  return (
    <>
      <ambientLight intensity={ambientIntensity} color={isDarkMap ? '#c4b5fd' : '#e0f2fe'} />
      <directionalLight position={[12, 18, 10]} intensity={dirIntensity} castShadow color="#fef9c3" />
      <hemisphereLight args={['#a5b4fc', '#1e1b4b', isDarkMap ? 0.22 : 0.45]} />

      <ValleyMountainsAndPath
        mountainColor={mountainColors[orderIndex] ?? '#334155'}
        showPath={orderIndex !== 7 && orderIndex !== 10}
      />

      <VillageAndNpcs orderIndex={orderIndex} />

      {orderIndex === 1 && <Map1CrystalCavern />}
      {orderIndex === 2 && <Map2MushroomSwamp />}
      {orderIndex === 3 && <Map3StarlightCanyon />}
      {orderIndex === 4 && <Map4FireflyForest />}
      {orderIndex === 5 && <Map5AncientTemple flashActive={flashActive} />}
      {orderIndex === 6 && <Map6GlacierCoast flashActive={flashActive} />}
      {orderIndex === 7 && <Map7NightCity xrayActive={xrayActive} />}
      {orderIndex === 8 && <Map8SunsetHills xrayActive={xrayActive} />}
      {orderIndex === 9 && <Map9SunkenRuins />}
      {orderIndex >= 10 && <Map10CosmicObservatory />}
    </>
  );
}
