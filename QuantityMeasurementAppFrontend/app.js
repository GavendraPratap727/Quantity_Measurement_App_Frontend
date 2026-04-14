// ==================== Main App ==================== //

// Global API Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:5000/api', // Change this to your backend API URL
    timeout: 5000
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    console.log('QuantityMeasure App initialized');
    
    // Check if on login page
    if (document.body.classList.contains('auth-page') || document.getElementById('login-form')) {
        console.log('On authentication page');
    }
    
    // Check if on dashboard
    if (document.getElementById('dashboard-container')) {
        console.log('On dashboard');
    }
});

// API Helper Functions
const apiHelper = {
    // Make API request
    async request(method, endpoint, data = null) {
        try {
            const options = {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getAuthToken()}`
                }
            };
            
            if (data) {
                options.body = JSON.stringify(data);
            }
            
            const response = await fetch(`${API_CONFIG.baseURL}${endpoint}`, options);
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // GET request
    async get(endpoint) {
        return this.request('GET', endpoint);
    },
    
    // POST request
    async post(endpoint, data) {
        return this.request('POST', endpoint, data);
    },
    
    // PUT request
    async put(endpoint, data) {
        return this.request('PUT', endpoint, data);
    },
    
    // DELETE request
    async delete(endpoint) {
        return this.request('DELETE', endpoint);
    }
};

// Get authentication token
function getAuthToken() {
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    return currentUser ? currentUser.token : null;
}

// Set authentication token
function setAuthToken(token) {
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    if (currentUser) {
        currentUser.token = token;
        localStorage.setItem('qma_current_user', JSON.stringify(currentUser));
    }
}

// Clear authentication
function clearAuth() {
    localStorage.removeItem('qma_current_user');
    localStorage.removeItem('qma_history');
}

// Utility Functions
const utils = {
    // Validate email format
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    // Format number with specified decimal places
    formatNumber(number, decimals = 2) {
        return parseFloat(number).toFixed(decimals);
    },
    
    // Get current timestamp
    getCurrentTimestamp() {
        return new Date().toISOString();
    },
    
    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
};

// Export for use in other files
window.apiHelper = apiHelper;
window.utils = utils;
