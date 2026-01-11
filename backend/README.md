# LMS Backend - MVC Architecture with Cloudinary

## Struktur Folder

```
backend/
├── config/                 # Configuration files
│   ├── database.js        # MySQL connection pool
│   └── cloudinary.js      # Cloudinary configuration
├── controllers/           # Business logic
│   ├── AuthController.js
│   ├── CourseController.js
│   ├── UserController.js
│   ├── QuizController.js
│   ├── EnrollmentController.js
│   └── TransactionController.js
├── models/                # Data access layer
│   ├── User.js
│   ├── Course.js
│   ├── Module.js
│   ├── Lesson.js
│   ├── Quiz.js
│   ├── Enrollment.js
│   └── Transaction.js
├── routes/                # API routes
│   ├── auth-routes.js
│   ├── course-routes.js
│   ├── user-routes.js
│   ├── quiz-routes.js
│   ├── enrollment-routes.js
│   └── transaction-routes.js
├── middleware/            # Express middleware
│   ├── auth.js           # JWT authentication
│   └── upload.js         # Multer file upload
├── utils/                 # Utility functions
│   ├── error-handler.js
│   ├── validators.js
│   ├── response.js
│   └── cloudinary-upload.js
├── server.js             # Main server entry point
├── package.json
└── .env.example
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

### 3. Database Setup
Run the SQL schema from `scripts/setup-database.sql`

### 4. Cloudinary Setup
1. Create account at https://cloudinary.com
2. Get your Cloud Name, API Key, and API Secret
3. Add them to `.env`

### 5. Midtrans Setup
1. Register at https://midtrans.com
2. Get your Server Key and Client Key
3. Add them to `.env`

### 6. Start Server
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Auth Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - User logout (protected)

### Course Routes
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (admin/instructor only)
- `PUT /api/courses/:id` - Update course (instructor only)
- `DELETE /api/courses/:id` - Delete course (instructor only)
- `GET /api/courses/instructor/my-courses` - Get instructor's courses (protected)

### User Routes
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)
- `POST /api/users/upload-profile-picture` - Upload profile picture (protected)

### Quiz Routes
- `GET /api/quizzes/:id` - Get quiz details
- `POST /api/quizzes/:id/start` - Start quiz attempt (protected)
- `POST /api/quizzes/attempt/:attemptId/answer` - Submit answer (protected)
- `POST /api/quizzes/attempt/:attemptId/complete` - Complete quiz (protected)

### Enrollment Routes
- `GET /api/enrollments/my-courses` - Get enrolled courses (protected)
- `GET /api/enrollments/:courseId/progress` - Get course progress (protected)
- `POST /api/enrollments/mark-complete` - Mark lesson complete (protected)

### Transaction Routes
- `POST /api/transactions/create` - Create transaction (protected)
- `POST /api/transactions/notification` - Midtrans webhook notification
- `GET /api/transactions/:id` - Get transaction status (protected)
- `GET /api/transactions` - Get user transactions (protected)

## File Upload with Cloudinary

### Supported File Types
- **Images**: JPEG, PNG, GIF, WebP (max 100MB)
- **Videos**: MP4, MPEG, MOV (max 100MB)
- **Documents**: PDF, DOC, DOCX (max 100MB)

### Upload Examples

**Course Thumbnail:**
```javascript
POST /api/courses
Content-Type: multipart/form-data
Authorization: Bearer {token}

{
  "title": "Course Title",
  "description": "Course description",
  "category": "programming",
  "price": 99999,
  "thumbnail": <file>
}
```

**Profile Picture:**
```javascript
POST /api/users/upload-profile-picture
Content-Type: multipart/form-data
Authorization: Bearer {token}

{
  "profilePicture": <file>
}
```

## Error Handling

All endpoints return standardized response format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": null
}
```

## WebSocket Events (Socket.IO)

### Quiz Events
- `join-quiz` - Join quiz session
- `submit-answer` - Submit quiz answer
- `update-leaderboard` - Update quiz leaderboard
- `leave-quiz` - Leave quiz session
- `user-joined` - User joined (broadcast)
- `answer-submitted` - Answer submitted (broadcast)
- `leaderboard-updated` - Leaderboard updated (broadcast)

## Security Notes

1. All sensitive routes require JWT authentication
2. Passwords are hashed using bcryptjs
3. File uploads are validated by type and size
4. Cloudinary stores files with folder organization
5. SQL queries use parameterized queries to prevent injection
6. Environment variables must be configured before deployment
