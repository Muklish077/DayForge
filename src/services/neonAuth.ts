import { createAuthClient } from "@neon/auth";

const url = import.meta.env.VITE_NEON_AUTH_URL?.trim();

export const neonAuth = url ? createAuthClient(url) : null;

export function requireNeonAuth() {
  if (!neonAuth) {
    throw new Error("Neon Auth is not configured. Set VITE_NEON_AUTH_URL in .env and restart Vite.");
  }
  return neonAuth;
}

// The installed Neon SDK provides these documented OTP methods at runtime,
// but its generated TypeScript declarations omit the OTP plugin namespace.
type OtpResult = Promise<{ error: { message?: string } | null }>;
interface EmailOtpMethods {
  sendVerificationOtp(input: { email: string; type: "email-verification" | "forget-password" }): OtpResult;
  verifyEmail(input: { email: string; otp: string }): OtpResult;
  resetPassword(input: { email: string; otp: string; password: string }): OtpResult;
}

export function requireEmailOtp() {
  return (requireNeonAuth() as unknown as { emailOtp: EmailOtpMethods }).emailOtp;
}
