// The football: position, velocity, wall bounces and goal detection.
// The ball knows the pitch geometry and the two goal mouths; it reports a
// goal to its caller instead of changing the score itself.
import { BALL, PITCH } from './config.js';

export function createBall() {
  return {
    x: PITCH.x + PITCH.width / 2,
    y: PITCH.y + PITCH.height / 2,
    vx: 0,
    vy: 0,
    radius: BALL.radius,
    // Who touched it last, 'home' | 'away' | null: used for kickoff resets.
    lastTouch: null,
    spin: 0,
  };
}

export function resetBall(ball, x, y) {
  ball.x = x;
  ball.y = y;
  ball.vx = 0;
  ball.vy = 0;
  ball.lastTouch = null;
  ball.spin = 0;
}

/** Add an impulse to the ball, capped at its top speed. */
export function kickBall(ball, dx, dy, power, team) {
  const length = Math.hypot(dx, dy) || 1;
  ball.vx += (dx / length) * power;
  ball.vy += (dy / length) * power;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx = (ball.vx / speed) * BALL.maxSpeed;
    ball.vy = (ball.vy / speed) * BALL.maxSpeed;
  }
  ball.lastTouch = team;
  ball.spin = Math.max(-1, Math.min(1, dx * 0.02));
}

function inGoalMouth(y) {
  const top = PITCH.y + (PITCH.height - PITCH.goalWidth) / 2;
  return y > top && y < top + PITCH.goalWidth;
}

/**
 * Move the ball one frame. Returns 'home' when the Foxes scored (ball in
 * the right-hand goal), 'away' when the Gulls scored, or null.
 */
export function updateBall(ball) {
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= 1 - BALL.friction * 0.06;
  ball.vy *= 1 - BALL.friction * 0.06;
  if (Math.abs(ball.vx) < 0.05) ball.vx = 0;
  if (Math.abs(ball.vy) < 0.05) ball.vy = 0;

  const left = PITCH.x;
  const right = PITCH.x + PITCH.width;
  const top = PITCH.y;
  const bottom = PITCH.y + PITCH.height;
  const r = ball.radius;

  // Goals: the ball crosses the line inside the mouth, into the net.
  if (ball.x - r <= left - PITCH.goalDepth && inGoalMouth(ball.y)) return 'away';
  if (ball.x + r >= right + PITCH.goalDepth && inGoalMouth(ball.y)) return 'home';
  if (ball.x - r <= left - PITCH.goalDepth && !inGoalMouth(ball.y)) {
    ball.x = left - PITCH.goalDepth + r;
    ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x + r >= right + PITCH.goalDepth && !inGoalMouth(ball.y)) {
    ball.x = right + PITCH.goalDepth - r;
    ball.vx = -Math.abs(ball.vx) * 0.55;
  }

  // Side lines and the goal-line outside the mouth: bounce back in.
  if (ball.x - r < left && inGoalMouth(ball.y)) {
    // Inside the mouth but not deep enough to count: let it travel into the net.
  } else if (ball.x - r < left) {
    ball.x = left + r;
    ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x + r > right && inGoalMouth(ball.y)) {
    // Same: travelling into the right-hand net.
  } else if (ball.x + r > right) {
    ball.x = right - r;
    ball.vx = -Math.abs(ball.vx) * 0.6;
  }
  if (ball.y - r < top) {
    ball.y = top + r;
    ball.vy = Math.abs(ball.vy) * 0.6;
  }
  if (ball.y + r > bottom) {
    ball.y = bottom - r;
    ball.vy = -Math.abs(ball.vy) * 0.6;
  }
  return null;
}

/** How fast the ball is travelling, for the renderer's motion blur. */
export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}
