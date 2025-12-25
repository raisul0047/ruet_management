import { Request, Response, NextFunction } from 'express';
import Notice from '../models/Notice';
import StudentNoticeView from '../models/StudentNoticeView';
import Series from '../models/Series';
import User from '../models/User';
import { HTTP_STATUS, NOTICE_TYPES } from '../config/constants';
import { sendNoticeEmail } from '../utils/email';

export const createNotice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract fields from FormData
    let { title, content, type, targetSeries, priority, tags, courseId, expiryDate } = req.body;
    
    // Trim whitespace from title and content
    title = title?.trim?.() || '';
    content = content?.trim?.() || '';
    type = type?.trim?.() || '';

    // Validate required fields
    if (!title || !content || !type) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Title, content, and type are required',
        received: { title: !!title, content: !!content, type: !!type }
      });
    }

    // Validate type values
    if (!['global', 'series'].includes(type)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Type must be either "global" or "series"'
      });
    }

    // Convert series ID to series name
    let seriesNames: string[] = [];
    if (type === 'series' && targetSeries && targetSeries !== '' && targetSeries !== 'global') {
      try {
        // targetSeries could be an ID, so try to fetch the series
        const series = await Series.findById(targetSeries);
        if (series) {
          seriesNames = [series.name];
        } else {
          // If not found by ID, assume it's already a series name
          seriesNames = [targetSeries];
        }
      } catch (error) {
        // If error, assume it's a series name already
        seriesNames = [targetSeries];
      }
    }

    // Handle file attachment if provided
    let attachmentData = undefined;
    if (req.file) {
      let fileUrl: string;
      let driveFileId: string | undefined;

      // Try to upload to Google Drive first
      const googleDriveService = (await import('../services/googleDrive')).default;
      
      if (googleDriveService.isEnabled()) {
        try {
          console.log('📤 Uploading notice attachment to Google Drive...');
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
          const filepath = path.join('uploads', 'notices', filename);
          fs.writeFileSync(filepath, req.file.buffer);
          fileUrl = `/uploads/notices/${filename}`;
        }
      } else {
        // Use local storage with original filename
        const fs = await import('fs');
        const path = await import('path');
        const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        const timestamp = Date.now();
        const filename = `${timestamp}-${sanitizedName}`;
        const filepath = path.join('uploads', 'notices', filename);
        fs.writeFileSync(filepath, req.file.buffer);
        fileUrl = `/uploads/notices/${filename}`;
      }

      attachmentData = {
        fileName: req.file.originalname,
        fileUrl,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        driveFileId
      };
    }

    const notice = new Notice({
      title,
      content,
      type,
      targetSeries: seriesNames,
      courseId: courseId || undefined,
      createdBy: req.user!._id,
      creatorRole: req.user!.role,
      creatorName: req.user!.fullName,
      priority: priority || 'medium',
      tags: tags ? (Array.isArray(tags) ? tags : [tags]) : [],
      expiryDate: expiryDate || undefined,
      isPublished: true,
      publishDate: new Date(),
      attachments: attachmentData ? [attachmentData] : []
    });

    await notice.save();
    await notice.populate('createdBy', 'fullName email');
    if (notice.courseId) {
      await notice.populate('courseId', 'courseCode name');
    }

    // Send email notifications asynchronously (don't wait for completion)
    sendNoticeEmails(notice).catch(error => {
      console.error('Failed to send notice emails:', error);
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Notice created successfully',
      data: notice
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to send notice emails
async function sendNoticeEmails(notice: any): Promise<void> {
  try {
    console.log(`📧 Starting to send notice emails for: ${notice.title}`);
    
    let recipients: any[] = [];

    if (notice.type === 'global') {
      // Get all students and teachers for global notices
      console.log('📢 Global notice - fetching all students and teachers');
      recipients = await User.find({
        role: { $in: ['student', 'teacher'] },
        isActive: true
      }).select('email fullName role student.series');
      
      console.log(`Found ${recipients.length} recipients (students + teachers)`);
    } else if (notice.type === 'series' && notice.targetSeries && notice.targetSeries.length > 0) {
      // Get students from specific series
      console.log(`📚 Series notice - fetching students from series: ${notice.targetSeries.join(', ')}`);
      recipients = await User.find({
        role: 'student',
        'student.series': { $in: notice.targetSeries },
        isActive: true
      }).select('email fullName role student.series');
      
      console.log(`Found ${recipients.length} students in target series`);
    }

    // Send emails to all recipients
    const emailPromises = recipients.map(recipient => {
      const targetSeries = notice.type === 'series' && notice.targetSeries.length > 0 
        ? notice.targetSeries.join(', ') 
        : undefined;
      
      return sendNoticeEmail(
        recipient.email,
        recipient.fullName,
        notice.title,
        notice.content,
        notice.type,
        targetSeries
      );
    });

    await Promise.allSettled(emailPromises);
    console.log(`✅ Completed sending ${recipients.length} notice emails`);
  } catch (error) {
    console.error('❌ Error in sendNoticeEmails:', error);
    throw error;
  }
}

export const getNoticesForStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10' } = req.query as { page?: string; limit?: string };
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const studentSeries = req.user!.student?.series;

    // Query for notices visible to this student
    const query: any = {
      isPublished: true,
      $or: [
        { type: 'global' },
        { 
          type: 'series', 
          targetSeries: { $in: studentSeries ? [studentSeries] : [] }
        }
      ]
    };

    const notices = await Notice.find(query)
      .sort({ publishDate: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'fullName email')
      .populate('courseId', 'courseCode name');

    const total = await Notice.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: notices,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getNoticeById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { noticeId } = req.params;

    const notice = await Notice.findById(noticeId)
      .populate('createdBy', 'fullName email')
      .populate('relatedCourse', 'courseCode courseName');

    if (!notice) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Notice not found'
      });
    }

    // If student, check if notice is visible
    if (req.user!.role === 'student') {
      const studentSeries = req.user!.student?.series;
      const isVisible = 
        notice.type === NOTICE_TYPES.GLOBAL ||
        (notice.type === NOTICE_TYPES.SERIES && studentSeries && notice.targetSeries.includes(studentSeries));

      if (!isVisible) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: 'You do not have access to this notice'
        });
      }

      // Record view
      try {
        await StudentNoticeView.findOneAndUpdate(
          { studentId: req.user!._id, noticeId },
          { viewedAt: new Date(), isRead: true },
          { upsert: true }
        );

        notice.viewCount = (notice.viewCount || 0) + 1;
        await notice.save();
      } catch (viewError) {
        console.error('Error recording view:', viewError);
      }
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: notice
    });
  } catch (error) {
    next(error);
  }
};

