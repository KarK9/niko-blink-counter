import { LOOP_DURATION_MS, BLINK_TIMES_MS } from "./blinkTimes.js";
import { BlinkScheduler } from "./blinkScheduler.js";
import { loadCount, saveCount, resetCount } from "./counterStore.js";
import { setCount, setStatus, setPauseButton } from "./ui.js";

import {
  loadUserCount,
  saveUserCount,
  resetUserCount,
  loadLastBlinkAt,
  saveLastBlinkAt,
  resetLastBlinkAt,
} from "./userStore.js";

import { StreakTimer } from "./streakTimer.js";
import { rivalryLine } from "./taunts.js";
import { createGifFreezer } from "./gifFreeze.js";

import {
  loadBestStreakMs,
  saveBestStreakMs,
  resetBestStreakMs,
} from "./bestStreakStore.js";

import { formatMMSS } from "./timeFormat.js";

const nikoGif = document.getElementById("nikoGif");

const nikoCountEl = document.getElementById("nikoCount");
const userCountEl = document.getElementById("userCount");
const streakTimeEl = document.getElementById("streakTime");
const bestStreakTimeEl = document.getElementById("bestStreakTime");
const rivalryEl = document.getElementById("rivalry");

const userBlinkBtn = document.getElementById("userBlinkBtn");
const resetBtn = document.getElementById("resetBtn");
const pauseBtn = document.getElementById("pauseBtn");
const statusEl = document.getElementById("status");

// Cache-bust the GIF but keep correct path from HTML
const baseSrc = nikoGif.getAttribute("src");
nikoGif.src = `${baseSrc}?v=${Date.now()}`;

const freezer = createGifFreezer(nikoGif);

// --- State
let nikoCount = loadCount();
let userCount = loadUserCount();
let lastBlinkAt = loadLastBlinkAt(); // epoch ms

let bestStreakMs = loadBestStreakMs();
bestStreakTimeEl.textContent = formatMMSS(bestStreakMs);

let currentStreakMs = 0;

let paused = false;
let pausedAt = 0;

setCount(nikoCountEl, nikoCount);
setCount(userCountEl, userCount);

function updateRivalry(streakMs = currentStreakMs) {
  rivalryEl.textContent = rivalryLine({ nikoCount, userCount, streakMs });
}
updateRivalry(0);

function maybeUpdateBest(streakMs) {
  if (streakMs > bestStreakMs) {
    bestStreakMs = streakMs;
    saveBestStreakMs(bestStreakMs);
    bestStreakTimeEl.textContent = formatMMSS(bestStreakMs);
    setStatus(statusEl, "NEW RECORD. eyes are overrated anyway.");
  }
}

// --- Niko blink scheduler
const scheduler = new BlinkScheduler({
  loopMs: LOOP_DURATION_MS,
  blinkTimesMs: BLINK_TIMES_MS,
  onBlink: () => {
    nikoCount += 1;
    saveCount(nikoCount);
    setCount(nikoCountEl, nikoCount);
    setStatus(statusEl, "They blinked.");
  },
});

// --- Streak timer (time since last user blink)
const streakTimer = new StreakTimer({
  getStartEpochMs: () => lastBlinkAt,
  onTick: (formatted, ms) => {
    currentStreakMs = ms;
    streakTimeEl.textContent = formatted;
    updateRivalry(ms);
  },
});

// Start everything
scheduler.start();
streakTimer.start();
setStatus(statusEl, "watching...");

// --- User blink button
userBlinkBtn.addEventListener("click", () => {
  // end streak at its *current* value (paused-safe)
  maybeUpdateBest(currentStreakMs);

  userCount += 1;
  saveUserCount(userCount);
  setCount(userCountEl, userCount);

  lastBlinkAt = Date.now();
  saveLastBlinkAt(lastBlinkAt);

  currentStreakMs = 0;
  streakTimeEl.textContent = "00:00";

  setStatus(statusEl, "you blinked. niko noticed.");
  updateRivalry(0);
});

// --- Reset (resets best too, because “everything forgiven”)
resetBtn.addEventListener("click", () => {
  nikoCount = 0;
  userCount = 0;

  resetCount();
  resetUserCount();
  saveCount(nikoCount);
  saveUserCount(userCount);

  resetBestStreakMs();
  bestStreakMs = 0;
  bestStreakTimeEl.textContent = "00:00";

  lastBlinkAt = Date.now();
  resetLastBlinkAt();
  saveLastBlinkAt(lastBlinkAt);

  currentStreakMs = 0;
  setCount(nikoCountEl, nikoCount);
  setCount(userCountEl, userCount);
  streakTimeEl.textContent = "00:00";
  updateRivalry(0);

  if (paused) {
    paused = false;
    freezer.unfreeze();
    setPauseButton(pauseBtn, false);
    pauseBtn.textContent = "Pause";
    pauseBtn.setAttribute("aria-pressed", "false");
  }

  // ensure running
  scheduler.stop();
  scheduler.start();
  streakTimer.stop();
  streakTimer.start();

  setStatus(statusEl, "everything forgiven.");
});

// --- Pause/resume EVERYTHING (scheduler + timer + GIF)
pauseBtn.addEventListener("click", () => {
  if (!paused) {
    paused = true;
    pausedAt = Date.now();

    scheduler.stop();
    streakTimer.stop();
    freezer.freeze();

    pauseBtn.textContent = "Resume";
    pauseBtn.setAttribute("aria-pressed", "true");
    setStatus(statusEl, "paused. They are staring.");
    return;
  }

  // resume: don't count paused time into streak
  paused = false;
  const pausedDuration = Date.now() - pausedAt;
  lastBlinkAt += pausedDuration;
  saveLastBlinkAt(lastBlinkAt);

  freezer.unfreeze();

  scheduler.start();
  streakTimer.start();

  pauseBtn.textContent = "Pause";
  pauseBtn.setAttribute("aria-pressed", "false");
  setStatus(statusEl, "watching...");
});
