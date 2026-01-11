# Backend Setup Guide

## Prerequisites

- Node.js 16+
- MySQL 8.0+
- npm or yarn

## Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and fill in:
   - Database credentials (MySQL)
   - JWT_SECRET (generate random string)
   - Google OAuth credentials
   - Cloudinary credentials
   - Midtrans credentials

3. **Create database and tables**
   ```bash
   mysql -u root -p lms_db < scripts/setup-database.sql
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## Project Structure

```
backend/
├── config/          # Configuration files
│   ├── database.js  # MySQL connection pool
│   └── cloudinary.js # Cloudinary setup
├── models/          # Database models
│   ├── User.js
│   ├── Course.js
│   ├── Module.js
│   ├── Lesson.js
│   ├── Quiz.js
│   ├── Enrollment.js
│   └── Transaction.js
├── controllers/     # Business logic
│   ├── AuthController.js
│   ├── CourseController.js
│   ├── UserController.js
│   ├── QuizController.js
│   ├── EnrollmentController.js
│   └── TransactionController.js
├── routes/          # API routes
│   ├── auth-routes.js
│   ├── course-routes.js
│   ├── user-routes.js
│   ├── quiz-routes.js
│   ├── enrollment-routes.js
│   └── transaction-routes.js
├── middleware/      # Custom middleware
│   ├── auth.js      # JWT authentication
│   └── upload.js    # Multer file upload
├── utils/           # Utilities
│   ├── cloudinary-upload.js
│   ├── response.js
│   ├── error-handler.js
│   └── validators.js
└── server.js        # Express server entry point
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/google-login` - Google OAuth login

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (admin only)
- `PUT /api/courses/:id` - Update course (admin only)
- `DELETE /api/courses/:id` - Delete course (admin only)

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/profile-picture` - Upload profile picture

### Enrollments
- `GET /api/enrollments/my-courses` - Get user's enrolled courses
- `POST /api/enrollments/:courseId` - Enroll in course

### Transactions
- `POST /api/transactions/create-payment` - Create payment with Midtrans
- `POST /api/transactions/webhook` - Midtrans webhook callback

### Quizzes
- `GET /api/quizzes/:courseId` - Get course quizzes
- `POST /api/quizzes/:id/attempts` - Create quiz attempt
- `POST /api/quizzes/attempts/:id/submit` - Submit quiz answers

## Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=lms_db

# JWT
JWT_SECRET=your_jwt_secret_key

# Frontend
FRONTEND_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Midtrans
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
MIDTRANS_ENV=sandbox
```

## Features Implemented

✅ User authentication (email/password + Google OAuth)
✅ Course management (CRUD)
✅ Course enrollment
✅ Lesson tracking and progress
✅ Quiz system with real-time WebSocket support
✅ Payment integration with Midtrans
✅ File upload to Cloudinary
✅ JWT token management
✅ MVC architecture with proper separation of concerns
✅ Error handling and validation
