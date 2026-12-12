import { Pressable, Text } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider, useSession, ACTIVE_ORG_KEY } from "@/features/session/SessionProvider";
import { chooseActive, visibleTabs, type Membership } from "@/features/session/access";
import { assuranceStep } from "@/features/session/assurance";
import { setScript, emit } from "./supabase-mock";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const kv = require("expo-sqlite/kv-store") as { __store: Map<string, string> };

const ORG_A = "6f1c2a10-1d3b-4c5e-8f90-0a1b2c3d4e5f";
const ORG_B = "7a2d3b21-2e4c-4d6f-9a01-1b2c3d4e5f60";
const ROLE = "8b3e4c32-3f5d-4e70-8b12-2c3d4e5f6071";
const session = { user: { id: "u1", email: "worker@example.com" }, access_token: "t" };
const security = (over: object = {}) => ({
  data: { has_passkey: false, passkeys: 0, has_totp: false, session_aal: "aal1", session_passkey_at: null, deadline: null, privileged_deadline: null, required_now: false, step_up_minutes: 15, step_up_required: false, ...over },
  error: null,
});
const access = (org: string, permissions: string[]) => ({ organisation_id: org, role_id: ROLE, role_name: "Support worker", base_role: "support_worker", system_key: "support_worker", location_ids: null, permissions });
const orgs = { data: [{ organisation_id: ORG_A, organisations: { legal_name: "Alpha Care Pty Ltd", trading_name: "Alpha Care" } }, { organisation_id: ORG_B, organisations: { legal_name: "Beta Supports", trading_name: null } }], error: null };

function Probe() {
  const { state, signOut, setActiveOrganisation } = useSession();
  const text =
    state.status === "ready" ? `ready:${state.active.organisationName}:${state.memberships.length}` : state.status === "signedOut" ? `signedOut:${state.reason ?? ""}` : state.status === "noAccess" ? `noAccess:${state.reason}` : state.status;
  return (
    <>
      <Text testID="s">{text}</Text>
      <Pressable testID="out" onPress={() => void signOut()} />
      <Pressable testID="b" onPress={() => void setActiveOrganisation(ORG_B)} />
    </>
  );
}

async function renderSession() {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <SessionProvider>
        <Probe />
      </SessionProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => kv.__store.clear());

describe("session restoration and states", () => {
  it("starts signed out when no session is stored", async () => {
    setScript({ session: null });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("signedOut:"));
  });

  it("restores a stored session into the app with the worker's organisation", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [access(ORG_A, ["shifts.respond", "availability.manage_own"])], error: null } }, memberships: orgs });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("ready:Alpha Care:1"));
  });

  it("requires the second step when the account has one", async () => {
    setScript({ session, aal: { currentLevel: "aal1", nextLevel: "aal2" }, rpc: { my_security_status: security({ has_totp: true }) } });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("verify"));
  });

  it("requires passkey set-up after the organisation's deadline", async () => {
    setScript({ session, rpc: { my_security_status: security({ required_now: true }) } });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("passkeySetup"));
  });

  it("reports an expired session as signed out with a reason", async () => {
    setScript({ session: null, getSessionError: { code: "refresh_token_not_found", message: "Invalid Refresh Token" } });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("signedOut:expired"));
  });

  it("treats a server-side sign-out as an expired session", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [access(ORG_A, ["shifts.respond"])], error: null } }, memberships: orgs });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent(/^ready/));
    await act(async () => emit("SIGNED_OUT"));
    expect(screen.getByTestId("s")).toHaveTextContent("signedOut:expired");
  });

  it("signs out on request", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [access(ORG_A, ["shifts.respond"])], error: null } }, memberships: orgs });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent(/^ready/));
    await fireEvent.press(screen.getByTestId("out"));
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("signedOut:signedOut"));
  });
});

describe("tenant-aware session", () => {
  it("restores the last organisation and switches between them", async () => {
    kv.__store.set(`pref.${ACTIVE_ORG_KEY}`, ORG_A);
    setScript({
      session,
      rpc: { my_security_status: security(), my_access: { data: [access(ORG_A, ["shifts.respond"]), access(ORG_B, ["shifts.respond"])], error: null } },
      memberships: orgs,
    });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("ready:Alpha Care:2"));
    await fireEvent.press(screen.getByTestId("b"));
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("ready:Beta Supports:2"));
    expect(kv.__store.get(`pref.${ACTIVE_ORG_KEY}`)).toBe(ORG_B);
  });

  it("ignores access rows it can't validate instead of guessing permissions", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [{ ...access(ORG_A, ["shifts.respond"]), base_role: "owner" }], error: null }, my_suspended_organisations: { data: [], error: null } }, memberships: orgs });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("noAccess:no_membership"));
  });

  it("explains when the role isn't a worker role", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [access(ORG_A, ["users.manage"])], error: null } }, memberships: orgs });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("noAccess:not_worker"));
  });

  it("explains a suspended organisation", async () => {
    setScript({ session, rpc: { my_security_status: security(), my_access: { data: [], error: null }, my_suspended_organisations: { data: [{ organisation_id: ORG_A, name: "Alpha", suspended_at: "2026-12-01" }], error: null } } });
    await renderSession();
    await waitFor(() => expect(screen.getByTestId("s")).toHaveTextContent("noAccess:suspended"));
  });
});

describe("permission handling", () => {
  const m = (permissions: Membership["permissions"]): Membership => ({ organisationId: ORG_A, organisationName: "A", baseRole: "support_worker", roleName: "W", permissions, locationIds: null });
  it("shows only the tabs the role can use", () => {
    expect(visibleTabs(m(["shifts.respond"]))).toEqual({ home: true, shifts: true, availability: false, notifications: true, profile: true });
    expect(visibleTabs(m(["shifts.respond", "availability.manage_own"])).availability).toBe(true);
    expect(visibleTabs(null)).toMatchObject({ shifts: false, availability: false });
  });
  it("falls back to the first organisation when the saved one is gone", () => {
    expect(chooseActive([m([])], "missing")?.organisationId).toBe(ORG_A);
    expect(chooseActive([], null)).toBeNull();
  });
  it("matches the web app's assurance routing", () => {
    expect(assuranceStep({ currentLevel: "aal1", nextLevel: "aal2" }, null)).toBe("verify");
    expect(assuranceStep({ currentLevel: "aal2", nextLevel: "aal2" }, null)).toBe("ok");
    const base = { has_passkey: true, passkeys: 1, has_totp: false, session_aal: "aal1", session_passkey_at: null, deadline: null, privileged_deadline: null, required_now: true, step_up_minutes: 15, step_up_required: false };
    expect(assuranceStep(null, base)).toBe("verify");
    expect(assuranceStep(null, { ...base, has_passkey: false })).toBe("passkey-setup");
  });
});
