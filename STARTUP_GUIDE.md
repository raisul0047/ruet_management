# 🚀 Quick Start Guide

## First Time Setup

### Install all dependencies (one time only)
```bash
npm run install:all
```

This will install dependencies for:
- Root directory (concurrently package)
- Backend (`/backend`)
- Frontend (`/frontend`)

---

## Running the Project

### Option 1: Run Both Servers Together (Recommended ✅)
```bash
npm run dev
```

This will start:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173 (or shown in terminal)

Both servers run in parallel in the same terminal window.

---

### Option 2: Run Servers Separately

#### Start only Backend
```bash
npm run backend
```

#### Start only Frontend
```bash
npm run frontend
```

---

### Option 3: Just Run Everything
```bash
npm start
```

Same as `npm run dev` - runs both servers together.

---

## Available Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Run backend + frontend together |
| `npm run backend` | Run only backend server |
| `npm run frontend` | Run only frontend server |
| `npm start` | Same as `npm run dev` |
| `npm run build` | Build frontend for production |
| `npm run install:all` | Install all dependencies |

---

## Stopping the Servers

### If running together (`npm run dev`)
- Press `Ctrl+C` in the terminal
- Both servers will stop together

### If running separately
- Press `Ctrl+C` in each terminal separately

---

## Troubleshooting

### Port Already in Use
If you get a "port already in use" error:

**For Backend (port 5000):**
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**For Frontend (port 5173):**
```bash
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

### Dependencies Not Installed
If you get module not found errors:
```bash
npm run install:all
```

---

### Need Fresh Install
```bash
# Clean install
npm run install:all

# Then run
npm run dev
```

---

## Project Structure

```
bimika/
├── package.json          ← Root package with scripts
├── backend/              ← Node.js/Express server (port 5000)
├── frontend/             ← React/TypeScript app (port 5173)
└── README.md
```

---

## Default Credentials (For Testing)

### Admin
- Email: `admin@example.com`
- Password: `admin123`

### Teacher
- Email: `raisul.ruet21@gmail.com`
- Password: `teacher01`

### Student
- Email: `mdraisagor@gmail.com`
- Password: `student01`

---

## Features

✅ Notice Management (Create, Edit, Delete)  
✅ File Attachments on Notices  
✅ Series-specific Notices  
✅ Course Assignment  
✅ User Management (Admin, Teacher, Student)  
✅ Authentication & Authorization  
✅ Responsive Dashboard  

---

## Next Steps

1. **First time?** Run: `npm run install:all`
2. **Then run:** `npm run dev`
3. **Open browser:** http://localhost:5173
4. **Login** with credentials above
5. **Start using the app!**

---

## Support

For issues:
1. Check the terminal output for error messages
2. Verify all dependencies are installed: `npm run install:all`
3. Make sure ports 5000 and 5173 are available
4. Check `PROJECT_STRUCTURE.md` for file organization

---

**Happy Coding! 🎉**
