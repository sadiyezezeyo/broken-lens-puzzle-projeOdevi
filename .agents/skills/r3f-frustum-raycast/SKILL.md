---
name: r3f-frustum-raycast
description: Three.js Frustum ve Raycaster kullanarak çekilen fotoğrafta kamera parçasının görünürlüğünü ve engel (occlusion) kontrolünü doğrular.
---

# R3F Frustum & Raycast Algılama Skill

## Algılama Adımları
1. Deklanşöre basıldığında aktif kameranın `projectionMatrix` ve `matrixWorldInverse` matrislerinden `THREE.Frustum` oluşturulur.
2. Hedef kamera parçasının dünya koordinatının Frustum içinde olup olmadığı kontrol edilir.
3. Kameradan hedef parçaya `THREE.Raycaster` ile ışın gönderilir; araya duvar/engel girip girmediği (occlusion) doğrulanır.
4. Aktif haritanın gerektirdiği kamera özelliği (Zoom, Flaş, X-Ray veya Anamorfik açı) sağlanıyorsa Polaroid kartında parça seçilebilir hale gelir.
