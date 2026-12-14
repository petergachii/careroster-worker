import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * One configuration, three environments. EAS sets APP_ENV per build profile
 * (eas.json); the Supabase URL and publishable key come from that profile's
 * EAS environment variables. The checks below stop a non-production build
 * from pointing at production data, and the reverse.
 */
const PRODUCTION_SUPABASE_REF = "ajcddpnprpfzmdvmrbmz";
const APP_ENV = (process.env.EXPO_PUBLIC_APP_ENV ?? "development") as "development" | "staging" | "production";
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const RP_ID = process.env.EXPO_PUBLIC_PASSKEY_RP_ID ?? "";

if (!["development", "staging", "production"].includes(APP_ENV)) throw new Error(`Unknown EXPO_PUBLIC_APP_ENV "${APP_ENV}"`);
if (SUPABASE_URL) {
  const prod = SUPABASE_URL.includes(PRODUCTION_SUPABASE_REF);
  if (APP_ENV !== "production" && prod) throw new Error("A non-production build must not use the production Supabase project.");
  if (APP_ENV === "production" && !prod) throw new Error("A production build must use the production Supabase project.");
}
if (RP_ID.endsWith(".vercel.app") && APP_ENV === "production") throw new Error("Production passkeys can't use a temporary vercel.app domain.");

const VARIANT = {
  development: { suffix: ".dev", name: "CareRoster Dev", scheme: "careroster-worker-dev" },
  staging: { suffix: ".preview", name: "CareRoster Staging", scheme: "careroster-worker-preview" },
  production: { suffix: "", name: "CareRoster Worker", scheme: "careroster-worker" },
}[APP_ENV];

// Expo project (EAS). Not secret: it identifies the project, it grants nothing.
const EAS_PROJECT_ID = "8ff7c5b5-7768-4619-9cda-02a1b6312ab1";

// Placeholder prefix until the app IDs are confirmed (fixed once uploaded to the stores).
const ID = `au.careroster.worker${VARIANT.suffix}`;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: VARIANT.name,
  slug: "careroster-worker",
  owner: "weshapeitglobal",
  version: "1.0.2",
  orientation: "portrait",
  icon: "./assets/icon.png",
  scheme: VARIANT.scheme,
  userInterfaceStyle: "automatic",
  backgroundColor: "#FCFCF9",
  ios: {
    bundleIdentifier: ID,
    supportsTablet: false,
    // Passkeys and universal links for the chosen domain (empty until it's approved).
    associatedDomains: RP_ID ? [`webcredentials:${RP_ID}`, `applinks:${RP_ID}`] : [],
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyCollectedDataTypes: [],
    },
  },
  android: {
    package: ID,
    adaptiveIcon: {
      backgroundColor: "#00696E",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
    allowBackup: false,
    blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.ACCESS_BACKGROUND_LOCATION"],
    intentFilters: RP_ID
      ? [
          {
            action: "VIEW",
            autoVerify: true,
            data: [
              { scheme: "https", host: RP_ID, pathPrefix: "/auth/confirm" },
              { scheme: "https", host: RP_ID, pathPrefix: "/invite" },
            ],
            category: ["BROWSABLE", "DEFAULT"],
          },
        ]
      : [],
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-sqlite",
    "expo-font",
    "expo-web-browser",
    // One location reading at clock-in/out, only when the organisation allows it
    // and the worker ticks the box. Never in the background.
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "If your organisation asks for it, CareRoster records your location once when you clock in or out — only when you choose to share it. It never tracks you.",
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        isIosBackgroundLocationEnabled: false,
        isAndroidBackgroundLocationEnabled: false,
        isAndroidForegroundServiceEnabled: false,
      },
    ],
    ["expo-splash-screen", { image: "./assets/splash-icon.png", imageWidth: 160, backgroundColor: "#FCFCF9", dark: { backgroundColor: "#081114" } }],
    ["@sentry/react-native/expo", { organization: process.env.SENTRY_ORG, project: process.env.SENTRY_PROJECT }],
  ],
  experiments: { typedRoutes: true },
  extra: { appEnv: APP_ENV, eas: { projectId: EAS_PROJECT_ID } },
});
