// Sunset Cup Soccer: the main loop and the wiring between the modules.
// Boots the canvas, owns the game object, steps the match once a frame and
// draws the pitch, the players, the ball and the overlays in that order.
import { AWAY_TEAM, CANVAS, HOME_TEAM, PITCH } from './config.js';
import { attachInput, consumeClick, endFrame, moveVector, mousePosition, sprintHeld, wasPressed } from './input.js';
import { ballSpeed, createBall, resetBall, updateBall } from './ball.js';
import {
  allPlayers, ballCarrier, createTeams, dribbleBallWithCarrier, giveBallTo,
  moveControlled, passToward, pickControlled, resetPositions, shootAtGoal,
  updatePlayers,
} from './players.js';
import { drawCrowd, drawPitch } from './pitch.js';
import { PHASES, createMatch, onGoal, startMatch, updateMatch } from './match.js';
import { drawBall, drawFullTime, drawHud, drawPhaseBanner, drawPlayer, drawScoreboard, drawTitle } from './render.js';
import { applyShotPreset } from './shots.js';
import { unlockSound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const ball = createBall();
const teams = createTeams(HOME_TEAM, AWAY_TEAM);
const match = createMatch();

let controlled = null;
let frame = 0;
let lastStatus = '';

const game = {
  ball,
  teams,
  match,
  resetKickoff(team) {
    resetPositions(teams);
    resetBall(ball, PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2);
    const kickoffPlayer = team === 'home' ? teams.home[3] : teams.away[3];
    giveBallTo(kickoffPlayer, ball);
    controlled = pickControlled(teams, ball);
  },
  startFromTitle() {
    startMatch(match);
    this.resetKickoff('home');
  },
};

attachInput(canvas);
applyShotPreset(game);

// Read-only debug handle for playtesting: ball, controlled player and the
// squads' positions. It changes nothing about the game.
window.__sunsetCup = {
  state() {
    return {
      phase: match.phase,
      score: [match.homeGoals, match.awayGoals],
      minutes: Math.floor(match.elapsedFrames / 60),
      ball: { x: Math.round(ball.x), y: Math.round(ball.y), vx: +ball.vx.toFixed(2), vy: +ball.vy.toFixed(2) },
      controlled: controlled ? controlled.number : null,
      home: teams.home.map((p) => ({ n: p.number, x: Math.round(p.x), y: Math.round(p.y), ball: p.hasBall })),
      away: teams.away.map((p) => ({ n: p.number, x: Math.round(p.x), y: Math.round(p.y), ball: p.hasBall })),
    };
  },
};

/** Keep the screen-reader status line in step with the match. */
function announce() {
  let text;
  if (match.phase === PHASES.TITLE) {
    text = 'Sunset Cup Soccer. Ember Foxes against Harbor Gulls. Press Enter to kick off.';
  } else if (match.phase === PHASES.FULLTIME) {
    text = `Full time. Ember Foxes ${match.homeGoals}, Harbor Gulls ${match.awayGoals}. Press R to play again.`;
  } else {
    text = `Ember Foxes ${match.homeGoals}, Harbor Gulls ${match.awayGoals}. Clock ${String(Math.floor(match.elapsedFrames / 60)).padStart(2, '0')} minutes.`;
  }
  if (text !== lastStatus) {
    statusEl.textContent = text;
    lastStatus = text;
  }
}

function handleInput() {
  if (match.phase === PHASES.TITLE) {
    if (wasPressed('start') || consumeClick()) {
      unlockSound();
      game.startFromTitle();
    }
    return;
  }
  if (match.phase === PHASES.FULLTIME) {
    if (wasPressed('restart') || consumeClick()) {
      unlockSound();
      game.startFromTitle();
    }
    return;
  }
  if (match.phase !== PHASES.PLAY) return;
  if (!controlled) controlled = pickControlled(teams, ball);
  if (wasPressed('restart')) {
    game.startFromTitle();
    return;
  }
  const vector = moveVector();
  moveControlled(controlled, ball, vector, sprintHeld());
  if (controlled.hasBall) {
    if (wasPressed('shoot')) shootAtGoal(controlled, ball);
    const click = consumeClick();
    if (click) {
      const pos = mousePosition();
      passToward(controlled, teams, ball, pos.x, pos.y);
    }
  } else {
    consumeClick();
  }
}

function step() {
  frame += 1;
  handleInput();
  if (match.phase === PHASES.PLAY || match.phase === PHASES.KICKOFF || match.phase === PHASES.GOAL) {
    const event = updateMatch(match);
    if (event === 'kickoff-over' && match.phase === PHASES.PLAY) {
      // Play resumes: the kickoff player already holds the ball.
    }
    if (match.phase === PHASES.PLAY) {
      // A loose ball is picked up by the first player who reaches it —
      // but only when it is moving slowly: a shot or a clearance is
      // travelling too fast to trap, so its kicker cannot catch it back
      // on the very next frame.
      const carrier = ballCarrier(teams);
      if (!carrier && ballSpeed(ball) < 7) {
        for (const player of allPlayers(teams)) {
          if (Math.hypot(player.x - ball.x, player.y - ball.y) < 22) {
            player.hasBall = true;
            ball.lastTouch = player.team;
            break;
          }
        }
      }
      updatePlayers(teams, ball, controlled);
      dribbleBallWithCarrier(teams, ball);
      // The controlled player may have lost the ball to a tackle: re-pick
      // the nearest home outfield player to the ball.
      if (controlled && controlled.team === 'home' && !controlled.hasBall) {
        const fresh = pickControlled(teams, ball);
        if (fresh !== controlled) {
          controlled.controlled = false;
          controlled = fresh;
        }
      }
      const scorer = updateBall(ball);
      if (scorer) {
        for (const p of allPlayers(teams)) p.hasBall = false;
        onGoal(match, scorer);
      }
    }
  }
  if (controlled) controlled.controlled = true;
  announce();
  draw();
  endFrame();
  requestAnimationFrame(step);
}

function draw() {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  drawCrowd(ctx, frame, match.excitement);
  drawPitch(ctx);
  for (const player of allPlayers(teams)) {
    drawPlayer(ctx, player, player === controlled && match.phase !== PHASES.TITLE);
  }
  drawBall(ctx, ball);
  drawScoreboard(ctx, match);
  if (match.phase === PHASES.TITLE) drawTitle(ctx);
  else if (match.phase === PHASES.FULLTIME) drawFullTime(ctx, match);
  else drawPhaseBanner(ctx, match);
  drawHud(ctx, controlled, match);
}

requestAnimationFrame(step);
