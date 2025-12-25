import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import Course from '../models/Course';
import Notice from '../models/Notice';
import Series from '../models/Series';
import connectDB from '../config/database';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Notice.deleteMany({});
    await Series.deleteMany({});

    console.log('Database cleared');

    // Create Series
    const seriesData = [
      { name: '20 Series', code: 'SER20', description: 'Batch 2020', year: 1, semester: 1 },
      { name: '21 Series', code: 'SER21', description: 'Batch 2021', year: 1, semester: 1 },
      { name: '22 Series', code: 'SER22', description: 'Batch 2022', year: 1, semester: 1 },
      { name: '23 Series', code: 'SER23', description: 'Batch 2023', year: 1, semester: 1 }
    ];

    const createdSeries = [];
    for (const seriesInfo of seriesData) {
      const series = new Series({
        ...seriesInfo,
        isActive: true
      });
      await series.save();
      createdSeries.push(series);
      console.log('Series created:', series.name);
    }

    // Create Admin
    const admin = new User({
      email: 'admin@university.edu',
      fullName: 'System Administrator',
      phone: '1234567890',
      passwordHash: 'admin123456', // Will be hashed by mongoose
      role: 'admin',
      isActive: true,
      admin: {
        isSuperAdmin: true,
        permissions: ['all']
      }
    });

    await admin.save();
    console.log('Admin created:', admin.email);

    // Create Teachers
    const teachers = [];
    const teacherEmails = [
      { email: 'alice@university.edu', name: 'Alice Johnson' },
      { email: 'bob@university.edu', name: 'Bob Smith' },
      { email: 'carol@university.edu', name: 'Carol Davis' }
    ];

    for (const teacher of teacherEmails) {
      const newTeacher = new User({
        email: teacher.email,
        fullName: teacher.name,
        phone: '9876543210',
        passwordHash: 'teacher123456',
        role: 'teacher',
        isActive: true,
        teacher: {
          teacherId: `T-${Date.now()}-${Math.random()}`,
          department: 'Computer Science',
          assignedCourses: [],
          joiningDate: new Date()
        }
      });
      await newTeacher.save();
      teachers.push(newTeacher);
      console.log('Teacher created:', teacher.email);
    }

    // Create Courses
    const courses = [];
    const courseData = [
      { code: 'CS101', name: 'Introduction to Programming', credits: 3, series: [createdSeries[0].name, createdSeries[1].name] },
      { code: 'CS202', name: 'Data Structures', credits: 3, series: [createdSeries[0].name, createdSeries[1].name] },
      { code: 'CS303', name: 'Database Management', credits: 4, series: [createdSeries[0].name, createdSeries[1].name, createdSeries[2].name] },
      { code: 'CS404', name: 'Web Development', credits: 3, series: [createdSeries[1].name, createdSeries[2].name, createdSeries[3].name] }
    ];

    for (let i = 0; i < courseData.length; i++) {
      const course = new Course({
        courseCode: courseData[i].code,
        courseName: courseData[i].name,
        description: `Learn ${courseData[i].name}`,
        credits: courseData[i].credits,
        assignedTeachers: [teachers[i % teachers.length]._id],
        eligibleSeries: courseData[i].series,
        semester: 1,
        year: 1,
        isActive: true
      });
      await course.save();
      courses.push(course);
      console.log('Course created:', courseData[i].code);
    }

    // Create Students
    const students = [];
    const dynamicSeries = createdSeries.map(s => s.name);
    
    for (let i = 0; i < 15; i++) {
      const chosenSeries = dynamicSeries[i % dynamicSeries.length];
      const student = new User({
        email: `student${i + 1}@university.edu`,
        fullName: `Student ${i + 1}`,
        phone: '5555555555',
        passwordHash: 'student123456',
        role: 'student',
        isActive: true,
        student: {
          studentId: `S-${Date.now()}-${i}`,
          series: chosenSeries,
          enrolledCourses: courses.slice(0, 2).map(c => c._id),
          enrollmentDate: new Date()
        }
      });
      await student.save();
      students.push(student);
      console.log(`Student ${i + 1} created (${chosenSeries})`);
    }

    // Create Notices
    const notices = [
      {
        title: 'Welcome to Bimika Platform',
        content: 'Welcome to the university web platform. This is your central hub for all academic information.',
        type: 'global',
        targetSeries: [],
        creator: admin
      },
      {
        title: `${createdSeries[0].name}: Assignment Submission Deadline`,
        content: 'Please submit your assignments by Friday 5 PM.',
        type: 'series',
        targetSeries: [createdSeries[0].name],
        creator: teachers[0]
      },
      {
        title: 'All Students: Exam Schedule Released',
        content: 'The midterm exam schedule has been released on the portal.',
        type: 'global',
        targetSeries: [],
        creator: admin
      },
      {
        title: `${createdSeries[1].name}: Project Presentation Guidelines`,
        content: 'Please follow the guidelines provided in the attachment for your projects.',
        type: 'series',
        targetSeries: [createdSeries[1].name],
        creator: teachers[1]
      }
    ];

    for (const noticeData of notices) {
      const notice = new Notice({
        title: noticeData.title,
        content: noticeData.content,
        type: noticeData.type,
        targetSeries: noticeData.targetSeries,
        createdBy: noticeData.creator._id,
        creatorRole: noticeData.creator.role,
        creatorName: noticeData.creator.fullName,
        isPublished: true,
        publishDate: new Date(),
        priority: 'medium',
        tags: ['announcement', 'academic']
      });
      await notice.save();
      console.log('Notice created:', noticeData.title);
    }

    console.log('\n✓ Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('Admin: admin@university.edu / admin123456');
    console.log('Teacher: alice@university.edu / teacher123456');
    console.log('Student: student1@university.edu / student123456');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();



