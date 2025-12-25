import { Request, Response, NextFunction } from 'express';
import Course from '../models/Course';
import User from '../models/User';
import CourseMaterial from '../models/CourseMaterial';
import { HTTP_STATUS, SERIES, ROLES } from '../config/constants';
import { sendCourseAssignmentEmail } from '../utils/email';

export const createCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseCode, courseName, description, credits, assignedTeachers, eligibleSeries, semester, schedule } = req.body;

    if (!courseCode || !courseName || credits === undefined) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Course code, name, and credits are required'
      });
    }

    const existingCourse = await Course.findOne({ courseCode: courseCode.toUpperCase() });
    if (existingCourse) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Course with this code already exists'
      });
    }

    const course = new Course({
      courseCode: courseCode.toUpperCase(),
      courseName,
      description,
      credits,
      assignedTeachers: assignedTeachers || [],
      eligibleSeries: eligibleSeries || SERIES,
      semester,
      schedule,
      isActive: true
    });

    await course.save();
    await course.populate('assignedTeachers', 'fullName email teacher.teacherId');

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Course created successfully',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { isActive, series } = req.query;
    const query: any = {};

    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (series) query.eligibleSeries = series;

    const courses = await Course.find(query)
      .populate('assignedTeachers', 'fullName email teacher.teacherId')
      .sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: courses
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId)
      .populate('assignedTeachers', 'fullName email phone teacher.teacherId teacher.department');

    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: course
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;
    const { courseName, description, credits, assignedTeachers, eligibleSeries, semester, schedule, isActive } = req.body;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (courseName) course.courseName = courseName;
    if (description) course.description = description;
    if (credits) course.credits = credits;
    if (assignedTeachers) course.assignedTeachers = assignedTeachers;
    if (eligibleSeries) course.eligibleSeries = eligibleSeries;
    if (semester) course.semester = semester;
    if (schedule) course.schedule = schedule;
    if (isActive !== undefined) course.isActive = isActive;

    await course.save();
    await course.populate('assignedTeachers', 'fullName email teacher.teacherId');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findByIdAndDelete(courseId);

    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const assignTeacherToCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;
    const { teacherId } = req.body;

    if (!teacherId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Teacher ID is required'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check if teacher is already assigned
    if (course.assignedTeachers.includes(teacherId)) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Teacher is already assigned to this course'
      });
    }

    course.assignedTeachers.push(teacherId);
    await course.save();

    // Also update teacher's assigned courses
    if (!teacher.teacher!.assignedCourses.includes(courseId as any)) {
      teacher.teacher!.assignedCourses.push(courseId as any);
      await teacher.save();
    }

    await course.populate('assignedTeachers', 'fullName email teacher.teacherId');

    // Send email notification to teacher
    try {
      await sendCourseAssignmentEmail(
        teacher.email,
        teacher.fullName,
        course.courseCode,
        course.courseName || course.name || 'Course'
      );
    } catch (emailError) {
      console.error('Failed to send course assignment email:', emailError);
      // Don't fail the request if email fails
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Teacher assigned to course successfully',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

export const removeTeacherFromCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;
    const { teacherId } = req.body;

    if (!teacherId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Teacher ID is required'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    course.assignedTeachers = course.assignedTeachers.filter((id: any) => id.toString() !== teacherId);
    await course.save();

    // Also update teacher's assigned courses
    const teacher = await User.findById(teacherId);
    if (teacher) {
      teacher.teacher!.assignedCourses = teacher.teacher!.assignedCourses.filter((id: any) => id.toString() !== courseId);
      await teacher.save();
    }

    await course.populate('assignedTeachers', 'fullName email teacher.teacherId');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Teacher removed from course successfully',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

export const getTeacherCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacherId = req.user!._id;

    const courses = await Course.find({ assignedTeachers: teacherId, isActive: true })
      .populate('assignedTeachers', 'fullName email teacher.teacherId');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: courses
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!._id;
    
    // Get the user and populate their enrolled courses
    const user = await User.findById(userId).populate('student.enrolledCourses');
    
    if (!user || !user.student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found'
      });
    }

    const enrolledCourses = user.student.enrolledCourses || [];

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: enrolledCourses
    });
  } catch (error) {
    next(error);
  }
};

