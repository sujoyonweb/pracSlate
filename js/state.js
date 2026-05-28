const State = {
  currentView: 'setup', 
  
  settings: {
    timePerQuestion: 15, 
    activeCategories: ['squares', 'addition'],
    soundEnabled: true // <--- Default sound preference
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

  // --- UPDATED: Load Everything on Boot ---
  init() {
    const savedSettings = AppStorage.loadSettings();
    if (savedSettings) {
      this.settings.timePerQuestion = savedSettings.timePerQuestion || 15;
      
      if (Array.isArray(savedSettings.activeCategories) && savedSettings.activeCategories.length > 0) {
        this.settings.activeCategories = savedSettings.activeCategories;
      }
      
      // Load sound preference (defaults to true if undefined in older saves)
      this.settings.soundEnabled = savedSettings.soundEnabled !== false; 
    }

    // Load Last Active View
    const savedView = AppStorage.loadView();
    if (savedView) this.currentView = savedView;

    // Load Active Math Session
    const savedSession = AppStorage.loadSession();
    if (savedSession) this.session = savedSession;
  },

  toggleCategory(category) {
    const idx = this.settings.activeCategories.indexOf(category);
    if (idx > -1) this.settings.activeCategories.splice(idx, 1);
    else this.settings.activeCategories.push(category);
    
    // Prevents user from unselecting every category
    if (this.settings.activeCategories.length === 0) {
      this.settings.activeCategories.push('addition');
    }
    
    AppStorage.saveSettings(this.settings); 
    this.notify();
  },

  setTimePerQuestion(time) {
    this.settings.timePerQuestion = time;
    AppStorage.saveSettings(this.settings); 
    this.notify();
  },

  // --- NEW: Toggle Sound Preference ---
  toggleSound(isEnabled) {
    this.settings.soundEnabled = isEnabled;
    AppStorage.saveSettings(this.settings); // Instantly saves to local storage
    this.notify();
  },

  // --- UPDATED: Save Mid-Session Progress ---
  setQuestion(questionObj) {
    this.session.currentQuestion = questionObj;
    AppStorage.saveSession(this.session); // Auto-save question
    this.notify();
  },

  recordAnswer(userAnswer, timeTaken) {
    const parsedAnswer = parseInt(userAnswer, 10);
    const isCorrect = parsedAnswer === this.session.currentQuestion.answer;
    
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

    AppStorage.saveSession(this.session); // Auto-save score
    this.notify();
    return isCorrect; 
  },

  // --- UPDATED: Wipe Memory on Exit ---
  resetSession() {
    this.session.correct = 0;
    this.session.incorrect = 0;
    this.session.totalAttempted = 0;
    this.session.history = [];
    this.session.currentQuestion = null;
    AppStorage.clearSession(); // Wipe memory when user safely exits
    this.notify();
  },

  // --- UPDATED: Save Location ---
  setView(viewName) {
    this.currentView = viewName;
    AppStorage.saveView(viewName); // Auto-save UI location
    this.notify();
  }
};