// Keyboard and mouse state for Sunset Cup Soccer. The game polls this
// module once a frame; nothing here draws or moves a player, it only records
// what the person at the keyboard and mouse is doing right now.

const keysDown = new Set();
const pressed = new Set();
let mouseX = 0;
let mouseY = 0;
let mouseClicked = null;
let mouseClickedFrame = -1;
let frameCount = 0;

export const KEYMAP = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  shoot: ['Space'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  restart: ['KeyR'],
  start: ['Enter'],
};

/** Call once at boot: wires the listeners onto the window. */
export function attachInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keysDown.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keysDown.clear();
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouseClicked = { x: mouseX, y: mouseY, button: event.button };
    mouseClickedFrame = frameCount;
  });
}

function held(codes) {
  return codes.some((code) => keysDown.has(code));
}

/** Read the movement keys as a unit vector (-1..1 on each axis). */
export function moveVector() {
  const x = (held(KEYMAP.right) ? 1 : 0) - (held(KEYMAP.left) ? 1 : 0);
  const y = (held(KEYMAP.down) ? 1 : 0) - (held(KEYMAP.up) ? 1 : 0);
  const length = Math.hypot(x, y);
  if (length === 0) return { x: 0, y: 0 };
  return { x: x / length, y: y / length };
}

export function sprintHeld() {
  return held(KEYMAP.sprint);
}

/** True only on the frame the key went down (edge trigger). */
export function wasPressed(action) {
  return KEYMAP[action].some((code) => pressed.has(code));
}

/** Mouse position in canvas coordinates. */
export function mousePosition() {
  return { x: mouseX, y: mouseY };
}

/** The click of this frame, or null. Left button passes, so callers check. */
export function consumeClick() {
  if (mouseClicked && mouseClickedFrame === frameCount) {
    const click = mouseClicked;
    mouseClicked = null;
    return click;
  }
  return null;
}

/** Call at the end of every frame: advances the frame counter and clears edges. */
export function endFrame() {
  frameCount += 1;
  pressed.clear();
  if (mouseClicked && mouseClickedFrame < frameCount) mouseClicked = null;
}
