const VALID_CATEGORIES = [
  'squares', 'cubes', 'fractions', 'tables',
  'addition', 'subtraction', 'roots', 'powers'
];

const POWER_BASES = [2, 3, 5, 7, 11];

const DEFAULT_CATEGORY_CONFIGS = {
  squares:     { min: 11, max: 60 },
  cubes:       { min: 2,  max: 30 },
  tables:      { baseMin: 12, baseMax: 25, multMin: 2, multMax: 9 },
  fractions:   { preset: 'all', includeOver100: false },    // 'core' | 'all'
  addition:    { preset: 'mixed' },                         // '2-digit' | '3-digit' | 'mixed'
  subtraction: { preset: '2-digit', allowNegative: false }, // '2-digit' | '3-digit' | '1000'
  roots:       { includeSq: true, includeCb: true },        // auto-synced to squares & cubes
  powers:      { bases: [2, 3, 5, 7, 11] }
};

function clampInt(val, fallback, hardMin, hardMax) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(hardMax, Math.max(hardMin, n));
}

function sanitizeCategoryConfig(category, raw = {}) {
  const def = DEFAULT_CATEGORY_CONFIGS[category];
  if (!def) return {};
  const merged = { ...def, ...raw };

  switch (category) {
    case 'squares': {
      let min = clampInt(merged.min, def.min, 1, 999);
      let max = clampInt(merged.max, def.max, 1, 999);
      if (min > max) [min, max] = [max, min];
      return { min, max };
    }
    case 'cubes': {
      let min = clampInt(merged.min, def.min, 1, 100);
      let max = clampInt(merged.max, def.max, 1, 100);
      if (min > max) [min, max] = [max, min];
      return { min, max };
    }
    case 'tables': {
      let baseMin = clampInt(merged.baseMin, def.baseMin, 2, 99);
      let baseMax = clampInt(merged.baseMax, def.baseMax, 2, 99);
      let multMin = clampInt(merged.multMin, def.multMin, 1, 20);
      let multMax = clampInt(merged.multMax, def.multMax, 1, 20);
      if (baseMin > baseMax) [baseMin, baseMax] = [baseMax, baseMin];
      if (multMin > multMax) [multMin, multMax] = [multMax, multMin];
      return { baseMin, baseMax, multMin, multMax };
    }
    case 'fractions': {
      const preset = merged.preset === 'core' ? 'core' : 'all';
      return { preset, includeOver100: Boolean(merged.includeOver100) };
    }
    case 'addition': {
      const valid = ['2-digit', '3-digit', 'mixed'];
      const preset = valid.includes(merged.preset) ? merged.preset : def.preset;
      return { preset };
    }
    case 'subtraction': {
      const valid = ['2-digit', '3-digit', '1000'];
      const preset = valid.includes(merged.preset) ? merged.preset : def.preset;
      return { preset, allowNegative: Boolean(merged.allowNegative) };
    }
    case 'roots': {
      let includeSq = merged.includeSq !== false;
      let includeCb = merged.includeCb !== false;
      if (!includeSq && !includeCb) includeSq = true;
      return { includeSq, includeCb };
    }
    case 'powers': {
      let bases = Array.isArray(merged.bases)
        ? merged.bases.map(n => parseInt(n, 10)).filter(n => POWER_BASES.includes(n))
        : [...def.bases];
      bases = [...new Set(bases)].sort((a, b) => a - b);
      if (bases.length === 0) bases = [2];
      return { bases };
    }
    default:
      return merged;
  }
}

function buildDefaultCategoryConfigs() {
  const configs = {};
  VALID_CATEGORIES.forEach(cat => {
    configs[cat] = sanitizeCategoryConfig(cat, DEFAULT_CATEGORY_CONFIGS[cat]);
  });
  return configs;
}

