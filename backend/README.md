# Backend Setup & API Documentation

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bimika?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here_min_32_chars
JWT_EXPIRE=7d
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_specific_password
OTP_EXPIRY_TIME=600
NODE_ENV=development
```

### 3. Seed Database
```bash
npm run seed
```

This will create:
- 1 Admin account
- 3 Teacher accounts
- 4 Sample courses
- 15 Student accounts (distributed across series)
- 4 Sample notices

### 4. Start Development Server
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## 📚 API Reference

### Authentication Endpoints

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@university.edu",
  "password": "admin123456"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ...user_object },
    "token": "jwt_token_here"
  }
}
```

#### Request Password Reset
```
POST /api/auth/request-password-reset
Content-Type: application/json

{
  "email": "admin@university.edu"
}

Response:
{
  "success": true,
  "message": "OTP sent to registered email",
  "data": { "email": "admin@university.edu" }
}
```

#### Verify OTP
```
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "admin@university.edu",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "OTP verified successfully",
  "data": { "tempToken": "temporary_jwt_token" }
}
```

#### Reset Password
```
POST /api/auth/reset-password
Authorization: Bearer {tempToken}
Content-Type: application/json

{
  "newPassword": "newPassword123456",
  "confirmPassword": "newPassword123456"
}

Response:
{
  "success": true,
  "message": "Password reset successfully"
}
```

#### Change Password
```
POST /api/auth/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "currentPassword": "admin123456",
  "newPassword": "newPassword123456",
  "confirmPassword": "newPassword123456"
}

Response:
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### Get Profile
```
GET /api/auth/profile
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": { ...user_object }
}
```

#### Update Profile
```
PUT /api/auth/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "New Name",
  "phone": "1234567890"
}

Response:
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ...updated_user_object }
}
```

### Admin Endpoints

#### Create Teacher
```
POST /api/admin/teachers
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "email": "newteacher@university.edu",
  "fullName": "John Doe",
  "phone": "1234567890",
  "department": "Computer Science",
  "assignedCourses": ["courseId1", "courseId2"]
}

Response:
{
  "success": true,
  "message": "Teacher account created successfully",
  "data": { ...teacher_object }
}
```

#### Create Student
```
POST /api/admin/students
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "email": "newstudent@university.edu",
  "fullName": "Jane Smith",
  "phone": "1234567890",
  "series": "Echo",
  "enrolledCourses": ["courseId1"]
}

Response:
{
  "success": true,
  "message": "Student account created successfully",
  "data": { ...student_object }
}
```

#### Get All Users
```
GET /api/admin/users?role=student&series=Echo&isActive=true
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "data": [ ...users_array ]
}
```

#### Get User by ID
```
GET /api/admin/users/{userId}
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "data": { ...user_object }
}
```

#### Update User
```
PUT /api/admin/users/{userId}
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "fullName": "Updated Name",
  "phone": "9876543210",
  "department": "New Department"
}

Response:
{
  "success": true,
  "message": "User updated successfully",
  "data": { ...updated_user_object }
}
```

#### Deactivate User
```
POST /api/admin/users/{userId}/deactivate
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "message": "User deactivated successfully",
  "data": { ...user_object }
}
```

#### Get Students Count by Series
```
GET /api/admin/students/series/count
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "data": {
    "Echo": 3,
    "Alpha": 4,
    "Beta": 2,
    "Gamma": 3,
    "Delta": 3
  }
}
```

### Notice Endpoints

#### Create Notice
```
POST /api/notices
Authorization: Bearer {admin_or_teacher_token}
Content-Type: application/json

{
  "title": "Important Announcement",
  "content": "This is the notice content",
  "type": "global",  // or "series"
  "targetSeries": ["Echo", "Alpha"],  // only if type is "series"
  "priority": "high",  // low, medium, high
  "tags": ["exam", "announcement"],
  "relatedCourse": "courseId",
  "expiryDate": "2024-12-25T23:59:59Z"
}

