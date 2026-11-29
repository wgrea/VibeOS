// js/aesthetics/kidcore/toyurism/consists.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';
import { buildEngine, buildCoach, buildTruck } from './engines.js';

export function placeCarOnCurve(carMesh, curve, u, direction) {
  if (!curve) return;
  const wrappedU = ((u % 1) + 1) % 1;
  const pt = curve.getPointAt(wrappedU);
  const tangent = curve.getTangentAt(wrappedU).normalize();

  carMesh.position.set(pt.x, TRACK_Y + 0.015, pt.z);

  // Engines/cars in engines.js face local +X, so subtract Math.PI / 2 from +Z yaw
  const yaw = Math.atan2(tangent.x, tangent.z) - Math.PI / 2;
  carMesh.rotation.y = direction === 1 ? yaw : yaw + Math.PI;
}


export function buildConsists(materials, curves) {
  const consistSpecs = [
    {
      curve: curves.at(0),
      direction: 1,
      startProgress: 0.1,
      spacing: 0.34,
      cars: [
        { mesh: buildEngine(materials, materials.blueEngineMat, 0.8), isEngine: true },
        { mesh: buildCoach(materials, 0.78), isEngine: false },
        { mesh: buildCoach(materials, 0.78), isEngine: false },
      ],
    },
    {
      curve: curves.at(1),
      direction: -1,
      startProgress: 0.35,
      spacing: 0.33,
      cars: [
        { mesh: buildEngine(materials, materials.greenEngineMat, 0.76), isEngine: true },
        { mesh: buildTruck(materials, 0.76), isEngine: false },
        { mesh: buildTruck(materials, 0.76), isEngine: false },
      ],
    },
    {
      curve: curves.at(2),
      direction: 1,
      startProgress: 0.6,
      spacing: 0.31,
      cars: [
        { mesh: buildEngine(materials, materials.redEngineMat, 0.72), isEngine: true },
        { mesh: buildCoach(materials, 0.7), isEngine: false },
        { mesh: buildTruck(materials, 0.7), isEngine: false },
      ],
    },
    {
      curve: curves.at(3),
      direction: -1,
      startProgress: 0.8,
      spacing: 0.34,
      cars: [
        { mesh: buildEngine(materials, materials.orangeEngineMat, 0.8), isEngine: true },
        { mesh: buildCoach(materials, 0.78), isEngine: false },
        { mesh: buildTruck(materials, 0.78), isEngine: false },
      ],
    },
    {
      curve: curves.at(4),
      direction: 1,
      startProgress: 0.5,
      spacing: 0.36,
      cars: [
        { mesh: buildEngine(materials, materials.blackEngineMat, 0.82), isEngine: true },
        { mesh: buildTruck(materials, 0.8), isEngine: false },
        { mesh: buildTruck(materials, 0.8), isEngine: false },
      ],
    },
  ];


  const tracksData = [];
  const clickableMeshes = [];
  const steamAnchors = [];

  consistSpecs.forEach((spec, tIdx) => {
    const curveLen = spec.curve.getLength();
    const trackInfo = {
      curve: spec.curve,
      direction: spec.direction,
      progress: spec.startProgress,
      velocity: 0,
      tapBounce: 0,
      isDragging: false,
      pivot: new THREE.Group(),
      cars: [],
    };

    spec.cars.forEach((carSpec, cIdx) => {
      const uOffset = (cIdx * spec.spacing) / curveLen;
      const carU = trackInfo.progress - uOffset * trackInfo.direction;

      placeCarOnCurve(carSpec.mesh, spec.curve, carU, spec.direction);

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.55, 0.55),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitBox.position.y = 0.2;
      hitBox.userData.trackIndex = tIdx;
      carSpec.mesh.add(hitBox);
      clickableMeshes.push(hitBox);

      carSpec.mesh.traverse((child) => {
        if (child.isMesh) {
          child.userData.trackIndex = tIdx;
          clickableMeshes.push(child);
        }
      });

      trackInfo.pivot.add(carSpec.mesh);
      trackInfo.cars.push({
        mesh: carSpec.mesh,
        uOffset,
        isEngine: carSpec.isEngine,
      });

      if (carSpec.isEngine) {
        steamAnchors.push({
          trackIndex: tIdx,
          uOffset,
          direction: spec.direction,
        });
      }
    });

    tracksData.push(trackInfo);
  });

  return { tracksData, clickableMeshes, steamAnchors };
}
