import { redact } from "@/lib/logger";
import { parseEnv, PRODUCTION_SUPABASE_REF } from "@/lib/env";

describe("redact", () => {
  it("removes tokens, keys, emails, ids, phone and NDIS numbers", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.c2lnbmF0dXJlc2lnbmF0dXJl";
    const out = redact(
      `${jwt} sb_publishable_abc123 worker@example.com 6f1c2a10-1d3b-4c5e-8f90-0a1b2c3d4e5f 0423 111 222 430123456 careroster://auth/confirm?token_hash=abcdef123456&type=recovery&code=xyz`,
    );
    expect(out).not.toMatch(/eyJ|sb_publishable_abc|worker@|6f1c2a10|0423|430123456|abcdef123456|xyz/);
    expect(out).toContain("token_hash=[redacted]");
    expect(out).toContain("type=recovery");
  });
});

describe("environment guards", () => {
  const ok = { EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_xxxxxxxxxxxxxxxxxxxx" };
  it("refuses production data in a non-production build", () => {
    expect(() => parseEnv({ ...ok, EXPO_PUBLIC_APP_ENV: "staging", EXPO_PUBLIC_SUPABASE_URL: `https://${PRODUCTION_SUPABASE_REF}.supabase.co` })).toThrow(/non-production/);
    expect(() => parseEnv({ ...ok, EXPO_PUBLIC_APP_ENV: "development", EXPO_PUBLIC_SUPABASE_URL: `https://${PRODUCTION_SUPABASE_REF}.supabase.co` })).toThrow();
  });
  it("refuses a production build pointed elsewhere", () => {
    expect(() => parseEnv({ ...ok, EXPO_PUBLIC_APP_ENV: "production", EXPO_PUBLIC_SUPABASE_URL: "https://mgropyqhvelrckwjuglp.supabase.co" })).toThrow(/production build/);
  });
  it("refuses a secret key in place of the publishable key", () => {
    expect(() => parseEnv({ EXPO_PUBLIC_APP_ENV: "staging", EXPO_PUBLIC_SUPABASE_URL: "https://mgropyqhvelrckwjuglp.supabase.co", EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ["sb", "secret", "x".repeat(22)].join("_") })).toThrow(/secret/);
  });
  it("accepts staging with the staging project", () => {
    const e = parseEnv({ ...ok, EXPO_PUBLIC_APP_ENV: "staging", EXPO_PUBLIC_SUPABASE_URL: "https://mgropyqhvelrckwjuglp.supabase.co" });
    expect(e.appEnv).toBe("staging");
    expect(e.passkeyRpId).toBeUndefined();
  });
});

describe("missing configuration", () => {
  it("names the missing variables and how to fix it", () => {
    expect(() => parseEnv({ EXPO_PUBLIC_APP_ENV: "development" })).toThrow(/EXPO_PUBLIC_SUPABASE_URL is missing.*eas env:pull/);
  });
});
