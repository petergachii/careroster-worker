import { asCredential, toBase64Url, toNativeCreateRequest, toNativeGetRequest } from "@/features/passkey/convert";
import { hasPasskeyAssurance, sessionEvidence } from "@/features/passkey/claims";
import { passkeyMessage } from "@/features/passkey/native-passkey";

const bytes = (...b: number[]) => new Uint8Array(b).buffer;

describe("base64url", () => {
  it("matches RFC 4648 without padding", () => {
    expect(toBase64Url(bytes())).toBe("");
    expect(toBase64Url(bytes(0xfb))).toBe("-w");
    expect(toBase64Url(bytes(0xfb, 0xff))).toBe("-_8");
    expect(toBase64Url(bytes(0x66, 0x6f, 0x6f))).toBe("Zm9v");
    expect(toBase64Url(new TextEncoder().encode("foobar"))).toBe("Zm9vYmFy");
  });
});

describe("challenge options for the native module", () => {
  it("encodes a registration request and requires user verification", () => {
    const r = toNativeCreateRequest(
      {
        challenge: bytes(1, 2, 3),
        rp: { id: "example.com.au", name: "CareRoster" },
        user: { id: bytes(9, 9), name: "w@example.com", displayName: "Worker" },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }],
        excludeCredentials: [{ id: bytes(7), type: "public-key" }],
        authenticatorSelection: { userVerification: "preferred" },
      },
      "example.com.au",
    );
    expect(r).toMatchObject({ challenge: "AQID", user: { id: "CQk" }, excludeCredentials: [{ id: "Bw", type: "public-key" }] });
    expect(r.authenticatorSelection.userVerification).toBe("required");
  });
  it("refuses a relying party that isn't this app's domain", () => {
    expect(() => toNativeGetRequest({ challenge: bytes(1), rpId: "evil.example" }, "example.com.au")).toThrow(/Relying party mismatch/);
  });
  it("hands supabase-js the native JSON unchanged through toJSON()", () => {
    const native = { id: "abc", rawId: "abc", response: { clientDataJSON: "x", authenticatorData: "y", signature: "z" } };
    const cred = asCredential(native);
    expect(cred.toJSON()).toMatchObject({ ...native, type: "public-key", clientExtensionResults: {} });
    expect(asCredential({ id: "q", response: {} }).toJSON().rawId).toBe("q");
  });
});

describe("session evidence", () => {
  const token = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;
  it("passes only with aal2 and an mfa/webauthn entry", () => {
    expect(hasPasskeyAssurance(sessionEvidence(token({ aal: "aal2", amr: [{ method: "password", timestamp: 1 }, { method: "mfa/webauthn", timestamp: 2 }] })))).toBe(true);
    expect(hasPasskeyAssurance(sessionEvidence(token({ aal: "aal2", amr: [{ method: "mfa/totp", timestamp: 2 }] })))).toBe(false);
    expect(hasPasskeyAssurance(sessionEvidence(token({ aal: "aal1", amr: [{ method: "mfa/webauthn", timestamp: 2 }] })))).toBe(false);
    expect(hasPasskeyAssurance(sessionEvidence("not-a-jwt"))).toBe(false);
  });
});

describe("passkey messages", () => {
  it("explains cancellation and configuration problems plainly", () => {
    expect(passkeyMessage({ error: "UserCancelled" }).message).toMatch(/cancelled/);
    expect(passkeyMessage({ code: "BadConfiguration" }).message).toMatch(/aren't set up/);
    expect(passkeyMessage({ code: "mfa_webauthn_verify_not_enabled" }).message).toMatch(/switched on/);
  });
});
