import * as THREE from 'three';
import { createRuralTrackTexture } from './textures';

export function buildRoadMesh(curve: THREE.CatmullRomCurve3, roadWidth = 6.2): THREE.Group {
  const group = new THREE.Group();
  const segments = 260;
  const halfW = roadWidth * 0.5;
  const curbW = 1.2;
  const curbH = 0.14;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const leftOuter = p.clone().addScaledVector(right, -(halfW + curbW));
    const leftCurbTop = p.clone().addScaledVector(right, -halfW).add(new THREE.Vector3(0, curbH, 0));
    const leftRoad = p.clone().addScaledVector(right, -halfW);
    const rightRoad = p.clone().addScaledVector(right, halfW);
    const rightCurbTop = p.clone().addScaledVector(right, halfW).add(new THREE.Vector3(0, curbH, 0));
    const rightOuter = p.clone().addScaledVector(right, halfW + curbW);

    const row = [leftOuter, leftCurbTop, leftRoad, rightRoad, rightCurbTop, rightOuter];
    const vCoord = (t * curve.getLength()) / 14;

    for (let c = 0; c < row.length; c++) {
      positions.push(row[c].x, row[c].y, row[c].z);
      uvs.push(c / (row.length - 1), vCoord);
    }

    if (i < segments) {
      const stride = 6;
      const base = i * stride;
      const next = (i + 1) * stride;
      for (let c = 0; c < stride - 1; c++) {
        const a = base + c;
        const b = base + c + 1;
        const d = next + c;
        const e = next + c + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const trackTex = createRuralTrackTexture();
  trackTex.repeat.set(1, Math.max(1, Math.round(curve.getLength() / 16)));

  const mat = new THREE.MeshStandardMaterial({
    map: trackTex,
    roughness: 0.88,
    metalness: 0.05
  });

  const road = new THREE.Mesh(geo, mat);
  road.receiveShadow = true;
  group.add(road);

  return group;
}
