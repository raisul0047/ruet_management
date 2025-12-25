import express from 'express';
import * as courseController from '../controllers/courseController';
import { authenticate, checkAdminAccess } from '../middleware/auth';
import uploadMaterial from '../middleware/fileUpload';

const router = express.Router();

// Admin routes
router.post('/', authenticate, checkAdminAccess, courseController.createCourse);
router.get('/', authenticate, courseController.getAllCourses);

// Course registration (must be before /:courseId to avoid conflicts)
router.post('/register', authenticate, courseController.registerCourses);

// Teacher and Student routes (must be before /:courseId to avoid conflicts)
router.get('/teacher/my-courses', authenticate, courseController.getTeacherCourses);
router.get('/student/my-courses', authenticate, courseController.getStudentCourses);
router.get('/series/:series/courses', authenticate, courseController.getSeriesCourses);

// Course materials (must be before /:courseId to avoid conflicts)
router.post('/materials/upload', authenticate, uploadMaterial.single('file'), courseController.uploadCourseMaterial);
router.delete('/materials/:materialId', authenticate, courseController.deleteCourseMaterial);

// Specific courseId routes (must come after specific paths)
router.get('/:courseId', authenticate, courseController.getCourseById);
router.put('/:courseId', authenticate, checkAdminAccess, courseController.updateCourse);
router.delete('/:courseId', authenticate, checkAdminAccess, courseController.deleteCourse);

// Teacher assignment (specific courseId sub-routes)
router.post('/:courseId/assign-teacher', authenticate, checkAdminAccess, courseController.assignTeacherToCourse);
router.post('/:courseId/remove-teacher', authenticate, checkAdminAccess, courseController.removeTeacherFromCourse);

// Course materials with courseId (must come after /:courseId)
router.get('/:courseId/materials', authenticate, courseController.getCourseMaterials);
router.get('/:courseId/students', authenticate, courseController.getCourseStudents);

export default router;



