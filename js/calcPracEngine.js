const CalcEngine = {
  deck: [],
  activeCategorySignature: '', 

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

  // --- 2. THE HITLIST BUILDERS (Zero Junk Math) ---

  buildSquares() {
    let qs = [];
    for (let i = 11; i <= 60; i++) { 
      qs.push({ question: `${i}² = ?`, answer: i * i, trick: 'square_trick' });
    }
    
    // THE ELITE INJECTION: "Ends in 5" beyond 60
    const eliteFives = [65, 75, 85, 95];
    eliteFives.forEach(num => {
      qs.push({ question: `${num}² = ?`, answer: num * num, trick: 'vedic_square_5_trick' });
    });
    
    return qs;
  },

  buildCubes() {
    let qs = [];
    for (let i = 2; i <= 30; i++) { 
      qs.push({ question: `${i}³ = ?`, answer: i * i * i, trick: 'cube_trick' });
    }
    return qs;
  },

  buildTables() {
    let qs = [];
    
    // 1. The Core Exam Tables (Zero Junk)
    const hitlistBases = [12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 27, 29];
    const multipliers = [2, 3, 4, 5, 6, 7, 8, 9, 12]; 
    
    hitlistBases.forEach(base => {
      multipliers.forEach(mult => {
         qs.push({ question: `${base} × ${mult} = ?`, answer: base * mult, trick: 'table_trick' });
      });
    });

    // 2. VEDIC INJECTIONS (High-Speed Multiplication)
    
    // Rule of 11
    for(let i=0; i<15; i++) {
        const num = this.getRandomInt(23, 98);
        if (num % 10 === 0) continue; 
        qs.push({ question: `${num} × 11 = ?`, answer: num * 11, trick: 'vedic_11_trick' });
    }
    
    // Rule of 25 (Divisible by 4)
    for(let i=0; i<10; i++) {
        const num = this.getRandomInt(6, 24) * 4; 
        qs.push({ question: `${num} × 25 = ?`, answer: num * 25, trick: 'vedic_25_trick' });
    }
    
    // Base 100 Multiplication
    for(let i=0; i<10; i++) {
        const n1 = this.getRandomInt(92, 98);
        const n2 = this.getRandomInt(92, 98);
        qs.push({ question: `${n1} × ${n2} = ?`, answer: n1 * n2, trick: 'vedic_100_trick' });
    }
    
    // Rule of 5 and 50 (Halve the number, append zero)
    for(let i=0; i<15; i++) {
        // Generates an even number between 24 and 88 for clean halving
        const num = this.getRandomInt(12, 44) * 2; 
        const multiplier = Math.random() > 0.5 ? 5 : 50;
        qs.push({ question: `${num} × ${multiplier} = ?`, answer: num * multiplier, trick: 'vedic_5_50_trick' });
    }

    // Rule of 9 and 99 (Multiply by 10/100 and subtract)
    for(let i=0; i<15; i++) {
        const num = this.getRandomInt(23, 89);
        const multiplier = Math.random() > 0.5 ? 9 : 99;
        qs.push({ question: `${num} × ${multiplier} = ?`, answer: num * multiplier, trick: 'vedic_99_trick' });
    }

    // Base 50 Multiplication
    for(let i=0; i<10; i++) {
        const n1 = this.getRandomInt(42, 48);
        const n2 = this.getRandomInt(42, 48);
        qs.push({ question: `${n1} × ${n2} = ?`, answer: n1 * n2, trick: 'vedic_50_trick' });
    }
    
    // Rule of 125 (Divide by 8, append 000)
    for(let i=0; i<10; i++) {
        const num = this.getRandomInt(3, 16) * 8; // Generates clean multiples of 8 (24, 32, 40...)
        qs.push({ question: `${num} × 125 = ?`, answer: num * 125, trick: 'vedic_125_trick' });
    }
    
    // Universal 2-Digit Cross Multiplication (I-X-I)
    for(let i=0; i<15; i++) {
        const n1 = this.getRandomInt(21, 89);
        const n2 = this.getRandomInt(21, 89);
        qs.push({ question: `${n1} × ${n2} = ?`, answer: n1 * n2, trick: 'vedic_ixi_trick' });
    }

    return qs;
  },

  buildFractions() {
    let qs = [];
    const rules = [
      { pct: '12.5%', div: 8, mul: 1 }, { pct: '37.5%', div: 8, mul: 3 }, 
      { pct: '62.5%', div: 8, mul: 5 }, { pct: '87.5%', div: 8, mul: 7 },
      { pct: '16.66%', div: 6, mul: 1 }, { pct: '83.33%', div: 6, mul: 5 },
      { pct: '14.28%', div: 7, mul: 1 }, { pct: '28.56%', div: 7, mul: 2 },
      { pct: '11.11%', div: 9, mul: 1 }, { pct: '22.22%', div: 9, mul: 2 },
      { pct: '9.09%', div: 11, mul: 1 }, { pct: '18.18%', div: 11, mul: 2 },
      { pct: '33.33%', div: 3, mul: 1 }, { pct: '66.66%', div: 3, mul: 2 },
      // The Elite Additions
      { pct: '8.33%', div: 12, mul: 1 }, { pct: '6.66%', div: 15, mul: 1 }, 
      { pct: '6.25%', div: 16, mul: 1 },
      // NEW: Profit & Loss / Compound Interest Traps
      { pct: '42.84%', div: 7, mul: 3 }, { pct: '57.14%', div: 7, mul: 4 },
      { pct: '4.16%', div: 24, mul: 1 }
    ];

    rules.forEach(rule => {
      for(let i = 1; i <= 3; i++) {
        const base = rule.div * this.getRandomInt(3, 12); 
        const ans = (base / rule.div) * rule.mul;
        qs.push({ question: `${rule.pct} of ${base} = ?`, answer: ans, trick: 'fraction_trick' });
      }
    });
    return qs;
  },

  buildPowers() {
    let qs = [];
    const ciPowers = { 2: 10, 3: 6, 5: 4, 7: 3, 11: 3 }; 
    for (const [baseStr, limit] of Object.entries(ciPowers)) {
      const base = parseInt(baseStr);
      for (let exp = 2; exp <= limit; exp++) {
        qs.push({ question: `${base}^${exp} = ?`, answer: Math.pow(base, exp), trick: 'power_trick' });
      }
    }
    return qs;
  },

  buildRoots() {
    let qs = [];
    for (let i = 11; i <= 60; i++) { 
      qs.push({ question: `√${i*i} = ?`, answer: i, trick: 'root_square_trick' });
    }
    for (let i = 2; i <= 30; i++) { 
      qs.push({ question: `∛${i*i*i} = ?`, answer: i, trick: 'root_cube_trick' });
    }
    return qs;
  },

  buildAddition() {
    let qs = [];
    
    // Phase 1: 2-Digit Forced Carries (Builds core muscle memory)
    for(let i=0; i<20; i++) { 
      const unit1 = this.getRandomInt(5, 9);
      const unit2 = this.getRandomInt(10 - unit1, 9); // Mathematically forces a carry
      const ten1 = this.getRandomInt(2, 7);
      const ten2 = this.getRandomInt(1, 8 - ten1); 
      const num1 = ten1 * 10 + unit1;
      const num2 = ten2 * 10 + unit2;
      qs.push({ question: `${num1} + ${num2} = ?`, answer: num1 + num2, trick: 'addition_carry_trick' });
    }

    // Phase 2: 3-Digit Standard
    for(let i=0; i<20; i++) { 
      const num1 = this.getRandomInt(150, 999);
      const num2 = this.getRandomInt(150, 999);
      qs.push({ question: `${num1} + ${num2} = ?`, answer: num1 + num2, trick: 'addition_trick' });
    }
    return qs;
  },

  buildSubtraction() {
    let qs = [];
    
    // Phase 1: Complements to 1000
    for(let i=0; i<15; i++) {
      const num = this.getRandomInt(115, 895);
      qs.push({ question: `1000 - ${num} = ?`, answer: 1000 - num, trick: 'sub_1000_trick' });
    }

    // Phase 2: Standard High-Friction
    for(let i=0; i<25; i++) {
      const num1 = this.getRandomInt(200, 999);
      const num2 = this.getRandomInt(50, num1 - 10);
      qs.push({ question: `${num1} - ${num2} = ?`, answer: num1 - num2, trick: 'subtraction_trick' });
    }
    return qs;
  },


  // --- 3. THE DECK MANAGER ---

  generateQuestion(activeCategories) {
    if (!activeCategories || activeCategories.length === 0) activeCategories = ['addition'];
    
    const currentSignature = activeCategories.slice().sort().join('-');

    if (this.deck.length === 0 || this.activeCategorySignature !== currentSignature) {
      this.activeCategorySignature = currentSignature;
      this.deck = []; 
      
      if (activeCategories.includes('squares')) this.deck.push(...this.buildSquares());
      if (activeCategories.includes('cubes')) this.deck.push(...this.buildCubes());
      if (activeCategories.includes('tables')) this.deck.push(...this.buildTables()); 
      if (activeCategories.includes('fractions')) this.deck.push(...this.buildFractions());
      if (activeCategories.includes('powers')) this.deck.push(...this.buildPowers());
      if (activeCategories.includes('roots')) this.deck.push(...this.buildRoots());
      if (activeCategories.includes('addition')) this.deck.push(...this.buildAddition());
      if (activeCategories.includes('subtraction')) this.deck.push(...this.buildSubtraction());
      
      this.shuffle(this.deck);
    }

    return this.deck.pop();
  },


  // --- 4. MICRO-SPACED REPETITION ---
  
  reinsert(questionObj) {
    if (this.deck.length < 5) {
      this.deck.unshift(questionObj); 
      return;
    }
    
    // Inserts skipped question exactly 3 to 5 slots away
    const penaltyDepth = this.getRandomInt(3, 5);
    const insertIndex = this.deck.length - penaltyDepth;
    
    this.deck.splice(insertIndex, 0, questionObj);
  }
};