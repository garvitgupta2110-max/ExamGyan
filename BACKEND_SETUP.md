# Exam Gyan - Backend Setup Guide

## Overview

The Exam Gyan login system includes a complete Node.js/Express backend with JWT authentication, password hashing, and user management.

## Features

- ✅ User registration and login
- ✅ JWT token-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Password change functionality
- ✅ Forgot password / Password reset
- ✅ Token verification
- ✅ Remember me functionality
- ✅ User profile management
- ✅ CORS enabled for frontend communication

## Tech Stack

- **Backend**: Node.js, Express.js
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Database**: JSON file (for demo), upgradeable to MongoDB/PostgreSQL
- **Frontend**: HTML, CSS, JavaScript with AuthAPI

## Installation

### Prerequisites

Make sure you have Node.js installed (v14 or higher):

```bash
node --version
npm --version
```

### Step 1: Install Dependencies

```bash
npm install
```

This will install:

- `express` - Web framework
- `cors` - Cross-Origin Resource Sharing
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT token generation and verification
- `nodemon` - Development auto-reload (optional)

### Step 2: Run the Server

#### Development (with auto-reload):

```bash
npm run dev
```

#### Production:

```bash
npm start
```

The server will start at `http://localhost:5001`

## API Endpoints

### Authentication

#### Register

- **POST** `/api/auth/register`
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: Token and user data

#### Login

- **POST** `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123",
    "remember": true
  }
  ```
- **Response**: Token and user data

#### Verify Token

- **POST** `/api/auth/verify`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Valid flag and user data

#### Get Current User

- **GET** `/api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Current user data

#### Logout

- **POST** `/api/auth/logout`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Success message

#### Change Password

- **POST** `/api/auth/change-password`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "currentPassword": "oldPassword123",
    "newPassword": "newPassword123"
  }
  ```

#### Forgot Password

- **POST** `/api/auth/forgot-password`
- **Body**:
  ```json
  {
    "email": "john@example.com"
  }
  ```
- **Note**: In development, the reset token is returned. In production, send via email.

#### Reset Password

- **POST** `/api/auth/reset-password`
- **Body**:
  ```json
  {
    "token": "<reset-token>",
    "newPassword": "newPassword123"
  }
  ```

## File Structure

```
exam gyan/
├── server.js              # Main backend server
├── package.json          # Node dependencies
├── data/
│   └── users.json        # User database (JSON)
├── js/
│   ├── auth.js          # Frontend auth API wrapper
│   ├── app.js           # Main app logic
│   └── chatbot.js       # Chatbot logic
├── styles/              # CSS files
├── login.html           # Login page (updated with backend)
├── signup.html          # Registration page
├── exams.html           # Exams listing page
├── exam.html            # Single exam page
└── index.html           # Home page
```

## Usage

### On the Frontend

The `auth.js` file provides an `AuthAPI` class with methods for all authentication operations:

```javascript
// Login
await AuthAPI.login(email, password, rememberMe);

// Register
await AuthAPI.register(name, email, password);

// Get current user
const user = await AuthAPI.getCurrentUser();

// Logout
await AuthAPI.logout();

// Change password
await AuthAPI.changePassword(oldPassword, newPassword);

// Check authentication status
if (AuthAPI.isAuthenticated()) {
  // User is logged in
}

// Get token
const token = AuthAPI.getToken();
```

### Protecting Routes

Add authentication checks before accessing protected pages:

```javascript
if (!AuthAPI.isAuthenticated()) {
  window.location.href = "login.html";
}
```

## Security Considerations

### Current Implementation

- ✅ Passwords hashed with bcryptjs (10 salt rounds)
- ✅ JWT tokens with 7-day expiration
- ✅ CORS validation
- ✅ Input validation on backend

### For Production

1. **Environment Variables**: Set `JWT_SECRET` in `.env`:

   ```
   JWT_SECRET=your-very-long-random-secret-key-here
   NODE_ENV=production
   ```

2. **Database**: Migrate to MongoDB or PostgreSQL

   ```bash
   npm install mongoose
   # or
   npm install pg
   ```

3. **HTTPS**: Use SSL/TLS certificates

4. **Rate Limiting**: Add rate limiting middleware

   ```bash
   npm install express-rate-limit
   ```

5. **Input Validation**: Use express-validator

   ```bash
   npm install express-validator
   ```

6. **Email Service**: Integrate with email service for password resets

   ```bash
   npm install nodemailer
   # or use SendGrid, Mailgun, etc.
   ```

7. **Token Blacklist**: Implement logout token blacklisting

8. **CORS**: Restrict CORS to specific domains
   ```javascript
   app.use(
     cors({
       origin: "https://yourdomain.com",
     }),
   );
   ```

## Testing Users

Currently there are no test users. You can register a new account at the signup page.

To manually add a test user, create a `data/users.json`:

```json
[
  {
    "id": "1",
    "name": "Test User",
    "email": "test@example.com",
    "password": "$2a$10$...", // bcrypt hashed password
    "createdAt": "2024-01-01T00:00:00Z",
    "remember": false
  }
]
```

## Troubleshooting

### "Cannot find module" error

```bash
npm install
```

### CORS errors

- Ensure backend is running on `http://localhost:5000`
- Check that `API_BASE_URL` in `js/auth.js` matches your backend URL

### "Port already in use"

```bash
# Change port
PORT=3000 npm start

# Or kill existing process
lsof -ti:5000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5000   # Windows
```

### Login not working

1. Check browser console for errors
2. Verify backend server is running
3. Check user exists in `data/users.json`
4. Verify password is correct (case-sensitive)

## Next Steps

1. ✅ Create signup.html page for registration
2. ✅ Add email verification
3. ✅ Implement OAuth (Google, GitHub)
4. ✅ Add remember me token refresh
5. ✅ Create user profile/settings page
6. ✅ Add logging and monitoring
7. ✅ Deploy to production (Heroku, AWS, etc.)

## Support

For issues or questions, check the console logs on both frontend and backend for detailed error messages.

---

**Status**: ✅ Ready for development and testing
