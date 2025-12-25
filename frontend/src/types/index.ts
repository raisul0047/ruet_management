// Global type definitions for the application

export interface User {
  _id?: string;
  email: string;
  fullName: string;
  phone?: string;
  role: 'admin' | 'teacher' | 'student';
  isActive: boolean;
  student?: {
    studentId: string;
    series: string;
    enrolledCourses: string[];
    enrollmentDate: Date;
  };
  teacher?: {
    teacherId: string;
    department: string;
    assignedCourses: string[];
    joiningDate: Date;
  };
  admin?: {
    isSuperAdmin: boolean;
    permissions: string[];
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Series {
  _id: string;
  name: string;
  code: string;
  description?: string;
  year?: number;
  semester?: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Course {
  _id: string;
  courseCode: string;
  courseName: string;
  name?: string; // alias for courseName
  description?: string;
  credits: number;
  type?: 'theory' | 'sessional'; // course type
  assignedTeachers: string[];
  eligibleSeries: string[];
  semester: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Notice {
  _id: string;
  title: string;
  content: string;
  type: 'global' | 'series';
  targetSeries: string[];
  createdBy: string;
  creatorRole: 'admin' | 'teacher' | 'student';
  creatorName: string;
  isPublished: boolean;
  publishDate: Date;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize: number;
    uploadedAt: Date;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface FormData {
  name: string;
  code: string;
  description: string;
  year: string;
  semester: string;
}
