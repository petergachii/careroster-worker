/**
 * Converts between supabase-js's WebAuthn MFA objects and the JSON the
 * native passkey module speaks.
 *
 * supabase-js decodes the server's challenge options into ArrayBuffers (the
 * browser API's format); the native module wants base64url strings. Going the
 * other way, supabase-js serialises a credential by calling its `toJSON()`
 * when present (WebAuthn Level 3), so the native JSON result is wrapped in an
 * object with that method. No signature or challenge is created or altered
 * here: the phone's authenticator signs, and Supabase Auth verifies.
 */
type Bin = ArrayBuffer | ArrayBufferView | string;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export function toBase64Url(input: Bin): string {
  if (typeof input === "string") return input; // already encoded
  const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  let out = "";
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    out += ALPHABET[(n >> 18) & 63]! + ALPHABET[(n >> 12) & 63]! + ALPHABET[(n >> 6) & 63]! + ALPHABET[n & 63]!;
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i]! << 16;
    out += ALPHABET[(n >> 18) & 63]! + ALPHABET[(n >> 12) & 63]!;
  } else if (rest === 2) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8);
    out += ALPHABET[(n >> 18) & 63]! + ALPHABET[(n >> 12) & 63]! + ALPHABET[(n >> 6) & 63]!;
  }
  return out;
}

type Descriptor = { id: Bin; type?: string; transports?: string[] };

export type CreationOptionsIn = {
  challenge: Bin;
  rp: { id?: string; name: string };
  user: { id: Bin; name: string; displayName: string };
  pubKeyCredParams: { type: string; alg: number }[];
  timeout?: number;
  excludeCredentials?: Descriptor[];
  authenticatorSelection?: Record<string, unknown>;
  attestation?: string;
};

export type RequestOptionsIn = {
  challenge: Bin;
  rpId?: string;
  timeout?: number;
  allowCredentials?: Descriptor[];
  userVerification?: string;
};

const descriptors = (list?: Descriptor[]) =>
  list?.map((d) => ({ id: toBase64Url(d.id), type: "public-key" as const, ...(d.transports ? { transports: d.transports } : {}) }));

/** Registration request for the native module. The relying party ID must be the configured domain. */
export function toNativeCreateRequest(o: CreationOptionsIn, rpId: string) {
  if (o.rp.id && o.rp.id !== rpId) throw new Error(`Relying party mismatch: server ${o.rp.id}, app ${rpId}`);
  return {
    challenge: toBase64Url(o.challenge),
    rp: { id: rpId, name: o.rp.name },
    user: { id: toBase64Url(o.user.id), name: o.user.name, displayName: o.user.displayName },
    pubKeyCredParams: o.pubKeyCredParams.map((p) => ({ type: "public-key" as const, alg: p.alg })),
    ...(o.timeout ? { timeout: o.timeout } : {}),
    ...(o.excludeCredentials?.length ? { excludeCredentials: descriptors(o.excludeCredentials) } : {}),
    // Always ask the phone to verify the person (Face ID, Touch ID, fingerprint or PIN), as the web app does.
    authenticatorSelection: { ...(o.authenticatorSelection ?? {}), userVerification: "required" as const, residentKey: "preferred" as const },
    ...(o.attestation ? { attestation: o.attestation as "none" } : {}),
  };
}

/** Authentication request for the native module. */
export function toNativeGetRequest(o: RequestOptionsIn, rpId: string) {
  if (o.rpId && o.rpId !== rpId) throw new Error(`Relying party mismatch: server ${o.rpId}, app ${rpId}`);
  return {
    challenge: toBase64Url(o.challenge),
    rpId,
    ...(o.timeout ? { timeout: o.timeout } : {}),
    ...(o.allowCredentials?.length ? { allowCredentials: descriptors(o.allowCredentials) } : {}),
    userVerification: "required" as const,
  };
}

/** Wraps the native module's JSON result so supabase-js sends it unchanged. */
export function asCredential<T extends { id: string; rawId?: string; response: object }>(json: T) {
  // Some Android versions omit rawId; for WebAuthn it equals the base64url id.
  const body = { ...json, rawId: json.rawId ?? json.id, type: "public-key" as const, clientExtensionResults: (json as { clientExtensionResults?: object }).clientExtensionResults ?? {} };
  return { ...body, toJSON: () => body, getClientExtensionResults: () => body.clientExtensionResults };
}
