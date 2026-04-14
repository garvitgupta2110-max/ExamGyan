# Google OAuth Quick Start (Exam Gyan)

This project uses Google Identity Services (GIS) to sign in users and send the
ID token to the backend at `POST /api/auth/google`.

## 1. Create OAuth Client

1. Open Google Cloud Console.
2. Create or select a project.
3. Go to `APIs & Services` > `OAuth consent screen` and configure it.
4. Go to `APIs & Services` > `Credentials`.
5. Create `OAuth client ID` with type `Web application`.

Authorized JavaScript origins to add:

- `http://localhost:5500`
- `http://127.0.0.1:5500`

For production, add your real domain.

## 2. Set Environment Variables

Add your client ID to `.env`:

```
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

The backend verifies the Google ID token using this client ID.
`GOOGLE_CLIENT_SECRET` is optional and not required for the ID token flow.

## 3. Start Servers

```powershell
npm run start:all
```

## 4. Test

Open the login page:

```
http://localhost:5500/login.html
```

If the button does not appear, confirm:

- `GOOGLE_CLIENT_ID` is set in `.env`
- Node API is running on `http://localhost:5001`
- `/api/config/public` returns the client ID

