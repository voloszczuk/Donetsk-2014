import * as THREE from 'three';

export function setupAtmosphere(scene: THREE.Scene): void {
  const overcast = new THREE.Color('#7d858c');
  scene.background = overcast;
  scene.fog = new THREE.FogExp2('#7d858c', 0.0068);

  const hemi = new THREE.HemisphereLight('#c7d0d8', '#4b463d', 1.35);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight('#dfe4e8', 1.15);
  dir.position.set(45, 80, 30);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  dir.shadow.camera.near = 10;
  dir.shadow.camera.far = 260;
  const d = 90;
  dir.shadow.camera.left = -d;
  dir.shadow.camera.right = d;
  dir.shadow.camera.top = d;
  dir.shadow.camera.bottom = -d;
  scene.add(dir);
}
