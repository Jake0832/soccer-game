// The players: formations, movement, stamina, tackling and the simple AI
// that runs the nine players the person is not controlling. One module owns
// every decision a footballer makes, so match.js only asks for the result.
import { BALL, PITCH, PLAYER } from './config.js';
import { kickBall } from './ball.js';
import { playKick } from './sound.js';

const HOME_ATTACK = 1;
const AWAY_ATTACK = -1;

// Formation spots as fractions of the pitch, from each team's own goal.
// [goalkeeper, left back, right back, midfielder, striker]
const FORMATION = [
  { x: 0.05, y: 0.5 },
  { x: 0.3, y: 0.22 },
  { x: 0.3, y: 0.78 },
  { x: 0.55, y: 0.5 },
  { x: 0.72, y: 0.5 },
];

const NUMBERS = [1, 4, 2, 8, 9];

export function createPlayer(team, index, teamDef) {
  const spot = FORMATION[index];
  const attack = team === 'home' ? HOME_ATTACK : AWAY_ATTACK;
  const baseX = attack === 1
    ? PITCH.x + spot.x * PITCH.width
    : PITCH.x + (1 - spot.x) * PITCH.width;
  return {
    team,
    index,
    number: NUMBERS[index],
    name: teamDef.name,
    x: baseX,
    y: PITCH.y + spot.y * PITCH.height,
    homeX: baseX,
    homeY: PITCH.y + spot.y * PITCH.height,
    vx: 0,
    vy: 0,
    facing: attack,
    role: index === 0 ? 'goalkeeper' : index === 4 ? 'striker' : index === 3 ? 'midfielder' : 'defender',
    stamina: PLAYER.staminaMax,
    stealCooldown: 0,
    kickCooldown: 0,
    controlled: false,
    hasBall: false,
  };
}

export function createTeams(homeDef, awayDef) {
  const home = homeDef && awayDef
    ? [0, 1, 2, 3, 4].map((i) => createPlayer('home', i, homeDef))
    : [];
  const away = [0, 1, 2, 3, 4].map((i) => createPlayer('away', i, awayDef));
  return { home, away };
}

export function allPlayers(teams) {
  return [...teams.home, ...teams.away];
}

export function resetPositions(teams) {
  for (const player of allPlayers(teams)) {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0;
    player.vy = 0;
    player.stamina = PLAYER.staminaMax;
    player.stealCooldown = 0;
    player.kickCooldown = 0;
    player.hasBall = false;
    player.controlled = false;
  }
}

function clampToPitch(player) {
  const margin = PLAYER.radius;
  player.x = Math.max(PITCH.x + margin, Math.min(PITCH.x + PITCH.width - margin, player.x));
  player.y = Math.max(PITCH.y + margin, Math.min(PITCH.y + PITCH.height - margin, player.y));
}

function moveToward(player, tx, ty, speed) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  // Ease toward the target velocity instead of adding acceleration: the
  // top speed is exactly `speed`, never a runaway from stacked accel.
  let tvx = 0;
  let tvy = 0;
  if (dist >= 4) {
    tvx = (dx / dist) * speed;
    tvy = (dy / dist) * speed;
  }
  player.vx += (tvx - player.vx) * 0.3;
  player.vy += (tvy - player.vy) * 0.3;
}

function applyMotion(player) {
  player.x += player.vx;
  player.y += player.vy;
  if (Math.abs(player.vx) > 0.4) player.facing = player.vx > 0 ? 1 : -1;
  clampToPitch(player);
  if (player.stealCooldown > 0) player.stealCooldown -= 1;
  if (player.kickCooldown > 0) player.kickCooldown -= 1;
}

/** The goal a team attacks: the Foxes shoot right, the Gulls shoot left. */
export function attackGoalX(team) {
  return team === 'home' ? PITCH.x + PITCH.width : PITCH.x;
}

export function opponentGoalCenter(team) {
  return { x: attackGoalX(team), y: PITCH.y + PITCH.height / 2 };
}

function distanceToBall(player, ball) {
  return Math.hypot(ball.x - player.x, ball.y - player.y);
}

