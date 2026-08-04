# DecodeLabs — Authentication & Authorization System

A complete, production-style authentication system: registration, login, JWT sessions,
hashed passwords, protected routes, and a polished SaaS dashboard — built with
Node.js, Express, MongoDB, and vanilla HTML/CSS/JS (no frontend framework, no
Bootstrap/Tailwind).

---

## ✨ Features

- **User registration & login** with full client- and server-side validation
- **JWT authentication** — signed tokens issued in an `httpOnly` cookie
- **Password hashing** with bcrypt (12 salt rounds) — never stored in plain text
- **Protected routes** via Express middleware that verifies the JWT on every request
- **MongoDB + Mongoose** schema with unique email, timestamps, and field validation
- **Central error handling** for Mongoose, JWT, and duplicate-key errors
- **Security hardening** — Helmet headers, CORS, input sanitization, request size limits
- **Premium UI** — glassmorphism, gradient blobs, scroll reveals, toast notifications,
  password-strength meter, responsive sidebar/navbar
- **Six pages** — Landing, Login, Register, Dashboard, Profile, 404
- **Fully responsive** — desktop, laptop, tablet, and mobile layouts

---

## 🧱 Tech Stack

| Layer      | Technology                                              |
|------------|----------------------------------------------------------|
| Frontend   | HTML5, CSS3 (Grid/Flexbox), Vanilla JavaScript            |
| Backend    | Node.js, Express.js (MVC architecture)                    |
| Database   | MongoDB + Mongoose                                        |
| Security   | JWT, bcryptjs, dotenv, helmet, cors, express-validator, express-mongo-sanitize |

---

## 📂 Folder Structure

```
project/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── authController.js     # register, login, logout
│   └── userController.js     # dashboard, get/update profile
├── middleware/
│   ├── auth.js                # JWT verification (protect)
│   ├── errorHandler.js        # central error handler + 404
│   └── validators.js          # express-validator chains
├── models/
│   └── User.js                # Mongoose User schema
├── routes/
│   ├── authRoutes.js
│   └── userRoutes.js
├── public/
│   ├── css/                   # style.css, landing.css, auth.css, dashboard.css, profile.css
│   ├── js/                    # main.js, landing.js, login.js, register.js, dashboard.js, profile.js
│   └── images/
├── views/
│   ├── index.html              # Landing page
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── profile.html
│   └── 404.html
├── app.js                      # Express app entrypoint
├── package.json
├── .env.example
└── README.md
```

---

## 🚀 Installation & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+
- MongoDB — either a local install ([MongoDB Community Server](https://www.mongodb.com/try/download/community))
  or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy the example file and fill in your own values:
```bash
cp .env.example .env
```

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/decodelabs_auth
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5000
```

> Generate a strong `JWT_SECRET` with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 4. Start MongoDB
- **Local:** `mongod` (or run it as a service)
- **Atlas:** use your connection string as `MONGODB_URI` — no local step needed

### 5. Run the app
```bash
npm run dev     # with nodemon, auto-restarts on change
# or
npm start        # plain node
```

The app will be available at **http://localhost:5000**.

---

## 🔌 API Endpoints

| Method | Route             | Auth required | Description                          |
|--------|-------------------|:--------------:|----------------------------------------|
| POST   | `/api/register`   | No             | Create a new account                   |
| POST   | `/api/login`       | No             | Log in and receive a session cookie    |
| POST   | `/api/logout`      | No             | Clear the session cookie               |
| GET    | `/api/dashboard`   | Yes            | Dashboard summary for the current user |
| GET    | `/api/profile`     | Yes            | Get the current user's profile         |
| PUT    | `/api/profile`     | Yes            | Update name and/or email               |

All protected routes expect the JWT cookie set by `/api/login` or `/api/register`
(or an `Authorization: Bearer <token>` header for non-browser clients).

**Example — register:**
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Cooper","email":"jane@example.com","password":"SecurePass123!","confirmPassword":"SecurePass123!"}'
```

---

## 🔐 Security Notes

- Passwords are hashed with **bcrypt** (12 rounds) in a Mongoose `pre('save')` hook — the
  raw password is never persisted or logged.
- JWTs are stored in an **`httpOnly`, `SameSite=Lax`** cookie, `Secure` in production, so
  they're inaccessible to client-side JavaScript and safe from casual XSS token theft.
- **Helmet** sets a restrictive Content-Security-Policy and standard security headers.
- **express-mongo-sanitize** strips `$`/`.` operators from user input to block NoSQL
  injection.
- **express-validator** validates and sanitizes every request body before it reaches a
  controller.
- A single **central error handler** normalizes Mongoose validation errors, duplicate-key
  errors, and JWT errors into a consistent JSON response shape.

---

## 🖥️ Pages

| Page       | Route              | Highlights                                             |
|------------|---------------------|----------------------------------------------------------|
| Landing    | `/`                  | Animated hero, gradient blobs, feature grid, FAQ, footer |
| Login      | `/login.html`        | Remember me, show/hide password, validation, toasts      |
| Register   | `/register.html`     | Password strength meter, animated success state          |
| Dashboard  | `/dashboard.html`    | Stats, recent activity, responsive sidebar/navbar         |
| Profile    | `/profile.html`      | Editable name/email, account details, session controls    |
| 404        | any unmatched route  | On-brand not-found page                                   |

---

## 📸 Screenshots

_Add screenshots of the landing, login, register, and dashboard pages here once the
app is running locally._

---

## 🛠️ Troubleshooting

- **`MongoDB connection failed`** — confirm `mongod` is running locally, or that your
  Atlas IP allowlist includes your current IP.
- **Cookies not being set / 401 on protected pages** — make sure you're accessing the
  app via `http://localhost:5000` (not opening the HTML files directly from disk), so
  the frontend and API share the same origin.
- **`JWT_SECRET is not defined`** — double check your `.env` file exists and is loaded
  (the app uses `dotenv` at the top of `app.js`).

---

Built as a reference implementation — feel free to fork it and adapt the schema,
routes, and UI to your own product.
