// ======================================================
// همراه مالی من - مدیریت جامع وام، درآمد، هزینه و سرمایه
// ======================================================

const STORAGE_KEY = 'hamrah_mali_data_v1';

const INCOME_CATEGORIES = [
  '💼 حقوق و دستمزد',
  '🚀 پروژه و فریلنسری',
  '🏪 سود کسب‌وکار',
  '📈 سود سرمایه‌گذاری و سپرده',
  '🎁 هدیه و پاداش',
  '🏠 اجاره ملک',
  '➕ سایر درآمدها'
];

const EXPENSE_CATEGORIES = [
  '🛒 خوراک و سوپرمارکت',
  '🏠 مسکن و اجاره',
  '🏦 قسط وام و بدهی',
  '🚗 حمل‌ونقل و خودرو',
  '💡 قبوض و اینترنت',
  '🏥 درمان و سلامت',
  '👕 پوشاک و خرید',
  '🍽️ رستوران و تفریح',
  '📚 آموزش و توسعه فردی',
  '➖ سایر هزینه‌ها'
];

// گرفتن تاریخ شمسی امروز
function getTodayJalali() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now);
    const y = parts.find(p => p.type === 'year')?.value || '1405';
    const m = parts.find(p => p.type === 'month')?.value || '09';
    const d = parts.find(p => p.type === 'day')?.value || '05';
    return `${y}/${m}/${d}`;
  } catch (e) {
    return '1405/09/05';
  }
}

function getTodayJalaliDayNumber() {
  const today = getTodayJalali();
  const parts = today.split('/');
  return parseInt(parts[2] || '1', 10);
}

function getTodayJalaliReadable() {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  } catch (e) {
    return getTodayJalali();
  }
}

// داده‌های نمونه اولیه برای شروع راحت کاربر
function getDefaultData() {
  const today = getTodayJalali();
  return {
    settings: {
      currency: 'تومان',
      theme: 'dark',
      monthlyBudget: 25000000
    },
    transactions: [
      {
        id: 'tx_1',
        type: 'income',
        title: 'دریافت حقوق ماهانه',
        amount: 38000000,
        category: '💼 حقوق و دستمزد',
        date: today,
        note: 'واریز حقوق و مزایا'
      },
      {
        id: 'tx_2',
        type: 'income',
        title: 'پروژه طراحی و مشاوره',
        amount: 12000000,
        category: '🚀 پروژه و فریلنسری',
        date: today,
        note: 'تسویه پروژه'
      },
      {
        id: 'tx_3',
        type: 'expense',
        title: 'خرید ماهانه منزل و پروتئین',
        amount: 6400000,
        category: '🛒 خوراک و سوپرمارکت',
        date: today,
        note: 'فروشگاه زنجیره‌ای'
      },
      {
        id: 'tx_4',
        type: 'expense',
        title: 'قسط وام بانک ملت',
        amount: 4500000,
        category: '🏦 قسط وام و بدهی',
        date: today,
        note: 'قسط شماره ۸'
      }
    ],
    loans: [
      {
        id: 'ln_1',
        title: 'وام خرید کالا و تجهیزات',
        bank: 'بانک ملت',
        principal: 150000000,
        installmentAmount: 4500000,
        totalCount: 36,
        paidCount: 8,
        dueDay: 10,
        startDate: '1405/01/10'
      },
      {
        id: 'ln_2',
        title: 'وام قرض‌الحسنه ضروری',
        bank: 'بانک رسالت',
        principal: 50000000,
        installmentAmount: 2500000,
        totalCount: 20,
        paidCount: 12,
        dueDay: 25,
        startDate: '1404/09/25'
      }
    ],
    investments: [
      {
        id: 'inv_1',
        name: 'طلای ۱۸ عیار (آبشده / زینتی)',
        type: 'طلا و سکه',
        quantity: 25,
        unit: 'گرم',
        buyTotal: 95000000,
        currentTotal: 118000000,
        date: '1405/03/15'
      },
      {
        id: 'inv_2',
        name: 'صندوق درآمد ثابت بورس',
        type: 'بورس و صندوق',
        quantity: 1000,
        unit: 'واحد',
        buyTotal: 40000000,
        currentTotal: 46500000,
        date: '1405/05/01'
      },
      {
        id: 'inv_3',
        name: 'تتر (USDT)',
        type: 'ارز و کریپتو',
        quantity: 500,
        unit: 'دلار',
        buyTotal: 30000000,
        currentTotal: 34500000,
        date: '1405/06/20'
      }
    ],
    goals: [
      {
        id: 'gl_1',
        title: 'صندوق ذخیره اضطراری ۶ ماهه',
        target: 100000000,
        current: 45000000
      },
      {
        id: 'gl_2',
        title: 'ارتقای خودرو',
        target: 250000000,
        current: 90000000
      }
    ]
  };
}

