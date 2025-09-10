document.addEventListener('DOMContentLoaded', () => {
	const form = document.getElementById('registerForm');
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const username = document.getElementById('regUsername').value.trim();
		const password = document.getElementById('regPassword').value;
		const confirm = document.getElementById('regConfirm').value;

		if (!username || !password || !confirm) {
			return showMessage('Please fill all fields');
		}
		if (password.length < 4) {
			return showMessage('Password must be at least 4 characters');
		}
		if (password !== confirm) {
			return showMessage('Passwords do not match');
		}

		const users = JSON.parse(localStorage.getItem('users') || '[]');
		if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
			return showMessage('Username already exists');
		}

		users.push({ username, password });
		localStorage.setItem('users', JSON.stringify(users));

		localStorage.setItem('justRegistered', '1');
		window.location.href = 'login.html';
	});
});

function showMessage(text) {
	const existing = document.querySelector('.message');
	if (existing) existing.remove();
	const msg = document.createElement('div');
	msg.className = 'message error';
	msg.textContent = text;
	document.querySelector('.login-card').prepend(msg);
	setTimeout(() => msg.remove(), 3000);
}
