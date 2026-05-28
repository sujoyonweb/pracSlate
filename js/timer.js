const Timer = {
  duration: 15000, // 15 seconds in milliseconds
  startTime: null,
  animationFrameId: null,
  remaining: 15000,
  isRunning: false,

  // Hooks for the UI to listen to
  onTick: null,     // Fires every frame (passes the percentage remaining)
  onComplete: null, // Fires when time hits 0

  start(durationInSeconds = 15) {
    // Stop any existing timer before starting a new one
    this.stop();
    
    this.duration = durationInSeconds * 1000;
    this.remaining = this.duration;
    this.startTime = performance.now();
    this.isRunning = true;
    
    // The recursive loop that runs on every screen paint (usually 60fps or 120fps)
    const loop = (currentTime) => {
      if (!this.isRunning) return;

      const elapsed = currentTime - this.startTime;
      this.remaining = Math.max(0, this.duration - elapsed);

      // Calculate a clean multiplier from 1.0 down to 0.0 for the CSS scaleX transformation
      const percentage = this.remaining / this.duration;
      
      // Tell the UI to shrink the bar
      if (this.onTick) {
        this.onTick(percentage);
      }

      // If time is up, stop. Otherwise, request the next frame.
      if (this.remaining > 0) {
        this.animationFrameId = requestAnimationFrame(loop);
      } else {
        this.isRunning = false;
        if (this.onComplete) this.onComplete();
      }
    };

    // Kick off the first frame
    this.animationFrameId = requestAnimationFrame(loop);
  },

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  },

  getTimeTaken() {
    // Returns how many seconds the user took to answer
    return ((this.duration - this.remaining) / 1000).toFixed(2);
  }
};