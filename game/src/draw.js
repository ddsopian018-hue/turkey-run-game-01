// Gobble Dash — all the art, drawn in canvas code: the turkey, the farmer,
// the six hazards, the eight power-ups, and the three zone backdrops.
// No image files anywhere; every pixel is code.
import { GROUND_Y, HAZARDS, POWERUPS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// The hero: a brown turkey with a fanned tail, red wattle and a panicked eye.
export function drawTurkey(ctx, x, y, width, height, time, sliding, invulnerable, dashing) {
  if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) return;
  const bob = Math.sin(time * 14) * (sliding > 0 ? 0 : 3);
  const cx = x + width / 2;
  const cy = y + height / 2 + bob;
  ctx.save();
  if (dashing > 0) ctx.translate(6, 0);
  // Fanned tail feathers.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(cx - 22, cy + 6);
    ctx.rotate(i * 0.42);
    ellipse(ctx, 0, -26, 9, 26, i % 2 === 0 ? '#8b5a2b' : '#a06a35');
    ctx.restore();
  }
  ellipse(ctx, cx - 18, cy - 18, 8, 16, '#e8b25c');
  // Body, wing and head.
  ellipse(ctx, cx, cy + 8, 30, 26, '#7a4a21');
  ellipse(ctx, cx - 4, cy + 6, 18, 15, '#9c6a35');
  circle(ctx, cx + 22, cy - 16, 15, '#8b5a2b');
  // Beak, wattle, panicked eye.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(cx + 34, cy - 18);
  ctx.lineTo(cx + 48, cy - 12);
  ctx.lineTo(cx + 34, cy - 8);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, cx + 30, cy - 4, 5, 9, '#d9382b');
  circle(ctx, cx + 26, cy - 20, 3.5, '#ffffff');
  circle(ctx, cx + 27, cy - 20, 1.8, '#111111');
  // Legs: running blur when on the ground, tucked when airborne.
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 4;
  const legSwing = Math.sin(time * 16) * 10;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 28);
  ctx.lineTo(cx - 8 + legSwing, cy + 40);
  ctx.moveTo(cx + 8, cy + 28);
  ctx.lineTo(cx + 8 - legSwing, cy + 40);
  ctx.stroke();
  ctx.restore();
}

// The villain: a farmer in overalls and a straw hat, sprinting with a net.
export function drawFarmer(ctx, x, y, width, height, time, state) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const run = Math.sin(time * 12) * 8;
  ctx.save();
  // Straw hat.
  ellipse(ctx, cx + 4, cy - 52, 30, 8, '#e8c85a');
  ellipse(ctx, cx + 4, cy - 58, 16, 12, '#e8c85a');
  // Head, beard, angry eyes.
  circle(ctx, cx + 4, cy - 38, 15, '#f2c89b');
  ellipse(ctx, cx + 4, cy - 26, 13, 8, '#ffffff');
  ctx.fillStyle = '#111111';
  ctx.fillRect(cx - 2, cy - 44, 5, 4);
  ctx.fillRect(cx + 10, cy - 44, 5, 4);
  // Overalls and shirt, arms pumping.
  rect(ctx, cx - 16, cy - 22, 34, 44, '#3a6ea5');
  rect(ctx, cx - 18, cy - 22, 38, 14, '#c0392b');
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy - 16);
  ctx.lineTo(cx - 30, cy + 2 + run);
  ctx.moveTo(cx + 20, cy - 16);
  ctx.lineTo(cx + 34, cy + 2 - run);
  ctx.stroke();
  // Legs and the butterfly net he chases with.
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 22);
  ctx.lineTo(cx - 14 + run, cy + 48);
  ctx.moveTo(cx + 10, cy + 22);
  ctx.lineTo(cx + 16 - run, cy + 48);
  ctx.stroke();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 34, cy + 2 - run);
  ctx.lineTo(cx + 52, cy - 26 - run);
  ctx.stroke();
  ctx.strokeStyle = '#7a9b3f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx + 52, cy - 34 - run, 14, 0, Math.PI * 2);
  ctx.stroke();
  if (state === 'search') {
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', cx + 34, cy - 70);
  }
  ctx.restore();
}

export function drawDog(ctx, x, y, width, height, time) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const run = Math.sin(time * 18) * 6;
  ellipse(ctx, cx, cy + 8, 34, 20, '#a06a35');
  ellipse(ctx, cx + 30, cy - 6, 14, 12, '#a06a35');
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.moveTo(cx + 40, cy - 16);
  ctx.lineTo(cx + 46, cy - 30);
  ctx.lineTo(cx + 50, cy - 14);
  ctx.closePath();
  ctx.fill();
  circle(ctx, cx + 38, cy - 8, 2.5, '#111111');
  ctx.strokeStyle = '#a06a35';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy + 22);
  ctx.lineTo(cx - 30 + run, cy + 34);
  ctx.moveTo(cx + 20, cy + 22);
  ctx.lineTo(cx + 26 - run, cy + 34);
  ctx.stroke();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy + 2);
  ctx.quadraticCurveTo(cx - 52, cy - 8 + run, cx - 46, cy - 18);
  ctx.stroke();
}

