import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../models/Course';
import connectDB from '../config/database';

dotenv.config();

const migrateCourses = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Your existing courses data
    const existingCourses = [
      {
        courseCode: 'ETE 4219',
        name: 'Advanced Solid-State Devices',
        type: 'theory',
        semester: 8,
        series: 4,
        credits: 3
      },
      {
        courseCode: 'ETE 4221',
        name: 'Microcontroller and Embedded System',
        type: 'theory',
        semester: 8,
        series: 4,
        credits: 3
      },
      {
        courseCode: 'ETE 4223',
        name: 'Engineering Materials',
        type: 'theory',
        semester: 8,
        series: 4,
        credits: 3
      },
      {
        courseCode: 'ETE 4225',
        name: 'Neural Network & Fuzzy Systems',
        type: 'theory',
        semester: 8,
        series: 4,
        credits: 3
      },
      {
        courseCode: 'ETE 4227',
        name: 'Operating System',
        type: 'theory',
        semester: 8,
        series: 4,
        credits: 3
      }
    ];

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');

    // Convert and import courses with new schema
    const convertedCourses = existingCourses.map(course => {
      // Convert series number to string-based series name
      const seriesMap = {
        1: ['Echo'],
        2: ['Alpha'],
        3: ['Beta'],
        4: ['Gamma']
      };

      const year = Math.ceil(course.semester / 2); // Convert semester to year (1-2=Y1, 3-4=Y2, etc)
      return {
        courseCode: course.courseCode.toUpperCase(),
        courseName: course.name,
        name: course.name, // Keep both for compatibility
        description: `${course.name} - Year ${year}`,
        type: course.type,
        semester: course.semester,
        year: year,
        series: course.series,
        credits: course.credits,
        eligibleSeries: seriesMap[course.series as keyof typeof seriesMap] || ['Gamma'],
        assignedTeachers: [],
        isActive: true
      };
    });

    // Insert converted courses
    const inserted = await Course.insertMany(convertedCourses);
    console.log(`✓ Successfully imported ${inserted.length} courses`);

    console.log('\nImported Courses:');
    inserted.forEach(course => {
      console.log(
        `  - ${course.courseCode}: ${course.courseName} (Year ${course.year}, Semester ${course.semester})`
      );
    });

    console.log('\n✓ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrateCourses();



