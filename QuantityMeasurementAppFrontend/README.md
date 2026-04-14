# Quantity Measurement App - Frontend

A modern, responsive frontend application for unit conversion and quantity measurement operations built with pure HTML, CSS, and JavaScript.

## 📋 Features

- **Landing Page**: Feature showcase and introduction to the application
- **Authentication System**: Login, Sign Up, and Guest access
- **Dashboard**: 
  - **Operations Section**: Perform conversions for Length, Weight, Temperature, and Volume
  - **History Section**: Track conversion history (Logged-in users only)
- **Guest Access**: Browse operations without creating an account
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Local Storage**: Data persistence using browser's local storage

## 🚀 Quick Start

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: A local web server for development

### Installation

1. **Extract the Frontend Folder**
   ```
   Extract the provided zip file in your backend folder
   ```

2. **Run the Application**
   - **Option 1: Direct File Access**
     - Open `index.html` directly in your browser
   
   - **Option 2: Using Local Server (Recommended)**
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Python 2
     python -m SimpleHTTPServer 8000
     
     # Using Node.js (if installed)
     npx http-server
     ```
     Then navigate to `http://localhost:8000` in your browser

## 📁 File Structure

```
Frontend/
├── index.html           # Landing page
├── login.html           # Login/Signup page
├── dashboard.html       # Dashboard with operations and history
├── styles.css           # All styling
├── app.js               # Main application logic
├── auth.js              # Authentication logic
├── dashboard.js         # Dashboard operations and history
└── README.md            # This file
```

## 🔐 Authentication

### User Registration
1. Click "Get Started" on the landing page
2. Click "Sign Up" on the login page
3. Fill in your details (Name, Email, Password)
4. Confirm your password
5. Click "Sign Up"

### User Login
1. Enter your registered email and password
2. Click "Login"
3. You'll be redirected to the dashboard

### Guest Access
1. On the login page, click "Continue as Guest"
2. You'll have access to all operations
3. **Note**: Guest users cannot access the History section

## ⚙️ Operations Available

### Length Conversion
- Meter (m), Centimeter (cm), Kilometer (km)
- Inch (in), Foot (ft), Yard (yd), Mile (mi)

### Weight Conversion
- Kilogram (kg), Gram (g), Milligram (mg)
- Pound (lb), Ounce (oz)

### Temperature Conversion
- Celsius (°C), Fahrenheit (°F), Kelvin (K)

### Volume Conversion
- Liter (L), Milliliter (mL), Gallon (gal)
- Cup, Tablespoon (tbsp), Teaspoon (tsp)

## 📊 History Management

- **Logged-in users** can:
  - View all their past conversions
  - See conversion details and timestamps
  - Track usage patterns

- **Guest users**:
  - Cannot access the History section
  - Can perform unlimited operations
  - Operations are not saved

## 🎨 Customization

### Change API Base URL
Edit `app.js` and update the `API_CONFIG`:
```javascript
const API_CONFIG = {
    baseURL: 'http://your-api-url:port/api',
    timeout: 5000
};
```

### Customize Colors
Edit `styles.css` and modify the CSS variables:
```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    --success-color: #10b981;
    --danger-color: #ef4444;
    --warning-color: #f59e0b;
}
```

## 💾 Data Storage

Currently, the application uses **Local Storage** for:
- User account information
- Conversion history
- Session data

### Production Integration

To use a backend API instead of local storage:

1. Update `auth.js` to make API calls for login/signup
2. Update `dashboard.js` to fetch/save history from backend
3. Update `app.js` with your API endpoint

## 🔒 Security Notes

**Development Only**: The current implementation stores plain text passwords in local storage. This is **NOT SECURE** for production use.

For production:
- Use HTTPS
- Implement proper authentication tokens (JWT)
- Hash passwords on the backend
- Use secure session management
- Implement CSRF protection

## 📱 Responsive Breakpoints

- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## ❌ Troubleshooting

### Pages not loading?
- Check browser console for errors (F12)
- Ensure all HTML, CSS, and JS files are in the same directory
- Clear browser cache (Ctrl+Shift+Delete)

### API Connection Issues?
- Verify your backend is running
- Check the API base URL in `app.js`
- Check browser console for CORS errors
- Ensure backend CORS headers are configured correctly

### History not saving?
- Check if you're logged in (not as guest)
- Check browser's local storage is enabled
- Clear local storage and try again

## 🤝 Integration with Backend

To connect with your C# backend:

1. **Update API endpoints** in `app.js` and other files
2. **Implement API methods** for:
   - User registration
   - User login
   - Saving conversion history
   - Retrieving conversion history
3. **Handle authentication tokens** from your backend
4. **Update CORS settings** in your backend

## 📝 License

This project is part of the Quantity Measurement Application suite.

## 👨‍💻 Support

For issues or questions, please refer to the backend documentation or contact the development team.

---

**Happy Converting!** ⚖️