export function drawHazard(ctx, hazard, time) {
  const { kind, x, y, width, height } = hazard;
  if (kind === 'knife') {
    ctx.save();
    ctx.translate(x + width / 2, y + 10);
    ctx.rotate(Math.sin(time * 4 + hazard.bobPhase) * 0.5);
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(14, 44);
    ctx.lineTo(0, 62);
    ctx.lineTo(-14, 44);
    ctx.closePath();
    ctx.fill();
    rect(ctx, -8, -22, 16, 16, '#5a3a21');
    ctx.restore();
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KNIFE!', x + width / 2, y - 6);
    ctx.textAlign = 'left';
  } else if (kind === 'oven') {
    rect(ctx, x, y, width, height, '#3b3b3b');
    rect(ctx, x + 8, y + 8, width - 16, height - 16, '#222222');
    const flame = 14 + Math.sin(time * 12) * 6;
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + height - 10);
    ctx.quadraticCurveTo(x + width / 2, y + height - 40 - flame, x + width - 14, y + height - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + height - 10);
    ctx.quadraticCurveTo(x + width / 2, y + height - 26 - flame / 2, x + width - 26, y + height - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x + width / 2, y - 6);
    ctx.textAlign = 'left';
  } else if (kind === 'dog') {
    drawDog(ctx, x, y, width, height, time);
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOG!', x + width / 2, y - 6);
    ctx.textAlign = 'left';
  } else if (kind === 'trap') {
    ctx.fillStyle = '#5a5a5a';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 6, width / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0c8d0';
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + width / 2, y + height - 8);
      ctx.lineTo(x + width / 2 + side * 26, y - 2);
      ctx.lineTo(x + width / 2 + side * 30, y + height - 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRAP!', x + width / 2, y - 6);
    ctx.textAlign = 'left';
  } else if (kind === 'fence') {
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + height);
    ctx.lineTo(x + 8, y + 10);
    ctx.moveTo(x + width - 8, y + height);
    ctx.lineTo(x + width - 8, y + 10);
    ctx.moveTo(x, y + 22);
    ctx.lineTo(x + width, y + 22);
    ctx.moveTo(x, y + height - 14);
    ctx.lineTo(x + width, y + height - 14);
    ctx.stroke();
    ctx.fillStyle = '#c0c8d0';
    for (let i = 0; i < 3; i += 1) {
      const px = x + 12 + i * 22;
      ctx.beginPath();
      ctx.moveTo(px - 5, y + 22);
      ctx.lineTo(px, y - 6);
      ctx.lineTo(px + 5, y + 22);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'net') {
    ctx.strokeStyle = '#7a9b3f';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y + height);
    ctx.moveTo(x + width, y);
    ctx.lineTo(x, y + height);
    ctx.moveTo(x + width / 2, y);
    ctx.lineTo(x + width / 2, y + height);
    ctx.stroke();
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SLIDE!', x + width / 2, y + height + 18);
    ctx.textAlign = 'left';
  }
}

const POWERUP_DRAW = {
  corn(ctx, x, y) {
    ellipse(ctx, x + 26, y + 26, 14, 22, '#ffd23f');
    ctx.fillStyle = '#e8a020';
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 2; c += 1) circle(ctx, x + 20 + c * 12, y + 14 + r * 12, 3, '#e8a020');
    ctx.fillStyle = '#7a9b3f';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 48);
    ctx.lineTo(x + 14, y + 56);
    ctx.lineTo(x + 38, y + 56);
    ctx.closePath();
    ctx.fill();
  },
  goldenCorn(ctx, x, y) {
    ctx.save();
    ctx.shadowColor = '#ffd23f';
    ctx.shadowBlur = 18;
    POWERUP_DRAW.corn(ctx, x, y);
    ctx.restore();
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('★', x + 36, y + 10);
  },
  boots(ctx, x, y) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x + 12, y + 18, 16, 26);
    ctx.fillRect(x + 12, y + 38, 28, 8);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(x + 12, y + 18, 16, 5);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('»»', x + 12, y + 12);
  },
  decoy(ctx, x, y) {
    drawTurkey(ctx, x - 8, y - 6, 56, 62, 0.4, 0, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('DECOY', x + 2, y - 8);
  },
  shield(ctx, x, y) {
    ctx.strokeStyle = '#4aa8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 26, y + 26, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(74,168,255,0.25)';
    ctx.beginPath();
    ctx.arc(x + 26, y + 26, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4aa8ff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('S', x + 26, y + 32);
    ctx.textAlign = 'left';
  },
  feather(ctx, x, y) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 26, 8, 20, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 8);
    ctx.lineTo(x + 26, y + 44);
    ctx.stroke();
  },
  haystack(ctx, x, y) {
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 48);
    ctx.quadraticCurveTo(x + 26, y - 2, x + 48, y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b89a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 40);
    ctx.lineTo(x + 20, y + 18);
    ctx.moveTo(x + 38, y + 40);
    ctx.lineTo(x + 32, y + 18);
    ctx.stroke();
  },
  gravy(ctx, x, y) {
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 34, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 30, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('GRAVY', x + 6, y + 8);
  },
};

