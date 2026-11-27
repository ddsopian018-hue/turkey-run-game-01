// Gobble Dash — tuning, zones, hazards, power-ups and levels.
// One file holds every number the game balances on, so tuning is a single edit.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';
export const ESCAPE_DISTANCE = 1500;
export const START_LIVES = 3;

// Three zones the turkey runs through, each with its own palette and hazards.
export const ZONES = [
  { name: 'FARMYARD', from: 0, to: 400, sky: '#f7c873', ground: '#b07a3e', accent: '#7a9b3f', label: 'ZONE 1 · FARMYARD — escape the pen!' },
  { name: 'KITCHEN', from: 400, to: 900, sky: '#e8a06a', ground: '#8a5a3b', accent: '#c0392b', label: 'ZONE 2 · KITCHEN — dodge the oven!' },
  { name: 'FOREST', from: 900, to: 1500, sky: '#7fb069', ground: '#5a7a3f', accent: '#2e5d3a', label: 'ZONE 3 · FOREST — freedom is close!' },
];
export function zoneAt(distance) {
  for (const zone of ZONES) if (distance < zone.to) return zone;
  return ZONES[ZONES.length - 1];
}

// Six hazard kinds. `jump` means jump it, `slide` means slide under it,
// `either` means jump or slide, `dodge` means move away from its lane.
export const HAZARDS = {
  knife: { label: 'CARVING KNIFE', dodge: 'jump', damage: 1, width: 46, height: 90 },
  oven: { label: 'ROARING OVEN', dodge: 'jump', damage: 1, width: 90, height: 110 },
  dog: { label: 'FARM DOG', dodge: 'jump', damage: 1, width: 84, height: 62 },
  trap: { label: 'BEAR TRAP', dodge: 'jump', damage: 1, width: 64, height: 30 },
  fence: { label: 'PITCHFORK FENCE', dodge: 'jump', damage: 1, width: 70, height: 96 },
  net: { label: 'FALLING NET', dodge: 'slide', damage: 1, width: 90, height: 70 },
};

// Eight power-ups the turkey can grab mid-run.
export const POWERUPS = {
  corn: { label: 'CORN +100', points: 100 },
  goldenCorn: { label: 'GOLDEN CORN +500', points: 500 },
  boots: { label: 'SPEED BOOTS', seconds: 5 },
  decoy: { label: 'DECOY TURKEY', seconds: 8 },
  shield: { label: 'SHIELD', seconds: 8 },
  feather: { label: 'FEATHER DASH', seconds: 0 },
  haystack: { label: 'HAYSTACK HIDE', seconds: 6 },
  gravy: { label: 'GRAVY SLOW-MO', seconds: 5 },
};

// Ten levels: speed and spawn pressure rise, the farmer gets faster too.
export function levelAt(distance) {
  return Math.min(10, Math.floor(distance / 150) + 1);
}
export function runSpeed(level) { return 300 + level * 26; }
export function spawnGapSeconds(level) { return Math.max(0.55, 1.35 - level * 0.08); }
export function farmerSpeed(level) { return 265 + level * 22; }

export const TURKEY = { x: 220, width: 72, height: 84, jumpVelocity: -1150, gravity: 2600, slideSeconds: 0.55 };
export const FARMER = { width: 86, height: 128, catchDistance: 46, lungeOnHit: 45 };
