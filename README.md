# LabVault -- Laboratory Equipment Management System

A full-stack MERN application designed to simplify laboratory equipment
inventory, borrowing workflows, maintenance tracking, and resource
management through a centralized platform.

**Inventory Management · Equipment Borrowing · Maintenance Tracking ·
Role-Based Access**

------------------------------------------------------------------------

## Overview

LabVault provides a centralized system for managing laboratory resources
and equipment. It enables administrators and lab assistants to maintain
inventory, manage borrowing requests, and track maintenance activities,
while students can browse available equipment, request resources, and
report equipment issues.

The application is built using the MERN stack with JWT authentication,
role-based authorization, MongoDB data persistence, and a responsive
React interface.

## Key Features

### 1. Authentication & Role Management

-   User registration and login.
-   JWT-based authentication.
-   Password hashing using bcrypt.
-   Role-based access control.
-   Three user roles: Admin, Lab Assistant, and Student.
-   Protected API endpoints.

### 2. Equipment Inventory

-   Add, update, view, and delete equipment.
-   Maintain equipment details such as asset code, category, and
    location.
-   Search equipment by name, asset code, and location.
-   Filter equipment by category and availability.
-   Track equipment status:
    -   Available
    -   Borrowed
    -   Maintenance

### 3. Equipment Borrowing

-   Students can submit borrowing requests.
-   Requests include borrowing purpose and expected return date.
-   Admins and Lab Assistants can approve or reject requests.
-   Equipment status updates automatically after approval.
-   Return workflow restores equipment availability.
-   Prevents borrowing equipment that is unavailable.

### 4. Maintenance Management

-   Submit equipment damage and maintenance reports.
-   Assign issue priority: Low, Medium, or High.
-   Track maintenance progress:
    -   Reported
    -   In Progress
    -   Resolved
-   Update resolution notes.
-   Equipment availability is restored after maintenance is resolved.

### 5. Dashboard & Analytics

-   Equipment inventory statistics.
-   Available and borrowed equipment overview.
-   Pending borrowing requests.
-   Active maintenance information.
-   Charts for equipment status, borrowing requests, and maintenance
    priorities.

### 6. User Management

-   View registered users.
-   Search and filter users.
-   Change user roles.
-   Delete eligible user accounts.
-   Prevent deletion of the last administrator.
-   Protect accounts with active borrowing requests or unresolved
    maintenance reports.

------------------------------------------------------------------------

## User Roles & Permissions

  Feature                      Admin   Lab Assistant   Student
  --------------------------- ------- --------------- ---------
  View dashboard                Yes         Yes          Yes
  View equipment                Yes         Yes          Yes
  Add equipment                 Yes         Yes          No
  Update equipment              Yes         Yes          No
  Delete equipment              Yes         No           No
  Request equipment             No          No           Yes
  Approve / Reject requests     Yes         Yes          No
  Return equipment              Yes         Yes          No
  Report maintenance            Yes         Yes          Yes
  Update maintenance status     Yes         Yes          No
  View analytics                Yes         Yes          No
  Manage users                  Yes         No           No

------------------------------------------------------------------------

## Technology Stack

  Component             Technology
  --------------------- ----------------------------
  Frontend              React.js, Vite
  Styling               Tailwind CSS
  Backend               Node.js, Express.js
  Database              MongoDB
  ODM                   Mongoose
  Authentication        JSON Web Tokens
  Password Security     bcrypt
  Request Validation    Zod
  HTTP Client           Axios
  Data Visualization    Recharts
  Notifications         React Hot Toast
  Security Middleware   Helmet, Express Rate Limit
  Version Control       Git & GitHub

------------------------------------------------------------------------

## Application Architecture

<img width="546" height="1806" alt="image" src="https://github.com/user-attachments/assets/5aa57896-4645-455f-a0a2-2765915835a8" />


### Main Application Workflow

<img width="1692" height="2058" alt="image" src="https://github.com/user-attachments/assets/93319cfa-d8af-4ff9-a3eb-152c7187a5ef" />


------------------------------------------------------------------------

## Project Structure

``` text
LabVault/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── equipmentController.js
│   │   ├── borrowController.js
│   │   ├── maintenanceController.js
│   │   ├── dashboardController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── validate.js
│   │   └── validateObjectId.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Equipment.js
│   │   ├── BorrowRequest.js
│   │   └── Maintenance.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── equipmentRoutes.js
│   │   ├── borrowRoutes.js
│   │   ├── maintenanceRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── validators/
│   │   └── schemas.js
│   │
│   ├── scripts/
│   │   └── promoteAdmin.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

------------------------------------------------------------------------

## Installation & Setup

### Prerequisites

-   Node.js (LTS recommended)
-   npm
-   MongoDB Atlas account or local MongoDB instance
-   Git

### Step 1: Clone the repository

``` bash
git clone https://github.com/siddhantmborude/LabVault.git
cd LabVault
```

### Step 2: Configure the backend

``` bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

