import * as THREE from 'three';
import { createFacadeTexture } from './textures';

export function buildCityProps(curve: THREE.CatmullRomCurve3, roadWidth = 6.2): THREE.Group {
  const group = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);

  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1600, 1600),
    new THREE.MeshStandardMaterial({ color: '#3b3d35', roughness: 0.96 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  group.add(ground);

  // Low-rise buildings & yard structures along both sides
  const buildingCount = 96;
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const facadeTex = createFacadeTexture(2);
  const bMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    roughness: 0.84,
    metalness: 0.06
  });

  const buildings = new THREE.InstancedMesh(boxGeo, bMat, buildingCount);
  buildings.castShadow = true;
  buildings.receiveShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < buildingCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = ((i / buildingCount) + 0.02 * (i % 3)) % 1;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const setback = roadWidth * 0.5 + 8.5 + ((i * 7) % 6);
    const w = 9 + ((i * 5) % 8);
    const d = 8 + ((i * 11) % 7);
    const h = 4.2 + ((i * 7) % 6.5);

    dummy.position.copy(pt).addScaledVector(right, side * setback);
    dummy.position.y = pt.y + h * 0.5 - 0.35;
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, 0, 0);
    dummy.lookAt(
      dummy.position.x + tangent.x,
      dummy.position.y,
      dummy.position.z + tangent.z
    );
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);
  }
  buildings.instanceMatrix.needsUpdate = true;
  group.add(buildings);

  // Concrete streetlamps
  const lampCount = 48;
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 7.2, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#696e73', metalness: 0.25, roughness: 0.85 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);

  const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#e8cfa0' });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCount);

  for (let i = 0; i < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = i / lampCount;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const pos = pt.clone().addScaledVector(right, side * (roadWidth * 0.5 + 1.1));
    dummy.position.set(pos.x, pt.y + 3.6, pos.z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(pos.x, pt.y + 7.25, pos.z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  group.add(poles, bulbs);

  return group;
}
