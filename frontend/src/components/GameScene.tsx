import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraAbility, MapDto } from '../api/client';
import { checkPartInPhoto, type DetectionResult } from '../utils/photoDetection';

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
    { name: 'Cam Bölme Önü', position: [3, 1.6, 1] },
  ],
  5: [
    { name: 'Galeri Merkezi', position: [0, 1.6, 5] },
    { name: 'Anamorfik Bakış Noktası', position: [0, 2.0, 2] },
  ],
};

interface SceneContentProps {
  map: MapDto;
  activeAbility: CameraAbility;
  currentNode: TeleportNode;
  onSelectNode: (node: TeleportNode) => void;
  captureSignal: number;
  onCaptured: (dataUrl: string, result: DetectionResult) => void;
}

function SceneContent({
  map,
  activeAbility,
  currentNode,
  onSelectNode,
  captureSignal,
  onCaptured,
}: SceneContentProps) {
  const { camera, gl } = useThree();
  const targetRef = useRef<THREE.Mesh>(null);
  const occluderRefs = useRef<THREE.Object3D[]>([]);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  // Teleport camera to selected node (NO WASD)
  useEffect(() => {
    camera.position.set(...currentNode.position);
  }, [currentNode, camera]);

  // Zoom ability adjusts FOV
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = activeAbility === 2 ? 28 : 65;
      camera.updateProjectionMatrix();
    }
  }, [activeAbility, camera]);

  // Mouse & Touch single-finger drag look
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
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  useFrame(() => {
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
  });

  // Handle photo capture
  useEffect(() => {
    if (captureSignal === 0) return;
    const requiredAbilityMet = activeAbility === map.requiredAbility || map.requiredAbility === 1;
    const anamorphicAligned =
      map.orderIndex !== 5 || currentNode.name === 'Anamorfik Bakış Noktası';

    const result = checkPartInPhoto(camera, targetRef.current, occluderRefs.current, {
      requiredAbilityMet,
      anamorphicAligned,
    });

    const dataUrl = gl.domElement.toDataURL('image/png');
    onCaptured(dataUrl, result);
  }, [captureSignal]);

  const part = map.cameraParts[0];
  const partPos: [number, number, number] = part
    ? [part.targetX, part.targetY, part.targetZ]
    : [0, 1.5, -5];

  const isDarkMap = map.orderIndex === 3 && activeAbility !== 3;
  const isXRay = activeAbility === 4;
  const nodes = MAP_NODES[map.orderIndex] || MAP_NODES[1];

  return (
    <>
      <ambientLight intensity={isDarkMap ? 0.05 : 0.7} />
      <directionalLight position={[5, 10, 5]} intensity={isDarkMap ? 0.1 : 1.2} />
      {activeAbility === 3 && (
        <pointLight position={camera.position.toArray()} intensity={8} distance={20} color="#fef08a" />
      )}

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#18181b" />
      </mesh>
      <gridHelper args={[40, 20, '#3f3f46', '#27272a']} />

      {/* Occluder Wall / Box */}
      <mesh
        ref={(el) => {
          if (el) occluderRefs.current = [el];
        }}
        position={[0, 1.5, -2]}
      >
        <boxGeometry args={[3.5, 3, 0.5]} />
        <meshStandardMaterial
          color="#3f3f46"
          transparent={isXRay}
          opacity={isXRay ? 0.2 : 1}
        />
      </mesh>

      {/* Target Camera Part */}
      <mesh ref={targetRef} position={partPos}>
        <torusKnotGeometry args={[0.45, 0.14, 64, 16]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={isDarkMap ? 0 : 0.6}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Teleport Nodes */}
      {nodes.map((node) => {
        const isCurrent = node.name === currentNode.name;
        return (
          <mesh
            key={node.name}
            position={[node.position[0], 0.15, node.position[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectNode(node);
            }}
          >
            <cylinderGeometry args={[0.55, 0.55, 0.12, 24]} />
            <meshStandardMaterial
              color={isCurrent ? '#10b981' : '#38bdf8'}
              emissive={isCurrent ? '#059669' : '#0284c7'}
              emissiveIntensity={0.6}
            />
          </mesh>
        );
      })}
    </>
  );
}

interface GameSceneProps {
  map: MapDto;
  activeAbility: CameraAbility;
  currentNode: TeleportNode;
  onSelectNode: (node: TeleportNode) => void;
  captureSignal: number;
  onCaptured: (dataUrl: string, result: DetectionResult) => void;
}

export function GameScene(props: GameSceneProps) {
  return (
    <Canvas
      gl={{ preserveDrawingBuffer: true }}
      camera={{ position: props.currentNode.position, fov: 65 }}
      className="h-full w-full"
    >
      <SceneContent {...props} />
    </Canvas>
  );
}

export { MAP_NODES };
