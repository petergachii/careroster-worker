/**
 * A scriptable Supabase client for tests. Each test sets what Auth and the
 * database return; anything not scripted fails loudly.
 */
type Listener = (event: string, session: unknown) => void;

export type Script = {
  session: { user: { id: string; email: string }; access_token: string } | null;
  getSessionError?: { code: string; message: string } | null;
  aal: { currentLevel: string; nextLevel: string };
  rpc: Record<string, { data: unknown; error: unknown }>;
  memberships: { data: unknown[]; error: unknown };
  signOutError?: unknown;
};

const base = (): Script => ({
  session: null,
  aal: { currentLevel: "aal1", nextLevel: "aal1" },
  rpc: {},
  memberships: { data: [], error: null },
});

let script: Script = base();
let listeners: Listener[] = [];

export function setScript(s: Partial<Script>) {
  script = { ...base(), ...s };
}
export function emit(event: string, session: unknown = null) {
  for (const l of listeners) l(event, session);
}
export function reset() {
  script = base();
  listeners = [];
  for (const f of Object.values(client.auth)) if (typeof f === "function" && "mockClear" in f) (f as jest.Mock).mockClear();
  (client.rpc as jest.Mock).mockClear();
}

const client = {
  auth: {
    getSession: jest.fn(async () => ({ data: { session: script.session }, error: script.getSessionError ?? null })),
    onAuthStateChange: jest.fn((cb: Listener) => {
      listeners.push(cb);
      return { data: { subscription: { unsubscribe: () => (listeners = listeners.filter((l) => l !== cb)) } } };
    }),
    signInWithPassword: jest.fn(async () => ({ data: {}, error: null })),
    signOut: jest.fn(async () => {
      if (script.signOutError) return { error: script.signOutError };
      emit("SIGNED_OUT", null);
      return { error: null };
    }),
    startAutoRefresh: jest.fn(),
    stopAutoRefresh: jest.fn(),
    mfa: {
      getAuthenticatorAssuranceLevel: jest.fn(async () => ({ data: script.aal, error: null })),
    },
  },
  rpc: jest.fn(async (name: string) => {
    const r = script.rpc[name];
    if (!r) throw new Error(`Unscripted rpc ${name}`);
    return r;
  }),
  from: jest.fn(() => ({
    select: () => ({ eq: async () => script.memberships }),
  })),
};

export const module = { supabase: client };
