// Gobble Dash — screens and HUD: title, play HUD, pause, caught and escaped
// end screens. Every screen names the game, the stakes and the controls.
import { ESCAPE_DISTANCE, GROUND_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { drawFarmer, drawHazard, drawPowerup, drawTurkey, drawZoneBackdrop } from './draw.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,12,6,0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}
function centerText(ctx, text, y, size, color, bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_WIDTH / 2, y);
  ctx.textAlign = 'left';
}
function hearts(ctx, lives) {
  for (let i = 0; i < 3; i += 1) {
    const x = 24 + i * 36;
    const y = 30;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 2, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 2, y - 12, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function fitCanvas() {
    const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
    canvas.width = VIEW_WIDTH;
    canvas.height = VIEW_HEIGHT;
    canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  function drawWorld(state, time) {
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    drawZoneBackdrop(ctx, state.zone, state.distance, time);
    for (const p of state.powerups) if (p.active) drawPowerup(ctx, p, time);
    for (const h of state.hazards) if (h.active) drawHazard(ctx, h, time);
    for (const part of state.particles) {
      ctx.globalAlpha = Math.max(0, part.life / part.maxLife);
      ctx.fillStyle = part.color;
      ctx.fillRect(part.x, part.y, part.size, part.size);
    }
    ctx.globalAlpha = 1;
    const t = state.turkey;
    if (state.effects.shield > 0) {
      ctx.strokeStyle = 'rgba(74,168,255,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(t.x + t.width / 2, t.y + t.height / 2, 56, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.effects.haystack > 0) {
      ctx.fillStyle = '#e8c85a';
      ctx.beginPath();
      ctx.moveTo(t.x - 6, t.y + t.height);
      ctx.quadraticCurveTo(t.x + t.width / 2, t.y - 14, t.x + t.width + 6, t.y + t.height);
      ctx.closePath();
      ctx.fill();
    } else {
      drawTurkey(ctx, t.x, t.y, t.width, t.height, time, t.sliding, t.invulnerable, t.dashing);
    }
    if (state.effects.decoy > 0) drawTurkey(ctx, t.x - 130, t.y, 56, 62, time + 1, 0, 0, 0);
    const f = state.farmer;
    drawFarmer(ctx, f.x, f.y, f.width, f.height, time, f.state);
    if (f.state === 'chase') {
      ctx.fillStyle = '#d9382b';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE FARMER IS COMING!', Math.max(110, f.x + f.width / 2), f.y - 14);
      ctx.textAlign = 'left';
    }
    for (const floater of state.floaters) {
      ctx.globalAlpha = Math.max(0, floater.life);
      ctx.fillStyle = floater.color;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(floater.text, floater.x, floater.y);
      ctx.textAlign = 'left';
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, 64);
    hearts(ctx, state.lives);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`SCORE ${state.score}`, 140, 38);
    ctx.fillText(`DISTANCE ${Math.floor(state.distance)}m / ${ESCAPE_DISTANCE}m`, 380, 38);
    ctx.fillText(`LEVEL ${state.level}`, 760, 38);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, 900, 38);
    if (state.combo >= 2) {
      ctx.fillStyle = '#ff9f1c';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`COMBO x${state.combo}`, 1060, 38);
    }
    // Active effect timers.
    let ex = 20;
    const labels = [];
    if (state.effects.boots > 0) labels.push(`BOOTS ${state.effects.boots.toFixed(0)}s`);
    if (state.effects.shield > 0) labels.push(`SHIELD ${state.effects.shield.toFixed(0)}s`);
    if (state.effects.gravy > 0) labels.push(`SLOW-MO ${state.effects.gravy.toFixed(0)}s`);
    if (state.effects.haystack > 0) labels.push(`HIDDEN ${state.effects.haystack.toFixed(0)}s`);
    if (state.effects.feather > 0) labels.push('FEATHER READY — press SPACE mid-air');
    if (labels.length) {
      ctx.fillStyle = '#7CFC98';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(labels.join('   ·   '), ex, 92);
    }
    // Zone banner.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(state.zone.label, 20, 120);
  }

  function drawTitle(state, best) {
    drawWorld(state, 1.2);
    ctx.fillStyle = 'rgba(20,12,6,0.45)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    panel(ctx, 240, 90, 800, 480);
    centerText(ctx, '🦃 GOBBLE DASH 🦃', 170, 54, '#ffd23f');
    centerText(ctx, '3 zones · 6 hazards · 8 power-ups · 10 levels', 215, 24, '#ffffff');
    centerText(ctx, 'Thanksgiving is coming — and YOU are the dinner.', 255, 22, '#ffb347');
    centerText(ctx, 'Outrun the farmer, dodge the oven and the carving knife,', 300, 20, '#ffffff', false);
    centerText(ctx, 'and reach the forest gate 1500m away to escape!', 328, 20, '#ffffff', false);
    centerText(ctx, 'SPACE / CLICK — jump (double-jump with a feather)', 390, 19, '#e8e8e8', false);
    centerText(ctx, 'DOWN — slide under nets    SHIFT — feather dash', 420, 19, '#e8e8e8', false);
    centerText(ctx, 'Grab corn for points, shields, decoys and haystacks to hide.', 450, 19, '#e8e8e8', false);
    centerText(ctx, 'Press ENTER or click START to run for your life!', 505, 22, '#7CFC98');
    if (best > 0) centerText(ctx, `Best score so far: ${best}`, 545, 20, '#ffd23f');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,12,6,0.6)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    centerText(ctx, 'PAUSED', 330, 56, '#ffffff');
    centerText(ctx, 'Press P to keep running — the farmer waits for no turkey.', 390, 22, '#e8e8e8', false);
  }

  function drawOver(state, best) {
    drawWorld(state, state.time);
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    panel(ctx, 280, 120, 720, 440);
    if (state.escaped) {
      centerText(ctx, '🎉 ESCAPED! 🎉', 200, 52, '#7CFC98');
      centerText(ctx, 'You made it to the forest — Thanksgiving is cancelled!', 250, 22, '#ffffff');
    } else {
      centerText(ctx, '😱 CAUGHT! 😱', 200, 52, '#ff5a5a');
      centerText(ctx, state.cause || 'The farmer got you.', 250, 21, '#ffffff');
    }
    centerText(ctx, `FINAL SCORE  ${state.score}`, 310, 30, '#ffd23f');
    centerText(ctx, `Distance ${Math.floor(state.distance)}m · Level ${state.level} · Corn ${state.cornEaten} · Hazards dodged ${state.hazardsDodged}`, 350, 19, '#e8e8e8', false);
    centerText(ctx, `Best combo x${state.bestCombo} · Best score ${Math.max(best, state.score)}`, 380, 19, '#e8e8e8', false);
    centerText(ctx, 'Press ENTER or click PLAY AGAIN to run again!', 450, 22, '#7CFC98');
    centerText(ctx, 'Tip: grab a haystack to hide, a shield to bounce one hit,', 495, 18, '#e8e8e8', false);
    centerText(ctx, 'and a feather to double-jump over the oven.', 520, 18, '#e8e8e8', false);
  }

  function render(state, screen, best, time) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) { drawWorld(state, time); drawHud(state, best); drawPaused(); }
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else { drawWorld(state, time); drawHud(state, best); }
  }

  return { render, fitCanvas };
}
