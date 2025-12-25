import axios, { AxiosInstance } from 'axios';
import { useAuthStore } from '../store/authStore.ts';
import type { ApiResponse } from '../types/index.ts';

const API_BASE_URL = 'http://localhost:5000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  // Don't override Authorization header if it's already set (e.g., for password reset with tempToken)
  if (!config.headers.Authorization) {
    // Get the token from localStorage directly to ensure we always have the latest
    const token = localStorage.getItem('authToken') || useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  
  // If data is FormData (for file uploads), remove Content-Type header
  // so axios/browser can set it to multipart/form-data automatically
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  
  return config;
});

// Auth Service
export const authService = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),

  requestPasswordReset: (email: string) =>
    apiClient.post('/auth/request-password-reset', { email }),

  verifyOTP: (email: string, otp: string) =>
    apiClient.post('/auth/verify-otp', { email, otp }),

  resetPassword: (token: string, newPassword: string, confirmPassword: string) =>
    apiClient.post('/auth/reset-password', { newPassword, confirmPassword }, {
      headers: { Authorization: `Bearer ${token}` }
    }),

  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) =>
    apiClient.post('/auth/change-password', { currentPassword, newPassword, confirmPassword }),

  getProfile: () =>
    apiClient.get('/auth/profile'),

  updateProfile: (data: any) =>
    apiClient.put('/auth/profile', data)
};

// Notice Service
export const noticeService = {
  createNotice: (data: any) =>
    apiClient.post('/notices', data),

  getNotices: (params?: any) =>
    apiClient.get('/notices', { params }),

  getStudentNotices: (params?: any) =>
    apiClient.get('/notices/student/feed', { params }),

  getNoticeById: (noticeId: string) =>
    apiClient.get(`/notices/${noticeId}`),

  updateNotice: (noticeId: string, data: any) =>
    apiClient.put(`/notices/${noticeId}`, data),

  deleteNotice: (noticeId: string) =>
    apiClient.delete(`/notices/${noticeId}`),

  getNoticeViews: (noticeId: string) =>
    apiClient.get(`/notices/${noticeId}/views`),

  getMyNotices: (params?: any) =>
    apiClient.get('/notices/creator/notices', { params })
};

// Course Service
export const courseService = {
  createCourse: (data: any) =>
    apiClient.post('/courses', data),

  getCourses: (params?: any) =>
    apiClient.get('/courses', { params }),

  getCourseById: (courseId: string) =>
    apiClient.get(`/courses/${courseId}`),

  updateCourse: (courseId: string, data: any) =>
    apiClient.put(`/courses/${courseId}`, data),

  deleteCourse: (courseId: string) =>
    apiClient.delete(`/courses/${courseId}`),

  assignTeacher: (courseId: string, teacherId: string) =>
    apiClient.post(`/courses/${courseId}/assign-teacher`, { teacherId }),

  removeTeacher: (courseId: string, teacherId: string) =>
    apiClient.post(`/courses/${courseId}/remove-teacher`, { teacherId }),

  getMyTeacherCourses: () =>
    apiClient.get('/courses/teacher/my-courses'),

  getStudentCourses: () =>
    apiClient.get('/courses/student/my-courses'),

  getSeriesCourses: (series: string) =>
    apiClient.get(`/courses/series/${series}/courses`),

  // Course Materials
  uploadCourseMaterial: (data: FormData) =>
    apiClient.post('/courses/materials/upload', data),

  getCourseMaterials: (courseId: string) =>
    apiClient.get(`/courses/${courseId}/materials`),

  deleteCourseMaterial: (materialId: string) =>
    apiClient.delete(`/courses/materials/${materialId}`),

  // Course Students
  getCourseStudents: (courseId: string) =>
    apiClient.get(`/courses/${courseId}/students`),

  // Course Registration
  registerCourses: (courseIds: string[]) =>
    apiClient.post('/courses/register', { courseIds })
};

// Admin Service
export const adminService = {
  createTeacher: (data: any) =>
    apiClient.post('/admin/teachers', data),

  createStudent: (data: any) =>
    apiClient.post('/admin/students', data),

  getUsers: (params?: any) =>
    apiClient.get('/admin/users', { params }),

  getUserById: (userId: string) =>
    apiClient.get(`/admin/users/${userId}`),

  updateUser: (userId: string, data: any) =>
    apiClient.put(`/admin/users/${userId}`, data),

  deactivateUser: (userId: string) =>
    apiClient.post(`/admin/users/${userId}/deactivate`),

  getTeachersForCourse: (courseId: string) =>
    apiClient.get(`/admin/courses/${courseId}/teachers`),

  getStudentCountBySerires: () =>
    apiClient.get('/admin/students/series/count'),

  // Series Management
  createSeries: (data: any) =>
    apiClient.post('/admin/series', data),

  getAllSeries: () =>
    apiClient.get('/admin/series'),

  getSeriesById: (id: string) =>
    apiClient.get(`/admin/series/${id}`),

  updateSeries: (id: string, data: any) =>
    apiClient.put(`/admin/series/${id}`, data),

  deleteSeries: (id: string) =>
    apiClient.delete(`/admin/series/${id}`),

  getStudentCountByDynamicSeries: () =>
    apiClient.get('/admin/students/series/count/dynamic')
};

export default apiClient;
