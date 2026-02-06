// ===============================
// Notebook Planner JS (Final Fixed Version)
// ===============================

const txnForm = document.getElementById('txnForm');
const txnsList = document.getElementById('txnsList');
const totalIncomeEl = document.getElementById('totalIncome');
const totalSpentEl = document.getElementById('totalSpent');
const remainingBalanceEl = document.getElementById('remainingBalance');
const savingsGoalInput = document.getElementById('savingsGoal');
const investmentsInput = document.getElementById('investments');
const savingsProgressBar = document.getElementById('savingsProgressBar');
const savingsProgressText = document.getElementById('savingsProgressText');
const monthLabel = document.getElementById('monthLabel');
const goalsList = document.getElementById('goalsList');
const newGoalInput = document.getElementById('newGoal');
const addGoalBtn = document.getElementById('addGoalBtn');
const affirmationEl = document.getElementById('affirmation');
const clearAllBtn = document.getElementById('clearAllBtn');
const resetMonthBtn = document.getElementById('resetMonthBtn');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');
const themeSelect = document.getElementById('themeSelect');
const accentColor = document.getElementById('accentColor');
const applyThemeBtn = document.getElementById('applyTheme');
const resetThemeBtn = document.getElementById('resetTheme');

let currentDate = new Date();
let pieChart, barChart;

// =============== Theme Presets ===================
const PRESET_BACKGROUNDS = {
  default: 'linear-gradient(180deg,#f2e9df 0%, #efe6db 100%)',
  '#f7f0e6': '#f7f0e6',
  '#eef6f2': '#eef6f2',
  '#f0f7ff': '#f0f7ff',
  '#fffaf0': '#fffaf0',
  '#fff0f5': '#fff0f5',
  '#222222': '#222222'
};

const themeKey = 'plannerTheme';

// =============== Utility ===================
function getMonthKey() {
  return currentDate.getFullYear() + '-' + (currentDate.getMonth() + 1);
}

function loadData() {
  return JSON.parse(localStorage.getItem(getMonthKey())) || {
    txns: [],
    goals: [],
    affirmation: '',
    savingsGoal: 0,
    investments: 0
  };
}

function saveData(data) {
  localStorage.setItem(getMonthKey(), JSON.stringify(data));
}

function formatCurrency(num) {
  return '₹' + num.toFixed(2);
}

// =============== Month Handling ===================
function updateMonthLabel() {
  monthLabel.textContent = currentDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric'
  });
  render();
}

prevMonthBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  updateMonthLabel();
});

nextMonthBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  updateMonthLabel();
});

// =============== Transactions ===================

txnForm.addEventListener('submit', e => {
  e.preventDefault();
  const data = loadData();
  const txn = {
    date: txnForm.txnDate.value,
    desc: txnForm.txnDesc.value,
    amount: parseFloat(txnForm.txnAmount.value),
    type: txnForm.txnType.value
  };
  data.txns.push(txn);
  saveData(data);
  txnForm.reset();
  render();
});

// =============== Render Function ===================
function render() {
  const data = loadData();

  // totals
  let income = 0, spent = 0, savings = 0, invest = 0;
  data.txns.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') spent += t.amount;
    else if (t.type === 'saving') savings += t.amount;
    else if (t.type === 'investment') invest += t.amount;
  });

  const savingsGoal = parseFloat(data.savingsGoal) || 0;
  const investments = parseFloat(data.investments) || 0;
  const remaining = income - spent - invest - savings;

  totalIncomeEl.textContent = formatCurrency(income);
  totalSpentEl.textContent = formatCurrency(spent);
  remainingBalanceEl.textContent = formatCurrency(remaining);

  // savings progress bar
  let progress = savingsGoal > 0 ? (savings / savingsGoal) * 100 : 0;
  progress = Math.min(progress, 100);
  savingsProgressBar.style.width = progress + '%';
  savingsProgressText.textContent = savingsGoal
    ? `${progress.toFixed(1)}% of ₹${savingsGoal} saved`
    : 'No savings goal set.';

  // list txns
  txnsList.innerHTML = '';
  data.txns.forEach((t, i) => {
    const el = document.createElement('div');
    el.className = 'txn-item';
    el.innerHTML = `
      <div>
        <strong>${t.desc}</strong><br>
        <span class="txn-meta">${t.date} • ${t.type}</span>
      </div>
      <div>${formatCurrency(t.amount)}</div>
    `;
    el.addEventListener('dblclick', () => {
      data.txns.splice(i, 1);
      saveData(data);
      render();
    });
    txnsList.appendChild(el);
  });

  // goals
  goalsList.innerHTML = '';
  data.goals.forEach((g, i) => {
    const el = document.createElement('div');
    el.className = 'goal-item';
    el.innerHTML = `<input type="checkbox" ${g.done ? 'checked' : ''}>
                    <span>${g.text}</span>`;
    el.querySelector('input').addEventListener('change', e => {
      data.goals[i].done = e.target.checked;
      saveData(data);
    });
    goalsList.appendChild(el);
  });

  // inputs
  savingsGoalInput.value = data.savingsGoal || '';
  investmentsInput.value = data.investments || '';
  affirmationEl.value = data.affirmation || '';

  renderCharts(income, spent, savings, invest);
}

