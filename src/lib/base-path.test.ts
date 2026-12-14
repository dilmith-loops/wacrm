import { describe, expect, it } from "vitest";
import { normalizeBasePath, stripBasePath, withBasePath } from "./base-path";

describe("normalizeBasePath", () => {
  it("returns empty string for unset or root values", () => {
    expect(normalizeBasePath(undefined)).toBe("");
    expect(normalizeBasePath("")).toBe("");
    expect(normalizeBasePath("   ")).toBe("");
    expect(normalizeBasePath("/")).toBe("");
  });

  it("ensures leading slash and strips trailing slashes", () => {
    expect(normalizeBasePath("/wacrm")).toBe("/wacrm");
    expect(normalizeBasePath("wacrm")).toBe("/wacrm");
    expect(normalizeBasePath("/wacrm/")).toBe("/wacrm");
    expect(normalizeBasePath(" /wacrm/// ")).toBe("/wacrm");
  });
});

describe("withBasePath", () => {
  it("returns path unchanged when basePath is empty", () => {
    expect(withBasePath("/api/flows", "")).toBe("/api/flows");
    expect(withBasePath("/login", "")).toBe("/login");
  });

  it("prefixes root-relative paths with basePath", () => {
    expect(withBasePath("/", "/wacrm")).toBe("/wacrm");
    expect(withBasePath("/login", "/wacrm")).toBe("/wacrm/login");
    expect(withBasePath("/api/whatsapp/webhook", "/wacrm")).toBe(
      "/wacrm/api/whatsapp/webhook",
    );
  });

  it("is idempotent and leaves external or non-root URLs untouched", () => {
    expect(withBasePath("/wacrm", "/wacrm")).toBe("/wacrm");
    expect(withBasePath("/wacrm/api/flows", "/wacrm")).toBe("/wacrm/api/flows");
    expect(withBasePath("/wacrm?foo=1", "/wacrm")).toBe("/wacrm?foo=1");
    expect(withBasePath("https://example.com/a.png", "/wacrm")).toBe(
      "https://example.com/a.png",
    );
    expect(withBasePath("blob:https://app.test/123", "/wacrm")).toBe(
      "blob:https://app.test/123",
    );
    expect(withBasePath("//evil.example", "/wacrm")).toBe("//evil.example");
  });
});

describe("stripBasePath", () => {
  it("removes the basePath prefix when present", () => {
    expect(stripBasePath("/wacrm", "/wacrm")).toBe("/");
    expect(stripBasePath("/wacrm/inbox", "/wacrm")).toBe("/inbox");
    expect(stripBasePath("/wacrm/api/whatsapp/media/123", "/wacrm")).toBe(
      "/api/whatsapp/media/123",
    );
    expect(stripBasePath("/inbox", "/wacrm")).toBe("/inbox");
    expect(stripBasePath("/wacrm/inbox", "")).toBe("/wacrm/inbox");
  });
});
