/* eslint-disable @typescript-eslint/no-require-imports */
import { configure } from "@testing-library/react-native";

// waitFor/findBy wait up to 10 s (default 1 s). The first render of the whole
// router compiles every screen, which is slower on Windows and cold caches.
configure({ asyncUtilTimeout: 10000 });
jest.setTimeout(30000);
// In-memory stand-ins for native modules. Nothing here talks to a server.

jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 2,
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => {
      if (!/^[A-Za-z0-9._-]+$/.test(k)) throw new Error("Invalid key");
      store.set(k, v);
    }),
    deleteItemAsync: jest.fn(async (k: string) => {
      store.delete(k);
    }),
  };
});

jest.mock("expo-sqlite/kv-store", () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    __store: store,
    default: {
      getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
      setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
      removeItemAsync: jest.fn(async (k: string) => store.delete(k)),
    },
  };
});

jest.mock("@sentry/react-native", () => ({
  init: jest.fn(),
  wrap: (c: unknown) => c,
  addBreadcrumb: jest.fn(),
  captureException: jest.fn(),
}));

jest.mock("react-native-passkey", () => ({
  Passkey: { isSupported: jest.fn(() => true), create: jest.fn(), get: jest.fn() },
}));

jest.mock("expo-system-ui", () => ({ setBackgroundColorAsync: jest.fn(async () => undefined) }));
jest.mock("expo-splash-screen", () => ({ preventAutoHideAsync: jest.fn(async () => true), hideAsync: jest.fn(async () => true) }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({ type: "opened" })) }));
jest.mock("@expo-google-fonts/geist", () => ({
  useFonts: () => [true, null],
  Geist_400Regular: 1,
  Geist_500Medium: 2,
  Geist_600SemiBold: 3,
  Geist_700Bold: 4,
}));

// Supabase is replaced per test where a test needs it (see test/supabase-mock.ts).
jest.mock("@/lib/supabase", () => require("./test/supabase-mock").module);

afterEach(() => {
  require("./test/supabase-mock").reset();
});
