import * as THREE from 'three';

export function createFoosballControls({ container, camera, field, onModeChange }) {
  const raycaster = new THREE.Raycaster();
  const courtPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();

  let mode = '1P';
  const pointers = new Map(); // pointerId -> { team, rodId, lastTime }

  // Prevent browser touch scrolling/zooming during 2-finger play
  const prevTouchAction = container.style.touchAction;
  container.style.touchAction = 'none';

  const hud = document.createElement('div');
  hud.style.cssText = `
    position: absolute; top: 12px; right: 12px; z-index: 15;
    display: flex; align-items: center; gap: 6px;
    background: rgba(15, 23, 42, 0.85);
    padding: 4px 6px; border-radius: 999px; border: 2px solid #facc15;
    font-family: system-ui, sans-serif; backdrop-filter: blur(4px);
  `;

  ['1P', '2P'].forEach((label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label === '1P' ? '1P (Blue)' : '2P (Red | Blue)';
    btn.dataset.mode = label;
    btn.style.cssText = `
      border: none; border-radius: 999px; padding: 5px 12px;
      font-size: 12px; font-weight: 800; cursor: pointer;
      transition: all 0.15s ease;
    `;
    btn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      setMode(label);
    });
    hud.appendChild(btn);
  });

  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(hud);

  function syncHudButtons() {
    hud.querySelectorAll('button').forEach((btn) => {
      const isSelected = btn.dataset.mode === mode;
      btn.style.background = isSelected ? '#facc15' : 'transparent';
      btn.style.color = isSelected ? '#0f172a' : '#f8fafc';
    });
    field.setZoneMode?.(mode);
  }

  function setMode(nextMode) {
    mode = nextMode;
    pointers.clear();
    syncHudButtons();
    if (onModeChange) onModeChange(mode);
  }
  syncHudButtons();

  function screenToCourt(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(courtPlane, hitPoint) ? hitPoint.clone() : null;
  }

  function findClosestRod(team, zPos) {
    let best = null;
    let bestDist = Infinity;
    for (const r of field.rods) {
      if (r.team !== team) continue;
      const dist = Math.abs(r.z - zPos);
      if (dist < bestDist) {
        bestDist = dist;
        best = r;
      }
    }
    return best;
  }

  function releaseRodById(rodId) {
    if (rodId === null || rodId === undefined) return;
    const oldRod = field.rods.find((r) => r.id === rodId);
    if (oldRod) {
      oldRod.isHeld = false;
      oldRod.targetAngle = 0;
    }
  }

  function mapSideZoneToSlideX(team, ptX, maxSlide) {
    // Each team's playable zone spans from the center line (0) across their half-field + colored sideline (6.6)
    const zoneSpan = 6.6;
    if (team === 'blue') {
      // ptX in [0, +6.6] -> normalized [0, 1] -> [-maxSlide, +maxSlide]
      const t = THREE.MathUtils.clamp(ptX / zoneSpan, 0, 1);
      return THREE.MathUtils.lerp(-maxSlide, maxSlide, t);
    } else {
      // ptX in [-6.6, 0] -> normalized [0, 1] -> [-maxSlide, +maxSlide]
      const t = THREE.MathUtils.clamp((ptX + zoneSpan) / zoneSpan, 0, 1);
      return THREE.MathUtils.lerp(-maxSlide, maxSlide, t);
    }
  }

  function handlePointerDown(e) {
    const pt = screenToCourt(e.clientX, e.clientY);
    if (!pt) return;

    // Lock finger to the team side where it first touched down
    const team = mode === '2P' && pt.x < 0 ? 'red' : 'blue';
    pointers.set(e.pointerId, { team, rodId: null, lastTime: performance.now() });
    handlePointerMove(e);
  }

  function handlePointerMove(e) {
    const pt = screenToCourt(e.clientX, e.clientY);
    if (!pt) return;

    let state = pointers.get(e.pointerId);
    if (!state) {
      if (e.pointerType !== 'mouse') return;
      const hoverTeam = mode === '2P' && pt.x < 0 ? 'red' : 'blue';
      state = { team: hoverTeam, rodId: null, lastTime: performance.now() };
      pointers.set(e.pointerId, state);
    }

    const team = state.team;

    // Stop moving & release rod if finger/cursor crosses onto the opponent's side
    const onWrongSide =
      (team === 'blue' && pt.x < 0) ||
      (team === 'red' && pt.x > 0);

    if (onWrongSide) {
      if (state.rodId !== null) {
        releaseRodById(state.rodId);
        state.rodId = null;
      }
      return;
    }

    const rod = findClosestRod(team, pt.z);
    if (!rod) return;

    if (state.rodId !== null && state.rodId !== rod.id) {
      releaseRodById(state.rodId);
    }

    field.setActiveRod(team, rod.id);

    // Map full width of team's field half + colored sideline to the rod's left-to-right slide range
    rod.slideX = mapSideZoneToSlideX(team, pt.x, rod.maxSlide);

    // Hold figure angle up/back based on vertical offset from active rod
    const zOffset = pt.z - rod.z;
    const desiredAngle = THREE.MathUtils.clamp((zOffset / 0.85) * 1.25, -1.25, 1.25);

    const now = performance.now();
    if (state.rodId === rod.id) {
      const dt = Math.max(0.008, (now - state.lastTime) / 1000);
      const angularSpeed = (desiredAngle - rod.targetAngle) / dt;
      rod.kickVel = THREE.MathUtils.clamp(angularSpeed, -28, 28);
    }

    rod.isHeld = e.buttons > 0 || e.pointerType === 'touch';
    rod.targetAngle = desiredAngle;
    state.rodId = rod.id;
    state.lastTime = now;
  }

  function handlePointerEnd(e) {
    const state = pointers.get(e.pointerId);
    if (state) {
      releaseRodById(state.rodId);
      pointers.delete(e.pointerId);
    }
  }

  container.addEventListener('pointerdown', handlePointerDown, { passive: true });
  container.addEventListener('pointermove', handlePointerMove, { passive: true });
  container.addEventListener('pointerup', handlePointerEnd, { passive: true });
  container.addEventListener('pointercancel', handlePointerEnd, { passive: true });

  return {
    getMode: () => mode,
    setVisible(visible) {
      hud.style.display = visible ? 'flex' : 'none';
    },
    dispose() {
      container.style.touchAction = prevTouchAction;
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerup', handlePointerEnd);
      container.removeEventListener('pointercancel', handlePointerEnd);
      hud.remove();
    },
  };
}
