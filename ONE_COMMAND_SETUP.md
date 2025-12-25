# 🎓 Bimika - University Learning Management System

## 📖 Project Overview

**Bimika** is a comprehensive Learning Management System (LMS) designed for universities to manage students, teachers, courses, notices, and educational materials. Built with modern web technologies, it provides a seamless experience for administrators, teachers, and students.

### 🎯 What is Bimika?

Bimika is a full-stack web application that serves as a central hub for university operations:
- **For Administrators:** Manage users, courses, series, and system-wide announcements
- **For Teachers:** Post notices, upload course materials, track enrolled students
- **For Students:** Access course materials, view notices, register for courses

### 🏗️ Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite 5.4 (Fast build tool)
- React Hot Toast (Notifications)
- Modern CSS with responsive design

**Backend:**
- Node.js with Express
- TypeScript for type safety
- MongoDB for database
- JWT for authentication
- Bcrypt for password security

**File Storage:**
- Local storage with real filenames
- Cloudinary support (optional)
- Google Drive integration available

### 🌟 Key Features

✅ **User Management**
- Role-based access control (Admin, Teacher, Student)
- Secure authentication with JWT
- Password reset with OTP via email

✅ **Course Management**
- Create and manage courses
- Assign teachers to courses
- Student enrollment system
- Series-based course eligibility

✅ **Notice System**
- Global and series-specific notices
- File attachments (PDF, Images, Documents)
- Teacher and admin announcements
- Notice tracking and views

✅ **Course Materials**
- Upload study materials (PDF, PPTX, DOCX)
- Download with real filenames
- Material management by teachers
- Student access to enrolled courses

✅ **Series Management**
- Batch/year organization (20, 21, 22, 23 Series)
- Series-specific content delivery
- Enrollment tracking

✅ **Automatic Database Setup**
- Auto-initializes on first run
- Pre-configured test accounts
- Sample data for immediate testing

---

## 🎯 Quick Start

### **One Command - Start Everything**
```bash
npm start
```

This starts both backend and frontend together! ✨

---

## 📋 All Available Commands

```bash
# Start both servers together (RECOMMENDED)
npm start
# or
npm run dev

# Start just the backend
npm run backend

# Start just the frontend
npm run frontend

# Install all dependencies (first time only)
npm run install:all

# Build for production
npm run build

# Manual database initialization
cd backend && npm run seed:init
```

---

## 🪟 Windows Users - Easy Launcher

**Double-click:** `start.bat`

This opens a menu to choose what to run. No terminal knowledge needed! 🎉

---

## 🗄️ Database Architecture

### MongoDB Collections

**Users Collection:**
- Stores all users (Admin, Teachers, Students)
- Role-based data structure
- Password hashing with bcrypt
- OTP management for password reset

**Courses Collection:**
- Course information (code, name, credits)
- Assigned teachers
- Eligible series
- Semester and year info

**Series Collection:**
- Batch management (20, 21, 22, 23 Series)
- Year and semester tracking
- Active/inactive status

**Notices Collection:**
- Announcements and notifications
- File attachments support
- Target audience (global or series-specific)
- Creator tracking

**Course Materials Collection:**
- Study materials for courses
- File metadata (name, URL, size)
- Upload tracking
- Course association

### Automatic Database Initialization

**On First Run:**
1. Server checks if database is empty
2. If empty, automatically creates:
   - 4 Series (20, 21, 22, 23)
   - 1 Admin account
   - 3 Teacher accounts
   - 7 Student accounts
   - 7 Courses (CSE, EEE, MATH)
   - 5 Sample notices
3. All relationships properly configured
4. Ready to use immediately!

**Smart Detection:**
- Only runs if database is empty
- Safe to restart server multiple times
- No data duplication

---

## 🔐 Default Test Credentials

### 👨‍💼 Admin Account
| Email | Password | Access |
|-------|----------|--------|
| admin@bimika.edu | admin123456 | Full system access |

### 👨‍🏫 Teacher Accounts
| Email | Password | Department |
|-------|----------|------------|
| raisul.ruet21@gmail.com | teacher123456 | Computer Science |
| professor.ahmed@bimika.edu | teacher123456 | Electrical Engineering |
| dr.farhana@bimika.edu | teacher123456 | Mathematics |

