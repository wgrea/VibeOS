// js/aesthetics/kidcore/toyurism/input.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';
import { placeCarOnCurve } from './consists.js';

export function setupInput({ group, tracksData, clickableMeshes, options, state }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targetElement =
    options.domElement || document.querySelector('canvas') || window;
  const activeCamera = options.camera || null;
  const controls = options.controls || null;

  if (targetElement && targetElement.style) {
    targetElement.style.touchAction = 'none';
  }

  let draggingTrack = null;
  let activePointerId = null;
  let downX = 0;
  let downY = 0;
  let didDrag = false;
  let smoothedLinearVel = 0;
  let lastMoveTime = 0;

  const trackPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TRACK_Y);
  const planeNormal = new THREE.Vector3();
  const planePoint = new THREE.Vector3();
  const worldHit = new THREE.Vector3();
  const localHit = new THREE.Vector3();
  const lastLocalHit = new THREE.Vector3();
  const moveDelta = new THREE.Vector3();

  function updatePointerNDC(e) {
    const rect = targetElement.getBoundingClientRect
      ? targetElement.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function getCursorLocalPoint(e, targetVec) {
    if (!activeCamera) return false;
    updatePointerNDC(e);
    group.updateWorldMatrix(true, false);
    activeCamera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, activeCamera);

    planePoint.set(0, TRACK_Y, 0).applyMatrix4(group.matrixWorld);
    planeNormal.set(0, 1, 0).transformDirection(group.matrixWorld).normalize();
    trackPlane.setFromNormalAndCoplanarPoint(planeNormal, planePoint);

    if (!raycaster.ray.intersectPlane(trackPlane, worldHit)) return false;

    targetVec.copy(worldHit);
    group.worldToLocal(targetVec);
    return true;
  }

  function toggleTrainCruise(trackIdx) {
    const trackInfo = tracksData[trackIdx];
    if (!trackInfo) return;
    state.selectedTrack = trackIdx;
    trackInfo.tapBounce = 0.065;

    if (Math.abs(trackInfo.velocity) > 0.1) {
      trackInfo.velocity = 0;
    } else {
      trackInfo.velocity = 0.85;
    }
  }

  function findTrackIndex(obj) {
    let curr = obj;
    while (curr) {
      if (typeof curr.userData?.trackIndex === 'number') {
        return curr.userData.trackIndex;
      }
      curr = curr.parent;
    }
    return null;
  }

  function handlePointerDown(e) {
    if (!group.visible || !activeCamera || draggingTrack !== null) return;
    if (e.isPrimary === false) return;

    updatePointerNDC(e);
    group.updateWorldMatrix(true, true);
    activeCamera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, activeCamera);

    const hits = raycaster.intersectObjects(clickableMeshes, true);
    if (hits.length > 0) {
      const hitTrack = findTrackIndex(hits[0].object);
      if (hitTrack !== null) {
        if (e.cancelable) e.preventDefault();
        e.stopImmediatePropagation();

        draggingTrack = hitTrack;
        activePointerId = e.pointerId;
        downX = e.clientX;
        downY = e.clientY;
        didDrag = false;
        smoothedLinearVel = 0;
        lastMoveTime = performance.now();
        state.selectedTrack = hitTrack;

        getCursorLocalPoint(e, lastLocalHit);

        const trackInfo = tracksData[hitTrack];
        if (trackInfo) {
          trackInfo.tapBounce = 0.06;
        }

        if (controls) controls.enabled = false;
        if (e.pointerId !== undefined && targetElement.setPointerCapture) {
          try {
            targetElement.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      }
    }
  }

  function handlePointerMove(e) {
    if (draggingTrack === null) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;

    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();

    const totalDx = e.clientX - downX;
    const totalDy = e.clientY - downY;

    if (!didDrag && Math.hypot(totalDx, totalDy) > 8) {
      didDrag = true;
      const trackInfo = tracksData[draggingTrack];
      if (trackInfo) {
        trackInfo.isDragging = true;
        trackInfo.velocity = 0;
      }
    }

    if (didDrag) {
      const trackInfo = tracksData[draggingTrack];
      if (trackInfo && trackInfo.curve && getCursorLocalPoint(e, localHit)) {
        moveDelta.subVectors(localHit, lastLocalHit);
        lastLocalHit.copy(localHit);

        // Project pointer movement onto the curve's tangent at the train's current position
        const wrappedU = ((trackInfo.progress % 1) + 1) % 1;
        const tangent = trackInfo.curve.getTangentAt(wrappedU).normalize();
        const signedStep = moveDelta.dot(tangent);

        const curveLen = trackInfo.curve.getLength();
        trackInfo.progress = (((trackInfo.progress + signedStep / curveLen) % 1) + 1) % 1;

        // Immediately update car transforms along the spline while dragging (lifted slightly)
        trackInfo.cars.forEach((car) => {
          const carU = trackInfo.progress - car.uOffset * trackInfo.direction;
          placeCarOnCurve(car.mesh, trackInfo.curve, carU, trackInfo.direction);
          car.mesh.position.y = TRACK_Y + 0.04;
        });

        const now = performance.now();
        const dt = Math.max((now - lastMoveTime) / 1000, 0.008);
        lastMoveTime = now;

        const dir = trackInfo.direction || 1;
        const instantVel = (signedStep / dt) * dir;
        smoothedLinearVel = THREE.MathUtils.lerp(smoothedLinearVel, instantVel, 0.45);
      }
    }
  }

  function handlePointerUp(e) {
    if (draggingTrack === null) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;

    const trackInfo = tracksData[draggingTrack];
    if (trackInfo) {
      trackInfo.isDragging = false;

      if (!didDrag) {
        toggleTrainCruise(draggingTrack);
      } else {
        const timeSinceLastMove = performance.now() - lastMoveTime;
        if (timeSinceLastMove < 80 && Math.abs(smoothedLinearVel) > 0.25) {
          trackInfo.velocity = THREE.MathUtils.clamp(smoothedLinearVel, -1.5, 1.5);
        } else {
          trackInfo.velocity = 0;
        }
      }
    }

    if (activePointerId !== null && targetElement.releasePointerCapture) {
      try {
        targetElement.releasePointerCapture(activePointerId);
      } catch (_) {}
    }

    draggingTrack = null;
    activePointerId = null;
    didDrag = false;
    smoothedLinearVel = 0;

    if (controls) controls.enabled = true;
  }

  function blockTouchWhileDragging(e) {
    if (draggingTrack !== null) {
      if (e.cancelable) e.preventDefault();
      e.stopImmediatePropagation();
    }
  }

  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) {
      state.keysPressed[k] = true;
    }
  };
  const onKeyUp = (e) => {
    const k = e.key.toLowerCase();
    state.keysPressed[k] = false;
  };

  targetElement.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: false });
  targetElement.addEventListener('touchstart', blockTouchWhileDragging, { capture: true, passive: false });
  targetElement.addEventListener('touchmove', blockTouchWhileDragging, { capture: true, passive: false });
  window.addEventListener('pointermove', handlePointerMove, { capture: true, passive: false });
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    dispose() {
      if (controls) controls.enabled = true;
      targetElement.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      targetElement.removeEventListener('touchstart', blockTouchWhileDragging, { capture: true });
      targetElement.removeEventListener('touchmove', blockTouchWhileDragging, { capture: true });
      window.removeEventListener('pointermove', handlePointerMove, { capture: true });
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
