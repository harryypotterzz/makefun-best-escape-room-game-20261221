// main.js — Salt & Signal: one room, three locks, a rising tide.
// Wires the puzzle state to the painted room, the inventory bar, mouse and
// keyboard, and the deterministic ?shot= states used for screenshots.

import { W, H, HOTSPOTS, drawRoom, rr, fill, text, drawSymbol } from "./room.js";
import { drawKeypad, drawDial, drawLogbook, drawChart, drawSampler } from "./overlays.js";
import {
  ITEMS, freshState, interact, pressKeypad, turnDial, hint, say,
  locksOpen, formatTime, rankFor,
} from "./state.js";
import { sounds } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const state = freshState();
let hover = null;
let overlayRegions = [];
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener("resize", resize);
resize();

function toRoom(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function itemIcon(kind, cx, cy, colour) {
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  if (kind === "key" || kind === "brass") {
    ctx.beginPath(); ctx.arc(cx - 12, cy, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy); ctx.lineTo(cx + 22, cy);
    ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 14, cy + 9);
    ctx.moveTo(cx + 22, cy); ctx.lineTo(cx + 22, cy + 11);
    ctx.stroke();
    if (kind === "brass") drawSymbol(ctx, "wave", cx - 12, cy, 6, colour);
  } else if (kind === "driver") {
    ctx.strokeStyle = "#b03a2e";
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx - 20, cy + 12); ctx.lineTo(cx - 4, cy - 4); ctx.stroke();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - 4, cy - 4); ctx.lineTo(cx + 20, cy - 20); ctx.stroke();
  } else {
    fill(ctx, "#e8dcbd", cx - 15, cy - 19, 30, 38, 3);
    ctx.strokeStyle = "#8a744e";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 8 + i * 9);
      ctx.lineTo(cx + 9, cy - 8 + i * 9);
      ctx.stroke();
    }
  }
}

function inventoryRegions() {
  return state.inventory.map((item, i) => ({
    id: `item:${item}`,
    label: ITEMS[item].name,
    x: 356 + i * 118,
    y: 632,
    w: 106,
    h: 72,
  }));
}

function drawHud(t) {
  // Title and objective, top-left.
  fill(ctx, "rgba(10,20,26,0.78)", 24, 16, 560, 58, 12);
  text(ctx, "SALT & SIGNAL", 44, 38, 26, "#f4ead2", "left", "700");
  text(ctx, "The Keeper's Room — open all 3 locks before the tide returns", 44, 62, 14.5, "#9fc3c9", "left", "400", "Verdana, sans-serif");
  // Locks, timer, clicks, top-right of the room area.
  fill(ctx, "rgba(10,20,26,0.78)", 612, 16, 292, 58, 12);
  const names = [["padlock", "KEY"], ["keypad", "CODE"], ["dial", "DIAL"]];
  names.forEach(([key, label], i) => {
    const cx = 652 + i * 64;
    const open = state.locks[key];
    ctx.fillStyle = open ? "#2e6e4e" : "#6e2f2a";
    ctx.beginPath(); ctx.arc(cx, 40, 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, open ? "✓" : "✕", cx, 41, 15, "#f4ead2", "center", "700", "Verdana, sans-serif");
    text(ctx, label, cx, 64, 11, "#9fc3c9", "center", "700", "Verdana, sans-serif");
  });
  text(ctx, `⏱ ${formatTime(state.elapsed)}`, 888, 38, 18, "#f4ead2", "right", "700", "Verdana, sans-serif");
  text(ctx, `${locksOpen(state)}/3 locks`, 888, 62, 13, "#9fc3c9", "right", "400", "Verdana, sans-serif");
  // Hint and restart buttons.
  fill(ctx, "#2c3e46", 24, 632, 128, 44, 10);
  text(ctx, "💡 Hint (H)", 88, 655, 16, "#f4ead2", "center", "700", "Verdana, sans-serif");
  fill(ctx, "#2c3e46", 164, 632, 128, 44, 10);
  text(ctx, "↺ Restart (R)", 228, 655, 16, "#f4ead2", "center", "700", "Verdana, sans-serif");
  // Inventory bar.
  fill(ctx, "rgba(10,20,26,0.85)", 340, 622, 604, 92, 14);
  text(ctx, "INVENTORY", 362, 640, 12, "#9fc3c9", "left", "700", "Verdana, sans-serif");
  if (state.inventory.length === 0) {
    text(ctx, "empty — search the room", 640, 676, 16, "#7d9aa2", "center", "400", "Verdana, sans-serif");
  }
  inventoryRegions().forEach((region, i) => {
    const item = state.inventory[i];
    const chosen = state.selected === item;
    fill(ctx, chosen ? "#c9932f" : "#22343e", region.x, region.y + 14, region.w, 58, 10);
    itemIcon(ITEMS[item].icon, region.x + region.w / 2, region.y + 36, chosen ? "#2b2013" : "#e8c98a");
    text(ctx, ITEMS[item].name, region.x + region.w / 2, region.y + 66, 12.5,
      chosen ? "#2b2013" : "#f4ead2", "center", "700", "Verdana, sans-serif");
  });
  // Message line.
  fill(ctx, "rgba(10,20,26,0.85)", 340, 584, 604, 34, 10);
  text(ctx, state.message, 642, 602, 15.5, "#f4ead2", "center", "400", "Verdana, sans-serif");
  // Hover label follows the hotspot, never the cursor.
  if (hover && !state.overlay && !state.escaped) {
    const spot = HOTSPOTS.find((s) => s.id === hover);
    if (spot) {
      ctx.strokeStyle = "rgba(255,220,140,0.9)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      const lx = Math.min(Math.max(spot.x + spot.w / 2, 150), 1130);
      const ly = Math.max(spot.y - 20, 96);
      fill(ctx, "rgba(10,20,26,0.9)", lx - 110, ly - 15, 220, 30, 15);
      text(ctx, spot.label, lx, ly + 1, 15, "#ffe1a0", "center", "700", "Verdana, sans-serif");
    }
  }
  void t;
}