### 🎓 Student Accounts
| Email | Password | Series |
|-------|----------|--------|
| mdraisagor@gmail.com | student123456 | 21 Series |
| student2023001@bimika.edu | student123456 | 23 Series |
| student2023002@bimika.edu | student123456 | 23 Series |
| student2022001@bimika.edu | student123456 | 22 Series |
| student2022002@bimika.edu | student123456 | 22 Series |
| student2021001@bimika.edu | student123456 | 21 Series |
| student2020001@bimika.edu | student123456 | 20 Series |

⚠️ **Security Note:** Change these passwords before production deployment!

---

## 🚀 Complete Setup Guide

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (v5 or higher, running on localhost:27017)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

### Step 1: Install Dependencies
```bash
# In project root
npm run install:all
```

This installs:
- Root dependencies (concurrently)
- Backend dependencies (Express, MongoDB, JWT, etc.)
- Frontend dependencies (React, Vite, etc.)

### Step 2: Environment Configuration

**Backend (.env file):**
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/bimika

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d

# Email (for OTP)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# OTP
OTP_EXPIRY_TIME=10

# Optional: Cloudinary (for cloud storage)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

**Frontend (.env file):**
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Start MongoDB
```bash
# Windows (if MongoDB installed as service)
net start MongoDB

# Or start manually
mongod

# Verify it's running
mongosh
```

### Step 4: Start the Application
```bash
# Start both servers
npm start
```

### Step 5: Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **MongoDB:** localhost:27017

---

## 📁 Project Structure

```
bimika/
├── package.json                    # Root dependencies & scripts
├── start.bat                       # Windows launcher
├── ONE_COMMAND_SETUP.md           # This file
├── DATABASE_INITIALIZATION.md      # Database setup guide
├── AUTO_DATABASE_SETUP.md         # Auto-init documentation
├── PROJECT_STRUCTURE.md           # Detailed file structure
├── README.md                      # Project readme
├── STARTUP_GUIDE.md              # Getting started guide
│
├── backend/
│   ├── package.json              # Backend dependencies
│   ├── tsconfig.json             # TypeScript config
│   ├── .env                      # Environment variables
│   │
│   └── src/
│       ├── server.ts             # Main server file
│       │
│       ├── config/
│       │   ├── constants.ts      # App constants
│       │   └── database.ts       # MongoDB connection
│       │
│       ├── controllers/
│       │   ├── authController.ts      # Authentication
│       │   ├── adminController.ts     # Admin operations
│       │   ├── courseController.ts    # Course management
│       │   └── noticeController.ts    # Notice management
│       │
│       ├── models/
│       │   ├── User.ts           # User schema
│       │   ├── Course.ts         # Course schema
│       │   ├── Series.ts         # Series schema
│       │   ├── Notice.ts         # Notice schema
│       │   └── CourseMaterial.ts # Material schema
│       │
│       ├── routes/
│       │   ├── authRoutes.ts     # Auth endpoints
│       │   ├── adminRoutes.ts    # Admin endpoints
│       │   ├── courseRoutes.ts   # Course endpoints
│       │   └── noticeRoutes.ts   # Notice endpoints
│       │
│       ├── middleware/
│       │   ├── auth.ts           # JWT authentication
│       │   ├── errorHandler.ts   # Error handling
│       │   └── fileUpload.ts     # File upload config
│       │
│       ├── services/
│       │   ├── cloudinary.ts     # Cloudinary integration
│       │   └── googleDrive.ts    # Google Drive service
│       │
│       ├── seeds/
│       │   ├── initializeDatabase.ts  # Auto-initialization
│       │   └── index.ts               # Manual seeding
│       │
│       ├── scripts/
│       │   └── seedDatabase.ts   # Standalone seed script
│       │
│       └── utils/
│           ├── auth.ts           # Auth utilities
│           └── email.ts          # Email service
│
└── frontend/
    ├── package.json              # Frontend dependencies
    ├── tsconfig.json             # TypeScript config
    ├── vite.config.ts            # Vite configuration
    ├── index.html                # HTML entry point
    │
    └── src/
        ├── main.tsx              # React entry point
        ├── App.tsx               # Main app component
        │
        ├── components/
        │   ├── Layout.tsx        # Layout wrapper
        │   └── Button.tsx        # Reusable button
        │
        ├── pages/
        │   ├── LoginPage.tsx         # Login screen
        │   ├── AdminDashboard.tsx    # Admin interface
        │   ├── TeacherDashboard.tsx  # Teacher interface
        │   └── StudentDashboard.tsx  # Student interface
        │
        ├── services/
        │   └── api.ts            # API client & services
        │
        ├── store/
        │   └── authStore.ts      # Authentication state
        │
        └── types/
            └── index.ts          # TypeScript types
```

