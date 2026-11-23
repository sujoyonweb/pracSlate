const Timer = {
  duration: 15000,
  startTime: null,
  animationFrameId: null,
  remaining: 15000,
  isRunning: false,
  isPaused: false,

  onTick: null,
  onComplete: null,

  _runLoop() {
    const loop = (currentTime) => {
      if (!this.isRunning) return;

      const elapsed = currentTime - this.startTime;
      this.remaining = Math.max(0, this.duration - elapsed);

      const percentage = this.duration > 0 ? this.remaining / this.duration : 0;
      if (this.onTick) {
        this.onTick(percentage);
      }

      if (this.remaining > 0) {
        this.animationFrameId = requestAnimationFrame(loop);
      } else {
        this.isRunning = false;
        this.isPaused = false;
        if (this.onComplete) this.onComplete();
      }
    };

    this.animationFrameId = requestAnimationFrame(loop);
  },

  start(durationInSeconds = 15) {
    this.stop();

    this.duration = durationInSeconds * 1000;
    this.remaining = this.duration;
    this.startTime = performance.now();
    this.isRunning = true;
    this.isPaused = false;

    this._runLoop();
  },

  pause() {
    if (!this.isRunning) return;
    const elapsed = performance.now() - this.startTime;
    this.remaining = Math.max(0, this.duration - elapsed);
    this.isRunning = false;
    this.isPaused = true;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  },

  resume() {
    if (!this.isPaused || this.remaining <= 0) return;
    // Shift startTime forward by the paused gap so elapsed & getTimeTaken() stay exact
    this.startTime = performance.now() - (this.duration - this.remaining);
    this.isPaused = false;
    this.isRunning = true;

    this._runLoop();
  },

  stop() {
    this.isRunning = false;
    this.isPaused = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  },

  getTimeTaken() {
    if (this.isRunning && this.startTime !== null) {
      const elapsed = Math.min(this.duration, performance.now() - this.startTime);
      return (elapsed / 1000).toFixed(2);
    }
    return ((this.duration - this.remaining) / 1000).toFixed(2);
  }
};