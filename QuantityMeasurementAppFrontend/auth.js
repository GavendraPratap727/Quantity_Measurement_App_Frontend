// ==================== Authentication ==================== //

// CONFIG - Change this if your backend runs on different port
const API_BASE_URL = 'http://localhost:5263';

// Switch between login and signup forms
function switchForm(event, formType) {
    event.preventDefault();
    
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    
    if (formType === 'login') {
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
    } else {
        signupForm.classList.add('active');
        loginForm.classList.remove('active');
    }
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('login-message');
    
    // Validation
    if (!email || !password) {
        showMessage(messageDiv, 'Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage(messageDiv, 'Please enter a valid email', 'error');
        return;
    }
    
    showMessage(messageDiv, 'Connecting...', '');
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        // Handle non-JSON responses (backend sometimes returns plain text)
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            data = { message: text };
        }
        
        if (response.ok && data.token) {
            localStorage.setItem('qma_auth_token', data.token);
            localStorage.setItem('qma_current_user', JSON.stringify({
                email: email,
                name: email.split('@')[0],
                isGuest: false
            }));
            
            showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 1000);
        } else {
            // Show proper error message from backend or default message
            const errorMsg = data.message || data.error || (response.status === 401 ? 'Invalid email or password' : 'Login failed');
            showMessage(messageDiv, errorMsg, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage(messageDiv, 'Cannot connect to server. Make sure backend is running on port 5263.', 'error');
    }
}

// Handle signup
async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const messageDiv = document.getElementById('signup-message');
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showMessage(messageDiv, 'Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage(messageDiv, 'Please enter a valid email', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage(messageDiv, 'Password must be at least 6 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match', 'error');
        return;
    }
    
    showMessage(messageDiv, 'Creating account...', '');
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password })
        });
        
        // Handle non-JSON responses
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            data = { message: text };
        }
        
        if (response.ok) {
            showMessage(messageDiv, 'Account created! Please login...', 'success');
            setTimeout(() => {
                switchForm({ preventDefault: () => {} }, 'login');
                document.getElementById('login-email').value = email;
                document.getElementById('login-password').value = '';
            }, 1500);
        } else {
            const errorMsg = data.message || data.error || (response.status === 400 ? 'Email already exists' : 'Failed to create account');
            showMessage(messageDiv, errorMsg, 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showMessage(messageDiv, 'Cannot connect to server. Make sure backend is running on port 5263.', 'error');
    }
}

// Login as guest
function loginAsGuest() {
    localStorage.setItem('qma_current_user', JSON.stringify({
        name: 'Guest User',
        isGuest: true
    }));
    window.location.href = 'dashboard.html';
}

// Get auth token
function getAuthToken() {
    return localStorage.getItem('qma_auth_token');
}

// Check if user is authenticated
function isAuthenticated() {
    const token = getAuthToken();
    const user = localStorage.getItem('qma_current_user');
    return token && user && !JSON.parse(user).isGuest;
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('qma_current_user');
        localStorage.removeItem('qma_auth_token');
        window.location.href = 'index.html';
    }
}

// Validate email
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Show message
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = type ? 'message ' + type : 'message';
    
    if (type === 'success') {
        setTimeout(() => {
            element.textContent = '';
            element.className = 'message';
        }, 3000);
    }
}

// Go to login
function goToLogin() {
    window.location.href = 'login.html';
}