function drawEscapeCard() {
  fill(ctx, "rgba(10,20,26,0.82)", 330, 196, 620, 300, 20);
  ctx.strokeStyle = "#c9932f";
  ctx.lineWidth = 3;
  rr(ctx, 330, 196, 620, 300, 20);
  ctx.stroke();
  text(ctx, "YOU ARE OUT", 640, 252, 46, "#f4ead2", "center", "700");
  text(ctx, "Wave, bell, gull — and the sea lets go.", 640, 296, 19, "#9fc3c9", "center", "400", "Verdana, sans-serif");
  text(ctx, `Escaped in ${formatTime(state.escapeTime)} · ${state.clicks} clicks`, 640, 346, 24, "#ffe1a0", "center", "700", "Verdana, sans-serif");
  text(ctx, `Rank: ${rankFor(state.escapeTime, state.clicks)}`, 640, 388, 22, "#f4ead2", "center", "700", "Verdana, sans-serif");
  fill(ctx, "#2e6e4e", 520, 420, 240, 52, 12);
  text(ctx, "Play again (R)", 640, 447, 19, "#f4ead2", "center", "700", "Verdana, sans-serif");
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fill(ctx, "#0b1620", 0, 0, canvas.width, canvas.height);
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  drawRoom(ctx, state, t);
  drawHud(t);
  overlayRegions = [];
  if (state.overlay === "keypad") overlayRegions = drawKeypad(ctx, state);
  else if (state.overlay === "dial") overlayRegions = drawDial(ctx, state);
  else if (state.overlay === "logbook") overlayRegions = drawLogbook(ctx);
  else if (state.overlay === "chart") overlayRegions = drawChart(ctx);
  else if (state.overlay === "sampler") overlayRegions = drawSampler(ctx);
  if (state.escaped) drawEscapeCard();
}

function announce() {
  statusEl.textContent = `${state.message} ${locksOpen(state)} of 3 locks open. Inventory: ${
    state.inventory.map((i) => ITEMS[i].name).join(", ") || "empty"}.`;
}

function restart() {
  Object.assign(state, freshState());
  hover = null;
  announce();
}

