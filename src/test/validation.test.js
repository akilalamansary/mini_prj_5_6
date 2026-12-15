import { describe, expect, it } from "vitest";
import {
  getFriendlyAuthError,
  isValidInstitutionalEmail,
  validateAuthForm,
  validateNoteForm,
} from "@/lib/validation";

describe("isValidInstitutionalEmail", () => {
  it("accepts valid @ac.bd and institutional subdomain emails", () => {
    expect(isValidInstitutionalEmail("student@iiuc.ac.bd")).toBe(true);
    expect(isValidInstitutionalEmail("STUDENT@CSE.IIUC.AC.BD")).toBe(true);
    expect(isValidInstitutionalEmail("admin@ac.bd")).toBe(true);
    expect(isValidInstitutionalEmail("  user.name+1@cuet.ac.bd  ")).toBe(true);
  });

  it("rejects non-ac.bd and spoofed domains", () => {
    expect(isValidInstitutionalEmail("student@gmail.com")).toBe(false);
    expect(isValidInstitutionalEmail("student@fakeac.bd")).toBe(false);
    expect(isValidInstitutionalEmail("student@iiuc.ac.bd.com")).toBe(false);
    expect(isValidInstitutionalEmail("not-an-email")).toBe(false);
    expect(isValidInstitutionalEmail("")).toBe(false);
  });
});

describe("validateAuthForm", () => {
  it("validates registration passwords and matching confirmation", () => {
    const mismatch = validateAuthForm({
      email: "student@iiuc.ac.bd",
      password: "secret123",
      confirmPassword: "different",
      mode: "register",
    });
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.errors.confirmPassword).toMatch(/do not match/i);

    const shortPass = validateAuthForm({
      email: "student@iiuc.ac.bd",
      password: "123",
      confirmPassword: "123",
      mode: "register",
    });
    expect(shortPass.isValid).toBe(false);
    expect(shortPass.errors.password).toMatch(/at least 6/i);

    const valid = validateAuthForm({
      email: "student@iiuc.ac.bd",
      password: "password123",
      confirmPassword: "password123",
      mode: "register",
    });
    expect(valid.isValid).toBe(true);
  });
});

describe("validateNoteForm", () => {
  it("requires non-empty title and content", () => {
    const empty = validateNoteForm({ title: "   ", content: "" });
    expect(empty.isValid).toBe(false);
    expect(empty.errors.title).toBeTruthy();
    expect(empty.errors.content).toBeTruthy();

    const valid = validateNoteForm({
      title: "CSE-2340 Lab Note",
      content: "Verify Firestore rules before deployment.",
    });
    expect(valid.isValid).toBe(true);
  });
});

describe("getFriendlyAuthError", () => {
  it("maps Firebase error codes to readable messages", () => {
    expect(getFriendlyAuthError({ code: "auth/email-already-in-use" })).toMatch(
      /already exists/i
    );
    expect(getFriendlyAuthError({ code: "auth/invalid-credential" })).toMatch(
      /invalid institutional email or password/i
    );
  });
});
