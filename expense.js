// Enhanced Expense Tracker with API Integration
let transactions = [];
const API_BASE_URL = 'http://localhost:3000/api';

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
  if (form) {
  form.addEventListener("submit", handleFormSubmit);
  }
  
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

async function handleFormSubmit(e) {
  e.preventDefault();

  if (!text.value.trim() || !amount.value) {
    alert('Please fill in all fields');
    return;
  }

  const transaction = {
    text: text.value.trim(),
    amount: parseFloat(amount.value),
    type: transactionType.value,
    category: category.value || 'general'
  };

  try {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(transaction)
    });

    if (response.ok) {
      // Clear form
      text.value = '';
      amount.value = '';
      transactionType.value = 'expense';
      category.value = 'general';
      
      // Reload transactions
      await loadTransactions();
    } else {
      const error = await response.json();
      alert(error.message || 'Failed to add transaction');
    }
  } catch (error) {
    console.error('Error adding transaction:', error);
    alert('Network error. Please try again.');
  }
}

async function loadTransactions() {
  try {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.ok) {
      transactions = await response.json();
      updateDisplay();
    } else {
      console.error('Failed to load transactions');
    }
  } catch (error) {
    console.error('Error loading transactions:', error);
  }
}

async function loadSummary() {
  try {
    const response = await fetch(`${API_BASE_URL}/transactions/summary`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.ok) {
      const summary = await response.json();
      updateSummary(summary);
    }
  } catch (error) {
    console.error('Error loading summary:', error);
  }
}

function updateSummary(summary) {
  if (balance) balance.textContent = formatMoney(summary.balance);
  if (money_plus) money_plus.textContent = `+${formatMoney(summary.income)}`;
  if (money_minus) money_minus.textContent = `-${formatMoney(summary.expense)}`;
}

function updateDisplay() {
  displayTransactions();
  loadSummary();
}

function displayTransactions() {
  if (!list) return;
  
  list.innerHTML = '';
  
  if (transactions.length === 0) {
    list.innerHTML = '<li class="no-transactions">No transactions yet</li>';
    return;
  }

  transactions.forEach(transaction => {
    const li = document.createElement('li');
    li.className = `transaction-item ${transaction.type}`;
    
    const sign = transaction.type === 'income' ? '+' : '-';
    const amountClass = transaction.type === 'income' ? 'money-plus' : 'money-minus';

  li.innerHTML = `
      <div class="transaction-content">
        <span class="transaction-text">${transaction.text}</span>
        <span class="transaction-category">${transaction.category}</span>
        <span class="transaction-date">${formatDate(transaction.date)}</span>
        <span class="${amountClass}">${sign}${formatMoney(transaction.amount)}</span>
      </div>
      <div class="transaction-actions">
        <button class="btn-edit" onclick="editTransaction('${transaction._id}')">✏️</button>
        <button class="btn-delete" onclick="deleteTransaction('${transaction._id}')">🗑️</button>
      </div>
  `;

  list.appendChild(li);
  });
}

async function deleteTransaction(id) {
  if (!confirm('Are you sure you want to delete this transaction?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.ok) {
      await loadTransactions();
    } else {
      const error = await response.json();
      alert(error.message || 'Failed to delete transaction');
    }
  } catch (error) {
    console.error('Error deleting transaction:', error);
    alert('Network error. Please try again.');
  }
}

function editTransaction(id) {
  const transaction = transactions.find(t => t._id === id);
  if (!transaction) return;

  // Fill form with transaction data
  text.value = transaction.text;
  amount.value = transaction.amount;
  transactionType.value = transaction.type;
  category.value = transaction.category;

  // Scroll to form
  document.getElementById('add').scrollIntoView({ behavior: 'smooth' });
  
  // Store transaction ID for update
  form.dataset.editingId = id;
}

async function filterTransactions() {
  const type = filterType ? filterType.value : 'all';
  const date = filterDate ? filterDate.value : '';
  
  let filteredTransactions = [...transactions];
  
  if (type !== 'all') {
    filteredTransactions = filteredTransactions.filter(t => t.type === type);
  }
  
  if (date) {
    const filterDateObj = new Date(date);
    filteredTransactions = filteredTransactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.toDateString() === filterDateObj.toDateString();
    });
  }
  
  // Display filtered transactions
  if (!list) return;
  
  list.innerHTML = '';
  
  if (filteredTransactions.length === 0) {
    list.innerHTML = '<li class="no-transactions">No transactions found</li>';
    return;
  }

  filteredTransactions.forEach(transaction => {
    const li = document.createElement('li');
    li.className = `transaction-item ${transaction.type}`;
    
    const sign = transaction.type === 'income' ? '+' : '-';
    const amountClass = transaction.type === 'income' ? 'money-plus' : 'money-minus';
    
    li.innerHTML = `
      <div class="transaction-content">
        <span class="transaction-text">${transaction.text}</span>
        <span class="transaction-category">${transaction.category}</span>
        <span class="transaction-date">${formatDate(transaction.date)}</span>
        <span class="${amountClass}">${sign}${formatMoney(transaction.amount)}</span>
      </div>
      <div class="transaction-actions">
        <button class="btn-edit" onclick="editTransaction('${transaction._id}')">✏️</button>
        <button class="btn-delete" onclick="deleteTransaction('${transaction._id}')">🗑️</button>
      </div>
    `;
    
    list.appendChild(li);
  });
}

