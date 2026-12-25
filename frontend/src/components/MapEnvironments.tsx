import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Stars, Cloud, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradientMap } from '../utils/toonMaterials';

interface MapEnvironmentProps {
  orderIndex: number;
  isDarkMap: boolean;
}

/** Yumuşak dikey geçişli canlı çizgi roman gökyüzü kubbesi */
function GradientSkyDome({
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
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          vec3 col = mix(uBottom, uMid, smoothstep(-0.15, 0.25, h));
          col = mix(col, uTop, smoothstep(0.25, 0.85, h));

          // Üst gökyüzünde belirginleşen çizgi roman Ben-Day halftone nokta dokusu
          vec2 grid = fract(gl_FragCoord.xy / 9.0) - 0.5;
          float dotMask = step(length(grid), 0.22 * smoothstep(0.1, 0.85, h));
          col = mix(col, col * 0.82, dotMask * 0.55);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [topColor, midColor, bottomColor]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[78, 24, 16]} />
    </mesh>
  );
}

/** Engebeli cel-shaded arazi */
function UnevenTerrain({
  color,
  amplitude = 1.8,
}: {
  color: string;
  amplitude?: number;
}) {
  const gradientMap = getToonGradientMap();
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(76, 76, 44, 44);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const dist = Math.hypot(x, y);
      const blend = THREE.MathUtils.smoothstep(dist, 6.5, 18);
      const h =
        (Math.sin(x * 0.22) * Math.cos(y * 0.2) * 0.65 +
          Math.sin(x * 0.45 + y * 0.35) * 0.35) *
        amplitude *
        blend;
      pos.setZ(i, Math.max(-0.3, h));
    }
    geo.computeVertexNormals();
    return geo;
  }, [amplitude]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <meshToonMaterial color={color} gradientMap={gradientMap} />
    </mesh>
  );
}

