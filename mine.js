
const expression = document.getElementById('expression');
const sliderWrapper = document.getElementById('sliderWrapper');
const indicators = document.querySelectorAll('.indicator');
const historyPanel = document.getElementById('historyPanel');
const historyContent = document.getElementById('historyContent');

let currentSlide = 0;
let currentExpression = '';
let isDegree = true;
let isInverse = false;
let calculationHistory = [];

// Load history from storage
function loadHistory() {
  const saved = localStorage.getItem('calcHistory');
  if (saved) {
    calculationHistory = JSON.parse(saved);
    updateHistoryDisplay();
  }
}

// Save history to storage
function saveHistory() {
  localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
}

// Update history display
function updateHistoryDisplay() {
  if (calculationHistory.length === 0) {
    historyContent.innerHTML = '<p class="no-history">No calculation history</p>';
  } else {
    historyContent.innerHTML = calculationHistory
      .map((item, index) => `
        <div class="history-item" onclick="loadFromHistory(${index})">
          <div class="history-expression">${item.expression}</div>
          <div class="history-result">= ${item.result}</div>
        </div>
      `)
      .reverse()
      .join('');
  }
}

// Load calculation from history
function loadFromHistory(index) {
  const item = calculationHistory[index];
  display.value = item.result;
  currentExpression = item.result.toString();
  expression.textContent = '';
  toggleHistory();
}

// Toggle history panel
function toggleHistory() {
  const panel = document.getElementById('historyPanel');
  const backdrop = document.getElementById('historyBackdrop');
  
  panel.classList.toggle('show');
  backdrop.classList.toggle('show');
  
  if (panel.classList.contains('show')) {
    updateHistoryDisplay();
  }
  
  // Close menu if open
  const menu = document.getElementById('menuDropdown');
  menu.classList.remove('show');
  document.getElementById('themeSubmenu').classList.remove('show');
}

// Clear history
function clearHistory() {
  if (confirm('Are you sure you want to clear all history?')) {
    calculationHistory = [];
    saveHistory();
    updateHistoryDisplay();
  }
  
  // Close menu
  const menu = document.getElementById('menuDropdown');
  menu.classList.remove('show');
  document.getElementById('themeSubmenu').classList.remove('show');
}

// Slide navigation
function goToSlide(index) {
  currentSlide = index;
  sliderWrapper.style.transform = `translateX(-${index * 100}%)`;
  
  indicators.forEach((ind, i) => {
    ind.classList.toggle('active', i === index);
  });
}

// Swipe support
let touchStartX = 0;
let touchEndX = 0;

sliderWrapper.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

sliderWrapper.addEventListener('touchend', (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  if (touchStartX - touchEndX > 50 && currentSlide < 1) {
    goToSlide(currentSlide + 1);
  }
  if (touchEndX - touchStartX > 50 && currentSlide > 0) {
    goToSlide(currentSlide - 1);
  }
}

// Menu functions
function toggleMenu() {
  const menu = document.getElementById('menuDropdown');
  menu.classList.toggle('show');
  document.getElementById('themeSubmenu').classList.remove('show');
}

function toggleThemeMenu() {
  document.getElementById('themeSubmenu').classList.toggle('show');
}

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  const menu = document.getElementById('menuDropdown');
  const menuBtn = document.querySelector('.menu-btn');
  if (!menu.contains(e.target) && !menuBtn.contains(e.target)) {
    menu.classList.remove('show');
    document.getElementById('themeSubmenu').classList.remove('show');
  }
});

// Theme functions
function setTheme(theme) {
  document.body.className = theme;
  localStorage.setItem('theme', theme);
  
  document.getElementById('checkDark').style.opacity = theme === 'dark' ? '1' : '0';
  document.getElementById('checkLight').style.opacity = theme === 'light' ? '1' : '0';
  
  // Close menu
  const menu = document.getElementById('menuDropdown');
  menu.classList.remove('show');
  document.getElementById('themeSubmenu').classList.remove('show');
}

// Load saved theme
window.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);
  loadHistory();
});