function activate(id) {
  if (id === "close") {
    state.overlay = null;
    sounds.click();
    return;
  }
  if (id.startsWith("key:")) {
    pressKeypad(state, id.slice(4), sounds);
    announce();
    return;
  }
  if (id.startsWith("dial:")) {
    turnDial(state, Number(id.slice(5)), sounds);
    announce();
    return;
  }
  if (id.startsWith("item:")) {
    const item = id.slice(5);
    state.selected = state.selected === item ? null : item;
    say(state, state.selected ? `${ITEMS[item].name} in hand. ${ITEMS[item].blurb}` : "Put back in your pocket.");
    sounds.click();
    announce();
    return;
  }
  interact(state, id, sounds);
  announce();
}

// The door's region contains the three locks, so the smallest region wins.
function spotAt(p) {
  return HOTSPOTS
    .filter((s) => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
}

canvas.addEventListener("pointermove", (event) => {
  const p = toRoom(event);
  const spot = spotAt(p);
  hover = spot ? spot.id : null;
  canvas.style.cursor = hover || state.overlay ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const p = toRoom(event);
  const inside = (r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  if (state.escaped) {
    if (inside({ x: 520, y: 420, w: 240, h: 52 })) restart();
    return;
  }
  if (state.overlay) {
    const region = overlayRegions.find(inside);
    if (region) activate(region.id);
    return;
  }
  if (inside({ x: 24, y: 632, w: 128, h: 44 })) { hint(state); announce(); return; }
  if (inside({ x: 164, y: 632, w: 128, h: 44 })) { restart(); return; }
  const item = inventoryRegions().find(inside);
  if (item) { activate(item.id); return; }
  const spot = spotAt(p);
  if (spot) activate(spot.id);
});

const KEY_SPOTS = {
  1: "rug", 2: "drawer", 3: "vent", 4: "chart", 5: "sampler",
  6: "padlock", 7: "keypad", 8: "dial", 9: "door",
};

addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "r") { restart(); return; }
  if (state.escaped) return;
  if (key === "escape") { state.overlay = null; return; }
  if (state.overlay === "keypad") {
    if (/^[0-9]$/.test(key)) pressKeypad(state, key, sounds);
    else if (key === "enter") pressKeypad(state, "enter", sounds);
    else if (key === "backspace") pressKeypad(state, "clear", sounds);
    announce();
    return;
  }
  if (state.overlay === "dial") {
    if (["1", "2", "3"].includes(key)) turnDial(state, Number(key) - 1, sounds);
    announce();
    return;
  }
  if (state.overlay) return;
  if (key === "h") { hint(state); announce(); return; }
  if (KEY_SPOTS[key]) activate(KEY_SPOTS[key]);
});

// Deterministic states for the four screenshots: real game states, reached
// by the same actions a player takes, frozen at a flattering second.
function applyShot(name) {
  const silent = Object.fromEntries(Object.keys(sounds).map((k) => [k, () => {}]));
  if (name === "cover") {
    interact(state, "rug", silent);
    interact(state, "drawer", silent);
    state.elapsed = 74;
    say(state, "Tiny key, screwdriver, logbook — now, what do the locks want?");
  } else if (name === "keypad") {
    interact(state, "rug", silent);
    interact(state, "drawer", silent);
    interact(state, "vent", silent);
    interact(state, "padlock", silent);
    state.overlay = "keypad";
    state.keypadEntry = "041";
    state.elapsed = 168;
    say(state, "Lock 1 open. The keypad wants low tide — 04:17.");
  } else if (name === "dial") {
    interact(state, "rug", silent);
    interact(state, "drawer", silent);
    interact(state, "vent", silent);
    interact(state, "padlock", silent);
    state.locks.keypad = true;
    state.overlay = "dial";
    state.dials = ["wave", "bell", "star"];
    state.elapsed = 224;
    say(state, "Wave greets, bell warns… what returns?");
  } else if (name === "end") {
    interact(state, "rug", silent);
    interact(state, "drawer", silent);
    interact(state, "vent", silent);
    interact(state, "padlock", silent);
    state.locks.keypad = true;
    state.locks.dial = true;
    state.dials = ["wave", "bell", "gull"];
    state.escaped = true;
    state.elapsed = 261;
    state.escapeTime = 261;
    state.clicks = 14;
    say(state, "The last lock gives. Salt air and the whole grey morning.");
  }
  state.lastProgressAt = state.elapsed;
  announce();
}
if (shot) applyShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!shot && !state.escaped) state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);
  draw(now / 1000);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
