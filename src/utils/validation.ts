import { z } from 'zod';

/** Shared Zod schemas – same password rules as the YYJCPL mobile apps. */
export const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .email('Enter a valid email address');

export const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Include at least one capital letter')
  .regex(/[a-z]/, 'Include at least one small letter')
  .regex(/\d/, 'Include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Include at least one special character');

export const phoneField = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const optionalPhone = z
  .string()
  .trim()
  .refine(v => v === '' || /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number')
  .optional();

export const loginSchema = z.object({
  // The configured backend administrator may use `admin` rather than an email
  // address. The payload field stays named `email` because that is the API contract.
  email: z.string().trim().min(1, 'Enter your admin login'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: emailField,
    otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code sent to your email'),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1, 'Re-enter your new password'),
  })
  .refine(d => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

/** Password strength 0–4 for the meter on password forms. */
export function passwordStrength(pw: string): number {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}
