// Sunset Cup Soccer: every tunable number for the match lives here, so the
// other modules read one shared shape of the game instead of magic numbers.
export const CANVAS = { width: 1280, height: 800 };

// The pitch sits inside the canvas with room for the stands around it and
// the scoreboard above it. The match is played left to right: the Foxes
// attack the right-hand goal, the Gulls attack the left-hand goal.
export const PITCH = {
  x: 96,
  y: 132,
  width: 1088,
  height: 556,
  goalWidth: 168,
  goalDepth: 30,
  centerRadius: 82,
  boxWidth: 168,
  boxHeight: 300,
  sixYardWidth: 72,
  sixYardHeight: 176,
  spotDistance: 118,
};

export const BALL = {
  radius: 9,
  friction: 0.4,
  maxSpeed: 15,
  kickPower: 13.5,
  passPower: 8.5,
  shotPower: 15.5,
  dribbleOffset: 16,
};

export const PLAYER = {
  radius: 15,
  walkSpeed: 3.1,
  sprintSpeed: 4.6,
  staminaMax: 100,
  sprintDrain: 0.55,
  staminaRegen: 0.28,
  stealCooldown: 48,
  controlSwitchDelay: 24,
};

// A 90-second match, shown as a 90-minute clock: one real second is one
// match minute. First to three goals ends the match early.
export const MATCH = {
  minutes: 90,
  secondsPerMinute: 1,
  winGoals: 3,
  goalCelebrationFrames: 150,
  kickoffBannerFrames: 75,
};

// Original teams, invented for this game. No real club, no commercial name.
export const HOME_TEAM = {
  name: 'Ember Foxes',
  short: 'FOX',
  jersey: '#ff7a1a',
  trim: '#fff3e0',
  shorts: '#7a2d00',
  socks: '#ff7a1a',
};

export const AWAY_TEAM = {
  name: 'Harbor Gulls',
  short: 'GUL',
  jersey: '#2aa7ff',
  trim: '#eaf6ff',
  shorts: '#0b3d66',
  socks: '#2aa7ff',
};

export const COLORS = {
  grassLight: '#3fae5a',
  grassDark: '#379e4e',
  line: 'rgba(255,255,255,0.92)',
  stand: '#1d2b45',
  standRoof: '#27395c',
  crowdA: '#ffd166',
  crowdB: '#ef476f',
  crowdC: '#8ecae6',
  crowdD: '#f8f9fa',
  board: '#101827',
  boardEdge: '#f5c542',
  ball: '#ffffff',
  ballPatch: '#1d2b45',
  shadow: 'rgba(0,0,0,0.28)',
};
