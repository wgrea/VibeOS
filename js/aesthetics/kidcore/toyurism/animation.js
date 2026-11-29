// js/aesthetics/kidcore/toyurism/animation.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';
import { placeCarOnCurve } from './consists.js';
import { updateSteamPuffs } from './steamPuffs.js';

export function createAnimationLoop({ group, tracksData, steamPuffs, state, scenery }) {
  let lastT = null;

  return function update(t, bounce, spring) {
    const dt = lastT === null ? 0.016 : Math.min(t - lastT, 0.05);
    lastT = t;

    // Keyboard forward/reverse on the most recently clicked train
    const activeTrain = tracksData[state.selectedTrack];
    if (activeTrain && !activeTrain.isDragging) {
      if (state.keysPressed['d'] || state.keysPressed['arrowright']) {
        activeTrain.velocity = THREE.MathUtils.lerp(activeTrain.velocity, 1.35, 0.1);
      } else if (state.keysPressed['a'] || state.keysPressed['arrowleft']) {
        activeTrain.velocity = THREE.MathUtils.lerp(activeTrain.velocity, -1.25, 0.1);
      }
    }

    tracksData.forEach((trackInfo) => {
      // Decay tap bounce smoothly
      if (trackInfo.tapBounce > 0.001) {
        trackInfo.tapBounce = THREE.MathUtils.lerp(trackInfo.tapBounce, 0, 0.14);
      } else {
        trackInfo.tapBounce = 0;
      }

      // Advance normalized progress along the spline
      const linearSpeed = trackInfo.velocity * trackInfo.direction;
      const curveLen = trackInfo.curve.getLength();
      trackInfo.progress = (((trackInfo.progress + (linearSpeed * dt) / curveLen) % 1) + 1) % 1;

      trackInfo.cars.forEach((car) => {
        const carU = trackInfo.progress - car.uOffset * trackInfo.direction;
        placeCarOnCurve(car.mesh, trackInfo.curve, carU, trackInfo.direction);
        car.mesh.position.y = TRACK_Y + 0.015 + trackInfo.tapBounce * 0.08;
      });
    });

    // Spin the windmill sails and Ferris wheel
    if (scenery?.windmillBlades) {
      scenery.windmillBlades.rotation.z = t * 0.9;
    }
    if (scenery?.ferrisWheel) {
      scenery.ferrisWheel.rotation.z = t * 0.35;
    }

    updateSteamPuffs(steamPuffs, tracksData, t);

    group.scale.setScalar(1 + spring * 0.22);
  };
}