export const getSeriesCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { series } = req.params;

    if (!SERIES.includes(series)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Invalid series. Must be one of: ${SERIES.join(', ')}`
      });
    }

    const courses = await Course.find({ 
      eligibleSeries: series, 
      isActive: true 
    }).populate('assignedTeachers', 'fullName email teacher.teacherId');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: courses
    });
  } catch (error) {
    next(error);
  }
};

export const registerCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseIds } = req.body;
    const userId = (req as any).user?._id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!Array.isArray(courseIds) || courseIds.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Course IDs array is required and must not be empty'
      });
    }

    // Validate courses exist
    const courses = await Course.find({ _id: { $in: courseIds } });
    
    if (courses.length !== courseIds.length) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'One or more courses not found'
      });
    }

    // Check theory course limit (max 5)
    const theoryCourses = courses.filter(c => c.type === 'theory');
    if (theoryCourses.length > 5) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Maximum 5 theory courses allowed per semester'
      });
    }

    // Update user with enrolled courses
    const user = await User.findById(userId);
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found'
      });
    }

    // Initialize student object if not exists
    if (!user.student) {
      user.student = {
        studentId: '',
        series: '',
        enrollmentDate: new Date(),
        enrolledCourses: []
      };
    }

    // Initialize enrolledCourses if not exists
    if (!user.student.enrolledCourses) {
      user.student.enrolledCourses = [];
    }

    // Add new course enrollments (avoid duplicates)
    const existingCourseIds = user.student.enrolledCourses.map(c => c.toString());
    const newCourseIds = courseIds.filter(id => !existingCourseIds.includes(id));

    user.student.enrolledCourses.push(...newCourseIds);
    await user.save();

    // Populate and return enrolled courses
    await user.populate('student.enrolledCourses');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Successfully registered for ${newCourseIds.length} course(s)`,
      data: {
        registeredCount: newCourseIds.length,
        totalEnrolled: user.student.enrolledCourses.length,
        enrolledCourses: user.student.enrolledCourses
      }
    });
  } catch (error) {
    next(error);
  }
};

