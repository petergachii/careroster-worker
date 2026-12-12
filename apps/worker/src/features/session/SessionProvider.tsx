import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { preferences } from "@/lib/preferences";
import { log } from "@/lib/logger";
import { isSessionGone } from "@/lib/auth-errors";
import { assuranceStep } from "./assurance";
import { chooseActive, hasSuspendedOrganisations, isWorkerMembership, loadMemberships, loadSecurityStatus, type Membership } from "./access";

export const ACTIVE_ORG_KEY = "activeOrganisation";

export type SessionState =
  | { status: "loading" }
  | { status: "signedOut"; reason?: "expired" | "signedOut" }
  | { status: "verify"; hasTotp: boolean; hasPasskey: boolean }
  | { status: "passkeySetup" }
  | { status: "noAccess"; reason: "no_membership" | "suspended" | "not_worker" }
  | { status: "error" }
  | { status: "ready"; userId: string; email: string; memberships: Membership[]; active: Membership };

type SessionContextValue = {
  state: SessionState;
  /** Re-runs the checks after sign-in, verification or a change of organisation. */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  setActiveOrganisation: (organisationId: string) => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const queryClient = useQueryClient();
  const signingOut = useRef(false);

  const evaluate = useCallback(async (session: Session | null, reason?: "expired" | "signedOut") => {
    if (!session) {
      setState({ status: "signedOut", reason });
      return;
    }
    try {
      const [{ data: aal }, status] = await Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        loadSecurityStatus(supabase).catch(() => null),
      ]);
      const step = assuranceStep(aal, status);
      if (step === "verify") {
        setState({ status: "verify", hasTotp: !!status?.has_totp, hasPasskey: !!status?.has_passkey });
        return;
      }
      if (step === "passkey-setup") {
        setState({ status: "passkeySetup" });
        return;
      }
      const memberships = await loadMemberships(supabase);
      if (memberships.length === 0) {
        setState({ status: "noAccess", reason: (await hasSuspendedOrganisations(supabase)) ? "suspended" : "no_membership" });
        return;
      }
      const workerMemberships = memberships.filter(isWorkerMembership);
      if (workerMemberships.length === 0) {
        setState({ status: "noAccess", reason: "not_worker" });
        return;
      }
      const active = chooseActive(workerMemberships, await preferences.get(ACTIVE_ORG_KEY));
      if (!active) {
        setState({ status: "noAccess", reason: "no_membership" });
        return;
      }
      setState({ status: "ready", userId: session.user.id, email: session.user.email ?? "", memberships: workerMemberships, active });
    } catch (error) {
      log.error("session.evaluate_failed", error);
      if (isSessionGone(error as { code?: string })) {
        await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
        setState({ status: "signedOut", reason: "expired" });
      } else {
        setState({ status: "error" });
      }
    }
  }, []);

  useEffect(() => {
    let alive = true;
    // Restore the saved session (from SecureStore) and verify it with the server.
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) log.warn("session.restore_failed", error);
      void evaluate(data.session, error && isSessionGone(error) ? "expired" : undefined);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      if (event === "SIGNED_OUT") {
        queryClient.clear();
        // A sign-out the worker didn't ask for means the session ended on the server.
        setState({ status: "signedOut", reason: signingOut.current ? "signedOut" : "expired" });
        signingOut.current = false;
        return;
      }
      if (event === "SIGNED_IN" || event === "MFA_CHALLENGE_VERIFIED" || event === "USER_UPDATED") {
        // Defer: calling Supabase inside this callback can deadlock its lock.
        setTimeout(() => void evaluate(session), 0);
      }
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [evaluate, queryClient]);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await evaluate(data.session);
  }, [evaluate]);

  const signOut = useCallback(async () => {
    signingOut.current = true;
    queryClient.clear();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      log.warn("session.signout_server_failed", error);
      // The local session is removed even if the server can't be reached.
      setState({ status: "signedOut", reason: "signedOut" });
      signingOut.current = false;
    }
  }, [queryClient]);

  const setActiveOrganisation = useCallback(
    async (organisationId: string) => {
      await preferences.set(ACTIVE_ORG_KEY, organisationId);
      queryClient.clear(); // nothing from one organisation is shown under another
      setState((s) => {
        if (s.status !== "ready") return s;
        const next = s.memberships.find((m) => m.organisationId === organisationId);
        return next ? { ...s, active: next } : s;
      });
    },
    [queryClient],
  );

  const value = useMemo(() => ({ state, refresh, signOut, setActiveOrganisation }), [state, refresh, signOut, setActiveOrganisation]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}

/** The active membership; only valid inside signed-in screens. */
export function useActiveMembership(): Membership | null {
  const { state } = useSession();
  return state.status === "ready" ? state.active : null;
}
