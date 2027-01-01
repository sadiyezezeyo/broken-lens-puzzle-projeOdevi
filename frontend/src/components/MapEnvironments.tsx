import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

interface MapEnvironmentProps {
  orderIndex: number;
  isDarkMap: boolean;
  flashActive: boolean;
  xrayActive: boolean;
}

/** Atmospheric gradient sky dome with soft horizon mist */
function AtmosphericSky({
  topColor,
  midColor,
  bottomColor,
}: {
  topColor: string;
  midColor: string;
  bottomColor: string;
}) {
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

/** Undulating faceted low-poly terrain */
function FacetedTerrain({
  color,
  seed = 1,
  roughness = 0.88,
  amplitude = 0.75,
}: {
  color: string;
  seed?: number;
  roughness?: number;
  amplitude?: number;
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(110, 110, 44, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      // Keep center play area relatively flat for walking
      const playFade = THREE.MathUtils.smoothstep(dist, 5.5, 18);
      const wave =
        Math.sin(x * 0.16 + seed) * Math.cos(z * 0.15 + seed * 1.3) * amplitude +
        Math.sin(x * 0.35 - z * 0.28 + seed) * (amplitude * 0.45);
      const rimLift = THREE.MathUtils.smoothstep(dist, 16, 48) * 5.2;
      pos.setY(i, wave * playFade + rimLift - 0.15);
    }
    geo.computeVertexNormals();
    return geo;
  }, [seed, amplitude]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.05} flatShading />
    </mesh>
  );
}

/** Faceted low-poly rock cluster */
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

/** Faceted pine tree like reference #4 */
function FacetedPine({
  position,
  scale = 1,
  foliageColor = '#2e6f56',
  trunkColor = '#4a3222',
}: {
  position: [number, number, number];
  scale?: number;
  foliageColor?: string;
  trunkColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.5, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.9, 0]} castShadow>
        <coneGeometry args={[1.15, 1.9, 7]} />
        <meshStandardMaterial color={foliageColor} roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 2.95, 0]} castShadow>
        <coneGeometry args={[0.88, 1.65, 7]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 3.85, 0]} castShadow>
        <coneGeometry args={[0.55, 1.25, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={0.72} flatShading />
      </mesh>
    </group>
  );
}

/** Soft glowing crystal cluster with gentle emissive aura */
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
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.2}
          toneMapped={false}
          roughness={0.18}
          metalness={0.1}
          flatShading
        />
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

/** Floating fireflies / glowing motes */
function FloatingMotes({ count = 48, color = '#fde68a', spread = 18 }: { count?: number; color?: string; spread?: number }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.sin(i * 12.9898) * 0.5) * spread * 2;
      arr[i * 3 + 1] = 0.6 + ((i * 7.23) % 4.5);
      arr[i * 3 + 2] = (Math.cos(i * 78.233) * 0.5) * spread * 2 - 4;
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
      <pointsMaterial
        color={color}
        size={0.18}
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/** 1. Kristal Mağara Gölü (Reference #1) */
function Map1CrystalCavern() {
  return (
    <group>
      <AtmosphericSky topColor="#171133" midColor="#2d1e54" bottomColor="#4c2c73" />
      <fog attach="fog" args={['#251845', 10, 46]} />
      <FacetedTerrain color="#474d61" seed={1.2} amplitude={0.8} />

      {/* Central glowing pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -5.5]}>
        <circleGeometry args={[4.4, 24]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={1.55} toneMapped={false} roughness={0.15} />
      </mesh>
      <pointLight position={[0, 1.8, -5.5]} color="#67e8f9" intensity={2.2} distance={14} />

      {/* Surrounding dark purple faceted cliffs */}
      <FacetedRock position={[-8, 2.2, -13]} scale={[3.4, 4.2, 3]} color="#4a2c59" rotation={[0.1, 0.4, 0]} />
      <FacetedRock position={[0, 3.0, -16]} scale={[4.5, 5.2, 3.2]} color="#3e244d" rotation={[0, -0.2, 0.08]} />
      <FacetedRock position={[8.5, 2.4, -12]} scale={[3.2, 4.0, 2.8]} color="#533263" rotation={[-0.1, 0.8, 0]} />
      <FacetedRock position={[-11, 1.4, -5]} scale={[2.6, 2.8, 2.4]} color="#432852" />
      <FacetedRock position={[10.5, 1.5, -4]} scale={[2.5, 3.0, 2.2]} color="#432852" />

      {/* Snowy-teal pines */}
      <FacetedPine position={[-5.5, -0.1, -8.5]} scale={0.95} foliageColor="#4b8f8c" />
      <FacetedPine position={[6.5, -0.1, -9]} scale={1.1} foliageColor="#3d7a78" />
      <FacetedPine position={[-7.5, -0.1, -2.5]} scale={0.8} foliageColor="#4b8f8c" />
      <FacetedPine position={[8.2, -0.1, -1.5]} scale={0.9} foliageColor="#4b8f8c" />

      {/* Glowing pink/magenta crystals */}
      <GlowingCrystal position={[0, -0.05, -6.2]} color="#f472b6" scale={1.5} lightIntensity={2.5} />
      <GlowingCrystal position={[-3.2, 0, -4.5]} color="#e879f9" scale={0.75} lightIntensity={1.2} />
      <GlowingCrystal position={[4.2, 0.1, -6.0]} color="#f472b6" scale={0.9} lightIntensity={1.4} />
      <GlowingCrystal position={[-6.2, 0.1, -3.8]} color="#c084fc" scale={0.65} lightIntensity={0.8} />

      {/* Stone pillar partially screening target */}
      <FacetedRock position={[2.2, 1.3, -4.2]} scale={[1.1, 1.9, 0.9]} color="#352042" />
      <FloatingMotes count={45} color="#f5d0fe" spread={14} />
    </group>
  );
}

