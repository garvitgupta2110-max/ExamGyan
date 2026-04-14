# Quick Start - Exam Gyan

This project has three local servers for full testing:

1. Node API on `http://localhost:5001`
2. Flask API on `http://127.0.0.1:5000`
3. Frontend static server on `http://127.0.0.1:5500`

## One-command control

From the project root:

```powershell
npm run start:all
npm run status:all
npm run stop:all
```

## Manual start (if needed)

### 1. Node API

```powershell
npm install
npm start
```

Health check:

```powershell
Invoke-RestMethod http://localhost:5001/api/health
```

### 2. Flask API

```powershell
cd backend
pip install -r requirements.txt
python app.py
```

### 3. Frontend

```powershell
python -m http.server 5500
```

Open:

- `http://127.0.0.1:5500/home.html`
- `http://127.0.0.1:5500/exams.html`
- `http://127.0.0.1:5500/login.html`

## Environment notes

- Main env file: `.env`
- Required for Node quiz generation: `GOOGLE_API_KEY`
- Required for auth/database: `MONGO_URI`
- If MongoDB is not installed locally, Atlas URI in `.env` is used.

## Google Sign-In

To enable Google sign-in on `login.html` and `signup.html`, see:

- `GOOGLE_OAUTH_QUICK_START.md`

## Common issues

### Quiz shows fallback questions

- Check billing/quota of the Gemini key.
- Run `npm run status:all` and confirm Node API is healthy.

### Login/register fails with Mongo errors

- Confirm `MONGO_URI` is valid in `.env`.
- Confirm internet access to MongoDB Atlas cluster.

### Port already in use

Run:

```powershell
npm run stop:all
npm run start:all
```