/** Which home outfield player should the person control? Nearest to the ball. */
export function pickControlled(teams, ball) {
  let best = null;
  let bestDist = Infinity;
  for (const player of teams.home) {
    if (player.role === 'goalkeeper') continue;
    const d = distanceToBall(player, ball);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

/** A shot at the goal the player's team attacks, aimed slightly off-centre. */
export function shootAtGoal(player, ball) {
  if (player.kickCooldown > 0) return false;
  const goal = opponentGoalCenter(player.team);
  const aimY = goal.y + (Math.random() - 0.5) * PITCH.goalWidth * 0.55;
  kickBall(ball, goal.x - ball.x, aimY - ball.y, BALL.shotPower, player.team);
  player.kickCooldown = 26;
  player.hasBall = false;
  playKick();
  return true;
}

/** Pass to the teammate best placed in the given direction. */
export function passToward(player, teams, ball, tx, ty) {
  if (player.kickCooldown > 0) return false;
  const mates = (player.team === 'home' ? teams.home : teams.away)
    .filter((mate) => mate !== player);
  let best = null;
  let bestScore = -Infinity;
  for (const mate of mates) {
    const dx = mate.x - player.x;
    const dy = mate.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 30) continue;
    const dirX = tx - player.x;
    const dirY = ty - player.y;
    const dirLen = Math.hypot(dirX, dirY) || 1;
    const alignment = (dx * dirX + dy * dirY) / (dist * dirLen);
    const forward = player.team === 'home' ? dx : -dx;
    const score = alignment * 2 + forward / 400 - dist / 900;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  if (!best) return false;
  kickBall(ball, best.x - ball.x, best.y - ball.y, BALL.passPower, player.team);
  player.kickCooldown = 20;
  player.hasBall = false;
  playKick();
  return true;
}

// ---- the AI: one frame of decisions for a player nobody controls ----

function goalkeeperAI(player, ball, teams) {
  // A goalkeeper who has caught the ball clears it upfield instead of
  // standing on it while the other team crowds the goalmouth.
  if (player.hasBall) {
    if (player.kickCooldown === 0) {
      const goal = opponentGoalCenter(player.team);
      kickBall(ball, goal.x - ball.x, (goal.y - ball.y) * 0.4 + (Math.random() - 0.5) * 320, 12, player.team);
      player.hasBall = false;
      player.kickCooldown = 45;
      playKick();
    }
    return;
  }
  const ownGoalX = player.team === 'home' ? PITCH.x : PITCH.x + PITCH.width;
  const guardX = player.team === 'home'
    ? ownGoalX + 26
    : ownGoalX - 26;
  const ballComing = player.team === 'home' ? ball.vx < -2 : ball.vx > 2;
  const nearBall = distanceToBall(player, ball) < 130;
  let targetY = PITCH.y + PITCH.height / 2 + (ball.y - (PITCH.y + PITCH.height / 2)) * 0.55;
  let targetX = guardX;
  if (ballComing && nearBall) {
    targetX = ball.x;
    targetY = ball.y;
  }
  moveToward(player, targetX, targetY, PLAYER.walkSpeed * 0.9);
}

function outfieldAI(player, ball, teams, controlled) {
  const hasBallTeam = ball.lastTouch;
  const myTeamHasIt = hasBallTeam === player.team;
  const iAmCarrier = player.hasBall;
  const goal = opponentGoalCenter(player.team);

  if (iAmCarrier) {
    // Dribble upfield, shoot when close, pass when crowded.
    const distToGoal = Math.hypot(goal.x - player.x, goal.y - player.y);
    const nearestFoe = closestOpponent(player, teams);
    const pressured = nearestFoe && Math.hypot(nearestFoe.x - player.x, nearestFoe.y - player.y) < 46;
    if (distToGoal < 210 && player.kickCooldown === 0) {
      shootAtGoal(player, ball);
      return;
    }
    if (pressured && Math.random() < 0.06) {
      passToward(player, teams, ball, goal.x, goal.y + (Math.random() - 0.5) * 240);
      return;
    }
    moveToward(player, goal.x, player.y + (goal.y - player.y) * 0.35, PLAYER.walkSpeed);
    return;
  }

  if (myTeamHasIt) {
    // Support: push into space ahead of the ball, staying onside of the play.
    const shift = player.team === 'home' ? 90 : -90;
    const tx = Math.max(PITCH.x + 40, Math.min(PITCH.x + PITCH.width - 40, player.homeX + shift * 0.6 + (ball.x - (PITCH.x + PITCH.width / 2)) * 0.25));
    const ty = player.homeY + (ball.y - (PITCH.y + PITCH.height / 2)) * 0.3;
    moveToward(player, tx, ty, PLAYER.walkSpeed * 0.8);
    return;
  }

  // Defending: the closest two press the ball, the rest drop to their spots.
  const mates = player.team === 'home' ? teams.home : teams.away;
  const pressers = [...mates]
    .filter((m) => m.role !== 'goalkeeper' && m !== controlled)
    .sort((a, b) => distanceToBall(a, ball) - distanceToBall(b, ball))
    .slice(0, 2);
  if (pressers.includes(player)) {
    // Pressers run just slower than the ball carrier, so a good dribble
    // can beat them; the tackle itself is a chance, not a certainty.
    const speed = player.stamina > 25 ? PLAYER.walkSpeed * 0.92 : PLAYER.walkSpeed * 0.8;
    moveToward(player, ball.x, ball.y, speed);
  } else {
    const dropX = player.homeX + (player.team === 'home' ? -30 : 30);
    moveToward(player, dropX, player.homeY + (ball.y - (PITCH.y + PITCH.height / 2)) * 0.25, PLAYER.walkSpeed * 0.75);
  }
}

function closestOpponent(player, teams) {
  const foes = player.team === 'home' ? teams.away : teams.home;
  let best = null;
  let bestDist = Infinity;
  for (const foe of foes) {
    const d = Math.hypot(foe.x - player.x, foe.y - player.y);
    if (d < bestDist) {
      bestDist = d;
      best = foe;
    }
  }
  return best;
}

/**
 * One frame for every player: the controlled one follows the person's input
 * (handled by the caller through moveControlled), the rest run their AI,
 * and anyone close enough to the ball carrier tries a tackle.
 */
export function updatePlayers(teams, ball, controlled) {
  for (const player of allPlayers(teams)) {
    if (player === controlled) continue;
    if (player.role === 'goalkeeper') goalkeeperAI(player, ball, teams);
    else outfieldAI(player, ball, teams, controlled);
    applyMotion(player);
  }
  tryTackles(teams, ball);
}

/** Steal the ball: a defender touching the carrier wins it, then a cooldown. */
export function tryTackles(teams, ball) {
  const carrier = allPlayers(teams).find((p) => p.hasBall);
  if (!carrier) return;
  for (const challenger of allPlayers(teams)) {
    if (challenger.team === carrier.team) continue;
    if (challenger.stealCooldown > 0) continue;
    const d = Math.hypot(challenger.x - carrier.x, challenger.y - carrier.y);
    // Close enough is only a chance each frame: the carrier can ride out
    // a challenge or sprint away instead of losing it on first contact.
    if (d < PLAYER.radius * 2 - 2 && Math.random() < 0.18) {
      carrier.hasBall = false;
      challenger.hasBall = true;
      challenger.stealCooldown = PLAYER.stealCooldown;
      carrier.stealCooldown = PLAYER.stealCooldown;
      ball.lastTouch = challenger.team;
      // The ball sticks to its new carrier's feet.
      ball.vx = challenger.vx * 0.5;
      ball.vy = challenger.vy * 0.5;
      return;
    }
  }
}

/**
 * The controlled player: move with the input vector, sprint on Shift while
 * stamina lasts, and dribble the ball when in possession.
 */
export function moveControlled(player, ball, vector, sprinting) {
  const tired = player.stamina <= 0;
  const speed = sprinting && !tired ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
  if (sprinting && !tired && (vector.x !== 0 || vector.y !== 0)) {
    player.stamina = Math.max(0, player.stamina - PLAYER.sprintDrain);
  } else {
    player.stamina = Math.min(PLAYER.staminaMax, player.stamina + PLAYER.staminaRegen);
  }
  // Ease toward the input velocity: top speed is exactly `speed`.
  player.vx += (vector.x * speed - player.vx) * 0.4;
  player.vy += (vector.y * speed - player.vy) * 0.4;
  applyMotion(player);
  if (player.hasBall) {
    // The ball rides just ahead of the carrier's feet.
    const dirX = Math.abs(player.vx) > 0.3 ? player.vx : player.facing;
    const dirY = Math.abs(player.vy) > 0.3 ? player.vy : 0;
    const len = Math.hypot(dirX, dirY) || 1;
    ball.x = player.x + (dirX / len) * BALL.dribbleOffset;
    ball.y = player.y + (dirY / len) * BALL.dribbleOffset;
    ball.vx = player.vx * 0.6;
    ball.vy = player.vy * 0.6;
  }
}

/** Give the ball to a player (used at kickoff). */
export function giveBallTo(player, ball) {
  player.hasBall = true;
  ball.lastTouch = player.team;
  ball.x = player.x + (player.team === 'home' ? BALL.dribbleOffset : -BALL.dribbleOffset);
  ball.y = player.y;
  ball.vx = 0;
  ball.vy = 0;
}

/** Who is carrying the ball right now, if anyone. */
export function ballCarrier(teams) {
  return allPlayers(teams).find((p) => p.hasBall) ?? null;
}

/** Keep a loose ball glued to an AI carrier dribbling it upfield. */
export function dribbleBallWithCarrier(teams, ball) {
  const carrier = ballCarrier(teams);
  if (!carrier || carrier.controlled) return;
  const goal = opponentGoalCenter(carrier.team);
  const dirX = goal.x - carrier.x;
  const dirY = (goal.y - carrier.y) * 0.3;
  const len = Math.hypot(dirX, dirY) || 1;
  ball.x = carrier.x + (dirX / len) * BALL.dribbleOffset;
  ball.y = carrier.y + (dirY / len) * BALL.dribbleOffset;
  ball.vx = carrier.vx * 0.6;
  ball.vy = carrier.vy * 0.6;
}