/** 2. Nilüferli Mantar Bataklığı (Reference #2) */
function Map2MushroomSwamp() {
  return (
    <group>
      <AtmosphericSky topColor="#1b4332" midColor="#2d6a4f" bottomColor="#6ee7b7" />
      <fog attach="fog" args={['#3b7a57', 9, 44]} />
      <FacetedTerrain color="#40916c" seed={2.4} amplitude={0.55} />

      {/* Shallow glowing turquoise lagoon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -4]}>
        <circleGeometry args={[9.5, 28]} />
        <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.25} roughness={0.18} />
      </mesh>

      {/* Pink crystal arch */}
      <group position={[0, 0, -9.5]}>
        <mesh position={[-2.2, 1.8, 0]} rotation={[0, 0, -0.22]}>
          <octahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#fda4af" emissive="#fb7185" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[2.2, 1.8, 0]} rotation={[0, 0, 0.22]}>
          <octahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#fda4af" emissive="#fb7185" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[0, 3.4, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.45, 0.45, 3.4, 6]} />
          <meshStandardMaterial color="#fecdd3" emissive="#fb7185" emissiveIntensity={0.45} flatShading />
        </mesh>
        <pointLight position={[0, 2.5, 0]} color="#fda4af" intensity={2.2} distance={14} />
      </group>

      {/* Glowing mushrooms */}
      {[
        [-4.5, -5.5, 1.0],
        [4.8, -6.5, 1.2],
        [-6.5, -2.5, 0.8],
        [5.8, -4.2, 0.9],
      ].map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 0.9, 6]} />
            <meshStandardMaterial color="#ecfdf5" flatShading />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <coneGeometry args={[0.75, 0.55, 7]} />
            <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.9} flatShading />
          </mesh>
        </group>
      ))}

      <GlowingCrystal position={[-4.5, 0.2, -7.0]} color="#fb7185" scale={1.1} />
      <FloatingMotes count={55} color="#a7f3d0" spread={15} />
    </group>
  );
}

