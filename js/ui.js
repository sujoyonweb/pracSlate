const AppWakeLock = {
  wakeLock: null,

  async request() {
    if ('wakeLock' in navigator) {
      try {
        this.wakeLock = await navigator.wakeLock.request('screen');
        
        // Safety: If the lock drops for system reasons, log it (optional)
        this.wakeLock.addEventListener('release', () => {
          console.log('Screen Wake Lock released');
        });
      } catch (err) {
        console.error(`${err.name}, ${err.message}`);
      }
    }
  },

  release() {
    if (this.wakeLock !== null) {
      this.wakeLock.release();
      this.wakeLock = null;
    }
  }
};

// Handle tab switching (browsers drop the lock when you switch tabs)
document.addEventListener('visibilitychange', async () => {
  if (this.wakeLock !== null && document.visibilityState === 'visible') {
    AppWakeLock.request(); // Re-request if you come back to the active app
  }
});


const UI = {
  // --- DOM Elements ---
  answerInput: document.getElementById('answer-input'),
  timerBar: document.getElementById('timer-bar'),
  questionDisplay: document.getElementById('question-display'),
  
  // --- Audio Engine ---
  audioCtx: null,
  
  initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  playTick() {
    if (typeof State !== 'undefined' && !State.settings.soundEnabled) return; // <--- The Mute Gate
    if (!this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, this.audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.5, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.05);
    } catch(e) {} // Failsafe for older browsers
  },

  playThud() {
    if (typeof State !== 'undefined' && !State.settings.soundEnabled) return; // <--- The Mute Gate
    if (!this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.15);
    } catch(e) {}
  },

  vibrate(type) {
    if (!navigator.vibrate) return;
    if (type === 'tick') navigator.vibrate(10);
    if (type === 'error') navigator.vibrate([30, 50, 30]);
  },

  // --- Navigation & Views ---
  toggleNav(forceOpen = null) {
    const sideNav = document.getElementById('side-nav');
    const overlay = document.getElementById('nav-overlay');
    
    // Safety check
    if (!sideNav || !overlay) return; 

    const isClosed = sideNav.classList.contains('closed');
    const shouldOpen = forceOpen !== null ? forceOpen : isClosed;

    if (shouldOpen) {
      sideNav.classList.remove('closed');
      overlay.classList.remove('hidden');
    } else {
      sideNav.classList.add('closed');
      overlay.classList.add('hidden');
    }
  },

  switchView(viewName) {
    const targetId = viewName.includes('-view') ? viewName : `${viewName}-view`;

    // 1. Move all views to the back layer and hide them
    document.querySelectorAll('.view').forEach(view => {
      view.style.zIndex = '1'; 
      view.classList.add('hidden');
    });

    // 2. Bring the target view to the front layer and reveal it
    const targetView = document.getElementById(targetId);
    if (targetView) {
      targetView.style.zIndex = '2'; 
      targetView.classList.remove('hidden');
    }

    // 3. Smoothly fade the Global Header without breaking layout
    const globalHeader = document.getElementById('global-header');
    if (globalHeader) {
      if (targetId === 'setup-view') {
        globalHeader.classList.remove('hidden');
      } else {
        globalHeader.classList.add('hidden');
      }
    }
    
    // 4. Auto-focus input
    if (targetId === 'practice-view' && this.answerInput) {
      setTimeout(() => this.answerInput.focus(), 100); 
    }
  },

  // --- Dynamic Updates ---
  updateQuestion(questionStr) {
    if (this.questionDisplay) this.questionDisplay.textContent = questionStr;
    if (this.answerInput) {
      this.answerInput.value = ''; 
      this.answerInput.focus();
    }
  },

  updateTimer(percentage) {
    if (this.timerBar) {
      this.timerBar.style.transform = `scaleX(${percentage})`;
    }
  },

  flashError() {
    this.playThud();
    this.vibrate('error');
    
    if (!this.answerInput) return;
    this.answerInput.style.color = 'var(--error-color)';
    this.answerInput.style.transform = 'translateX(10px)';
    
    setTimeout(() => {
      this.answerInput.style.transform = 'translateX(-10px)';
      setTimeout(() => {
        this.answerInput.style.transform = 'translateX(0)';
        this.answerInput.style.color = 'var(--text-color)';
        this.answerInput.value = ''; 
      }, 50);
    }, 50);
  },

  renderCategories(activeCategories) {
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
      if (activeCategories.includes(btn.dataset.category)) {
        btn.classList.add('active-category');
      } else {
        btn.classList.remove('active-category');
      }
    });
  },

  // --- Theme Management ---
  initTheme() {
    const savedTheme = localStorage.getItem('pracSlate_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const themeToggle = document.getElementById('theme-toggle');

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (themeToggle) themeToggle.checked = true;
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (themeToggle) themeToggle.checked = false;
    }
  },

  toggleTheme() {
    const isDark = document.documentElement.hasAttribute('data-theme');
    
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('pracSlate_theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('pracSlate_theme', 'dark');
    }
  }
};
