import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Route guard enforcing authenticated, email-verified @ac.bd access
 * for /dashboard and /notes. Waits for initial Firebase auth restoration
 * so page reloads do not wrongly redirect valid signed-in users.
 */
export function ProtectedRoute() {
  const { user, authLoading, isInstitutionalUser, isEmailVerified } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="text-sm font-medium">Verifying institutional session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: "auth_required" }}
      />
    );
  }

  if (!isInstitutionalUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: "invalid_domain", email: user.email }}
      />
    );
  }

  if (!isEmailVerified) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: "verification_required", email: user.email }}
      />
    );
  }

  return <Outlet />;
}
