export const INSTITUTIONAL_EMAIL_REGEX = /^[^\s@]+@(?:[a-z0-9-]+\.)*ac\.bd$/i;
export const NOTE_TITLE_MAX_LENGTH = 150;
export const NOTE_CONTENT_MAX_LENGTH = 5000;

/**
 * Checks whether an email address belongs to an institutional @ac.bd domain
 * (e.g., student@iiuc.ac.bd, faculty@cse.iiuc.ac.bd, or admin@ac.bd).
 */
export function isValidInstitutionalEmail(email) {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized || normalized.length > 254) return false;
  return INSTITUTIONAL_EMAIL_REGEX.test(normalized);
}

/**
 * Validates login or registration form fields before calling Firebase Auth.
 */
export function validateAuthForm({ email, password, confirmPassword = "", mode = "login" }) {
  const errors = {};
  const trimmedEmail = (email || "").trim();

  if (!trimmedEmail) {
    errors.email = "Institutional email address is required.";
  } else if (!isValidInstitutionalEmail(trimmedEmail)) {
    errors.email =
      "Only institutional email addresses ending in @ac.bd (e.g., student@iiuc.ac.bd) are allowed.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (mode === "register" && password.length < 6) {
    errors.password = "Password must be at least 6 characters long.";
  }

  if (mode === "register" && password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates note creation/edit input before writing to Firestore.
 */
export function validateNoteForm({ title, content }) {
  const errors = {};
  const trimmedTitle = (title || "").trim();
  const trimmedContent = (content || "").trim();

  if (!trimmedTitle) {
    errors.title = "Note title is required.";
  } else if (trimmedTitle.length > NOTE_TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${NOTE_TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (!trimmedContent) {
    errors.content = "Note content is required.";
  } else if (trimmedContent.length > NOTE_CONTENT_MAX_LENGTH) {
    errors.content = `Content must be ${NOTE_CONTENT_MAX_LENGTH} characters or fewer.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Maps Firebase Auth error codes to clear, user-friendly feedback messages.
 */
export function getFriendlyAuthError(error) {
  const code = error?.code || "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this institutional email already exists. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid institutional email ending in @ac.bd.";
    case "auth/weak-password":
      return "Password is too weak. Please choose at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid institutional email or password. Please check your credentials and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes before trying again.";
    case "auth/user-disabled":
      return "This account has been disabled. Contact your department administrator.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before completing authentication.";
    case "auth/network-request-failed":
      return "Network error while contacting Firebase. Check your internet connection and retry.";
    default:
      return error?.message || "An unexpected authentication error occurred.";
  }
}
