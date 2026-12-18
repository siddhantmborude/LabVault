# LabVault – Laboratory Equipment Management System

A MERN-stack web application for managing laboratory equipment, borrowing requests, equipment returns, and maintenance reports.

## Features

### Authentication and Roles
- Secure registration and login using JWT authentication.
- Password hashing using bcrypt.
- Role-based access for Admin, Lab Assistant, and Student.
- Protected API routes.

### Equipment Management
- Add, update, view, and delete equipment.
- Search equipment by name, asset code, or location.
- Filter equipment by category and availability.
- Track equipment status: Available, Borrowed, and Maintenance.

### Borrowing Management
- Students can submit equipment borrowing requests with a purpose and expected return date.
- Admins and Lab Assistants can approve or reject requests.
- Approved equipment is automatically marked as Borrowed.
- Returned equipment becomes Available again.

### Maintenance Management
- Submit equipment damage and maintenance reports.
- Assign Low, Medium, or High priority.
- Track reports through Reported, In Progress, and Resolved statuses.
- Equipment becomes available again after maintenance is resolved.

### Dashboard and Analytics
- Equipment statistics and borrowing summaries.
- Maintenance overview.
- Charts for equipment status, borrowing requests, and maintenance priority.

### User Management
- View registered users.
- Update user roles.
- Delete eligible user accounts.
- Prevent deletion of the last administrator and users with active requests or unresolved maintenance reports.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| HTTP Client | Axios |
| Charts | Recharts |
| Notifications | React Hot Toast |
| Security | Helmet, CORS, Express Rate Limit |

## Project Structure

```text
LabVault/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── validators/
│   ├── .env
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd LabVault
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## API Endpoints

All API endpoints use the `/api` prefix.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a student |
| POST | `/auth/login` | Authenticate user |
| GET | `/equipment` | Get equipment |
| POST | `/equipment` | Add equipment |
| PUT | `/equipment/:id` | Update equipment |
| DELETE | `/equipment/:id` | Delete equipment |
| GET | `/borrow` | Get borrowing requests |
| POST | `/borrow` | Create borrowing request |
| PUT | `/borrow/:id/approve` | Approve request |
| PUT | `/borrow/:id/reject` | Reject request |
| PUT | `/borrow/:id/return` | Return equipment |
| GET | `/maintenance` | Get maintenance reports |
| POST | `/maintenance` | Report equipment issue |
| PUT | `/maintenance/:id` | Update maintenance status |
| GET | `/dashboard/stats` | Get dashboard statistics |
| GET | `/users` | Get registered users |
| PUT | `/users/:id/role` | Update user role |
| DELETE | `/users/:id` | Delete user |

Protected endpoints require a JWT Bearer token.

## Security and Validation

- Passwords are hashed before database storage.
- JWT authentication protects private endpoints.
- Role-based authorization restricts sensitive operations.
- Zod validates incoming request data.
- Express Rate Limit limits API requests.
- Helmet adds HTTP security headers.
- Duplicate equipment asset codes are prevented.
- Borrowing and maintenance operations enforce equipment availability rules.

## Screenshots

Add actual application screenshots to a `screenshots/` directory and include them here.

Suggested screenshots:
1. Login and registration.
2. Admin dashboard.
3. Equipment inventory.
4. Borrowing requests.
5. Maintenance management.
6. Analytics dashboard.
7. User management.

## Development

This project was developed as a practical MERN-stack application demonstrating frontend development, REST API development, database integration, authentication, authorization, validation, and workflow management.

## License

This project is intended for educational and demonstration purposes.