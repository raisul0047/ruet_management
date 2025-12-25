import nodemailer, { Transporter } from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Email configuration - will be initialized when first used
let transporter: Transporter | null = null;

const getTransporter = (): Transporter => {
  if (!transporter) {
    const emailConfig = {
      user: process.env.EMAIL_USER?.trim(),
      pass: process.env.EMAIL_PASSWORD?.trim()
    };

    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailConfig.user || 'test@gmail.com',
        pass: emailConfig.pass || ''
      },
      connectionTimeout: 10000,
      socketTimeout: 10000
    });

    console.log('📧 Email Service Configuration:');
    console.log(`   Mode: 📨 Production (sends real emails)`);
    console.log(`   Service: Gmail`);
    console.log(`   Email User: ${emailConfig.user ? '✅ Configured' : '❌ NOT SET'}`);
    console.log(`   Email Password: ${emailConfig.pass ? '✅ Configured' : '❌ NOT SET'}`);
    if (!emailConfig.user || !emailConfig.pass) {
      console.warn('⚠️  WARNING: Email credentials not found. Email sending may fail. Check your .env file.');
    }
  }
  return transporter;
};

export const sendOTPEmail = async (
  email: string,
  otp: string,
  purpose: 'login' | 'email_verification'
): Promise<void> => {
  try {
    const purposeText = purpose === 'login' ? 'Login' : 'Email Verification';
    
    const mailOptions: EmailOptions = {
      to: email,
      subject: `${purposeText} OTP - Bimika`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 20px; border-radius: 8px;">
          <div style="max-width: 500px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Your ${purposeText} OTP</h2>
            <p style="color: #6b7280; margin-bottom: 20px;">Your one-time password (OTP) is:</p>
            <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
              <h1 style="color: #2563eb; margin: 0; letter-spacing: 4px; font-size: 32px;">${otp}</h1>
            </div>
            <p style="color: #6b7280; margin-bottom: 10px;">This OTP is valid for 10 minutes.</p>
            <p style="color: #6b7280;">If you did not request this, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">Bimika - Educational Platform</p>
          </div>
        </div>
      `
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw error;
  }
};

export const sendPasswordResetOTPEmail = async (
  email: string,
  otp: string
): Promise<void> => {
  try {
    const mailOptions: EmailOptions = {
      to: email,
      subject: 'Password Reset OTP - Bimika',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 20px; border-radius: 8px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <!-- Header with Icon -->
            <div style="text-align: center; margin-bottom: 30px;">
              <div style="display: inline-block; background-color: #fee2e2; padding: 15px; border-radius: 50%; margin-bottom: 20px;">
                <span style="font-size: 40px;">🔐</span>
              </div>
              <h1 style="color: #1f2937; margin: 0; font-size: 28px;">Password Reset Request</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 14px;">We received a request to reset your password</p>
            </div>

            <!-- Content -->
            <p style="color: #374151; font-size: 15px; line-height: 1.6; margin: 20px 0;">
              Hi there,
            </p>
            
            <p style="color: #374151; font-size: 15px; line-height: 1.6; margin: 15px 0;">
              You requested to reset your password for your Bimika account. Please use the following One-Time Password (OTP) to proceed with resetting your password:
            </p>

            <!-- OTP Box -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px; text-align: center; margin: 30px 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <p style="color: #ffffff; font-size: 14px; margin: 0 0 15px 0; text-transform: uppercase; letter-spacing: 2px; opacity: 0.9;">Your OTP Code</p>
              <div style="background-color: rgba(255,255,255,0.2); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                <h1 style="color: #ffffff; margin: 0; letter-spacing: 8px; font-size: 36px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);">${otp}</h1>
              </div>
            </div>

            <!-- Warning Box -->
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 25px 0;">
              <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>⏰ Important:</strong> This OTP is valid for <strong>10 minutes</strong> only. If you don't use it within this time, you'll need to request a new one.
              </p>
            </div>

            <!-- Instructions -->
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 16px;">How to Reset Your Password</h3>
              <ol style="color: #374151; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Return to the password reset page</li>
                <li>Enter the OTP code shown above</li>
                <li>Create your new password</li>
                <li>Confirm your new password</li>
                <li>Click submit to complete the process</li>
              </ol>
            </div>

            <!-- Security Notice -->
            <div style="background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 6px; margin: 25px 0;">
              <p style="color: #7f1d1d; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>🔒 Security Notice:</strong> If you did not request a password reset, please ignore this email and ensure your account is secure. You may want to change your password as a precaution.
              </p>
            </div>

            <!-- Support Section -->
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 13px; margin: 0 0 10px 0;">
                Need help? Contact our support team:
              </p>
              <p style="color: #2563eb; font-size: 13px; margin: 0; font-weight: 500;">
                📧 support@bimika.edu
              </p>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © 2024 Bimika Educational Platform. All rights reserved.
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 8px 0 0 0;">
                This is an automated message. Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`✅ Password reset OTP email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    throw error;
  }
};

export const sendAccountCreationEmail = async (
  email: string,
  tempPassword: string,
  userType: 'Teacher' | 'Student' | 'Admin'
): Promise<void> => {
  try {
    const dashboardUrl = userType === 'Teacher' 
      ? `${process.env.FRONTEND_URL || 'http://localhost:3000'}/teacher/dashboard`
      : userType === 'Student'
      ? `${process.env.FRONTEND_URL || 'http://localhost:3000'}/student/dashboard`
      : `${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/dashboard`;

    const mailOptions: EmailOptions = {
      to: email,
      subject: `Welcome to RUET - Your ${userType} Account is Ready`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 20px; border-radius: 8px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px;">
              <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Welcome to RUET</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0;">Rajshahi University of Engineering & Technology</p>
            </div>

            <!-- Content -->
            <p style="color: #1f2937; font-size: 16px; margin: 20px 0;">
              Dear User,
            </p>
            
            <p style="color: #374151; font-size: 15px; line-height: 1.6; margin: 15px 0;">
              Congratulations! Your <strong>${userType}</strong> account has been successfully created on the RUET Bimika platform. You can now access all the educational resources and features available to you.
            </p>

            <!-- Credentials Box -->
            <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; margin: 25px 0; border-radius: 8px;">
              <h3 style="color: #1e40af; margin: 0 0 15px 0; font-size: 16px;">Your Login Email</h3>
              
              <div style="margin-bottom: 15px;">
                <p style="color: #6b7280; font-size: 13px; margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 0.5px;">Email Address</p>
                <p style="color: #1f2937; font-size: 15px; margin: 0; word-break: break-all; font-weight: 500;">${email}</p>
              </div>

              <div style="background-color: #fef3c7; border: 1px solid #fbbf24; padding: 12px; border-radius: 6px; margin-top: 15px;">
                <p style="color: #92400e; font-size: 13px; margin: 0;">
                  🔐 <strong>Set Your Password:</strong> Click the button below to set up your password and access your dashboard.
                </p>
              </div>
            </div>

            <!-- Action Button -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="${dashboardUrl}" style="display: inline-block; background-color: #2563eb; color: white; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; transition: background-color 0.2s ease;">
                Access Your Dashboard
              </a>
            </div>

            <!-- Next Steps -->
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 16px;">Next Steps</h3>
              <ol style="color: #374151; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Click the "Access Your Dashboard" button above</li>
                <li>You will be redirected to the login page</li>
                <li>Click "Forgot Password?" to set your own password</li>
                <li>Enter the OTP sent to your email</li>
                <li>Create a secure password that only you know</li>
                <li>Login and start using the platform</li>
              </ol>
            </div>

            <!-- Support Section -->
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 13px; margin: 0;">
                If you did not create this account or have any questions, please contact our support team.
              </p>
              <p style="color: #6b7280; font-size: 13px; margin: 10px 0 0 0;">
                <strong>Support Email:</strong> support@ruet.edu
              </p>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © 2025 RUET Bimika Platform. All rights reserved.
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 8px 0 0 0;">
                This is an automated message. Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`✅ Account creation email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending account creation email:', error);
    throw error;
  }
};

export const sendCourseAssignmentEmail = async (
  teacherEmail: string,
  teacherName: string,
  courseCode: string,
  courseName: string
): Promise<void> => {
  try {
    const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/teacher/dashboard`;

    const mailOptions: EmailOptions = {
      to: teacherEmail,
      subject: `New Course Assignment - ${courseCode}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 20px; border-radius: 8px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #10b981; padding-bottom: 20px;">
              <div style="display: inline-block; background-color: #d1fae5; padding: 15px; border-radius: 50%; margin-bottom: 15px;">
                <span style="font-size: 40px;">📚</span>
              </div>
              <h1 style="color: #1f2937; margin: 0; font-size: 28px;">New Course Assignment</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0;">RUET - Rajshahi University of Engineering & Technology</p>
            </div>

            <!-- Content -->
            <p style="color: #1f2937; font-size: 16px; margin: 20px 0;">
              Dear ${teacherName},
            </p>
            
            <p style="color: #374151; font-size: 15px; line-height: 1.6; margin: 15px 0;">
              You have been assigned to teach a new course. Congratulations on this assignment!
            </p>

            <!-- Course Details Box -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 25px; border-radius: 12px; margin: 25px 0; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.2);">
              <p style="color: #ffffff; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Course Details</p>
              
              <div style="background-color: rgba(255,255,255,0.15); padding: 15px; border-radius: 8px; backdrop-filter: blur(10px); margin-bottom: 15px;">
                <p style="color: #ffffff; font-size: 13px; margin: 0 0 5px 0; opacity: 0.9;">Course Code</p>
                <h2 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 1px;">${courseCode}</h2>
              </div>

              <div style="background-color: rgba(255,255,255,0.15); padding: 15px; border-radius: 8px; backdrop-filter: blur(10px);">
                <p style="color: #ffffff; font-size: 13px; margin: 0 0 5px 0; opacity: 0.9;">Course Name</p>
                <h3 style="color: #ffffff; margin: 0; font-size: 18px; font-weight: 600;">${courseName}</h3>
              </div>
            </div>

            <!-- Next Steps -->
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 16px;">📋 Next Steps</h3>
              <ol style="color: #374151; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Access your teacher dashboard using the button below</li>
                <li>View complete course details and syllabus</li>
                <li>Upload course materials for students</li>
                <li>Create announcements and share resources</li>
                <li>Track student progress and attendance</li>
              </ol>
            </div>

            <!-- Action Button -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="${dashboardUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
                Go to Dashboard
              </a>
            </div>

            <!-- Support Section -->
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 13px; margin: 0;">
                If you have any questions about this course assignment, please contact the administration.
              </p>
              <p style="color: #6b7280; font-size: 13px; margin: 10px 0 0 0;">
                <strong>Support Email:</strong> support@ruet.edu
              </p>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © 2025 RUET Bimika Platform. All rights reserved.
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 8px 0 0 0;">
                This is an automated message. Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`✅ Course assignment email sent to ${teacherEmail}`);
  } catch (error) {
    console.error('❌ Error sending course assignment email:', error);
    throw error;
  }
};

export const sendNoticeEmail = async (
  recipientEmail: string,
  recipientName: string,
  noticeTitle: string,
  noticeContent: string,
  noticeType: string,
  targetSeries?: string
): Promise<void> => {
  try {
    const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`;

    const mailOptions: EmailOptions = {
      to: recipientEmail,
      subject: `📢 New Notice: ${noticeTitle}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 20px; border-radius: 8px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #3b82f6; padding-bottom: 20px;">
              <div style="display: inline-block; background-color: #dbeafe; padding: 15px; border-radius: 50%; margin-bottom: 15px;">
                <span style="font-size: 48px;">📢</span>
              </div>
              <h1 style="color: #1f2937; margin: 0; font-size: 28px; font-weight: 700;">New Notice</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 14px;">RUET - Rajshahi University of Engineering & Technology</p>
            </div>

            <!-- Greeting -->
            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
              Dear <strong>${recipientName}</strong>,
            </p>

            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
              A new ${noticeType === 'global' ? 'general' : 'series-specific'} notice has been posted for you.
            </p>

            <!-- Notice Details Box -->
            <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-left: 4px solid #3b82f6; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
              <h2 style="color: #1e40af; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">
                📋 ${noticeTitle}
              </h2>
              ${targetSeries ? `<p style="color: #3b82f6; font-size: 14px; margin-bottom: 15px; font-weight: 500;">📚 Target: ${targetSeries} Series</p>` : ''}
              <div style="background-color: white; border-radius: 6px; padding: 15px; margin-top: 12px;">
                <p style="color: #4b5563; font-size: 15px; line-height: 1.7; margin: 0; white-space: pre-wrap;">${noticeContent}</p>
              </div>
            </div>

            <!-- Call to Action -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="${dashboardUrl}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
                View Dashboard
              </a>
            </div>

            <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 25px; text-align: center;">
              Please check your dashboard for more details and any attachments related to this notice.
            </p>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © 2025 RUET Bimika Platform. All rights reserved.
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 8px 0 0 0;">
                This is an automated message. Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`✅ Notice email sent to ${recipientEmail}`);
  } catch (error) {
    console.error(`❌ Error sending notice email to ${recipientEmail}:`, error);
    // Don't throw error - we don't want to fail notice creation if email fails
  }
};
