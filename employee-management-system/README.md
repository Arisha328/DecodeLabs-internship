# Roster — Employee Management System

A production-ready, full-stack Employee Management System built with **Node.js**, **Express**, **MongoDB**, and **Mongoose** on the backend, and a **vanilla HTML5 / CSS3 / ES6** dashboard on the frontend — no frontend framework or build step required.

![Node](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/mongodb-mongoose-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

- **Dashboard** with live statistics cards (total, active, on leave, average salary)
- **Full CRUD** — create, read, update, delete employees
- **Search** across name, email, and position
- **Filter** by department and status
- **Sort** any column, ascending or descending
- **Pagination** with configurable page size
- **Add / Edit modal** with client + server-side validation
- **View details modal**
- **Delete confirmation modal**
- **Toast notifications** for success/error feedback
- **Loading states** and an empty-results state
- **Responsive** sidebar, navbar, and table (mobile → desktop)
- **Custom 404 page**
- Clean **MVC architecture**, RESTful API, centralized error handling
- **JWT-ready** middleware structure (not enforced by default — see below)

---

## 🧱 Tech Stack

| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | HTML5, CSS3, JavaScript (ES6, no framework) |
| Backend    | Node.js, Express.js                  |
| Database   | MongoDB with Mongoose ODM            |
| Security   | Helmet, CORS, rate limiting, JWT-ready auth middleware |
| Other      | dotenv, morgan, compression, express-async-errors |

---

## 📁 Folder Structure

```
employee-management-system/
│
├── config/
│   ├── db.js              # MongoDB connection logic
│   └── seed.js             # Optional sample-data seeder
│
├── controllers/
│   └── employeeController.js   # Business logic for all employee routes
│
├── middleware/
│   ├── auth.js              # JWT-ready authentication middleware (opt-in)
│   ├── errorHandler.js      # Central error handler + 404 handler
│   └── validateEmployee.js  # Request body validation
│
├── models/
│   └── Employee.js          # Mongoose schema, validation, indexes
│
├── routes/
│   └── employeeRoutes.js    # /api/employees REST routes
│
├── utils/
│   └── ApiError.js          # Custom error class
│
├── public/                  # Static frontend (served by Express)
│   ├── index.html           # Dashboard SPA shell
│   ├── 404.html              # Standalone not-found page
│   ├── css/
│   │   └── style.css         # Design system + all component styles
│   ├── js/
│   │   └── app.js             # Frontend logic (fetch, render, events)
│   └── images/                # Static assets
│
├── views/                    # Reserved for server-rendered views (unused — SPA served from /public)
│
├── app.js                    # Express app entry point
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A running MongoDB instance — either:
  - **Local MongoDB** ([install guide](https://www.mongodb.com/docs/manual/installation/)), or
  - **MongoDB Atlas** (free cloud cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas))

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
MONGO_URI=mongodb://127.0.0.1:27017/employee_management
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5000
```

For MongoDB Atlas, `MONGO_URI` looks like:
```
mongodb+srv://<username>:<password>@cluster0.mongodb.net/employee_management?retryWrites=true&w=majority
```

### 4. (Optional) Seed sample data

```bash
npm run seed
```

This populates the database with 8 realistic sample employees so the dashboard isn't empty on first run.

### 5. Start the server

```bash
# development (auto-restarts on file changes)
npm run dev

# production
npm start
```

The app will be available at **http://localhost:5000** — the dashboard is served from `/` and the API from `/api/employees`.

---

## 🔌 API Endpoints

Base URL: `/api/employees`

| Method | Endpoint                | Description                                      |
|--------|--------------------------|---------------------------------------------------|
| GET    | `/api/employees`         | List employees — supports `search`, `department`, `status`, `sortBy`, `order`, `page`, `limit` query params |
| GET    | `/api/employees/:id`     | Get a single employee by ID                       |
| POST   | `/api/employees`         | Create a new employee                              |
| PUT    | `/api/employees/:id`     | Update an existing employee                        |
| DELETE | `/api/employees/:id`     | Delete an employee                                 |
| GET    | `/api/employees/stats/summary` | Dashboard statistics (totals, department breakdown, salary averages) |
| GET    | `/api/health`             | Health check                                       |

### Example: create an employee

```bash
curl -X POST http://localhost:5000/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ayesha Khan",
    "email": "ayesha.khan@example.com",
    "phone": "+92 300 1234567",
    "department": "Engineering",
    "position": "Senior Backend Engineer",
    "salary": 185000,
    "joiningDate": "2021-03-14",
    "status": "Active"
  }'
```

### Example: search + filter + paginate

```
GET /api/employees?search=ayesha&department=Engineering&status=Active&sortBy=salary&order=desc&page=1&limit=10
```

### Response shape

```json
{
  "success": true,
  "count": 10,
  "total": 42,
  "totalPages": 5,
  "currentPage": 1,
  "data": [ { "_id": "...", "name": "...", "...": "..." } ]
}
```

Errors always follow the same shape:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Please provide a valid email address"]
}
```

---

## 🗄️ Database Schema

The `Employee` model (`models/Employee.js`) defines:

| Field           | Type     | Notes                                                |
|------------------|----------|-------------------------------------------------------|
| `name`           | String   | Required, 2–100 characters                             |
| `email`          | String   | Required, **unique**, validated format, lower-cased    |
| `phone`          | String   | Required, validated format                              |
| `department`     | String   | Required, restricted to a defined enum list             |
| `position`       | String   | Required                                                 |
| `salary`         | Number   | Required, must be ≥ 0                                    |
| `joiningDate`    | Date     | Required, defaults to today                              |
| `status`         | String   | Enum: `Active`, `On Leave`, `Terminated` — defaults to `Active` |
| `profileImage`   | String   | Optional URL; frontend falls back to initials avatar    |
| `createdAt`      | Date     | Auto-managed by Mongoose `timestamps`                    |
| `updatedAt`      | Date     | Auto-managed by Mongoose `timestamps`                     |

**Indexes:**
- Unique index on `email` (prevents duplicate accounts)
- Text index on `name`, `position`, `email` (fast search)
- Index on `department` and `status` (fast filtering)
- Index on `createdAt` (fast default sort)

A virtual field, `yearsOfService`, is computed on the fly from `joiningDate` and is not stored in the database.

---

## 🔐 Authentication (JWT-ready, opt-in)

The project ships with a ready-to-use JWT middleware (`middleware/auth.js`) and token signer, but routes are **not protected by default** so the API is easy to evaluate and test locally.

To require a valid bearer token on a route, import and apply `protect`:

```js
const { protect } = require('./middleware/auth');
router.post('/', protect, validateEmployeeBody(false), createEmployee);
```

Clients would then send `Authorization: Bearer <token>` on protected requests.

---

## 🛡️ Error Handling & Validation

- All async controller errors are caught automatically via `express-async-errors` and routed to the central error handler (`middleware/errorHandler.js`).
- Request bodies are validated before touching the database (`middleware/validateEmployee.js`), returning field-level messages.
- Mongoose validation errors, invalid ObjectId errors, and duplicate-key (unique email) errors are all normalized into a consistent JSON error response.
- A dedicated 404 handler responds to unmatched API routes, and `public/404.html` covers unmatched static/browser routes.

---

## 🧪 Manual Testing Checklist

- [ ] `npm run seed` populates 8 employees
- [ ] Dashboard stat cards reflect the seeded data
- [ ] Search filters the table as you type
- [ ] Department / status filters narrow results
- [ ] Clicking a column header sorts ascending, then descending
- [ ] Pagination controls navigate between pages
- [ ] "Add Employee" creates a new record and refreshes the table + stats
- [ ] Editing a record pre-fills the form and saves changes
- [ ] Deleting a record asks for confirmation before removing it
- [ ] Duplicate email is rejected with a clear error message
- [ ] Invalid fields (bad email, missing name, etc.) show inline errors
- [ ] Resizing the browser to mobile width collapses the sidebar into a toggleable drawer

---

## 📜 License

MIT — free to use, modify, and build on for learning or production.
