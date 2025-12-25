import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Course from '../models/Course';
import Series from '../models/Series';
import { HTTP_STATUS, ROLES, SERIES } from '../config/constants';
import { generateToken } from '../utils/auth';
import { sendAccountCreationEmail } from '../utils/email';
import crypto from 'crypto';

const generateTemporaryPassword = () => {
  return crypto.randomBytes(8).toString('hex');
};

export const createTeacher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, fullName, phone, department, assignedCourses } = req.body;

    if (!email || !fullName) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Email and full name are required'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    const tempPassword = generateTemporaryPassword();
    const teacherId = `T-${Date.now()}`;

    const teacher = new User({
      email,
      fullName,
      phone,
      passwordHash: tempPassword,
      role: ROLES.TEACHER,
      isActive: true,
      teacher: {
        teacherId,
        department,
        assignedCourses: assignedCourses || [],
        joiningDate: new Date()
      }
    });

    await teacher.save();

    try {
      await sendAccountCreationEmail(email, tempPassword, 'Teacher');
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Teacher account created successfully',
      data: teacher
    });
  } catch (error) {
    next(error);
  }
};

export const createStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, fullName, phone, series, enrolledCourses } = req.body;

    if (!email || !fullName || !series) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Email, full name, and series are required'
      });
    }

    // Validate series exists in database
    const seriesExists = await Series.findOne({ name: series, isActive: true });
    if (!seriesExists) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Invalid series. Series does not exist'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    const tempPassword = generateTemporaryPassword();
    const studentId = `S-${Date.now()}`;

    const student = new User({
      email,
      fullName,
      phone,
      passwordHash: tempPassword,
      role: ROLES.STUDENT,
      isActive: true,
      student: {
        studentId,
        series,
        enrolledCourses: enrolledCourses || [],
        enrollmentDate: new Date()
      }
    });

    await student.save();

    try {
      await sendAccountCreationEmail(email, tempPassword, 'Student');
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Student account created successfully',
      data: student
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, series, isActive } = req.query;
    const filter: any = {};

    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (series) filter['student.series'] = series;

    const users = await User.find(filter)
      .select('-passwordHash -otp')
      .populate('teacher.assignedCourses', 'courseCode courseName')
      .populate('student.enrolledCourses', 'courseCode courseName');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('-passwordHash -otp')
      .populate('teacher.assignedCourses', 'courseCode courseName')
      .populate('student.enrolledCourses', 'courseCode courseName');

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const { fullName, phone, department, assignedCourses, series } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found'
      });
    }

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;

    if (user.role === ROLES.TEACHER && assignedCourses) {
      user.teacher!.assignedCourses = assignedCourses;
    }

    if (user.role === ROLES.TEACHER && department) {
      user.teacher!.department = department;
    }

    if (user.role === ROLES.STUDENT && series) {
      if (!SERIES.includes(series)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: `Invalid series. Must be one of: ${SERIES.join(', ')}`
        });
      }
      user.student!.series = series;
    }

    await user.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User deactivated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const getTeachersForCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;

    const teachers = await User.find({
      role: ROLES.TEACHER,
      'teacher.assignedCourses': courseId,
      isActive: true
    }).select('fullName email phone teacher.teacherId');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: teachers
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentsBySeriesCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const counts = await User.aggregate([
      {
        $match: { role: ROLES.STUDENT, isActive: true }
      },
      {
        $group: {
          _id: '$student.series',
          count: { $sum: 1 }
        }
      }
    ]);

    const result: any = {};
    SERIES.forEach((series: string) => {
      result[series] = 0;
    });

    counts.forEach((item: any) => {
      if (item._id) result[item._id] = item.count;
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Series Management Endpoints
export const createSeries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, code, description, year, semester } = req.body;

    if (!name || !code) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Series name and code are required'
      });
    }

    const existingSeries = await Series.findOne({ $or: [{ name }, { code }] });
    if (existingSeries) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Series with this name or code already exists'
      });
    }

    const series = new Series({
      name,
      code: code.toUpperCase(),
      description,
      year,
      semester,
      createdBy: req.user!._id
    });

    await series.save();

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Series created successfully',
      data: series
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSeries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const series = await Series.find({ isActive: true })
      .select('-createdBy')
      .sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: series
    });
  } catch (error) {
    next(error);
  }
};

export const getSeriesById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const series = await Series.findById(id);
    if (!series) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Series not found'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: series
    });
  } catch (error) {
    next(error);
  }
};

export const updateSeries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, code, description, year, semester, isActive } = req.body;

    const series = await Series.findById(id);
    if (!series) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Series not found'
      });
    }

    // Check if new name/code already exists (excluding current series)
    if (name && name !== series.name) {
      const exists = await Series.findOne({ name });
      if (exists) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'Series name already exists'
        });
      }
      series.name = name;
    }

    if (code && code !== series.code) {
      const exists = await Series.findOne({ code: code.toUpperCase() });
      if (exists) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'Series code already exists'
        });
      }
      series.code = code.toUpperCase();
    }

    if (description) series.description = description;
    if (year) series.year = year;
    if (semester) series.semester = semester;
    if (isActive !== undefined) series.isActive = isActive;

    await series.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Series updated successfully',
      data: series
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSeries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const series = await Series.findById(id);
    if (!series) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Series not found'
      });
    }

    // Check if any students are enrolled in this series
    const studentsInSeries = await User.countDocuments({
      role: ROLES.STUDENT,
      'student.series': series.name
    });

    if (studentsInSeries > 0) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: `Cannot delete series. ${studentsInSeries} students are enrolled in this series.`
      });
    }

    await Series.findByIdAndDelete(id);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Series deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentCountByDynamicSeries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const allSeries = await Series.find({ isActive: true });

    const counts = await User.aggregate([
      {
        $match: { role: ROLES.STUDENT, isActive: true }
      },
      {
        $group: {
          _id: '$student.series',
          count: { $sum: 1 }
        }
      }
    ]);

    const result: any = {};
    allSeries.forEach((series: any) => {
      result[series.name] = 0;
    });

    counts.forEach((item: any) => {
      if (item._id) result[item._id] = item.count;
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};





