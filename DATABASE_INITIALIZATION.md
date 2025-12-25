# Database Initialization Guide

## Automatic Initialization

The database will be **automatically initialized** when you start the server if it's empty. No manual action required!

```bash
npm start
```

The system will:
1. Check if the database is empty
2. If empty, automatically create all default data
3. Display login credentials in the console

## Manual Initialization

If you want to manually initialize or reset the database:

```bash
cd backend
npm run seed:init
```

## What Gets Created

### 📚 Series (4 batches)
- 20 Series (4th Year)
- 21 Series (3rd Year)
- 22 Series (2nd Year)
- 23 Series (1st Year)

### 👨‍💼 Admin Account (1)
- **Email:** admin@bimika.edu
- **Password:** admin123456
- Full access to all features

### 👨‍🏫 Teacher Accounts (3)
- **Email:** raisul.ruet21@gmail.com | **Password:** teacher123456
- **Email:** professor.ahmed@bimika.edu | **Password:** teacher123456
- **Email:** dr.farhana@bimika.edu | **Password:** teacher123456

### 🎓 Student Accounts (7)
- **Email:** mdraisagor@gmail.com | **Password:** student123456
- **Email:** student2023001@bimika.edu | **Password:** student123456
- **Email:** student2023002@bimika.edu | **Password:** student123456
- **Email:** student2022001@bimika.edu | **Password:** student123456
- **Email:** student2022002@bimika.edu | **Password:** student123456
- **Email:** student2021001@bimika.edu | **Password:** student123456
- **Email:** student2020001@bimika.edu | **Password:** student123456

### 📖 Courses (7)
- CSE101: Introduction to Programming
- CSE102: Programming Lab
- CSE201: Data Structures & Algorithms
- CSE301: Database Management Systems
- CSE302: Web Development
- EEE101: Electrical Circuits
- MATH101: Calculus I

### 📢 Notices (5)
- Welcome notice
- Registration announcement
- Orientation for 23 Series
- Assignment notifications
- Library hours update

## Features

✅ Checks if database is already initialized
✅ Only runs if database is empty
✅ Creates complete working environment
✅ All students are pre-enrolled in relevant courses
✅ Teachers are assigned to courses
✅ Sample notices are created

## Notes

- All passwords are **simple defaults** for development
- **Change passwords** in production!
- Students are automatically enrolled in courses based on their series
- Teachers are automatically assigned to courses

## Resetting the Database

To completely reset and re-initialize:

1. Drop the database:
   ```bash
   mongosh
   use bimika
   db.dropDatabase()
   exit
   ```

2. Restart the server (auto-initialization will run):
   ```bash
   npm start
   ```

Or use the manual seed script:
```bash
npm run seed:init
```
