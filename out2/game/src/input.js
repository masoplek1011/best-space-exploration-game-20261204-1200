// Star Atlas — keyboard and mouse input.
// Keyboard flies the probe directly; the mouse aims it (hold to thrust
// toward the cursor) and a click scans. All state lives in one object the
// game loop reads once per fixed step.
export function createInput() {
  return {
    thrust: false,
    turnLeft: false,
    turnRight: false,
    scanPressed: false,
    confirmPressed: false,
    restartPressed: false,
    mouseDown: false,
    mouseX: 0,
    mouseY: 0,
    mouseMoved: false,
  };
}

const KEY_ACTIONS = {
  KeyW: 'thrust',
  ArrowUp: 'thrust',
  KeyA: 'turnLeft',
  ArrowLeft: 'turnLeft',
  KeyD: 'turnRight',
  ArrowRight: 'turnRight',
};

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const action = KEY_ACTIONS[event.code];
    if (action) {
      input[action] = true;
      event.preventDefault();
    } else if (event.code === 'Space') {
      input.scanPressed = true;
      event.preventDefault();
    } else if (event.code === 'Enter') {
      input.confirmPressed = true;
    } else if (event.code === 'KeyR') {
      input.restartPressed = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (action) input[action] = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouseMoved = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouseDown = true;
    if (event.button === 0) input.scanPressed = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function consumePresses(input) {
  const pressed = {
    scan: input.scanPressed,
    confirm: input.confirmPressed,
    restart: input.restartPressed,
  };
  input.scanPressed = false;
  input.confirmPressed = false;
  input.restartPressed = false;
  return pressed;
}
