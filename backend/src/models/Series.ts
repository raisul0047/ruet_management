import mongoose, { Document, Schema } from 'mongoose';

export interface ISeries extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  code: string;
  description?: string;
  year?: number;
  semester?: number;
  studentCount?: number;
  isActive: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const seriesSchema = new Schema<ISeries>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    description: String,
    year: {
      type: Number,
      min: 1,
      max: 4
    },
    semester: {
      type: Number,
      min: 1,
      max: 8
    },
    studentCount: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Indexes
seriesSchema.index({ code: 1 }, { unique: true });
seriesSchema.index({ name: 1 }, { unique: true });
seriesSchema.index({ year: 1, semester: 1 });
seriesSchema.index({ isActive: 1 });

const Series = mongoose.model<ISeries>('Series', seriesSchema);

export default Series;


