import * as SecureStore from "expo-secure-store";
import { safeKey, secureStorage } from "@/lib/secure-storage";

const mock = SecureStore as unknown as { __store: Map<string, string>; setItemAsync: jest.Mock };

beforeEach(() => mock.__store.clear());

describe("secureStorage (session storage)", () => {
  it("round-trips a session larger than one SecureStore value", async () => {
    const session = JSON.stringify({ access_token: "a".repeat(3000), refresh_token: "r".repeat(500) });
    await secureStorage.setItem("sb-ref-auth-token", session);
    expect(Number(mock.__store.get("sb-ref-auth-token.n"))).toBeGreaterThan(1);
    for (const [k, v] of mock.__store) if (!k.endsWith(".n")) expect(v.length).toBeLessThanOrEqual(1800);
    expect(await secureStorage.getItem("sb-ref-auth-token")).toBe(session);
  });

  it("removes leftover chunks when a value shrinks", async () => {
    await secureStorage.setItem("k", "x".repeat(5000));
    await secureStorage.setItem("k", "short");
    expect([...mock.__store.keys()].sort()).toEqual(["k.0", "k.n"]);
    expect(await secureStorage.getItem("k")).toBe("short");
  });

  it("deletes every chunk on removal (sign-out)", async () => {
    await secureStorage.setItem("k", "y".repeat(4000));
    await secureStorage.removeItem("k");
    expect(mock.__store.size).toBe(0);
    expect(await secureStorage.getItem("k")).toBeNull();
  });

  it("treats a half-written value as no session", async () => {
    await secureStorage.setItem("k", "z".repeat(4000));
    mock.__store.delete("k.1");
    expect(await secureStorage.getItem("k")).toBeNull();
  });

  it("keeps items on this device only, readable after first unlock", async () => {
    await secureStorage.setItem("k", "v");
    expect(mock.setItemAsync).toHaveBeenCalledWith("k.0", "v", { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
  });

  it("makes any key safe for SecureStore", () => {
    expect(safeKey("sb-abc-auth-token")).toBe("sb-abc-auth-token");
    expect(safeKey("a b/c:d")).toBe("a_b_c_d");
  });
});