export const getAllNotices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, series, page = '1', limit = '10' } = req.query as { type?: string; series?: string; page?: string; limit?: string };
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build query based on user role
    let query: any = { isPublished: true };

    // If student, only show notices for their series and global notices
    if (req.user!.role === 'student') {
      const studentSeries = req.user!.student?.series;
      query = {
        ...query,
        $or: [
          { type: 'global' },
          { type: 'series', targetSeries: { $in: studentSeries ? [studentSeries] : [] } }
        ]
      };
    } else {
      // For admin/teacher, apply optional filters
      if (type) query.type = type;
      if (series) query.targetSeries = { $in: [series] };
    }

    const notices = await Notice.find(query)
      .sort({ publishDate: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'fullName email')
      .populate('courseId', 'courseCode name');

    const total = await Notice.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: notices,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateNotice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { noticeId } = req.params;
    const { title, content, type, targetSeries, priority, tags, expiryDate } = req.body;

    const notice = await Notice.findById(noticeId);

    if (!notice) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Notice not found'
      });
    }

    // Check authorization
    if (notice.createdBy.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Not authorized to update this notice'
      });
    }

    if (title) notice.title = title;
    if (content) notice.content = content;
    if (type) notice.type = type;
    if (targetSeries) notice.targetSeries = targetSeries;
    if (priority) notice.priority = priority;
    if (tags) notice.tags = tags;
    if (expiryDate) notice.expiryDate = expiryDate;

    await notice.save();
    await notice.populate('createdBy', 'fullName email');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Notice updated successfully',
      data: notice
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNotice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { noticeId } = req.params;

    const notice = await Notice.findById(noticeId);

    if (!notice) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Notice not found'
      });
    }

    // Check authorization
    if (notice.createdBy.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Not authorized to delete this notice'
      });
    }

    await Notice.findByIdAndDelete(noticeId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getNoticeViews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { noticeId } = req.params;

    const notice = await Notice.findById(noticeId);

    if (!notice) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Notice not found'
      });
    }

    const views = await StudentNoticeView.find({ noticeId })
      .populate('studentId', 'fullName email student.studentId')
      .sort({ viewedAt: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        notice,
        views,
        totalViews: views.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getNoticesByCreator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10' } = req.query as { page?: string; limit?: string };
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = { createdBy: req.user!._id };

    const notices = await Notice.find(query)
      .sort({ publishDate: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'fullName email')
      .populate('relatedCourse', 'courseCode courseName');

    const total = await Notice.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: notices,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};




