/**
 * An invitation link opened while signed out is remembered in memory only
 * (never written to disk), so the worker returns to it after signing in.
 */
let pending: string | null = null;
export const pendingInvite = {
  set(token: string) {
    pending = token;
  },
  take(): string | null {
    const t = pending;
    pending = null;
    return t;
  },
  peek(): string | null {
    return pending;
  },
};
