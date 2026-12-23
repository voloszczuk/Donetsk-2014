import * as THREE from 'three';
import { ROUTE_WAYPOINTS } from '../route/routeData';

export function buildAreaLandmarks(curve: THREE.CatmullRomCurve3, roadWidth = 6.2): THREE.Group {
  const group = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);

  // Distant slag/terrikon mound silhouette
  const mound = new THREE.Mesh(
    new THREE.ConeGeometry(130, 68, 28),
    new THREE.MeshStandardMaterial({ color: '#4d4a46', roughness: 0.98 })
  );
  mound.position.set(210, 26, -340);
  mound.scale.set(1.35, 1, 0.85);
  group.add(mound);

  // Overhead yellow gas pipe along one side of the route
  const pipePts: THREE.Vector3[] = [];
  const samples = 80;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    pipePts.push(
      pt.clone().addScaledVector(right, roadWidth * 0.5 + 2.2).add(new THREE.Vector3(0, 2.4, 0))
    );
  }
  const pipeCurve = new THREE.CatmullRomCurve3(pipePts, true);
  const gasPipe = new THREE.Mesh(
    new THREE.TubeGeometry(pipeCurve, 140, 0.09, 6, true),
    new THREE.MeshStandardMaterial({ color: '#d4a72c', roughness: 0.5, metalness: 0.3 })
  );
  group.add(gasPipe);

  // Concrete utility poles
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.22, 9.5, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#7c8082', roughness: 0.92 });
  const poleCount = 24;
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, poleCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < poleCount; i++) {
    const t = i / poleCount;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const pos = pt.clone().addScaledVector(right, -(roadWidth * 0.5 + 1.5));
    dummy.position.set(pos.x, pt.y + 4.7, pos.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  group.add(poles);

  // Marked house footprint & marker
  const homeWp = ROUTE_WAYPOINTS.find((w) => w.isHome);
  if (homeWp) {
    const homeGroup = new THREE.Group();
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(11, 4.2, 8.5),
      new THREE.MeshStandardMaterial({ color: '#b7ae9f', roughness: 0.88 })
    );
    house.position.y = 2.1;
    house.castShadow = true;

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(8.2, 2.8, 4),
      new THREE.MeshStandardMaterial({ color: '#5c5e5d', roughness: 0.92 })
    );
    roof.position.y = 5.5;
    roof.rotation.y = Math.PI / 4;

    const pin = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshBasicMaterial({ color: '#ff5252' })
    );
    pin.position.y = 10.5;

    homeGroup.add(house, roof, pin);
    homeGroup.position.set(homeWp.x - 12, homeWp.y, homeWp.z);
    group.add(homeGroup);
  }

  return group;
}
