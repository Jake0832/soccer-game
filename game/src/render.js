// The renderer: players, the ball, the scoreboard, the banners and the
// title and full-time screens. All drawing is Canvas 2D; the only text the
// game shows is drawn here, in the canvas's own font stack.
import { AWAY_TEAM, CANVAS, COLORS, HOME_TEAM, PLAYER } from './config.js';
import { ballSpeed } from './ball.js';
import { clockText, matchMinutes, resultLine, scoreText } from './match.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function teamColors(team) {
  return team === 'home' ? HOME_TEAM : AWAY_TEAM;
}

function drawShadow(ctx, x, y, radius) {
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(x, y + radius * 0.85, radius * 0.9, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** One footballer: shadow, kit circle, trim ring, number and facing tick. */
export function drawPlayer(ctx, player, isControlled) {
  const colors = teamColors(player.team);
  drawShadow(ctx, player.x, player.y, PLAYER.radius);
  if (isControlled) {
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    // A small marker above the controlled player, so the eye finds them.
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - PLAYER.radius - 16);
    ctx.lineTo(player.x - 7, player.y - PLAYER.radius - 26);
    ctx.lineTo(player.x + 7, player.y - PLAYER.radius - 26);
    ctx.closePath();
    ctx.fill();
  }
  const gradient = ctx.createRadialGradient(
    player.x - 5, player.y - 6, 3,
    player.x, player.y, PLAYER.radius,
  );
  gradient.addColorStop(0, colors.trim);
  gradient.addColorStop(0.25, colors.jersey);
  gradient.addColorStop(1, colors.shorts);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(player.x, player.y, PLAYER.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Facing tick: which way the player is looking.
  ctx.strokeStyle = colors.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(player.x + player.facing * (PLAYER.radius + 5), player.y);
  ctx.stroke();
  // Shirt number, big enough to read at a glance.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 1);
}

/** The ball: white with dark patches, a shadow, and a speed smear. */
export function drawBall(ctx, ball) {
  const speed = ballSpeed(ball);
  drawShadow(ctx, ball.x, ball.y, ball.radius);
  if (speed > 6) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ball.x - ball.vx * 1.4, ball.y - ball.vy * 1.4);
    ctx.lineTo(ball.x, ball.y);
    ctx.stroke();
  }
  const gradient = ctx.createRadialGradient(
    ball.x - 3, ball.y - 4, 2,
    ball.x, ball.y, ball.radius,
  );
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#d7dee8');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLORS.ballPatch;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - 5, ball.y - 4, 1.8, 0, Math.PI * 2);
  ctx.arc(ball.x + 5, ball.y + 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

/** The scoreboard: team names, the score and the clock, big and centred. */
export function drawScoreboard(ctx, match) {
  const w = 560;
  const h = 64;
  const x = (CANVAS.width - w) / 2;
  const y = 34;
  ctx.fillStyle = COLORS.board;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.boardEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = HOME_TEAM.jersey;
  ctx.textAlign = 'right';
  ctx.fillText(HOME_TEAM.short, x + 150, y + h / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(scoreText(match), x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = AWAY_TEAM.jersey;
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(AWAY_TEAM.short, x + w - 150, y + h / 2 + 1);
  // Clock in its own chip on the right of the board.
  ctx.fillStyle = '#0b1220';
  roundRect(ctx, x + w + 14, y, 110, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 30px system-ui, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(clockText(match), x + w + 14 + 55, y + h / 2 + 1);
  // Full team names under the board, small.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${HOME_TEAM.name}  vs  ${AWAY_TEAM.name}  ·  Sunset Cup  ·  first to 3 or 90:00`, CANVAS.width / 2, y + h + 20);
}

function banner(ctx, big, small) {
  const w = 620;
  const h = 118;
  const x = (CANVAS.width - w) / 2;
  const y = (CANVAS.height - h) / 2 - 40;
  ctx.fillStyle = 'rgba(10,16,28,0.88)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.boardEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(big, CANVAS.width / 2, y + 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(small, CANVAS.width / 2, y + 88);
}

/** The kickoff, goal and full-time overlays, one per phase. */
export function drawPhaseBanner(ctx, match) {
  if (match.phase === 'kickoff') {
    banner(ctx, 'KICK OFF', match.kickoffTeam === 'home' ? 'Ember Foxes to start' : 'Harbor Gulls to start');
  } else if (match.phase === 'goal') {
    const scorer = match.lastScorer === 'home' ? HOME_TEAM.name : AWAY_TEAM.name;
    banner(ctx, 'GOAL!', `${scorer} score — ${scoreText(match)}`);
  }
}

/** Title screen: the game name, the teams, the controls. */
export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(8,12,22,0.72)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('SUNSET CUP SOCCER', CANVAS.width / 2, 200);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText('Ember Foxes  vs  Harbor Gulls', CANVAS.width / 2, 262);
  ctx.font = '21px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('A 90-minute match in 90 seconds. First to 3 goals wins.', CANVAS.width / 2, 312);
  ctx.fillText('Move: WASD or arrow keys      Shoot: Space      Pass: click where to pass', CANVAS.width / 2, 352);
  ctx.fillText('Sprint: hold Shift (watch your stamina)      Restart: R', CANVAS.width / 2, 388);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to kick off', CANVAS.width / 2, 452);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('You control the Foxes — the ringed player. Your mates and the Gulls play themselves.', CANVAS.width / 2, 500);
}

/** Full-time screen: the result, the score and how to play again. */
export function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(8,12,22,0.78)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('FULL TIME', CANVAS.width / 2, 260);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`${HOME_TEAM.short} ${scoreText(match)} ${AWAY_TEAM.short}`, CANVAS.width / 2, 330);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(resultLine(match, HOME_TEAM.name, AWAY_TEAM.name), CANVAS.width / 2, 388);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press R to play again', CANVAS.width / 2, 448);
}

/** Bottom hint bar: controls plus the controlled player's stamina. */
export function drawHud(ctx, controlled, match) {
  const y = CANVAS.height - 30;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · Space shoot · Click pass · Shift sprint · R restart', 24, y);
  if (controlled && match.phase === 'play') {
    const label = 'STAMINA';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(label, CANVAS.width - 218, y);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    roundRect(ctx, CANVAS.width - 208, y - 8, 184, 16, 8);
    ctx.fill();
    const frac = Math.max(0, controlled.stamina / PLAYER.staminaMax);
    ctx.fillStyle = frac > 0.35 ? '#7bd88a' : '#ef476f';
    roundRect(ctx, CANVAS.width - 208, y - 8, 184 * frac, 16, 8);
    ctx.fill();
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`${matchMinutes(match)}'`, CANVAS.width - 24, 24);
}
