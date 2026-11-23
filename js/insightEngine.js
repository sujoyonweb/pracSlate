const InsightEngine = {
  // Backwards-compatible fallback if an older session question is restored from storage
  fractionMap: {
    '12.5': '1/8', '37.5': '3/8', '62.5': '5/8', '87.5': '7/8',
    '16.66': '1/6', '16.67': '1/6', '83.33': '5/6',
    '14.28': '1/7', '14.29': '1/7', '28.56': '2/7', '28.57': '2/7',
    '42.84': '3/7', '42.86': '3/7', '57.14': '4/7', '71.43': '5/7', '71.40': '5/7',
    '85.71': '6/7', '85.68': '6/7',
    '11.11': '1/9', '22.22': '2/9', '44.44': '4/9', '55.55': '5/9', '77.77': '7/9', '88.88': '8/9',
    '9.09': '1/11', '18.18': '2/11', '27.27': '3/11', '36.36': '4/11', '45.45': '5/11',
    '33.33': '1/3', '66.66': '2/3',
    '8.33': '1/12', '41.66': '5/12', '58.33': '7/12', '91.66': '11/12',
    '7.14': '1/14', '21.42': '3/14', '21.43': '3/14',
    '6.66': '1/15', '13.33': '2/15', '26.66': '4/15',
    '6.25': '1/16', '18.75': '3/16', '31.25': '5/16', '43.75': '7/16', '56.25': '9/16',
    '4.16': '1/24', '2.5': '1/40', '7.5': '3/40'
  },

  buildFractionInsight(meta) {
    const { num, den, whole, base, basePct, displayPct, strategy } = meta;
    const unitVal = base / den;
    const fracVal = unitVal * num;
    const total = whole * base + fracVal;
    const lbl = (text) => `<span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">${text}</span>`;

    // 1. >100% Split Trick (e.g. 116.66% = 100% + 16.66% = 1 + 1/6)
    if (whole > 0) {
      const wholePct = whole * 100;
      const wholeVal = whole * base;
      const fracStep = num === 1
        ? `${basePct} = 1/${den} → ${base} ÷ ${den} = ${unitVal}`
        : `${basePct} = ${num}/${den} → (${base} ÷ ${den}) × ${num} = ${fracVal}`;
      return `
        ${lbl('The Rule')}<br>
        <strong>Split Above 100%.</strong> ${displayPct} = ${wholePct}% + ${basePct} = ${whole} + ${num}/${den}.<br><br>
        ${lbl('Application')}<br>
        ${wholePct}% of ${base} = ${wholeVal}<br>
        ${fracStep}<br>
        Total: ${wholeVal} + ${fracVal} = <strong>${total}</strong>
      `;
    }

    // 2. Complement Trick (e.g. 91.66% = 100% - 8.33% = 1 - 1/12)
    if (strategy === 'complement') {
      const compPct = (100 / den).toFixed(2).replace(/\.00$/, '').replace(/0$/, '') + '%';
      return `
        ${lbl('The Rule')}<br>
        <strong>Complement Shortcut.</strong> ${displayPct} = ${num}/${den} = 1 − 1/${den} (100% − ${compPct}). Subtract 1/${den} from the base.<br><br>
        ${lbl('Application')}<br>
        1/${den} of ${base} = ${base} ÷ ${den} = ${unitVal}<br>
        Subtract: ${base} − ${unitVal} = <strong>${total}</strong>
      `;
    }

    // 3. 50% Anchor Tricks (5/12, 7/12, 7/16, 9/16)
    if (strategy === 'half_minus' || strategy === 'half_plus') {
      const halfVal = base / 2;
      const isMinus = strategy === 'half_minus';
      const op = isMinus ? '−' : '+';
      const unitPct = (100 / den).toFixed(2).replace(/\.00$/, '') + '%';
      return `
        ${lbl('The Rule')}<br>
        <strong>50% Anchor.</strong> ${displayPct} = 50% ${op} ${unitPct} = 1/2 ${op} 1/${den} = ${num}/${den}.<br><br>
        ${lbl('Application')}<br>
        50% of ${base} = ${halfVal}<br>
        1/${den} of ${base} = ${unitVal}<br>
        Combine: ${halfVal} ${op} ${unitVal} = <strong>${total}</strong>
      `;
    }

    // 4. Direct Unit Fraction (1/n)
    if (strategy === 'unit' || num === 1) {
      return `
        ${lbl('The Rule')}<br>
        <strong>Direct Unit Fraction.</strong> Memorize that ${displayPct} = 1/${den}. Just divide directly by ${den}.<br><br>
        ${lbl('Application')}<br>
        ${base} ÷ ${den} = <strong>${total}</strong>
      `;
    }

    // 5. Standard Derived Multiple (num/den)
    return `
      ${lbl('The Rule')}<br>
      <strong>Fraction Conversion.</strong> ${displayPct} = ${num}/${den}. Divide by ${den}, then multiply by ${num}.<br><br>
      ${lbl('Application')}<br>
      Divide: ${base} ÷ ${den} = ${unitVal}<br>
      Multiply: ${unitVal} × ${num} = <strong>${total}</strong>
    `;
  },

  generate(questionObj) {
    if (!questionObj || !questionObj.trick) return "Focus and break the numbers down.";

    const q = questionObj.question;
    const trick = questionObj.trick;
    const nums = q.match(/[\d\.]+/g) || [];

    switch (trick) {

      case 'fraction_trick':
        if (questionObj.fractionMeta) {
          return this.buildFractionInsight(questionObj.fractionMeta);
        }
        if (nums.length >= 2) {
          const frac = this.fractionMap[nums[0]];
          if (frac) {
            const denominator = parseInt(frac.split('/')[1], 10);
            const numerator = parseInt(frac.split('/')[0], 10);
            const divided = parseInt(nums[1], 10) / denominator;
            return `
              <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
              <strong>Fraction Conversion.</strong> Memorize that ${nums[0]}% is exactly ${frac}. Divide by bottom, multiply by top.<br><br>
              <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
              Divide: ${nums[1]} ÷ ${denominator} = ${divided}<br>
              Multiply: ${divided} × ${numerator} = <strong>${divided * numerator}</strong>
            `;
          }
        }
        break;

      case 'addition_trick':
      case 'addition_carry_trick':
        if (nums.length >= 2) {
          const n1 = parseInt(nums[0], 10);
          const n2 = parseInt(nums[1], 10);
          const h1 = Math.floor(n1 / 100) * 100; const h2 = Math.floor(n2 / 100) * 100;
          const t1 = Math.floor((n1 % 100) / 10) * 10; const t2 = Math.floor((n2 % 100) / 10) * 10;
          const u1 = n1 % 10; const u2 = n2 % 10;

          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Left-to-Right Addition.</strong> Break numbers into hundreds, tens, and units. Never carry numbers in your head.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            ${h1 || h2 ? `Hundreds: ${h1} + ${h2} = ${h1 + h2}<br>` : ''}
            Tens: ${t1} + ${t2} = ${t1 + t2}<br>
            Units: ${u1} + ${u2} = ${u1 + u2}<br>
            Total: <strong>${n1 + n2}</strong>
          `;
        }
        break;

      case 'sub_1000_trick':
        if (nums.length >= 2) {
          const num = nums[1];
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>All from 9, Last from 10.</strong> Subtract every digit from 9, except the final digit from 10.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            9 - ${num[0]} = ${9 - parseInt(num[0], 10)}<br>
            9 - ${num[1]} = ${9 - parseInt(num[1], 10)}<br>
            10 - ${num[2]} = ${10 - parseInt(num[2], 10)}<br>
            Result: <strong>${1000 - parseInt(num, 10)}</strong>
          `;
        }
        break;

      case 'root_square_trick':
      case 'root_cube_trick':
        if (nums.length >= 1) {
          const isSquare = trick === 'root_square_trick';
          const root = isSquare ? Math.round(Math.sqrt(parseInt(nums[0], 10))) : Math.round(Math.cbrt(parseInt(nums[0], 10)));
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Deduction Method.</strong> Look at the last digit to find the unit candidate. Isolate the remaining chunk to estimate the tens digit.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Result</span><br>
            Through deduction, the root is <strong>${root}</strong>.
          `;
        }
        break;

      case 'table_trick':
      case 'power_trick':
      case 'subtraction_trick':
        return `
          <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
          <strong>Core Fundamentals.</strong> Break the calculation down into manageable pieces if you don't know it instantly, but aim to memorize this through repetition.
        `;

      case 'square_trick':
      case 'vedic_square_5_trick':
      case 'cube_trick':
        return `
          <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
          <strong>Muscle Memory.</strong> Do not calculate this. This must be recalled instantly from your visual memory.
        `;
    }

    return "Focus on breaking the numbers down into manageable chunks.";
  }
};