export function drawPowerup(ctx, powerup, time) {
  const { kind, x, y } = powerup;
  ctx.save();
  ctx.translate(0, Math.sin(time * 3 + powerup.bobPhase) * 4);
  circle(ctx, x + 26, y + 26, 28, 'rgba(255,255,255,0.35)');
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 26, y + 26, 28, 0, Math.PI * 2);
  ctx.stroke();
  POWERUP_DRAW[kind](ctx, x, y);
  ctx.fillStyle = '#5a3a21';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(POWERUPS[kind].label, x + 26, y + 66);
  ctx.textAlign = 'left';
  ctx.restore();
}

// Zone backdrops: farmyard fences and hay, kitchen windows and pots,
// forest pines and the escape gate at the end of the run.
export function drawZoneBackdrop(ctx, zone, distance, time) {
  const scroll = (distance * 28) % 240;
  // Sky gradient and sun.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, zone.sky);
  sky.addColorStop(1, '#fff3d6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  circle(ctx, 1120, 90, 42, '#fff3b0');
  circle(ctx, 1120, 90, 34, '#ffe98a');
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % (VIEW_WIDTH + 200)) - 100;
    ellipse(ctx, cx, 80 + i * 34, 52, 18, 'rgba(255,255,255,0.85)');
    ellipse(ctx, cx + 34, 88 + i * 34, 38, 15, 'rgba(255,255,255,0.85)');
  }
  if (zone.name === 'FARMYARD') {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(60 - scroll, 470, 120, 130);
    ctx.fillStyle = '#8e2a20';
    ctx.beginPath();
    ctx.moveTo(50 - scroll, 470);
    ctx.lineTo(120 - scroll, 420);
    ctx.lineTo(190 - scroll, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c85a';
    for (let i = 0; i < 3; i += 1) {
      const hx = 700 + i * 160 - scroll;
      ctx.beginPath();
      ctx.moveTo(hx, GROUND_Y);
      ctx.quadraticCurveTo(hx + 40, 520, hx + 80, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i += 1) {
      const fx = i * 240 - scroll;
      ctx.beginPath();
      ctx.moveTo(fx, 540);
      ctx.lineTo(fx, GROUND_Y);
      ctx.moveTo(fx, 556);
      ctx.lineTo(fx + 240, 556);
      ctx.moveTo(fx, 580);
      ctx.lineTo(fx + 240, 580);
      ctx.stroke();
    }
  } else if (zone.name === 'KITCHEN') {
    ctx.fillStyle = '#6b3a2a';
    ctx.fillRect(0, 300, VIEW_WIDTH, 300);
    ctx.fillStyle = '#f7e6c8';
    for (let i = 0; i < 3; i += 1) {
      const wx = 120 + i * 420;
      ctx.fillRect(wx, 340, 180, 130);
      ctx.strokeStyle = '#6b3a2a';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, 340, 180, 130);
      ctx.beginPath();
      ctx.moveTo(wx + 90, 340);
      ctx.lineTo(wx + 90, 470);
      ctx.stroke();
    }
    ctx.fillStyle = '#3b3b3b';
    ctx.fillRect(920, 556, 120, 44);
    ctx.beginPath();
    ctx.arc(980, 556, 44, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('THANKSGIVING KITCHEN', 700, 330);
  } else {
    ctx.fillStyle = '#2e5d3a';
    for (let i = 0; i < 8; i += 1) {
      const px = i * 180 - (scroll % 180);
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y);
      ctx.lineTo(px + 30, 420);
      ctx.lineTo(px + 60, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a21';
      ctx.fillRect(px + 24, GROUND_Y - 14, 12, 14);
      ctx.fillStyle = '#2e5d3a';
    }
    // The escape gate: golden light at the end of the forest.
    const gateX = VIEW_WIDTH - 120;
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(gateX, 440, 10, 160);
    ctx.fillRect(gateX + 90, 440, 10, 160);
    ctx.fillRect(gateX, 440, 100, 12);
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', gateX + 50, 430);
    ctx.textAlign = 'left';
  }
  // Ground.
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = zone.accent;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 10; i += 1) {
    const gx = (i * 160 - (distance * 28) % 160 + 160) % 1440 - 80;
    ctx.fillRect(gx, GROUND_Y + 40, 40, 6);
  }
  // Distance progress bar along the top of the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(20, GROUND_Y + 96, VIEW_WIDTH - 40, 8);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(20, GROUND_Y + 96, (VIEW_WIDTH - 40) * Math.min(1, distance / 1500), 8);
}
