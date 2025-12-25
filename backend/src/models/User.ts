import mongoose, { Document, Schema } from 'mongoose';
import bcryptjs from 'bcryptjs';
import { ROLES, OTP_PURPOSES } from '../config/constants';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  phone?: string;
  passwordHash: string;
  role: 'admin' | 'teacher' | 'student';
  fullName: string;
  admin?: {
    isSuperAdmin: boolean;
    permissions: string[];
  };
  teacher?: {
    teacherId: string;
    assignedCourses: mongoose.Types.ObjectId[];
    department: string;
    joiningDate: Date;
  };
  student?: {
    studentId: string;
    series: string;
    enrollmentDate: Date;
    enrolledCourses: mongoose.Types.ObjectId[];
  };
  isActive: boolean;
  lastLogin?: Date;
  otp?: {
    code: string;
    expiresAt: Date;
    purpose: 'login' | 'email_verification' | 'password_reset';
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
  toJSON(): Record<string, any>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT],
      required: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    admin: {
      isSuperAdmin: {
        type: Boolean,
        default: false
      },
      permissions: [String]
    },
    teacher: {
      teacherId: String,
      assignedCourses: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Course'
        }
      ],
      department: String,
      joiningDate: Date
    },
    student: {
      studentId: String,
      series: String,
      enrollmentDate: Date,
      enrolledCourses: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Course'
        }
      ]
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: Date,
    otp: {
      code: String,
      expiresAt: Date,
      purpose: {
        type: String,
        enum: [OTP_PURPOSES.LOGIN, OTP_PURPOSES.EMAIL_VERIFICATION, OTP_PURPOSES.PASSWORD_RESET]
      }
    }
  },
  {
    timestamps: true
  }
);

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ 'student.series': 1, isActive: 1 });
userSchema.index({ 'teacher.assignedCourses': 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    console.log('⏭️  Password not modified, skipping hash');
    return next();
  }

  try {
    console.log('🔒 Hashing password... (pre-save hook triggered)');
    const plainPassword = this.passwordHash;
    const salt = await bcryptjs.genSalt(10);
    this.passwordHash = await bcryptjs.hash(this.passwordHash, salt);
    console.log('✅ Password hashed successfully');
    console.log('   Plain length:', plainPassword.length, '| Hash length:', this.passwordHash.length);
    next();
  } catch (error) {
    console.error('❌ Error hashing password:', error);
    next(error as Error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return await bcryptjs.compare(candidatePassword, this.passwordHash);
};

// Hide sensitive data
userSchema.methods.toJSON = function (): Record<string, any> {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.otp;
  return obj;
};

const User = mongoose.model<IUser>('User', userSchema);

export default User;



