// ==================== Dashboard Operations ==================== //

// API Configuration
const API_BASE_URL = 'http://localhost:5263';

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeDashboard();
    loadHistory();
});

// Get auth token
function getAuthToken() {
    return localStorage.getItem('qma_auth_token');
}

// Make authenticated API request (guest allowed for operations)
async function apiRequest(endpoint, options = {}, allowGuest = false) {
    const token = getAuthToken();
    
    // For operations, allow guest mode (no token required)
    if (!token && !allowGuest) {
        throw new Error('Not authenticated');
    }
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    // Only add auth header if token exists
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: headers
    });
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
    }
    
    return response.json();
}

// Check if user is authenticated
function checkAuthentication() {
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Update user info display
    const userInfoElement = document.getElementById('user-info');
    if (userInfoElement) {
        userInfoElement.textContent = currentUser.isGuest ? 
            'Guest User' : 
            `${currentUser.name}`;
    }
    
    // Handle history menu for guests
    const historyMenu = document.getElementById('history-menu');
    if (currentUser.isGuest && historyMenu) {
        historyMenu.style.opacity = '0.5';
        historyMenu.style.cursor = 'not-allowed';
        historyMenu.onclick = function(e) {
            e.preventDefault();
            alert('Please log in to access history');
            return false;
        };
    }
    
    // Show guest warning
    const guestWarning = document.getElementById('guest-warning');
    if (currentUser.isGuest && guestWarning) {
        guestWarning.style.display = 'block';
    }
}

// Initialize dashboard
function initializeDashboard() {
    // Set default values for dropdowns
    document.querySelector('.length-to-unit').value = 'foot';
    document.querySelector('.weight-to-unit').value = 'pound';
    document.querySelector('.temperature-to-unit').value = 'fahrenheit';
    document.querySelector('.volume-to-unit').value = 'gallon';
    
    // Initialize unit options for Add, Subtract, Divide, Compare
    updateUnitOptions('add');
    updateUnitOptions('subtract');
    updateUnitOptions('divide');
    updateUnitOptions('compare');
}

// ==================== Unit Conversion Logic ==================== //

// Conversion factors to base units
const conversionFactors = {
    // Length (to meters)
    length: {
        meter: 1,
        centimeter: 0.01,
        kilometer: 1000,
        inch: 0.0254,
        foot: 0.3048,
        yard: 0.9144,
        mile: 1609.34
    },
    
    // Weight (to kilograms)
    weight: {
        kilogram: 1,
        gram: 0.001,
        milligram: 0.000001,
        pound: 0.453592,
        ounce: 0.0283495
    },
    
    // Volume (to liters)
    volume: {
        liter: 1,
        milliliter: 0.001,
        gallon: 3.78541,
        cup: 0.236588,
        tablespoon: 0.0147868,
        teaspoon: 0.00492892
    }
};

