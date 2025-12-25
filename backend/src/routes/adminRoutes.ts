import express from 'express';
import * as adminController from '../controllers/adminController';
import { authenticate, checkAdminAccess } from '../middleware/auth';

const router = express.Router();

// Public routes (authenticated users can access)
router.get('/series', authenticate, adminController.getAllSeries);

// Admin-only routes
router.use(authenticate, checkAdminAccess);

router.post('/teachers', adminController.createTeacher);
router.post('/students', adminController.createStudent);
router.get('/users', adminController.getAllUsers);
router.get('/users/:userId', adminController.getUserById);
router.put('/users/:userId', adminController.updateUser);
router.post('/users/:userId/deactivate', adminController.deactivateUser);
router.get('/courses/:courseId/teachers', adminController.getTeachersForCourse);
router.get('/students/series/count', adminController.getStudentsBySeriesCount);

// Series Management Routes
router.post('/series', adminController.createSeries);
router.get('/series/:id', adminController.getSeriesById);
router.put('/series/:id', adminController.updateSeries);
router.delete('/series/:id', adminController.deleteSeries);
router.get('/students/series/count/dynamic', adminController.getStudentCountByDynamicSeries);

export default router;



