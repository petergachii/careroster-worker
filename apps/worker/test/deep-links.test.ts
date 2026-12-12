import { parseLink, safeNext } from "@/lib/deep-links";

describe("parseLink", () => {
  it("reads a recovery link and sends it to reset-password", () => {
    expect(parseLink("auth/confirm", { token_hash: "pkce_abcdef1234567890", type: "recovery" })).toEqual({
      kind: "verify-otp", tokenHash: "pkce_abcdef1234567890", type: "recovery", next: "/reset-password",
    });
  });
  it("reads a PKCE code link", () => {
    expect(parseLink("/auth/confirm/", { code: "abcdef1234567890", next: "/reset-password" })).toEqual({ kind: "exchange-code", code: "abcdef1234567890", next: "/reset-password" });
  });
  it("never follows an unlisted next path", () => {
    expect(parseLink("auth/confirm", { code: "abcdef1234567890", next: "https://evil.example" })).toMatchObject({ next: "/" });
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("/settings/../../x")).toBe("/");
  });
  it("rejects unknown OTP types, malformed tokens and error links", () => {
    expect(parseLink("auth/confirm", { token_hash: "abcdef123456", type: "admin" }).kind).toBe("error");
    expect(parseLink("auth/confirm", { token_hash: "abc def<script>", type: "recovery" }).kind).toBe("error");
    expect(parseLink("auth/confirm", { error: "access_denied", error_code: "otp_expired" }).kind).toBe("error");
  });
  it("reads an invitation token and ignores anything else", () => {
    expect(parseLink("invite/AbCdEf0123456789_-xyz", {})).toEqual({ kind: "invitation", token: "AbCdEf0123456789_-xyz" });
    expect(parseLink("invite/short", {}).kind).toBe("ignore");
    expect(parseLink("admin/users", {}).kind).toBe("ignore");
  });
});