/** 3. Yıldız Nehrinde Kristal Kanyon (Reference #3) */
function Map3StarlightCanyon() {
  return (
    <group>
      <AtmosphericSky topColor="#09071a" midColor="#1e1642" bottomColor="#3b2667" />
      <fog attach="fog" args={['#140f2d', 10, 48]} />
      <Stars radius={55} depth={30} count={900} factor={3} fade />
      <FacetedTerrain color="#241a38" seed={3.7} amplitude={0.9} />

      {/* Glowing starlight river */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -7]}>
        <planeGeometry args={[5.5, 36]} />
        <meshStandardMaterial color="#38bdf8" emissive="#818cf8" emissiveIntensity={0.7} roughness={0.12} />
      </mesh>
      <pointLight position={[0, 2.5, -10]} color="#60a5fa" intensity={2.4} distance={18} />

      {/* Canyon crystal spires */}
      <GlowingCrystal position={[-6.5, 0, -9]} color="#a78bfa" scale={1.6} lightIntensity={1.5} />
      <GlowingCrystal position={[6.5, 0, -11]} color="#7dd3fc" scale={1.8} lightIntensity={1.5} />
      <GlowingCrystal position={[0, 3.6, -15.5]} color="#f0abfc" scale={1.4} lightIntensity={2.2} />
      <FacetedRock position={[0, 2.2, -16.5]} scale={[3.8, 3.5, 2.5]} color="#2b1e4a" />
      <FacetedRock position={[-9, 2.5, -14]} scale={[3.5, 4.5, 3]} color="#1f1538" />
      <FacetedRock position={[9, 2.5, -14]} scale={[3.5, 4.5, 3]} color="#1f1538" />

      <FloatingMotes count={65} color="#fde047" spread={16} />
    </group>
  );
}

/** 4. Ateşböcekli Çam Ormanı (Reference #4) */
function Map4FireflyForest() {
  return (
    <group>
      <AtmosphericSky topColor="#0f2936" midColor="#1e4959" bottomColor="#3a6b6b" />
      <fog attach="fog" args={['#1d3d47', 10, 46]} />
      <FacetedTerrain color="#2d4c3b" seed={4.1} amplitude={0.85} />

      {/* Forest creek */}
      <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[0, -0.02, -6]}>
        <planeGeometry args={[3.4, 34]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.25} roughness={0.15} />
      </mesh>

      {/* Pine forest ring */}
      {[
        [-7, -5, 1.3],
        [-5, -10, 1.5],
        [-8.5, -12, 1.2],
        [5.5, -8, 1.4],
        [7.5, -13, 1.6],
        [8, -4, 1.1],
        [-2.5, -15, 1.5],
        [2.5, -16, 1.3],
      ].map(([x, z, s], i) => (
        <FacetedPine key={i} position={[x, -0.1, z]} scale={s} foliageColor={i % 2 === 0 ? '#2f6b4f' : '#3d7d59'} />
      ))}

      {/* High rock arch for telephoto target */}
      <FacetedRock position={[3.8, 2.2, -14]} scale={[2.6, 3.0, 2.2]} color="#57534e" />
      <pointLight position={[3.8, 4.8, -14]} color="#fde047" intensity={2.0} distance={10} />

      <FloatingMotes count={75} color="#fde047" spread={15} />
    </group>
  );
}

/** 5. Antik Portal Tapınağı (Reference #5 — Flash Map 1) */
function Map5AncientTemple({ flashActive }: { flashActive: boolean }) {
  return (
    <group>
      <AtmosphericSky topColor="#090717" midColor="#1a1336" bottomColor="#2e1d4f" />
      <fog attach="fog" args={['#0c081c', 6, 34]} />
      <FacetedTerrain color={flashActive ? '#3f3459' : '#161126'} seed={5.3} amplitude={0.6} />

      {/* Ancient stone portal */}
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
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={flashActive ? 1.8 : 0.7} />
        </mesh>
        <pointLight position={[0, 2.2, 1.2]} color="#22d3ee" intensity={flashActive ? 2.6 : 1.0} distance={12} />
      </group>

      {/* Purple trees & pink mushrooms */}
      <FacetedPine position={[-6.5, 0, -7]} scale={1.1} foliageColor="#581c87" />
      <FacetedPine position={[6.5, 0, -7.5]} scale={1.2} foliageColor="#4c1d95" />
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
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={flashActive ? 0.45 : 0.12} roughness={0.18} />
      </mesh>

      {/* Distant lighthouse */}
      <group position={[-8, 0, -18]}>
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.7, 1.1, 7, 8]} />
          <meshStandardMaterial color="#e2e8f0" flatShading />
        </mesh>
        <mesh position={[0, 7.2, 0]}>
          <sphereGeometry args={[0.65, 8, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={2.0} />
        </mesh>
        <pointLight position={[0, 7.4, 0]} color="#fde047" intensity={2.5} distance={24} />
      </group>

      <GlowingCrystal position={[3.2, 0, -7.0]} color="#38bdf8" scale={1.1} lightIntensity={flashActive ? 2.2 : 0.2} />
      <FacetedRock position={[6.5, 1.4, -9]} scale={[2.5, 2.8, 2.2]} color="#334155" />
      <FloatingMotes count={45} color="#bae6fd" spread={14} />
    </group>
  );
}

