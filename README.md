# Bimika - University Web Platform

A comprehensive role-based university web platform designed for Admin, Teacher, and Student users. Built with Node.js, Express, MongoDB, and React.

## 📋 Project Overview

Bimika is a modern university management system featuring:

- **Role-Based Access Control**: Admin, Teacher, and Student dashboards
- **Notice Management**: Global and series-specific announcements
- **Course Management**: Course creation and teacher assignment
- **OTP-Based Authentication**: Secure password reset functionality
- **Student Series System**: Series-based content filtering (Echo, Alpha, Beta, etc.)
- **File Attachment Support**: Notice attachments for sharing resources

## 🏗️ System Architecture

### Backend Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + OTP
- **Email**: Nodemailer

### Frontend Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Toast Notifications**: React Hot Toast

## 📁 Project Structure

```
bimika/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── constants.js
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── adminController.js
│   │   │   ├── noticeController.js
│   │   │   └── courseController.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Notice.js
│   │   │   ├── Course.js
│   │   │   └── StudentNoticeView.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── noticeRoutes.js
│   │   │   └── courseRoutes.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── utils/
│   │   │   ├── auth.js
│   │   │   └── email.js
│   │   ├── seeds/
│   │   │   └── index.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── TeacherDashboard.jsx
│   │   │   └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   └── authStore.js
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create .env file** (copy from .env.example):
   ```bash
   cp .env.example .env
   ```

4. **Configure .env** with your settings:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bimika
   JWT_SECRET=your_secret_key
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   ```

5. **Seed the database**:
   ```bash
   npm run seed
   ```

6. **Start the backend**:
   ```bash
   npm run dev
   ```

   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

   Frontend will run on `http://localhost:3000`

## 📊 Database Schema

### Users Collection
- Role-based user management (Admin, Teacher, Student)
- Role-specific fields (teacher.assignedCourses, student.series, etc.)
- OTP for password reset
- JWT authentication

### Notices Collection
- Global and series-specific notices
- Attachments support
- Creator tracking and access control
- View count and priority levels

### Courses Collection
- Course management with multiple teachers
- Series eligibility
- Schedule information
- Active status tracking

### StudentNoticeView Collection
- Track student notice views
- Analytics and engagement metrics
- Unique constraint on student-notice pair

## 🔐 Authentication Flow

### Login
1. User enters email and password
2. Credentials validated against database
3. JWT token issued on success
4. Token stored in localStorage
5. User redirected to dashboard based on role

### Password Reset
1. User requests password reset with email
2. OTP generated and sent via email
3. User verifies OTP
4. User sets new password
5. OTP cleared from database

## 👥 User Roles & Permissions

### Admin
- Create teacher and student accounts
- Manage all courses
- Create global notices
- Assign teachers to courses
- View system statistics
- User management

### Teacher
- View assigned courses
- Create and manage notices (series-specific)
- View course materials
- Track notice views
- Manage class resources

### Student
- View available courses
- Receive global and series-specific notices
- Track notice views
- View course information
- Series-based content filtering

## 📝 Notice Types

### Global Notices
- Visible to all students
- Used for general announcements
- Created by Admin or Teachers

### Series-Specific Notices
- Visible only to students in target series
- Announcement visible to Echo series only
- Multiple series selection supported

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/request-password-reset` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/change-password` - Change password
- `GET /api/auth/profile` - Get user profile

### Admin
- `POST /api/admin/teachers` - Create teacher
- `POST /api/admin/students` - Create student
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId` - Update user
- `POST /api/admin/users/:userId/deactivate` - Deactivate user

### Notices
- `POST /api/notices` - Create notice
- `GET /api/notices` - Get all notices
- `GET /api/notices/student/feed` - Get student notices
- `GET /api/notices/:noticeId` - Get notice details
- `PUT /api/notices/:noticeId` - Update notice
- `DELETE /api/notices/:noticeId` - Delete notice

### Courses
- `POST /api/courses` - Create course
- `GET /api/courses` - Get all courses
- `GET /api/courses/:courseId` - Get course details
- `PUT /api/courses/:courseId` - Update course
- `DELETE /api/courses/:courseId` - Delete course
- `POST /api/courses/:courseId/assign-teacher` - Assign teacher
- `GET /api/courses/teacher/my-courses` - Get teacher courses
- `GET /api/courses/student/my-courses` - Get student courses

## 🧪 Test Credentials

After seeding the database, use these credentials:

**Admin**
- Email: `admin@university.edu`
- Password: `admin123456`

**Teacher**
- Email: `alice@university.edu`
- Password: `teacher123456`

**Student**
- Email: `student1@university.edu`
- Password: `student123456`

## 📦 Features

✅ **Implemented**
- User authentication with JWT
- Role-based access control
- OTP-based password reset
- Notice management (global & series-specific)
- Course management
- Teacher assignment
- Student series filtering
- Database seeding
- API endpoints
- React frontend with routing

⏳ **Future Enhancements**
- File uploads (Cloudinary integration)
- Advanced search and filtering
- Student enrollment system
- Assignment submission system
- Grade management
- Email notifications
- Two-factor authentication
- Admin analytics dashboard
- Mobile app
- Real-time notifications

## 🛠️ Development

### Running Tests (Future)
```bash
cd backend
npm run test
```

### Code Quality
```bash
npm run lint
```

### Build Frontend
```bash
cd frontend
npm run build
```

## 📚 Documentation

- API Documentation: See API Endpoints section
- Database Schema: See Database Schema section
- Authentication: See Authentication Flow section

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For issues and support:
- Create an issue in the repository
- Contact the development team

## 🎯 Project Goals

This platform aims to:
- Simplify university administration
- Improve communication between admins, teachers, and students
- Provide role-based access to relevant information
- Enable efficient course and notice management
- Create a centralized hub for academic information

---

**Version**: 1.0.0  
**Last Updated**: December 2024
