// Enhanced Expense Tracker with Navigation and Features
let transactions = [];

// Get elements
const balance = document.getElementById("balance");
const money_plus = document.getElementById("money-plus");
const money_minus = document.getElementById("money-minus");
const list = document.getElementById("list");
const form = document.getElementById("form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const transactionType = document.getElementById("transactionType");
const category = document.getElementById("category");
const filterType = document.getElementById("filterType");
const filterDate = document.getElementById("filterDate");

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  loadTransactions();
  init();
  setupEventListeners();
  setupSettings();
});

function setupEventListeners() {
  // Form submission
  form.addEventListener("submit", handleFormSubmit);
  
  // Filter controls
  if (filterType) {
    filterType.addEventListener("change", filterTransactions);
  }
  if (filterDate) {
    filterDate.addEventListener("change", filterTransactions);
  }
  
  // Settings
  const currencySelect = document.getElementById("currency");
  const themeSelect = document.getElementById("theme");
  
  if (currencySelect) {
    currencySelect.addEventListener("change", updateCurrency);
  }
  if (themeSelect) {
    themeSelect.addEventListener("change", updateTheme);
  }
}

function handleFormSubmit(e) {
  e.preventDefault();

  if (text.value.trim() === "" || amount.value.trim() === "") {
    showMessage("Please enter description and amount", "error");
    return;
  }

  const amountValue = parseFloat(amount.value);
  if (isNaN(amountValue) || amountValue <= 0) {
    showMessage("Please enter a valid amount", "error");
    return;
  }

  const finalAmount = transactionType.value === "expense" ? -amountValue : amountValue;

  const transaction = {
    id: Date.now(),
    text: text.value,
    amount: finalAmount,
    category: category.value,
    date: new Date().toISOString(),
    type: transactionType.value
  };

  transactions.push(transaction);
  saveTransactions();
  addTransactionDOM(transaction);
  updateValues();

  // Reset form
  text.value = "";
  amount.value = "";
  transactionType.value = "expense";
  category.value = "general";
  
  showMessage("Transaction added successfully!", "success");
}

// Add transaction to list
function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? "-" : "+";
  const li = document.createElement("li");
  const currency = localStorage.getItem('currency') || '₹';

  li.classList.add(transaction.amount < 0 ? "minus" : "plus");

  const date = new Date(transaction.date).toLocaleDateString();
  const categoryText = transaction.category ? ` (${transaction.category})` : '';

  li.innerHTML = `
    <div class="transaction-info">
      <div class="transaction-main">
        <strong>${transaction.text}</strong>
        <span class="transaction-amount">${sign}${currency}${Math.abs(transaction.amount)}</span>
      </div>
      <div class="transaction-details">
        <small>${date}${categoryText}</small>
      </div>
    </div>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">×</button>
  `;

  list.appendChild(li);
}

// Update balance, income, expense
function updateValues() {
  const amounts = transactions.map(t => t.amount);
  const currency = localStorage.getItem('currency') || '₹';

  const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
  const income = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0).toFixed(2);
  const expense = (amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0) * -1).toFixed(2);

  balance.innerText = `${currency}${total}`;
  money_plus.innerText = `+${currency}${income}`;
  money_minus.innerText = `-${currency}${expense}`;
}

// Remove transaction
function removeTransaction(id) {
  if (confirm("Are you sure you want to delete this transaction?")) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveTransactions();
    init();
    showMessage("Transaction deleted successfully!", "success");
  }
}

// Filter transactions
function filterTransactions() {
  const filterTypeValue = filterType.value;
  const filterDateValue = filterDate.value;
  
  let filteredTransactions = [...transactions];
  
  // Filter by type
  if (filterTypeValue === "income") {
    filteredTransactions = filteredTransactions.filter(t => t.amount > 0);
  } else if (filterTypeValue === "expense") {
    filteredTransactions = filteredTransactions.filter(t => t.amount < 0);
  }
  
  // Filter by date
  if (filterDateValue) {
    const filterDateObj = new Date(filterDateValue);
    filteredTransactions = filteredTransactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.toDateString() === filterDateObj.toDateString();
    });
  }
  
  // Clear and rebuild list
  list.innerHTML = "";
  filteredTransactions.forEach(addTransactionDOM);
}

// Settings functions
function setupSettings() {
  const currency = localStorage.getItem('currency') || '₹';
  const theme = localStorage.getItem('theme') || 'light';
  
  if (document.getElementById("currency")) {
    document.getElementById("currency").value = currency;
  }
  if (document.getElementById("theme")) {
    document.getElementById("theme").value = theme;
  }
  
  // Apply current theme
  document.body.className = theme;
}

function updateCurrency() {
  const currency = document.getElementById("currency").value;
  localStorage.setItem('currency', currency);
  init(); // Refresh display with new currency
  showMessage("Currency updated!", "success");
}

function updateTheme() {
  const theme = document.getElementById("theme").value;
  localStorage.setItem('theme', theme);
  document.body.className = theme;
  showMessage("Theme updated!", "success");
}

// Data persistence
function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadTransactions() {
  const saved = localStorage.getItem('transactions');
  if (saved) {
    transactions = JSON.parse(saved);
  }
}

// Initialize display
function init() {
  list.innerHTML = "";
  transactions.forEach(addTransactionDOM);
  updateValues();
}

// Utility functions
function showMessage(text, type = 'info') {
  // Create a temporary message element
  const message = document.createElement('div');
  message.className = `message ${type}`;
  message.textContent = text;
  message.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    animation: slideInRight 0.3s ease;
  `;
  
  if (type === 'success') {
    message.style.background = 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)';
  } else if (type === 'error') {
    message.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)';
  } else {
    message.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  }
  
  document.body.appendChild(message);
  
  setTimeout(() => {
    message.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => message.remove(), 300);
  }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(100%);
    }
  }
  
  .transaction-info {
    flex: 1;
  }
  
  .transaction-main {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }
  
  .transaction-details {
    font-size: 0.8rem;
    color: #666;
  }
  
  .transaction-amount {
    font-weight: bold;
  }
`;
document.head.appendChild(style);
