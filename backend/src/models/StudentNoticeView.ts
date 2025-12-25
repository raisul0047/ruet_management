import mongoose, { Document, Schema } from 'mongoose';

export interface IStudentNoticeView extends Document {
  _id: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  noticeId: mongoose.Types.ObjectId;
  viewedAt: Date;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentNoticeViewSchema = new Schema<IStudentNoticeView>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    noticeId: {
      type: Schema.Types.ObjectId,
      ref: 'Notice',
      required: true
    },
    viewedAt: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Indexes
studentNoticeViewSchema.index({ studentId: 1, noticeId: 1 }, { unique: true });
studentNoticeViewSchema.index({ noticeId: 1, viewedAt: -1 });

const StudentNoticeView = mongoose.model<IStudentNoticeView>('StudentNoticeView', studentNoticeViewSchema);

export default StudentNoticeView;


