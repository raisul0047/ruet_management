import mongoose from 'mongoose';
import User from '../models/User';
import Course from '../models/Course';
import Series from '../models/Series';
import Notice from '../models/Notice';
import { ROLES } from '../config/constants';

export const initializeDatabase = async (): Promise<void> => {
  try {
    // Check if database is already initialized (check if any users exist)
    const userCount = await User.countDocuments();
    const seriesCount = await Series.countDocuments();
    const courseCount = await Course.countDocuments();

    if (userCount > 0 || seriesCount > 0 || courseCount > 0) {
      console.log('✓ Database already initialized');
      return;
    }

    console.log('📦 Initializing database with default data...');

    // Create Series
    console.log('Creating series...');
    const seriesData = [
      { name: '20 Series', code: 'SER20', description: 'Batch 2020 (4th Year)', year: 4, semester: 1, isActive: true },
      { name: '21 Series', code: 'SER21', description: 'Batch 2021 (3rd Year)', year: 3, semester: 1, isActive: true },
      { name: '22 Series', code: 'SER22', description: 'Batch 2022 (2nd Year)', year: 2, semester: 1, isActive: true },
      { name: '23 Series', code: 'SER23', description: 'Batch 2023 (1st Year)', year: 1, semester: 1, isActive: true }
    ];

    const createdSeries = await Series.insertMany(seriesData);
    console.log(`✓ Created ${createdSeries.length} series`);

    // Create Admin User
    console.log('Creating admin user...');
    const admin = new User({
      email: 'admin@bimika.edu',
      fullName: 'System Administrator',
      phone: '+8801700000000',
      passwordHash: 'admin123456', // Will be hashed by mongoose pre-save hook
      role: ROLES.ADMIN,
      isActive: true,
      admin: {
        isSuperAdmin: true,
        permissions: ['all']
      }
    });
    await admin.save();
    console.log(`✓ Admin created: ${admin.email} / admin123456`);

    // Create Teachers
    console.log('Creating teachers...');
    const teachersData = [
      { 
        email: 'raisul.ruet21@gmail.com',
        fullName: 'Md Raisul Islam',
        phone: '+8801712345678',
        department: 'Computer Science & Engineering',
        teacherId: 'CSE-T-001'
      },
      { 
        email: 'professor.ahmed@bimika.edu',
        fullName: 'Prof. Ahmed Rahman',
        phone: '+8801812345678',
        department: 'Electrical & Electronic Engineering',
        teacherId: 'EEE-T-001'
      },
      { 
        email: 'dr.farhana@bimika.edu',
        fullName: 'Dr. Farhana Sultana',
        phone: '+8801912345678',
        department: 'Mathematics',
        teacherId: 'MATH-T-001'
      }
    ];

    const teachers = [];
    for (const teacherData of teachersData) {
      const teacher = new User({
        email: teacherData.email,
        fullName: teacherData.fullName,
        phone: teacherData.phone,
        passwordHash: 'teacher123456',
        role: ROLES.TEACHER,
        isActive: true,
        teacher: {
          teacherId: teacherData.teacherId,
          department: teacherData.department,
          assignedCourses: [],
          joiningDate: new Date()
        }
      });
      await teacher.save();
      teachers.push(teacher);
      console.log(`✓ Teacher created: ${teacher.email} / teacher123456`);
    }

    // Create Courses
    console.log('Creating courses...');
    const coursesData = [
      { 
        code: 'CSE101', 
        name: 'Introduction to Programming', 
        description: 'Learn fundamental programming concepts using Python',
        credits: 3, 
        series: ['23 Series', '22 Series'],
        semester: 1,
        year: 1,
        type: 'Theory'
      },
      { 
        code: 'CSE102', 
        name: 'Programming Lab', 
        description: 'Hands-on programming practice and exercises',
        credits: 1.5, 
        series: ['23 Series', '22 Series'],
        semester: 1,
        year: 1,
        type: 'Lab'
      },
      { 
        code: 'CSE201', 
        name: 'Data Structures & Algorithms', 
        description: 'Learn efficient data organization and problem-solving techniques',
        credits: 3, 
        series: ['22 Series', '21 Series'],
        semester: 1,
        year: 2,
        type: 'Theory'
      },
      { 
        code: 'CSE301', 
        name: 'Database Management Systems', 
        description: 'Design and implementation of database systems',
        credits: 3, 
        series: ['21 Series', '20 Series'],
        semester: 1,
        year: 3,
        type: 'Theory'
      },
      { 
        code: 'CSE302', 
        name: 'Web Development', 
        description: 'Full-stack web application development',
        credits: 3, 
        series: ['21 Series', '20 Series'],
        semester: 1,
        year: 3,
        type: 'Theory'
      },
      { 
        code: 'EEE101', 
        name: 'Electrical Circuits', 
        description: 'Basic electrical circuit analysis',
        credits: 3, 
        series: ['23 Series', '22 Series', '21 Series'],
        semester: 1,
        year: 1,
        type: 'Theory'
      },
      { 
        code: 'MATH101', 
        name: 'Calculus I', 
        description: 'Differential and integral calculus',
        credits: 3, 
        series: ['23 Series', '22 Series', '21 Series', '20 Series'],
        semester: 1,
        year: 1,
        type: 'Theory'
      }
    ];

    const courses = [];
    for (let i = 0; i < coursesData.length; i++) {
      const courseData = coursesData[i];
      const teacher = teachers[i % teachers.length];
      
      const course = new Course({
        courseCode: courseData.code,
        courseName: courseData.name,
        description: courseData.description,
        credits: courseData.credits,
        assignedTeachers: [teacher._id],
        eligibleSeries: courseData.series,
        semester: courseData.semester,
        year: courseData.year,
        type: courseData.type,
        isActive: true
      });
      await course.save();
      courses.push(course);
      
      // Update teacher's assigned courses
      teacher.teacher!.assignedCourses.push(course._id);
      await teacher.save();
      
      console.log(`✓ Course created: ${courseData.code} - ${courseData.name}`);
    }

    // Create Students
    console.log('Creating students...');
    const studentsData = [
      {
        email: 'mdraisagor@gmail.com',
        fullName: 'Md Rais Agor',
        phone: '+8801512345678',
        studentId: '2021331020',
        series: '21 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('21 Series')).slice(0, 4)
      },
      {
        email: 'student2023001@bimika.edu',
        fullName: 'Fatima Khan',
        phone: '+8801612345678',
        studentId: '2023331001',
        series: '23 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('23 Series')).slice(0, 3)
      },
      {
        email: 'student2023002@bimika.edu',
        fullName: 'Kamal Hossain',
        phone: '+8801712345679',
        studentId: '2023331002',
        series: '23 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('23 Series')).slice(0, 3)
      },
      {
        email: 'student2022001@bimika.edu',
        fullName: 'Nusrat Jahan',
        phone: '+8801812345679',
        studentId: '2022331001',
        series: '22 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('22 Series')).slice(0, 4)
      },
      {
        email: 'student2022002@bimika.edu',
        fullName: 'Rahim Uddin',
        phone: '+8801912345679',
        studentId: '2022331002',
        series: '22 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('22 Series')).slice(0, 4)
      },
      {
        email: 'student2021001@bimika.edu',
        fullName: 'Sadia Akter',
        phone: '+8801612345680',
        studentId: '2021331001',
        series: '21 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('21 Series')).slice(0, 5)
      },
      {
        email: 'student2020001@bimika.edu',
        fullName: 'Zahir Ahmed',
        phone: '+8801712345680',
        studentId: '2020331001',
        series: '20 Series',
        enrolledCourses: courses.filter(c => c.eligibleSeries.includes('20 Series')).slice(0, 3)
      }
    ];

    const students = [];
    for (const studentData of studentsData) {
      const student = new User({
        email: studentData.email,
        fullName: studentData.fullName,
        phone: studentData.phone,
        passwordHash: 'student123456',
        role: ROLES.STUDENT,
        isActive: true,
        student: {
          studentId: studentData.studentId,
          series: studentData.series,
          enrolledCourses: studentData.enrolledCourses.map(c => c._id),
          enrollmentDate: new Date()
        }
      });
      await student.save();
      students.push(student);
      console.log(`✓ Student created: ${student.email} / student123456`);
    }

    // Create Notices
    console.log('Creating notices...');
    const noticesData = [
      {
        title: 'Welcome to Bimika University Platform',
        content: 'Welcome to the Bimika University Learning Management System. This platform will be your central hub for all academic activities, course materials, and announcements. Please explore the features and contact support if you need any assistance.',
        type: 'global',
        targetSeries: [],
        creator: admin,
        priority: 'high'
      },
      {
        title: 'Semester Registration Open',
        content: 'Dear students, semester registration is now open. Please register for your courses before the deadline. Late registration may incur additional fees.',
        type: 'global',
        targetSeries: [],
        creator: admin,
        priority: 'high'
      },
      {
        title: '23 Series: Orientation Program',
        content: 'All 23 Series students are requested to attend the orientation program on Monday at 10 AM in the main auditorium. Attendance is mandatory.',
        type: 'series',
        targetSeries: ['23 Series'],
        creator: teachers[0],
        priority: 'high'
      },
      {
        title: 'CSE101: Assignment 1 Released',
        content: 'The first programming assignment has been released. Please check the course materials section. Submission deadline: Next Friday.',
        type: 'series',
        targetSeries: ['23 Series'],
        creator: teachers[0],
        priority: 'medium'
      },
      {
        title: 'Library Hours Extended',
        content: 'Due to upcoming exams, library hours have been extended. The library will now be open until 10 PM on weekdays.',
        type: 'global',
        targetSeries: [],
        creator: admin,
        priority: 'low'
      }
    ];

    for (const noticeData of noticesData) {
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
        priority: noticeData.priority,
        tags: ['announcement'],
        attachments: []
      });
      await notice.save();
      console.log(`✓ Notice created: ${noticeData.title}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✨ Database initialization completed successfully!');
    console.log('='.repeat(60));
    console.log('\n📝 Default Login Credentials:\n');
    console.log('👨‍💼 ADMIN:');
    console.log('   Email: admin@bimika.edu');
    console.log('   Password: admin123456\n');
    console.log('👨‍🏫 TEACHERS:');
    console.log('   Email: raisul.ruet21@gmail.com');
    console.log('   Password: teacher123456\n');
    console.log('   Email: professor.ahmed@bimika.edu');
    console.log('   Password: teacher123456\n');
    console.log('   Email: dr.farhana@bimika.edu');
    console.log('   Password: teacher123456\n');
    console.log('🎓 STUDENTS:');
    console.log('   Email: mdraisagor@gmail.com');
    console.log('   Password: student123456\n');
    console.log('   Email: student2023001@bimika.edu');
    console.log('   Password: student123456\n');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};
