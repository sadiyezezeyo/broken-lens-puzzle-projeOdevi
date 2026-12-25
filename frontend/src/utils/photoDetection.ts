import * as THREE from 'three';

export interface DetectionResult {
  detected: boolean;
  reason: string;
}

export function checkPartInPhoto(
  camera: THREE.Camera,
  targetObject: THREE.Object3D | null,
  occluders: THREE.Object3D[],
  options: {
    requiredAbilityMet: boolean;
    anamorphicAligned?: boolean;
  }
): DetectionResult {
  if (!targetObject) {
    return { detected: false, reason: 'Hedef parça sahnede bulunamadı.' };
  }

  if (!options.requiredAbilityMet) {
    return { detected: false, reason: 'Bu harita için gerekli kamera özelliğini aktif etmelisin!' };
  }

  if (options.anamorphicAligned === false) {
    return { detected: false, reason: 'Parçalar henüz perspektif olarak hizalanmadı. Doğru noktadan bak!' };
  }

  camera.updateMatrixWorld();
  const frustum = new THREE.Frustum();
  const projScreenMatrix = new THREE.Matrix4().multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse
  );
  frustum.setFromProjectionMatrix(projScreenMatrix);

  const targetPos = new THREE.Vector3();
  targetObject.getWorldPosition(targetPos);

  if (!frustum.containsPoint(targetPos)) {
    return { detected: false, reason: 'Kamera parçası kadrajın dışında.' };
  }

  const direction = targetPos.clone().sub(camera.position).normalize();
  const distanceToTarget = camera.position.distanceTo(targetPos);

  const raycaster = new THREE.Raycaster(camera.position, direction, 0.1, distanceToTarget);
  const hits = raycaster.intersectObjects(occluders, true);

  if (hits.length > 0 && hits[0].distance < distanceToTarget - 0.15) {
    return { detected: false, reason: 'Parçanın önünde bir engel var. Başka bir noktaya ışınlan!' };
  }

  return { detected: true, reason: 'Kamera parçası net bir şekilde yakalandı!' };
}
