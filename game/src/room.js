// room.js — paints the keeper's room in one frame: storm window, desk, rug,
// sampler, tide chart, vent, cat, and the iron-bound door with its three locks.
// Everything is vector shapes on canvas; the palette is tar, brass and sea-glass.

export const W = 1280;
export const H = 720;

// Clickable regions in room coordinates. main.js hit-tests against these.
export const HOTSPOTS = [
  { id: "window", label: "Storm window", x: 70, y: 92, w: 252, h: 258 },
  { id: "chart", label: "Tide chart", x: 352, y: 104, w: 150, h: 196 },
  { id: "sampler", label: "Stitched sampler", x: 530, y: 96, w: 196, h: 150 },
  { id: "clock", label: "Stopped clock", x: 756, y: 92, w: 104, h: 104 },
  { id: "vent", label: "Vent grille", x: 352, y: 332, w: 150, h: 92 },
  { id: "drawer", label: "Desk drawer", x: 548, y: 392, w: 208, h: 96 },
  { id: "rug", label: "Rug corner", x: 150, y: 512, w: 360, h: 92 },
  { id: "cat", label: "The cat", x: 560, y: 500, w: 150, h: 84 },
  { id: "padlock", label: "Lock 1 · Brass padlock", x: 1012, y: 300, w: 92, h: 104 },
  { id: "keypad", label: "Lock 2 · Keypad", x: 1012, y: 420, w: 92, h: 104 },
  { id: "dial", label: "Lock 3 · Symbol dial", x: 920, y: 150, w: 180, h: 118 },
  { id: "door", label: "Iron-bound door", x: 918, y: 84, w: 292, h: 520 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function fill(ctx, colour, x, y, w, h, r = 0) {
  ctx.fillStyle = colour;
  if (r > 0) { rr(ctx, x, y, w, h, r); ctx.fill(); }
  else ctx.fillRect(x, y, w, h);
}

function text(ctx, str, x, y, size, colour, align = "left", weight = "600", font = "Georgia, serif") {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawSymbol(ctx, symbol, cx, cy, s, colour) {
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, s * 0.11);
  ctx.lineCap = "round";
  if (symbol === "wave") {
    for (const dy of [-0.22, 0.18]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i += 1) {
        const px = cx - s + (2 * s * i) / 24;
        const py = cy + dy * s + Math.sin((i / 24) * Math.PI * 2) * s * 0.16;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "bell") {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.62, cy + s * 0.55);
    ctx.quadraticCurveTo(cx - s * 0.55, cy - s * 0.55, cx, cy - s * 0.72);
    ctx.quadraticCurveTo(cx + s * 0.55, cy - s * 0.55, cx + s * 0.62, cy + s * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.78, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - s * 0.08, cy - s * 0.95, s * 0.16, s * 0.28);
  } else if (symbol === "gull") {
    ctx.beginPath();
    ctx.moveTo(cx - s, cy + s * 0.25);
    ctx.quadraticCurveTo(cx - s * 0.45, cy - s * 0.55, cx, cy + s * 0.05);
    ctx.quadraticCurveTo(cx + s * 0.45, cy - s * 0.55, cx + s, cy + s * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.32, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawWalls(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, "#2c3e46");
  wall.addColorStop(0.55, "#24353d");
  wall.addColorStop(1, "#1b2a31");
  fill(ctx, wall, 0, 0, W, 618);
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 2;
  for (let x = 42; x < W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x - 14, 618); ctx.stroke();
  }
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, 618, 0, H);
  floor.addColorStop(0, "#4a3524");
  floor.addColorStop(1, "#2e2015");
  fill(ctx, floor, 0, 618, W, H - 618);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i <= 12; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 116, 618);
    ctx.lineTo(i * 150 - 160, H);
    ctx.stroke();
  }
  fill(ctx, "#17242b", 0, 606, W, 14);
  // Swinging lamp glow.
  const lx = 640 + Math.sin(t * 0.9) * 26;
  const glow = ctx.createRadialGradient(lx, 150, 30, lx, 150, 620);
  glow.addColorStop(0, "rgba(255,196,96,0.34)");
  glow.addColorStop(0.5, "rgba(255,170,70,0.12)");
  glow.addColorStop(1, "rgba(255,170,70,0)");
  fill(ctx, glow, 0, 0, W, 618);
  ctx.strokeStyle = "#10181d";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 64); ctx.lineTo(lx, 128); ctx.stroke();
  fill(ctx, "#c9932f", lx - 26, 126, 52, 14, 6);
  const bulb = ctx.createRadialGradient(lx, 152, 2, lx, 152, 30);
  bulb.addColorStop(0, "#fff3cf");
  bulb.addColorStop(1, "rgba(255,190,80,0)");
  fill(ctx, bulb, lx - 34, 118, 68, 68);
}

