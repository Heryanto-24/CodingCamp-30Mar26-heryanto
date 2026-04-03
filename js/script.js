// ===== STATE =====
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['Food', 'Transport', 'Fun'];
let myChart;

// ===== DOM ELEMENTS =====
const form = document.getElementById('transaction-form');
const list = document.getElementById('transaction-list');
const totalBalanceEl = document.getElementById('total-balance');
const categorySelect = document.getElementById('category');
const sortSelect = document.getElementById('sort-select');
const themeToggle = document.getElementById('theme-toggle');
const newCategoryInput = document.getElementById('new-category');
const btnAddCategory = document.getElementById('btn-add-category');

// ===== THEME =====
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') { document.body.classList.add('dark'); themeToggle.textContent = 'Light Mode'; }
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ===== CUSTOM CATEGORY =====
function renderCategoryOptions() {
    categorySelect.innerHTML = '';
    categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat; opt.textContent = cat;
        categorySelect.appendChild(opt);
    });
}
btnAddCategory.addEventListener('click', () => {
    const val = newCategoryInput.value.trim();
    if (!val) return;
    if (categories.map(c => c.toLowerCase()).includes(val.toLowerCase())) { alert('Category already exists.'); return; }
    categories.push(val);
    localStorage.setItem('categories', JSON.stringify(categories));
    newCategoryInput.value = '';
    renderCategoryOptions(); init();
});

// ===== ADD TRANSACTION =====
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = { id: Date.now(), name: document.getElementById('item-name').value.trim(), amount: parseFloat(document.getElementById('amount').value), category: categorySelect.value };
    transactions.push(t);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    form.reset(); init();
});

// ===== DELETE =====
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    init();
}

// ===== SORT =====
function getSortedTransactions() {
    const sorted = [...transactions];
    const val = sortSelect.value;
    if (val === 'amount-asc') sorted.sort((a, b) => a.amount - b.amount);
    else if (val === 'amount-desc') sorted.sort((a, b) => b.amount - a.amount);
    else if (val === 'category') sorted.sort((a, b) => a.category.localeCompare(b.category));
    return sorted;
}
sortSelect.addEventListener('change', () => displayTransactions());

// ===== DISPLAY =====
function displayTransactions() {
    list.innerHTML = '';
    getSortedTransactions().forEach(t => {
        const li = document.createElement('li');
        li.classList.add('transaction-item');
        const info = document.createElement('div');
        info.innerHTML = '<strong>' + t.name + '</strong><br><small>' + t.amount.toFixed(2) + ' - ' + t.category + '</small>';
        const btn = document.createElement('button');
        btn.className = 'btn-delete'; btn.textContent = 'Delete';
        btn.onclick = () => deleteTransaction(t.id);
        li.appendChild(info); li.appendChild(btn); list.appendChild(li);
    });
}

// ===== BALANCE =====
function updateValues() {
    const total = transactions.reduce((acc, t) => acc + t.amount, 0);
    totalBalanceEl.innerText = '$ ' + total.toFixed(2);
}

// ===== CHART =====
function updateChart() {
    const dataValues = categories.map(cat => transactions.filter(t => t.category === cat).reduce((sum, t) => sum + t.amount, 0));
    const baseColors = ['#2ecc71','#3498db','#e67e22','#9b59b6','#e74c3c','#1abc9c','#f39c12'];
    const colors = categories.map((_, i) => baseColors[i % baseColors.length]);
    const ctx = document.getElementById('expenseChart').getContext('2d');
    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, { type: 'pie', data: { labels: categories, datasets: [{ data: dataValues, backgroundColor: colors }] }, options: { responsive: true, maintainAspectRatio: false } });
}

// ===== INIT =====
function init() { renderCategoryOptions(); displayTransactions(); updateValues(); updateChart(); }
init();