const State = {
  currentView: 'setup',

  settings: {
    timePerQuestion: 15,
    activeCategories: ['squares', 'addition'],
    soundEnabled: true,
    categoryConfigs: buildDefaultCategoryConfigs()
  },

  session: {
    currentQuestion: null,
    correct: 0,
    incorrect: 0,
    totalAttempted: 0,
    history: []
  },

  listeners: [],

  subscribe(listener) {
    this.listeners.push(listener);
  },

  notify() {
    this.listeners.forEach(listener => listener(this));
  },

  init() {
    const savedSettings = AppStorage.loadSettings();
    if (savedSettings) {
      this.settings.timePerQuestion = savedSettings.timePerQuestion || 15;

      if (Array.isArray(savedSettings.activeCategories)) {
        const cleaned = savedSettings.activeCategories.filter(c => VALID_CATEGORIES.includes(c));
        if (cleaned.length > 0) {
          this.settings.activeCategories = [...new Set(cleaned)];
        }
      }

      this.settings.soundEnabled = savedSettings.soundEnabled !== false;

      const mergedConfigs = buildDefaultCategoryConfigs();
      if (savedSettings.categoryConfigs && typeof savedSettings.categoryConfigs === 'object') {
        VALID_CATEGORIES.forEach(cat => {
          if (savedSettings.categoryConfigs[cat]) {
            mergedConfigs[cat] = sanitizeCategoryConfig(cat, savedSettings.categoryConfigs[cat]);
          }
        });
      }
      this.settings.categoryConfigs = mergedConfigs;
    }

    const savedView = AppStorage.loadView();
    if (savedView) this.currentView = savedView;

    const savedSession = AppStorage.loadSession();
    if (savedSession) this.session = savedSession;
  },

  toggleCategory(category) {
    if (!VALID_CATEGORIES.includes(category)) return;

    const idx = this.settings.activeCategories.indexOf(category);
    if (idx > -1) this.settings.activeCategories.splice(idx, 1);
    else this.settings.activeCategories.push(category);

    if (this.settings.activeCategories.length === 0) {
      this.settings.activeCategories.push('addition');
    }

    AppStorage.saveSettings(this.settings);
    this.notify();
  },

  updateCategoryConfig(category, patch, shouldNotify = false) {
    if (!VALID_CATEGORIES.includes(category)) return null;
    const current = this.settings.categoryConfigs[category] || DEFAULT_CATEGORY_CONFIGS[category];
    const updated = sanitizeCategoryConfig(category, { ...current, ...patch });
    this.settings.categoryConfigs[category] = updated;
    AppStorage.saveSettings(this.settings);
    if (shouldNotify) this.notify();
    return updated;
  },

  getCategoryConfig(category) {
    return this.settings.categoryConfigs[category] || sanitizeCategoryConfig(category);
  },

  setTimePerQuestion(time) {
    this.settings.timePerQuestion = time;
    AppStorage.saveSettings(this.settings);
    this.notify();
  },

  toggleSound(isEnabled) {
    this.settings.soundEnabled = isEnabled;
    AppStorage.saveSettings(this.settings);
    this.notify();
  },

  setQuestion(questionObj) {
    this.session.currentQuestion = questionObj;
    AppStorage.saveSession(this.session);
    this.notify();
  },

  recordAnswer(userAnswer, timeTaken) {
    if (!this.session.currentQuestion) return false;
    const parsedAnswer = parseInt(userAnswer, 10);
    const isCorrect = !Number.isNaN(parsedAnswer) && parsedAnswer === this.session.currentQuestion.answer;

    this.session.totalAttempted++;
    if (isCorrect) this.session.correct++;
    else this.session.incorrect++;

    this.session.history.push({
      question: this.session.currentQuestion.question,
      userAnswer: parsedAnswer,
      correctAnswer: this.session.currentQuestion.answer,
      isCorrect: isCorrect,
      timeTaken: timeTaken
    });

    AppStorage.saveSession(this.session);
    this.notify();
    return isCorrect;
  },

  resetSession() {
    this.session.correct = 0;
    this.session.incorrect = 0;
    this.session.totalAttempted = 0;
    this.session.history = [];
    this.session.currentQuestion = null;
    AppStorage.clearSession();
    this.notify();
  },

  setView(viewName) {
    this.currentView = viewName;
    AppStorage.saveView(viewName);
    this.notify();
  }
};