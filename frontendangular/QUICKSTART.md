# Quick Start Guide

Get the Quantity Measurement App running in 5 minutes!

## Prerequisites

- Node.js v16+ installed
- C# Backend API running on `http://localhost:5263`

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Start Development Server

```bash
npm start
```

This will:
- Install all Angular dependencies
- Start the development server on `http://localhost:4200`
- Automatically open the app in your default browser

## Step 3: Test the Application

1. **Landing Page**: You should see the QuantityMeasure homepage
2. **Click "Get Started"** to go to the login page
3. **Choose an option**:
   - Click **"Sign Up"** to create a new account
   - Click **"Continue as Guest"** to use the app without registration

## Step 4: Use the Dashboard

Once logged in, you can:

- **Add/Subtract/Divide**: Perform arithmetic operations on quantities
- **Compare**: Compare two quantities with units
- **Convert**: Convert between different units (Length, Weight, Temperature, Volume)
- **History**: View your conversion history (logged-in users only)

## Available Test Operations

### Length Conversion
Input: 5 feet
Output: Convert to meters → 1.524 m

### Weight Conversion
Input: 10 pounds
Output: Convert to kilograms → 4.536 kg

### Temperature Conversion
Input: 32 fahrenheit
Output: Convert to celsius → 0°C

### Volume Conversion
Input: 1 gallon
Output: Convert to liters → 3.785 L

## Troubleshooting

### "Cannot connect to server" Error?
Make sure your C# backend API is running on port 5263:
```bash
# In your backend project
dotnet run
```

### Port 4200 Already in Use?
Run Angular on a different port:
```bash
ng serve --port 4300
```

### Still Having Issues?
Check the browser console (F12) for error messages or refer to the full README.md

## Next Steps

1. Read the [README.md](./README.md) for detailed documentation
2. Check out the project structure in [README.md](./README.md#-project-structure)
3. Customize the API URL if needed in the services

---

**Enjoy using Quantity Measurement App!** ⚖️
