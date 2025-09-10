// Login functionality with registered users + simple forgot-password
let users = [];

// Initialize login page
document.addEventListener('DOMContentLoaded', () => {
	// Load users from storage
	users = JSON.parse(localStorage.getItem('users') || '[]');

	// Show success toast if just registered
	if (localStorage.getItem('justRegistered') === '1') {
		showMessage('Registration successful. Please login.', 'success');
		localStorage.removeItem('justRegistered');
	}

	const form = document.getElementById('loginForm');
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const username = document.getElementById('username').value.trim();
		const password = document.getElementById('password').value;

		if (!username || !password) {
			showMessage('Please enter username and password');
			return;
		}

		const match = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
		if (match) {
			localStorage.setItem('currentUser', JSON.stringify({ username: match.username }));
			window.location.href = 'expense.html';
		} else {
			showMessage('Invalid credentials');
		}
	});

	// Forgot password UI toggle
	const toggleForgot = document.getElementById('toggleForgot');
	const forgotForm = document.getElementById('forgotForm');
	if (toggleForgot && forgotForm) {
		toggleForgot.addEventListener('click', (e) => {
			e.preventDefault();
			forgotForm.style.display = forgotForm.style.display === 'none' ? 'block' : 'none';
		});
		forgotForm.addEventListener('submit', (e) => {
			e.preventDefault();
			const fpUsername = document.getElementById('fpUsername').value.trim();
			const newPass = document.getElementById('fpNewPass').value;
			const confirm = document.getElementById('fpConfirm').value;

			if (!fpUsername || !newPass || !confirm) {
				showMessage('Please fill all reset fields');
				return;
			}
			if (newPass.length < 4) {
				showMessage('Password must be at least 4 characters');
				return;
			}
			if (newPass !== confirm) {
				showMessage('Passwords do not match');
				return;
			}

			const idx = users.findIndex(u => u.username.toLowerCase() === fpUsername.toLowerCase());
			if (idx === -1) {
				showMessage('User not found');
				return;
			}

			users[idx].password = newPass;
			localStorage.setItem('users', JSON.stringify(users));
			showMessage('Password updated. You can login now.', 'success');
			forgotForm.reset();
			forgotForm.style.display = 'none';
		});
	}
});

function showMessage(text, type = 'error') {
	const existing = document.querySelector('.message');
	if (existing) existing.remove();
	const msg = document.createElement('div');
	msg.className = `message ${type}`;
	msg.textContent = text;
	document.querySelector('.login-card').prepend(msg);
	setTimeout(() => msg.remove(), 3000);
}

function logout() {
	localStorage.removeItem('currentUser');
	window.location.href = 'login.html';
}
