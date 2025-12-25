import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  _id: mongoose.Types.ObjectId;
  courseCode: string;
  courseName?: string;
  name?: string;
  description?: string;
  credits: number;
  type?: 'theory' | 'practical' | 'lab' | 'project';
  semester?: number;
  year?: number;
  series?: number;
  assignedTeachers: mongoose.Types.ObjectId[];
  eligibleSeries: string[];
  schedule?: {
    day: string;
    time: string;
    room: string;
  };
  materialsCount?: number;
  lastMaterialUpdate?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    courseCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    courseName: {
      type: String,
      trim: true
    },
    name: {
      type: String,
      trim: true
    },
    description: String,
    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 6
    },
    type: {
      type: String,
      enum: ['theory', 'practical', 'lab', 'project'],
      default: 'theory'
    },
    semester: {
      type: Number,
      min: 1,
      max: 8
    },
    year: {
      type: Number,
      min: 1,
      max: 4
    },
    series: {
      type: Number,
      min: 1,
      max: 4
    },
    assignedTeachers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    eligibleSeries: [String],
    schedule: {
      day: String,
      time: String,
      room: String
    },
    materialsCount: {
      type: Number,
      default: 0
    },
    lastMaterialUpdate: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes
courseSchema.index({ courseCode: 1 }, { unique: true });
courseSchema.index({ assignedTeachers: 1 });
courseSchema.index({ eligibleSeries: 1, isActive: 1 });
courseSchema.index({ semester: 1, series: 1 });

const Course = mongoose.model<ICourse>('Course', courseSchema);

export default Course;


