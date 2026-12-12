import { renderRouter, screen, waitFor, fireEvent } from "expo-router/testing-library";
import { setScript } from "./supabase-mock";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const kv = require("expo-sqlite/kv-store") as { __store: Map<string, string> };
const ORG = "6f1c2a10-1d3b-4c5e-8f90-0a1b2c3d4e5f";
const ROLE = "8b3e4c32-3f5d-4e70-8b12-2c3d4e5f6071";
const signedIn = (permissions: string[]) =>
  setScript({
    session: { user: { id: "u1", email: "worker@example.com" }, access_token: "t" },
    rpc: {
      my_security_status: { data: { has_passkey: false, passkeys: 0, has_totp: false, session_aal: "aal1", session_passkey_at: null, deadline: null, privileged_deadline: null, required_now: false, step_up_minutes: 15, step_up_required: false }, error: null },
      my_access: { data: [{ organisation_id: ORG, role_id: ROLE, role_name: "Support worker", base_role: "support_worker", system_key: "support_worker", location_ids: null, permissions }], error: null },
    },
    memberships: { data: [{ organisation_id: ORG, organisations: { legal_name: "Alpha Care Pty Ltd", trading_name: "Alpha Care" } }], error: null },
  });

beforeEach(() => kv.__store.clear());
jest.setTimeout(20000);

describe("navigation", () => {
  it("sends a signed-out person to sign-in, whatever link they open", async () => {
    setScript({ session: null });
    await renderRouter("./src/app", { initialUrl: "/profile" });
    await waitFor(() => expect(screen.getByText("Forgot your password?")).toBeTruthy());
    expect(screen).toHavePathname("/sign-in");
  });

  it("shows the five tabs to a support worker", async () => {
    signedIn(["shifts.respond", "availability.manage_own"]);
    await renderRouter("./src/app", { initialUrl: "/" });
    await waitFor(() => expect(screen.getByText(/Good (morning|afternoon|evening)/)).toBeTruthy());
    for (const tab of ["Home", "My Shifts", "Availability", "Notifications", "Profile"]) expect(screen.getAllByText(tab).length).toBeGreaterThan(0);
  });

  it("hides tabs the role can't use", async () => {
    signedIn(["shifts.respond"]);
    await renderRouter("./src/app", { initialUrl: "/" });
    await waitFor(() => expect(screen.getByText(/Good (morning|afternoon|evening)/)).toBeTruthy());
    expect(screen.queryByText("Availability")).toBeNull();
    expect(screen.getAllByText("My Shifts").length).toBeGreaterThan(0);
  });

  it("opens Settings and Appearance from Profile, and the theme choice sticks", async () => {
    signedIn(["shifts.respond"]);
    await renderRouter("./src/app", { initialUrl: "/profile" });
    await waitFor(() => expect(screen.getByText("Settings")).toBeTruthy());
    await fireEvent.press(screen.getByText("Settings"));
    await waitFor(() => expect(screen).toHavePathname("/settings"));
    await fireEvent.press(screen.getByText("Appearance"));
    await waitFor(() => expect(screen.getByTestId("theme-dark")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("theme-dark"));
    await waitFor(() => expect(kv.__store.get("pref.theme")).toBe("dark"));
    expect(screen.getByText("Showing the dark theme. Your choice is saved on this phone.")).toBeTruthy();
  });

  it("keeps developer tools out of reach without a session", async () => {
    setScript({ session: null });
    await renderRouter("./src/app", { initialUrl: "/dev/passkey-spike" });
    await waitFor(() => expect(screen).toHavePathname("/sign-in"));
  });
});
