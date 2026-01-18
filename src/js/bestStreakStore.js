const KEY = "bestNoBlinkStreakMs";

export function loadBestStreakMs() {
  const raw = localStorage.getItem(KEY);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function saveBestStreakMs(ms) {
  localStorage.setItem(KEY, String(Math.max(0, Math.floor(ms))));
}

export function resetBestStreakMs() {
  localStorage.removeItem(KEY);
}
