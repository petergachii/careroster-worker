import { z } from "zod";

/**
 * Build-time configuration. Expo inlines `EXPO_PUBLIC_*` values when the app
 * is bundled, so each must be read by its full name. Only public values live
 * here: the Supabase URL and publishable key are designed to ship in apps,
 * and Row Level Security decides what they can reach. No secret or
 * service-role key may ever be added.
 */
export const PRODUCTION_SUPABASE_REF = "ajcddpnprpfzmdvmrbmz";

const schema = z
  .object({
    appEnv: z.enum(["development", "staging", "production"]),
    supabaseUrl: z.url(),
    supabasePublishableKey: z.string().min(20),
    sentryDsn: z.string().optional(),
    passkeyRpId: z.string().optional(),
    webUrl: z.url(),
  })
  .superRefine((v, ctx) => {
    const isProdBackend = v.supabaseUrl.includes(PRODUCTION_SUPABASE_REF);
    if (v.appEnv !== "production" && isProdBackend)
      ctx.addIssue({ code: "custom", message: "A non-production build must not use the production Supabase project" });
    if (v.appEnv === "production" && !isProdBackend)
      ctx.addIssue({ code: "custom", message: "A production build must use the production Supabase project" });
    if (/service_role|sb_secret_/i.test(v.supabasePublishableKey))
      ctx.addIssue({ code: "custom", message: "A secret key was supplied where the publishable key belongs" });
  });

export type AppEnv = z.infer<typeof schema>;

export function parseEnv(raw: Record<string, string | undefined>): AppEnv {
  const result = schema.safeParse({
    appEnv: raw.EXPO_PUBLIC_APP_ENV ?? "development",
    supabaseUrl: raw.EXPO_PUBLIC_SUPABASE_URL,
    supabasePublishableKey: raw.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    sentryDsn: raw.EXPO_PUBLIC_SENTRY_DSN || undefined,
    passkeyRpId: raw.EXPO_PUBLIC_PASSKEY_RP_ID || undefined,
    webUrl: raw.EXPO_PUBLIC_WEB_URL ?? "https://careroster-black.vercel.app",
  });
  if (result.success) return result.data;
  const names: Record<string, string> = {
    supabaseUrl: "EXPO_PUBLIC_SUPABASE_URL",
    supabasePublishableKey: "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    appEnv: "EXPO_PUBLIC_APP_ENV",
    webUrl: "EXPO_PUBLIC_WEB_URL",
  };
  const problems = result.error.issues.map((i) => {
    const key = String(i.path[0] ?? "");
    return names[key] ? `${names[key]} is missing or invalid` : i.message;
  });
  throw new Error(
    `CareRoster configuration problem: ${problems.join("; ")}. ` +
      "For a development build, run `eas env:pull --environment development` in apps/worker " +
      "(or copy .env.example to .env.local and fill it in), then restart `npx expo start --dev-client --clear`.",
  );
}

export const env: AppEnv = parseEnv({
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
  EXPO_PUBLIC_PASSKEY_RP_ID: process.env.EXPO_PUBLIC_PASSKEY_RP_ID,
  EXPO_PUBLIC_WEB_URL: process.env.EXPO_PUBLIC_WEB_URL,
});
