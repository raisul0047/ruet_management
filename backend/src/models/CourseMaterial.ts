import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseMaterial extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  description?: string;
  driveFileId?: string; // Google Drive file ID
  createdAt: Date;
  updatedAt: Date;
}

const courseMaterialSchema = new Schema<ICourseMaterial>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true
    },
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      trim: true
    },
    driveFileId: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes
courseMaterialSchema.index({ courseId: 1, uploadedAt: -1 });
courseMaterialSchema.index({ uploadedBy: 1 });

const CourseMaterial = mongoose.model<ICourseMaterial>('CourseMaterial', courseMaterialSchema);

export default CourseMaterial;
