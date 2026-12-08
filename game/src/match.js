// The match: score, clock, phases and restarts. This module owns the
// answer to "what state is the game in" — title, kickoff, play, goal
// celebration or full time — and the clock that drives it.
import { MATCH } from './config.js';
import { playGoalCheer, playWhistle } from './sound.js';

export const PHASES = {
  TITLE: 'title',
  KICKOFF: 'kickoff',
  PLAY: 'play',
  GOAL: 'goal',
  FULLTIME: 'fulltime',
};

export function createMatch() {
  return {
    phase: PHASES.TITLE,
    homeGoals: 0,
    awayGoals: 0,
    // Frames of match time elapsed (60 frames = 1 real second = 1 minute).
    elapsedFrames: 0,
    phaseFrames: 0,
    lastScorer: null,
    // The team kicking off after a goal: the one that conceded.
    kickoffTeam: 'home',
    excitement: 0,
    winner: null,
  };
}

/** Match minutes shown on the clock (0..90). */
export function matchMinutes(match) {
  return Math.min(MATCH.minutes, Math.floor(match.elapsedFrames / 60 / MATCH.secondsPerMinute));
}

export function clockText(match) {
  const minutes = matchMinutes(match);
  const seconds = Math.floor((match.elapsedFrames / 60) % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function scoreText(match) {
  return `${match.homeGoals} - ${match.awayGoals}`;
}

/** Start the match from the title screen: reset everything, kick off. */
export function startMatch(match) {
  match.homeGoals = 0;
  match.awayGoals = 0;
  match.elapsedFrames = 0;
  match.phaseFrames = 0;
  match.lastScorer = null;
  match.kickoffTeam = 'home';
  match.excitement = 0;
  match.winner = null;
  match.phase = PHASES.KICKOFF;
  playWhistle();
}

/** A goal was scored: update the score, celebrate, then kick off again. */
export function onGoal(match, team) {
  if (team === 'home') match.homeGoals += 1;
  else match.awayGoals += 1;
  match.lastScorer = team;
  match.phase = PHASES.GOAL;
  match.phaseFrames = 0;
  match.excitement = 1;
  playGoalCheer();
  if (match.homeGoals >= MATCH.winGoals || match.awayGoals >= MATCH.winGoals) {
    match.winner = team;
  }
}

/**
 * Advance the match one frame. Returns an event for the caller:
 * 'kickoff-over' when play resumes after a kickoff banner, 'fulltime' when
 * the clock or the goal limit ends the match, or null.
 */
export function updateMatch(match) {
  match.phaseFrames += 1;
  match.excitement = Math.max(0, match.excitement - 0.004);

  if (match.phase === PHASES.KICKOFF) {
    if (match.phaseFrames >= MATCH.kickoffBannerFrames) {
      match.phase = PHASES.PLAY;
      match.phaseFrames = 0;
      return 'kickoff-over';
    }
    return null;
  }

  if (match.phase === PHASES.GOAL) {
    if (match.phaseFrames >= MATCH.goalCelebrationFrames) {
      if (match.winner) {
        match.phase = PHASES.FULLTIME;
        match.phaseFrames = 0;
        playWhistle(true);
        return 'fulltime';
      }
      match.kickoffTeam = match.lastScorer === 'home' ? 'away' : 'home';
      match.phase = PHASES.KICKOFF;
      match.phaseFrames = 0;
      return 'kickoff-over';
    }
    return null;
  }

  if (match.phase === PHASES.PLAY) {
    match.elapsedFrames += 1;
    if (matchMinutes(match) >= MATCH.minutes) {
      match.phase = PHASES.FULLTIME;
      match.phaseFrames = 0;
      match.winner = match.homeGoals === match.awayGoals
        ? 'draw'
        : match.homeGoals > match.awayGoals ? 'home' : 'away';
      playWhistle(true);
      return 'fulltime';
    }
  }
  return null;
}

/** Human words for the full-time result line. */
export function resultLine(match, homeName, awayName) {
  if (match.winner === 'draw') return 'Full time — a draw, honours even.';
  if (match.winner === 'home') return `Full time — ${homeName} win ${match.homeGoals}-${match.awayGoals}!`;
  if (match.winner === 'away') return `Full time — ${awayName} win ${match.awayGoals}-${match.homeGoals}!`;
  return 'Full time.';
}
