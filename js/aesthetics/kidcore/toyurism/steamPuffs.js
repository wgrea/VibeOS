// js/aesthetics/kidcore/toyurism/steamPuffs.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';

export function createSteamPuffs(materials, tracksData, steamAnchors) {
  const { steamMat } = materials;
  const steamPuffs = [];

  steamAnchors.forEach(({ trackIndex, uOffset, direction }) => {
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), steamMat);
      puff.scale.setScalar(0);
      tracksData[trackIndex].pivot.add(puff);
      steamPuffs.push({
        mesh: puff,
        trackIndex,
        uOffset,
        direction,
        phase: trackIndex * 0.65 + p * 0.33,
      });
    }
  });

  return steamPuffs;
}

export function updateSteamPuffs(steamPuffs, tracksData, t) {
  steamPuffs.forEach((sp) => {
    const trackInfo = tracksData[sp.trackIndex];
    const speedAbs = Math.abs(trackInfo.velocity);
    if (speedAbs < 0.05) {
      sp.mesh.scale.setScalar(0);
      return;
    }

    const life = (t * 0.9 + sp.phase) % 1;
    const curveLen = trackInfo.curve.getLength();
    const moveDir = sp.direction * Math.sign(trackInfo.velocity);

    // Engine's current u minus a trailing distance proportional to puff life
    const engineU = trackInfo.progress - sp.uOffset * sp.direction;
    const trailU = (((engineU - (life * 0.22 * moveDir) / curveLen) % 1) + 1) % 1;
    const pt = trackInfo.curve.getPointAt(trailU);

    sp.mesh.position.set(
      pt.x,
      TRACK_Y + 0.34 + life * 0.28 + trackInfo.tapBounce * 0.08,
      pt.z
    );

    const s = Math.min(speedAbs, 1) * (1 - life * 0.5) * (0.55 + life * 0.85);
    sp.mesh.scale.setScalar(s);
  });
}
