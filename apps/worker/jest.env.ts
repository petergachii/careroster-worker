// Test configuration: a local, non-production backend only.
process.env.EXPO_PUBLIC_APP_ENV = "development";
process.env.EXPO_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test_key_000000";
process.env.EXPO_PUBLIC_WEB_URL = "https://careroster.test";
process.env.EXPO_NO_TELEMETRY = "1";
