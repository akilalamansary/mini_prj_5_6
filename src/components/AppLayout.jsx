import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";
import { missingFirebaseEnvVars } from "@/lib/firebase";

/**
 * Shared application shell rendering the persistent navigation bar,
 * environment diagnostic alert (if Firebase keys are missing), active route content,
 * and academic footer.
 */
export function AppLayout() {
  const { user, isAuthorizedUser, isFirebaseConfigured, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const navigate = useNavigate();

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true, state: { reason: "signed_out" } });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        user={user}
        isAuthorizedUser={isAuthorizedUser}
        onSignOut={handleSignOut}
        isSigningOut={isSigningOut}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {!isFirebaseConfigured && (
          <Alert variant="warning" className="mb-6">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <AlertTitle>Firebase Configuration Needed</AlertTitle>
              <AlertDescription>
                Copy <code className="font-mono text-xs">.env.example</code> to{" "}
                <code className="font-mono text-xs">.env</code> and set your Firebase Web
                SDK values ({missingFirebaseEnvVars.join(", ")}) to enable authentication
                and cloud notes.
              </AlertDescription>
            </div>
          </Alert>
        )}

        <Outlet />
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>
            Campus Workspace &middot; Software Development I (CSE-2340), Dept. of CSE, IIUC
          </p>
          <p>Restricted to verified institutional @ac.bd accounts</p>
        </div>
      </footer>
    </div>
  );
}