``` env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the example values with your own configuration.

Start the backend:

``` bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### Step 3: Configure the frontend

Open another terminal from the project root:

``` bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

### Step 4: Access the application

Open the frontend URL in your browser and register an account.

New registrations receive the Student role by default. An existing
account can be promoted to Admin using the backend promotion script.

------------------------------------------------------------------------

## REST API Documentation

All endpoints use the `/api` prefix.

### Authentication

  Method   Endpoint           Description
  -------- ------------------ --------------------
  POST     `/auth/register`   Register a student
  POST     `/auth/login`      User login

### Equipment

  Method   Endpoint           Description
  -------- ------------------ --------------------
  GET      `/equipment`       Retrieve equipment
  POST     `/equipment`       Add equipment
  PUT      `/equipment/:id`   Update equipment
  DELETE   `/equipment/:id`   Delete equipment

### Borrowing

  Method   Endpoint                Description
  -------- ----------------------- -----------------------------
  GET      `/borrow`               Retrieve borrowing requests
  POST     `/borrow`               Submit a borrowing request
  PUT      `/borrow/:id/approve`   Approve a request
  PUT      `/borrow/:id/reject`    Reject a request
  PUT      `/borrow/:id/return`    Return equipment

### Maintenance

  Method   Endpoint             Description
  -------- -------------------- ------------------------------
  GET      `/maintenance`       Retrieve maintenance reports
  POST     `/maintenance`       Report an equipment issue
  PUT      `/maintenance/:id`   Update maintenance status

### Dashboard

  Method   Endpoint             Description
  -------- -------------------- -------------------------------
  GET      `/dashboard/stats`   Retrieve dashboard statistics

### User Management

  Method   Endpoint            Description
  -------- ------------------- ---------------------------
  GET      `/users`            Retrieve registered users
  PUT      `/users/:id/role`   Update a user's role
  DELETE   `/users/:id`        Delete an eligible user

Protected endpoints require an authorization header:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

------------------------------------------------------------------------

## Security & Data Validation

LabVault incorporates several security and validation mechanisms:

-   JWT authentication for protected routes.
-   bcrypt password hashing.
-   Role-based authorization.
-   Zod request validation.
-   MongoDB schema validation through Mongoose.
-   Helmet security headers.
-   Express rate limiting.
-   Duplicate asset code prevention.
-   ObjectId format validation.
-   Server-side borrowing and maintenance eligibility checks.

------------------------------------------------------------------------

## Screenshots

### Admin Dashboard
![Admin Dashboard](screenshots/dashboard.png)

### Login Page
![Login](screenshots/login.png)

### Admin Dashboard
![Dashboard](screenshots/dashboard.png)

### Equipment Inventory
![Equipment](screenshots/equipment.png)

### Borrowing Requests
![Requests](screenshots/requests.png)

### Maintenance Management
![Maintenance](screenshots/maintenance.png)

### Analytics Dashboard
![Analytics](screenshots/analytics.png)

### User Management
![Users](screenshots/users.png)


------------------------------------------------------------------------

## Future Enhancements

-   Email notifications for borrowing approvals and maintenance updates.
-   QR code-based equipment identification.
-   Equipment borrowing history and downloadable reports.
-   Advanced inventory reporting.
-   Automated overdue return reminders.

------------------------------------------------------------------------
## AI Development Experience – Code0

CodeZero (Code0), developed by Frigga Cloud Labs, was used as an AI-assisted development tool during the examination and review of the LabVault application.

### Code0 Development Activities

| No. | Development Activity | Purpose |
|---|---|---|
| 1 | Application Architecture Analysis | Understand the MERN architecture, project structure and API organization. |
| 2 | Authentication Workflow Analysis | Examine JWT authentication, protected routes and role-based access. |
| 3 | Equipment Borrowing Workflow | Trace request creation, approval, rejection and equipment availability updates. |
| 4 | Maintenance Workflow Analysis | Understand maintenance reporting, status updates and equipment restoration. |
| 5 | Code Quality Review | Examine validation, error handling, security and maintainability. |

### Independent Verification

Code suggestions and explanations were reviewed against the actual LabVault source code. Relevant controllers, routes, models and frontend components were inspected to verify the described implementation.

Any suggested changes were to be reviewed and tested before acceptance.

### Outcome

The Code0 activities were intended to improve understanding of the existing application architecture, trace important workflows and identify potential areas for improvement.

**Note:** Specific Code0 outputs, independently verified findings and final outcomes should be recorded for each activity based on the actual sessions performed.

------------------------------------------------------------------------

## Author

**Siddhant Borude**

Computer Engineering \| MERN Stack Development

GitHub: [@siddhantmborude](https://github.com/siddhantmborude)

**Project Repository:**
[LabVault](https://github.com/siddhantmborude/LabVault)

------------------------------------------------------------------------