Response:
{
  "success": true,
  "message": "Notice created successfully",
  "data": { ...notice_object }
}
```

#### Get All Notices
```
GET /api/notices?type=global&series=Echo&page=1&limit=10
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [ ...notices_array ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

#### Get Student Notices
```
GET /api/notices/student/feed?page=1&limit=10
Authorization: Bearer {student_token}

Response:
{
  "success": true,
  "data": [ ...notices_array ],
  "pagination": { ...pagination }
}
```

#### Get Notice by ID
```
GET /api/notices/{noticeId}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": { ...notice_object }
}
```

#### Update Notice
```
PUT /api/notices/{noticeId}
Authorization: Bearer {creator_or_admin_token}
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content",
  "priority": "medium"
}

Response:
{
  "success": true,
  "message": "Notice updated successfully",
  "data": { ...updated_notice_object }
}
```

#### Delete Notice
```
DELETE /api/notices/{noticeId}
Authorization: Bearer {creator_or_admin_token}

Response:
{
  "success": true,
  "message": "Notice deleted successfully"
}
```

#### Get Notice Views
```
GET /api/notices/{noticeId}/views
Authorization: Bearer {creator_or_admin_token}

Response:
{
  "success": true,
  "data": {
    "notice": { ...notice_object },
    "views": [ ...student_views ],
    "totalViews": 15
  }
}
```

#### Get My Notices
```
GET /api/notices/creator/notices?page=1&limit=10
Authorization: Bearer {teacher_or_admin_token}

Response:
{
  "success": true,
  "data": [ ...notices_array ],
  "pagination": { ...pagination }
}
```

### Course Endpoints

#### Create Course
```
POST /api/courses
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "courseCode": "CS101",
  "courseName": "Introduction to Programming",
  "description": "Learn programming basics",
  "credits": 3,
  "assignedTeachers": ["teacherId1"],
  "eligibleSeries": ["Echo", "Alpha"],
  "semester": "Fall 2024",
  "schedule": {
    "day": "Monday",
    "time": "10:00 AM",
    "room": "A101"
  }
}

Response:
{
  "success": true,
  "message": "Course created successfully",
  "data": { ...course_object }
}
```

#### Get All Courses
```
GET /api/courses?isActive=true&series=Echo
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [ ...courses_array ]
}
```

#### Get Course by ID
```
GET /api/courses/{courseId}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": { ...course_object }
}
```

#### Update Course
```
PUT /api/courses/{courseId}
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "courseName": "Updated Name",
  "credits": 4,
  "semester": "Spring 2025"
}

Response:
{
  "success": true,
  "message": "Course updated successfully",
  "data": { ...updated_course_object }
}
```

#### Delete Course
```
DELETE /api/courses/{courseId}
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "message": "Course deleted successfully"
}
```

#### Assign Teacher to Course
```
POST /api/courses/{courseId}/assign-teacher
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "teacherId": "teacherId"
}

Response:
{
  "success": true,
  "message": "Teacher assigned to course successfully",
  "data": { ...course_object }
}
```

#### Remove Teacher from Course
```
POST /api/courses/{courseId}/remove-teacher
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "teacherId": "teacherId"
}

Response:
{
  "success": true,
  "message": "Teacher removed from course successfully",
  "data": { ...course_object }
}
```

#### Get Teacher's Courses
```
GET /api/courses/teacher/my-courses
Authorization: Bearer {teacher_token}

Response:
{
  "success": true,
  "data": [ ...courses_array ]
}
```

#### Get Student's Courses
```
GET /api/courses/student/my-courses
Authorization: Bearer {student_token}

Response:
{
  "success": true,
  "data": [ ...courses_array ]
}
```

#### Get Series Courses
```
GET /api/courses/series/{series}/courses
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [ ...courses_array ]
}
```

## 🔑 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer {jwt_token}
```

Tokens expire after 7 days (configurable via JWT_EXPIRE).

## ⚠️ Error Handling

All endpoints return error responses in this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP Status Codes:
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## 🧪 Testing with cURL

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@university.edu","password":"admin123456"}'
```

### Test Get Profile
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer {jwt_token}"
```

## 📝 Notes

- Passwords must be at least 8 characters long
- OTP is valid for 10 minutes (configurable)
- Student series values: Echo, Alpha, Beta, Gamma, Delta
- Course credits: 1-6
- Notice priority: low, medium, high
