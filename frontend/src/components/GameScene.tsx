import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { CameraAbility, CollectibleItemDto, MapDto } from '../api/client';
import { checkPartInPhoto, type DetectionResult } from '../utils/photoDetection';
import { MapEnvironment } from './MapEnvironments';
import { CameraPartModel } from './CameraPartModels';
import { RepairTable } from './RepairTable';
import { HeldPolaroidCamera } from './HeldPolaroidCamera';
import { CollectibleModel } from './CollectibleModel';
import { playFootstepSound, playShutterSound, playTeleportSound, updateWaterAmbience } from '../utils/soundEffects';

export interface TeleportNode {
  name: string;
  position: [number, number, number];
}

const DEFAULT_NODES: TeleportNode[] = [
  { name: 'Başlangıç Noktası', position: [0, 1.6, 5] },
  { name: 'Sağ Patika', position: [4.2, 1.6, 2] },
  { name: 'Sol Patika', position: [-4.2, 1.6, 1.5] },
];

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
    const pulse = 1 + Math.sin(t * 3.0) * 0.12;
    if (ringRef.current) ringRef.current.scale.set(pulse, pulse, 1);
    if (beamRef.current) beamRef.current.rotation.y = t * 0.7;
  });

  const color = isCurrent ? '#34d399' : '#38bdf8';

  return (
    <group
      position={[node.position[0], 0.06, node.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        if (!isCurrent) {
          playTeleportSound();
          onSelect();
        }
      }}
    >
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.65, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} side={THREE.DoubleSide} />
      </mesh>
      {!isCurrent && (
        <mesh ref={beamRef} position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.35, 0.48, 1.3, 14, 1, true]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            depthWrite={false}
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
  completedAbilities: CameraAbility[];
  currentNodeIndex: number;
  onNodeChange: (idx: number, nodeName: string) => void;
  onToggleAbility: (ability: CameraAbility) => void;
  captureTrigger: number;
  onPhotoCaptured: (dataUrl: string, detection: DetectionResult, nodeName: string) => void;
  fov: number;
  joystickInput: { x: number; y: number };
  collectible: CollectibleItemDto | null;
  onCollectItem: (item: CollectibleItemDto) => void;
}

