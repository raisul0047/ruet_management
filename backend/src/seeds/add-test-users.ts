import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import connectDB from '../config/database';

dotenv.config();

const addTestUsers = async () => {
  try {
    await connectDB();

    const testUsers = [
      {
        email: 'test@example.com',
        fullName: 'Test User',
        phone: '1111111111',
        passwordHash: 'test123456',
        role: 'student',
        isActive: true,
        student: {
          studentId: 'TST-001',
          series: '23 Series',
          enrolledCourses: [],
          enrollmentDate: new Date()
        }
      },
      {
        email: 'teacher@example.com',
        fullName: 'Test Teacher',
        phone: '2222222222',
        passwordHash: 'teacher@123',
        role: 'teacher',
        isActive: true,
        teacher: {
          teacherId: 'TCH-001',
          department: 'Computer Science',
          assignedCourses: [],
          joiningDate: new Date()
        }
      },
      {
        email: 'admin@example.com',
        fullName: 'Test Admin',
        phone: '3333333333',
        passwordHash: 'admin@123',
        role: 'admin',
        isActive: true,
        admin: {
          isSuperAdmin: true,
          permissions: ['all']
        }
      }
    ];

    for (const userData of testUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`User ${userData.email} already exists, skipping...`);
        continue;
      }

      const user = new User(userData);
      await user.save();
      console.log(`✓ Created user: ${userData.email}`);
    }

    console.log('\n✓ Test users added successfully!\n');
    console.log('New Test Credentials:');
    console.log('Student: test@example.com / test123456');
    console.log('Teacher: teacher@example.com / teacher@123');
    console.log('Admin: admin@example.com / admin@123');

    process.exit(0);
  } catch (error) {
    console.error('Error adding test users:', error);
    process.exit(1);
  }
};

addTestUsers();