export const uploadCourseMaterial = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.body;
    const uploadedBy = req.user!._id;
    
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    if (!courseId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Course ID is required'
      });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Verify user is assigned to this course
    if (!course.assignedTeachers.includes(uploadedBy)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'You are not assigned to this course'
      });
    }

    let fileUrl: string;
    let driveFileId: string | undefined;
    let cloudinaryPublicId: string | undefined;

    // Priority 1: Try Cloudinary (easiest and most reliable)
    const cloudinaryService = (await import('../services/cloudinary')).default;
    
    if (cloudinaryService.isEnabled()) {
      try {
        console.log('📤 Uploading to Cloudinary...');
        const uploadResult = await cloudinaryService.uploadFile(
          req.file.buffer,
          req.file.originalname,
          'materials'
        );
        
        fileUrl = uploadResult.fileUrl;
        cloudinaryPublicId = uploadResult.publicId;
        console.log('✅ Uploaded to Cloudinary:', uploadResult.publicId);
      } catch (cloudinaryError) {
        console.error('❌ Cloudinary upload failed, trying Google Drive:', cloudinaryError);
        
        // Priority 2: Try Google Drive
        const googleDriveService = (await import('../services/googleDrive')).default;
        
        if (googleDriveService.isEnabled()) {
          try {
            console.log('📤 Uploading to Google Drive...');
            const uploadResult = await googleDriveService.uploadFile(
              req.file.buffer,
              req.file.originalname,
              req.file.mimetype
            );
            
            fileUrl = uploadResult.webContentLink;
            driveFileId = uploadResult.fileId;
            console.log('✅ Uploaded to Google Drive:', uploadResult.fileId);
          } catch (driveError) {
            console.error('❌ Google Drive upload failed, falling back to local storage:', driveError);
            // Fall back to local storage
            const fs = await import('fs');
            const path = await import('path');
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const filename = 'file-' + uniqueSuffix + path.extname(req.file.originalname);
            const filepath = path.join('uploads', 'materials', filename);
            fs.writeFileSync(filepath, req.file.buffer);
            fileUrl = `/uploads/materials/${filename}`;
          }
        } else {
          // Use local storage with original filename
          const fs = await import('fs');
          const path = await import('path');
          // Sanitize filename: remove special characters but keep the original name
          const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
          const timestamp = Date.now();
          const filename = `${timestamp}-${sanitizedName}`;
          const filepath = path.join('uploads', 'materials', filename);
          fs.writeFileSync(filepath, req.file.buffer);
          fileUrl = `/uploads/materials/${filename}`;
        }
      }
    } else {
      // Priority 2: Try Google Drive
      const googleDriveService = (await import('../services/googleDrive')).default;
      
      if (googleDriveService.isEnabled()) {
        try {
          console.log('📤 Uploading to Google Drive...');
          const uploadResult = await googleDriveService.uploadFile(
            req.file.buffer,
            req.file.originalname,
            req.file.mimetype
          );
          
          fileUrl = uploadResult.webContentLink;
          driveFileId = uploadResult.fileId;
          console.log('✅ Uploaded to Google Drive:', uploadResult.fileId);
        } catch (driveError) {
          console.error('❌ Google Drive upload failed, falling back to local storage:', driveError);
          // Fall back to local storage with original filename
          const fs = await import('fs');
          const path = await import('path');
          const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
          const timestamp = Date.now();
          const filename = `${timestamp}-${sanitizedName}`;
          const filepath = path.join('uploads', 'materials', filename);
          fs.writeFileSync(filepath, req.file.buffer);
          fileUrl = `/uploads/materials/${filename}`;
        }
      } else {
        // Use local storage with original filename
        const fs = await import('fs');
        const path = await import('path');
        // Sanitize filename: remove special characters but keep the original name
        const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        const timestamp = Date.now();
        const filename = `${timestamp}-${sanitizedName}`;
        const filepath = path.join('uploads', 'materials', filename);
        fs.writeFileSync(filepath, req.file.buffer);
        fileUrl = `/uploads/materials/${filename}`;
      }
    }

    const material = new CourseMaterial({
      courseId,
      fileName: req.file.originalname,
      fileUrl,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadedBy,
      uploadedAt: new Date(),
      driveFileId // Store Google Drive file ID if available
    });

    await material.save();

    // Update course materials count
    course.materialsCount = (course.materialsCount || 0) + 1;
    course.lastMaterialUpdate = new Date();
    await course.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Material uploaded successfully',
      data: material
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseMaterials = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Course not found'
      });
    }

    const materials = await CourseMaterial.find({ courseId })
      .populate('uploadedBy', 'fullName email')
      .sort({ uploadedAt: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: materials
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourseMaterial = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { materialId } = req.params;
    const userId = req.user!._id;

    const material = await CourseMaterial.findById(materialId);
    if (!material) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Material not found'
      });
    }

    // Verify user uploaded this material or is admin
    if (material.uploadedBy.toString() !== userId.toString() && req.user!.role?.admin !== true) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'You can only delete materials you uploaded'
      });
    }

    // Delete the material
    await CourseMaterial.findByIdAndDelete(materialId);

    // Update course materials count
    const course = await Course.findById(material.courseId);
    if (course) {
      course.materialsCount = Math.max(0, (course.materialsCount || 1) - 1);
      await course.save();
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Material deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseStudents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;
    
    // Find students who have this course in their enrolledCourses array
    const students = await User.find({
      role: ROLES.STUDENT,
      'student.enrolledCourses': courseId,
      isActive: true
    }).select('fullName email student.series student.studentId');

    // Format the response to flatten student data
    const formattedStudents = students.map(student => ({
      _id: student._id,
      fullName: student.fullName,
      email: student.email,
      series: student.student?.series || 'N/A',
      studentId: student.student?.studentId || 'N/A'
    }));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: formattedStudents
    });
  } catch (error) {
    next(error);
  }
};




