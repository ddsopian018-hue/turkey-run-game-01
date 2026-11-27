// Gobble Dash — deterministic screenshot scenes behind ?shot=start|play|end|power.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (jump when a hazard is close,
// slide under nets, grab corn when it is safe), so every frame is what a real
// short game looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const POWER_SECONDS = 42;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The autopilot's move this step: act on the NEAREST hazard by time to
 * contact — jump a ground hazard ~0.38 s before it arrives (the jump peaks
 * at 0.37 s), slide under a net a little earlier. */
function autopilot(state) {
  const t = state.turkey;
  let nearest = null;
  let nearestTtc = Infinity;
  for (const h of state.hazards) {
    if (!h.active) continue;
    const gap = h.x - (t.x + t.width);
    if (gap < -20) continue;
    const ttc = gap / h.speed;
    if (ttc < nearestTtc) { nearestTtc = ttc; nearest = h; }
  }
  if (!nearest) return null;
  if (nearest.kind === 'net') return nearestTtc < 0.55 ? 'slide' : null;
  if (t.grounded && nearestTtc < 0.35) return 'jump';
  return null;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title screen over a settled farmyard. play: mid-run in the
 * farmyard with hazards and corn on screen. power: the kitchen zone, deep
 * into the run, with a power-up in hand. end: the autopilot is given a
 * short horizon, so it is caught out once the hazards speed up.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'power') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, [], null);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startRun();
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'power' ? POWER_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? 60 : 260;
  for (let i = 0; i < limit / STEP; i += 1) {
    const move = autopilot(world.state);
    const near = world.state.hazards.some((h) => h.active && h.x - world.state.turkey.x < horizon);
    const action = name === 'end' && !near ? null : move;
    if (world.step(STEP, action ? [action] : [], null) & EVENT_OVER) break;
  }
  const over = world.state.screen === 'over';
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
