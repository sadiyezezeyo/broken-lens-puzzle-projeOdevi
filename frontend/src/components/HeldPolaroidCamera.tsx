import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface HeldPolaroidCameraProps {
  isMoving: boolean;
  isCapturing: boolean;
  flashActive: boolean;
}

/** First-person held vintage Polaroid camera (reference #3) with Bedrock-style bobbing & shutter animation */
export function HeldPolaroidCamera({ isMoving, isCapturing, flashActive }: HeldPolaroidCameraProps) {
  const groupRef = useRef<THREE.Group>(null);
  const photoSlideRef = useRef<THREE.Mesh>(null);
  const bobTime = useRef(0);
  const captureAnim = useRef(0);
  const { camera } = useThree();

  const offset = new THREE.Vector3();
  const targetPos = new THREE.Vector3();

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (isMoving) {
      bobTime.current += delta * 9.5;
    } else {
      bobTime.current += delta * 1.4;
    }

    const bobAmpX = isMoving ? 0.016 : 0.0025;
    const bobAmpY = isMoving ? 0.022 : 0.0035;
    const bobX = Math.cos(bobTime.current * 0.5) * bobAmpX;
    const bobY = Math.abs(Math.sin(bobTime.current)) * bobAmpY;

    captureAnim.current = THREE.MathUtils.lerp(captureAnim.current, isCapturing ? 1 : 0, Math.min(1, delta * 12));

    // Position in bottom-right of camera view, lifting slightly toward center on capture
    offset.set(
      0.34 - captureAnim.current * 0.14 + bobX,
      -0.27 + captureAnim.current * 0.1 + bobY,
      -0.56 + captureAnim.current * 0.08,
    );
    offset.applyQuaternion(camera.quaternion);
    targetPos.copy(camera.position).add(offset);

    groupRef.current.position.copy(targetPos);
    groupRef.current.quaternion.copy(camera.quaternion);
    groupRef.current.rotateY(-0.28 + captureAnim.current * 0.22);
    groupRef.current.rotateX(0.08 - captureAnim.current * 0.08);
    groupRef.current.rotateZ(bobX * 1.4);

    if (photoSlideRef.current) {
      photoSlideRef.current.position.y = -0.105 - captureAnim.current * 0.085;
    }
  });

  return (
    <group ref={groupRef} scale={0.62}>
      {/* Main vintage dark charcoal rear body */}
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[0.26, 0.2, 0.14]} />
        <meshStandardMaterial color="#1f2937" roughness={0.85} flatShading />
      </mesh>
      {/* Classic light grey front faceplate */}
      <mesh position={[0, 0.01, 0.04]}>
        <boxGeometry args={[0.25, 0.17, 0.03]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.75} flatShading />
      </mesh>
      {/* Lower white/silver lip */}
      <mesh position={[0, -0.065, 0.06]}>
        <boxGeometry args={[0.25, 0.04, 0.05]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} flatShading />
      </mesh>
      {/* Worn orange lens collar (matching reference #3) */}
      <mesh position={[-0.01, 0.01, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.05, 12]} />
        <meshStandardMaterial color="#c2410c" roughness={0.7} flatShading />
      </mesh>
      {/* Glass lens */}
      <mesh position={[-0.01, 0.01, 0.102]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.01, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.6} />
      </mesh>
      {/* Viewfinder window */}
      <mesh position={[0.075, 0.045, 0.058]}>
        <boxGeometry args={[0.048, 0.042, 0.02]} />
        <meshStandardMaterial color="#09090b" roughness={0.2} />
      </mesh>
      {/* Red shutter button */}
      <mesh position={[-0.088, 0.02, 0.06]}>
        <boxGeometry args={[0.028, 0.028, 0.022]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
      {/* Flash bar */}
      <mesh position={[0.055, 0.115, 0.01]}>
        <boxGeometry args={[0.08, 0.032, 0.04]} />
        <meshStandardMaterial
          color={flashActive ? '#fef08a' : '#475569'}
          emissive={flashActive ? '#facc15' : '#000000'}
          emissiveIntensity={flashActive ? 1.5 : 0}
        />
      </mesh>
      {/* Ejecting Polaroid print */}
      <mesh ref={photoSlideRef} position={[0, -0.105, 0.065]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.16, 0.18, 0.006]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
    </group>
  );
}
