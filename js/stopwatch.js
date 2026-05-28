const Stopwatch = {
  isRunning: false,
  sessionStartTime: 0,
  questionStartTime: 0,
  pausedTimeSession: 0,
  pausedTimeQuestion: 0,
  animationFrameId: null,
  onTick: null,

  // --- NEW: Memory Sync Helper ---
  syncMemory() {
    if (typeof AppStorage !== 'undefined') {
      AppStorage.saveStopwatch({
        isRunning: this.isRunning,
        sessionStartTime: this.sessionStartTime,
        questionStartTime: this.questionStartTime,
        pausedTimeSession: this.pausedTimeSession,
        pausedTimeQuestion: this.pausedTimeQuestion
      });
    }
  },

  // --- NEW: Restore Protocol ---
  restore() {
    if (typeof AppStorage !== 'undefined') {
      const saved = AppStorage.loadStopwatch();
      if (saved) {
        this.isRunning = saved.isRunning;
        this.sessionStartTime = saved.sessionStartTime;
        this.questionStartTime = saved.questionStartTime;
        this.pausedTimeSession = saved.pausedTimeSession;
        this.pausedTimeQuestion = saved.pausedTimeQuestion;

        if (this.isRunning) {
            this.start(true); // Jumpstart the loop without overwriting timestamps
        } else if (this.onTick) {
            this.onTick(this.pausedTimeSession, this.pausedTimeQuestion); // Render paused state
        }
      }
    }
  },

  // --- UPDATED: Start (Accepts restore flag) ---
  start(isRestoring = false) {
    if (this.isRunning && !isRestoring) return;
    
    if (!isRestoring) {
      const now = Date.now();
      this.sessionStartTime = now - this.pausedTimeSession;
      this.questionStartTime = now - this.pausedTimeQuestion;
    }
    
    this.isRunning = true;
    this.syncMemory(); // Save state
    
    const loop = () => {
      if (!this.isRunning) return;
      const currentTime = Date.now();
      if (this.onTick) this.onTick(currentTime - this.sessionStartTime, currentTime - this.questionStartTime);
      this.animationFrameId = requestAnimationFrame(loop);
    };
    
    this.animationFrameId = requestAnimationFrame(loop);
  },

  pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    cancelAnimationFrame(this.animationFrameId);
    
    const now = Date.now();
    this.pausedTimeSession = now - this.sessionStartTime;
    this.pausedTimeQuestion = now - this.questionStartTime;
    this.syncMemory(); // Save state
  },

  resetQuestion() {
    this.questionStartTime = Date.now();
    this.pausedTimeQuestion = 0;
    this.syncMemory(); // Save state
    if (!this.isRunning && this.onTick) this.onTick(this.pausedTimeSession, 0); 
  },

  resetAll() {
    this.pause();
    this.pausedTimeSession = 0;
    this.pausedTimeQuestion = 0;
    if (typeof AppStorage !== 'undefined') AppStorage.clearStopwatch(); // Wipe memory
    if (this.onTick) this.onTick(0, 0);
  },

  formatSession(ms) {
    const totalSec = Math.floor(ms / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  },

  formatQuestion(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    const hund = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
    return { main: `${m}:${s}`, ms: `.${hund}` };
  }
};