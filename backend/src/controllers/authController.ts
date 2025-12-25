import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { generateToken, generateOTP, getOTPExpiry } from '../utils/auth';
import { sendOTPEmail, sendPasswordResetOTPEmail } from '../utils/email';
import { HTTP_STATUS, ROLES } from '../config/constants';

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      console.log('❌ Login failed: User not found for email:', email);
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('👤 Login attempt for user:', user.email, '| Role:', user.role);
    console.log('🔐 Comparing password...');
    console.log('🔐 Stored password hash length:', user.passwordHash.length);
    const isPasswordValid = await user.comparePassword(password);
    console.log('🔐 Password valid?:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Login failed: Invalid password for:', email);
      console.log('💡 Tip: Make sure you\'ve reset the password for THIS email address');
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (!user.isActive) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'User account is inactive'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOTP = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.otp || user.otp.code !== otp) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Check if OTP is for password reset
    if (user.otp.purpose !== 'password_reset') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Invalid OTP purpose'
      });
    }

    // Generate temporary token for password reset
    const tempToken = generateToken(user._id);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'OTP verified successfully',
      data: { tempToken }
    });
  } catch (error) {
    next(error);
  }
};

export const requestPasswordReset = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists for security
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'If an account exists with this email, you will receive a password reset OTP',
        data: { email }
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    // Save OTP to database with password_reset purpose
    user.otp = {
      code: otp,
      expiresAt: otpExpiry,
      purpose: 'password_reset'
    };

    await user.save();

    // Send OTP email
    try {
      await sendPasswordResetOTPEmail(email, otp);
    } catch (emailError) {
      console.error('Failed to send password reset OTP email:', emailError);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password reset OTP sent to your email',
      data: { email }
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'New password and confirmation are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (newPassword.length < 8) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
    }

    const user = await User.findById(req.user!._id);

    if (!user) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify the user has a valid password reset OTP
    if (!user.otp || user.otp.purpose !== 'password_reset') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No active password reset request found. Please request a new OTP.'
      });
    }

    // Update password and clear OTP
    console.log('🔐 Resetting password for user:', user.email);
    console.log('   User ID from token:', req.user!._id);
    console.log('📝 Password length:', newPassword.length);
    user.passwordHash = newPassword;
    user.otp = undefined;
    console.log('💾 Saving user with new password...');
    await user.save();
    console.log('✅ Password reset completed successfully');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const user = await User.findById(req.user!._id);
    const isPasswordValid = await user!.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    if (newPassword.length < 8) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
    }

    user!.passwordHash = newPassword;
    await user!.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!._id)
      .populate('teacher.assignedCourses', 'courseCode courseName')
      .populate('student.enrolledCourses', 'courseCode courseName');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, phone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { fullName, phone },
      { new: true, runValidators: true }
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};