/** 7. Yağmurlu Gece Şehri (X-Ray Map 1 — Truly opaque vault!) */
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
          {/* Warm tiny windows */}
          {[-1.2, 0, 1.2].map((wx, wi) =>
            [0.2, 0.4, 0.6, 0.8].map((ry, ri) => (
              <mesh key={`${wi}-${ri}`} position={[wx, -h / 2 + h * ry, w / 2 + 0.04]}>
                <planeGeometry args={[0.45, 0.55]} />
                <meshStandardMaterial
                  color={ri % 2 === 0 ? '#fde68a' : '#7dd3fc'}
                  emissive={ri % 2 === 0 ? '#f59e0b' : '#38bdf8'}
                  emissiveIntensity={1.4}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

      {/* Sealed metal vault: COMPLETELY OPAQUE until X-Ray is enabled! */}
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

/** 8. Gün Batımı Rüzgar Tepeleri (X-Ray Map 2 — Sealed windmill chamber!) */
function Map8SunsetHills({ xrayActive }: { xrayActive: boolean }) {
  const bladesRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z = clock.getElapsedTime() * 0.45;
    }
  });

  return (
    <group>
      <AtmosphericSky topColor="#4c1d4b" midColor="#c2410c" bottomColor="#fbbf24" />
      <fog attach="fog" args={['#b45309', 12, 52]} />
      <FacetedTerrain color="#65a30d" seed={8.4} amplitude={1.0} />

      {/* Glowing sunset orb */}
      <mesh position={[12, 9, -38]}>
        <sphereGeometry args={[5.5, 20, 20]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Windmill silhouette in background */}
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

      {/* Sealed stone chamber hiding the CMOS sensor until X-Ray */}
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

      {/* Bioluminescent coral arches */}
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
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.25;
    }
  });

  return (
    <group>
      <AtmosphericSky topColor="#02030f" midColor="#1b1042" bottomColor="#31105e" />
      <fog attach="fog" args={['#0b0820', 12, 56]} />
      <Stars radius={65} depth={35} count={1400} factor={4} fade />
      <FacetedTerrain color="#1a1233" seed={10.5} amplitude={0.5} />

      {/* Ringed planet */}
      <group position={[-8, 9.5, -24]}>
        <mesh>
          <icosahedronGeometry args={[3.8, 1]} />
          <meshStandardMaterial color="#a855f7" emissive="#6b21a8" emissiveIntensity={0.7} flatShading />
        </mesh>
        <mesh ref={ringRef} rotation={[1.15, 0.25, 0]}>
          <torusGeometry args={[5.8, 0.24, 8, 40]} />
          <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={0.8} flatShading />
        </mesh>
        <pointLight position={[2, 0, 4]} color="#e879f9" intensity={2.4} distance={30} />
      </group>

      <GlowingCrystal position={[-5, 0, -9]} color="#38bdf8" scale={1.2} />
      <GlowingCrystal position={[5, 0, -9]} color="#f472b6" scale={1.2} />
      <FloatingMotes count={80} color="#e9d5ff" spread={18} />
    </group>
  );
}

export function MapEnvironment({ orderIndex, isDarkMap, flashActive, xrayActive }: MapEnvironmentProps) {
  const ambientIntensity = isDarkMap ? (flashActive ? 1.15 : 0.16) : 0.65;
  const dirIntensity = isDarkMap ? (flashActive ? 1.5 : 0.2) : 1.05;

  return (
    <>
      <ambientLight intensity={ambientIntensity} color={isDarkMap ? '#c4b5fd' : '#e0f2fe'} />
      <directionalLight position={[12, 18, 10]} intensity={dirIntensity} castShadow color="#fef9c3" />
      <hemisphereLight args={['#a5b4fc', '#1e1b4b', isDarkMap ? 0.22 : 0.45]} />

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