---

## 🔄 How It Works

### Authentication Flow
1. User enters credentials on login page
2. Backend validates email/password
3. JWT token generated and returned
4. Token stored in localStorage
5. Token sent with all subsequent requests
6. Middleware validates token for protected routes

### Password Reset Flow
1. User requests password reset
2. System generates 6-digit OTP
3. OTP sent to user's email
4. User enters OTP to verify
5. Temporary token issued
6. User sets new password
7. Password hashed and saved

### File Upload Flow
1. User selects file (Teacher/Admin)
2. File validated (type, size)
3. File saved with timestamp + original name
4. File metadata stored in database
5. File served via Express static middleware
6. Download includes proper filename

### Notice System Flow
1. Teacher/Admin creates notice
2. Selects target audience (global or series)
3. Optional file attachment
4. Notice saved to database
5. Students see relevant notices
6. View tracking implemented

### Course Registration Flow
1. Student browses available courses
2. Filters by series eligibility
3. Selects courses to enroll
4. Backend validates eligibility
5. Enrollment added to student record
6. Course appears in student dashboard

---

## 📊 API Endpoints

### Authentication
```
POST   /api/auth/login                    # Login
POST   /api/auth/request-password-reset   # Request OTP
POST   /api/auth/verify-otp               # Verify OTP
POST   /api/auth/reset-password           # Reset password
POST   /api/auth/change-password          # Change password
GET    /api/auth/profile                  # Get profile
PUT    /api/auth/profile                  # Update profile
```

### Admin
```
POST   /api/admin/teachers                # Create teacher
POST   /api/admin/students                # Create student
GET    /api/admin/users                   # List users
GET    /api/admin/users/:id               # Get user
PUT    /api/admin/users/:id               # Update user
DELETE /api/admin/users/:id               # Delete user
GET    /api/admin/series                  # List series
POST   /api/admin/series                  # Create series
```

### Courses
```
GET    /api/courses                       # List courses
POST   /api/courses                       # Create course
GET    /api/courses/:id                   # Get course
PUT    /api/courses/:id                   # Update course
DELETE /api/courses/:id                   # Delete course
GET    /api/courses/:id/students          # Get enrolled students
GET    /api/courses/:id/materials         # Get course materials
POST   /api/courses/materials/upload      # Upload material
DELETE /api/courses/materials/:id         # Delete material
POST   /api/courses/register              # Student registration
```

### Notices
```
GET    /api/notices                       # List notices
POST   /api/notices                       # Create notice
GET    /api/notices/:id                   # Get notice
PUT    /api/notices/:id                   # Update notice
DELETE /api/notices/:id                   # Delete notice
GET    /api/notices/student/feed          # Student notices
GET    /api/notices/creator/notices       # My notices
```

---

## ⚡ Performance & Optimization

- **Frontend:** Vite for fast HMR (Hot Module Replacement)
- **Backend:** Express with efficient routing
- **Database:** MongoDB indexes on frequently queried fields
- **File Serving:** Express static middleware with proper headers
- **Authentication:** JWT tokens reduce database queries
- **Caching:** Token stored in localStorage for persistence

---

## 🛑 Stopping the Servers

- **If running together:** Press `Ctrl+C` once (stops both)
- **If running separately:** Press `Ctrl+C` in each terminal

---

## ❌ Troubleshooting

### "concurrently not found"
```bash
npm run install:all
```

