// Login functionality with API integration
const API_BASE_URL = 'http://localhost:3000/api';

// Clear any existing tokens to avoid conflicts
localStorage.removeItem('token');
localStorage.removeItem('currentUser');

// Initialize login page
document.addEventListener('DOMContentLoaded', () => {
  // Show success toast if just registered
  if (localStorage.getItem('justRegistered') === '1') {
    showMessage('Registration successful. Please login.', 'success');
    localStorage.removeItem('justRegistered');
  }

  const loginForm = document.getElementById('loginForm');
  const forgotForm = document.getElementById('forgotForm');
  const toggleForgot = document.getElementById('toggleForgot');

  // Toggle forgot password form
  if (toggleForgot) {
    toggleForgot.addEventListener('click', (e) => {
    e.preventDefault();
      if (forgotForm.style.display === 'none') {
        forgotForm.style.display = 'block';
        loginForm.style.display = 'none';
      } else {
        forgotForm.style.display = 'none';
        loginForm.style.display = 'block';
      }
    });
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginUsername').value; // Using email for login
    const password = document.getElementById('loginPassword').value;
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Store token and user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
      
      // Redirect to main app
      window.location.href = 'index.html';
    } else {
        showMessage(data.message || 'Login failed!');
      }
    } catch (error) {
      console.error('Login error:', error);
      showMessage('Network error. Please try again.');
    }
  });

  // Forgot password form
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
      showMessage('Password reset feature not implemented yet. Please contact support.', 'error');
    });
  }
});

function showMessage(text, type = 'error') {
  const existing = document.querySelector('.message');
  if (existing) existing.remove();
  const msg = document.createElement('div');
  msg.className = `message ${type}`;
  msg.textContent = text;
  msg.style.cssText = `
    padding: 10px;
    margin: 10px 0;
    border-radius: 4px;
    text-align: center;
    ${type === 'success' ? 'background: #d4edda; color: #155724; border: 1px solid #c3e6cb;' : 'background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;'}
  `;
  document.querySelector('.login-card').prepend(msg);
  setTimeout(() => msg.remove(), 3000);
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}