// Mathematical functions
function factorial(n) {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

function toDegrees(radians) {
  return radians * (180 / Math.PI);
}

// Calculator functions
function appendValue(value) {
  if (value === '()') {
    const lastChar = display.value.slice(-1);
    if (lastChar === '(' || /[+\-*/^(]/.test(lastChar) || display.value === '0') {
      appendValue('(');
    } else {
      appendValue(')');
    }
    return;
  }

  // Convert * to × and / to ÷ for display
  let displayValue = value;
  if (value === '*') displayValue = '×';
  if (value === '/') displayValue = '÷';

  if (display.value === '0' && value !== '.' && value !== '%') {
    display.value = displayValue;
    currentExpression = displayValue;
  } else {
    display.value += displayValue;
    currentExpression += displayValue;
  }
  updateExpression();
}

function appendFunction(func) {
  let funcStr = '';
  
  switch(func) {
    case 'sqrt':
      funcStr = '√(';
      break;
    case 'pow':
      funcStr = '^';
      break;
    case 'factorial':
      funcStr = '!';
      break;
    case 'ln':
      funcStr = 'ln(';
      break;
    case 'log':
      funcStr = 'log(';
      break;
    case 'abs':
      funcStr = 'abs(';
      break;
    case 'floor':
      funcStr = 'floor(';
      break;
    case 'ceil':
      funcStr = 'ceil(';
      break;
    case 'round':
      funcStr = 'round(';
      break;
    case 'random':
      funcStr = 'rand()';
      break;
  }
  
  if (display.value === '0' && func !== 'random') {
    display.value = funcStr;
    currentExpression = funcStr;
  } else {
    display.value += funcStr;
    currentExpression += funcStr;
  }
  updateExpression();
}

function appendTrig(func) {
  let funcStr = '';
  
  if (isInverse) {
    funcStr = `a${func}(`;
  } else {
    funcStr = `${func}(`;
  }
  
  if (display.value === '0') {
    display.value = funcStr;
    currentExpression = funcStr;
  } else {
    display.value += funcStr;
    currentExpression += funcStr;
  }
  
  updateExpression();
  isInverse = false;
  document.getElementById('invBtn').style.opacity = '1';
}

function toggleDegRad() {
  isDegree = !isDegree;
  document.getElementById('degRadBtn').textContent = isDegree ? 'Deg' : 'Rad';
}

function toggleInv() {
  isInverse = !isInverse;
  document.getElementById('invBtn').style.opacity = isInverse ? '0.5' : '1';
}

function updateExpression() {
  expression.textContent = currentExpression;
}

function backspace() {
  if (display.value.length > 1) {
    display.value = display.value.slice(0, -1);
    currentExpression = currentExpression.slice(0, -1);
  } else {
    display.value = '0';
    currentExpression = '';
  }
  updateExpression();
}

function clearAll() {
  display.value = '0';
  currentExpression = '';
  expression.textContent = '';
}

function calculate() {
  try {
    let expr = display.value;
    const originalExpr = expr;
    
    // Replace symbols with JavaScript equivalents
    expr = expr.replace(/×/g, '*');
    expr = expr.replace(/÷/g, '/');
    expr = expr.replace(/−/g, '-');
    
    // Handle π and e constants
    expr = expr.replace(/π/g, `(${Math.PI})`);
    expr = expr.replace(/\be\b/g, `(${Math.E})`);
    
    // Handle factorial first (before other operations)
    let factorialMatch;
    while ((factorialMatch = expr.match(/(\d+(\.\d+)?|π|e|\([^()]+\))!/)) !== null) {
      const num = factorialMatch[1];
      let value;
      
      if (num.includes('(')) {
        value = eval(num);
      } else {
        value = parseFloat(num);
      }
      
      const factResult = factorial(Math.floor(value));
      expr = expr.replace(factorialMatch[0], factResult);
    }
    
    // Handle percentage
    expr = expr.replace(/(\d+\.?\d*)%/g, (match, num) => {
      return `(${parseFloat(num)} / 100)`;
    });
    
    // Handle power (^) - more comprehensive
    while (expr.includes('^')) {
      expr = expr.replace(/(\d+\.?\d*|\([^()]+\))\^(\d+\.?\d*|\([^()]+\))/g, 'Math.pow($1,$2)');
    }
    
    // Handle square root
    expr = expr.replace(/√/g, 'Math.sqrt');
    
    // Handle logarithms
    expr = expr.replace(/\bln/g, 'Math.log');
    expr = expr.replace(/\blog/g, 'Math.log10');
    
    // Handle absolute value, floor, ceil, round
    expr = expr.replace(/\babs/g, 'Math.abs');
    expr = expr.replace(/\bfloor/g, 'Math.floor');
    expr = expr.replace(/\bceil/g, 'Math.ceil');
    expr = expr.replace(/\bround/g, 'Math.round');
    
    // Handle random
    expr = expr.replace(/\brand\s*\(\s*\)/g, 'Math.random()');
    
    // Handle trigonometric functions
    const trigFunctions = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'];
    
    for (const func of trigFunctions) {
      const isInverse = func.startsWith('a');
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'g');
      
      if (expr.match(regex)) {
        if (isDegree) {
          if (isInverse) {
            // Inverse trig: convert result from radians to degrees
            expr = expr.replace(regex, `(Math.${func}(`);
            // We'll convert the result after evaluation
          } else {
            // Regular trig: convert input from degrees to radians
            expr = expr.replace(regex, `Math.${func}((Math.PI/180)*`);
          }
        } else {
          // Radian mode: use Math functions directly
          expr = expr.replace(regex, `Math.${func}(`);
        }
      }
    }
    
    // Evaluate the expression
    let result = eval(expr);
    
    // Convert inverse trig results from radians to degrees if in degree mode
    if (isDegree && (originalExpr.includes('asin') || originalExpr.includes('acos') || originalExpr.includes('atan'))) {
      result = result * (180 / Math.PI);
    }
    
    // Round to avoid floating point errors
    if (Math.abs(result) < 1e-10) {
      result = 0;
    } else {
      result = Math.round(result * 1e10) / 1e10;
    }
    
    // Add to history
    calculationHistory.push({
      expression: originalExpr,
      result: result
    });
    
    // Keep only last 50 items
    if (calculationHistory.length > 50) {
      calculationHistory.shift();
    }
    
    saveHistory();
    
    expression.textContent = currentExpression + ' =';
    display.value = result;
    currentExpression = result.toString();
  } catch (error) {
    display.value = 'Error';
    currentExpression = '';
    console.error('Calculation error:', error);
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  const key = e.key;

  if (['Enter', 'Escape'].includes(key)) e.preventDefault();

  if (/^[0-9]$/.test(key)) {
    appendValue(key);
  }

  if (['+', '-'].includes(key)) {
    appendValue(key);
  }

  if (key === '*') {
    appendValue('*');
  }

  if (key === '/') {
    appendValue('/');
  }

  if (key === '.') {
    appendValue('.');
  }

  if (key === 'Enter' || key === '=') {
    calculate();
  }

  if (key === 'Backspace') {
    backspace();
  }

  if (key === 'Escape') {
    clearAll();
  }
});