### "Port already in use"
**Backend (Port 5000):**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Frontend (Port 3000):**
```bash
# Windows  
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "Cannot connect to MongoDB"
1. Ensure MongoDB is running:
   ```bash
   net start MongoDB
   ```
2. Check connection string in `.env`
3. Verify MongoDB is on port 27017

### "Dependencies missing"
```bash
npm run install:all
```

### "Authentication failed"
- Check .env JWT_SECRET is set
- Verify MongoDB is running
- Clear browser localStorage and login again

### "File upload failed"
- Check uploads folder exists: `backend/uploads/`
- Verify folder permissions
- Check file size (max 50MB)

### "Email OTP not working"
- Configure EMAIL_USER and EMAIL_PASS in .env
- Use Gmail App Password (not regular password)
- Check email service settings

### "Database already has data"
To reset and re-initialize:
```bash
mongosh
use bimika
db.dropDatabase()
exit
npm start
```

---

## 🎯 Feature Highlights

### For Administrators
- ✅ Create and manage users (Teachers, Students)
- ✅ Create and manage courses
- ✅ Manage series (batches)
- ✅ Post system-wide announcements
- ✅ View all system data
- ✅ Assign teachers to courses

### For Teachers
- ✅ View assigned courses
- ✅ Upload course materials (PDF, PPTX, DOCX)
- ✅ Post notices (global or series-specific)
- ✅ View enrolled students
- ✅ Manage course content
- ✅ Download/delete materials

### For Students
- ✅ Register for courses
- ✅ View enrolled courses
- ✅ Download course materials
- ✅ Read notices (relevant to their series)
- ✅ Access study materials
- ✅ View course information

---

## 📦 Dependencies

### Backend Dependencies
```json
{
  "express": "^4.18.2",           // Web framework
  "mongoose": "^8.0.0",           // MongoDB ORM
  "bcryptjs": "^2.4.3",           // Password hashing
  "jsonwebtoken": "^9.0.2",       // JWT authentication
  "dotenv": "^16.3.1",            // Environment variables
  "cors": "^2.8.5",               // CORS middleware
  "multer": "^1.4.5-lts.1",       // File uploads
  "nodemailer": "^6.9.7",         // Email service
  "cloudinary": "^2.8.0",         // Cloud storage
  "googleapis": "^169.0.0",       // Google Drive API
  "express-validator": "^7.0.0"   // Input validation
}
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",             // UI library
  "react-dom": "^18.2.0",         // React DOM
  "vite": "^5.4.21",              // Build tool
  "typescript": "^5.2.2",         // Type safety
  "react-hot-toast": "^2.4.1",    // Notifications
  "axios": "^1.6.2"               // HTTP client
}
```

---

## 🌐 Deployment Guide

### Prerequisites for Production
- Node.js hosting (Heroku, DigitalOcean, AWS, etc.)
- MongoDB Atlas (cloud database)
- Domain name (optional)
- SSL certificate (recommended)

### Environment Variables (Production)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bimika
JWT_SECRET=very-strong-secret-key-min-32-chars
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-app-password
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
```

### Build for Production
```bash
# Build frontend
cd frontend
npm run build

# The dist folder contains production files
# Serve with backend or separate hosting
```

### Security Checklist
- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET (min 32 characters)
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Use environment variables
- [ ] Regular security updates

---

## 📚 Additional Documentation

- **DATABASE_INITIALIZATION.md** - Database setup and seeding
- **AUTO_DATABASE_SETUP.md** - Automatic initialization guide
- **PROJECT_STRUCTURE.md** - Detailed file structure
- **STARTUP_GUIDE.md** - Getting started guide
- **README.md** - Project overview

---

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📄 License

This project is for educational purposes.

---

## 🎉 You're All Set!

### Quick Start Checklist
- [ ] MongoDB running on localhost:27017
- [ ] Dependencies installed (`npm run install:all`)
- [ ] Environment variables configured (.env files)
- [ ] Start the application (`npm start`)
- [ ] Open browser to http://localhost:3000
- [ ] Login with test credentials
- [ ] Explore the features!

### Test the System
1. **Login as Admin:** admin@bimika.edu / admin123456
2. **Create a notice** and verify it appears
3. **Login as Teacher:** raisul.ruet21@gmail.com / teacher123456
4. **Upload course material** and test download
5. **Login as Student:** mdraisagor@gmail.com / student123456
6. **View courses and materials**

**Everything working?** You're ready to develop! 🚀

---

## 💡 Tips & Best Practices

### Development
- Keep MongoDB running in background
- Use separate terminals for debugging
- Check browser console for frontend errors
- Check terminal output for backend errors
- Use MongoDB Compass for database visualization

### Code Organization
- Follow existing file structure
- Use TypeScript types
- Add comments for complex logic
- Keep components small and focused
- Use environment variables for config

### Testing
- Test all user roles (Admin, Teacher, Student)
- Test file uploads and downloads
- Verify notice distribution
- Check course enrollment
- Test password reset flow

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Check MongoDB is running
4. Review .env configuration
5. Check terminal output for errors
6. Clear browser cache and localStorage

---

**Happy Learning! 📚✨**
