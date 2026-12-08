import { describe, expect, it } from "vitest";
import {
  newPasswordSchema,
  signInSchema,
  signUpSchema,
} from "../lib/auth/schemas";
import { parseSiteOrigin } from "../lib/site-url";
import { profileSchema } from "../lib/profile/schemas";

describe("auth input schemas", () => {
  it("accepts valid sign-in credentials", () => {
    expect(
      signInSchema.safeParse({
        email: "person@example.com",
        password: "x",
      }).success,
    ).toBe(true);
  });

  it("rejects malformed emails and out-of-range passwords", () => {
    expect(
      signInSchema.safeParse({
        email: "not-an-email",
        password: "",
      }).success,
    ).toBe(false);
    expect(
      signInSchema.safeParse({
        email: "person@example.com",
        password: "x".repeat(73),
      }).success,
    ).toBe(false);
  });

  it("allows an omitted display name but limits supplied names", () => {
    expect(
      signUpSchema.safeParse({
        email: "person@example.com",
        password: "a-secure-password",
      }).success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({
        email: "person@example.com",
        password: "a-secure-password",
        displayName: "x".repeat(81),
      }).success,
    ).toBe(false);
    expect(
      signUpSchema.safeParse({
        email: "person@example.com",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("accepts only safe HTTP(S) site origins", () => {
    expect(parseSiteOrigin("https://hub.example/path?next=1")).toBe(
      "https://hub.example",
    );
    expect(parseSiteOrigin("javascript:alert(1)")).toBeNull();
    expect(parseSiteOrigin("https://user:password@hub.example")).toBeNull();
  });

  it("enforces the password reset length boundary", () => {
    expect(newPasswordSchema.safeParse({ password: "a-secure-password" }).success).toBe(
      true,
    );
    expect(newPasswordSchema.safeParse({ password: "short" }).success).toBe(
      false,
    );
  });

  it("limits display names while allowing empty values to clear a profile", () => {
    expect(profileSchema.safeParse({ displayName: "" }).success).toBe(true);
    expect(
      profileSchema.safeParse({ displayName: "x".repeat(81) }).success,
    ).toBe(false);
  });
});
