const CalcEngine = {
  decks: {},
  modeQueue: [],
  requeueItems: [],
  skipCounts: {},
  sessionMuted: new Set(),
  activeSignature: '',
  lastQuestionText: '',

  // --- 1. CORE UTILITIES ---

  getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  },

  getMuteKey(questionObj) {
    if (!questionObj) return '';
    return questionObj.muteKey || questionObj.question || '';
  },

  formatOver100Pct(basePctStr, whole) {
    if (!whole) return basePctStr;
    const clean = basePctStr.replace('%', '');
    const [intPart, decPart] = clean.split('.');
    const newInt = whole * 100 + parseInt(intPart, 10);
    return decPart !== undefined ? `${newInt}.${decPart}%` : `${newInt}%`;
  },

  resetSessionDecks() {
    this.decks = {};
    this.modeQueue = [];
    this.requeueItems = [];
    this.skipCounts = {};
    this.sessionMuted = new Set();
    this.activeSignature = '';
    this.lastQuestionText = '';
  },

  // --- 2. CLEAN DYNAMIC BUILDERS ---

  buildSquares(cfg = { min: 11, max: 60 }) {
    const qs = [];
    for (let i = cfg.min; i <= cfg.max; i++) {
      const trick = (i % 10 === 5 && i >= 15) ? 'vedic_square_5_trick' : 'square_trick';
      qs.push({ question: `${i}² = ?`, answer: i * i, trick, category: 'squares' });
    }
    return qs;
  },

  buildCubes(cfg = { min: 2, max: 30 }) {
    const qs = [];
    for (let i = cfg.min; i <= cfg.max; i++) {
      qs.push({ question: `${i}³ = ?`, answer: i * i * i, trick: 'cube_trick', category: 'cubes' });
    }
    return qs;
  },

  buildTables(cfg = { baseMin: 12, baseMax: 25, multMin: 2, multMax: 9 }) {
    const qs = [];
    for (let base = cfg.baseMin; base <= cfg.baseMax; base++) {
      for (let mult = cfg.multMin; mult <= cfg.multMax; mult++) {
        qs.push({ question: `${base} × ${mult} = ?`, answer: base * mult, trick: 'table_trick', category: 'tables' });
      }
    }
    return qs;
  },

  buildFractions(cfg = { preset: 'all', includeOver100: false }) {
    const qs = [];

    // Curated SSC CGL + RBI Grade B pool (decimals only, zero trivial basics)
    const coreRules = [
      // /3
      { num: 1, den: 3,  pcts: ['33.33%'],             strategy: 'unit' },
      { num: 2, den: 3,  pcts: ['66.66%'],             strategy: 'complement' },
      // /6
      { num: 1, den: 6,  pcts: ['16.66%', '16.67%'],   strategy: 'unit' },
      { num: 5, den: 6,  pcts: ['83.33%'],             strategy: 'complement' },
      // /7
      { num: 1, den: 7,  pcts: ['14.28%', '14.29%'],   strategy: 'unit' },
      { num: 2, den: 7,  pcts: ['28.56%', '28.57%'],   strategy: 'direct' },
      { num: 3, den: 7,  pcts: ['42.84%', '42.86%'],   strategy: 'direct' },
      { num: 4, den: 7,  pcts: ['57.14%'],             strategy: 'direct' },
      { num: 5, den: 7,  pcts: ['71.43%', '71.40%'],   strategy: 'direct' },
      { num: 6, den: 7,  pcts: ['85.71%', '85.68%'],   strategy: 'complement' },
      // /8
      { num: 1, den: 8,  pcts: ['12.5%'],              strategy: 'unit' },
      { num: 3, den: 8,  pcts: ['37.5%'],              strategy: 'direct' },
      { num: 5, den: 8,  pcts: ['62.5%'],              strategy: 'direct' },
      { num: 7, den: 8,  pcts: ['87.5%'],              strategy: 'complement' },
      // /9
      { num: 1, den: 9,  pcts: ['11.11%'],             strategy: 'unit' },
      { num: 2, den: 9,  pcts: ['22.22%'],             strategy: 'direct' },
      { num: 4, den: 9,  pcts: ['44.44%'],             strategy: 'direct' },
      { num: 5, den: 9,  pcts: ['55.55%'],             strategy: 'direct' },
      { num: 7, den: 9,  pcts: ['77.77%'],             strategy: 'direct' },
      { num: 8, den: 9,  pcts: ['88.88%'],             strategy: 'complement' },
      // /11
      { num: 1, den: 11, pcts: ['9.09%'],              strategy: 'unit' },
      { num: 2, den: 11, pcts: ['18.18%'],             strategy: 'direct' },
      { num: 3, den: 11, pcts: ['27.27%'],             strategy: 'direct' },
      { num: 4, den: 11, pcts: ['36.36%'],             strategy: 'direct' },
      { num: 5, den: 11, pcts: ['45.45%'],             strategy: 'direct' },
      // /12
      { num: 1,  den: 12, pcts: ['8.33%'],             strategy: 'unit' },
      { num: 5,  den: 12, pcts: ['41.66%'],            strategy: 'half_minus' },
      { num: 7,  den: 12, pcts: ['58.33%'],            strategy: 'half_plus' },
      { num: 11, den: 12, pcts: ['91.66%'],            strategy: 'complement' }
    ];

    const extendedRules = [
      // /14
      { num: 1, den: 14, pcts: ['7.14%'],              strategy: 'unit' },
      { num: 3, den: 14, pcts: ['21.42%', '21.43%'],   strategy: 'direct' },
      // /15
      { num: 1, den: 15, pcts: ['6.66%'],              strategy: 'unit' },
      { num: 2, den: 15, pcts: ['13.33%'],             strategy: 'direct' },
      { num: 4, den: 15, pcts: ['26.66%'],             strategy: 'direct' },
      // /16
      { num: 1, den: 16, pcts: ['6.25%'],              strategy: 'unit' },
      { num: 3, den: 16, pcts: ['18.75%'],             strategy: 'direct' },
      { num: 5, den: 16, pcts: ['31.25%'],             strategy: 'direct' },
      { num: 7, den: 16, pcts: ['43.75%'],             strategy: 'half_minus' },
      { num: 9, den: 16, pcts: ['56.25%'],             strategy: 'half_plus' },
      // /24 & /40
      { num: 1, den: 24, pcts: ['4.16%'],              strategy: 'unit' },
      { num: 1, den: 40, pcts: ['2.5%'],               strategy: 'unit' },
      { num: 3, den: 40, pcts: ['7.5%'],               strategy: 'direct' }
    ];

    const activeRules = cfg.preset === 'core'
      ? coreRules
      : [...coreRules, ...extendedRules];

    // Non-trivial multipliers (excludes 1, 2, 10, 20) scaled to keep mental math clean
    const smallDenK = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19];
    const largeDenK = [3, 4, 5, 6, 7, 8, 9, 11, 12];

    activeRules.forEach(rule => {
      const muteKey = `fraction:${rule.num}/${rule.den}`;
      const basePool = rule.den <= 9 ? smallDenK : largeDenK;
      const chosenKs = this.shuffle(basePool.slice()).slice(0, 2);

      chosenKs.forEach((k, idx) => {
        // When + >100% is active, ~30% of cards become realistic 100%+ or 200%+ splits
        let whole = 0;
        let finalK = k;
        if (cfg.includeOver100 && idx === 1 && Math.random() < 0.6) {
          whole = Math.random() < 0.8 ? 1 : 2;
          // Cap k so >100% arithmetic stays cleanly mental
          if (finalK > 12) {
            finalK = largeDenK[this.getRandomInt(0, largeDenK.length - 1)];
          }
        }

        const basePct = rule.pcts[this.getRandomInt(0, rule.pcts.length - 1)];
        const displayPct = this.formatOver100Pct(basePct, whole);
        const base = rule.den * finalK;
        const answer = whole * base + finalK * rule.num;

        qs.push({
          question: `${displayPct} of ${base} = ?`,
          answer,
          trick: 'fraction_trick',
          category: 'fractions',
          muteKey,
          fractionMeta: {
            num: rule.num,
            den: rule.den,
            whole,
            base,
            basePct,
            displayPct,
            strategy: rule.strategy
          }
        });
      });
    });

    return qs;
  },

  buildPowers(cfg = { bases: [2, 3, 5, 7, 11] }) {
    const qs = [];
    const examCeilings = { 2: 10, 3: 6, 5: 4, 7: 3, 11: 3 };
    const bases = Array.isArray(cfg.bases) && cfg.bases.length > 0 ? cfg.bases : [2];

    bases.forEach(base => {
      const limit = examCeilings[base] || 4;
      for (let exp = 2; exp <= limit; exp++) {
        qs.push({ question: `${base}^${exp} = ?`, answer: Math.pow(base, exp), trick: 'power_trick', category: 'powers' });
      }
    });

    return qs;
  },

  buildRoots(cfg = { includeSq: true, includeCb: true }, categoryConfigs = {}) {
    const qs = [];
    const sqCfg = categoryConfigs?.squares || { min: 11, max: 60 };
    const cbCfg = categoryConfigs?.cubes || { min: 2, max: 30 };

    if (cfg.includeSq) {
      for (let i = sqCfg.min; i <= sqCfg.max; i++) {
        qs.push({ question: `√${i * i} = ?`, answer: i, trick: 'root_square_trick', category: 'roots' });
      }
    }
    if (cfg.includeCb) {
      for (let i = cbCfg.min; i <= cbCfg.max; i++) {
        qs.push({ question: `∛${i * i * i} = ?`, answer: i, trick: 'root_cube_trick', category: 'roots' });
      }
    }
    return qs;
  },

  buildAddition(cfg = { preset: 'mixed' }) {
    const qs = [];
    const seen = new Set();

    const addTwoDigit = (count) => {
      for (let attempt = 0; attempt < count * 4 && qs.length < count; attempt++) {
        const unit1 = this.getRandomInt(4, 9);
        const unit2 = this.getRandomInt(Math.max(2, 10 - unit1), 9);
        const ten1 = this.getRandomInt(1, 8);
        const ten2 = this.getRandomInt(1, 8);
        const num1 = ten1 * 10 + unit1;
        const num2 = ten2 * 10 + unit2;
        const key = `${num1}+${num2}`;
        if (seen.has(key)) continue;
        seen.add(key);
        qs.push({ question: `${num1} + ${num2} = ?`, answer: num1 + num2, trick: 'addition_carry_trick', category: 'addition' });
      }
    };

    const addThreeDigit = (targetTotal) => {
      for (let attempt = 0; attempt < 120 && qs.length < targetTotal; attempt++) {
        const num1 = this.getRandomInt(150, 999);
        const num2 = this.getRandomInt(150, 999);
        const key = `${num1}+${num2}`;
        if (seen.has(key)) continue;
        seen.add(key);
        qs.push({ question: `${num1} + ${num2} = ?`, answer: num1 + num2, trick: 'addition_trick', category: 'addition' });
      }
    };

    if (cfg.preset === '2-digit') {
      addTwoDigit(30);
    } else if (cfg.preset === '3-digit') {
      addThreeDigit(30);
    } else {
      addTwoDigit(15);
      addThreeDigit(30);
    }

    return qs;
  },

  buildSubtraction(cfg = { preset: '2-digit', allowNegative: false }) {
    const qs = [];
    const seen = new Set();

    if (cfg.preset === '1000') {
      for (let attempt = 0; attempt < 80 && qs.length < 25; attempt++) {
        const num = this.getRandomInt(115, 895);
        if (seen.has(num)) continue;
        seen.add(num);
        qs.push({ question: `1000 - ${num} = ?`, answer: 1000 - num, trick: 'sub_1000_trick', category: 'subtraction' });
      }
      return qs;
    }

    const isThreeDigit = cfg.preset === '3-digit';
    const minVal = isThreeDigit ? 120 : 12;
    const maxVal = isThreeDigit ? 999 : 99;

    for (let attempt = 0; attempt < 120 && qs.length < 30; attempt++) {
      let num1 = this.getRandomInt(minVal, maxVal);
      let num2 = this.getRandomInt(minVal, maxVal);
      if (num1 === num2) continue;

      if (!cfg.allowNegative && num1 < num2) {
        [num1, num2] = [num2, num1];
      }

      const key = `${num1}-${num2}`;
      if (seen.has(key)) continue;
      seen.add(key);

      qs.push({ question: `${num1} - ${num2} = ?`, answer: num1 - num2, trick: 'subtraction_trick', category: 'subtraction' });
    }

    return qs;
  },

  buildDeckForCategory(category, categoryConfigs) {
    const cfg = categoryConfigs?.[category];
    let rawItems = [];

    switch (category) {
      case 'squares':     rawItems = this.buildSquares(cfg); break;
      case 'cubes':       rawItems = this.buildCubes(cfg); break;
      case 'tables':      rawItems = this.buildTables(cfg); break;
      case 'fractions':   rawItems = this.buildFractions(cfg); break;
      case 'powers':      rawItems = this.buildPowers(cfg); break;
      case 'roots':       rawItems = this.buildRoots(cfg, categoryConfigs); break;
      case 'addition':    rawItems = this.buildAddition(cfg); break;
      case 'subtraction': rawItems = this.buildSubtraction(cfg); break;
      default:            rawItems = this.buildAddition(cfg); break;
    }

    // Filter out items muted via 3 manual skips in this session
    let items = rawItems.filter(q => !this.sessionMuted.has(this.getMuteKey(q)));

    // Safety valve: if the user muted 100% of a tiny custom range, clear mutes for that category
    if (items.length === 0 && rawItems.length > 0) {
      rawItems.forEach(q => {
        const key = this.getMuteKey(q);
        this.sessionMuted.delete(key);
        delete this.skipCounts[key];
      });
      items = rawItems;
    }

    this.shuffle(items);

    if (items.length > 1 && items[items.length - 1].question === this.lastQuestionText) {
      [items[0], items[items.length - 1]] = [items[items.length - 1], items[0]];
    }

    return items;
  },

  // --- 3. BALANCED DECK & QUEUE MANAGER ---

  buildSignature(activeCategories, categoryConfigs) {
    const sorted = activeCategories.slice().sort();
    const relevant = {};
    sorted.forEach(cat => {
      relevant[cat] = categoryConfigs?.[cat] || null;
    });
    if (sorted.includes('roots')) {
      relevant._rootsSq = categoryConfigs?.squares || null;
      relevant._rootsCb = categoryConfigs?.cubes || null;
    }
    return JSON.stringify({ sorted, relevant });
  },

  generateQuestion(activeCategories, categoryConfigs) {
    const cats = (!activeCategories || activeCategories.length === 0) ? ['addition'] : activeCategories;
    const configs = categoryConfigs || (typeof State !== 'undefined' ? State.settings.categoryConfigs : {});
    const signature = this.buildSignature(cats, configs);

    if (signature !== this.activeSignature) {
      this.activeSignature = signature;
      this.decks = {};
      this.modeQueue = [];
      this.requeueItems = [];
      this.skipCounts = {};
      this.sessionMuted = new Set();
      cats.forEach(cat => {
        this.decks[cat] = this.buildDeckForCategory(cat, configs);
      });
    }

    // 1. Tick down weak-item re-queue timers and serve any due non-muted card
    this.requeueItems.forEach(item => { item.countdown -= 1; });
    const readyIdx = this.requeueItems.findIndex(
      item =>
        item.countdown <= 0 &&
        item.questionObj.question !== this.lastQuestionText &&
        !this.sessionMuted.has(this.getMuteKey(item.questionObj))
    );
    if (readyIdx > -1) {
      const [due] = this.requeueItems.splice(readyIdx, 1);
      this.lastQuestionText = due.questionObj.question;
      return due.questionObj;
    }

    // 2. Balanced mode queue across active categories
    if (this.modeQueue.length === 0) {
      this.modeQueue = this.shuffle(cats.slice());
    }
    const chosenCat = this.modeQueue.pop();

    // 3. Pop from that category's shuffled deck
    if (!this.decks[chosenCat] || this.decks[chosenCat].length === 0) {
      this.decks[chosenCat] = this.buildDeckForCategory(chosenCat, configs);
    }

    const deck = this.decks[chosenCat];
    if (deck.length > 1 && deck[deck.length - 1].question === this.lastQuestionText) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }

    const nextQuestion = deck.pop();
    this.lastQuestionText = nextQuestion.question;
    return nextQuestion;
  },

  // --- 4. MICRO-SPACED REPETITION & 3-SKIP SESSION MUTE ---

  reinsert(questionObj) {
    if (!questionObj || !questionObj.question) return;

    const muteKey = this.getMuteKey(questionObj);
    if (this.sessionMuted.has(muteKey)) return;

    const alreadyQueued = this.requeueItems.some(
      item => item.questionObj.question === questionObj.question
    );
    if (alreadyQueued) return;

    const delay = this.getRandomInt(3, 5);
    this.requeueItems.push({ questionObj, countdown: delay });
  },

  recordManualSkip(questionObj) {
    if (!questionObj || !questionObj.question) return false;

    const muteKey = this.getMuteKey(questionObj);
    const count = (this.skipCounts[muteKey] || 0) + 1;
    this.skipCounts[muteKey] = count;

    if (count >= 3) {
      // Mute for the remainder of this session (resets automatically next session)
      this.sessionMuted.add(muteKey);

      // Remove any already-queued or remaining copies of this card / fraction family
      this.requeueItems = this.requeueItems.filter(
        item => this.getMuteKey(item.questionObj) !== muteKey
      );
      Object.keys(this.decks).forEach(cat => {
        if (Array.isArray(this.decks[cat])) {
          this.decks[cat] = this.decks[cat].filter(q => this.getMuteKey(q) !== muteKey);
        }
      });
      return true;
    }

    // Skips #1 and #2 re-queue normally in 3–5 turns
    this.reinsert(questionObj);
    return false;
  }
};