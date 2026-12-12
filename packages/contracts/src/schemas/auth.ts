import { z } from "zod";

/**
 * Same rules and messages as the web app's `src/lib/validation/auth.ts`
 * (careroster 1.2.8). The web app switches to these exports when it adopts
 * the package, so there is one copy.
 */
export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(72, "Use 72 characters or fewer")
  .refine((v) => /[a-z]/i.test(v) && /\d/.test(v), "Include at least one letter and one number");

/**
 * Trims before checking the format. The web app's `z.email().trim()` checks
 * first, so an address with a trailing space (common with phone keyboards and
 * autofill) is rejected there instead of trimmed.
 */
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

/** A six-digit authenticator-app code. */
export const totpCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app"),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type TotpCodeInput = z.infer<typeof totpCodeSchema>;
