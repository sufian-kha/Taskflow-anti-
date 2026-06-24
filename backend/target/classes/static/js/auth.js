document.addEventListener('DOMContentLoaded', () => {
    // If already authenticated, redirect to dashboard
    if (API.isAuthenticated()) {
        window.location.href = 'dashboard.html';
        return;
    }

    const loginFormContainer = document.getElementById('loginFormContainer');
    const signupFormContainer = document.getElementById('signupFormContainer');
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');
    
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginError = document.getElementById('loginError');
    const signupError = document.getElementById('signupError');

    // Toggle Forms
    showSignupBtn.addEventListener('click', () => {
        loginFormContainer.classList.add('hidden');
        signupFormContainer.classList.remove('hidden');
        loginError.textContent = '';
    });

    showLoginBtn.addEventListener('click', () => {
        signupFormContainer.classList.add('hidden');
        loginFormContainer.classList.remove('hidden');
        signupError.textContent = '';
    });

    // Handle Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        loginError.textContent = '';
        
        try {
            const data = await API.post('/api/auth/login', { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('userId', data.id);
            localStorage.setItem('name', data.name);
            localStorage.setItem('role', data.role);
            
            window.location.href = 'dashboard.html';
        } catch (error) {
            loginError.textContent = error.message || 'Login failed. Please check your credentials.';
        }
    });

    // Handle Signup
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        
        signupError.textContent = '';
        
        try {
            await API.post('/api/auth/register', { name, email, password });
            // Auto login after successful registration could be implemented here
            // For now, switch to login form
            alert('Registration successful! Please login.');
            showLoginBtn.click();
        } catch (error) {
            signupError.textContent = error.message || 'Registration failed. Please try again.';
        }
    });
});
