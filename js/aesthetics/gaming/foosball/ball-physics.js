import * as THREE from 'three';
import { FIELD_CFG } from './field.js';

export function createBallPhysics({ field, scoreboard }) {
  const vel = new THREE.Vector3(0, 0, 0);
  const score = { blue: 0, red: 0 };
  let resetTimer = 0.6;

  function serveBall(direction = 1) {
    field.ball.position.set(0, FIELD_CFG.ballRadius, 0);
    const angle = (Math.random() - 0.5) * 0.65;
    const speed = 5.2;
    vel.set(Math.sin(angle) * speed, 0, Math.cos(angle) * speed * direction);
  }

  function updateRods(dt, mode) {
    const bx = field.ball.position.x;
    const bz = field.ball.position.z;

    if (mode === '1P') {
      let closestRed = null;
      let minZDist = Infinity;
      for (const r of field.rods) {
        if (r.team !== 'red') continue;
        const d = Math.abs(r.z - bz);
        if (d < minZDist) {
          minZDist = d;
          closestRed = r;
        }
      }

      if (closestRed) {
        field.setActiveRod('red', closestRed.id);
        const targetX = THREE.MathUtils.clamp(bx, -closestRed.maxSlide, closestRed.maxSlide);
        closestRed.slideX = THREE.MathUtils.lerp(closestRed.slideX, targetX, Math.min(1, dt * 6.5));

        if (Math.abs(bz - closestRed.z) < 0.55) {
          closestRed.targetAngle = 1.1;
          closestRed.kickVel = 14.5;
        } else {
          closestRed.targetAngle = 0;
        }
      }
    }

    for (const r of field.rods) {
      r.group.position.x = THREE.MathUtils.lerp(r.group.position.x, r.slideX, Math.min(1, dt * 20));

      // Track targetAngle directly (holds angle up while finger stays up; returns to 0 when released)
      const prevAngle = r.kickAngle;
      const followRate = r.isHeld ? 24 : 14;
      r.kickAngle = THREE.MathUtils.lerp(r.kickAngle, r.targetAngle, Math.min(1, dt * followRate));

      // Keep kickVel synced to actual angular motion so slow vs. fast pushes scale shot power
      const measuredVel = (r.kickAngle - prevAngle) / Math.max(dt, 0.001);
      r.kickVel = THREE.MathUtils.lerp(r.kickVel, measuredVel, 0.5);

      r.group.rotation.x = r.kickAngle;
    }
  }


  function update(dt, mode) {
    updateRods(dt, mode);

    if (resetTimer > 0) {
      resetTimer -= dt;
      if (resetTimer <= 0) {
        serveBall(Math.random() > 0.5 ? 1 : -1);
      }
      return;
    }

    const ball = field.ball;
    ball.position.addScaledVector(vel, dt);

    ball.rotation.x += vel.z * dt * 2.5;
    ball.rotation.z -= vel.x * dt * 2.5;

    vel.multiplyScalar(Math.pow(0.92, dt));
    const speed = vel.length();
    if (speed > 0.01 && speed < 3.4) {
      vel.multiplyScalar(3.4 / speed);
    } else if (speed > 16.5) {
      vel.multiplyScalar(16.5 / speed);
    }

    const halfW = FIELD_CFG.width / 2 - FIELD_CFG.ballRadius;
    const halfL = FIELD_CFG.length / 2 - FIELD_CFG.ballRadius;

    if (ball.position.x < -halfW) {
      ball.position.x = -halfW;
      vel.x = Math.abs(vel.x) * 0.92;
    } else if (ball.position.x > halfW) {
      ball.position.x = halfW;
      vel.x = -Math.abs(vel.x) * 0.92;
    }

    const inGoalMouth = Math.abs(ball.position.x) < FIELD_CFG.goalWidth / 2;
    if (ball.position.z < -halfL) {
      if (inGoalMouth) {
        score.blue = (score.blue + 1) % 10;
        scoreboard.updateScores(score.blue, score.red);
        vel.set(0, 0, 0);
        ball.position.set(0, FIELD_CFG.ballRadius, 0);
        resetTimer = 1.0;
        return;
      }
      ball.position.z = -halfL;
      vel.z = Math.abs(vel.z) * 0.92;
    } else if (ball.position.z > halfL) {
      if (inGoalMouth) {
        score.red = (score.red + 1) % 10;
        scoreboard.updateScores(score.blue, score.red);
        vel.set(0, 0, 0);
        ball.position.set(0, FIELD_CFG.ballRadius, 0);
        resetTimer = 1.0;
        return;
      }
      ball.position.z = halfL;
      vel.z = -Math.abs(vel.z) * 0.92;
    }

    for (const r of field.rods) {
      const footZ = r.z + Math.sin(r.kickAngle) * 0.38;
      const dz = ball.position.z - footZ;
      if (Math.abs(dz) > 0.36) continue;

      for (const offset of r.playerOffsets) {
        const px = r.group.position.x + offset;
        const dx = ball.position.x - px;
        if (Math.abs(dx) < 0.36) {
          const pushDir = dz >= 0 ? 1 : -1;
          ball.position.z = footZ + pushDir * 0.38;

          const kickBoost = Math.abs(r.kickVel) * 0.65;
          const baseBounce = Math.max(4.8, Math.abs(vel.z) * 0.95);
          vel.z = pushDir * (baseBounce + kickBoost);
          vel.x += dx * 7.5;
        }
      }
    }
  }

  return { update };
}
