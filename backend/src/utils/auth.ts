import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { Types } from 'mongoose';

export interface TokenPayload extends JwtPayload {
  userId: string;
}

export const generateToken = (userId: Types.ObjectId | string): string => {
  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ userId }, jwtSecret, { expiresIn } as SignOptions);
};

export const verifyToken = (token: string): TokenPayload => {
  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
    return jwt.verify(token, jwtSecret) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const getOTPExpiry = (): Date => {
  const expiryMinutes = parseInt(process.env.OTP_EXPIRY_TIME || '10', 10);
  return new Date(Date.now() + expiryMinutes * 60 * 1000);
};