function SoftHalo({
  position,
  color,
  radius = 2.5,
  opacity = 0.25,
}: {
  position: [number, number, number];
  color: string;
  radius?: number;
  opacity?: number;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 16, 16]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/** 1. Harita: Canlı Çizgi Roman Orman & Irmak */
function RiverMountainEnv() {
  const gradientMap = getToonGradientMap();
  const riverRef = useRef<THREE.Mesh>(null);
  const treesRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (riverRef.current) {
      riverRef.current.position.z = -4 + Math.sin(t * 1.4) * 0.22;
    }
    if (treesRef.current) {
      treesRef.current.children.forEach((child, i) => {
        child.rotation.z = Math.sin(t * 1.1 + i * 0.7) * 0.025;
      });
    }
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((c, i) => {
        c.position.x = ((c.position.x + 0.008 * (i % 2 === 0 ? 1 : 0.7) + 28) % 56) - 28;
      });
    }
  });

  const treeClusters: [number, number, number, number][] = [
    [-7.5, 0.2, -5, 1.1], [-9.5, 0.3, -2, 0.85], [-6.8, 0.1, 1.5, 1.25],
    [-10, 0.4, 5, 0.95], [-6.2, 0.1, 7, 1.0],
    [7.2, 0.2, -7, 1.2], [9.5, 0.3, -3.5, 0.9], [8.5, 0.2, 2, 1.15],
    [6.8, 0.1, 6, 0.85], [11, 0.4, 4.5, 1.05],
  ];

  const mountainSilhouettes: [number, number, number, number, string][] = [
    [-18, 4, -28, 10, '#64748b'],
    [-6, 5.5, -32, 13, '#475569'],
    [8, 4.8, -30, 11, '#64748b'],
    [20, 3.8, -26, 9, '#94a3b8'],
  ];

  return (
    <>
      <GradientSkyDome topColor="#0284c7" midColor="#38bdf8" bottomColor="#fef08a" />
      <fog attach="fog" args={['#bae6fd', 20, 56]} />
      <Sky sunPosition={[14, 18, 10]} turbidity={1.5} rayleigh={1.0} />

      <group ref={cloudsRef}>
        <group position={[-12, 12, -18]}>
          <Cloud opacity={0.65} speed={0.2} segments={8} bounds={[5, 1.2, 1.5]} />
        </group>
        <group position={[10, 14, -22]}>
          <Cloud opacity={0.6} speed={0.15} segments={8} bounds={[6, 1.4, 1.8]} />
        </group>
      </group>

      <UnevenTerrain color="#4ade80" amplitude={2.2} />

      {mountainSilhouettes.map(([x, y, z, r, col], i) => (
        <mesh key={i} position={[x, y, z]}>
          <coneGeometry args={[r, r * 1.35, 6]} />
          <meshToonMaterial color={col} gradientMap={gradientMap} />
          <Outlines thickness={0.25} color="#09090b" />
        </mesh>
      ))}

      <mesh ref={riverRef} rotation={[-Math.PI / 2, 0, 0.14]} position={[0, 0.04, -4]}>
        <planeGeometry args={[4.6, 54]} />
        <meshToonMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.2} gradientMap={gradientMap} />
      </mesh>

      {/* Çini Kontürlü Ahşap Kalaslı Köprü */}
      <group position={[0, 0.22, 2]}>
        {Array.from({ length: 10 }).map((_, idx) => (
          <mesh key={idx} position={[-2.45 + idx * 0.54, 0, 0]}>
            <boxGeometry args={[0.46, 0.14, 2.3]} />
            <meshToonMaterial color={idx % 2 === 0 ? '#b45309' : '#92400e'} gradientMap={gradientMap} />
            <Outlines thickness={0.06} color="#09090b" />
          </mesh>
        ))}
        <mesh position={[-2.7, -0.1, 0]}>
          <boxGeometry args={[0.7, 0.5, 2.5]} />
          <meshToonMaterial color="#64748b" gradientMap={gradientMap} />
          <Outlines thickness={0.08} color="#09090b" />
        </mesh>
        <mesh position={[2.7, -0.1, 0]}>
          <boxGeometry args={[0.7, 0.5, 2.5]} />
          <meshToonMaterial color="#64748b" gradientMap={gradientMap} />
          <Outlines thickness={0.08} color="#09090b" />
        </mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((px, idx) => (
          <group key={idx}>
            <mesh position={[px, 0.45, 1.0]}>
              <cylinderGeometry args={[0.07, 0.08, 0.8, 6]} />
              <meshToonMaterial color="#78350f" gradientMap={gradientMap} />
              <Outlines thickness={0.06} color="#09090b" />
            </mesh>
            <mesh position={[px, 0.45, -1.0]}>
              <cylinderGeometry args={[0.07, 0.08, 0.8, 6]} />
              <meshToonMaterial color="#78350f" gradientMap={gradientMap} />
              <Outlines thickness={0.06} color="#09090b" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.72, 1.0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 4.9, 6]} />
          <meshToonMaterial color="#f59e0b" gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0, 0.72, -1.0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 4.9, 6]} />
          <meshToonMaterial color="#f59e0b" gradientMap={gradientMap} />
        </mesh>
      </group>

      {/* Çini Kontürlü Çok Katmanlı Ağaçlar */}
      <group ref={treesRef}>
        {treeClusters.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.16, 0.25, 1.6, 7]} />
              <meshToonMaterial color="#92400e" gradientMap={gradientMap} />
              <Outlines thickness={0.08} color="#09090b" />
            </mesh>
            <mesh position={[0, 1.85, 0]}>
              <dodecahedronGeometry args={[0.95, 1]} />
              <meshToonMaterial color="#16a34a" gradientMap={gradientMap} />
              <Outlines thickness={0.16} color="#09090b" />
            </mesh>
            <mesh position={[-0.38, 2.25, 0.2]}>
              <dodecahedronGeometry args={[0.7, 1]} />
              <meshToonMaterial color="#22c55e" gradientMap={gradientMap} />
              <Outlines thickness={0.15} color="#09090b" />
            </mesh>
            <mesh position={[0.35, 2.45, -0.15]}>
              <dodecahedronGeometry args={[0.68, 1]} />
              <meshToonMaterial color="#4ade80" gradientMap={gradientMap} />
              <Outlines thickness={0.15} color="#09090b" />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

