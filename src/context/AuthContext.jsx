import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { getFriendlyAuthError, isValidInstitutionalEmail } from "@/lib/validation";

const AuthContext = createContext(null);

function snapshotUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email || "",
    emailVerified: Boolean(firebaseUser.emailVerified),
    displayName: firebaseUser.displayName || "",
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authNotice, setAuthNotice] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !isValidInstitutionalEmail(firebaseUser.email || "")) {
        // Enforce institutional @ac.bd domain if an unauthorized account signs in
        await signOut(auth);
        setUser(null);
        setAuthNotice({
          type: "error",
          message:
            "Access denied: Only institutional email addresses ending in @ac.bd are permitted.",
        });
        setAuthLoading(false);
        return;
      }

      setUser(snapshotUser(firebaseUser));
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isInstitutionalUser = Boolean(user?.email && isValidInstitutionalEmail(user.email));
  const isEmailVerified = Boolean(user?.emailVerified);
  const isAuthorizedUser = Boolean(user && isInstitutionalUser && isEmailVerified);

  async function registerWithEmail(email, password) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase is not configured. Add your credentials to .env first.");
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidInstitutionalEmail(normalizedEmail)) {
      throw new Error(
        "Only institutional email addresses ending in @ac.bd may register."
      );
    }

    try {
      setAuthNotice(null);
      const credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      await sendEmailVerification(credential.user);
      setUser(snapshotUser(credential.user));
      return {
        user: snapshotUser(credential.user),
        verificationSent: true,
      };
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }

  async function loginWithEmail(email, password) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase is not configured. Add your credentials to .env first.");
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidInstitutionalEmail(normalizedEmail)) {
      throw new Error(
        "Only institutional email addresses ending in @ac.bd may sign in."
      );
    }

    try {
      setAuthNotice(null);
      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      await reload(credential.user);
      const refreshed = snapshotUser(auth.currentUser || credential.user);
      setUser(refreshed);
      return {
        user: refreshed,
        needsVerification: !refreshed.emailVerified,
      };
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }

  async function loginWithGoogle() {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error("Firebase is not configured. Add your credentials to .env first.");
    }

    try {
      setAuthNotice(null);
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user?.email || "";

      if (!isValidInstitutionalEmail(email)) {
        await signOut(auth);
        setUser(null);
        throw new Error(
          `The selected Google account (${email || "unknown"}) is not an @ac.bd institutional email.`
        );
      }

      if (!result.user.emailVerified) {
        setUser(snapshotUser(result.user));
        return {
          user: snapshotUser(result.user),
          needsVerification: true,
        };
      }

      const verifiedUser = snapshotUser(result.user);
      setUser(verifiedUser);
      return {
        user: verifiedUser,
        needsVerification: false,
      };
    } catch (error) {
      if (error?.code) {
        throw new Error(getFriendlyAuthError(error));
      }
      throw error;
    }
  }

  async function resendVerificationEmail() {
    if (!auth?.currentUser) {
      throw new Error("Please sign in first to resend the verification email.");
    }
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }

  async function refreshVerificationStatus() {
    if (!auth?.currentUser) {
      throw new Error("No active session found. Please sign in again.");
    }
    try {
      await reload(auth.currentUser);
      const updated = snapshotUser(auth.currentUser);
      setUser(updated);
      return updated;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }

  async function logout() {
    if (!auth) {
      setUser(null);
      return;
    }
    await signOut(auth);
    setUser(null);
    setAuthNotice(null);
  }

  const value = {
    user,
    authLoading,
    authNotice,
    clearAuthNotice: () => setAuthNotice(null),
    isAuthenticated: Boolean(user),
    isInstitutionalUser,
    isEmailVerified,
    isAuthorizedUser,
    isFirebaseConfigured,
    registerWithEmail,
    loginWithEmail,
    loginWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return ctx;
}
