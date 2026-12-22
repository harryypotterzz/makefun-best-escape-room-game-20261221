// overlays.js — close-ups that open over the room: the keypad, the symbol
// dial, and the three readable clues. Each returns its own click regions so
// main.js can route mouse and keyboard to the same actions.

import { W, H, rr, fill, text, drawSymbol } from "./room.js";

function panel(ctx, title, subtitle) {
  fill(ctx, "rgba(6,12,16,0.72)", 0, 0, W, H);
  fill(ctx, "#1d2c34", 390, 92, 500, 500, 18);
  ctx.strokeStyle = "#c9932f";
  ctx.lineWidth = 3;
  rr(ctx, 390, 92, 500, 500, 18);
  ctx.stroke();
  text(ctx, title, 640, 138, 30, "#f4ead2", "center", "700");
  text(ctx, subtitle, 640, 172, 16, "#9fc3c9", "center", "400", "Verdana, sans-serif");
  fill(ctx, "#6e2f2a", 838, 108, 36, 36, 18);
  text(ctx, "×", 856, 127, 24, "#f4ead2", "center", "700", "Verdana, sans-serif");
  return [{ id: "close", label: "Close", x: 838, y: 108, w: 36, h: 36 }];
}

export function drawKeypad(ctx, state) {
  const regions = panel(ctx, "LOCK 2 · KEYPAD", "Four digits. The keeper set it to low tide.");
  fill(ctx, "#0d1418", 490, 202, 300, 62, 10);
  const shown = state.keypadEntry.padEnd(4, "·").split("").join("  ");
  text(ctx, shown, 640, 235, 38, "#7fd4a8", "center", "700", "Verdana, sans-serif");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "enter"];
  keys.forEach((key, i) => {
    const x = 502 + (i % 3) * 96;
    const y = 288 + Math.floor(i / 3) * 66;
    const isEnter = key === "enter";
    fill(ctx, isEnter ? "#2e6e4e" : "#2c3e46", x, y, 84, 54, 10);
    text(ctx, isEnter ? "OPEN" : key === "clear" ? "CLEAR" : key, x + 42, y + 28,
      isEnter || key === "clear" ? 17 : 26, "#f4ead2", "center", "700", "Verdana, sans-serif");
    regions.push({ id: `key:${key}`, label: `Keypad ${key}`, x, y, w: 84, h: 54 });
  });
  text(ctx, "Keyboard: type digits, Enter to try, Esc to step back", 640, 574, 14, "#7d9aa2", "center", "400", "Verdana, sans-serif");
  return regions;
}

export function drawDial(ctx, state) {
  const regions = panel(ctx, "LOCK 3 · SYMBOL DIAL", "Click a dial to turn it. The room says the order.");
  state.dials.forEach((symbol, i) => {
    const cx = 500 + i * 140;
    const cy = 330;
    ctx.fillStyle = "#22262b";
    ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8dcbd";
    ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9932f";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, symbol, cx, cy - 8, 30, "#43331f");
    text(ctx, symbol.toUpperCase(), cx, cy + 38, 15, "#43331f", "center", "700", "Verdana, sans-serif");
    text(ctx, `${i + 1}`, cx, cy - 92, 18, "#9fc3c9", "center", "700", "Verdana, sans-serif");
    regions.push({ id: `dial:${i}`, label: `Turn dial ${i + 1} (now ${symbol})`, x: cx - 66, y: cy - 66, w: 132, h: 132 });
  });
  text(ctx, "wave · bell · gull · star — four symbols, three dials", 640, 472, 17, "#c9d8dc", "center", "400", "Verdana, sans-serif");
  text(ctx, "Keyboard: 1, 2, 3 turn the dials · Esc to step back", 640, 574, 14, "#7d9aa2", "center", "400", "Verdana, sans-serif");
  return regions;
}

export function drawLogbook(ctx) {
  const regions = panel(ctx, "THE KEEPER'S LOGBOOK", "Last dry page, in a careful hand.");
  fill(ctx, "#e8dcbd", 440, 204, 400, 320, 6);
  const lines = [
    "Storm took the jetty again.",
    "Cat asleep on the good rug.",
    "",
    "If I lock myself in once more,",
    "remember: the keypad is",
    "LOW TIDE, as always.",
    "",
    "Brass key stays behind the vent,",
    "where the soot keeps it honest.",
  ];
  lines.forEach((line, i) => {
    const strong = line.includes("LOW TIDE");
    text(ctx, line, 640, 246 + i * 32, strong ? 24 : 20, strong ? "#b03a2e" : "#43331f",
      "center", strong ? "700" : "400");
  });
  text(ctx, "Esc or × to put it down", 640, 574, 14, "#7d9aa2", "center", "400", "Verdana, sans-serif");
  return regions;
}

export function drawChart(ctx) {
  const regions = panel(ctx, "TIDE CHART", "Harbour table, circled twice in red pencil.");
  fill(ctx, "#e8dcbd", 450, 204, 380, 320, 6);
  const rows = [
    ["HIGH WATER", "10:52", false],
    ["LOW WATER", "04:17", true],
    ["HIGH WATER", "23:08", false],
    ["LOW WATER", "16:44", false],
  ];
  rows.forEach(([kind, when, circled], i) => {
    const y = 262 + i * 64;
    if (circled) {
      ctx.strokeStyle = "#b03a2e";
      ctx.lineWidth = 4;
      rr(ctx, 474, y - 26, 332, 52, 26);
      ctx.stroke();
    }
    text(ctx, kind, 496, y, 20, "#5a4a30", "left", "700", "Verdana, sans-serif");
    text(ctx, when, 784, y, 30, circled ? "#b03a2e" : "#43331f", "right", "700", "Verdana, sans-serif");
  });
  text(ctx, "The sea lets go at 04:17. The clock agrees.", 640, 552, 16, "#9fc3c9", "center", "400", "Verdana, sans-serif");
  return regions;
}

export function drawSampler(ctx) {
  const regions = panel(ctx, "THE SAMPLER", "Stitched 1897, older than the lighthouse.");
  fill(ctx, "#e6d9c3", 440, 204, 400, 320, 6);
  const rows = [
    ["wave", "WAVE greets", "#33565e"],
    ["bell", "BELL warns", "#7a4a24"],
    ["gull", "GULL returns", "#4a5e35"],
  ];
  rows.forEach(([symbol, line, colour], i) => {
    const y = 272 + i * 84;
    drawSymbol(ctx, symbol, 522, y, 30, colour);
    text(ctx, line, 582, y, 34, colour, "left", "700");
  });
  text(ctx, "First what greets, then what warns, last what returns.", 640, 552, 16, "#9fc3c9", "center", "400", "Verdana, sans-serif");
  return regions;
}
