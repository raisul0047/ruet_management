import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/auth';
import User from '../models/User';
import { HTTP_STATUS } from '../config/constants';

interface AuthRequest extends Request {
  user?: any;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'No token provided'
      });
      return;
    }

    const decoded = verifyToken(token) as TokenPayload;
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'User not found or inactive'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: (error as Error).message
    });
  }
};

export const authorize = (requiredRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!requiredRoles.includes(req.user?.role)) {
      res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Not authorized for this action'
      });
      return;
    }
    next();
  };
};

export const checkAdminAccess = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== 'admin') {
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      message: 'Only admins can perform this action'
    });
    return;
  }
  next();
};

export const checkTeacherAccess = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== 'teacher') {
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      message: 'Only teachers can perform this action'
    });
    return;
  }
  next();
};

export const checkStudentAccess = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== 'student') {
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      message: 'Only students can perform this action'
    });
    return;
  }
  next();
};