// =============== Goals & Affirmation ===================
addGoalBtn.addEventListener('click', () => {
  const data = loadData();
  if (!newGoalInput.value.trim()) return;
  data.goals.push({ text: newGoalInput.value, done: false });
  saveData(data);
  newGoalInput.value = '';
  render();
});

affirmationEl.addEventListener('input', () => {
  const data = loadData();
  data.affirmation = affirmationEl.value;
  saveData(data);
});

savingsGoalInput.addEventListener('change', () => {
  const data = loadData();
  data.savingsGoal = parseFloat(savingsGoalInput.value) || 0;
  saveData(data);
  render();
});

investmentsInput.addEventListener('change', () => {
  const data = loadData();
  data.investments = parseFloat(investmentsInput.value) || 0;
  saveData(data);
  render();
});

// =============== Clear & Reset ===================
resetMonthBtn.addEventListener('click', () => {
  if (!confirm('Reset this month?')) return;
  localStorage.removeItem(getMonthKey());
  render();
});

clearAllBtn.addEventListener('click', () => {
  if (!confirm('Clear ALL data for all months?')) return;
  localStorage.clear();
  render();
});



// =============== Export / Import ===================
exportBtn.addEventListener('click', () => {
  const all = { };
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key !== themeKey) all[key] = JSON.parse(localStorage.getItem(key));
  }
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'notebook_planner_data.json';
  a.click();
});

importFile.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const data = JSON.parse(ev.target.result);
    for (const k in data) localStorage.setItem(k, JSON.stringify(data[k]));
    render();
  };
  reader.readAsText(file);
});

// =============== Charts ===================
function renderCharts(income, spent, saved, invest) {
  const ctxP = document.getElementById('pieChart').getContext('2d');
  const ctxB = document.getElementById('barChart').getContext('2d');

  const pieData = [income - spent - invest, spent, saved, invest];
  const pieColors = ['#2f9d72', '#d9534f', '#3b82f6', '#fbbf24'];

  if (pieChart) pieChart.destroy();
  pieChart = new Chart(ctxP, {
    type: 'pie',
    data: {
      labels: ['Remaining', 'Spent', 'Saved', 'Invested'],
      datasets: [{ data: pieData, backgroundColor: pieColors }]
    },
    options: { plugins: { legend: { display: false } } }
  });

  if (barChart) barChart.destroy();
  const weeks = ['W1', 'W2', 'W3', 'W4'];
  const weekSpent = [0, 0, 0, 0];
  const txns = loadData().txns.filter(t => t.type === 'expense');
  txns.forEach(t => {
    const day = new Date(t.date).getDate();
    const weekIndex = Math.min(3, Math.floor((day - 1) / 7));
    weekSpent[weekIndex] += t.amount;
  });

  barChart = new Chart(ctxB, {
    type: 'bar',
    data: {
      labels: weeks,
      datasets: [{ label: 'Spent', data: weekSpent, backgroundColor: '#d9534f' }]
    },
    options: { plugins: { legend: { display: false } } }
  });
}

// =============== Theme ===================
function applyTheme(t) {
  if (!t) {
    document.body.style.background = PRESET_BACKGROUNDS.default;
    document.documentElement.style.setProperty('--accent', '#6b4f35');
    return;
  }
  document.body.style.background = PRESET_BACKGROUNDS[t.bg] || t.bg || PRESET_BACKGROUNDS.default;
  if (t.accent) document.documentElement.style.setProperty('--accent', t.accent);
  localStorage.setItem(themeKey, JSON.stringify(t));
}

applyThemeBtn.addEventListener('click', () => {
  const bg = bgColorPicker.value;
  const accent = accentColor.value;
  applyTheme({ bg, accent });
});

resetThemeBtn.addEventListener('click', () => {
  localStorage.removeItem(themeKey);
  applyTheme();
});

window.addEventListener('load', () => {
  const savedTheme = JSON.parse(localStorage.getItem(themeKey));
  if (savedTheme) applyTheme(savedTheme);
  updateMonthLabel();
});
