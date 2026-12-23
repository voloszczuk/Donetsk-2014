import * as THREE from 'three';

export interface ControlInput {
  throttle: number; // 0..1
  brake: number;    // 0..1
  steer: number;    // -1..1
}

export interface VehicleState {
  position: THREE.Vector3;
  heading: number;
  speed: number;
  steerAngle: number;
}

export function createVehicleMesh(): THREE.Group {
  const car = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.72, 4.3),
    new THREE.MeshStandardMaterial({ color: '#c8d1dc', metalness: 0.65, roughness: 0.25 })
  );
  body.position.y = 0.72;
  body.castShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.56, 2.1),
    new THREE.MeshStandardMaterial({ color: '#141a22', metalness: 0.85, roughness: 0.12 })
  );
  cabin.position.set(0, 1.32, -0.15);
  cabin.castShadow = true;
  car.add(cabin);

  return car;
}

export function stepVehicle(
  state: VehicleState,
  input: ControlInput,
  curve: THREE.CatmullRomCurve3,
  dt: number
): void {
  const maxSpeed = 34; // ~122 km/h
  const accel = 18;
  const brakeForce = 28;
  const drag = 0.65;

  state.speed += (input.throttle * accel - input.brake * brakeForce) * dt;
  state.speed -= state.speed * drag * dt;
  state.speed = THREE.MathUtils.clamp(state.speed, -8, maxSpeed);

  const targetSteer = input.steer * 0.52;
  state.steerAngle = THREE.MathUtils.lerp(state.steerAngle, targetSteer, Math.min(1, dt * 10));

  const turnRate = (state.speed / 3.2) * Math.tan(state.steerAngle) * 0.65;
  state.heading -= turnRate * dt;

  const forwardX = Math.sin(state.heading);
  const forwardZ = Math.cos(state.heading);

  state.position.x += forwardX * state.speed * dt;
  state.position.z += forwardZ * state.speed * dt;

  // Snap Y to nearest point along the spline for smooth elevation following
  let bestT = 0;
  let bestDist = Infinity;
  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPointAt(t);
    const dx = p.x - state.position.x;
    const dz = p.z - state.position.z;
    const dist = dx * dx + dz * dz;
    if (dist < bestDist) {
      bestDist = dist;
      bestT = t;
    }
  }
  const roadPt = curve.getPointAt(bestT);
  state.position.y = THREE.MathUtils.lerp(state.position.y, roadPt.y, Math.min(1, dt * 12));
}
