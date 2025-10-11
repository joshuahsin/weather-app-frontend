# 🔐 WeatherApp Authentication System

## Overview

This document describes the comprehensive authentication system implemented for the WeatherApp, including Login, Sign Up, and Forgot Password functionality integrated with the WeatherCities backend.

## 🏗️ Architecture

### Frontend Components
- **AuthContext**: Global authentication state management
- **AuthAPI**: Service layer for backend communication
- **ProtectedRoute**: Route protection component
- **Auth Pages**: Login, SignUp, ForgotPassword components

### Backend Integration
- **WeatherCities Backend**: Port 8080
- **API Endpoints**: RESTful authentication endpoints
- **Token-based Authentication**: JWT tokens for session management

## 📁 File Structure

```
src/
├── contexts/
│   └── AuthContext.js          # Global authentication state
├── services/
│   └── authAPI.js              # API service layer
├── components/
│   └── ProtectedRoute.js       # Route protection
├── pages/
│   ├── Login.js                # Login page
│   ├── SignUp.js               # Registration page
│   ├── ForgotPassword.js       # Password reset page
│   └── Auth.css                # Authentication styles
```

## 🔧 Implementation Details

### 1. Authentication Context (`AuthContext.js`)

**Purpose**: Global state management for authentication across the app.

**Key Features**:
- User state management
- Token verification
- Login/logout functionality
- Password reset
- Profile updates

**Usage**:
```javascript
import { useAuth } from '../contexts/AuthContext';

const { user, login, logout, signup } = useAuth();
```

### 2. API Service (`authAPI.js`)

**Purpose**: Centralized API communication with WeatherCities backend.

**Endpoints**:
- `POST /login` - User login
- `POST /register` - User registration
- `POST /forgot-password` - Password reset
- `POST /verify-token` - Token verification
- `PUT /update-profile` - Profile updates
- `POST /change-password` - Password change
- `DELETE /delete-account` - Account deletion

**Usage**:
```javascript
import { authAPI } from '../services/authAPI';

// Login
const response = await authAPI.login(email, password);

// Signup
const response = await authAPI.signup(email, password, firstName, lastName);
```

### 3. Authentication Pages

#### Login Page (`Login.js`)
- Email and password input
- Form validation
- Error handling
- Links to SignUp and ForgotPassword

#### SignUp Page (`SignUp.js`)
- First name, last name, email, password fields
- Password confirmation
- Form validation
- Link to Login page

#### ForgotPassword Page (`ForgotPassword.js`)
- Email input for password reset
- Success/error messaging
- Links back to Login

### 4. Route Protection (`ProtectedRoute.js`)

**Purpose**: Protect routes that require authentication.

**Protected Routes**:
- `/myCities` - User's saved cities
- `/itinerary` - AI itinerary generator

**Public Routes**:
- `/` - Home page
- `/search` - Weather search
- `/map` - Weather map
- `/login` - Login page
- `/signup` - Registration page
- `/forgot-password` - Password reset

## 🎨 UI/UX Features

### Design System
- **Consistent Styling**: Modern, clean design matching app theme
- **Responsive Design**: Mobile-friendly layouts
- **Loading States**: User feedback during API calls
- **Error Handling**: Clear error messages
- **Success Messages**: Confirmation feedback

### Navigation Integration
- **Appbar Updates**: Login/SignUp buttons when logged out
- **User Welcome**: Personalized greeting when logged in
- **Logout Functionality**: Secure session termination

## 🔒 Security Features

### Frontend Security
- **Token Storage**: Secure localStorage token management
- **Route Protection**: Automatic redirects for unauthorized access
- **Input Validation**: Client-side form validation
- **Error Handling**: Secure error message display

### Backend Integration
- **JWT Tokens**: Secure token-based authentication
- **API Security**: Authorization headers for protected endpoints
- **Password Security**: Secure password handling
- **Session Management**: Automatic token verification

## 🚀 Usage Guide

### For Users

#### Signing Up
1. Click "Sign Up" in navigation
2. Fill out registration form
3. Submit to create account
4. Automatically logged in

#### Logging In
1. Click "Login" in navigation
2. Enter email and password
3. Submit to authenticate
4. Redirected to home page

#### Password Reset
1. Click "Forgot your password?" on login page
2. Enter email address
3. Check email for reset instructions

#### Logging Out
1. Click "Logout" button in navigation
2. Session terminated
3. Redirected to home page

### For Developers

#### Adding Authentication to Components
```javascript
import { useAuth } from '../contexts/AuthContext';

const MyComponent = () => {
  const { user, login, logout } = useAuth();
  
  if (user) {
    return <div>Welcome, {user.firstName}!</div>;
  }
  
  return <div>Please log in</div>;
};
```

#### Protecting Routes
```javascript
import ProtectedRoute from '../components/ProtectedRoute';

<Route path='/protected' element={
  <ProtectedRoute>
    <ProtectedComponent />
  </ProtectedRoute>
} />
```

#### API Integration
```javascript
import { authAPI } from '../services/authAPI';

// Login user
try {
  const response = await authAPI.login(email, password);
  // Handle success
} catch (error) {
  // Handle error
}
```

## 🔧 Configuration

### Environment Variables
```env
# Backend API URL
REACT_APP_API_URL=http://localhost:8080/weatherCities

# JWT Secret (backend)
JWT_SECRET=your_secret_key_here
```

### Backend Requirements
The WeatherCities backend must implement the following endpoints:

```
POST /weatherCities/login
POST /weatherCities/register
POST /weatherCities/forgot-password
POST /weatherCities/verify-token
PUT /weatherCities/update-profile
POST /weatherCities/change-password
DELETE /weatherCities/delete-account
```

## 🐛 Troubleshooting

### Common Issues

1. **Authentication not working**
   - Check if WeatherCities backend is running on port 8080
   - Verify API endpoints are implemented
   - Check browser console for errors

2. **Token verification failing**
   - Ensure JWT secret is configured in backend
   - Check token format and expiration
   - Verify Authorization header format

3. **Protected routes not working**
   - Ensure AuthProvider wraps the app
   - Check ProtectedRoute component implementation
   - Verify route configuration

### Debug Steps

1. Check browser console for errors
2. Verify network requests in DevTools
3. Check localStorage for authToken
4. Test API endpoints directly
5. Verify backend logs

## 🔮 Future Enhancements

### Planned Features
- [ ] Email verification
- [ ] Two-factor authentication
- [ ] Social login (Google, Facebook)
- [ ] Remember me functionality
- [ ] Session timeout handling
- [ ] Password strength indicator
- [ ] Account settings page
- [ ] User profile management

### Technical Improvements
- [ ] Refresh token implementation
- [ ] Rate limiting
- [ ] CSRF protection
- [ ] Input sanitization
- [ ] Audit logging
- [ ] Password history
- [ ] Account lockout

## 📝 API Documentation

### Request/Response Formats

#### Login Request
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login Response
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt_token_here"
}
```

#### Signup Request
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Forgot Password Request
```json
{
  "email": "user@example.com"
}
```

## 🎯 Best Practices

### Security
- Never store passwords in localStorage
- Always use HTTPS in production
- Implement proper error handling
- Validate all inputs
- Use secure token storage

### User Experience
- Provide clear error messages
- Show loading states
- Implement form validation
- Use consistent styling
- Handle edge cases gracefully

### Development
- Use TypeScript for better type safety
- Implement proper error boundaries
- Use React hooks effectively
- Follow component patterns
- Write comprehensive tests

---

This authentication system provides a secure, user-friendly foundation for the WeatherApp, enabling personalized experiences while maintaining security best practices.