// Convert length - calls backend API
async function convertLength() {
    console.log('convertLength called');
    const value = parseFloat(document.querySelector('.length-value').value);
    const fromUnit = document.querySelector('.length-from-unit').value;
    const toUnit = document.querySelector('.length-to-unit').value;
    
    console.log('Converting:', value, fromUnit, 'to', toUnit);
    
    if (isNaN(value) || value === '') {
        document.getElementById('length-result').textContent = 'Please enter a valid number';
        return;
    }
    
    document.getElementById('length-result').textContent = 'Converting...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/convert', {
            method: 'POST',
            body: JSON.stringify({
                quantityDTO: { Value: value, Unit: getBackendUnit(fromUnit, 'length'), MeasurementType: 'length' },
                targetUnit: getBackendUnit(toUnit, 'length')
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('length-result').textContent = 
            `${value} ${getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${getUnitName(toUnit)}`;
    } catch (error) {
        console.error('Convert error:', error);
        document.getElementById('length-result').textContent = 'Error: ' + error.message;
    }
}

// Convert weight - calls backend API
async function convertWeight() {
    const value = parseFloat(document.querySelector('.weight-value').value);
    const fromUnit = document.querySelector('.weight-from-unit').value;
    const toUnit = document.querySelector('.weight-to-unit').value;
    
    if (isNaN(value) || value === '') {
        document.getElementById('weight-result').textContent = 'Please enter a valid number';
        return;
    }
    
    document.getElementById('weight-result').textContent = 'Converting...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/convert', {
            method: 'POST',
            body: JSON.stringify({
                quantityDTO: { Value: value, Unit: getBackendUnit(fromUnit, 'weight'), MeasurementType: 'weight' },
                targetUnit: getBackendUnit(toUnit, 'weight')
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('weight-result').textContent = 
            `${value} ${getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${getUnitName(toUnit)}`;
    } catch (error) {
        console.error('Convert error:', error);
        document.getElementById('weight-result').textContent = 'Error: ' + error.message;
    }
}

// Convert temperature - calls backend API
async function convertTemperature() {
    const value = parseFloat(document.querySelector('.temperature-value').value);
    const fromUnit = document.querySelector('.temperature-from-unit').value;
    const toUnit = document.querySelector('.temperature-to-unit').value;
    
    if (isNaN(value) || value === '') {
        document.getElementById('temperature-result').textContent = 'Please enter a valid number';
        return;
    }
    
    document.getElementById('temperature-result').textContent = 'Converting...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/convert', {
            method: 'POST',
            body: JSON.stringify({
                quantityDTO: { Value: value, Unit: getBackendUnit(fromUnit, 'temperature'), MeasurementType: 'temperature' },
                targetUnit: getBackendUnit(toUnit, 'temperature')
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('temperature-result').textContent = 
            `${value} ${getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${getUnitName(toUnit)}`;
    } catch (error) {
        console.error('Convert error:', error);
        document.getElementById('temperature-result').textContent = 'Error: ' + error.message;
    }
}

// Convert volume - calls backend API
async function convertVolume() {
    const value = parseFloat(document.querySelector('.volume-value').value);
    const fromUnit = document.querySelector('.volume-from-unit').value;
    const toUnit = document.querySelector('.volume-to-unit').value;
    
    if (isNaN(value) || value === '') {
        document.getElementById('volume-result').textContent = 'Please enter a valid number';
        return;
    }
    
    document.getElementById('volume-result').textContent = 'Converting...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/convert', {
            method: 'POST',
            body: JSON.stringify({
                quantityDTO: { Value: value, Unit: getBackendUnit(fromUnit, 'volume'), MeasurementType: 'volume' },
                targetUnit: getBackendUnit(toUnit, 'volume')
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('volume-result').textContent = 
            `${value} ${getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${getUnitName(toUnit)}`;
    } catch (error) {
        console.error('Convert error:', error);
        document.getElementById('volume-result').textContent = 'Error: ' + error.message;
    }
}

// Get unit display name
function getUnitName(unit) {
    const unitNames = {
        meter: 'm',
        centimeter: 'cm',
        kilometer: 'km',
        inch: 'in',
        foot: 'ft',
        yard: 'yd',
        mile: 'mi',
        kilogram: 'kg',
        gram: 'g',
        milligram: 'mg',
        pound: 'lb',
        ounce: 'oz',
        liter: 'L',
        milliliter: 'mL',
        gallon: 'gal',
        cup: 'cup',
        tablespoon: 'tbsp',
        teaspoon: 'tsp',
        celsius: '°C',
        fahrenheit: '°F',
        kelvin: 'K'
    };
    return unitNames[unit] || unit;
}

// ==================== Unit Options ==================== //

const unitOptions = {
    length: ['meter', 'centimeter', 'kilometer', 'inch', 'foot', 'yard', 'mile'],
    weight: ['kilogram', 'gram', 'milligram', 'pound', 'ounce'],
    temperature: ['celsius', 'fahrenheit', 'kelvin'],
    volume: ['liter', 'milliliter', 'gallon', 'cup', 'tablespoon', 'teaspoon']
};

// Map frontend units to backend enum values (UPPERCASE)
function getBackendUnit(unit, type) {
    const unitMap = {
        length: {
            'meter': 'FEET',
            'centimeter': 'CENTIMETERS',
            'kilometer': 'FEET',
            'inch': 'INCHES',
            'foot': 'FEET',
            'yard': 'YARDS',
            'mile': 'FEET'
        },
        weight: {
            'kilogram': 'KILOGRAM',
            'gram': 'GRAM',
            'milligram': 'GRAM',
            'pound': 'POUND',
            'ounce': 'POUND'
        },
        volume: {
            'liter': 'LITRE',
            'milliliter': 'MILLILITRE',
            'gallon': 'GALLON',
            'cup': 'LITRE',
            'tablespoon': 'MILLILITRE',
            'teaspoon': 'MILLILITRE'
        },
        temperature: {
            'celsius': 'CELSIUS',
            'fahrenheit': 'FAHRENHEIT',
            'kelvin': 'CELSIUS'
        }
    };
    return unitMap[type]?.[unit] || unit.toUpperCase();
}

// Update unit dropdowns based on measurement type
function updateUnitOptions(operation) {
    const type = document.getElementById(`${operation}-type`).value;
    const units = unitOptions[type];
    const unitNames = {
        meter: 'Meter (m)', centimeter: 'Centimeter (cm)', kilometer: 'Kilometer (km)',
        inch: 'Inch (in)', foot: 'Foot (ft)', yard: 'Yard (yd)', mile: 'Mile (mi)',
        kilogram: 'Kilogram (kg)', gram: 'Gram (g)', milligram: 'Milligram (mg)',
        pound: 'Pound (lb)', ounce: 'Ounce (oz)',
        celsius: 'Celsius (°C)', fahrenheit: 'Fahrenheit (°F)', kelvin: 'Kelvin (K)',
        liter: 'Liter (L)', milliliter: 'Milliliter (mL)', gallon: 'Gallon (gal)',
        cup: 'Cup', tablespoon: 'Tablespoon (tbsp)', teaspoon: 'Teaspoon (tsp)'
    };
    
    const optionsHTML = units.map(u => `<option value="${u}">${unitNames[u]}</option>`).join('');
    
    document.getElementById(`${operation}-unit1`).innerHTML = optionsHTML;
    document.getElementById(`${operation}-unit2`).innerHTML = optionsHTML;
    if (document.getElementById(`${operation}-result-unit`)) {
        document.getElementById(`${operation}-result-unit`).innerHTML = optionsHTML;
    }
}

// Convert value between units
function convertValue(value, fromUnit, toUnit, type) {
    if (fromUnit === toUnit) return value;
    
    if (type === 'temperature') {
        let celsius;
        if (fromUnit === 'celsius') celsius = value;
        else if (fromUnit === 'fahrenheit') celsius = (value - 32) * 5/9;
        else if (fromUnit === 'kelvin') celsius = value - 273.15;
        
        if (toUnit === 'celsius') return celsius;
        if (toUnit === 'fahrenheit') return (celsius * 9/5) + 32;
        if (toUnit === 'kelvin') return celsius + 273.15;
    }
    
    const baseValue = value * conversionFactors[type][fromUnit];
    return baseValue / conversionFactors[type][toUnit];
}

// ==================== Basic Math Operations ==================== //

// Add two values with units - calls backend API
async function calculateAdd() {
    const value1 = parseFloat(document.getElementById('add-value1').value);
    const value2 = parseFloat(document.getElementById('add-value2').value);
    const type = document.getElementById('add-type').value;
    const unit1 = document.getElementById('add-unit1').value;
    const unit2 = document.getElementById('add-unit2').value;
    const resultUnit = document.getElementById('add-result-unit').value;
    
    if (isNaN(value1) || isNaN(value2)) {
        document.getElementById('add-result').textContent = 'Please enter valid numbers';
        return;
    }
    
    document.getElementById('add-result').textContent = 'Calculating...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/add', {
            method: 'POST',
            body: JSON.stringify({
                thisQuantityDTO: { Value: value1, Unit: getBackendUnit(unit1, type), MeasurementType: type },
                thatQuantityDTO: { Value: value2, Unit: getBackendUnit(unit2, type), MeasurementType: type }
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('add-result').textContent = 
            `${value1} ${getUnitName(unit1)} + ${value2} ${getUnitName(unit2)} = ${parseFloat(result).toFixed(4)} ${getUnitName(resultUnit)}`;
    } catch (error) {
        console.error('Add error:', error);
        document.getElementById('add-result').textContent = 'Error: ' + error.message;
    }
}

// Subtract two values with units - calls backend API
async function calculateSubtract() {
    console.log('calculateSubtract called');
    const value1 = parseFloat(document.getElementById('subtract-value1').value);
    const value2 = parseFloat(document.getElementById('subtract-value2').value);
    const type = document.getElementById('subtract-type').value;
    const unit1 = document.getElementById('subtract-unit1').value;
    const unit2 = document.getElementById('subtract-unit2').value;
    const resultUnit = document.getElementById('subtract-result-unit').value;
    
    console.log('Subtracting:', value1, unit1, '-', value2, unit2);
    
    if (isNaN(value1) || isNaN(value2)) {
        document.getElementById('subtract-result').textContent = 'Please enter valid numbers';
        return;
    }
    
    document.getElementById('subtract-result').textContent = 'Calculating...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/subtract', {
            method: 'POST',
            body: JSON.stringify({
                thisQuantityDTO: { Value: value1, Unit: getBackendUnit(unit1, type), MeasurementType: type },
                thatQuantityDTO: { Value: value2, Unit: getBackendUnit(unit2, type), MeasurementType: type }
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('subtract-result').textContent = 
            `${value1} ${getUnitName(unit1)} - ${value2} ${getUnitName(unit2)} = ${parseFloat(result).toFixed(4)} ${getUnitName(resultUnit)}`;
    } catch (error) {
        console.error('Subtract error:', error);
        document.getElementById('subtract-result').textContent = 'Error: ' + error.message;
    }
}

// Divide two values with units - calls backend API
async function calculateDivide() {
    const value1 = parseFloat(document.getElementById('divide-value1').value);
    const value2 = parseFloat(document.getElementById('divide-value2').value);
    const type = document.getElementById('divide-type').value;
    const unit1 = document.getElementById('divide-unit1').value;
    const unit2 = document.getElementById('divide-unit2').value;
    const resultUnit = document.getElementById('divide-result-unit').value;
    
    if (isNaN(value1) || isNaN(value2)) {
        document.getElementById('divide-result').textContent = 'Please enter valid numbers';
        return;
    }
    
    if (value2 === 0) {
        document.getElementById('divide-result').textContent = 'Cannot divide by zero';
        return;
    }
    
    document.getElementById('divide-result').textContent = 'Calculating...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/divide', {
            method: 'POST',
            body: JSON.stringify({
                thisQuantityDTO: { Value: value1, Unit: getBackendUnit(unit1, type), MeasurementType: type },
                thatQuantityDTO: { Value: value2, Unit: getBackendUnit(unit2, type), MeasurementType: type }
            })
        }, true); // allowGuest=true
        
        const result = data.value || data;
        document.getElementById('divide-result').textContent = 
            `${value1} ${getUnitName(unit1)} / ${value2} ${getUnitName(unit2)} = ${parseFloat(result).toFixed(4)} ${getUnitName(resultUnit)}`;
    } catch (error) {
        console.error('Divide error:', error);
        document.getElementById('divide-result').textContent = 'Error: ' + error.message;
    }
}

// Compare two values with units - calls backend API
async function calculateCompare() {
    const value1 = parseFloat(document.getElementById('compare-value1').value);
    const value2 = parseFloat(document.getElementById('compare-value2').value);
    const type = document.getElementById('compare-type').value;
    const unit1 = document.getElementById('compare-unit1').value;
    const unit2 = document.getElementById('compare-unit2').value;
    
    if (isNaN(value1) || isNaN(value2)) {
        document.getElementById('compare-result').textContent = 'Please enter valid numbers';
        return;
    }
    
    document.getElementById('compare-result').textContent = 'Comparing...';
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/compare', {
            method: 'POST',
            body: JSON.stringify({
                thisQuantityDTO: { Value: value1, Unit: getBackendUnit(unit1, type), MeasurementType: type },
                thatQuantityDTO: { Value: value2, Unit: getBackendUnit(unit2, type), MeasurementType: type }
            })
        }, true); // allowGuest=true
        
        const result = data.result || data;
        let resultText;
        if (result > 0) {
            resultText = `${value1} ${getUnitName(unit1)} is greater than ${value2} ${getUnitName(unit2)}`;
        } else if (result < 0) {
            resultText = `${value1} ${getUnitName(unit1)} is less than ${value2} ${getUnitName(unit2)}`;
        } else {
            resultText = `${value1} ${getUnitName(unit1)} is equal to ${value2} ${getUnitName(unit2)}`;
        }
        
        document.getElementById('compare-result').textContent = resultText;
    } catch (error) {
        console.error('Compare error:', error);
        document.getElementById('compare-result').textContent = 'Error: ' + error.message;
    }
}

// ==================== History Management ==================== //

// Save operation to history
function saveToHistory(operationType, inputValue, fromUnit, outputValue, toUnit) {
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    
    // Only save history for logged-in users
    if (currentUser.isGuest) {
        return;
    }
    
    const history = JSON.parse(localStorage.getItem('qma_history') || '[]');
    
    const historyItem = {
        id: Date.now(),
        userId: currentUser.id,
        type: operationType,
        inputValue: inputValue,
        fromUnit: fromUnit,
        outputValue: outputValue,
        toUnit: toUnit,
        timestamp: new Date().toISOString()
    };
    
    history.push(historyItem);
    localStorage.setItem('qma_history', JSON.stringify(history));
}

// Load and display history from backend API
async function loadHistory() {
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    const historyList = document.getElementById('history-list');
    
    // Check if user is trying to access history as guest
    if (currentUser.isGuest) {
        historyList.innerHTML = `
            <div class="no-history">
                <p>🔒 Please log in to view your conversion history.</p>
                <p>As a guest, you can perform all operations, but history is only saved for logged-in users.</p>
                <button class="btn btn-primary" onclick="goToLogin()" style="margin-top: 15px;">Login Now</button>
            </div>
        `;
        return;
    }
    
    try {
        const data = await apiRequest('/api/quantitymeasurement/history');
        
        if (!data || data.length === 0) {
            historyList.innerHTML = '<p class="no-history">No conversion history yet. Start converting!</p>';
            return;
        }
        
        // Backend entity properties: FirstValue, FirstUnit, SecondValue, SecondUnit, Operation, Result, MeasurementType, Id
        historyList.innerHTML = data.map(item => {
            const op = item.operation || item.Operation || 'Operation';
            const val1 = item.firstValue || item.FirstValue || 0;
            const unit1 = item.firstUnit || item.FirstUnit || '';
            const val2 = item.secondValue || item.SecondValue || 0;
            const unit2 = item.secondUnit || item.SecondUnit || '';
            const result = item.result || item.Result || 0;
            
            let description = '';
            if (op === 'CONVERT') {
                description = `${val1} ${getUnitName(unit1)} → ${result.toFixed(4)} ${getUnitName(unit2)}`;
            } else if (op === 'COMPARE') {
                description = `${val1} ${getUnitName(unit1)} vs ${val2} ${getUnitName(unit2)}`;
            } else {
                description = `${val1} ${getUnitName(unit1)} ${op} ${val2} ${getUnitName(unit2)} = ${result.toFixed(4)}`;
            }
            
            return `
                <div class="history-item">
                    <div class="history-details">
                        <div class="history-title">${op}</div>
                        <div class="history-description">${description}</div>
                        <div class="history-timestamp">${item.measurementType || item.MeasurementType || ''}</div>
                    </div>
                    <div class="history-result">${result.toFixed ? result.toFixed(4) : result}</div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Load history error:', error);
        historyList.innerHTML = '<p class="no-history">Error loading history. Please try again.</p>';
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
        return date.toLocaleDateString();
    }
}

// ==================== Tab Switching ==================== //

function switchTab(event, tabName) {
    event.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('qma_current_user'));
    
    // Check if trying to access history as guest
    if (tabName === 'history' && currentUser.isGuest) {
        alert('Please log in to access conversion history');
        return;
    }
    
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked menu item
    event.target.classList.add('active');
    
    // Load history if switching to history tab
    if (tabName === 'history') {
        loadHistory();
    }
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('qma_current_user');
        localStorage.removeItem('qma_auth_token');
        window.location.href = 'index.html';
    }
}

// Go to login
function goToLogin() {
    window.location.href = 'login.html';
}