/** 2. Harita: Canlı Gün Batımı Çayırlığı */
function SunsetMeadowEnv() {
  const gradientMap = getToonGradientMap();
  const foliageRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (foliageRef.current) {
      foliageRef.current.children.forEach((child, i) => {
        child.rotation.z = Math.sin(t * 2.0 + i * 0.5) * 0.09;
      });
    }
  });

  const flowerCoords: [number, number, string][] = [
    [-4.2, 3, '#f43f5e'], [-2.5, -1, '#fbbf24'], [3.5, 2.5, '#ec4899'],
    [5.2, -3, '#f97316'], [-6, -5, '#fb7185'], [2.2, 6, '#facc15'],
    [-5, 6, '#e879f9'], [6.5, 0, '#fbbf24'],
  ];

  const grassCoords: [number, number][] = [
    [-3, 2], [-1.5, 4], [2.5, 1.5], [4, -1.5], [-5.5, -2], [1.8, 5],
  ];

  return (
    <>
      <GradientSkyDome topColor="#6d28d9" midColor="#f43f5e" bottomColor="#fb923c" />
      <fog attach="fog" args={['#fda4af', 18, 52]} />

      <mesh position={[0, 3.8, -36]}>
        <sphereGeometry args={[4.2, 24, 24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <SoftHalo position={[0, 3.8, -36]} color="#fb923c" radius={8.5} opacity={0.35} />
      <SoftHalo position={[0, 3.8, -36]} color="#ec4899" radius={13} opacity={0.18} />

      <UnevenTerrain color="#84cc16" amplitude={2.4} />

      <group position={[0, 0, -14]}>
        <mesh position={[0, 3.5, 0]}>
          <boxGeometry args={[2.2, 7, 2.2]} />
          <meshToonMaterial color="#9a3412" gradientMap={gradientMap} />
          <Outlines thickness={0.18} color="#09090b" />
        </mesh>
        <mesh position={[0, 7.8, 0]}>
          <coneGeometry args={[1.9, 2.2, 4]} />
          <meshToonMaterial color="#431407" gradientMap={gradientMap} />
          <Outlines thickness={0.18} color="#09090b" />
        </mesh>
      </group>

      <group ref={foliageRef}>
        {flowerCoords.map(([x, z, color], i) => (
          <group key={`f-${i}`} position={[x, 0, z]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.5, 5]} />
              <meshToonMaterial color="#15803d" gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <dodecahedronGeometry args={[0.2, 0]} />
              <meshToonMaterial color={color} emissive={color} emissiveIntensity={0.25} gradientMap={gradientMap} />
              <Outlines thickness={0.06} color="#09090b" />
            </mesh>
          </group>
        ))}
        {grassCoords.map(([x, z], i) => (
          <group key={`g-${i}`} position={[x, 0, z]}>
            <mesh position={[-0.08, 0.28, 0]} rotation={[0, 0, 0.12]}>
              <coneGeometry args={[0.05, 0.6, 4]} />
              <meshToonMaterial color="#4d7c0f" gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0.08, 0.24, 0.05]} rotation={[0, 0, -0.15]}>
              <coneGeometry args={[0.045, 0.5, 4]} />
              <meshToonMaterial color="#65a30d" gradientMap={gradientMap} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

/** 3. Harita: Karanlık Gece & Şehir (Parlayan Şehir Işıkları ve Çini Kontürler) */
function NightCityEnv({ isDarkMap }: { isDarkMap: boolean }) {
  const gradientMap = getToonGradientMap();
  const windowMeshRef = useRef<THREE.InstancedMesh>(null);

  const skyline: [number, number, number, number, number][] = useMemo(
    () => [
      [-14, 5, -18, 2.8, 10],
      [-10.5, 7, -20, 3.2, 14],
      [-7, 4.5, -15, 2.6, 9],
      [-3.5, 8.5, -22, 3.4, 17],
      [1, 6, -21, 3.0, 12],
      [5.5, 7.5, -18, 3.2, 15],
      [9.5, 5, -16, 2.7, 10],
      [13.5, 6.5, -19, 3.0, 13],
      [-13, 4, -7, 2.4, 8],
      [12, 4.5, -6, 2.6, 9],
    ],
    []
  );

  const windowPositions = useMemo(() => {
    const items: { pos: [number, number, number]; color: string }[] = [];
    const palette = ['#fde047', '#fb923c', '#38bdf8', '#fef08a'];
    skyline.forEach(([bx, by, bz, bw, bh], bIdx) => {
      const rows = Math.floor(bh * 1.1);
      const cols = 4;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c + bIdx) % 3 === 0) continue;
          items.push({
            pos: [bx - bw * 0.32 + c * (bw * 0.21), by - bh * 0.42 + r * 0.72, bz + bw / 2 + 0.03],
            color: palette[(r * 3 + c + bIdx) % palette.length],
          });
        }
      }
    });
    return items;
  }, [skyline]);

  useLayoutEffect(() => {
    if (!windowMeshRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    windowPositions.forEach((w, i) => {
      dummy.position.set(...w.pos);
      dummy.updateMatrix();
      windowMeshRef.current!.setMatrixAt(i, dummy.matrix);
      color.set(w.color).multiplyScalar(isDarkMap ? 0.45 : 1.0);
      windowMeshRef.current!.setColorAt(i, color);
    });
    windowMeshRef.current.instanceMatrix.needsUpdate = true;
    if (windowMeshRef.current.instanceColor) {
      windowMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [windowPositions, isDarkMap]);

  return (
    <>
      <GradientSkyDome topColor="#020617" midColor="#0f172a" bottomColor="#312e81" />
      <fog attach="fog" args={['#020617', isDarkMap ? 5 : 13, isDarkMap ? 17 : 44]} />
      <Stars radius={55} depth={30} count={1100} factor={3} saturation={0.4} fade />

      <UnevenTerrain color="#0f172a" amplitude={0.8} />

      {skyline.map(([x, y, z, w, h], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, h, w]} />
          <meshToonMaterial color="#1e293b" gradientMap={gradientMap} />
          <Outlines thickness={0.2} color="#000000" />
        </mesh>
      ))}

      <instancedMesh ref={windowMeshRef} args={[undefined, undefined, windowPositions.length]}>
        <planeGeometry args={[0.28, 0.36]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <SoftHalo position={[-7, 6, -15]} color="#38bdf8" radius={4.5} opacity={isDarkMap ? 0.1 : 0.22} />
      <SoftHalo position={[5.5, 8, -18]} color="#facc15" radius={5} opacity={isDarkMap ? 0.1 : 0.22} />
    </>
  );
}

/** 4. Harita: Canlı Turkuaz Sahil & Deniz Feneri */
function BeachCoastEnv() {
  const gradientMap = getToonGradientMap();
  const seaRef = useRef<THREE.Mesh>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const waveOffset = Math.cos(t * 1.5) * 0.45;
    if (seaRef.current) {
      seaRef.current.position.y = 0.08 + Math.sin(t * 2) * 0.05;
      seaRef.current.position.z = -14 + waveOffset;
    }
    if (foamRef.current) {
      foamRef.current.position.z = -1.5 + waveOffset * 1.1;
      const mat = foamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.55 + Math.sin(t * 1.5) * 0.2;
    }
    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshToonMaterial;
      mat.emissiveIntensity = 0.9 + Math.sin(t * 3.5) * 0.5;
    }
  });

  const palms: [number, number, number][] = [
    [-7.5, 0.1, 2],
    [8.2, 0.1, 3.5],
    [-9.5, 0.2, -2.5],
  ];

  return (
    <>
      <GradientSkyDome topColor="#0284c7" midColor="#22d3ee" bottomColor="#fef08a" />
      <fog attach="fog" args={['#a5f3fc', 18, 52]} />
      <Sky sunPosition={[12, 14, -12]} turbidity={1.4} rayleigh={0.8} />

      <UnevenTerrain color="#fde047" amplitude={1.6} />

      <mesh ref={seaRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, -14]}>
        <planeGeometry args={[76, 30]} />
        <meshToonMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.18} gradientMap={gradientMap} />
      </mesh>

      <mesh ref={foamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, -1.5]}>
        <planeGeometry args={[76, 1.1]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.65} />
      </mesh>

      {[
        [-7, 0.6, -4, 1.5],
        [7.5, 0.8, -5, 1.9],
        [-9.2, 0.5, 3, 1.2],
        [8.5, 0.7, 4.5, 1.4],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]}>
          <dodecahedronGeometry args={[s, 1]} />
          <meshToonMaterial color="#78716c" gradientMap={gradientMap} />
          <Outlines thickness={0.15} color="#09090b" />
        </mesh>
      ))}

      {palms.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 1.6, 0]} rotation={[0, 0, i % 2 === 0 ? 0.1 : -0.1]}>
            <cylinderGeometry args={[0.11, 0.22, 3.2, 7]} />
            <meshToonMaterial color="#b45309" gradientMap={gradientMap} />
            <Outlines thickness={0.03} color="#09090b" />
          </mesh>
          {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, fIdx) => (
            <group key={fIdx} position={[0, 3.15, 0]} rotation={[0, ang, 0]}>
              <mesh position={[0.7, -0.05, 0]} rotation={[0, 0, -0.35]}>
                <boxGeometry args={[1.45, 0.05, 0.34]} />
                <meshToonMaterial color="#16a34a" gradientMap={gradientMap} />
                <Outlines thickness={0.06} color="#09090b" />
              </mesh>
              <mesh position={[1.45, -0.38, 0]} rotation={[0, 0, -0.75]}>
                <boxGeometry args={[0.85, 0.04, 0.22]} />
                <meshToonMaterial color="#22c55e" gradientMap={gradientMap} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <group position={[-13, 0, -20]}>
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.6, 1.0, 7, 12]} />
          <meshToonMaterial color="#f8fafc" gradientMap={gradientMap} />
          <Outlines thickness={0.16} color="#09090b" />
        </mesh>
        <mesh position={[0, 4.2, 0]}>
          <cylinderGeometry args={[0.72, 0.78, 1.4, 12]} />
          <meshToonMaterial color="#ef4444" gradientMap={gradientMap} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 7.3, 0]}>
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshToonMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.2} gradientMap={gradientMap} />
        </mesh>
        <SoftHalo position={[0, 7.3, 0]} color="#fde047" radius={2.8} opacity={0.38} />
      </group>
    </>
  );
}

