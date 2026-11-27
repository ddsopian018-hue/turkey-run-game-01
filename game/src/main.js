// Gobble Dash — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// Screens: title, play, paused, over. ?seed=N fixes the spawn pattern.
// ?shot=start|play|power|end (with &seed=N) stages that scene instead of
// running the loop, paints it, and sets window.__shotReady for screenshots.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createSoundBank } from './audio.js';
import { ACTION_CONFIRM, ACTION_DASH, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_SLIDE, createInput } from './input.js';
import { EVENT_ESCAPED, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, EVENT_POWERUP, EVENT_ZONE, createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const startButton = document.getElementById('start-button');
const againButton = document.getElementById('again-button');
const sound = createSoundBank();
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

let screen = SCREEN_TITLE;
let best = 0;
try { best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { best = 0; }
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage can be off; best lasts this visit only */ }
}
function announce(text) { status.textContent = text; }
function showButtons(which) {
  startButton.hidden = which !== 'title';
  againButton.hidden = which !== 'over';
}
showButtons('title');
announce('Gobble Dash. Press Enter or Start to run from the farmer.');

function beginRun() {
  sound.unlock();
  sound.startMusic();
  world.startRun();
  screen = SCREEN_PLAY;
  showButtons('play');
  announce('Run! Jump the knives, slide under the nets, reach the forest gate.');
  sound.playGobble();
}
startButton.addEventListener('click', beginRun);
againButton.addEventListener('click', beginRun);

function endRun() {
  screen = SCREEN_OVER;
  showButtons('over');
  sound.stopMusic();
  best = Math.max(best, world.state.score);
  saveBest(best);
  if (world.state.escaped) {
    announce(`Escaped! Final score ${world.state.score}. Press Enter to run again.`);
    sound.playEscape();
  } else {
    announce(`Caught! ${world.state.cause} Final score ${world.state.score}. Press Enter to run again.`);
    sound.playCaught();
  }
}

function handleAction(action) {
  if (action === ACTION_MUTE) {
    const muted = sound.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (screen === SCREEN_TITLE) {
    if (action === ACTION_CONFIRM || action === ACTION_JUMP) beginRun();
    return;
  }
  if (screen === SCREEN_OVER) {
    if (action === ACTION_CONFIRM || action === ACTION_JUMP) beginRun();
    return;
  }
  if (action === ACTION_PAUSE) {
    if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; sound.stopMusic(); announce('Paused.'); }
    else if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; sound.startMusic(); announce('Running again.'); }
    return;
  }
  if (screen !== SCREEN_PLAY) return;
  // Jump / slide / dash sounds are played where the queue is read; the
  // world applies the actions on its next fixed step.
}

function handleEvents(events) {
  if (events & EVENT_PICKUP) sound.playPickup();
  if (events & EVENT_POWERUP) sound.playPowerup();
  if (events & EVENT_HIT) sound.playHit();
  if (events & EVENT_ZONE) sound.playZoneChange();
  if (events & EVENT_ESCAPED) endRun();
  else if (events & EVENT_OVER) endRun();
}

if (shot) {
  // Staged screenshot render: deterministic, no loop, no sound.
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = staged.best;
  showButtons(screen === SCREEN_OVER ? 'over' : screen === SCREEN_TITLE ? 'title' : 'play');
  renderer.render(world.state, screen, best, world.state.time);
  renderer.render(world.state, screen, best, world.state.time);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  let pendingActions = [];
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    // One queue per frame: meta actions act at once, gameplay actions are
    // handed to the world's next fixed step so no jump is ever eaten.
    for (const action of input.takeActions()) {
      if (action === ACTION_JUMP || action === ACTION_SLIDE || action === ACTION_DASH) {
        pendingActions.push(action);
        if (action === ACTION_JUMP) sound.playJump();
        if (action === ACTION_DASH) sound.playDash();
      }
      handleAction(action);
    }
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const actions = pendingActions.splice(0, pendingActions.length);
        if (input.isHeld(ACTION_SLIDE)) actions.push(ACTION_SLIDE);
        const events = world.step(STEP, actions, null);
        handleEvents(events);
        if (screen !== SCREEN_PLAY) break;
      }
    } else {
      pendingActions = [];
    }
    renderer.render(world.state, screen, best, world.state.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