function SceneContent({
  map,
  activeAbility,
  unlockedAbilities,
  currentNodeIndex,
  onNodeChange,
  onToggleAbility,
  captureTrigger,
  onPhotoCaptured,
  fov,
  joystickInput,
  collectible,
  onCollectItem,
}: SceneContentProps) {
  const { camera, scene, gl } = useThree();
  const targetRef = useRef<THREE.Group>(null);
  const lastCaptureRef = useRef(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef<Record<string, boolean>>({});

  const nodes = DEFAULT_NODES;
  const activeNode = nodes[currentNodeIndex] ?? nodes[0];
  const part = map.cameraParts[0];

  // Teleport when node changes
  useEffect(() => {
    camera.position.set(activeNode.position[0], activeNode.position[1], activeNode.position[2]);
  }, [activeNode, camera]);

  // Apply Zoom + User FOV setting
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = activeAbility === 2 ? Math.max(24, fov - 38) : fov;
    persp.updateProjectionMatrix();
  }, [activeAbility, fov, camera]);

  // Keyboard WASD + Look drag controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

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
      yawRef.current -= dx * 0.0042;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current - dy * 0.0042, -1.05, 1.05);
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  // Movement + Target animation
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());

  useFrame(({ clock }, delta) => {
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;

    // WASD + Mobile Joystick movement
    const keys = keysRef.current;
    let moveForward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    let moveRight = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

    if (Math.abs(joystickInput.x) > 0.08 || Math.abs(joystickInput.y) > 0.08) {
      moveRight += joystickInput.x;
      moveForward += -joystickInput.y;
    }

    const movingNow = Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05;
    if (movingNow !== isMoving) setIsMoving(movingNow);

    if (movingNow) {
      playFootstepSound();
      const speed = 4.6 * delta;
      forwardVec.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current)).normalize();
      rightVec.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current)).normalize();

      camera.position.addScaledVector(forwardVec.current, moveForward * speed);
      camera.position.addScaledVector(rightVec.current, moveRight * speed);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -9.5, 9.5);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.5, 9.5);
      camera.position.y = 1.6;
    }

    // Distance-based water ambience for lake/river/coast maps
    const waterCoords: Record<number, [number, number]> = {
      1: [0, -5.5],
      2: [0, -4.0],
      3: [0, -7.0],
      4: [0, -6.0],
      6: [0, -12.0],
      9: [0, -6.0],
    };
    const wc = waterCoords[map.orderIndex];
    if (wc) {
      const dist = Math.hypot(camera.position.x - wc[0], camera.position.z - wc[1]);
      updateWaterAmbience(dist);
    } else {
      updateWaterAmbience(null);
    }

    // Target animation for Exposure/Timing maps (9 & 10)
    if (targetRef.current && part) {
      const t = clock.getElapsedTime();
      if (map.orderIndex === 9 || map.orderIndex === 10) {
        targetRef.current.position.x = part.targetX + Math.sin(t * 1.1) * 3.0;
        targetRef.current.position.y = part.targetY + Math.cos(t * 1.6) * 0.45;
      }
      targetRef.current.rotation.y = t * 0.7;
    }
  });

  // Stop water ambience when leaving scene
  useEffect(() => {
    return () => updateWaterAmbience(null);
  }, []);

  // Capture photo
  useEffect(() => {
    if (captureTrigger === 0 || captureTrigger === lastCaptureRef.current) return;
    lastCaptureRef.current = captureTrigger;

    playShutterSound();
    setIsCapturing(true);
    const timer = setTimeout(() => setIsCapturing(false), 450);

    gl.render(scene, camera);
    const dataUrl = gl.domElement.toDataURL('image/png');

    // Collect hidden collectible from ANY angle if framed inside the camera view
    if (collectible && !collectible.isFound) {
      const cVec = new THREE.Vector3(collectible.posX, collectible.posY, collectible.posZ);
      cVec.project(camera);
      if (cVec.z > 0 && cVec.z < 1 && Math.abs(cVec.x) < 0.72 && Math.abs(cVec.y) < 0.72) {
        onCollectItem(collectible);
      }
    }

    if (!targetRef.current) {
      onPhotoCaptured(dataUrl, { detected: false, reason: 'Sahne hedefi hazır değil.' }, activeNode.name);
      return () => clearTimeout(timer);
    }

    const result = checkPartInPhoto(
      camera,
      targetRef.current,
      [],
      {
        requiredAbilityMet: activeAbility === map.requiredAbility,
        requireCenterTiming: map.orderIndex === 9 || map.orderIndex === 10,
      },
    );

    onPhotoCaptured(dataUrl, result, activeNode.name);
    return () => clearTimeout(timer);
  }, [captureTrigger, activeAbility, activeNode.name, camera, collectible, gl, map.requiredAbility, onCollectItem, onPhotoCaptured, scene]);

  const isDarkMap = map.orderIndex === 5 || map.orderIndex === 6;
  const isXrayMap = map.orderIndex === 7 || map.orderIndex === 8;
  const flashActive = activeAbility === 3;
  const xrayActive = activeAbility === 4;

  // Hide X-Ray target completely when X-Ray is off
  const showPartMesh = !isXrayMap || xrayActive;

  return (
    <>
      <MapEnvironment
        orderIndex={map.orderIndex}
        isDarkMap={isDarkMap}
        flashActive={flashActive}
        xrayActive={xrayActive}
      />

      {flashActive && (
        <pointLight
          position={[camera.position.x, camera.position.y + 0.5, camera.position.z]}
          intensity={14}
          distance={32}
          color="#fffbeb"
        />
      )}

      {/* Teleport nodes */}
      {nodes.map((node, idx) => (
        <GlowingTeleportNode
          key={node.name}
          node={node}
          isCurrent={idx === currentNodeIndex}
          onSelect={() => onNodeChange(idx, node.name)}
        />
      ))}

      {/* Nearby 3D Repair Table */}
      <RepairTable
        position={[activeNode.position[0] + 1.9, 0, activeNode.position[2] - 1.5]}
        unlockedAbilities={unlockedAbilities}
        activeAbility={activeAbility}
        onToggleAbility={onToggleAbility}
      />

      {/* Hidden Collectible Prop */}
      {collectible && <CollectibleModel item={collectible} onCollect={onCollectItem} />}

      {/* Target Camera Part */}
      {part && (
        <group
          ref={targetRef}
          name="camera-part-target"
          position={[part.targetX, part.targetY, part.targetZ]}
          visible={showPartMesh}
        >
          <CameraPartModel ability={map.requiredAbility} scale={1.15} />
        </group>
      )}

      {/* Held First-Person Polaroid Camera */}
      <HeldPolaroidCamera isMoving={isMoving} isCapturing={isCapturing} flashActive={flashActive} />

      <EffectComposer>
        <Bloom intensity={1.15} luminanceThreshold={0.72} luminanceSmoothing={0.45} mipmapBlur />
      </EffectComposer>
    </>
  );
}

interface GameSceneProps {
  map: MapDto;
  activeAbility: CameraAbility;
  unlockedAbilities: CameraAbility[];
  completedAbilities: CameraAbility[];
  currentNodeIndex: number;
  onNodeChange: (idx: number, nodeName: string) => void;
  onToggleAbility: (ability: CameraAbility) => void;
  captureTrigger: number;
  onPhotoCaptured: (dataUrl: string, detection: DetectionResult, nodeName: string) => void;
  fov: number;
  joystickInput: { x: number; y: number };
  collectible: CollectibleItemDto | null;
  onCollectItem: (item: CollectibleItemDto) => void;
}

export function GameScene(props: GameSceneProps) {
  return (
    <Canvas
      shadows
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ fov: props.fov, near: 0.05, far: 160, position: [0, 1.6, 5] }}
      className="h-full w-full touch-none select-none"
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
