import express, { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as noticeController from '../controllers/noticeController';
import { authenticate, authorize, checkStudentAccess } from '../middleware/auth';

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = 'uploads/notices';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for memory storage (for Google Drive upload)
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/zip'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Public routes (authenticated)
router.get('/', authenticate, noticeController.getAllNotices);

// Admin and Teacher can create notices
router.post('/', authenticate, authorize(['admin', 'teacher']), upload.single('attachment'), noticeController.createNotice);

// Student-specific routes
router.get('/student/feed', authenticate, checkStudentAccess, noticeController.getNoticesForStudent);

// Get notice by ID
router.get('/:noticeId', authenticate, noticeController.getNoticeById);

// Update and delete (admin and creator only)
router.put('/:noticeId', authenticate, noticeController.updateNotice);
router.delete('/:noticeId', authenticate, noticeController.deleteNotice);

// Get notice views (admin and creator)
router.get('/:noticeId/views', authenticate, noticeController.getNoticeViews);

// Get creator's notices
router.get('/creator/notices', authenticate, authorize(['admin', 'teacher']), noticeController.getNoticesByCreator);

export default router;