function drawWindow(ctx, t) {
  fill(ctx, "#3d2c1c", 62, 84, 268, 274, 8);
  const sky = ctx.createLinearGradient(0, 96, 0, 350);
  sky.addColorStop(0, "#16283a");
  sky.addColorStop(0.6, "#1d3a4a");
  sky.addColorStop(1, "#26505c");
  fill(ctx, sky, 78, 100, 236, 242);
  // The lighthouse beam sweeping past.
  const beam = 0.5 + 0.5 * Math.sin(t * 0.7);
  const grad = ctx.createLinearGradient(78, 150, 314, 230);
  grad.addColorStop(0, `rgba(255,240,190,${0.05 + beam * 0.3})`);
  grad.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(78, 128); ctx.lineTo(314, 196); ctx.lineTo(314, 268); ctx.lineTo(78, 186);
  ctx.closePath(); ctx.fill();
  // Storm sea.
  for (let row = 0; row < 4; row += 1) {
    ctx.strokeStyle = `rgba(190,225,230,${0.75 - row * 0.14})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 78; x <= 314; x += 6) {
      const y = 282 + row * 17 + Math.sin(x * 0.045 + t * (2.2 + row * 0.4)) * 5;
      if (x === 78) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Rain on the glass.
  ctx.strokeStyle = "rgba(200,230,240,0.4)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i += 1) {
    const rx = 84 + ((i * 53) % 224);
    const ry = 104 + ((i * 97 + Math.floor(t * 260)) % 232);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
  }
  fill(ctx, "#3d2c1c", 188, 100, 14, 242);
  fill(ctx, "#3d2c1c", 78, 212, 236, 12);
  text(ctx, "THE SEA IS COMING BACK", 196, 376, 15, "#9fc3c9", "center", "700", "Verdana, sans-serif");
}

function drawChart(ctx) {
  fill(ctx, "#5a4230", 346, 98, 162, 208, 6);
  fill(ctx, "#e8dcbd", 356, 108, 142, 188);
  text(ctx, "TIDE CHART", 427, 128, 17, "#43331f", "center", "700");
  ctx.strokeStyle = "#8a744e";
  ctx.lineWidth = 1.5;
  const rows = [["HIGH", "10:52"], ["LOW", "04:17"], ["HIGH", "23:08"], ["LOW", "16:44"]];
  rows.forEach(([kind, when], i) => {
    const y = 158 + i * 32;
    if (kind === "LOW" && when === "04:17") {
      ctx.strokeStyle = "#b03a2e";
      ctx.lineWidth = 3;
      rr(ctx, 364, y - 14, 126, 28, 14);
      ctx.stroke();
      ctx.strokeStyle = "#8a744e";
      ctx.lineWidth = 1.5;
    }
    text(ctx, kind, 372, y, 15, "#5a4a30", "left", "700", "Verdana, sans-serif");
    text(ctx, when, 486, y, 17, "#43331f", "right", "700", "Verdana, sans-serif");
  });
  text(ctx, "circled twice, in red", 427, 290, 12, "#8a6a4a", "center", "400", "Verdana, sans-serif");
}

function drawSampler(ctx) {
  fill(ctx, "#4a3524", 524, 90, 208, 162, 6);
  fill(ctx, "#e6d9c3", 534, 100, 188, 142);
  drawSymbol(ctx, "wave", 562, 126, 13, "#33565e");
  drawSymbol(ctx, "bell", 562, 156, 12, "#7a4a24");
  drawSymbol(ctx, "gull", 562, 186, 14, "#4a5e35");
  text(ctx, "WAVE greets", 588, 126, 19, "#33565e", "left", "700");
  text(ctx, "BELL warns", 588, 156, 19, "#7a4a24", "left", "700");
  text(ctx, "GULL returns", 588, 186, 19, "#4a5e35", "left", "700");
  text(ctx, "· stitched 1897 ·", 628, 222, 12, "#8a744e", "center", "400", "Verdana, sans-serif");
}

function drawClock(ctx) {
  ctx.fillStyle = "#3d2c1c";
  ctx.beginPath(); ctx.arc(808, 144, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8dcbd";
  ctx.beginPath(); ctx.arc(808, 144, 47, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = "#43331f";
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(808 + Math.sin(a) * 38, 144 - Math.cos(a) * 38);
    ctx.lineTo(808 + Math.sin(a) * 44, 144 - Math.cos(a) * 44);
    ctx.stroke();
  }
  // Stopped at 4:17.
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#2b2013";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(808, 144); ctx.lineTo(808 + Math.sin(hourA) * 26, 144 - Math.cos(hourA) * 26); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(808, 144); ctx.lineTo(808 + Math.sin(minA) * 38, 144 - Math.cos(minA) * 38); ctx.stroke();
  text(ctx, "stopped 4:17", 808, 216, 13, "#9fc3c9", "center", "600", "Verdana, sans-serif");
}

function drawVent(ctx, state) {
  fill(ctx, "#222e35", 346, 326, 162, 104, 8);
  if (state.ventOpen) {
    fill(ctx, "#0d1418", 356, 336, 142, 84);
    text(ctx, "empty", 427, 378, 15, "#5e7a82", "center", "400", "Verdana, sans-serif");
    // The grille leans against the wall below.
    ctx.save();
    ctx.translate(400, 452);
    ctx.rotate(-0.16);
    fill(ctx, "#39474f", -62, -8, 124, 52, 6);
    ctx.fillStyle = "#141e24";
    for (let i = 0; i < 4; i += 1) ctx.fillRect(-52, 2 + i * 11, 104, 5);
    ctx.restore();
  } else {
    fill(ctx, "#39474f", 356, 336, 142, 84, 6);
    ctx.fillStyle = "#141e24";
    for (let i = 0; i < 5; i += 1) ctx.fillRect(368, 348 + i * 14, 118, 6);
    ctx.fillStyle = "#c9d4d8";
    for (const [sx, sy] of [[366, 346], [488, 346], [366, 410], [488, 410]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#39474f";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.stroke();
    }
    // A glint behind the slats.
    const glint = ctx.createRadialGradient(452, 378, 1, 452, 378, 16);
    glint.addColorStop(0, "rgba(255,220,140,0.95)");
    glint.addColorStop(1, "rgba(255,220,140,0)");
    fill(ctx, glint, 434, 360, 36, 36);
  }
  text(ctx, "VENT", 427, 448, 13, "#9fc3c9", "center", "700", "Verdana, sans-serif");
}

function drawDesk(ctx, state) {
  fill(ctx, "#4a3524", 530, 372, 248, 18, 4);
  fill(ctx, "#3d2c1c", 544, 390, 220, 104, 6);
  fill(ctx, "#2e2015", 556, 494, 18, 74);
  fill(ctx, "#2e2015", 734, 494, 18, 74);
  if (state.drawerOpen) {
    fill(ctx, "#17100a", 558, 400, 192, 78);
    fill(ctx, "#5a4230", 548, 452, 212, 34, 5);
    fill(ctx, "#e8dcbd", 586, 414, 58, 40, 3);
    text(ctx, "log", 615, 434, 13, "#43331f", "center", "700");
    ctx.strokeStyle = "#b03a2e";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(676, 442); ctx.lineTo(716, 418); ctx.stroke();
    ctx.strokeStyle = "#c9d4d8";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(716, 418); ctx.lineTo(738, 408); ctx.stroke();
  } else {
    fill(ctx, "#5a4230", 558, 400, 192, 78, 5);
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 2;
    rr(ctx, 570, 410, 168, 58, 4);
    ctx.stroke();
    ctx.fillStyle = "#c9932f";
    ctx.beginPath(); ctx.arc(654, 439, 10, 0, Math.PI * 2); ctx.fill();
    fill(ctx, "#2b2013", 651, 439, 6, 12, 3);
  }
  // Candle, ink pot and a stacked pair of books on top.
  fill(ctx, "#e8dcbd", 566, 336, 16, 36, 3);
  const flame = ctx.createRadialGradient(574, 326, 1, 574, 326, 20);
  flame.addColorStop(0, "rgba(255,236,180,1)");
  flame.addColorStop(1, "rgba(255,170,60,0)");
  fill(ctx, flame, 552, 304, 44, 44);
  fill(ctx, "#33565e", 676, 350, 76, 20, 3);
  fill(ctx, "#7a3a2e", 686, 330, 62, 20, 3);
}

function drawRugAndCat(ctx, state, t) {
  ctx.save();
  ctx.translate(330, 562);
  ctx.transform(1, 0, -0.18, 0.42, 0, 0);
  fill(ctx, "#6e2f2a", -220, -110, 440, 220, 18);
  fill(ctx, "#7d3a32", -196, -88, 392, 176, 14);
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 5;
  rr(ctx, -168, -62, 336, 124, 10);
  ctx.stroke();
  if (state.rugLifted) {
    ctx.fillStyle = "#54301f";
    ctx.beginPath();
    ctx.moveTo(-220, 110); ctx.lineTo(-96, 110); ctx.lineTo(-220, -6);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (!state.rugLifted) {
    text(ctx, "a curled corner…", 196, 532, 14, "#e8c98a", "center", "600", "Verdana, sans-serif");
  }
  // The cat, asleep by the desk leg, breathing slowly.
  const breathe = Math.sin(t * 1.6) * 2;
  ctx.fillStyle = "#20262b";
  ctx.beginPath(); ctx.ellipse(634, 552, 62, 30 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(688, 540, 24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(672, 524); ctx.lineTo(678, 504); ctx.lineTo(690, 520);
  ctx.moveTo(692, 520); ctx.lineTo(704, 504); ctx.lineTo(706, 526);
  ctx.fill();
  ctx.strokeStyle = "#20262b";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(576, 560);
  ctx.quadraticCurveTo(536, 566, 528, 536 + Math.sin(t * 2.1) * 4);
  ctx.stroke();
  ctx.strokeStyle = "#e8c98a";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(680, 542); ctx.lineTo(690, 542); ctx.stroke();
}

function lockTag(ctx, x, y, label, open) {
  fill(ctx, open ? "#2e6e4e" : "#6e2f2a", x - 52, y - 13, 104, 26, 13);
  text(ctx, `${open ? "✓ " : ""}${label}`, x, y + 1, 14, "#f4ead2", "center", "700", "Verdana, sans-serif");
}

function drawDoor(ctx, state, t) {
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 3 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  fill(ctx, "#241a10", 906, 72, 316, 544, 10);
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(0, 84, 0, 604);
    dawn.addColorStop(0, "#f2c98a");
    dawn.addColorStop(0.55, "#d98e6a");
    dawn.addColorStop(1, "#7a5a6e");
    fill(ctx, dawn, 922, 86, 284, 518);
    ctx.fillStyle = "#fff0d0";
    ctx.beginPath(); ctx.arc(1064, 330, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(70,50,80,0.8)";
    ctx.lineWidth = 3;
    for (const [gx, gy, gs] of [[986, 210, 16], [1130, 180, 13], [1086, 252, 11]]) {
      drawSymbol(ctx, "gull", gx, gy, gs, "rgba(70,50,80,0.85)");
    }
    ctx.fillStyle = "#3a2c33";
    ctx.beginPath();
    ctx.moveTo(922, 604); ctx.lineTo(1000, 500); ctx.lineTo(1090, 548); ctx.lineTo(1206, 486); ctx.lineTo(1206, 604);
    ctx.closePath(); ctx.fill();
    // The open door, swung toward the viewer.
    ctx.fillStyle = "#4a3524";
    ctx.beginPath();
    ctx.moveTo(922, 86); ctx.lineTo(852, 130); ctx.lineTo(852, 640); ctx.lineTo(922, 604);
    ctx.closePath(); ctx.fill();
    text(ctx, "OUT", 1064, 140, 44, "#43331f", "center", "700");
    ctx.restore();
    return;
  }
  const doorGrad = ctx.createLinearGradient(922, 0, 1206, 0);
  doorGrad.addColorStop(0, "#5a4230");
  doorGrad.addColorStop(0.5, "#4a3524");
  doorGrad.addColorStop(1, "#3a2a1a");
  fill(ctx, doorGrad, 922, 86, 284, 518);
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 3;
  for (let x = 970; x < 1206; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 86); ctx.lineTo(x, 604); ctx.stroke();
  }
  for (const y of [150, 330, 520]) {
    fill(ctx, "#22262b", 922, y, 284, 22);
    ctx.fillStyle = "#8a949c";
    for (let x = 946; x < 1200; x += 42) {
      ctx.beginPath(); ctx.arc(x, y + 11, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Lock 3: the symbol dial, high on the door.
  fill(ctx, "#22262b", 962, 182, 204, 84, 12);
  state.dials.forEach((symbol, i) => {
    const cx = 1006 + i * 58;
    ctx.fillStyle = state.locks.dial ? "#2e6e4e" : "#e8dcbd";
    ctx.beginPath(); ctx.arc(cx, 224, 25, 0, Math.PI * 2); ctx.fill();
    drawSymbol(ctx, symbol, cx, 224, 14, state.locks.dial ? "#f4ead2" : "#43331f");
  });
  lockTag(ctx, 1064, 164, "LOCK 3 · DIAL", state.locks.dial);
  // Lock 1: the brass padlock on its hasp.
  fill(ctx, "#22262b", 1030, 344, 68, 20, 6);
  ctx.strokeStyle = "#c9cdd2";
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (state.locks.padlock) ctx.arc(1064, 372, 24, Math.PI * 1.05, Math.PI * 2.15);
  else ctx.arc(1064, 372, 24, Math.PI, Math.PI * 2);
  ctx.stroke();
  fill(ctx, state.locks.padlock ? "#8a6a24" : "#c9932f", 1028, 368, 72, 62, 10);
  drawSymbol(ctx, "wave", 1064, 392, 15, "#5a4210");
  ctx.fillStyle = "#2b2013";
  ctx.beginPath(); ctx.arc(1064, 414, 6, 0, Math.PI * 2); ctx.fill();
  lockTag(ctx, 1064, 322, "LOCK 1 · KEY", state.locks.padlock);
  // Lock 2: the keypad.
  fill(ctx, "#22262b", 1018, 458, 92, 112, 10);
  fill(ctx, state.locks.keypad ? "#2e6e4e" : "#10181d", 1030, 470, 68, 24, 4);
  text(ctx, state.locks.keypad ? "OPEN" : "• • • •", 1064, 483, 14, state.locks.keypad ? "#f4ead2" : "#7fd4a8", "center", "700", "Verdana, sans-serif");
  ctx.fillStyle = "#39474f";
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      rr(ctx, 1032 + c * 22, 504 + r * 20, 17, 15, 3);
      ctx.fill();
    }
  }
  lockTag(ctx, 1064, 440, "LOCK 2 · CODE", state.locks.keypad);
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  drawWalls(ctx, t);
  drawWindow(ctx, t);
  drawChart(ctx);
  drawSampler(ctx);
  drawClock(ctx);
  drawVent(ctx, state);
  drawDesk(ctx, state);
  drawRugAndCat(ctx, state, t);
  drawDoor(ctx, state, t);
  // Vignette to keep the unease in the corners.
  const vig = ctx.createRadialGradient(640, 340, 380, 640, 340, 860);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.42)");
  fill(ctx, vig, 0, 0, W, H);
}

export { rr, fill, text };