let state = loadState();
let currentTxFilter = 'all';
let currentLoanFilter = 'all';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultData(),
      ...parsed
    };
  } catch (e) {
    return getDefaultData();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function formatNumber(n) {
  const num = Number(n) || 0;
  return num.toLocaleString('fa-IR');
}

function formatMoney(n) {
  return `${formatNumber(n)} ${state.settings.currency}`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

// Navigation
function switchTab(tabName) {
  document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Modals
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  const today = getTodayJalali();
  if (id === 'loanModal') {
    document.getElementById('loanStartDate').value = today;
  } else if (id === 'investModal') {
    document.getElementById('invDate').value = today;
  } else if (id === 'budgetModal') {
    document.getElementById('budgetInput').value = state.settings.monthlyBudget || 0;
  }
  modal.classList.add('open');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('open');
}

function openTxModal(type = 'income') {
  setTxFormType(type);
  document.getElementById('txDate').value = getTodayJalali();
  openModal('txModal');
}

function setTxFormType(type) {
  document.getElementById('txType').value = type;
  const btnInc = document.getElementById('typeBtnIncome');
  const btnExp = document.getElementById('typeBtnExpense');
  btnInc.classList.toggle('active', type === 'income');
  btnExp.classList.toggle('active', type === 'expense');

  document.getElementById('txModalTitle').textContent =
    type === 'income' ? '➕ ثبت درآمد جدید' : '➖ ثبت هزینه جدید';

  const select = document.getElementById('txCategory');
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  select.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

// ======================================================
// CRUD Operations: Transactions
// ======================================================
function saveTransaction(e) {
  e.preventDefault();
  const type = document.getElementById('txType').value;
  const title = document.getElementById('txTitle').value.trim();
  const amount = Number(document.getElementById('txAmount').value);
  const category = document.getElementById('txCategory').value;
  const date = document.getElementById('txDate').value.trim() || getTodayJalali();
  const note = document.getElementById('txNote').value.trim();

  if (!title || amount <= 0) return;

  state.transactions.unshift({
    id: 'tx_' + Date.now(),
    type,
    title,
    amount,
    category,
    date,
    note
  });

  document.getElementById('txForm').reset();
  closeModal('txModal');
  saveState();
  showToast(type === 'income' ? 'درآمد جدید ثبت شد ✅' : 'هزینه جدید ثبت شد ✅');
}

function deleteTransaction(id) {
  if (!confirm('آیا از حذف این تراکنش مطمئن هستید؟')) return;
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveState();
  showToast('تراکنش حذف شد');
}

function setTxFilter(filter, btnEl) {
  currentTxFilter = filter;
  btnEl.parentElement.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  renderTransactions();
}

// ======================================================
// CRUD Operations: Loans & Installments
// ======================================================
function saveLoan(e) {
  e.preventDefault();
  const title = document.getElementById('loanTitle').value.trim();
  const bank = document.getElementById('loanBank').value.trim();
  const principal = Number(document.getElementById('loanPrincipal').value);
  const installmentAmount = Number(document.getElementById('loanInstallmentAmount').value);
  const totalCount = Number(document.getElementById('loanTotalCount').value);
  const paidCount = Math.min(totalCount, Number(document.getElementById('loanPaidCount').value) || 0);
  const dueDay = Number(document.getElementById('loanDueDay').value) || 1;
  const startDate = document.getElementById('loanStartDate').value.trim() || getTodayJalali();

  state.loans.unshift({
    id: 'ln_' + Date.now(),
    title,
    bank,
    principal,
    installmentAmount,
    totalCount,
    paidCount,
    dueDay,
    startDate
  });

  document.getElementById('loanForm').reset();
  closeModal('loanModal');
  saveState();
  showToast('وام جدید با موفقیت ثبت شد 🏦');
}

function payLoanInstallment(loanId) {
  const loan = state.loans.find(l => l.id === loanId);
  if (!loan) return;
  if (loan.paidCount >= loan.totalCount) {
    showToast('این وام کاملاً تسویه شده است 🎉');
    return;
  }

  loan.paidCount += 1;

  // ثبت خودکار در لیست هزینه‌ها
  state.transactions.unshift({
    id: 'tx_' + Date.now(),
    type: 'expense',
    title: `قسط شماره ${loan.paidCount} - ${loan.title} (${loan.bank})`,
    amount: loan.installmentAmount,
    category: '🏦 قسط وام و بدهی',
    date: getTodayJalali(),
    note: `پرداخت قسط ${loan.paidCount} از ${loan.totalCount}`
  });

  saveState();
  showToast(`قسط شماره ${loan.paidCount} پرداخت و در هزینه‌ها ثبت شد ✅`);
}

function undoLoanInstallment(loanId) {
  const loan = state.loans.find(l => l.id === loanId);
  if (!loan || loan.paidCount <= 0) return;
  loan.paidCount -= 1;
  saveState();
  showToast('یک قسط به حالت پرداخت‌نشده برگشت');
}

function deleteLoan(loanId) {
  if (!confirm('آیا از حذف این وام مطمئن هستید؟')) return;
  state.loans = state.loans.filter(l => l.id !== loanId);
  saveState();
  showToast('وام حذف شد');
}

function setLoanFilter(filter, btnEl) {
  currentLoanFilter = filter;
  btnEl.parentElement.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  renderLoans();
}

// ======================================================
// CRUD Operations: Investments
// ======================================================
function saveInvestment(e) {
  e.preventDefault();
  const name = document.getElementById('invName').value.trim();
  const type = document.getElementById('invType').value;
  const quantity = Number(document.getElementById('invQuantity').value);
  const unit = document.getElementById('invUnit').value.trim();
  const buyTotal = Number(document.getElementById('invBuyTotal').value);
  const currentTotal = Number(document.getElementById('invCurrentTotal').value);
  const date = document.getElementById('invDate').value.trim() || getTodayJalali();

  state.investments.unshift({
    id: 'inv_' + Date.now(),
    name,
    type,
    quantity,
    unit,
    buyTotal,
    currentTotal,
    date
  });

  document.getElementById('investForm').reset();
  closeModal('investModal');
  saveState();
  showToast('سرمایه جدید در سبد دارایی ثبت شد 💎');
}

function updateInvestmentValue(invId) {
  const inv = state.investments.find(i => i.id === invId);
  if (!inv) return;
  const input = prompt(`ارزش کل روز «${inv.name}» را به ${state.settings.currency} وارد کنید:`, inv.currentTotal);
  if (input === null) return;
  const val = Number(input.replace(/,/g, ''));
  if (!isNaN(val) && val >= 0) {
    inv.currentTotal = val;
    saveState();
    showToast('ارزش روز دارایی بروزرسانی شد 📈');
  }
}

function deleteInvestment(invId) {
  if (!confirm('آیا از حذف این دارایی مطمئن هستید؟')) return;
  state.investments = state.investments.filter(i => i.id !== invId);
  saveState();
  showToast('دارایی حذف شد');
}

// ======================================================
// CRUD Operations: Goals & Budget
// ======================================================
function saveGoal(e) {
  e.preventDefault();
  const title = document.getElementById('goalTitle').value.trim();
  const target = Number(document.getElementById('goalTarget').value);
  const current = Number(document.getElementById('goalCurrent').value) || 0;

  state.goals.unshift({
    id: 'gl_' + Date.now(),
    title,
    target,
    current
  });

  document.getElementById('goalForm').reset();
  closeModal('goalModal');
  saveState();
  showToast('هدف مالی جدید ساخته شد 🎯');
}

function addGoalDeposit(goalId) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  const input = prompt(`مبلغ واریزی جدید به قلک «${g.title}» (${state.settings.currency}):`, '1000000');
  if (!input) return;
  const val = Number(input.replace(/,/g, ''));
  if (!isNaN(val) && val > 0) {
    g.current += val;
    saveState();
    showToast('مبلغ به پس‌انداز هدف اضافه شد 🎯');
  }
}

function deleteGoal(goalId) {
  if (!confirm('این هدف مالی حذف شود؟')) return;
  state.goals = state.goals.filter(x => x.id !== goalId);
  saveState();
}

function saveBudget(e) {
  e.preventDefault();
  const val = Number(document.getElementById('budgetInput').value) || 0;
  state.settings.monthlyBudget = val;
  closeModal('budgetModal');
  saveState();
  showToast('سقف بودجه ماهانه ذخیره شد');
}

// ======================================================
// Backup, Export & Settings
// ======================================================
function exportBackupJSON() {
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hamrah-mali-backup-${getTodayJalali().replace(/\//g, '-')}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('فایل پشتیبان دانلود شد 📥');
}

function importBackupJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (imported && Array.isArray(imported.transactions)) {
        state = imported;
        saveState();
        showToast('اطلاعات با موفقیت بازیابی شد ✅');
      } else {
        alert('فایل انتخاب شده معتبر نیست.');
      }
    } catch (err) {
      alert('خطا در خواندن فایل پشتیبان');
    }
  };
  reader.readAsText(file);
}

function exportTransactionsCSV() {
  const rows = [
    ['نوع', 'عنوان', 'مبلغ', 'واحد', 'دسته‌بندی', 'تاریخ', 'توضیحات']
  ];
  state.transactions.forEach(t => {
    rows.push([
      t.type === 'income' ? 'درآمد' : 'هزینه',
      t.title,
      t.amount,
      state.settings.currency,
      t.category,
      t.date,
      t.note || ''
    ]);
  });

  const csvContent = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions-${getTodayJalali().replace(/\//g, '-')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('فایل اکسل تراکنش‌ها دانلود شد 📊');
}

function resetAllData() {
  if (!confirm('هشدار: تمام وام‌ها، تراکنش‌ها و سرمایه‌ها پاک می‌شوند. آیا مطمئن هستید؟')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = {
    settings: state.settings,
    transactions: [],
    loans: [],
    investments: [],
    goals: []
  };
  saveState();
  showToast('تمام داده‌ها پاکسازی شد');
}

// ======================================================
// Rendering Functions
// ======================================================
function renderAll() {
  // Update Theme & Currency UI
  document.body.classList.toggle('light-mode', state.settings.theme === 'light');
  document.getElementById('themeToggle').textContent = state.settings.theme === 'light' ? '🌙' : '☀️';
  document.getElementById('currencyToggle').textContent = state.settings.currency;
  document.querySelectorAll('.currency-unit').forEach(el => {
    el.textContent = state.settings.currency;
  });

  document.getElementById('todayJalali').textContent = getTodayJalaliReadable();

  renderDashboard();
  renderLoans();
  renderTransactions();
  renderInvestments();
  renderGoals();
}

function renderDashboard() {
  const incomes = state.transactions.filter(t => t.type === 'income');
  const expenses = state.transactions.filter(t => t.type === 'expense');

  const totalIncome = incomes.reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = expenses.reduce((s, t) => s + Number(t.amount), 0);
  const cashBalance = totalIncome - totalExpense;

  // Loans calculation
  let totalRemainingDebt = 0;
  let monthlyInstallments = 0;
  let activeLoansCount = 0;

  state.loans.forEach(l => {
    const remainingCount = Math.max(0, l.totalCount - l.paidCount);
    const remAmount = remainingCount * l.installmentAmount;
    totalRemainingDebt += remAmount;
    if (remainingCount > 0) {
      activeLoansCount++;
      monthlyInstallments += Number(l.installmentAmount);
    }
  });

  // Investments calculation
  const totalInvestBuy = state.investments.reduce((s, i) => s + Number(i.buyTotal), 0);
  const totalInvestCurrent = state.investments.reduce((s, i) => s + Number(i.currentTotal), 0);
  const investProfit = totalInvestCurrent - totalInvestBuy;

  // Net worth = Cash Balance + Current Investments - Remaining Loan Debt
  const netWorth = cashBalance + totalInvestCurrent - totalRemainingDebt;

  document.getElementById('netWorthAmount').textContent = formatNumber(netWorth);
  document.getElementById('cashBalanceAmount').textContent = formatMoney(cashBalance);
  document.getElementById('monthlyInstallmentTotal').textContent = formatMoney(monthlyInstallments);

  const badge = document.getElementById('heroNetBadge');
  badge.textContent = netWorth >= 0 ? '✅ تراز مثبت' : '⚠️ بدهی بیشتر از دارایی';

  document.getElementById('totalIncomeCard').textContent = formatMoney(totalIncome);
  document.getElementById('incomeCountSub').textContent = `${formatNumber(incomes.length)} تراکنش درآمدی`;

  document.getElementById('totalExpenseCard').textContent = formatMoney(totalExpense);
  document.getElementById('expenseCountSub').textContent = `${formatNumber(expenses.length)} تراکنش هزینه`;

  document.getElementById('totalLoanDebtCard').textContent = formatMoney(totalRemainingDebt);
  document.getElementById('activeLoansSub').textContent = `${formatNumber(activeLoansCount)} وام در حال پرداخت`;

  document.getElementById('totalInvestCard').textContent = formatMoney(totalInvestCurrent);
  const profitSign = investProfit >= 0 ? '+' : '';
  document.getElementById('investProfitSub').textContent = `سود/زیان: ${profitSign}${formatMoney(investProfit)}`;

  // Due Installment Alert Banner
  const todayDay = getTodayJalaliDayNumber();
  const nearLoans = state.loans.filter(l => {
    const rem = l.totalCount - l.paidCount;
    if (rem <= 0) return false;
    const diff = l.dueDay - todayDay;
    return diff >= -2 && diff <= 5;
  });

  const alertContainer = document.getElementById('dueAlertContainer');
  if (nearLoans.length > 0) {
    const l = nearLoans[0];
    alertContainer.innerHTML = `
      <div class="alert-card">
        <div class="alert-info">
          <h4>🔔 یادآور سررسید قسط وام</h4>
          <p>موعد قسط «${l.title}» (${l.bank}) روز <strong>${formatNumber(l.dueDay)} ماه</strong> به مبلغ <strong>${formatMoney(l.installmentAmount)}</strong> است.</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="switchTab('loans')">پرداخت قسط</button>
      </div>
    `;
  } else {
    alertContainer.innerHTML = '';
  }

  // Expense Category Chart
  const catTotals = {};
  expenses.forEach(e => {
    catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.amount);
  });

  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const chartEl = document.getElementById('expenseCategoryChart');

  if (sortedCats.length === 0) {
    chartEl.innerHTML = `<div class="empty-state" style="padding:12px;">هنوز هزینه‌ای ثبت نشده است</div>`;
  } else {
    const colors = ['#ef4444', '#f59e0b', '#6366f1', '#06b6d4', '#10b981', '#a855f7'];
    chartEl.innerHTML = sortedCats.map(([cat, amt], idx) => {
      const pct = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
      const color = colors[idx % colors.length];
      return `
        <div class="cat-row">
          <div class="cat-row-head">
            <span>${cat}</span>
            <strong>${formatMoney(amt)} (${formatNumber(pct)}٪)</strong>
          </div>
          <div class="cat-bar-bg">
            <div class="cat-bar-fill" style="width:${pct}%;background:${color};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Recent Transactions (top 5)
  const recentEl = document.getElementById('recentTransactionsList');
  const recent = state.transactions.slice(0, 5);
  if (recent.length === 0) {
    recentEl.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div>تراکنشی ثبت نشده است</div>`;
  } else {
    recentEl.innerHTML = recent.map(t => renderTxItemHTML(t)).join('');
  }
}

function renderTxItemHTML(t) {
  const isInc = t.type === 'income';
  return `
    <div class="tx-item">
      <div class="tx-right">
        <div class="tx-icon ${isInc ? 'income' : 'expense'}">${isInc ? '↓' : '↑'}</div>
        <div class="tx-details">
          <h4>${t.title}</h4>
          <div class="tx-meta">
            <span>${t.category}</span>
            <span>•</span>
            <span>${t.date}</span>
            ${t.note ? `<span>• ${t.note}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="tx-left">
        <span class="tx-amount ${isInc ? 'income' : 'expense'}">
          ${isInc ? '+' : '-'}${formatMoney(t.amount)}
        </span>
        <button class="delete-btn" title="حذف" onclick="deleteTransaction('${t.id}')">🗑️</button>
      </div>
    </div>
  `;
}

function renderTransactions() {
  const query = (document.getElementById('txSearchInput')?.value || '').trim().toLowerCase();
  const list = state.transactions.filter(t => {
    if (currentTxFilter !== 'all' && t.type !== currentTxFilter) return false;
    if (query) {
      const hay = `${t.title} ${t.category} ${t.note || ''}`.toLowerCase();
      return hay.includes(query);
    }
    return true;
  });

  // Budget bar calculation
  const totalExpense = state.transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0);
  const budget = Number(state.settings.monthlyBudget) || 0;
  document.getElementById('budgetSpentLabel').textContent = `هزینه شده: ${formatMoney(totalExpense)}`;
  document.getElementById('budgetLimitLabel').textContent =
    budget > 0 ? `سقف بودجه: ${formatMoney(budget)}` : 'سقف: تعیین نشده';

  const pct = budget > 0 ? Math.min(100, Math.round((totalExpense / budget) * 100)) : 0;
  const bar = document.getElementById('budgetProgressBar');
  bar.style.width = `${pct}%`;
  bar.style.background = pct >= 90 ? 'var(--danger)' : pct >= 75 ? 'var(--warning)' : 'var(--success)';

  const container = document.getElementById('allTransactionsList');
  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">💳</div>تراکنشی مطابق فیلتر یافت نشد</div>`;
  } else {
    container.innerHTML = list.map(t => renderTxItemHTML(t)).join('');
  }
}

function renderLoans() {
  let totalPrincipal = 0;
  let totalPaid = 0;
  let totalRemaining = 0;
  let monthlySum = 0;

  state.loans.forEach(l => {
    totalPrincipal += Number(l.principal);
    const paidAmt = l.paidCount * l.installmentAmount;
    const remCount = Math.max(0, l.totalCount - l.paidCount);
    const remAmt = remCount * l.installmentAmount;
    totalPaid += paidAmt;
    totalRemaining += remAmt;
    if (remCount > 0) monthlySum += Number(l.installmentAmount);
  });

  document.getElementById('loansTabRemainingDebt').textContent = formatMoney(totalRemaining);
  document.getElementById('loansTabTotalAmount').textContent = formatMoney(totalPrincipal);
  document.getElementById('loansTabPaidAmount').textContent = formatMoney(totalPaid);
  document.getElementById('loansTabMonthlySum').textContent = formatMoney(monthlySum);

  const filtered = state.loans.filter(l => {
    const isCompleted = l.paidCount >= l.totalCount;
    if (currentLoanFilter === 'active') return !isCompleted;
    if (currentLoanFilter === 'completed') return isCompleted;
    return true;
  });

  const container = document.getElementById('loansListContainer');
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">🏦</div>وامی در این بخش وجود ندارد</div>`;
    return;
  }

  container.innerHTML = filtered.map(l => {
    const remCount = Math.max(0, l.totalCount - l.paidCount);
    const remAmount = remCount * l.installmentAmount;
    const paidAmount = l.paidCount * l.installmentAmount;
    const pct = l.totalCount > 0 ? Math.min(100, Math.round((l.paidCount / l.totalCount) * 100)) : 0;
    const isCompleted = remCount === 0;

    return `
      <div class="loan-card">
        <div class="loan-header">
          <div class="loan-title-group">
            <h3>${l.title}</h3>
            <span class="loan-bank">🏦 ${l.bank} • شروع: ${l.startDate}</span>
          </div>
          <span class="badge ${isCompleted ? 'completed' : 'active'}">
            ${isCompleted ? '🎉 تسویه شده' : `${formatNumber(remCount)} قسط مانده`}
          </span>
        </div>

        <div class="loan-metrics">
          <div class="metric-box">
            <span>مبلغ هر قسط</span>
            <strong>${formatMoney(l.installmentAmount)}</strong>
          </div>
          <div class="metric-box">
            <span>پرداخت‌شده</span>
            <strong style="color:var(--success);">${formatMoney(paidAmount)}</strong>
          </div>
          <div class="metric-box">
            <span>مانده بدهی</span>
            <strong style="color:var(--warning);">${formatMoney(remAmount)}</strong>
          </div>
        </div>

        <div class="progress-wrap">
          <div class="progress-labels">
            <span>پیشرفت اقساط: ${formatNumber(l.paidCount)} از ${formatNumber(l.totalCount)} قسط</span>
            <strong>${formatNumber(pct)}٪</strong>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${isCompleted ? 'success' : ''}" style="width:${pct}%;"></div>
          </div>
        </div>

        <div class="loan-footer">
          <span class="due-tag">📅 سررسید: روز <strong>${formatNumber(l.dueDay)}</strong> هر ماه</span>
          <div class="btn-group">
            ${!isCompleted ? `
              <button class="btn btn-success btn-sm" onclick="payLoanInstallment('${l.id}')">
                ✓ ثبت پرداخت قسط
              </button>
            ` : ''}
            ${l.paidCount > 0 ? `
              <button class="btn btn-outline btn-sm" title="برگشت یک قسط" onclick="undoLoanInstallment('${l.id}')">↩</button>
            ` : ''}
            <button class="btn btn-danger btn-sm" title="حذف وام" onclick="deleteLoan('${l.id}')">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderInvestments() {
  const totalBuy = state.investments.reduce((s, i) => s + Number(i.buyTotal), 0);
  const totalCurrent = state.investments.reduce((s, i) => s + Number(i.currentTotal), 0);
  const diff = totalCurrent - totalBuy;
  const pctTotal = totalBuy > 0 ? ((diff / totalBuy) * 100).toFixed(1) : 0;

  document.getElementById('investTabCurrentValue').textContent = formatMoney(totalCurrent);
  document.getElementById('investTabBuyValue').textContent = formatMoney(totalBuy);

  const plEl = document.getElementById('investTabProfitLoss');
  plEl.textContent = `${diff >= 0 ? '+' : ''}${formatMoney(diff)} (${diff >= 0 ? '+' : ''}${pctTotal}٪)`;
  plEl.style.color = diff >= 0 ? 'var(--success)' : 'var(--danger)';

  // Asset Allocation by Type
  const byType = {};
  state.investments.forEach(i => {
    byType[i.type] = (byType[i.type] || 0) + Number(i.currentTotal);
  });

  const allocEl = document.getElementById('assetAllocationBars');
  const entries = Object.entries(byType).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    allocEl.innerHTML = `<div class="empty-state" style="padding:10px;">هنوز دارایی ثبت نشده است</div>`;
  } else {
    const colors = ['#06b6d4', '#10b981', '#f59e0b', '#6366f1', '#a855f7'];
    allocEl.innerHTML = entries.map(([type, val], idx) => {
      const pct = totalCurrent > 0 ? Math.round((val / totalCurrent) * 100) : 0;
      return `
        <div class="cat-row">
          <div class="cat-row-head">
            <span>${type}</span>
            <strong>${formatMoney(val)} (${formatNumber(pct)}٪)</strong>
          </div>
          <div class="cat-bar-bg">
            <div class="cat-bar-fill" style="width:${pct}%;background:${colors[idx % colors.length]};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Investments Cards List
  const listEl = document.getElementById('investmentsListContainer');
  if (state.investments.length === 0) {
    listEl.innerHTML = `<div class="empty-state"><div class="empty-icon">💎</div>سبد سرمایه‌گذاری شما خالی است</div>`;
    return;
  }

  listEl.innerHTML = state.investments.map(inv => {
    const profit = inv.currentTotal - inv.buyTotal;
    const profitPct = inv.buyTotal > 0 ? ((profit / inv.buyTotal) * 100).toFixed(1) : 0;
    const isProfit = profit >= 0;

    return `
      <div class="loan-card">
        <div class="loan-header">
          <div class="loan-title-group">
            <h3>${inv.name}</h3>
            <span class="loan-bank">${inv.type} • مقدار: <strong>${formatNumber(inv.quantity)} ${inv.unit}</strong></span>
          </div>
          <span class="badge ${isProfit ? 'profit' : 'loss'}">
            ${isProfit ? '▲' : '▼'} ${isProfit ? '+' : ''}${profitPct}٪
          </span>
        </div>

        <div class="loan-metrics">
          <div class="metric-box">
            <span>مبلغ خرید</span>
            <strong>${formatMoney(inv.buyTotal)}</strong>
          </div>
          <div class="metric-box">
            <span>ارزش روز</span>
            <strong style="color:var(--info);">${formatMoney(inv.currentTotal)}</strong>
          </div>
          <div class="metric-box">
            <span>سود / زیان</span>
            <strong style="color:${isProfit ? 'var(--success)' : 'var(--danger)'};">
              ${isProfit ? '+' : ''}${formatMoney(profit)}
            </strong>
          </div>
        </div>

        <div class="loan-footer">
          <span class="due-tag">📅 تاریخ خرید: ${inv.date}</span>
          <div class="btn-group">
            <button class="btn btn-primary btn-sm" onclick="updateInvestmentValue('${inv.id}')">
              ✏️ بروزرسانی قیمت روز
            </button>
            <button class="btn btn-danger btn-sm" onclick="deleteInvestment('${inv.id}')">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderGoals() {
  const container = document.getElementById('goalsListContainer');
  if (!state.goals || state.goals.length === 0) {
    container.innerHTML = `<div class="card empty-state">هنوز هدف مالی تعریف نکرده‌اید</div>`;
    return;
  }

  container.innerHTML = state.goals.map(g => {
    const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
    const rem = Math.max(0, g.target - g.current);
    return `
      <div class="loan-card">
        <div class="loan-header">
          <div class="loan-title-group">
            <h3>🎯 ${g.title}</h3>
            <span class="loan-bank">مانده تا هدف: ${formatMoney(rem)}</span>
          </div>
          <span class="badge ${pct >= 100 ? 'completed' : 'active'}">${formatNumber(pct)}٪</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-labels">
            <span>پس‌انداز: ${formatMoney(g.current)}</span>
            <span>هدف: ${formatMoney(g.target)}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${pct >= 100 ? 'success' : ''}" style="width:${pct}%;"></div>
          </div>
        </div>
        <div class="loan-footer">
          <button class="btn btn-success btn-sm" onclick="addGoalDeposit('${g.id}')">+ افزایش پس‌انداز</button>
          <button class="btn btn-danger btn-sm" onclick="deleteGoal('${g.id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

// ======================================================
// Initialization & PWA Support
// ======================================================
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('installAppBtn');
  if (btn) btn.style.display = 'flex';
});

document.addEventListener('DOMContentLoaded', () => {
  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', () => {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState();
  });

  // Currency toggle
  document.getElementById('currencyToggle').addEventListener('click', () => {
    state.settings.currency = state.settings.currency === 'تومان' ? 'ریال' : 'تومان';
    saveState();
    showToast(`واحد پول به «${state.settings.currency}» تغییر کرد`);
  });

  // Install button
  document.getElementById('installAppBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    document.getElementById('installAppBtn').style.display = 'none';
  });

  // Close modal when clicking backdrop
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  });

  // Register Service Worker for offline android use
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  setTxFormType('income');
  renderAll();
});
