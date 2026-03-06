# Login Data Storage & Tracking Guide

## Overview

Your Exam Gyan application now includes a complete login tracking and user data storage system that:

- ✅ Stores all user login history with timestamps
- ✅ Tracks login method (email or Google)
- ✅ Records IP address and user agent for security
- ✅ Displays user profile with login statistics
- ✅ Shows activity summary (logins today, this week, this month)

## Features

### Backend Storage

**User Data** (`data/users.json`)

```json
{
  "id": "unique-id",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "hashed-password",
  "loginMethods": ["email", "google"],
  "profilePicture": "url-from-google",
  "googleId": "google-id",
  "createdAt": "2024-02-09T10:00:00Z",
  "lastLogin": "2024-02-09T15:30:00Z",
  "isOAuthUser": true
}
```

**Login History** (`data/login_history.json`)

```json
{
  "id": "login-record-id",
  "userId": "user-id",
  "method": "email|google",
  "timestamp": "2024-02-09T15:30:00Z",
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "successful": true
}
```

### API Endpoints

#### Get Login History

```
GET /api/auth/login-history
Headers: Authorization: Bearer <JWT_TOKEN>

Response:
{
  "loginHistory": [
    { "id", "userId", "method", "timestamp", "ipAddress", "userAgent" },
    ...
  ],
  "totalLogins": 45
}
```

#### Get User Profile

```
GET /api/auth/profile
Headers: Authorization: Bearer <JWT_TOKEN>

Response:
{
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "profilePicture": "url",
    "createdAt": "2024-02-09T10:00:00Z",
    "lastLogin": "2024-02-09T15:30:00Z",
    "loginMethods": ["email", "google"],
    "totalLogins": 45
  }
}
```

#### Get Activity Summary

```
GET /api/auth/activity
Headers: Authorization: Bearer <JWT_TOKEN>

Response:
{
  "activity": {
    "totalLogins": 45,
    "loginsToday": 2,
    "loginsThisWeek": 10,
    "loginsThisMonth": 35,
    "loginsByMethod": {
      "email": 30,
      "google": 15
    },
    "lastLogin": "2024-02-09T15:30:00Z",
    "recentLogins": [ ... ]
  }
}
```

## How to Use

### 1. Backend is Already Running (if you have `npm start`)

The server automatically:

- Creates `data/users.json` for user storage
- Creates `data/login_history.json` for login tracking
- Records every login with timestamp and method
- Stores Google profile information (name, picture)

### 2. View User Profile

After login, users can visit:

```
http://localhost:5000/user-profile.html
```

This shows:

- Profile information with avatar
- Total logins count
- Logins by method (email/Google)
- Recent login history with timestamps
- Activity summary (today, week, month)

### 3. Frontend Integration

Use the new methods in `js/auth.js`:

```javascript
// Get login history
const history = await AuthAPI.getLoginHistory();
console.log(history.loginHistory); // Array of login records
console.log(history.totalLogins); // Total number of logins

// Get user profile
const profile = await AuthAPI.getUserProfile();
console.log(profile.user); // User information

// Get activity summary
const activity = await AuthAPI.getUserActivity();
console.log(activity.activity.loginsToday);
console.log(activity.activity.loginsByMethod);
console.log(activity.activity.recentLogins);
```

## Data Flow

### Email Login

1. User enters email/password
2. Backend verifies credentials
3. Backend creates JWT token
4. Backend records login in `login_history.json`
5. Frontend stores token in localStorage
6. User redirected to `exams.html`

### Google OAuth Login

1. Browse clicks "Sign in with Google"
2. Google returns ID token
3. Backend verifies token with Google
4. Backend extracts: email, name, profile picture
5. Backend creates/updates user with:
   - Google ID
   - Profile picture (from Google)
   - Login methods array (includes 'google')
   - Last login timestamp
6. Backend records login in `login_history.json`
7. User redirected to `exams.html`

## Security Features

- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ JWT tokens for session management
- ✅ IP address logged for each login
- ✅ User agent recorded for device tracking
- ✅ Google OAuth tokens verified server-side
- ✅ Login history immutable (JSON file append-only)

## Data Analytics

The stored data enables:

- Track login frequency patterns
- Identify suspicious activity (unusual times/IP addresses)
- Monitor OAuth vs email login ratio
- Calculate user engagement metrics
- Generate activity reports

## Files Involved

```
server.js
├── Helper functions (recordLogin)
├── POST /api/auth/register - Records first login
├── POST /api/auth/login - Records email login
├── POST /api/auth/google - Records Google login & stores profile
├── GET /api/auth/login-history - Returns login history
├── GET /api/auth/profile - Returns user profile with activity
└── GET /api/auth/activity - Returns activity summary

data/
├── users.json - Stores user accounts with login methods
└── login_history.json - Stores login event log

js/auth.js
├── AuthAPI.getLoginHistory() - Get login history
├── AuthAPI.getUserProfile() - Get profile
└── AuthAPI.getUserActivity() - Get activity summary

user-profile.html - User dashboard showing all stats
```

## Example: Building an Admin Dashboard

You can create an admin dashboard to monitor all logins:

```javascript
// Fetch all login records (requires admin endpoint)
async function getSystemActivity() {
  // This would require an admin-only endpoint
  const allLogins = await fetch("/api/admin/all-logins", {
    headers: { Authorization: `Bearer ${token}` },
  });

  // Analyze patterns
  const today = new Date();
  const dailyLogins = allLogins.filter(
    (l) => new Date(l.timestamp).toDateString() === today.toDateString(),
  ).length;

  // Identify unusual activity
  const suspiciousLogins = allLogins.filter((login) => {
    // Check for rapid successive logins
    // Check for different geographic locations
    // Check for unusual times
  });
}
```

## Next Steps

1. ✅ Backend is storing login data
2. ✅ User profile page shows stats
3. 📋 Add admin dashboard to view all users' activity
4. 📋 Add email notifications for suspicious login attempts
5. 📋 Add two-factor authentication (2FA)
6. 📋 Add login device management (manage active sessions)
7. 📋 Add export login history as CSV/PDF
8. 📋 Add IP/location-based login tracking

---

**Status**: ✅ Login tracking system is fully implemented and running!
