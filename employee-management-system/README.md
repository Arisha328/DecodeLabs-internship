# NovaHR — Employee Management System

A complete, production-quality **Employee Management System** built as a Backend API Development portfolio project. It features a full REST API (Node.js + Express.js) with clean architecture, complete server-side validation, centralized error handling, and a modern SaaS-style glassmorphism dashboard frontend (HTML5, CSS3, vanilla JavaScript).

---

## Project Overview

NovaHR lets an organization manage its employee records through a polished web dashboard backed by a professional REST API. It demonstrates:

- A fully working **REST API** with GET / POST / PUT / DELETE endpoints
- **Complete input validation** (empty fields, invalid email/phone, length limits, duplicate email detection)
- **Consistent JSON response format** for every endpoint (success and error shapes)
- **Proper HTTP status codes** (200, 201, 400, 404, 409, 500)
- **Clean, layered architecture**: routes → middleware → controllers → models → utils/config
- A **modern, responsive SaaS dashboard UI** with a landing page, dashboard stats, employee cards, search/filter, modals, loading states, and toast notifications
- **In-memory data storage** (no database required) — data resets when the server restarts

This project intentionally uses in-memory storage (a plain JavaScript array inside `models/employeeModel.js`) instead of a real database, since persistence was not a hard requirement. The model layer is written with a database-agnostic interface (`findAll`, `findById`, `create`, `update`, `remove`) so it could be swapped for MongoDB/PostgreSQL later with minimal changes elsewhere in the app.

---

## Tech Stack

**Backend:** Node.js, Express.js, CORS
**Frontend:** HTML5, CSS3 (custom glassmorphism design), Vanilla JavaScript (no framework)
**Icons/Fonts:** Font Awesome 6, Google Fonts (Poppins)
**Storage:** In-memory JavaScript array (no database setup required)

---

## Installation

### Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher
- npm (comes bundled with Node.js)

### Steps

```bash
# 1. Navigate into the project folder
cd employee-management-system

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

The app will be available at:

```
http://localhost:5000
```

For development with auto-restart on file changes (requires the `nodemon` devDependency, already listed in `package.json`):

```bash
npm run dev
```

> The server port can be changed via the `PORT` environment variable, e.g. `PORT=8080 npm start`.

---

## API Endpoints

Base URL: `/api`

| Method | Endpoint                        | Description                                   |
|--------|----------------------------------|------------------------------------------------|
| GET    | `/api/health`                   | Health check                                    |
| GET    | `/api/employees`                | List all employees (supports query filters)     |
| GET    | `/api/employees/:id`            | Get a single employee by ID                     |
| POST   | `/api/employees`                 | Create a new employee                           |
| PUT    | `/api/employees/:id`            | Update an existing employee                     |
| DELETE | `/api/employees/:id`            | Delete an employee                              |
| GET    | `/api/employees/stats/summary`  | Aggregate dashboard statistics                  |

### Query Parameters for `GET /api/employees`
| Param        | Description                                             |
|--------------|----------------------------------------------------------|
| `search`     | Free-text search across name, email, job title, department |
| `department` | Filter by exact department name                          |
| `status`     | Filter by exact status (`Active`, `On Leave`, `Terminated`) |

### Request Body — Create / Update Employee

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "phone": "+1 555 123 4567",
  "department": "Engineering",
  "jobTitle": "Software Engineer",
  "salary": 85000,
  "joiningDate": "2024-05-01",
  "status": "Active"
}
```

