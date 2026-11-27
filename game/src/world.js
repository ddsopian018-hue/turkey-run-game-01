// Gobble Dash — the world: turkey physics, the chasing farmer, hazard and
// power-up spawning, collisions, combo scoring, levels and the escape win.
import {
  ESCAPE_DISTANCE, FARMER, GROUND_Y, HAZARDS, POWERUPS, START_LIVES,
  TURKEY, farmerSpeed, levelAt, runSpeed, spawnGapSeconds, zoneAt,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_ZONE = 16;
export const EVENT_POWERUP = 32;

const HAZARD_KINDS = Object.keys(HAZARDS);
const POWERUP_KINDS = Object.keys(POWERUPS);

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const state = {
    screen: 'title',
    distance: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    lives: START_LIVES,
    level: 1,
    zone: zoneAt(0),
    time: 0,
    turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.height, width: TURKEY.width, height: TURKEY.height, vy: 0, grounded: true, sliding: 0, jumps: 0, invulnerable: 0, dashing: 0 },
    farmer: { x: -40, y: GROUND_Y - FARMER.height, width: FARMER.width, height: FARMER.height, state: 'chase', searchTimer: 0, lunge: 0 },
    hazards: [],
    powerups: [],
    particles: [],
    floaters: [],
    spawnTimer: 1.1,
    powerupTimer: 3.2,
    effects: { boots: 0, shield: 0, decoy: 0, haystack: 0, gravy: 0, feather: 0 },
    cornEaten: 0,
    hazardsDodged: 0,
    cause: '',
    escaped: false,
    shake: 0,
  };

  function reset() {
    const fresh = createWorld(random);
    Object.assign(state, fresh.state);
    state.screen = 'title';
  }

  function spawnHazard() {
    const level = state.level;
    const kind = random.pick(HAZARD_KINDS);
    const def = HAZARDS[kind];
    const x = 1280 + random.range(0, 120);
    const y = kind === 'net' ? 120 : GROUND_Y - def.height;
    state.hazards.push({ kind, x, y, width: def.width, height: def.height, speed: runSpeed(level), passed: false, bobPhase: random.range(0, 6.28), active: true });
    if (level >= 4 && random.chance(0.35)) {
      const kind2 = random.pick(HAZARD_KINDS);
      const def2 = HAZARDS[kind2];
      state.hazards.push({ kind: kind2, x: x + random.range(180, 260), y: kind2 === 'net' ? 120 : GROUND_Y - def2.height, width: def2.width, height: def2.height, speed: runSpeed(level), passed: false, bobPhase: random.range(0, 6.28), active: true });
    }
  }

  function spawnPowerup() {
    const kind = random.pick(POWERUP_KINDS);
    const y = random.chance(0.5) ? GROUND_Y - 150 : GROUND_Y - 90;
    state.powerups.push({ kind, x: 1280 + random.range(0, 80), y, width: 52, height: 52, speed: runSpeed(state.level), active: true, bobPhase: random.range(0, 6.28) });
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({ x, y, vx: random.range(-160, 160), vy: random.range(-260, -40), life: random.range(0.3, 0.7), maxLife: 0.7, color, size: random.range(3, 7) });
    }
  }
  function floater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, life: 1.1 });
  }

  function startRun() {
    reset();
    state.screen = 'play';
  }

  function turkeyJump() {
    const t = state.turkey;
    if (t.grounded) {
      t.vy = TURKEY.jumpVelocity;
      t.grounded = false;
      t.jumps = 1;
      return 'jump';
    }
    if (t.jumps === 1 && state.effects.feather > 0) {
      t.vy = TURKEY.jumpVelocity * 0.92;
      t.jumps = 2;
      state.effects.feather = 0;
      return 'dash';
    }
    return null;
  }
  function turkeySlide() {
    const t = state.turkey;
    if (t.grounded) t.sliding = TURKEY.slideSeconds;
  }
  function turkeyDash() {
    const t = state.turkey;
    if (t.dashing <= 0 && t.grounded) {
      t.dashing = 0.28;
      return 'dash';
    }
    return null;
  }

  function applyPowerup(kind) {
    const t = state.turkey;
    if (kind === 'corn' || kind === 'goldenCorn') {
      const points = POWERUPS[kind].points * (1 + Math.floor(state.combo / 5));
      state.score += points;
      state.combo += 1;
      state.comboTimer = 3;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.cornEaten += 1;
      floater(t.x + 20, t.y - 10, `+${points} ${POWERUPS[kind].label}`, '#ffd23f');
      burst(t.x + 36, t.y + 30, '#ffd23f', 10);
      return EVENT_PICKUP;
    }
    const def = POWERUPS[kind];
    if (kind === 'feather') state.effects.feather = 1;
    else state.effects[kind === 'boots' ? 'boots' : kind] = def.seconds;
    floater(t.x + 20, t.y - 10, POWERUPS[kind].label, '#7CFC98');
    burst(t.x + 36, t.y + 30, '#7CFC98', 12);
    return EVENT_POWERUP;
  }

  function hitTurkey(hazard) {
    const t = state.turkey;
    if (t.invulnerable > 0) return 0;
    if (state.effects.shield > 0) {
      state.effects.shield = 0;
      t.invulnerable = 1.2;
      floater(t.x + 20, t.y - 20, 'SHIELD SAVED YOU!', '#7CFC98');
      burst(t.x + 36, t.y + 40, '#7CFC98', 14);
      return EVENT_HIT;
    }
    if (state.effects.decoy > 0) {
      state.effects.decoy = 0;
      t.invulnerable = 1.2;
      floater(t.x + 20, t.y - 20, 'DECOY TOOK THE HIT!', '#ffb347');
      return EVENT_HIT;
    }
    state.lives -= 1;
    state.combo = 0;
    state.farmer.lunge = FARMER.lungeOnHit;
    t.invulnerable = 1.6;
    state.shake = 0.35;
    burst(t.x + 36, t.y + 40, '#ff5a5a', 18);
    if (state.lives <= 0) {
      state.screen = 'over';
      state.cause = `caught by the farmer — ${hazard ? HAZARDS[hazard.kind].label : 'the chase'} got you`;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  // The farmer chases, searches when hidden, and corners the turkey: he
  // creeps closer while the turkey dawdles, falls back when the turkey
  // dashes or pulls away, and lunges forward on every hit — mistakes compound.
  function stepFarmer(dt) {
    const f = state.farmer;
    const hidden = state.effects.haystack > 0;
    if (hidden) {
      f.state = 'search';
      f.searchTimer += dt;
      f.x += Math.sin(state.time * 2) * 20 * dt;
      if (f.searchTimer > 2) { f.state = 'chase'; f.searchTimer = 0; }
      return;
    }
    f.state = 'chase';
    const gap = state.turkey.x - (f.x + f.width);
    if (gap > 170) f.x += 30 * dt;
    else if (gap < 70) f.x -= 40 * dt;
    if (state.turkey.dashing > 0) f.x -= 220 * dt;
    if (f.lunge > 0) { f.x += 260 * dt; f.lunge -= 260 * dt; }
    const newGap = state.turkey.x - (f.x + f.width);
    if (newGap < FARMER.catchDistance) {
      state.lives = 0;
      state.screen = 'over';
      state.cause = 'the farmer grabbed you by the tail feathers';
    }
  }

  function step(dt, actions, autopilot) {
    state.time += dt;
    if (state.screen !== 'play') return 0;
    let events = 0;
    const t = state.turkey;
    const speed = runSpeed(state.level) * (state.effects.boots > 0 ? 1.25 : 1) * (state.effects.gravy > 0 ? 0.55 : 1);
    const worldDt = state.effects.gravy > 0 ? dt * 0.55 : dt;

    for (const action of actions) {
      if (action === 'jump') { const r = turkeyJump(); if (r === 'jump') events |= 0; }
      if (action === 'slide') turkeySlide();
      if (action === 'dash') turkeyDash();
    }
    if (autopilot) {
      if (autopilot === 'jump') turkeyJump();
      if (autopilot === 'slide') turkeySlide();
    }

    // Turkey physics: gravity, ground, slide timer, dash burst, invulnerability.
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - t.height) { t.y = GROUND_Y - t.height; t.vy = 0; t.grounded = true; t.jumps = 0; }
    if (t.sliding > 0) t.sliding -= dt;
    if (t.dashing > 0) { t.dashing -= dt; t.x = Math.min(420, t.x + 520 * dt); }
    else t.x = Math.max(TURKEY.x, t.x - 60 * dt);
    if (t.invulnerable > 0) t.invulnerable -= dt;
    for (const key of Object.keys(state.effects)) if (state.effects[key] > 0) state.effects[key] -= dt;

    state.distance += (speed * worldDt) / 28;
    state.score += Math.floor(speed * worldDt / 28);
    if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) state.combo = 0; }
    const level = levelAt(state.distance);
    if (level !== state.level) { state.level = level; floater(640, 200, `LEVEL ${level} — FASTER!`, '#ffd23f'); }
    const zone = zoneAt(state.distance);
    if (zone.name !== state.zone.name) { state.zone = zone; events |= EVENT_ZONE; floater(640, 240, zone.label, '#ffffff'); }

    state.spawnTimer -= worldDt;
    if (state.spawnTimer <= 0) { spawnHazard(); state.spawnTimer = spawnGapSeconds(state.level) * random.range(0.85, 1.25); }
    state.powerupTimer -= worldDt;
    if (state.powerupTimer <= 0) { spawnPowerup(); state.powerupTimer = random.range(3.5, 6.5); }

    // Hazards scroll left; the oven's flames flicker, the net sways down.
    for (const h of state.hazards) {
      h.x -= h.speed * worldDt;
      if (h.kind === 'net') h.y = 120 + Math.sin(state.time * 3 + h.bobPhase) * 26;
      if (h.kind === 'oven') h.y = GROUND_Y - HAZARDS.oven.height + Math.sin(state.time * 9 + h.bobPhase) * 4;
      if (!h.passed && h.x + h.width < t.x) { h.passed = true; state.hazardsDodged += 1; state.score += 25; }
    }
    state.hazards = state.hazards.filter((h) => h.x > -160 && h.active);
    for (const p of state.powerups) { p.x -= p.speed * worldDt; p.y += Math.sin(state.time * 4 + p.bobPhase) * 12 * dt; }
    state.powerups = state.powerups.filter((p) => p.x > -80 && p.active);

    // Collisions: sliding ducks under nets, jumping clears ground hazards.
    const turkeyBox = { x: t.x + 8, y: t.y + (t.sliding > 0 ? 34 : 6), width: t.width - 16, height: t.height - (t.sliding > 0 ? 40 : 12) };
    for (const h of state.hazards) {
      if (!h.active) continue;
      if (h.kind === 'net' && t.sliding > 0) continue;
      if (overlaps(turkeyBox, h)) {
        h.active = false;
        events |= hitTurkey(h);
        if (state.screen !== 'play') return events | EVENT_OVER;
      }
    }
    for (const p of state.powerups) {
      if (!p.active) continue;
      if (overlaps(turkeyBox, { x: p.x, y: p.y, width: p.width, height: p.height })) {
        p.active = false;
        events |= applyPowerup(p.kind);
      }
    }

    stepFarmer(worldDt);
    if (state.screen !== 'play') return events | EVENT_OVER;

    // The great escape: reach the forest gate at 1500 m and you are free.
    if (state.distance >= ESCAPE_DISTANCE) {
      state.screen = 'over';
      state.escaped = true;
      state.cause = 'you outran the farmer, the oven and the knife — Thanksgiving is cancelled!';
      state.score += 1000 + state.lives * 500;
      return events | EVENT_ESCAPED | EVENT_OVER;
    }

    for (const part of state.particles) { part.x += part.vx * dt; part.y += part.vy * dt; part.vy += 500 * dt; part.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floaters) { f.y -= 40 * dt; f.life -= dt; }
    state.floaters = state.floaters.filter((f) => f.life > 0);
    if (state.shake > 0) state.shake -= dt;
    return events;
  }

  return { state, reset, startRun, step, turkeyJump, turkeySlide, turkeyDash };
}
