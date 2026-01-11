# SANTRIKODING LMS - Setup Guide

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Environment Variables
Create `.env.local` file:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=your_midtrans_key
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 3. Run Development Server
```bash
npm run dev
```

Access at: http://localhost:3000

**Routes:**
- `/` - Landing Page (Homepage)
- `/auth/login` - Login Page
- `/auth/register` - Register Page
- `/dashboard` - User Dashboard (Protected)
- `/dashboard/admin/courses` - Admin Courses (Admin only)
- `/explore` - Explore Courses

### 4. Clear Cache if Needed
If you see old pages:
1. Clear browser cache (Ctrl+Shift+Delete)
2. Restart dev server (Ctrl+C then `npm run dev`)

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Variables
Create `.env` file with:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=lms_db
PORT=5000
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

### 3. Database Setup
```bash
mysql -u root -p < scripts/setup-database.sql
```

### 4. Run Development Server
```bash
npm run dev
```

Access API at: http://localhost:5000/api

## Architecture

### Frontend (Next.js)
```
frontend/
├── app/
│   ├── page.tsx              # Landing Page
│   ├── layout.tsx            # Root Layout
│   ├── globals.css           # Design Tokens & Styles
│   ├── auth/
│   │   ├── layout.tsx        # Auth Layout
│   │   ├── login/page.tsx    # Login Page
│   │   └── register/page.tsx # Register Page
│   ├── dashboard/
│   │   ├── page.tsx          # User Dashboard
│   │   ├── admin/            # Admin Pages
│   │   ├── courses/          # User Courses
│   │   └── settings/         # User Settings
│   └── explore/              # Explore Courses
├── components/
│   ├── auth/                 # Auth Components
│   └── ui/                   # Reusable UI Components
├── lib/
│   ├── auth.ts               # Auth Utils
│   ├── payment.ts            # Payment Utils
│   ├── quiz-socket.ts        # WebSocket Utils
│   └── ...                   # Other Utils
└── package.json
```

### Backend (Express.js)
```
backend/
├── config/
│   ├── database.js           # MySQL Pool
│   └── cloudinary.js         # Cloudinary Setup
├── middleware/
│   ├── auth.js               # JWT Middleware
│   └── upload.js             # File Upload Middleware
├── models/
│   ├── User.js
│   ├── Course.js
│   ├── Quiz.js
│   ├── Enrollment.js
│   └── Transaction.js
├── controllers/
│   ├── AuthController.js
│   ├── CourseController.js
│   ├── UserController.js
│   ├── QuizController.js
│   ├── EnrollmentController.js
│   └── TransactionController.js
├── routes/
│   ├── auth-routes.js
│   ├── course-routes.js
│   ├── user-routes.js
│   ├── quiz-routes.js
│   ├── enrollment-routes.js
│   └── transaction-routes.js
├── utils/
│   ├── cloudinary-upload.js  # Cloudinary Helpers
│   ├── response.js           # Response Formatter
│   ├── error-handler.js      # Error Handling
│   └── validators.js         # Input Validators
├── server.js                 # Entry Point
└── package.json
```

## Technology Stack

### Frontend
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Socket.IO Client
- Google OAuth
- Midtrans Payment

### Backend
- Express.js
- Node.js
- MySQL
- JWT Authentication
- Socket.IO (WebSocket)
- Cloudinary (Image Upload)
- Midtrans API

## Features Implemented

✅ **Authentication**
- Email/Password Login & Register
- Google OAuth
- JWT Token Management
- Protected Routes

✅ **Course Management**
- Admin: Create, Read, Update, Delete Courses
- User: Browse, Enroll, Learn Courses
- Modules & Lessons Structure
- Video Embedding

✅ **Real-time Quiz**
- Practice Quiz Mode
- Live Quiz with WebSocket
- Leaderboard (Top 10)
- Instant Scoring

✅ **Payment**
- Midtrans Integration
- Multiple Payment Methods
- Transaction Management
- Auto-enrollment After Payment

✅ **User Profile**
- Update Profile Information
- Profile Picture Upload to Cloudinary
- Progress Tracking

✅ **File Management**
- Cloudinary Integration
- Course Thumbnails Upload
- Profile Pictures Upload
- Document Upload Support

## Troubleshooting

### 1. Frontend showing login page instead of landing page
- Clear browser cache (Ctrl+Shift+Delete)
- Restart dev server (Ctrl+C then `npm run dev`)
- Check that `/app/page.tsx` exists and has landing page content

### 2. API Connection Failed
- Ensure backend is running on port 5000
- Check NEXT_PUBLIC_API_URL in .env.local
- Check backend CORS settings

### 3. Database Connection Error
- Verify MySQL is running
- Check DB credentials in .env
- Run database setup script

### 4. Cloudinary Upload Not Working
- Verify cloudinary credentials in backend .env
- Check file size (max 100MB)
- Verify internet connection

### 5. Google OAuth Not Working
- Verify NEXT_PUBLIC_GOOGLE_CLIENT_ID is correct
- Check Google Console allowed redirect URIs
- Include http://localhost:3000 in allowed URIs
