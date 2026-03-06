# Exam Gyan – Global Exam Discovery & Application

A website where students can **discover and apply for exams worldwide**—India and all countries. Browse by country and category, see eligibility and deadlines, and open official application links in one place.

## Features

- **Homepage** – Hero, search, featured exams, and a preview of exams by country
- **All exams** – Filter by **country** (India, USA, UK, Australia, Germany, China, Japan) and **category** (Engineering, Medical, MBA, Law, Government, etc.)
- **Search** – By exam name or description (home search goes to All Exams with query)
- **Exam detail page** – About, eligibility, important dates, and **Apply on official site** button (opens the real application portal in a new tab)
- **User Authentication** – Sign up & login with email or Google OAuth
- **Secure Backend** – Node.js/Express with JWT tokens and password hashing
- **Responsive** – Works on mobile and desktop

## How to run

### Option 1: Frontend Only (No Login)

1. Open the project folder.
2. Serve the files with a local server (so `data/exams.js` loads correctly):
   - **VS Code**: Install "Live Server" and right‑click `index.html` → "Open with Live Server"
   - **Node**: `npx serve .` then open `http://localhost:3000`
   - Or double‑click `index.html` (some browsers may block script loading from `file://`)

### Option 2: With Authentication Backend

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Setup Google OAuth** (optional):
   - Follow [GOOGLE_OAUTH_QUICK_START.md](GOOGLE_OAUTH_QUICK_START.md) to get your Client ID
   - Update Client ID in `login.html` and `signup.html`

3. **Start the server**:

   ```bash
   npm start
   ```

   Server runs at: `http://localhost:5001`

4. **Test authentication**:
   - Sign up: `http://localhost:5001/signup.html`
   - Login: `http://localhost:5001/login.html`
   - Frontend & Backend: http://localhost:5001/exams.html`

## Project structure

```
exam gyan/
├── index.html              # Home: hero, search, featured & preview exams
├── login.html              # Login page with email & Google OAuth
├── signup.html             # Registration page with email & Google OAuth
├── exams.html              # Browse all exams with filters
├── exam.html               # Single exam detail page
├── server.js               # Node.js/Express backend
├── package.json            # Dependencies (express, bcryptjs, jsonwebtoken, etc.)
├── data/
│   ├── exams.js            # Exam list (EXAMS_DATA), CATEGORIES, COUNTRIES
│   └── users.json          # User database (created automatically)
├── js/
│   ├── app.js              # Frontend: render cards, filters
│   ├── auth.js             # Authentication API wrapper
│   └── chatbot.js          # Chatbot script
├── styles/
│   ├── main.css            # Global styles
│   ├── dark.css            # Dark theme
│   ├── modern.css          # Modern theme
│   └── chatbot.css         # Chatbot styles
├── BACKEND_SETUP.md        # Complete backend documentation
├── GOOGLE_OAUTH_SETUP.md   # Google OAuth detailed guide
├── GOOGLE_OAUTH_QUICK_START.md # 5-minute Google setup
└── README.md
```

## Authentication

### Features

✅ User registration and login  
✅ Google OAuth 2.0 integration  
✅ Password hashing (bcryptjs)  
✅ JWT token authentication  
✅ Password reset functionality  
✅ Remember me option  
✅ User profile management

### Quick Start

See [GOOGLE_OAUTH_QUICK_START.md](GOOGLE_OAUTH_QUICK_START.md) for 5-minute Google OAuth setup.

For complete documentation, see [BACKEND_SETUP.md](BACKEND_SETUP.md).

## Adding more exams

Edit `data/exams.js`:

- Add objects to the `EXAMS_DATA` array with: `id`, `name`, `country`, `countryCode`, `category`, `shortDesc`, `description`, `eligibility`, `deadline`, `examDate`, `applyUrl`, and optionally `featured: true`.
- Add new country or category names to `COUNTRIES` or `CATEGORIES` if needed.

**Apply links**: Each exam’s `applyUrl` should point to the **official** registration/application page. Students always apply on the real site; this site only helps them discover exams and get there.

## Countries & exams included (sample)

- **India**: JEE Main, NEET UG, CAT, UPSC Civil Services, CLAT, GATE
- **USA**: SAT, GRE, GMAT
- **UK**: UCAT, LNAT
- **Australia**: UCAT ANZ
- **Germany**: TestDaF
- **China**: Gaokao
- **Japan**: EJU

You can extend the list in `data/exams.js` for more countries and exams.
