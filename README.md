# Quantity Measurement App - Angular 16

A modern Angular 16 application for unit conversion and quantity measurement operations. This is the complete refactor of the vanilla JavaScript application into an Angular framework.

## 🚀 Features

- **User Authentication**: Login, Sign Up, and Guest Access
- **Unit Conversions**: Length, Weight, Temperature, and Volume conversions
- **Quantity Operations**: Add, Subtract, Divide, and Compare measurements
- **Conversion History**: Track all conversions for logged-in users
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **TypeScript**: Fully typed Angular application
- **Reactive Forms**: Form validation and management using Reactive Forms

## 📋 Prerequisites

- Node.js (v16.0.0 or higher)
- npm (v7.0.0 or higher)
- Angular CLI (v16.0.0)
- C# Backend API running on `http://localhost:5263`

## 📦 Installation

### 1. Install Angular CLI (if not already installed)

```bash
npm install -g @angular/cli@16
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Update API Configuration (if needed)

If your backend API is running on a different URL, update the API URL in:
- `src/app/services/auth.service.ts` - Update `apiBaseUrl`
- `src/app/services/quantity-measurement.service.ts` - Update `apiBaseUrl`

Current default: `http://localhost:5263`

## 🏃 Running the Application

### Development Server

```bash
ng serve
# or
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

### Build for Production

```bash
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## 📁 Project Structure

```
quantity-measure-app/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── landing/           # Landing page component
│   │   │   ├── login/             # Login/Signup component
│   │   │   └── dashboard/         # Main dashboard component
│   │   ├── services/
│   │   │   ├── auth.service.ts    # Authentication service
│   │   │   └── quantity-measurement.service.ts  # API service
│   │   ├── guards/
│   │   │   └── auth.guard.ts      # Route protection guard
│   │   ├── app-routing.module.ts  # Routing configuration
│   │   ├── app.module.ts          # Main application module
│   │   └── app.component.ts       # Root component
│   ├── environments/              # Environment configurations
│   ├── styles.scss               # Global styles
│   ├── index.html                # HTML entry point
│   └── main.ts                   # Bootstrap file
├── angular.json                  # Angular CLI configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies and scripts
```

## 🔐 Authentication

### Login
- Navigate to `/login`
- Enter registered email and password
- Click "Login"

### Sign Up
- Navigate to `/login`
- Click "Sign Up"
- Fill in your details
- Click "Sign Up"

### Guest Access
- Click "Continue as Guest"
- Access all operations without registration
- Note: Guest users cannot access conversion history

## 🔄 Operations Available

### Length Conversion
- Meter, Centimeter, Kilometer, Inch, Foot, Yard, Mile

### Weight Conversion
- Kilogram, Gram, Milligram, Pound, Ounce

### Temperature Conversion
- Celsius, Fahrenheit, Kelvin

### Volume Conversion
- Liter, Milliliter, Gallon, Cup, Tablespoon, Teaspoon

## 📊 Conversion Operations

1. **Add**: Add two quantities with units
2. **Subtract**: Subtract one quantity from another
3. **Divide**: Divide one quantity by another
4. **Compare**: Compare two quantities
5. **Convert**: Convert between different units

## 🛣️ Routes

- `/` - Landing Page
- `/login` - Login/Signup Page
- `/dashboard` - Main Dashboard (Protected Route)

## 🔒 Route Protection

The `/dashboard` route is protected by the `AuthGuard`. Users must be logged in or logged in as a guest to access it.

## 📝 API Integration

The application communicates with a C# backend API. Ensure the backend is running on `http://localhost:5263`.

### API Endpoints Used:
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/quantitymeasurement/convert` - Convert units
- `POST /api/quantitymeasurement/add` - Add quantities
- `POST /api/quantitymeasurement/subtract` - Subtract quantities
- `POST /api/quantitymeasurement/divide` - Divide quantities
- `POST /api/quantitymeasurement/compare` - Compare quantities
- `GET /api/quantitymeasurement/history` - Get conversion history

## 🎨 Styling

Global styles are defined in `src/styles.scss`. The application uses:
- CSS Grid for layouts
- Flexbox for component alignment
- CSS Variables for theming
- Responsive breakpoints for mobile optimization

### Customizing Colors

Edit `src/styles.scss` and modify the CSS variables:

```scss
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    --success-color: #10b981;
    --danger-color: #ef4444;
    --warning-color: #f59e0b;
    // ... more variables
}
```

## 🧪 Testing

To run unit tests:

```bash
ng test
```

## 📦 Building for Production

```bash
ng build --configuration production
```

The optimized build will be available in the `dist/` directory, ready for deployment.

## 🚀 Deployment

### Option 1: Deploy to Firebase

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Option 2: Deploy to Netlify

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir dist/quantity-measure-app
```

### Option 3: Docker Deployment

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:16-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/quantity-measure-app /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:

```bash
docker build -t quantity-measure-app .
docker run -p 80:80 quantity-measure-app
```

## 🔧 Development Tools

### Angular DevTools
Install the Angular DevTools browser extension for advanced debugging.

### Angular Language Service
Install in VS Code for better TypeScript support:
- Angular Language Service (official extension)

## 📚 Additional Resources

- [Angular Documentation](https://angular.io/docs)
- [Angular CLI Documentation](https://angular.io/cli)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [RxJS Documentation](https://rxjs.dev/)

## 🐛 Troubleshooting

### Application not loading?
- Check if Angular CLI development server is running on `http://localhost:4200`
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for errors (F12)

### API Connection Issues?
- Verify backend is running on `http://localhost:5263`
- Check backend logs for errors
- Verify CORS settings in backend
- Check network tab in browser DevTools

### Login/Signup Issues?
- Ensure backend API is running
- Check credentials are correct
- Verify email format
- Check browser console for error messages

### History not loading?
- Ensure you're logged in (not as guest)
- Check backend database connectivity
- Verify authentication token is valid

## 📝 License

This project is part of the Quantity Measurement Application suite.

## 👨‍💻 Support

For issues or questions, please refer to the project documentation or contact the development team.

---

**Happy Converting!** ⚖️
