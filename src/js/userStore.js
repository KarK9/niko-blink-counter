const USER_KEY = "userBlinkCount";
const LAST_BLINK_KEY = "userLastBlinkAt"; 

export function loadUserCount() {
  const raw = localStorage.getItem(USER_KEY);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function saveUserCount(count) {
  localStorage.setItem(USER_KEY, String(count));
}

export function resetUserCount() {
  localStorage.removeItem(USER_KEY);
}

export function loadLastBlinkAt() {
  const raw = localStorage.getItem(LAST_BLINK_KEY);
  const n = Number(raw);
  // If none saved yet, treat “start now”
  return Number.isFinite(n) && n > 0 ? n : Date.now();
}

export function saveLastBlinkAt(epochMs) {
  localStorage.setItem(LAST_BLINK_KEY, String(epochMs));
}

export function resetLastBlinkAt() {
  localStorage.removeItem(LAST_BLINK_KEY);
}
