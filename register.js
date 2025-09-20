// Registration functionality with API integration
const API_BASE_URL = 'http://localhost:3000/api';

// Clear any existing tokens to avoid conflicts
localStorage.removeItem('token');
localStorage.removeItem('currentUser');

// Initialize registration page
document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const usernameField = document.getElementById('regUsername');
      const emailField = document.getElementById('regEmail');
      const passwordField = document.getElementById('regPassword');
      const confirmPasswordField = document.getElementById('regConfirmPassword');
      
      if (!usernameField || !emailField || !passwordField || !confirmPasswordField) {
        showMessage('Form fields not found. Please refresh the page and try again.');
        return;
      }
      
      const username = usernameField.value;
      const email = emailField.value;
      const password = passwordField.value;
      const confirmPassword = confirmPasswordField.value;
      
      if (password !== confirmPassword) {
        showMessage('Passwords do not match!');
        return;
      }
      
      if (password.length < 6) {
        showMessage('Password must be at least 6 characters long!');
        return;
      }
      
      try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok) {
          showMessage('Registration successful! Please login.', 'success');
          
          // Redirect to login page after 2 seconds
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 2000);
        } else {
          showMessage(data.message || 'Registration failed!');
        }
      } catch (error) {
        console.error('Registration error:', error);
        showMessage('Network error. Please try again.');
      }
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
  
  const card = document.querySelector('.login-card');
  if (card) {
    card.insertBefore(msg, card.firstChild);
    setTimeout(() => msg.remove(), 5000);
  }
}

function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  const toggle = field.nextElementSibling;
  
  if (field.type === 'password') {
    field.type = 'text';
    toggle.textContent = '🙈';
  } else {
    field.type = 'password';
    toggle.textContent = '👁️';
  }
}