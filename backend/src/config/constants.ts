export const ROLES = {
  ADMIN: 'admin' as const,
  TEACHER: 'teacher' as const,
  STUDENT: 'student' as const
} as const;

export const SERIES: string[] = [];

export const NOTICE_TYPES = {
  GLOBAL: 'global' as const,
  SERIES: 'series' as const
} as const;

export const NOTICE_PRIORITY = {
  LOW: 'low' as const,
  MEDIUM: 'medium' as const,
  HIGH: 'high' as const
} as const;

export const FILE_TYPES = {
  PDF: 'pdf' as const,
  PPTX: 'pptx' as const,
  DOCX: 'docx' as const,
  ZIP: 'zip' as const
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
} as const;

export const OTP_PURPOSES = {
  LOGIN: 'login' as const,
  EMAIL_VERIFICATION: 'email_verification' as const,
  PASSWORD_RESET: 'password_reset' as const
} as const;


