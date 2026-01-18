const KEY = "nikoBlinkCount";

export function loadCount() {
  const raw = localStorage.getItem(KEY);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function saveCount(count) {
  localStorage.setItem(KEY, String(count));
}

export function resetCount() {
  localStorage.removeItem(KEY);
}
