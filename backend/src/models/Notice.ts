import mongoose, { Document, Schema } from 'mongoose';
import { NOTICE_TYPES, NOTICE_PRIORITY } from '../config/constants';

export interface INotice extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  content: string;
  type: 'global' | 'series';
  targetSeries: string[];
  createdBy: mongoose.Types.ObjectId;
  creatorRole: 'admin' | 'teacher';
  creatorName: string;
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize: number;
    uploadedAt: Date;
  }>;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  isPublished: boolean;
  publishDate: Date;
  expiryDate?: Date;
  courseId?: mongoose.Types.ObjectId;
  relatedCourse?: mongoose.Types.ObjectId;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const noticeSchema = new Schema<INotice>(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: [NOTICE_TYPES.GLOBAL, NOTICE_TYPES.SERIES],
      required: true
    },
    targetSeries: [String],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    creatorRole: {
      type: String,
      enum: ['admin', 'teacher'],
      required: true
    },
    creatorName: {
      type: String,
      required: true
    },
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
        fileSize: Number,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    priority: {
      type: String,
      enum: [NOTICE_PRIORITY.LOW, NOTICE_PRIORITY.MEDIUM, NOTICE_PRIORITY.HIGH],
      default: NOTICE_PRIORITY.MEDIUM
    },
    tags: [String],
    isPublished: {
      type: Boolean,
      default: true
    },
    publishDate: {
      type: Date,
      default: Date.now
    },
    expiryDate: Date,
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    relatedCourse: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    viewCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes
noticeSchema.index({ type: 1, targetSeries: 1, publishDate: -1 });
noticeSchema.index({ isPublished: 1, publishDate: -1 });
noticeSchema.index({ relatedCourse: 1 });
noticeSchema.index({ createdAt: -1 });

const Notice = mongoose.model<INotice>('Notice', noticeSchema);

export default Notice;



