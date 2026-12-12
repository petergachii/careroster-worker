import * as Sentry from "@sentry/react-native";
import { env } from "./env";
import { redact, setLogSink } from "./logger";

/**
 * Error monitoring. Off unless a DSN is configured for the build. No user
 * identity, IP address, screenshots or request bodies are sent, and every
 * message and breadcrumb passes through the same redaction as the logger.
 */
export function initSentry() {
  if (!env.sentryDsn) return false;
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.appEnv,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    tracesSampleRate: env.appEnv === "production" ? 0.05 : 0.2,
    beforeBreadcrumb(crumb) {
      if (crumb.category === "console") return null; // console output already goes through the logger sink
      if (crumb.message) crumb.message = redact(crumb.message);
      if (crumb.data) crumb.data = JSON.parse(redact(JSON.stringify(crumb.data))) as typeof crumb.data;
      return crumb;
    },
    beforeSend(event) {
      delete event.user;
      if (event.request) {
        delete event.request.cookies;
        delete event.request.headers;
        delete event.request.data;
        if (event.request.url) event.request.url = redact(event.request.url);
      }
      if (event.message) event.message = redact(event.message);
      for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = redact(ex.value);
      return event;
    },
  });
  setLogSink((level, message) => {
    Sentry.addBreadcrumb({ level: level === "warn" ? "warning" : level, message, category: "app" });
  });
  return true;
}

export { Sentry };