/** 5. Harita: Canlı Çizgi Roman Galaksi & Uzay */
function GalaxySpaceEnv() {
  const gradientMap = getToonGradientMap();
  const planet1Ref = useRef<THREE.Group>(null);
  const planet2Ref = useRef<THREE.Mesh>(null);
  const asteroidsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (planet1Ref.current) {
      planet1Ref.current.rotation.y = t * 0.3;
    }
    if (planet2Ref.current) {
      planet2Ref.current.rotation.y = -t * 0.25;
      planet2Ref.current.position.y = 5.5 + Math.sin(t * 0.7) * 0.45;
    }
    if (asteroidsRef.current) {
      asteroidsRef.current.children.forEach((rock, i) => {
        rock.rotation.x = t * (0.2 + i * 0.05);
        rock.rotation.y = t * (0.3 + i * 0.04);
      });
    }
  });

  const asteroids: [number, number, number, number][] = [
    [-6, 3.2, -10, 0.35],
    [6.5, 4.0, -11, 0.42],
    [-8, 1.8, -5, 0.28],
    [8, 2.5, -4, 0.32],
    [0, 6.8, -15, 0.45],
  ];

  return (
    <>
      <GradientSkyDome topColor="#09001f" midColor="#311068" bottomColor="#6b21a8" />
      <fog attach="fog" args={['#2e1065', 18, 56]} />
      <Stars radius={65} depth={40} count={2000} factor={4.5} saturation={0.95} fade />

      <UnevenTerrain color="#1e1b4b" amplitude={1.5} />

      <SoftHalo position={[-14, 9, -28]} color="#c084fc" radius={9} opacity={0.24} />
      <SoftHalo position={[15, 7, -26]} color="#22d3ee" radius={8} opacity={0.22} />
      <SoftHalo position={[0, 12, -32]} color="#f472b6" radius={10} opacity={0.16} />

      <group ref={planet1Ref} position={[-11, 6.5, -18]}>
        <mesh>
          <sphereGeometry args={[2.3, 22, 22]} />
          <meshToonMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.35} gradientMap={gradientMap} />
          <Outlines thickness={0.22} color="#09090b" />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[3.6, 0.24, 10, 36]} />
          <meshToonMaterial color="#f472b6" emissive="#db2777" emissiveIntensity={0.45} gradientMap={gradientMap} />
          <Outlines thickness={0.15} color="#09090b" />
        </mesh>
        <SoftHalo position={[0, 0, 0]} color="#c084fc" radius={4.5} opacity={0.16} />
      </group>

      <mesh ref={planet2Ref} position={[12, 5.5, -19]}>
        <sphereGeometry args={[1.7, 20, 20]} />
        <meshToonMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} gradientMap={gradientMap} />
        <Outlines thickness={0.2} color="#09090b" />
      </mesh>

      <group ref={asteroidsRef}>
        {asteroids.map(([x, y, z, s], i) => (
          <mesh key={i} position={[x, y, z]}>
            <dodecahedronGeometry args={[s, 0]} />
            <meshToonMaterial color="#94a3b8" gradientMap={gradientMap} />
            <Outlines thickness={0.03} color="#09090b" />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function MapEnvironment({ orderIndex, isDarkMap }: MapEnvironmentProps) {
  switch (orderIndex) {
    case 1:
      return <RiverMountainEnv />;
    case 2:
      return <SunsetMeadowEnv />;
    case 3:
      return <NightCityEnv isDarkMap={isDarkMap} />;
    case 4:
      return <BeachCoastEnv />;
    case 5:
      return <GalaxySpaceEnv />;
    default:
      return <RiverMountainEnv />;
  }
}
