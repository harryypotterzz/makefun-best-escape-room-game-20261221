// state.js — the puzzle chain of Salt & Signal, kept apart from drawing.
// Three locks guard the door, and each opens by a different kind of thinking:
//   1. the brass padlock wants a key, and the key is behind a screwed vent;
//   2. the keypad wants the low-tide time the keeper always used;
//   3. the symbol dial wants the order stitched into the sampler on the wall.
// Every clue sits in plain sight in the one room; nothing is guessed.

export const KEYPAD_CODE = "0417";
export const DIAL_ANSWER = ["wave", "bell", "gull"];
export const DIAL_SYMBOLS = ["wave", "bell", "gull", "star"];

export const ITEMS = {
  tinyKey: { name: "Tiny key", icon: "key", blurb: "A tiny key, cold from under the rug." },
  screwdriver: { name: "Screwdriver", icon: "driver", blurb: "A flat screwdriver with a tar-black handle." },
  brassKey: { name: "Brass key", icon: "brass", blurb: "A heavy brass key, stamped with a wave." },
  logbook: { name: "Logbook page", icon: "page", blurb: "“I set the keypad to low tide, as always.”" },
};

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    clicks: 0,
    rugLifted: false,
    drawerOpen: false,
    ventOpen: false,
    inventory: [],
    selected: null,
    locks: { padlock: false, keypad: false, dial: false },
    keypadEntry: "",
    dials: ["star", "wave", "bell"],
    overlay: null, // null | "keypad" | "dial" | "logbook" | "chart" | "sampler"
    message: "The tide is coming back. Three locks, one door — search the room.",
    messageAt: 0,
    hintLevel: 0,
    lastProgressAt: 0,
    escaped: false,
    escapeTime: 0,
    shake: 0,
    doorGlow: 0,
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function locksOpen(state) {
  return [state.locks.padlock, state.locks.keypad, state.locks.dial].filter(Boolean).length;
}

function progress(state) {
  state.lastProgressAt = state.elapsed;
  state.hintLevel = 0;
}

function maybeEscape(state, sounds) {
  if (locksOpen(state) === 3 && !state.escaped) {
    state.escaped = true;
    state.escapeTime = state.elapsed;
    state.overlay = null;
    say(state, "The last lock gives. Salt air, wet stone, and the whole grey morning — you are out.");
    sounds.escape();
    return true;
  }
  return false;
}

// One click on a named hotspot. Returns a sound cue name for main.js to play.
export function interact(state, spot, sounds) {
  state.clicks += 1;
  const chosen = state.selected;

  if (spot === "rug") {
    if (!state.rugLifted) {
      state.rugLifted = true;
      give(state, "tinyKey");
      progress(state);
      say(state, "Under the rug's curled corner: a tiny key. The cat pretends it knew all along.");
      sounds.pickup();
    } else {
      say(state, "Only dust and a cat-shaped warm patch under the rug now.");
      sounds.click();
    }
    return;
  }

  if (spot === "drawer") {
    if (state.drawerOpen) {
      state.overlay = "logbook";
      say(state, "The keeper's logbook, open at the last dry page.");
      sounds.page();
    } else if (chosen === "tinyKey" || has(state, "tinyKey")) {
      state.drawerOpen = true;
      give(state, "screwdriver");
      give(state, "logbook");
      state.selected = null;
      progress(state);
      say(state, "The tiny key turns. Inside: a screwdriver and the keeper's logbook.");
      sounds.unlock();
    } else {
      say(state, "The desk drawer is locked. Its keyhole is very small.");
      sounds.rattle();
    }
    return;
  }

  if (spot === "vent") {
    if (state.ventOpen) {
      say(state, "The vent is empty now, smelling of soot and seaweed.");
      sounds.click();
    } else if (chosen === "screwdriver" || has(state, "screwdriver")) {
      state.ventOpen = true;
      give(state, "brassKey");
      state.selected = null;
      progress(state);
      say(state, "Four screws out, and behind the vent grille: a heavy brass key.");
      sounds.unlock();
    } else {
      say(state, "A vent grille, held by four flat screws. Something glints behind it.");
      sounds.rattle();
    }
    return;
  }

  if (spot === "chart") {
    state.overlay = "chart";
    say(state, "The tide chart. Someone has circled one line in red pencil, twice.");
    sounds.page();
    return;
  }

  if (spot === "sampler") {
    state.overlay = "sampler";
    say(state, "A stitched sampler, older than the lighthouse. Read it slowly.");
    sounds.page();
    return;
  }

  if (spot === "window") {
    say(state, "Storm sea, white water on the rocks. The lamp turns above you, patient as ever.");
    sounds.click();
    return;
  }

  if (spot === "cat") {
    say(state, "The keeper's cat. It opens one eye, judges you, and goes back to sleep.");
    sounds.meow();
    return;
  }

  if (spot === "clock") {
    say(state, "The clock stopped at 4:17 — the minute the sea went out, the keeper always said.");
    sounds.click();
    return;
  }

  if (spot === "padlock") {
    if (state.locks.padlock) {
      say(state, "The brass padlock hangs open.");
      sounds.click();
    } else if (chosen === "brassKey" || has(state, "brassKey")) {
      state.locks.padlock = true;
      state.selected = null;
      progress(state);
      say(state, "The brass key turns with a deep, satisfied clunk. Lock one of three, open.");
      sounds.unlock();
      maybeEscape(state, sounds);
    } else {
      say(state, "A brass padlock stamped with a wave. It wants a heavy brass key.");
      sounds.rattle();
    }
    return;
  }

  if (spot === "keypad") {
    if (state.locks.keypad) {
      say(state, "The keypad glows green. Lock two stays open.");
      sounds.click();
    } else {
      state.overlay = "keypad";
      state.keypadEntry = "";
      say(state, "Four digits. The keeper set it to something he would never forget.");
      sounds.click();
    }
    return;
  }

  if (spot === "dial") {
    if (state.locks.dial) {
      say(state, "The three dials rest at wave, bell, gull. Lock three stays open.");
      sounds.click();
    } else {
      state.overlay = "dial";
      say(state, "Three dials, four symbols each. The room itself must say the order.");
      sounds.click();
    }
    return;
  }

  if (spot === "door") {
    const left = 3 - locksOpen(state);
    if (state.escaped) {
      say(state, "Out. The door swings in the wind behind you.");
    } else {
      say(state, `The door is iron-bound oak. ${left} lock${left === 1 ? "" : "s"} still hold${left === 1 ? "s" : ""} it.`);
      sounds.rattle();
      state.shake = 1;
    }
    return;
  }
}

