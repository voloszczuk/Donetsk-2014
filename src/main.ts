import * as THREE from 'three';
import { createRouteCurve } from './route/routeData';
import { buildRoadMesh } from './world/roadBuilder';
import { buildCityProps } from './world/cityBuilder';
import { setupAtmosphere } from './world/atmosphere';
import { buildAreaLandmarks } from './world/landmarks';
import { createVehicleMesh, stepVehicle, VehicleState } from './vehicle/physics';
import { EngineAudio } from './audio/engineAudio';
import { CameraMode, createTouchHud } from './ui/touchHud';

const ROAD_WIDTH = 6.2;

const app = document.getElementById('app')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
setupAtmosphere(scene);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.25, 650);
const curve = createRouteCurve();

scene.add(buildRoadMesh(curve, ROAD_WIDTH));
scene.add(buildCityProps(curve, ROAD_WIDTH));
scene.add(buildAreaLandmarks(curve, ROAD_WIDTH));

const carMesh = createVehicleMesh();
scene.add(carMesh);

const startPos = curve.getPointAt(0);
const startTan = curve.getTangentAt(0);
const vehicle: VehicleState = {
  position: startPos.clone(),
  heading: Math.atan2(startTan.x, startTan.z),
  speed: 0,
  steerAngle: 0
};

const audio = new EngineAudio();
let cameraMode: CameraMode = 'chase';

const hud = createTouchHud(
  app,
  () => audio.unlock(),
  () => {
    cameraMode = cameraMode === 'chase' ? 'streetview' : 'chase';
    return cameraMode;
  }
);

// Optional desktop fallback for testing on Mac/PC
const keys = new Set<string>();
window.addEventListener('keydown', (e) => keys.add(e.key.toLowerCase()));
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
const camPosSmooth = new THREE.Vector3();
const camLookSmooth = new THREE.Vector3();

function animate(now: number): void {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const touch = hud.getInput();
  const input = {
    throttle: Math.max(touch.throttle, keys.has('w') || keys.has('arrowup') ? 1 : 0),
    brake: Math.max(touch.brake, keys.has('s') || keys.has('arrowdown') ? 1 : 0),
    steer:
      touch.steer ||
      (keys.has('a') || keys.has('arrowleft') ? -1 : 0) +
        (keys.has('d') || keys.has('arrowright') ? 1 : 0)
  };

  stepVehicle(vehicle, input, curve, dt);

  carMesh.position.copy(vehicle.position);
  carMesh.rotation.set(0, vehicle.heading, 0);

  const fx = Math.sin(vehicle.heading);
  const fz = Math.cos(vehicle.heading);

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();

  if (cameraMode === 'streetview') {
    desiredPos.set(
      vehicle.position.x + fx * 0.4,
      vehicle.position.y + 1.85,
      vehicle.position.z + fz * 0.4
    );
    desiredLook.set(
      vehicle.position.x + fx * 28,
      vehicle.position.y + 1.75,
      vehicle.position.z + fz * 28
    );
    camera.position.copy(desiredPos);
    camera.lookAt(desiredLook);
  } else {
    desiredPos.set(
      vehicle.position.x - fx * 8.2,
      vehicle.position.y + 3.6,
      vehicle.position.z - fz * 8.2
    );
    desiredLook.set(
      vehicle.position.x + fx * 11,
      vehicle.position.y + 1.3,
      vehicle.position.z + fz * 11
    );
    camPosSmooth.lerp(desiredPos, Math.min(1, dt * 8));
    camLookSmooth.lerp(desiredLook, Math.min(1, dt * 10));
    camera.position.copy(camPosSmooth);
    camera.lookAt(camLookSmooth);
  }

  audio.update(Math.abs(vehicle.speed), input.throttle);
  hud.setTelemetry(Math.abs(vehicle.speed) * 3.6, cameraMode);

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
