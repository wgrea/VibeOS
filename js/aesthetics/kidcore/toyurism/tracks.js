// js/aesthetics/kidcore/toyurism/tracks.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';

// 5 winding wooden loops that weave between the outer rim and inner village
const TRACK_WAYPOINTS = [
  // 0: Blue Train - Figure-8 / Peanut weaving from outer west into inner east
  [
    [-2.15, 0.0], [-1.85, 1.35], [-0.45, 1.75], [0.55, 0.75],
    [0.95, 0.0],  [0.55, -0.75], [-0.45, -1.75], [-1.85, -1.35],
  ],
  // 1: Green Train - Sweeps from outer east through the inner west side
  [
    [2.15, 0.0],  [1.85, -1.35], [0.45, -1.75], [-0.55, -0.75],
    [-0.95, 0.0], [-0.55, 0.75], [0.45, 1.75],  [1.85, 1.35],
  ],
  // 2: Red Train - Inner clover loop dipping out to north & south outer edges
  [
    [0.0, 1.85],  [0.95, 1.15],  [0.75, 0.0],   [0.95, -1.15],
    [0.0, -1.85], [-0.95, -1.15], [-0.75, 0.0], [-0.95, 1.15],
  ],
  // 3: Orange Train - Wide outer-to-inner diagonal crossover loop
  [
    [-1.95, -0.95], [-0.85, -0.35], [0.25, -1.45], [1.75, -1.15],
    [1.95, 0.65],   [0.75, 0.45],   [-0.35, 1.55], [-1.75, 1.05],
  ],
  // 4: Black Train - Outer perimeter grand loop with an inner north-west dip
  [
    [-2.2, 0.55], [-1.15, 0.35], [-0.65, 1.65], [1.25, 1.75],
    [2.2, 0.45],  [2.05, -1.25], [0.35, -1.95], [-1.65, -1.65],
  ],
];

export function createTrackCurves() {
  return TRACK_WAYPOINTS.map((pts) => {
    const vectors = pts.map(([x, z]) => new THREE.Vector3(x, TRACK_Y, z));
    return new THREE.CatmullRomCurve3(vectors, true, 'catmullrom', 0.5);
  });
}

export function buildTracks(materials, curves) {
// Inside buildTracks(materials, curves) in js/aesthetics/kidcore/toyurism/tracks.js
const { grassMat, railMat, truckWoodMat, tableWoodMat } = materials;
const trackGroup = new THREE.Group();

// Vibrant green play-mat surface
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.16, 4.7), grassMat);
tableTop.position.y = TRACK_Y - 0.1;
tableTop.frustumCulled = false;
trackGroup.add(tableTop);

// Warm honey-wood railway table frame & underside lip
const woodFrame = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.24, 5.05), tableWoodMat);
woodFrame.position.y = TRACK_Y - 0.16;
woodFrame.frustumCulled = false;
trackGroup.add(woodFrame);

  const tieGeo = new THREE.BoxGeometry(0.18, 0.018, 0.04);
  const up = new THREE.Vector3(0, 1, 0);

  curves.forEach((curve) => {
    const length = curve.getLength();
    const segments = Math.round(length * 24);
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const pt = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const side = new THREE.Vector3().crossVectors(tangent, up).normalize();

      leftPts.push(pt.clone().addScaledVector(side, -0.055));
      rightPts.push(pt.clone().addScaledVector(side, 0.055));
    }

    const leftCurve = new THREE.CatmullRomCurve3(leftPts, true);
    const rightCurve = new THREE.CatmullRomCurve3(rightPts, true);

    const leftRail = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, segments, 0.015, 6, true), railMat);
    const rightRail = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, segments, 0.015, 6, true), railMat);
    trackGroup.add(leftRail, rightRail);

    const tieCount = Math.round(length * 10);
    for (let i = 0; i < tieCount; i++) {
      const u = i / tieCount;
      const pt = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u);

      const tie = new THREE.Mesh(tieGeo, truckWoodMat);
      tie.position.set(pt.x, TRACK_Y - 0.012, pt.z);
      tie.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
      trackGroup.add(tie);
    }
  });

  return trackGroup;
}
