// Gobble Dash — keyboard + mouse input. Space/Up/W jump (double-jump with a
// feather), Down/S slide, Shift/X dash, P pause, M mute, Enter confirm/restart.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_DASH = 'dash';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

export function createInput(canvas) {
  const pressed = new Set();
  const queue = [];
  function keyAction(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') return ACTION_JUMP;
    if (code === 'ArrowDown' || code === 'KeyS') return ACTION_SLIDE;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') return ACTION_DASH;
    if (code === 'Enter' || code === 'NumpadEnter') return ACTION_CONFIRM;
    if (code === 'KeyP' || code === 'Escape') return ACTION_PAUSE;
    if (code === 'KeyM') return ACTION_MUTE;
    return null;
  }
  window.addEventListener('keydown', (event) => {
    const action = keyAction(event.code);
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) queue.push(action);
    pressed.add(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = keyAction(event.code);
    if (action) pressed.delete(action);
  });
  // Mouse / touch: click = jump, right side of the screen = dash, buttons
  // on the title and end screens are real HTML buttons (see index.html).
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    queue.push(x > 0.82 ? ACTION_DASH : ACTION_JUMP);
  });
  return {
    takeActions() { return queue.splice(0, queue.length); },
    isHeld(action) { return pressed.has(action); },
  };
}
