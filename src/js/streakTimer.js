import { formatMMSS } from "./timeFormat.js";

export class StreakTimer {
  constructor({ getStartEpochMs, onTick }) {
    this.getStartEpochMs = getStartEpochMs; 
    this.onTick = onTick; 
    this._timer = null;
  }

  start() {
    if (this._timer) return;

    const tick = () => {
      const start = this.getStartEpochMs();
      const elapsed = Date.now() - start;
      this.onTick(formatMMSS(elapsed), elapsed);
    };

    tick();
    this._timer = setInterval(tick, 250);
  }

  stop() {
    if (!this._timer) return;
    clearInterval(this._timer);
    this._timer = null;
  }
}
