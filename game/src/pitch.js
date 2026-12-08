// The pitch: mown stripes, white markings, goals, corner flags and the
// crowd in the stands. Everything here is drawn with Canvas 2D shapes, so
// the game ships no image files at all.
import { COLORS, PITCH } from './config.js';

function stripeGrass(ctx) {
  const stripes = 11;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? COLORS.grassLight : COLORS.grassDark;
    ctx.fillRect(
      PITCH.x + (i * PITCH.width) / stripes,
      PITCH.y,
      PITCH.width / stripes + 1,
      PITCH.height,
    );
  }
}

function pitchLines(ctx) {
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.width / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, PITCH.centerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.line;
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes, six-yard boxes and penalty spots, both ends.
  for (const side of [0, 1]) {
    const left = side === 0;
    const boxX = left ? PITCH.x : PITCH.x + PITCH.width - PITCH.boxWidth;
    ctx.strokeRect(boxX, PITCH.y + (PITCH.height - PITCH.boxHeight) / 2, PITCH.boxWidth, PITCH.boxHeight);
    const sixX = left ? PITCH.x : PITCH.x + PITCH.width - PITCH.sixYardWidth;
    ctx.strokeRect(sixX, PITCH.y + (PITCH.height - PITCH.sixYardHeight) / 2, PITCH.sixYardWidth, PITCH.sixYardHeight);
    const spotX = left ? PITCH.x + PITCH.spotDistance : PITCH.x + PITCH.width - PITCH.spotDistance;
    ctx.beginPath();
    ctx.arc(spotX, PITCH.y + PITCH.height / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    // The penalty arc.
    ctx.beginPath();
    ctx.arc(spotX, PITCH.y + PITCH.height / 2, 62, left ? -0.9 : Math.PI - 0.9, left ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    // Corner arcs.
    const cx = left ? PITCH.x : PITCH.x + PITCH.width;
    for (const cy of [PITCH.y, PITCH.y + PITCH.height]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawGoals(ctx) {
  const goalTop = PITCH.y + (PITCH.height - PITCH.goalWidth) / 2;
  for (const side of [0, 1]) {
    const left = side === 0;
    const netX = left ? PITCH.x - PITCH.goalDepth : PITCH.x + PITCH.width;
    // Net: pale mesh behind the goal line.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(netX, goalTop, PITCH.goalDepth, PITCH.goalWidth);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(netX + (i * PITCH.goalDepth) / 5, goalTop);
      ctx.lineTo(netX + (i * PITCH.goalDepth) / 5, goalTop + PITCH.goalWidth);
      ctx.stroke();
    }
    for (let i = 1; i < 7; i += 1) {
      ctx.beginPath();
      ctx.moveTo(netX, goalTop + (i * PITCH.goalWidth) / 7);
      ctx.lineTo(netX + PITCH.goalDepth, goalTop + (i * PITCH.goalWidth) / 7);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(left ? PITCH.x : PITCH.x + PITCH.width, goalTop);
    ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.width, goalTop + PITCH.goalWidth);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(netX, goalTop);
    ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.width, goalTop);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(netX, goalTop + PITCH.goalWidth);
    ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.width, goalTop + PITCH.goalWidth);
    ctx.stroke();
  }
}

function cornerFlags(ctx) {
  const corners = [
    [PITCH.x, PITCH.y],
    [PITCH.x + PITCH.width, PITCH.y],
    [PITCH.x, PITCH.y + PITCH.height],
    [PITCH.x + PITCH.width, PITCH.y + PITCH.height],
  ];
  for (const [cx, cy] of corners) {
    const inX = cx < PITCH.x + PITCH.width / 2 ? 1 : -1;
    const inY = cy < PITCH.y + PITCH.height / 2 ? 1 : -1;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + inX * 4, cy + inY * -26);
    ctx.stroke();
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(cx + inX * 4, cy + inY * -26);
    ctx.lineTo(cx + inX * 4 + inX * 16, cy + inY * -22);
    ctx.lineTo(cx + inX * 4, cy + inY * -14);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * The crowd: rows of coloured dots in the stands that ring the pitch.
 * `excitement` (0..1) makes them bounce; a goal sends it to 1.
 */
export function drawCrowd(ctx, frame, excitement) {
  const palette = [COLORS.crowdA, COLORS.crowdB, COLORS.crowdC, COLORS.crowdD];
  const top = 8;
  const bandH = 34;
  const drawRow = (y, count, offset) => {
    for (let i = 0; i < count; i += 1) {
      const x = 30 + (i + 0.5) * ((1280 - 60) / count);
      const bounce = excitement > 0.05
        ? Math.abs(Math.sin((frame + i * 3 + offset) * 0.18)) * excitement * 9
        : 0;
      ctx.fillStyle = palette[(i * 7 + offset) % palette.length];
      ctx.beginPath();
      ctx.arc(x, y - bounce, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  ctx.fillStyle = COLORS.stand;
  ctx.fillRect(0, 0, 1280, PITCH.y - 14);
  ctx.fillRect(0, PITCH.y + PITCH.height + 14, 1280, 800 - PITCH.y - PITCH.height - 14);
  ctx.fillStyle = COLORS.standRoof;
  ctx.fillRect(0, 0, 1280, 6);
  drawRow(top + bandH * 0.55, 46, 0);
  drawRow(top + bandH * 1.45, 46, 5);
  drawRow(PITCH.y + PITCH.height + 26, 46, 2);
  drawRow(PITCH.y + PITCH.height + 58, 46, 9);
  // Side stands: narrow strips left and right of the pitch.
  ctx.fillStyle = COLORS.stand;
  ctx.fillRect(0, PITCH.y, PITCH.x - 14, PITCH.height);
  ctx.fillRect(PITCH.x + PITCH.width + 14, PITCH.y, 1280 - PITCH.x - PITCH.width - 14, PITCH.height);
  for (let i = 0; i < 16; i += 1) {
    const y = PITCH.y + 20 + i * ((PITCH.height - 40) / 15);
    ctx.fillStyle = palette[(i * 5 + 1) % palette.length];
    ctx.beginPath();
    ctx.arc(38, y, 4.5, 0, Math.PI * 2);
    ctx.arc(1280 - 38, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The whole pitch: grass, markings, goals and flags, in that order. */
export function drawPitch(ctx) {
  stripeGrass(ctx);
  pitchLines(ctx);
  drawGoals(ctx);
  cornerFlags(ctx);
}