export function pressKeypad(state, digit, sounds) {
  if (digit === "clear") {
    state.keypadEntry = "";
    sounds.click();
    return;
  }
  if (digit === "enter") {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      state.overlay = null;
      progress(state);
      say(state, "0-4-1-7. Low tide. The keypad sighs green — lock two of three, open.");
      sounds.unlock();
      maybeEscape(state, sounds);
    } else {
      state.keypadEntry = "";
      state.shake = 1;
      say(state, "A flat buzz. Wrong digits — the keeper's number is written somewhere in this room.");
      sounds.buzz();
    }
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += digit;
    sounds.beep();
  }
}

export function turnDial(state, index, sounds) {
  const at = DIAL_SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
  sounds.tick();
  if (state.dials.join(",") === DIAL_ANSWER.join(",")) {
    state.locks.dial = true;
    state.overlay = null;
    progress(state);
    say(state, "Wave, bell, gull — something deep in the door lets go. Lock three of three, open.");
    sounds.unlock();
    maybeEscape(state, sounds);
  }
}

// A hint only once the room has stalled, then one step deeper each time.
export function hint(state) {
  const stalled = state.elapsed - state.lastProgressAt > 25;
  if (!stalled && state.hintLevel === 0) {
    say(state, "Not yet — look once more. Everything you need is in plain sight.");
    return;
  }
  state.hintLevel = Math.min(state.hintLevel + 1, 3);
  const steps = [
    !state.rugLifted
      ? "Corners hide things. Try the rug's curled corner."
      : !state.drawerOpen
        ? "A very small key for a very small keyhole — the desk drawer."
        : !state.ventOpen
          ? "Four flat screws, and you now own a flat screwdriver. The vent."
          : !state.locks.padlock
            ? "The brass key and the brass padlock were stamped by the same hand."
            : "The padlock is done. Two locks remain: digits and symbols.",
    !state.locks.keypad
      ? "The logbook says the keypad is low tide. The tide chart is on the wall."
      : "Digits done. Only the symbol dial remains.",
    "The sampler stitches the order: what greets, what warns, what returns.",
  ];
  say(state, "Hint: " + steps[state.hintLevel - 1]);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function rankFor(seconds, clicks) {
  if (seconds < 150 && clicks <= 22) return "Keeper of the Light";
  if (seconds < 300) return "Assistant Keeper";
  if (seconds < 540) return "Lamp Room Apprentice";
  return "Still Drying Out";
}
