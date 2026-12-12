import * as SecureStore from "expo-secure-store";

/**
 * Supabase session storage backed by the iOS Keychain / Android Keystore.
 *
 * Values are split into chunks because SecureStore may reject a single value
 * over 2048 bytes and a Supabase session is often larger. Items are readable
 * only after the phone's first unlock and never leave this device (no
 * iCloud Keychain sync or backup restore to another phone).
 */
const CHUNK = 1800;
const OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

/** SecureStore keys may contain only letters, digits, ".", "-" and "_". */
export function safeKey(key: string) {
  return key.replace(/[^A-Za-z0-9._-]/g, "_");
}

async function chunkCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(`${key}.n`, OPTIONS);
  const n = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(n) && n > 0 && n < 100 ? n : 0;
}

export const secureStorage = {
  async getItem(name: string): Promise<string | null> {
    const key = safeKey(name);
    const n = await chunkCount(key);
    if (n === 0) return null;
    const parts: string[] = [];
    for (let i = 0; i < n; i++) {
      const part = await SecureStore.getItemAsync(`${key}.${i}`, OPTIONS);
      if (part === null) return null; // incomplete write: treat as signed out
      parts.push(part);
    }
    return parts.join("");
  },

  async setItem(name: string, value: string): Promise<void> {
    const key = safeKey(name);
    const old = await chunkCount(key);
    const n = Math.max(1, Math.ceil(value.length / CHUNK));
    for (let i = 0; i < n; i++) await SecureStore.setItemAsync(`${key}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK), OPTIONS);
    await SecureStore.setItemAsync(`${key}.n`, String(n), OPTIONS);
    for (let i = n; i < old; i++) await SecureStore.deleteItemAsync(`${key}.${i}`, OPTIONS);
  },

  async removeItem(name: string): Promise<void> {
    const key = safeKey(name);
    const n = await chunkCount(key);
    await SecureStore.deleteItemAsync(`${key}.n`, OPTIONS);
    for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${key}.${i}`, OPTIONS);
  },
};
