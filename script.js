const state = {
  currentValue: '0',
  previousValue: null,
  activeOperator: null,
  isNewInput: true,
  history: ''
};

const displayValue = document.getElementById('displayValue');
const displayHistory = document.getElementById('displayHistory');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function updateDisplay() {
  const displayText = state.currentValue === 'Error' ? 'Error' : formatInput(state.currentValue);
  displayValue.textContent = displayText;
  displayHistory.textContent = state.history;
  if (state.currentValue === 'Error') {
    displayValue.classList.add('error');
  } else {
    displayValue.classList.remove('error');
  }
}

function formatInput(value) {
  if (value.includes('.')) {
    const parts = value.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function getOperatorSymbol(operator) {
  switch (operator) {
    case '÷': return '÷';
    case '×': return '×';
    case '-': return '−';
    case '+': return '+';
    default: return operator;
  }
}

function clearAll() {
  state.currentValue = '0';
  state.previousValue = null;
  state.activeOperator = null;
  state.isNewInput = true;
  state.history = '';
  updateDisplay();
}

function toggleSign() {
  if (state.currentValue === '0' || state.currentValue === 'Error') return;
  if (state.isNewInput && state.previousValue !== null && state.activeOperator !== null) {
    state.currentValue = state.currentValue.startsWith('-') ? state.currentValue.slice(1) : '-' + state.currentValue;
    state.previousValue = parseFloat(state.currentValue);
  } else {
    if (state.currentValue.startsWith('-')) {
      state.currentValue = state.currentValue.slice(1);
    } else {
      state.currentValue = '-' + state.currentValue;
    }
  }
  state.isNewInput = false;
  updateDisplay();
}

function toPercent() {
  if (state.currentValue === 'Error') return;
  const num = parseFloat(state.currentValue);
  if (isNaN(num)) return;
  if (state.activeOperator !== null && state.previousValue !== null && !state.isNewInput) {
    state.currentValue = String(state.previousValue * num / 100);
  } else {
    state.currentValue = String(num / 100);
  }
  state.isNewInput = true;
  updateDisplay();
}

function handleOperator(operator) {
  if (state.currentValue === 'Error') {
    clearAll();
    return;
  }

  const currentNum = parseFloat(state.currentValue);

  if (state.previousValue !== null && state.activeOperator !== null && !state.isNewInput) {
    const result = calculate(state.previousValue, currentNum, state.activeOperator);
    state.currentValue = String(result);
    state.previousValue = result;
  } else {
    state.previousValue = currentNum;
  }

  state.activeOperator = operator;
  state.history = formatInput(state.currentValue) + ' ' + getOperatorSymbol(operator);
  state.isNewInput = true;
  updateDisplay();
}

function calculate(prev, current, operator) {
  switch (operator) {
    case '+':
      return prev + current;
    case '-':
      return prev - current;
    case '×':
      return prev * current;
    case '÷':
      if (current === 0) return 'Error';
      return prev / current;
    default:
      return current;
  }
}

function handleEquals() {
  if (state.previousValue === null || state.activeOperator === null) return;
  if (state.currentValue === 'Error') {
    clearAll();
    return;
  }

  const currentNum = parseFloat(state.currentValue);

  if (isNaN(currentNum)) {
    clearAll();
    return;
  }

  const result = calculate(state.previousValue, currentNum, state.activeOperator);

  state.history = formatInput(String(state.previousValue)) + ' ' + getOperatorSymbol(state.activeOperator) + ' ' + formatInput(state.currentValue) + ' =';
  state.currentValue = String(result);
  state.previousValue = null;
  state.activeOperator = null;
  state.isNewInput = true;
  updateDisplay();
}

function appendDigit(digit) {
  if (state.currentValue === 'Error') {
    state.currentValue = digit === '.' ? '0.' : digit;
    state.isNewInput = false;
    updateDisplay();
    return;
  }

  if (state.isNewInput) {
    state.currentValue = digit === '.' ? '0.' : digit;
    state.isNewInput = false;
  } else {
    if (digit === '.' && state.currentValue.includes('.')) return;
    if (state.currentValue === '0' && digit !== '.') {
      state.currentValue = digit;
    } else {
      state.currentValue += digit;
    }
  }
  updateDisplay();
}

function handleDecimal() {
  if (state.currentValue === 'Error') {
    state.currentValue = '0.';
    state.isNewInput = false;
    updateDisplay();
    return;
  }

  if (state.isNewInput) {
    state.currentValue = '0.';
    state.isNewInput = false;
  } else if (!state.currentValue.includes('.')) {
    state.currentValue += '.';
  }
  updateDisplay();
}

function deleteLast() {
  if (state.currentValue === 'Error') {
    clearAll();
    return;
  }

  state.currentValue = state.currentValue.slice(0, -1);

  if (state.currentValue === '' || state.currentValue === '-' || state.currentValue === '.') {
    state.currentValue = '0';
    state.isNewInput = true;
  } else {
    state.isNewInput = false;
  }

  updateDisplay();
}

function handleClick(e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  switch (action) {
    case 'clear':
      clearAll();
      break;
    case 'sign':
      toggleSign();
      break;
    case 'percent':
      toPercent();
      break;
    case 'operator':
      handleOperator(value);
      break;
    case 'append':
      if (value === '.') {
        handleDecimal();
      } else {
        appendDigit(value);
      }
      break;
    case 'equals':
      handleEquals();
      break;
  }
}

function handleKeyDown(e) {
  const key = e.key;

  if (key >= '0' && key <= '9') {
    e.preventDefault();
    appendDigit(key);
  } else if (key === '.') {
    e.preventDefault();
    handleDecimal();
  } else if (key === '+') {
    e.preventDefault();
    handleOperator('+');
  } else if (key === '-') {
    e.preventDefault();
    handleOperator('-');
  } else if (key === '*') {
    e.preventDefault();
    handleOperator('×');
  } else if (key === '/') {
    e.preventDefault();
    handleOperator('÷');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    handleEquals();
  } else if (key === 'Backspace') {
    e.preventDefault();
    deleteLast();
  } else if (key === 'Escape') {
    e.preventDefault();
    clearAll();
  }
}

function initTheme() {
  try {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('calculator-theme');
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeIcon.textContent = '☀️';
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
    }
  } catch (e) {
    document.documentElement.removeAttribute('data-theme');
    themeIcon.textContent = '🌙';
  }
}

function toggleTheme() {
  try {
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'dark') {
      document.documentElement.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
      themeToggle.setAttribute('aria-pressed', 'false');
      localStorage.setItem('calculator-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeIcon.textContent = '☀️';
      themeToggle.setAttribute('aria-pressed', 'true');
      localStorage.setItem('calculator-theme', 'dark');
    }
  } catch (e) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeIcon.textContent = '☀️';
    }
  }
}

themeToggle.addEventListener('click', toggleTheme);
document.querySelector('.keyboard').addEventListener('click', handleClick);
document.addEventListener('keydown', handleKeyDown);

initTheme();
updateDisplay();