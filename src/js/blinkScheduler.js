export class BlinkScheduler {
  constructor({ loopMs, blinkTimesMs, onBlink }) {
    this.loopMs = loopMs;
    this.blinkTimesMs = blinkTimesMs.slice().sort((a, b) => a - b);
    this.onBlink = onBlink;

    this._running = false;
    this._start = 0;
    this._blinkIndex = 0;
    this._cycle = 0;
    this._timer = null;
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._start = performance.now();
    this._blinkIndex = 0;
    this._cycle = 0;
    this._scheduleNext();
  }

  stop() {
    this._running = false;
    if (this._timer) clearTimeout(this._timer);
    this._timer = null;
  }

  isRunning() {
    return this._running;
  }

  _scheduleNext() {
    if (!this._running) return;

    const now = performance.now();
    const tInCycle = this.blinkTimesMs[this._blinkIndex];
    const target = this._start + this._cycle * this.loopMs + tInCycle;

    const delay = Math.max(0, target - now);

    this._timer = setTimeout(() => {
      if (!this._running) return;

      this.onBlink();

      this._blinkIndex += 1;
      if (this._blinkIndex >= this.blinkTimesMs.length) {
        this._blinkIndex = 0;
        this._cycle += 1;
      }

      this._scheduleNext();
    }, delay);
  }
}
