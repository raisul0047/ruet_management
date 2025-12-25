# Frontend Setup & Usage

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
```

## 📖 Project Structure

```
src/
├── components/
│   └── Layout.jsx           # Main layout wrapper
├── pages/
│   ├── LoginPage.jsx        # Login page
│   ├── AdminDashboard.jsx   # Admin dashboard
│   ├── TeacherDashboard.jsx # Teacher dashboard
│   └── StudentDashboard.jsx # Student dashboard
├── services/
│   └── api.js               # API client and services
├── store/
│   └── authStore.js         # Zustand auth store
├── hooks/
│   └── useAuth.js           # Auth hook
├── App.jsx                  # Main app component
├── App.css                  # Global styles
├── main.jsx                 # Entry point
└── index.css                # Reset styles
```

## 🔐 Authentication

### Login Flow
1. User navigates to `/login`
2. Enters email and password
3. On successful login, JWT token is stored in localStorage
4. User is redirected to their dashboard based on role

### Protected Routes
Routes are protected based on user roles:
- `/admin/dashboard` - Admin only
- `/teacher/dashboard` - Teacher only
- `/student/dashboard` - Student only

Unauthorized users are redirected to login page.

## 🎨 Styling

### CSS Architecture
- Global styles in `App.css` and `index.css`
- CSS Variables for theming
- Mobile-responsive design
- Component-specific styles included in CSS files

### Color Scheme
```css
--primary-color: #2563eb (Blue)
--secondary-color: #1e40af (Dark Blue)
--success-color: #10b981 (Green)
--danger-color: #ef4444 (Red)
--warning-color: #f59e0b (Orange)
--info-color: #3b82f6 (Light Blue)
```

## 📊 Components

### LoginPage
- Email and password input
- Login form submission
- Error handling with toast notifications
- Test credentials display
- Link to forgot password

### AdminDashboard
- Multiple tabs (Dashboard, Users, Courses, Notices)
- Student count statistics by series
- User management section
- Course management section
- Notice management section

### TeacherDashboard
- My Courses section
- Assigned course cards
- My Notices section
- Notice list with preview

### StudentDashboard
- Notices feed
- Series-specific notice filtering
- Global notice display
- Priority badges on notices
- Creator and date information

## 🔌 API Integration

### API Service (api.js)
Provides pre-configured axios instance with:
- Base URL configuration
- Automatic JWT token injection
- Error handling
- Request/response interceptors

### API Services
```javascript
// Auth
authService.login()
authService.requestPasswordReset()
authService.verifyOTP()
authService.resetPassword()
authService.changePassword()
authService.getProfile()
authService.updateProfile()

// Notices
noticeService.createNotice()
noticeService.getNotices()
noticeService.getStudentNotices()
noticeService.getNoticeById()
noticeService.updateNotice()
noticeService.deleteNotice()

// Courses
courseService.createCourse()
courseService.getCourses()
courseService.getCourseById()
courseService.updateCourse()
courseService.deleteCourse()

// Admin
adminService.createTeacher()
adminService.createStudent()
adminService.getUsers()
adminService.getStudentCountBySerires()
```

## 🎯 Features

### Current Features
- ✅ User authentication and login
- ✅ Role-based dashboards
- ✅ Notice feed for students
- ✅ Course listing
- ✅ User profile management
- ✅ Toast notifications for user feedback

### Features to Implement
- 🔜 File upload and attachment display
- 🔜 Advanced search and filtering
- 🔜 Assignment submission system
- 🔜 Grade management
- 🔜 User account creation form (Admin)
- 🔜 Course management interface
- 🔜 Notice creation form
- 🔜 Real-time notifications
- 🔜 Export to PDF functionality
- 🔜 Calendar view for events

## 🧪 Testing

### Test Credentials
```
Admin
Email: admin@university.edu
Password: admin123456

Teacher
Email: alice@university.edu
Password: teacher123456

Student
Email: student1@university.edu
Password: student123456
```

### Common Testing Scenarios
1. **Login Flow**: Use test credentials to login
2. **Dashboard Access**: Verify role-based dashboard access
3. **Notice Feed**: Check student notice visibility
4. **Series Filtering**: Verify series-based content

## 📱 Responsive Design

The application is mobile-responsive with breakpoints:
- Desktop: 1024px and above
- Tablet: 768px to 1023px
- Mobile: Below 768px

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Environment Configuration
For production, create a `.env.production`:
```
VITE_API_URL=https://api.yourdomain.com
```

### Deployment Options
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages
- Self-hosted (nginx/apache)

## 🔧 Development

### Hot Module Replacement (HMR)
Vite provides HMR for instant updates during development.

### Debugging
- Use React DevTools browser extension
- Use browser console for debugging
- Check network tab for API calls
- Use Zustand DevTools for state inspection

## 📦 Dependencies

### Main Dependencies
- **react**: UI library
- **react-dom**: DOM rendering
- **react-router-dom**: Routing
- **axios**: HTTP client
- **zustand**: State management
- **react-hot-toast**: Toast notifications
- **date-fns**: Date formatting

### Dev Dependencies
- **vite**: Build tool
- **@vitejs/plugin-react**: React support for Vite

## 🛠️ Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎓 Learning Resources

### Recommended Resources
- React Docs: https://react.dev
- React Router: https://reactrouter.com
- Zustand: https://github.com/pmndrs/zustand
- Axios: https://axios-http.com
- Vite: https://vitejs.dev

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📞 Support

For issues or questions:
- Check existing issues
- Create a new issue with detailed description
- Contact the development team

---

**Version**: 1.0.0  
**Last Updated**: December 2024
