document.addEventListener('DOMContentLoaded', () => {
  if (typeof State !== 'undefined') State.init();

  // ==========================================
  // 1. SETUP UI: CATEGORY GRID & CLEAN RANGE PANEL
  // ==========================================
  const categories = [
    { id: 'squares',     baseLabel: 'Squares' },
    { id: 'cubes',       baseLabel: 'Cubes' },
    { id: 'fractions',   baseLabel: 'Fractions / %' },
    { id: 'tables',      baseLabel: 'Tables' },
    { id: 'addition',    baseLabel: 'Addition' },
    { id: 'subtraction', baseLabel: 'Subtraction' },
    { id: 'roots',       baseLabel: 'Roots' },
    { id: 'powers',      baseLabel: 'Powers' }
  ];

  const setupContent = document.querySelector('#setup-view .setup-content') || document.getElementById('setup-view');
  const startBtn = document.getElementById('start-btn');

  const grid = document.createElement('div');
  grid.className = 'category-grid';

  const categoryButtons = {};

  const formatCategoryLabel = (catId) => {
    const cfg = State.getCategoryConfig(catId);
    switch (catId) {
      case 'squares':     return `Squares (${cfg.min}–${cfg.max})`;
      case 'cubes':       return `Cubes (${cfg.min}–${cfg.max})`;
      case 'tables':      return `Tables (${cfg.baseMin}–${cfg.baseMax})`;
      case 'fractions':   return `Fractions / %`;
      case 'addition':    return `Addition`;
      case 'subtraction': return `Subtraction`;
      case 'roots':       return `Roots`;
      case 'powers':      return `Powers`;
      default:            return catId;
    }
  };

  const updateCategoryLabels = () => {
    categories.forEach(cat => {
      if (categoryButtons[cat.id]) {
        categoryButtons[cat.id].textContent = formatCategoryLabel(cat.id);
      }
    });
  };

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'btn category-btn';
    btn.dataset.category = cat.id;
    btn.textContent = formatCategoryLabel(cat.id);

    btn.addEventListener('click', () => {
      if (UI.initAudio) UI.initAudio();
      if (UI.playTick) UI.playTick();
      if (UI.vibrate) UI.vibrate('tick');
      if (State.toggleCategory) State.toggleCategory(cat.id);
    });

    categoryButtons[cat.id] = btn;
    grid.appendChild(btn);
  });

  // Always-visible contextual range panel for currently selected categories
  const rangePanel = document.createElement('div');
  rangePanel.id = 'range-config-panel';
  rangePanel.className = 'range-config-panel';

  if (setupContent && startBtn) {
    setupContent.insertBefore(grid, startBtn);
    setupContent.insertBefore(rangePanel, startBtn);
  }

  const syncRootsChipLabels = () => {
    const sqChip = rangePanel.querySelector('[data-root-type="sq"]');
    const cbChip = rangePanel.querySelector('[data-root-type="cb"]');
    if (sqChip) {
      const sq = State.getCategoryConfig('squares');
      sqChip.textContent = `√ Square (${sq.min}–${sq.max})`;
    }
    if (cbChip) {
      const cb = State.getCategoryConfig('cubes');
      cbChip.textContent = `∛ Cube (${cb.min}–${cb.max})`;
    }
  };

  const createNumInput = (category, field, value, ariaLabel) => {
    const input = document.createElement('input');
    input.type = 'number';
    input.inputMode = 'numeric';
    input.className = 'range-input';
    input.value = value;
    input.setAttribute('aria-label', ariaLabel);
    input.dataset.category = category;
    input.dataset.field = field;

    const commit = () => {
      const updated = State.updateCategoryConfig(category, { [field]: input.value }, false);
      if (!updated) return;
      const row = input.closest('.range-row');
      if (row) {
        row.querySelectorAll('.range-input').forEach(el => {
          const f = el.dataset.field;
          if (f && updated[f] !== undefined) el.value = updated[f];
        });
      }
      updateCategoryLabels();
      if (category === 'squares' || category === 'cubes') {
        syncRootsChipLabels();
      }
    };

    input.addEventListener('change', commit);
    input.addEventListener('blur', commit);
    return input;
  };

  const createToggleChip = (label, isActive, onToggle) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `range-chip${isActive ? ' active' : ''}`;
    chip.textContent = label;
    chip.addEventListener('click', () => {
      if (UI.playTick) UI.playTick();
      if (UI.vibrate) UI.vibrate('tick');
      onToggle(chip);
    });
    return chip;
  };

  const createPresetGroup = (options, activeValue, onSelect) => {
    const group = document.createElement('div');
    group.className = 'range-preset-group';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `range-chip${opt.value === activeValue ? ' active' : ''}`;
      btn.textContent = opt.label;
      btn.dataset.value = opt.value;

      btn.addEventListener('click', () => {
        if (UI.playTick) UI.playTick();
        if (UI.vibrate) UI.vibrate('tick');
        group.querySelectorAll('.range-chip').forEach(c => {
          c.classList.toggle('active', c === btn);
        });
        onSelect(opt.value);
      });

      group.appendChild(btn);
    });

    return group;
  };

  const makeSpan = (text, cls = 'range-sep') => {
    const s = document.createElement('span');
    s.className = cls;
    s.textContent = text;
    return s;
  };

  const makeGroup = (...children) => {
    const div = document.createElement('div');
    div.className = 'range-group';
    div.append(...children);
    return div;
  };

  let lastRangePanelSignature = '';

  const renderRangeConfigPanel = (force = false) => {
    const activeOrdered = categories
      .map(c => c.id)
      .filter(id => State.settings.activeCategories.includes(id));

    const sig = activeOrdered.join(',');
    if (!force && sig === lastRangePanelSignature) return;
    lastRangePanelSignature = sig;

    rangePanel.innerHTML = '';

    activeOrdered.forEach(catId => {
      const cfg = State.getCategoryConfig(catId);
      const row = document.createElement('div');
      row.className = 'range-row';

      const title = document.createElement('span');
      title.className = 'range-title';
      title.textContent = categories.find(c => c.id === catId)?.baseLabel || catId;

      const controls = document.createElement('div');
      controls.className = 'range-controls';

      if (catId === 'squares') {
        controls.append(
          makeGroup(
            makeSpan('From', 'range-label'),
            createNumInput('squares', 'min', cfg.min, 'Squares from'),
            makeSpan('to'),
            createNumInput('squares', 'max', cfg.max, 'Squares to')
          )
        );
      } else if (catId === 'cubes') {
        controls.append(
          makeGroup(
            makeSpan('From', 'range-label'),
            createNumInput('cubes', 'min', cfg.min, 'Cubes from'),
            makeSpan('to'),
            createNumInput('cubes', 'max', cfg.max, 'Cubes to')
          )
        );
      } else if (catId === 'tables') {
        controls.append(
          makeGroup(
            makeSpan('Tables', 'range-label'),
            createNumInput('tables', 'baseMin', cfg.baseMin, 'Tables from'),
            makeSpan('to'),
            createNumInput('tables', 'baseMax', cfg.baseMax, 'Tables to')
          ),
          makeSpan('', 'range-divider'),
          makeGroup(
            makeSpan('×', 'range-op'),
            createNumInput('tables', 'multMin', cfg.multMin, 'Multiplier from'),
            makeSpan('to'),
            createNumInput('tables', 'multMax', cfg.multMax, 'Multiplier to')
          )
        );
      } else if (catId === 'fractions') {
        const presetGroup = createPresetGroup(
          [
            { value: 'core', label: 'Core' },
            { value: 'all',  label: 'Full Exam' }
          ],
          cfg.preset,
          (val) => State.updateCategoryConfig('fractions', { preset: val }, false)
        );

        const over100Chip = createToggleChip('+ >100%', cfg.includeOver100, (chip) => {
          const next = !State.getCategoryConfig('fractions').includeOver100;
          State.updateCategoryConfig('fractions', { includeOver100: next }, false);
          chip.classList.toggle('active', next);
        });

        controls.append(presetGroup, makeSpan('', 'range-divider'), over100Chip);
      } else if (catId === 'addition') {
        controls.append(
          createPresetGroup(
            [
              { value: '2-digit', label: '2-digit' },
              { value: '3-digit', label: '3-digit' },
              { value: 'mixed',   label: 'Mixed' }
            ],
            cfg.preset,
            (val) => State.updateCategoryConfig('addition', { preset: val }, false)
          )
        );
      } else if (catId === 'subtraction') {
        const negChip = createToggleChip('Allow negative', cfg.allowNegative, (chip) => {
          const cur = State.getCategoryConfig('subtraction');
          if (cur.preset === '1000') return;
          const next = !cur.allowNegative;
          State.updateCategoryConfig('subtraction', { allowNegative: next }, false);
          chip.classList.toggle('active', next);
        });
        negChip.classList.toggle('is-muted', cfg.preset === '1000');

        const presetGroup = createPresetGroup(
          [
            { value: '2-digit', label: '2-digit' },
            { value: '3-digit', label: '3-digit' },
            { value: '1000',    label: '1000 − x' }
          ],
          cfg.preset,
          (val) => {
            State.updateCategoryConfig('subtraction', { preset: val }, false);
            negChip.classList.toggle('is-muted', val === '1000');
          }
        );

        controls.append(presetGroup, makeSpan('', 'range-divider'), negChip);
      } else if (catId === 'roots') {
        const sqCfg = State.getCategoryConfig('squares');
        const cbCfg = State.getCategoryConfig('cubes');

        const sqChip = createToggleChip(`√ Square (${sqCfg.min}–${sqCfg.max})`, cfg.includeSq, () => {
          const cur = State.getCategoryConfig('roots');
          const updated = State.updateCategoryConfig('roots', { includeSq: !cur.includeSq }, false);
          sqChip.classList.toggle('active', updated.includeSq);
          cbChip.classList.toggle('active', updated.includeCb);
        });
        sqChip.dataset.rootType = 'sq';

        const cbChip = createToggleChip(`∛ Cube (${cbCfg.min}–${cbCfg.max})`, cfg.includeCb, () => {
          const cur = State.getCategoryConfig('roots');
          const updated = State.updateCategoryConfig('roots', { includeCb: !cur.includeCb }, false);
          sqChip.classList.toggle('active', updated.includeSq);
          cbChip.classList.toggle('active', updated.includeCb);
        });
        cbChip.dataset.rootType = 'cb';

        controls.append(sqChip, cbChip);
      } else if (catId === 'powers') {
        [2, 3, 5, 7, 11].forEach(base => {
          const chip = createToggleChip(`${base}ⁿ`, cfg.bases.includes(base), () => {
            const cur = State.getCategoryConfig('powers');
            const exists = cur.bases.includes(base);
            const nextBases = exists ? cur.bases.filter(b => b !== base) : [...cur.bases, base];
            const updated = State.updateCategoryConfig('powers', { bases: nextBases }, false);
            row.querySelectorAll('.range-chip').forEach(c => {
              c.classList.toggle('active', updated.bases.includes(parseInt(c.dataset.base, 10)));
            });
          });
          chip.dataset.base = String(base);
          controls.append(chip);
        });
      }

      row.append(title, controls);
      rangePanel.appendChild(row);
    });
  };

  const commitAllRangeInputs = () => {
    const patchesByCat = {};
    rangePanel.querySelectorAll('.range-input').forEach(el => {
      const cat = el.dataset.category;
      const field = el.dataset.field;
      if (!cat || !field) return;
      if (!patchesByCat[cat]) patchesByCat[cat] = {};
      patchesByCat[cat][field] = el.value;
    });
    Object.entries(patchesByCat).forEach(([cat, patch]) => {
      State.updateCategoryConfig(cat, patch, false);
    });
    updateCategoryLabels();
    syncRootsChipLabels();
  };

  // ==========================================
  // 2. PRACTICE PAUSE STATE & HELPERS
  // ==========================================
  let isPracticePaused = false;
  let requeuedCurrentTurn = false;
  let lastRenderedQuestion = null;

  const practiceView = document.getElementById('practice-view');
  const questionDisplay = document.getElementById('question-display');
  const pauseOverlay = document.getElementById('practice-pause-overlay');
  const pauseBtn = document.getElementById('practice-pause-btn');
  const resumeBtn = document.getElementById('resume-session-btn');
  const quitSessionBtn = document.getElementById('quit-session-btn');
  const sideNav = document.getElementById('side-nav');

  const isDesktopPointer = () =>
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const isNegativeAnswerPossible = () => {
    if (!State.settings.activeCategories.includes('subtraction')) return false;
    const sub = State.getCategoryConfig('subtraction');
    return sub.allowNegative && sub.preset !== '1000';
  };

  const syncQuestionDisplaySize = (qText) => {
    if (!questionDisplay || typeof qText !== 'string') return;
    questionDisplay.classList.toggle('long-question', qText.length > 12);
  };

  const focusAnswerInput = () => {
    if (!UI.answerInput || isPracticePaused) return;
    UI.answerInput.disabled = false;
    UI.answerInput.focus();
  };

  const syncAnswerInputMode = () => {
    if (!UI.answerInput) return;
    UI.answerInput.setAttribute('inputmode', isNegativeAnswerPossible() ? 'text' : 'numeric');
  };

  const setPracticePaused = (paused) => {
    if (State.currentView !== 'practice' && paused) return;
    isPracticePaused = paused;

    if (practiceView) practiceView.classList.toggle('is-paused', paused);
    if (pauseOverlay) pauseOverlay.classList.toggle('hidden', !paused);

    if (paused) {
      if (typeof Timer !== 'undefined') Timer.pause();
      if (typeof AppWakeLock !== 'undefined') AppWakeLock.release();
      if (UI.answerInput) {
        UI.answerInput.blur();
        UI.answerInput.disabled = true;
      }
    } else {
      if (typeof AppWakeLock !== 'undefined' && State.currentView === 'practice') {
        AppWakeLock.request();
      }
      if (State.currentView === 'practice') {
        if (State.settings.timePerQuestion !== 'infinite' && typeof Timer !== 'undefined') {
          Timer.resume();
        }
        if (UI.answerInput) {
          UI.answerInput.disabled = false;
          if (isDesktopPointer()) focusAnswerInput();
        }
      }
    }
  };

  const togglePracticePause = () => {
    if (State.currentView !== 'practice') return;
    if (UI.playTick) UI.playTick();
    if (UI.vibrate) UI.vibrate('tick');
    setPracticePaused(!isPracticePaused);
  };

  const exitPracticeToSetup = () => {
    if (UI.playTick) UI.playTick();
    setPracticePaused(false);
    Timer.stop();
    UI.updateTimer(0);
    if (typeof CalcEngine !== 'undefined') CalcEngine.resetSessionDecks();
    State.resetSession();
    lastRenderedQuestion = null;
    if (typeof AppWakeLock !== 'undefined') AppWakeLock.release();
    State.setView('setup');
  };

  // ==========================================
  // 3. STATE & VIEW MANAGEMENT
  // ==========================================
  if (typeof State !== 'undefined') {
    State.subscribe((state) => {
      UI.switchView(state.currentView);
      UI.renderCategories(state.settings.activeCategories);
      updateCategoryLabels();
      renderRangeConfigPanel();

      if (state.session.currentQuestion && state.session.currentQuestion !== lastRenderedQuestion) {
        lastRenderedQuestion = state.session.currentQuestion;
        UI.updateQuestion(state.session.currentQuestion.question);
        syncQuestionDisplaySize(state.session.currentQuestion.question);
      }
    });
  }

  // ==========================================
  // 4. CALCULATION PRACTICE LOGIC
  // ==========================================
  if (typeof Timer !== 'undefined') {
    Timer.onTick = (percentage) => UI.updateTimer(percentage);
    Timer.onComplete = () => {
      if (isPracticePaused) return;
      UI.flashError();
      // Timeouts re-queue without counting toward the 3-manual-skip mute
      if (State.session.currentQuestion && typeof CalcEngine !== 'undefined') {
        CalcEngine.reinsert(State.session.currentQuestion);
      }
      loadNextQuestion();
    };
  }

  const loadNextQuestion = () => {
    requeuedCurrentTurn = false;

    const insightWrapper = document.getElementById('insight-wrapper');
    if (insightWrapper) insightWrapper.classList.remove('active');

    const newQuestion = CalcEngine.generateQuestion(
      State.settings.activeCategories,
      State.settings.categoryConfigs
    );
    State.setQuestion(newQuestion);

    if (State.settings.timePerQuestion === 'infinite') {
      Timer.stop();
      if (UI.timerBar) UI.timerBar.style.opacity = '0';
    } else {
      if (UI.timerBar) UI.timerBar.style.opacity = '1';
      Timer.start(State.settings.timePerQuestion);
    }

    if (isDesktopPointer()) focusAnswerInput();
  };

  const skipCurrentQuestion = () => {
    if (isPracticePaused) return;
    if (UI.playTick) UI.playTick();
    if (UI.vibrate) UI.vibrate('tick');

    // Manual skip: re-queues on skips #1 & #2, mutes for this session on skip #3
    if (State.session.currentQuestion && typeof CalcEngine !== 'undefined') {
      CalcEngine.recordManualSkip(State.session.currentQuestion);
    }
    loadNextQuestion();
  };

  const submitAnswer = () => {
    if (isPracticePaused || !UI.answerInput) return;
    const val = UI.answerInput.value.trim();
    if (val === '' || val === '-') return;

    const timeTaken = Timer.getTimeTaken();
    const isCorrect = State.recordAnswer(val, timeTaken);

    if (isCorrect) {
      UI.playTick();
      UI.vibrate('tick');
      loadNextQuestion();
    } else {
      // Wrong answers re-queue without counting toward the 3-manual-skip mute
      if (!requeuedCurrentTurn && State.session.currentQuestion && typeof CalcEngine !== 'undefined') {
        CalcEngine.reinsert(State.session.currentQuestion);
        requeuedCurrentTurn = true;
      }
      UI.flashError();
      if (UI.answerInput) {
        UI.answerInput.value = '';
        if (isDesktopPointer()) focusAnswerInput();
      }
    }
  };

  if (UI.answerInput) {
    UI.answerInput.addEventListener('input', () => {
      let v = UI.answerInput.value;
      if (isNegativeAnswerPossible()) {
        const isNeg = v.startsWith('-');
        v = (isNeg ? '-' : '') + v.replace(/[^0-9]/g, '');
      } else {
        v = v.replace(/[^0-9]/g, '');
      }
      if (UI.answerInput.value !== v) {
        UI.answerInput.value = v;
      }
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      commitAllRangeInputs();
      UI.initAudio();
      if (typeof AppWakeLock !== 'undefined') AppWakeLock.request();
      setPracticePaused(false);
      syncAnswerInputMode();
      if (typeof CalcEngine !== 'undefined') CalcEngine.resetSessionDecks();
      lastRenderedQuestion = null;
      State.setView('practice');
      loadNextQuestion();
    });
  }

  const nextBtn = document.getElementById('next-btn');
  if (nextBtn) nextBtn.addEventListener('click', submitAnswer);

  const skipBtn = document.getElementById('skip-btn');
  if (skipBtn) skipBtn.addEventListener('click', skipCurrentQuestion);

  if (pauseBtn) pauseBtn.addEventListener('click', togglePracticePause);
  if (resumeBtn) resumeBtn.addEventListener('click', () => setPracticePaused(false));
  if (quitSessionBtn) quitSessionBtn.addEventListener('click', exitPracticeToSetup);

  // --- Insight Bulb Logic ---
  const insightBtn = document.getElementById('insight-bulb-btn');
  const insightWrapper = document.getElementById('insight-wrapper');
  const insightText = document.getElementById('insight-text');

  if (insightBtn && insightWrapper && insightText) {
    insightBtn.addEventListener('click', () => {
      if (isPracticePaused || insightWrapper.classList.contains('active')) return;

      UI.playTick();
      UI.vibrate('tick');

      const trickText = InsightEngine.generate(State.session.currentQuestion);
      insightText.innerHTML = trickText;
      insightWrapper.classList.add('active');

      if (typeof CalcEngine !== 'undefined') {
        CalcEngine.reinsert(State.session.currentQuestion);
      }
    });
  }

  const practiceBackBtn = document.getElementById('practice-back-btn');
  if (practiceBackBtn) {
    practiceBackBtn.addEventListener('click', exitPracticeToSetup);
  }

  const timerToggleBtn = document.getElementById('timer-toggle-btn');
  const timerModes = [15, 30, 60, 'infinite'];
  const infinityIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z"/></svg>`;

  if (timerToggleBtn) {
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
      const nextIdx = (currentIdx + 1) % timerModes.length;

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
          if (isPracticePaused) Timer.pause();
        }
      }
      timerToggleBtn.blur();
      if (isDesktopPointer() && !isPracticePaused) focusAnswerInput();
    });
  }

  // ==========================================
  // 5. CALCULATION-PAGE-ONLY PC KEYBOARD CONTROLLER
  // ==========================================
  document.addEventListener('keydown', (e) => {
    if (State.currentView !== 'practice') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (sideNav && !sideNav.classList.contains('closed')) return;

    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
      if (e.repeat) return;
      e.preventDefault();
      togglePracticePause();
      return;
    }

    if (isPracticePaused) return;

    if (e.code === 'Space' || e.key === ' ') {
      if (e.repeat) return;
      e.preventDefault();
      skipCurrentQuestion();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      submitAnswer();
      return;
    }

    const isAnswerKey = /^[0-9\-]$/.test(e.key) || e.key === 'Backspace';
    if (isAnswerKey && UI.answerInput && document.activeElement !== UI.answerInput) {
      UI.answerInput.disabled = false;
      UI.answerInput.focus();
      const len = UI.answerInput.value.length;
      try {
        UI.answerInput.setSelectionRange(len, len);
      } catch (err) {}
    }
  });

  // ==========================================
  // 6. NAVIGATION & MENU WIRING
  // ==========================================
  const menuBtn = document.getElementById('menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.preventDefault();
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
      if (UI.toggleNav) UI.toggleNav(false);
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

  const soundToggle = document.getElementById('sound-toggle');
  if (soundToggle) {
    soundToggle.checked = State.settings.soundEnabled;
    soundToggle.addEventListener('change', (e) => {
      State.toggleSound(e.target.checked);
      if (e.target.checked) {
        UI.playTick();
        UI.vibrate('tick');
      }
    });
  }

  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      UI.playTick();
      navItems.forEach(nav => nav.classList.remove('active'));
      e.target.classList.add('active');

      const targetView = e.target.dataset.target;
      if (targetView) {
        setPracticePaused(false);
        State.setView(targetView.replace('-view', ''));
      }
      setTimeout(() => UI.toggleNav(false), 200);
    });
  });

  if (UI.initTheme) UI.initTheme();
  if (UI.renderCategories && typeof State !== 'undefined') {
    UI.renderCategories(State.settings.activeCategories);
  }
  updateCategoryLabels();
  renderRangeConfigPanel(true);

  // ==========================================
  // 7. STOPWATCH LOGIC (Time per Question)
  // ==========================================
  const qTimeDisplay = document.getElementById('question-time-display');
  const sTimeDisplay = document.getElementById('session-time-display');
  const playBtn = document.getElementById('stopwatch-play-btn');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const stopwatchNextBtn = document.getElementById('stopwatch-next-btn');
  const stopwatchBackBtn = document.getElementById('stopwatch-back-btn');

  document.addEventListener('keydown', (e) => {
    if (State.currentView === 'stopwatch' && e.code === 'Space') {
      if (e.repeat) return;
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
        if (typeof AppWakeLock !== 'undefined') AppWakeLock.release();
        if (iconPause) iconPause.classList.add('hidden');
        if (iconPlay) iconPlay.classList.remove('hidden');
      } else {
        Stopwatch.start();
        if (typeof AppWakeLock !== 'undefined') AppWakeLock.request();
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
          if (typeof AppWakeLock !== 'undefined') AppWakeLock.request();
          if (iconPlay) iconPlay.classList.add('hidden');
          if (iconPause) iconPause.classList.remove('hidden');
        }
      });
    }

    if (stopwatchBackBtn) {
      stopwatchBackBtn.addEventListener('click', () => {
        UI.playTick();
        Stopwatch.resetAll();
        if (typeof AppWakeLock !== 'undefined') AppWakeLock.release();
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
  // 8. SESSION RESUME PROTOCOL
  // ==========================================
  if (typeof State !== 'undefined') State.notify();

  if (State.currentView === 'practice') {
    if (typeof AppWakeLock !== 'undefined') AppWakeLock.request();
    syncAnswerInputMode();

    if (State.session.currentQuestion) {
      lastRenderedQuestion = State.session.currentQuestion;
      UI.updateQuestion(State.session.currentQuestion.question);
      syncQuestionDisplaySize(State.session.currentQuestion.question);

      if (State.settings.timePerQuestion !== 'infinite') {
        if (UI.timerBar) UI.timerBar.style.opacity = '1';
        Timer.start(State.settings.timePerQuestion);
      }
      if (isDesktopPointer()) focusAnswerInput();
    } else {
      loadNextQuestion();
    }
  } else if (State.currentView === 'stopwatch') {
    if (typeof AppWakeLock !== 'undefined') AppWakeLock.request();

    if (typeof Stopwatch !== 'undefined') {
      Stopwatch.restore();
      if (Stopwatch.isRunning && iconPlay && iconPause) {
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
      }
    }
  }
});