import * as THREE from 'three';

export interface RouteWaypoint {
  x: number;
  y: number;
  z: number;
  width?: number;
  label?: string;
  isHome?: boolean;
}

export const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  { x: 0, y: 0, z: 0, width: 6.5, label: 'Lane Entry' },
  { x: -4, y: 0.2, z: -55, width: 6.0, label: 'Rutted Stretch' },
  { x: 8, y: 0.5, z: -115, width: 6.5, label: 'Marked House', isHome: true },
  { x: 36, y: 0.7, z: -165, width: 5.8, label: 'Pipe Bend' },
  { x: 18, y: 0.4, z: -225, width: 6.0, label: 'Edge Track' },
  { x: -24, y: 0.1, z: -170, width: 6.2, label: 'Puddle Turn' },
  { x: -18, y: 0, z: -75, width: 6.5, label: 'Return Lane' },
  { x: 0, y: 0, z: 0, width: 6.5, label: 'Loop Close' }
];

export function createRouteCurve(): THREE.CatmullRomCurve3 {
  const pts = ROUTE_WAYPOINTS.map((w) => new THREE.Vector3(w.x, w.y, w.z));
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
}
