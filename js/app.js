document.addEventListener('DOMContentLoaded', () => {
  if (typeof State !== 'undefined') State.init(); // <--- BOOT UP MEMORY
  // ==========================================
  // 1. SETUP UI GENERATION
  // ==========================================
  const categories = [
    { id: 'squares', label: 'Squares (11-60)' },
    { id: 'cubes', label: 'Cubes (2-30)' },
    { id: 'fractions', label: 'Fractions / %' },
    { id: 'tables', label: 'Curated Tables' },
    { id: 'addition', label: 'Addition' },
    { id: 'subtraction', label: 'Subtraction' },
    { id: 'roots', label: 'Roots' },
    { id: 'powers', label: 'Powers' }
  ];

  const setupView = document.getElementById('setup-view');
  const startBtn = document.getElementById('start-btn');
  
  const grid = document.createElement('div');
  grid.className = 'category-grid'; 
  grid.style.marginBottom = '30px'; 

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'btn category-btn';
    btn.dataset.category = cat.id;
    btn.textContent = cat.label;
    
    btn.addEventListener('click', () => {
      if(UI.initAudio) UI.initAudio(); 
      if(UI.playTick) UI.playTick();
      if(UI.vibrate) UI.vibrate('tick');
      if(State.toggleCategory) State.toggleCategory(cat.id);
    });
    
    grid.appendChild(btn);
  });

  if (setupView && startBtn) setupView.insertBefore(grid, startBtn);

  // ==========================================
  // 2. STATE & VIEW MANAGEMENT
  // ==========================================
  if (typeof State !== 'undefined') {
    State.subscribe((state) => {
      UI.switchView(state.currentView);
      UI.renderCategories(state.settings.activeCategories);
      
      if (state.session.currentQuestion) {
        UI.updateQuestion(state.session.currentQuestion.question);
      }
    });
  }

  // ==========================================
  // 3. CALCULATION PRACTICE LOGIC
  // ==========================================
  if (typeof Timer !== 'undefined') {
    Timer.onTick = (percentage) => UI.updateTimer(percentage);
    Timer.onComplete = () => {
      UI.flashError();
      loadNextQuestion();
    };
  }

  const loadNextQuestion = () => {
    // NEW: Close the insight bulb if it was open
    const insightWrapper = document.getElementById('insight-wrapper');
    if (insightWrapper) insightWrapper.classList.remove('active');

    const newQuestion = CalcEngine.generateQuestion(State.settings.activeCategories);
    State.setQuestion(newQuestion);
    
    // Handle Infinite Mode
    if (State.settings.timePerQuestion === 'infinite') {
      Timer.stop();
      if (UI.timerBar) UI.timerBar.style.opacity = '0';
    } else {
      if (UI.timerBar) UI.timerBar.style.opacity = '1';
      Timer.start(State.settings.timePerQuestion); 
    }
  };

  const submitAnswer = () => {
    if (!UI.answerInput) return;
    const val = UI.answerInput.value.trim();
    if (val === '') return;

    const timeTaken = Timer.getTimeTaken();
    const isCorrect = State.recordAnswer(val, timeTaken);

    if (isCorrect) {
      UI.playTick();
      UI.vibrate('tick');
      loadNextQuestion();
    } else {
      UI.flashError();
    }
  };

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      UI.initAudio();
      AppWakeLock.request(); // <--- KEEPS SCREEN AWAKE
      State.setView('practice');
      loadNextQuestion();
    });
  }

  const nextBtn = document.getElementById('next-btn');
  if (nextBtn) nextBtn.addEventListener('click', submitAnswer);
  
  const skipBtn = document.getElementById('skip-btn');
  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      UI.playTick();
      loadNextQuestion();
    });
  }

  // --- NEW: The Insight Bulb Logic ---
  const insightBtn = document.getElementById('insight-bulb-btn');
  const insightWrapper = document.getElementById('insight-wrapper');
  const insightText = document.getElementById('insight-text');

  if (insightBtn && insightWrapper && insightText) {
    insightBtn.addEventListener('click', () => {
      // Prevent clicking multiple times
      if (insightWrapper.classList.contains('active')) return;
      
      UI.playTick();
      UI.vibrate('tick');
      
      // 1. Generate the text for the current question
      const trickText = InsightEngine.generate(State.session.currentQuestion);
      insightText.innerHTML = trickText;
      
      // 2. Open the UI
      insightWrapper.classList.add('active');
      
      // 3. THE PENALTY: Re-insert this question into the deck
      if (typeof CalcEngine !== 'undefined') {
        CalcEngine.reinsert(State.session.currentQuestion);
      }
    });
  }

  // Practice Back Button (Fixed Timer Flash)
  const practiceBackBtn = document.getElementById('practice-back-btn');
  if (practiceBackBtn) {
    practiceBackBtn.addEventListener('click', () => {
      UI.playTick();
      Timer.stop(); 
      UI.updateTimer(0); // <--- Instantly drops timer bar to 0 width
      State.resetSession(); 
      AppWakeLock.release(); // <--- RELEASES SCREEN LOCK
      State.setView('setup'); 
    });
  }

  // Practice Timer Toggle Logic
  const timerToggleBtn = document.getElementById('timer-toggle-btn');
  const timerModes = [15, 30, 60, 'infinite'];
  
  // The Premium Infinity SVG Icon
  const infinityIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z"/></svg>`;

  if (timerToggleBtn) {
    // Initial Render of the Timer Button text based on Memory
    if (State.settings.timePerQuestion === 'infinite') {
      timerToggleBtn.innerHTML = infinityIcon;
    } else {
      timerToggleBtn.textContent = `${State.settings.timePerQuestion}s`;
    }

    timerToggleBtn.addEventListener('click', () => {
      UI.playTick();
      UI.vibrate('tick');
      
      let currentIdx = timerModes.indexOf(State.settings.timePerQuestion);
      if (currentIdx === -1) currentIdx = 0;
      let nextIdx = (currentIdx + 1) % timerModes.length;
      
      // USE THE NEW STATE METHOD THAT SAVES TO MEMORY
      State.setTimePerQuestion(timerModes[nextIdx]);
      
      if (State.settings.timePerQuestion === 'infinite') {
        timerToggleBtn.innerHTML = infinityIcon;
      } else {
        timerToggleBtn.textContent = `${State.settings.timePerQuestion}s`;
      }
      
      if (State.currentView === 'practice') {
        if (State.settings.timePerQuestion === 'infinite') {
          Timer.stop();
          if (UI.timerBar) UI.timerBar.style.opacity = '0';
        } else {
          if (UI.timerBar) UI.timerBar.style.opacity = '1';
          Timer.start(State.settings.timePerQuestion);
        }
      }
    });
  }

  if (UI.answerInput) {
    UI.answerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitAnswer();
      else if (e.key === 'Escape' || e.code === 'Space') {
        e.preventDefault(); 
        UI.playTick();
        loadNextQuestion();
      }
    });
  }

  // ==========================================
  // 4. NAVIGATION & MENU WIRING (Guaranteed to Fire)
  // ==========================================
  const menuBtn = document.getElementById('menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.preventDefault(); // Prevents weird browser behaviors
      if (UI.playTick) UI.playTick();
      if (UI.toggleNav) UI.toggleNav(true);
    });
  }

  const closeNavBtn = document.getElementById('close-nav-btn');
  if (closeNavBtn) {
    closeNavBtn.addEventListener('click', () => {
      if (UI.playTick) UI.playTick();
      if (UI.toggleNav) UI.toggleNav(false);
    });
  }

  const navOverlay = document.getElementById('nav-overlay');
  if (navOverlay) {
    navOverlay.addEventListener('click', () => {
      if (UI.toggleNav) UI.toggleNav(false)
    });
  }

  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      UI.playTick();
      UI.vibrate('tick');
      UI.toggleTheme();
    });
  }

  // --- Sound Toggle Wiring ---
  const soundToggle = document.getElementById('sound-toggle');
  if (soundToggle) {
    // 1. Set the initial visual state of the switch based on memory
    soundToggle.checked = State.settings.soundEnabled;

    // 2. Listen for user clicks
    soundToggle.addEventListener('change', (e) => {
      State.toggleSound(e.target.checked);
      
      // Only play the tick if they just turned it ON
      if (e.target.checked) {
        UI.playTick();
        UI.vibrate('tick');
      }
    });
  }

  // Side Nav Routing
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      UI.playTick();
      navItems.forEach(nav => nav.classList.remove('active'));
      e.target.classList.add('active');
      
      const targetView = e.target.dataset.target;
      if (targetView) {
        State.setView(targetView.replace('-view', '')); 
      }
      setTimeout(() => UI.toggleNav(false), 200);
    });
  });

  if (UI.initTheme) UI.initTheme(); 
  if (UI.renderCategories && typeof State !== 'undefined') {
    UI.renderCategories(State.settings.activeCategories); 
  }

  // ==========================================
  // 5. STOPWATCH LOGIC (Time per Question)
  // ==========================================
  const qTimeDisplay = document.getElementById('question-time-display');
  const sTimeDisplay = document.getElementById('session-time-display');
  const playBtn = document.getElementById('stopwatch-play-btn');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const stopwatchNextBtn = document.getElementById('stopwatch-next-btn');
  const stopwatchBackBtn = document.getElementById('stopwatch-back-btn');

  // Spacebar Shortcut
  document.addEventListener('keydown', (e) => {
    if (State.currentView === 'stopwatch' && e.code === 'Space') {
      e.preventDefault(); 
      if (playBtn) playBtn.click(); 
    }
  });

  if (qTimeDisplay && sTimeDisplay && playBtn && typeof Stopwatch !== 'undefined') {
    
    Stopwatch.onTick = (sessionMs, questionMs) => {
      sTimeDisplay.textContent = Stopwatch.formatSession(sessionMs);
      const qFormat = Stopwatch.formatQuestion(questionMs);
      qTimeDisplay.innerHTML = `${qFormat.main}<span class="ms">${qFormat.ms}</span>`;
    };

    playBtn.addEventListener('click', () => {
      UI.playTick();
      UI.vibrate('tick');
      if (Stopwatch.isRunning) {
        Stopwatch.pause();
        if (AppWakeLock) AppWakeLock.release(); // <--- Let screen sleep when paused
        if (iconPause) iconPause.classList.add('hidden');
        if (iconPlay) iconPlay.classList.remove('hidden');
      } else {
        Stopwatch.start();
        if (AppWakeLock) AppWakeLock.request(); // <--- Keep screen awake when running
        if (iconPlay) iconPlay.classList.add('hidden');
        if (iconPause) iconPause.classList.remove('hidden');
      }
    });

    if (stopwatchNextBtn) {
      stopwatchNextBtn.addEventListener('click', () => {
        UI.playTick();
        UI.vibrate('tick');
        Stopwatch.resetQuestion(); 
        
        if (!Stopwatch.isRunning) {
          Stopwatch.start();
          if (AppWakeLock) AppWakeLock.request(); // <--- Ensure lock is active
          if (iconPlay) iconPlay.classList.add('hidden');
          if (iconPause) iconPause.classList.remove('hidden');
        }
      });
    };

    if (stopwatchBackBtn) {
      stopwatchBackBtn.addEventListener('click', () => {
        UI.playTick();
        Stopwatch.resetAll(); 
        if (AppWakeLock) AppWakeLock.release(); // <--- Release lock when leaving
        if (iconPause) iconPause.classList.add('hidden');
        if (iconPlay) iconPlay.classList.remove('hidden');
        
        State.setView('setup'); 
        
        navItems.forEach(nav => nav.classList.remove('active'));
        const setupNav = document.querySelector('[data-target="setup-view"]');
        if (setupNav) setupNav.classList.add('active');
      });
    }
  }

  // ==========================================
  // 6. SESSION RESUME PROTOCOL & SAFETY LOCK
  // ==========================================
  
  // A. Force the UI to sync with loaded memory immediately
  if (typeof State !== 'undefined') State.notify(); 

  // B. Resume Practice Logic
  if (State.currentView === 'practice') {
    if (AppWakeLock) AppWakeLock.request();
    
    if (State.session.currentQuestion) {
      // Resume the exact question they were on
      UI.updateQuestion(State.session.currentQuestion.question);
      
      // Restart the timer for this specific question
      if (State.settings.timePerQuestion !== 'infinite') {
        if (UI.timerBar) UI.timerBar.style.opacity = '1';
        Timer.start(State.settings.timePerQuestion);
      }
    } else {
      loadNextQuestion(); // Fallback if no question was saved
    }
  } 
  
  // C. Resume Stopwatch Logic
  else if (State.currentView === 'stopwatch') {
    if (AppWakeLock) AppWakeLock.request();
    
    if (typeof Stopwatch !== 'undefined') {
      Stopwatch.restore(); // <-- Jumpstarts the timer memory
      
      // Fix the Play/Pause icon UI so it matches the memory state
      const iconPlay = document.getElementById('icon-play');
      const iconPause = document.getElementById('icon-pause');
      if (Stopwatch.isRunning && iconPlay && iconPause) {
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
      }
    }
  }

});