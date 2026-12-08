// Screenshot presets for Sunset Cup Soccer. The game reads ?shot= from
// the page URL, so a screenshot run can ask for an exact moment — kickoff,
// a goal, or full time — without playing the whole match by hand. The
// presets only set state the game itself can reach; nothing is faked.
import { PHASES } from './match.js';

function setKickoff(game, scorer) {
  game.match.phase = PHASES.KICKOFF;
  game.match.phaseFrames = 0;
  game.match.homeGoals = scorer === 'home' ? 1 : 0;
  game.match.awayGoals = scorer === 'away' ? 1 : 0;
  game.resetKickoff(game.match.kickoffTeam);
}

function setGoal(game) {
  game.match.homeGoals = 2;
  game.match.awayGoals = 1;
  game.match.lastScorer = 'home';
  game.match.phase = PHASES.GOAL;
  game.match.phaseFrames = 30;
  game.match.excitement = 1;
  game.match.elapsedFrames = 62 * 60;
  // Park the ball in the right-hand net for the goal frame.
  game.ball.x = 96 + 1088 + 18;
  game.ball.y = 132 + 278;
  game.ball.vx = 0;
  game.ball.vy = 0;
}

function setFullTime(game) {
  game.match.homeGoals = 3;
  game.match.awayGoals = 1;
  game.match.winner = 'home';
  game.match.phase = PHASES.FULLTIME;
  game.match.phaseFrames = 0;
  game.match.elapsedFrames = 90 * 60;
  game.match.excitement = 0.4;
}

/** Apply the ?shot= preset named by the URL, if there is one. */
export function applyShotPreset(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  // Skip the title screen for every preset: the shot is the match itself.
  if (game.match.phase === PHASES.TITLE) {
    game.startFromTitle();
  }
  if (shot === 'cover' || shot === 'kickoff') {
    setKickoff(game, null);
    game.match.elapsedFrames = 4 * 60;
  } else if (shot === 'play') {
    game.match.phase = PHASES.PLAY;
    game.match.phaseFrames = 0;
    game.match.elapsedFrames = 34 * 60;
    // Midfield tussle: the ball loose near the centre spot.
    game.ball.x = 96 + 1088 / 2 + 60;
    game.ball.y = 132 + 278 + 40;
    game.ball.vx = 2.5;
    game.ball.vy = 1.2;
    game.ball.lastTouch = null;
    for (const p of [...game.teams.home, ...game.teams.away]) p.hasBall = false;
  } else if (shot === 'goal') {
    setGoal(game);
  } else if (shot === 'end' || shot === 'fulltime') {
    setFullTime(game);
  } else {
    return null;
  }
  return shot;
}
