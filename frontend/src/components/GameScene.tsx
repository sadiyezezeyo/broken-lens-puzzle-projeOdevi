import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import type { CameraAbility, MapDto } from '../api/client';
import { checkPartInPhoto, type DetectionResult } from '../utils/photoDetection';
import { MapEnvironment } from './MapEnvironments';
import { CameraPartModel } from './CameraPartModels';
import { RepairTable } from './RepairTable';
import { playShutterSound, playTeleportSound } from '../utils/soundEffects';
import { getToonGradientMap } from '../utils/toonMaterials';

export interface TeleportNode {
  name: string;
  position: [number, number, number];
}

const MAP_NODES: Record<number, TeleportNode[]> = {
  1: [
    { name: 'Başlangıç Noktası', position: [0, 1.6, 5] },
    { name: 'Sağ Avlu', position: [4.5, 1.6, 2] },
    { name: 'Sol Avlu', position: [-4, 1.6, 1] },
  ],
  2: [
    { name: 'Kule Önü', position: [0, 1.6, 6] },
    { name: 'Uzak Teras', position: [4, 1.6, 4] },
  ],
  3: [
    { name: 'Mahzen Girişi', position: [0, 1.6, 5] },
    { name: 'Taş Sütun Yanı', position: [-3.5, 1.6, 1] },
  ],
  4: [
    { name: 'Lab Girişi', position: [0, 1.6, 5] },
    { name: 'Gözlem Kabini Önü', position: [3, 1.6, 1] },
  ],
  5: [
    { name: 'Gözlemevi Merkezi', position: [0, 1.6, 5] },
    { name: 'Yörünge Terası', position: [0, 2.0, 2] },
  ],
};

function GlowingTeleportNode({
  node,
  isCurrent,
  onSelect,
}: {
  node: TeleportNode;
  isCurrent: boolean;
  onSelect: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 3.2) * 0.14;
    if (ringRef.current) {
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (beamRef.current) {
      beamRef.current.rotation.y = t * 0.8;
    }
  });

  const color = isCurrent ? '#10b981' : '#38bdf8';

  return (
    <group
      position={[node.position[0], 0.08, node.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        if (!isCurrent) {
          playTeleportSound();
          onSelect();
        }
      }}
    >
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.52, 0.72, 28]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.9}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0.45}
        />
      </mesh>
      {!isCurrent && (
        <mesh ref={beamRef} position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.32, 0.44, 1.7, 16, 1, true]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.7}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

interface SceneContentProps {
  map: MapDto;
  activeAbility: CameraAbility;
  unlockedAbilities: CameraAbility[];
  currentNode: TeleportNode;
  onSelectNode: (node: TeleportNode) => void;
  onToggleAbility: (ability: CameraAbility) => void;
  captureSignal: number;
  onCaptured: (dataUrl: string, result: DetectionResult) => void;
}