function init() {
  // Initialize with default values
  if (transactionType) transactionType.value = 'expense';
  if (category) category.value = 'general';
}

function setupSettings() {
  // Load saved settings
  const currency = localStorage.getItem('currency') || '₹';
  const theme = localStorage.getItem('theme') || 'light';
  
  if (document.getElementById('currency')) {
    document.getElementById('currency').value = currency;
  }
  if (document.getElementById('theme')) {
    document.getElementById('theme').value = theme;
  }
  
  // Apply theme
  document.body.className = theme;
}

function updateCurrency() {
  const currency = document.getElementById('currency').value;
  localStorage.setItem('currency', currency);
  updateDisplay();
}

function updateTheme() {
  const theme = document.getElementById('theme').value;
  localStorage.setItem('theme', theme);
  document.body.className = theme;
}

function formatMoney(amount) {
  const currency = localStorage.getItem('currency') || '₹';
  return `${currency}${Math.abs(amount).toFixed(2)}`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString();
}

// Debug function to check transactions
function debugTransactions() {
  console.log('Current transactions:', transactions);
  console.log('Transactions length:', transactions.length);
  console.log('Token exists:', !!localStorage.getItem('token'));
  return transactions.length;
}

// Test function to add sample data
function addSampleTransaction() {
  const sampleTransaction = {
    text: 'Sample Transaction',
    amount: 100,
    type: 'expense',
    category: 'general',
    date: new Date()
  };
  transactions.push(sampleTransaction);
  console.log('Added sample transaction. Total:', transactions.length);
  updateDisplay();
}


// Complete transaction history download function
async function downloadCompleteHistory() {
  console.log('Downloading complete transaction history...');
  
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login first to download history');
      return;
    }

    // Load all transactions
    console.log('Loading all transactions...');
    await loadTransactions();
    console.log('Total transactions found:', transactions.length);

    if (transactions.length === 0) {
      alert('No transaction history found to download.');
      return;
    }

    // Create detailed CSV content
    let csvContent = 'S.No,Date,Time,Description,Amount,Type,Category,Status\n';
    
    transactions.forEach((t, index) => {
      const date = new Date(t.date);
      const dateStr = date.toISOString().split('T')[0];
      const timeStr = date.toTimeString().split(' ')[0];
      const description = `"${(t.text || '').replace(/"/g, '""')}"`;
      const amount = t.amount || 0;
      const type = t.type || 'expense';
      const category = t.category || 'general';
      const status = 'Completed';
      
      csvContent += `${index + 1},${dateStr},${timeStr},${description},${amount},${type},${category},${status}\n`;
    });

    // Add summary at the end
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0);
    const balance = totalIncome - totalExpense;
    
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Transactions,${transactions.length}\n`;
    csvContent += `Total Income,${totalIncome}\n`;
    csvContent += `Total Expense,${totalExpense}\n`;
    csvContent += `Balance,${balance}\n`;
    csvContent += `Export Date,${new Date().toISOString().split('T')[0]}\n`;

    // Create and download file
    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `complete-transaction-history-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    
    alert(`Complete transaction history downloaded! (${transactions.length} transactions)`);
    
  } catch (error) {
    console.error('History download error:', error);
    alert('Error downloading history: ' + error.message);
  }
}


// Global functions for testing
window.debugTransactions = debugTransactions;
window.addSampleTransaction = addSampleTransaction;
window.downloadCompleteHistory = downloadCompleteHistory;

// Export function for CSV download - Uses Complete History
async function exportData() {
  console.log('Export button clicked!');
  // Use the complete history download function
  await downloadCompleteHistory();
}

// Helper function to show messages
function showMessage(text, type = 'error') {
  const existing = document.querySelector('.message');
  if (existing) existing.remove();
  
  const msg = document.createElement('div');
  msg.className = `message ${type}`;
  msg.textContent = text;
  msg.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 5px;
    color: white;
    font-weight: bold;
    z-index: 1000;
    ${type === 'success' ? 'background: #4CAF50;' : 'background: #f44336;'}
  `;
  
  document.body.appendChild(msg);
  setTimeout(() => {
    if (msg.parentNode) {
      msg.parentNode.removeChild(msg);
    }
  }, 3000);
}

// Clear all data function
async function clearData() {
  if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.ok) {
      await loadTransactions();
    } else {
      const error = await response.json();
      alert(error.message || 'Failed to clear data');
    }
  } catch (error) {
    console.error('Error clearing data:', error);
    alert('Network error. Please try again.');
  }
}