`status` is optional on create (defaults to `"Active"`). All other fields are required on create; on update (`PUT`), only the fields you include are validated and changed.

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": { "employee": { "id": 5, "firstName": "John", "...": "..." } }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Please provide a valid email address.",
    "phone": "Phone number is required."
  }
}
```

### HTTP Status Codes Used

| Code | Meaning                | When it's returned                                       |
|------|------------------------|------------------------------------------------------------|
| 200  | OK                     | Successful GET / PUT / DELETE                              |
| 201  | Created                | Successful POST (employee created)                         |
| 400  | Bad Request            | Validation failure, invalid ID format, empty update body   |
| 404  | Not Found              | Employee ID doesn't exist, or unknown route                |
| 409  | Conflict               | Duplicate email address                                    |
| 500  | Internal Server Error  | Unexpected server-side error                                |

### Validation Rules

| Field         | Rule                                                            |
|---------------|-------------------------------------------------------------------|
| `firstName`   | Required, 2–60 characters                                        |
| `lastName`    | Required, 2–60 characters                                        |
| `email`       | Required, valid email format, must be unique                     |
| `phone`       | Required, valid characters, 7–15 digits                          |
| `department`  | Required, must be one of the allowed department list             |
| `jobTitle`    | Required, 2–80 characters                                        |
| `salary`      | Required, positive number, capped at a sane maximum               |
| `joiningDate` | Required, must be a valid date                                    |
| `status`      | Optional, must be `Active`, `On Leave`, or `Terminated` if given |

---

## Screenshots

> Add your own screenshots here after running the app locally. Suggested shots:
>
> - `screenshots/landing-page.png` — Landing / hero page
> - `screenshots/dashboard.png` — Dashboard with stats and department breakdown
> - `screenshots/employees-list.png` — Employee grid with search/filter toolbar
> - `screenshots/add-employee-modal.png` — Add/Edit employee modal
> - `screenshots/validation-errors.png` — Inline validation error states
> - `screenshots/mobile-view.png` — Responsive mobile layout

---

## Folder Structure

```
employee-management-system/
│
├── server.js               # App entry point: middleware, routes, error handlers, server start
├── package.json
├── .gitignore
│
├── config/
│   └── config.js           # Centralized app configuration & constants
│
├── routes/
│   ├── index.js             # Aggregates and mounts all sub-routers
│   └── employeeRoutes.js    # /api/employees route definitions
│
├── controllers/
│   └── employeeController.js  # Request handling logic for each endpoint
│
├── middleware/
│   ├── validateEmployee.js  # Create/update validation middleware
│   └── errorHandler.js      # 404 handler + centralized error handler
│
├── models/
│   └── employeeModel.js     # In-memory data store + CRUD data operations
│
├── utils/
│   ├── apiResponse.js       # sendSuccess / sendError response helpers
│   ├── ApiError.js          # Custom operational error class
│   ├── asyncHandler.js      # Wraps async controllers for error forwarding
│   └── validators.js        # Reusable field-level validation functions
│
├── public/                  # Static frontend assets served by Express
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js           # Fetch wrapper for the backend API
│   │   ├── ui.js             # Toast/modal/navigation/formatting helpers
│   │   └── app.js            # Main frontend app logic (CRUD, search, dashboard)
│   └── images/
│
└── views/                    # Reserved for future server-rendered templates
```

---

## Code Quality Practices

- `const`/`let` only — no `var`
- `async`/`await` throughout, no callback pyramids
- Centralized error handling via a single `globalErrorHandler` middleware
- Reusable validation functions shared across create/update flows
- Clear separation of concerns: routes → middleware → controllers → models
- Consistent naming conventions (camelCase for variables/functions, PascalCase for classes)
- Inline comments explaining non-obvious logic and the purpose of each module
- No duplicated logic between create/update validation (shared `runValidations` helper)

---

## Future Improvements

- Persist data with a real database (MongoDB or PostgreSQL) instead of an in-memory array
- Add authentication & authorization (JWT-based) for protected employee management routes
- Add pagination and sorting to the `GET /api/employees` endpoint
- Add automated tests (Jest + Supertest) for all API endpoints
- Add file upload support for employee profile photos
- Add an audit log / activity history for record changes
- Add role-based access control (Admin, HR, Manager views)
- Add CSV/Excel export of employee records

---

## License

This project is provided as a portfolio/demo project under the MIT License.
