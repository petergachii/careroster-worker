import Storage from "expo-sqlite/kv-store";

/**
 * Non-sensitive device preferences (theme choice, last organisation id).
 * Kept in SQLite key-value storage. Tokens and anything personal never go
 * here; they belong in SecureStore (`lib/secure-storage.ts`).
 */
const PREFIX = "pref.";

export const preferences = {
  async get(key: string): Promise<string | null> {
    try {
      return await Storage.getItemAsync(PREFIX + key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: string): Promise<void> {
    try {
      await Storage.setItemAsync(PREFIX + key, value);
    } catch {
      // A preference that can't be saved falls back to its default next launch.
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await Storage.removeItemAsync(PREFIX + key);
    } catch {
      /* ignore */
    }
  },
};