function SceneContent({
  map,
  activeAbility,
  unlockedAbilities,
  currentNode,
  onSelectNode,
  onToggleAbility,
  captureSignal,
  onCaptured,
}: SceneContentProps) {
  const { camera, gl } = useThree();
  const targetRef = useRef<THREE.Group>(null);
  const occluderRefs = useRef<THREE.Object3D[]>([]);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const prevCaptureRef = useRef(captureSignal);

  useEffect(() => {
    camera.position.set(...currentNode.position);
  }, [currentNode, camera]);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = activeAbility === 2 ? 28 : 65;
      camera.updateProjectionMatrix();
    }
  }, [activeAbility, camera]);

  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.004;
      pitchRef.current = Math.max(-1.2, Math.min(1.2, pitchRef.current - dy * 0.004));
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  const part = map.cameraParts[0];
  const basePartPos: [number, number, number] = part
    ? [part.targetX, part.targetY, part.targetZ]
    : [0, 1.5, -5];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;

    if (targetRef.current) {
      targetRef.current.rotation.y = t * 0.65;
      // 5. Harita: Yörüngede hareket eden hedef (Pozlama / Zamanlama mekaniği)
      if (map.orderIndex === 5) {
        targetRef.current.position.set(
          Math.sin(t * 0.85) * 3.6,
          2.2 + Math.cos(t * 1.2) * 0.85,
          -6.5 + Math.cos(t * 0.85) * 1.4
        );
      } else {
        targetRef.current.position.set(...basePartPos);
      }
    }
  });

  useEffect(() => {
    if (captureSignal === 0 || captureSignal === prevCaptureRef.current) return;
    prevCaptureRef.current = captureSignal;
    playShutterSound();

    const requiredAbilityMet = activeAbility === map.requiredAbility || map.requiredAbility === 1;
    const result = checkPartInPhoto(camera, targetRef.current, occluderRefs.current, {
      requiredAbilityMet,
      requireCenterTiming: map.orderIndex === 5,
    });

    const dataUrl = gl.domElement.toDataURL('image/png');
    onCaptured(dataUrl, result);
  }, [captureSignal]);

  const isDarkMap = map.orderIndex === 3 && activeAbility !== 3;
  const isXRay = activeAbility === 4;
  const nodes = MAP_NODES[map.orderIndex] || MAP_NODES[1];

  const tablePos: [number, number, number] = [
    currentNode.position[0] + 1.85,
    0,
    currentNode.position[2] - 1.35,
  ];

  return (
    <>
      <ambientLight intensity={isDarkMap ? 0.015 : 0.72} />
      <directionalLight position={[6, 12, 6]} intensity={isDarkMap ? 0.02 : 1.15} />
      {activeAbility === 3 && (
        <pointLight
          position={[currentNode.position[0], currentNode.position[1] + 0.5, currentNode.position[2]]}
          intensity={32}
          distance={28}
          decay={1.4}
          color="#fef08a"
        />
      )}

      <MapEnvironment orderIndex={map.orderIndex} isDarkMap={isDarkMap} />

      <RepairTable
        position={tablePos}
        unlockedAbilities={unlockedAbilities}
        activeAbility={activeAbility}
        onToggleAbility={onToggleAbility}
      />

      {/* Engel: 4. Haritada cam/metal gözlem kabini, diğerlerinde cel-shaded duvar */}
      {map.orderIndex === 4 ? (
        <group
          ref={(el) => {
            if (el) occluderRefs.current = [el];
          }}
          position={[0, 1.5, -2]}
        >
          <mesh>
            <boxGeometry args={[3.4, 2.8, 0.45]} />
            <meshToonMaterial
              color="#0d9488"
              gradientMap={getToonGradientMap()}
              transparent
              opacity={isXRay ? 0.14 : 0.72}
            />
            <Outlines thickness={0.09} color="#09090b" />
          </mesh>
          {[-1.7, 0, 1.7].map((fx, i) => (
            <mesh key={i} position={[fx, 0, 0]}>
              <boxGeometry args={[0.14, 2.95, 0.56]} />
              <meshToonMaterial color="#334155" gradientMap={getToonGradientMap()} />
              <Outlines thickness={0.07} color="#09090b" />
            </mesh>
          ))}
          {[-1.4, 1.4].map((fy, i) => (
            <mesh key={i} position={[0, fy, 0]}>
              <boxGeometry args={[3.55, 0.14, 0.56]} />
              <meshToonMaterial color="#334155" gradientMap={getToonGradientMap()} />
              <Outlines thickness={0.07} color="#09090b" />
            </mesh>
          ))}
        </group>
      ) : (
        <mesh
          ref={(el) => {
            if (el) occluderRefs.current = [el];
          }}
          position={[0, 1.5, -2]}
        >
          <boxGeometry args={[3.5, 3, 0.55]} />
          <meshToonMaterial
            color="#64748b"
            gradientMap={getToonGradientMap()}
            transparent={isXRay}
            opacity={isXRay ? 0.18 : 1}
          />
          {!isXRay && <Outlines thickness={0.16} color="#09090b" />}
        </mesh>
      )}

      {/* Hedef 3D Kamera Parçası + Yumuşak Halo */}
      <group ref={targetRef} position={basePartPos}>
        <CameraPartModel
          ability={(map.orderIndex as CameraAbility) || 1}
          dimmed={isDarkMap}
          scale={1.15}
        />
        {!isDarkMap && (
          <mesh>
            <sphereGeometry args={[0.85, 16, 16]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0.16}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {nodes.map((node) => (
        <GlowingTeleportNode
          key={node.name}
          node={node}
          isCurrent={node.name === currentNode.name}
          onSelect={() => onSelectNode(node)}
        />
      ))}
    </>
  );
}

interface GameSceneProps {
  map: MapDto;
  activeAbility: CameraAbility;
  unlockedAbilities: CameraAbility[];
  currentNode: TeleportNode;
  onSelectNode: (node: TeleportNode) => void;
  onToggleAbility: (ability: CameraAbility) => void;
  captureSignal: number;
  onCaptured: (dataUrl: string, result: DetectionResult) => void;
}

export function GameScene(props: GameSceneProps) {
  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        gl={{ preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
        camera={{ position: props.currentNode.position, fov: 65 }}
        className="h-full w-full"
      >
        <SceneContent {...props} />
      </Canvas>
      {/* Çizgi Roman Panel Çerçevesi & Hafif Mürekkep Vinyeti */}
      <div className="pointer-events-none absolute inset-2 z-10 rounded-lg border-4 border-black shadow-[inset_0_0_52px_rgba(0,0,0,0.38)]" />
    </div>
  );
}

export { MAP_NODES };
