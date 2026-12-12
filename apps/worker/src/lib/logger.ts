/**
 * Logging that can't leak: tokens, emails, phone numbers, NDIS numbers and
 * UUIDs are replaced before anything is printed or sent to Sentry. Never log
 * participant or note content, even redacted.
 */
type Level = "debug" | "info" | "warn" | "error";

const PATTERNS: [RegExp, string][] = [
  [/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "[jwt]"],
  [/\b(?:sb_(?:publishable|secret)_)[A-Za-z0-9_-]+/g, "[key]"],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]"],
  [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[id]"],
  [/(?:\+?61|0)4\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/g, "[phone]"],
  [/\b\d{9}\b/g, "[number]"],
];

export function redact(input: string): string {
  let out = input;
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep);
  // Query parameters that carry credentials: keep the name, drop the value.
  out = out.replace(/\b(access_token|refresh_token|token_hash|code|token|password)=[^&\s"]+/gi, "$1=[redacted]");
  return out;
}

function safeDetail(detail: unknown): string {
  if (detail === undefined) return "";
  if (detail instanceof Error) return redact(`${detail.name}: ${detail.message}`);
  try {
    return redact(typeof detail === "string" ? detail : JSON.stringify(detail));
  } catch {
    return "[unserialisable]";
  }
}

type Sink = (level: Level, message: string) => void;
let sink: Sink | null = null;
/** Sentry breadcrumb sink, registered at start-up when Sentry is configured. */
export function setLogSink(next: Sink | null) {
  sink = next;
}

function emit(level: Level, event: string, detail?: unknown) {
  const line = detail === undefined ? redact(event) : `${redact(event)} ${safeDetail(detail)}`;
  if (__DEV__ || level === "warn" || level === "error") {
    // eslint-disable-next-line no-console
    (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(`[careroster] ${line}`);
  }
  sink?.(level, line);
}

export const log = {
  debug: (event: string, detail?: unknown) => emit("debug", event, detail),
  info: (event: string, detail?: unknown) => emit("info", event, detail),
  warn: (event: string, detail?: unknown) => emit("warn", event, detail),
  error: (event: string, detail?: unknown) => emit("error", event, detail),
};
