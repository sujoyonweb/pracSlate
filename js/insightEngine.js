const InsightEngine = {
  fractionMap: {
    '12.5': '1/8', '37.5': '3/8', '62.5': '5/8', '87.5': '7/8',
    '16.66': '1/6', '83.33': '5/6', '14.28': '1/7', '28.56': '2/7',
    '11.11': '1/9', '22.22': '2/9', '9.09': '1/11', '18.18': '2/11',
    '33.33': '1/3', '66.66': '2/3', '8.33': '1/12', '6.66': '1/15', '6.25': '1/16',
    '42.84': '3/7', '57.14': '4/7', '4.16': '1/24' // The Elite Additions
  },

  generate(questionObj) {
    if (!questionObj || !questionObj.trick) return "Focus and break the numbers down.";

    const q = questionObj.question;
    const trick = questionObj.trick;
    const nums = q.match(/[\d\.]+/g) || [];

    switch (trick) {
      
      case 'addition_trick':
      case 'addition_carry_trick':
        if (nums.length >= 2) {
          const n1 = parseInt(nums[0]);
          const n2 = parseInt(nums[1]);
          const h1 = Math.floor(n1/100)*100; const h2 = Math.floor(n2/100)*100;
          const t1 = Math.floor((n1%100)/10)*10; const t2 = Math.floor((n2%100)/10)*10;
          const u1 = n1%10; const u2 = n2%10;
          
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Left-to-Right Addition.</strong> Break numbers into hundreds, tens, and units. Never carry numbers in your head.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            ${h1 || h2 ? `Hundreds: ${h1} + ${h2} = ${h1+h2}<br>` : ''}
            Tens: ${t1} + ${t2} = ${t1+t2}<br>
            Units: ${u1} + ${u2} = ${u1+u2}<br>
            Total: <strong>${n1+n2}</strong>
          `;
        }
        break;

      case 'sub_1000_trick':
        if (nums.length >= 1) {
            const num = nums[0];
            return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>All from 9, Last from 10.</strong> Subtract every digit from 9, except the final digit from 10.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            9 - ${num[0]} = ${9 - parseInt(num[0])}<br>
            9 - ${num[1]} = ${9 - parseInt(num[1])}<br>
            10 - ${num[2]} = ${10 - parseInt(num[2])}<br>
            Result: <strong>${1000 - parseInt(num)}</strong>
            `;
        }
        break;

      case 'vedic_11_trick':
        if (nums.length >= 1) {
          const n = nums[0];
          const sum = parseInt(n[0]) + parseInt(n[1]);
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Rule of 11.</strong> Split the outer digits and insert their sum in the middle.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            Outer digits: ${n[0]} and ${n[1]}<br>
            Sum: ${n[0]} + ${n[1]} = ${sum}<br>
            ${sum < 10 ? `Insert ${sum} in the middle ➔ <strong>${n[0]}${sum}${n[1]}</strong>` : `Carry the 1: (${parseInt(n[0])+1}) ${sum%10} ${n[1]} ➔ <strong>${parseInt(n[0])+1}${sum%10}${n[1]}</strong>`}
          `;
        }
        break;

      case 'vedic_99_trick':
        if (nums.length >= 2) {
          const n = parseInt(nums[0]);
          const zeros = nums[1] === '99' ? '00' : '0';
          const multiplier = nums[1] === '99' ? 100 : 10;
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Multiplication by 9s.</strong> Multiply by ${multiplier} and subtract the original number.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            ${n} × ${multiplier} = ${n}${zeros}<br>
            ${n}${zeros} - ${n} = <strong>${n * parseInt(nums[1])}</strong>
          `;
        }
        break;

      case 'fraction_trick':
        if (nums.length >= 2) {
          const frac = this.fractionMap[nums[0]];
          if (frac) {
             const denominator = parseInt(frac.split('/')[1]);
             const numerator = parseInt(frac.split('/')[0]);
             const divided = parseInt(nums[1]) / denominator;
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

      case 'vedic_5_50_trick':
        if (nums.length >= 2) {
          const mult = nums[1];
          const zeros = mult === '5' ? 'one zero' : 'two zeros';
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Rule of ${mult}.</strong> Do not multiply. Just halve the number and append ${zeros}.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            Half of ${nums[0]} is ${parseInt(nums[0])/2}<br>
            Append ${zeros}: <strong>${parseInt(nums[0]) * parseInt(mult)}</strong>
          `;
        }
        break;

      case 'vedic_100_trick':
        if (nums.length >= 2) {
          const d1 = 100 - parseInt(nums[0]);
          const d2 = 100 - parseInt(nums[1]);
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Base 100 Method.</strong> Cross-subtract distances from 100, then append the product of the distances.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            Distances from 100: -${d1} and -${d2}<br>
            Cross-subtract: ${nums[0]} - ${d2} = ${parseInt(nums[0]) - d2}<br>
            Multiply distances: ${d1} x ${d2} = ${d1 * d2}<br>
            Combine ➔ <strong>${(parseInt(nums[0]) - d2) * 100 + (d1 * d2)}</strong>
          `;
        }
        break;

      case 'vedic_50_trick':
        if (nums.length >= 2) {
          const n1 = parseInt(nums[0]);
          const n2 = parseInt(nums[1]);
          const d1 = 50 - n1;
          const d2 = 50 - n2;
          const crossSub = n1 - d2;
          const halved = crossSub / 2;
          const product = d1 * d2;
          const prodStr = product < 10 ? '0' + product : product;
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Base 50 Method.</strong> Cross-subtract distances from 50, HALVE the result (since 50 is half of 100), and append the product.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            Distances from 50: -${d1} and -${d2}<br>
            Cross-subtract: ${n1} - ${d2} = ${crossSub}<br>
            Halve it: ${crossSub} ÷ 2 = ${halved}<br>
            Multiply distances: ${d1} × ${d2} = ${prodStr}<br>
            Combine ➔ <strong>${halved}${prodStr}</strong>
          `;
        }
        break;

      case 'vedic_125_trick':
        if (nums.length >= 2) {
          const n = nums[0];
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Rule of 125.</strong> 125 is exactly 1000/8. Divide the number by 8 and add three zeros.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            Divide by 8: ${n} ÷ 8 = ${parseInt(n)/8}<br>
            Add three zeros: <strong>${(parseInt(n)/8)*1000}</strong>
          `;
        }
        break;

      case 'vedic_ixi_trick':
        if (nums.length >= 2) {
          const n1 = nums[0];
          const n2 = nums[1];
          const t1 = parseInt(n1[0]), u1 = parseInt(n1[1]);
          const t2 = parseInt(n2[0]), u2 = parseInt(n2[1]);
          return `
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">The Rule</span><br>
            <strong>Universal I-X-I Method.</strong> Multiply Units (I), Cross-Multiply & Add (X), Multiply Tens (I). Carry over where needed.<br><br>
            <span style="color:var(--muted-text); font-size:0.85rem; text-transform:uppercase; letter-spacing:1px;">Application</span><br>
            (I) Units: ${u1} × ${u2} = ${u1 * u2}<br>
            (X) Cross: (${t1}×${u2}) + (${t2}×${u1}) = ${(t1*u2) + (t2*u1)}<br>
            (I) Tens: ${t1} × ${t2} = ${t1 * t2}<br>
            Combine with carries ➔ <strong>${parseInt(n1) * parseInt(n2)}</strong>
          `;
        }
        break;
        
      case 'root_square_trick':
      case 'root_cube_trick':
          if (nums.length >= 1) {
            const isSquare = trick === 'root_square_trick';
            const root = isSquare ? Math.sqrt(parseInt(nums[0])) : Math.cbrt(parseInt(nums[0]));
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