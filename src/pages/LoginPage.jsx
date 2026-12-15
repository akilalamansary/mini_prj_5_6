import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  LogIn,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { validateAuthForm } from "@/lib/validation";

export function LoginPage() {
  const {
    user,
    isAuthorizedUser,
    isInstitutionalUser,
    isEmailVerified,
    authNotice,
    clearAuthNotice,
    loginWithEmail,
    loginWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const redirectTarget = location.state?.from?.pathname || "/dashboard";
  const redirectReason = location.state?.reason;

  if (isAuthorizedUser) {
    return <Navigate to={redirectTarget} replace />;
  }

  const showVerificationPanel = Boolean(user && isInstitutionalUser && !isEmailVerified);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setStatusMessage("");
    clearAuthNotice();

    const validation = validateAuthForm({ email, password, mode: "login" });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await loginWithEmail(email, password);
      if (result.needsVerification) {
        setStatusMessage(
          "Your institutional email is not verified yet. Please verify your inbox link and click 'Check Verification Status'."
        );
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (error) {
      setFormError(error?.message || "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setFormError("");
    setStatusMessage("");
    clearAuthNotice();
    setIsSubmitting(true);

    try {
      const result = await loginWithGoogle();
      if (!result.needsVerification) {
        navigate(redirectTarget, { replace: true });
      } else {
        setStatusMessage("Please verify your institutional email before entering the workspace.");
      }
    } catch (error) {
      setFormError(error?.message || "Google sign-in failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendVerification() {
    setFormError("");
    setStatusMessage("");
    setIsResending(true);
    try {
      await resendVerificationEmail();
      setStatusMessage("Verification email sent. Please check your @ac.bd inbox and spam folder.");
    } catch (error) {
      setFormError(error?.message || "Could not resend verification email.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleRefreshVerification() {
    setFormError("");
    setStatusMessage("");
    setIsRefreshingStatus(true);
    try {
      const refreshed = await refreshVerificationStatus();
      if (refreshed?.emailVerified) {
        navigate(redirectTarget, { replace: true });
      } else {
        setStatusMessage(
          "Email verification is still pending. Open the verification link in your inbox, then check again."
        );
      }
    } catch (error) {
      setFormError(error?.message || "Could not refresh verification status.");
    } finally {
      setIsRefreshingStatus(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeading
        eyebrow="Institutional Access"
        title="Sign In"
        description="Sign in using your verified @ac.bd university email address."
      />

      {redirectReason === "auth_required" && (
        <Alert variant="info">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <AlertTitle>Authentication Required</AlertTitle>
            <AlertDescription>
              Please sign in with a verified <code className="font-mono text-xs">@ac.bd</code>{" "}
              account to open your dashboard or notes.
            </AlertDescription>
          </div>
        </Alert>
      )}

      {redirectReason === "signed_out" && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>You have been signed out safely.</AlertDescription>
        </Alert>
      )}

      {(redirectReason === "invalid_domain" || authNotice?.type === "error") && (
        <Alert variant="destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>
            {authNotice?.message ||
              "Only institutional email addresses ending in @ac.bd are allowed."}
          </AlertDescription>
        </Alert>
      )}

      {(showVerificationPanel || redirectReason === "verification_required") && (
        <Alert variant="warning">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-3">
            <div>
              <AlertTitle>Email Verification Required</AlertTitle>
              <AlertDescription>
                Only verified institutional accounts can access{" "}
                <code className="font-mono text-xs">/dashboard</code> and{" "}
                <code className="font-mono text-xs">/notes</code>. Check the inbox for{" "}
                <span className="font-medium">{user?.email || email || "your email"}</span>.
              </AlertDescription>
            </div>
            {user && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleRefreshVerification}
                  disabled={isRefreshingStatus}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {isRefreshingStatus ? "Checking..." : "I've Verified — Continue"}
                  </span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleResendVerification}
                  disabled={isResending}
                >
                  <span>{isResending ? "Sending..." : "Resend Verification Email"}</span>
                </Button>
              </div>
            )}
          </div>
        </Alert>
      )}

      {statusMessage && (
        <Alert variant="info">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{statusMessage}</AlertDescription>
        </Alert>
      )}

      {formError && (
        <Alert variant="destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Account Credentials</CardTitle>
          <CardDescription>
            Accepted domains include <code className="font-mono text-xs">student@iiuc.ac.bd</code>{" "}
            and other <code className="font-mono text-xs">@ac.bd</code> addresses.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Institutional Email</Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="student@iiuc.ac.bd"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                }}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <p className="text-xs font-medium text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                }}
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password && (
                <p className="text-xs font-medium text-destructive">{errors.password}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <LogIn className="h-4 w-4" />
              <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isSubmitting}
            onClick={handleGoogleLogin}
          >
            Continue with Institutional Google Account
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t border-border/70 pt-4 text-sm text-muted-foreground">
          <span>
            New to Campus Workspace?{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </span>
        </CardFooter>
      </Card>
    </div>
  );
}
