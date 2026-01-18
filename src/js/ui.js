export function setCount(el, value) {
  el.textContent = String(value);
}

export function setStatus(el, msg) {
  el.textContent = msg;
}

export function setPauseButton(btn, isPaused) {
  btn.textContent = isPaused ? "Resume" : "Pause";
  btn.setAttribute("aria-pressed", String(isPaused));
}
