import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../models/Course';
import connectDB from '../config/database';

dotenv.config();

const migrateFromRuethub = async () => {
  try {
    // Connect to main Bimika database
    await connectDB();
    console.log('Connected to Bimika MongoDB');

    // Access MongoDB native connection to query other database
    const mongoDB = mongoose.connection.getClient();
    const ruethubDb = mongoDB.db('RUETHUB'); // Use uppercase
    
    // Get the courses collection from RUETHUB database
    const ruethubCourses = ruethubDb.collection('courses');
    
    // Fetch all courses from ruethub.courses
    const existingCourses = await ruethubCourses.find({}).toArray();
    console.log(`Found ${existingCourses.length} courses in ruethub.courses`);

    if (existingCourses.length === 0) {
      console.log('No courses found in ruethub.courses');
      return;
    }

    // Clear existing courses in Bimika
    await Course.deleteMany({});
    console.log('Cleared existing courses from Bimika database');

    // Convert and import courses with new schema
    const convertedCourses = existingCourses.map(course => {
      // Convert series number to string-based series name
      const seriesMap = {
        1: ['Echo'],
        2: ['Alpha'],
        3: ['Beta'],
        4: ['Gamma'],
        5: ['Delta']
      };

      // Determine year from semester if available, or use series
      let year = 1;
      if (course.semester) {
        year = Math.ceil(course.semester / 2); // 1-2=Y1, 3-4=Y2, 5-6=Y3, 7-8=Y4
      } else if (course.series) {
        year = Math.ceil(course.series / 1.25); // Fallback: estimate year from series
      } else if (course.year) {
        year = course.year;
      }

      const semester = course.semester || 1;
      const series = course.series || 1;
      
      // Map course type - convert 'sessional' to 'practical'
      let courseType = (course.type || 'theory').toLowerCase();
      if (courseType === 'sessional') {
        courseType = 'practical';
      }

      return {
        courseCode: (course.courseCode || course.code || '').toUpperCase().trim(),
        courseName: course.courseName || course.name || course.title || 'Untitled',
        name: course.name || course.title || 'Untitled',
        description: course.description || `${course.name || 'Course'} - Year ${year}`,
        type: courseType,
        semester: semester,
        year: year,
        series: series,
        credits: course.credits || course.credit || 3,
        eligibleSeries: course.eligibleSeries || seriesMap[series as keyof typeof seriesMap] || ['All'],
        assignedTeachers: [],
        schedule: course.schedule || null,
        isActive: course.isActive !== false, // Default to true if not specified
        ...(course._id && { originalId: course._id }) // Keep track of original ID if needed
      };
    });

    // Insert converted courses
    const result = await Course.insertMany(convertedCourses);
    console.log(`\n✓ Successfully imported ${result.length} courses\n`);

    // Display imported courses
    console.log('Imported Courses:');
    result.forEach(course => {
      console.log(`  - ${course.courseCode}: ${course.courseName} (Year ${course.year}, Semester ${course.semester})`);
    });

    console.log('\n✓ Migration from ruethub.courses completed successfully!');

  } catch (error) {
    console.error('Migration error:', (error as any).message);
    process.exit(1);
  } finally {
    // Close main connection
    await mongoose.connection.close();
    process.exit(0);
  }
};

migrateFromRuethub();



