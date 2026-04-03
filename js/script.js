// State aplikasi
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let myChart;

// Element DOM
const form = document.getElementById('transaction-form');
const list = document.getElementById('transaction-list');
const totalBalanceElement = document.getElementById('total-balance');

// Fungsi untuk menambah transaksi
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const transaction = {
        id: Date.now(),
        name: document.getElementById('item-name').value,
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value
    };

    transactions.push(transaction);
    updateLocalStorage();
    form.reset();
    init();
});

// Fungsi untuk menghapus transaksi
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

// Simpan ke LocalStorage (TC-2)
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Hitung total dan update UI
function updateValues() {
    const total = transactions.reduce((acc, item) => acc + item.amount, 0);
    totalBalanceElement.innerText = `$ ${total.toFixed(2)}`;
}

// Tampilkan daftar transaksi
function displayTransactions() {
    list.innerHTML = '';
    transactions.forEach(t => {
        const li = document.createElement('li');
        li.classList.add('transaction-item');
        li.innerHTML = `
            <div>
                <strong>${t.name}</strong> <br>
                <small class="text-muted">$${t.amount.toFixed(2)} - ${t.category}</small>
            </div>
            <button class="btn-delete" onclick="deleteTransaction(${t.id})">Delete</button>
        `;
        list.appendChild(li);
    });
}

// Grafik Chart.js
function updateChart() {
    const categories = ['Food', 'Transport', 'Fun'];
    const dataValues = categories.map(cat => {
        return transactions
            .filter(t => t.category === cat)
            .reduce((sum, t) => sum + t.amount, 0);
    });

    const ctx = document.getElementById('expenseChart').getContext('2d');

    if (myChart) {
        myChart.destroy(); // Hapus chart lama sebelum membuat yang baru
    }

    myChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                data: dataValues,
                backgroundColor: ['#2ecc71', '#3498db', '#e67e22']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Inisialisasi awal
function init() {
    displayTransactions();
    updateValues();
    updateChart();
}

init();