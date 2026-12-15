import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, MailCheck, RefreshCw, UserPlus } from "lucide-react";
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

export function RegisterPage() {
  const {
    user,
    isAuthorizedUser,
    registerWithEmail,
    loginWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
  } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [verificationSentTo, setVerificationSentTo] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  if (isAuthorizedUser) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setStatusMessage("");

    const validation = validateAuthForm({
      email,
      password,
      confirmPassword,
      mode: "register",
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await registerWithEmail(email, password);
      setVerificationSentTo(result.user.email);
      setStatusMessage(
        "Registration successful! A verification link has been sent to your institutional email."
      );
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setFormError(error?.message || "Unable to complete registration.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleRegister() {
    setFormError("");
    setStatusMessage("");
    setIsSubmitting(true);
    try {
      const result = await loginWithGoogle();
      if (!result.needsVerification) {
        navigate("/dashboard", { replace: true });
      } else {
        setVerificationSentTo(result.user.email);
      }
    } catch (error) {
      setFormError(error?.message || "Google sign-in failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setFormError("");
    setIsResending(true);
    try {
      await resendVerificationEmail();
      setStatusMessage("A new verification email has been sent to your inbox.");
    } catch (error) {
      setFormError(error?.message || "Failed to resend verification email.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleCheckVerified() {
    setFormError("");
    setIsChecking(true);
    try {
      const refreshed = await refreshVerificationStatus();
      if (refreshed?.emailVerified) {
        navigate("/dashboard", { replace: true });
      } else {
        setStatusMessage(
          "Your email is not verified yet. Please click the verification link in your email first."
        );
      }
    } catch (error) {
      setFormError(error?.message || "Could not verify status.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeading
        eyebrow="New Student Account"
        title="Register"
        description="Create your Campus Workspace account using an @ac.bd institutional email."
      />

      {verificationSentTo && (
        <Alert variant="success">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-3">
            <div>
              <AlertTitle>Verify Your Institutional Email</AlertTitle>
              <AlertDescription>
                We sent a verification email to{" "}
                <span className="font-semibold">{verificationSentTo}</span>. Open the link
                in your inbox before entering your private workspace.
              </AlertDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {user && (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCheckVerified}
                    disabled={isChecking}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{isChecking ? "Checking..." : "I've Verified — Continue"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleResend}
                    disabled={isResending}
                  >
                    <span>{isResending ? "Sending..." : "Resend Email"}</span>
                  </Button>
                </>
              )}
              <Button asChild size="sm" variant="ghost">
                <Link to="/login">Go to Sign In</Link>
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {statusMessage && !verificationSentTo && (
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
          <CardTitle>Institutional Registration</CardTitle>
          <CardDescription>
            Only emails ending in <code className="font-mono text-xs">@ac.bd</code> (e.g.,{" "}
            <code className="font-mono text-xs">student@iiuc.ac.bd</code>) are accepted.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="register-email">Institutional Email</Label>
              <Input
                id="register-email"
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
              <Label htmlFor="register-password">Password</Label>
              <Input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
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

            <div className="space-y-1.5">
              <Label htmlFor="register-confirm-password">Confirm Password</Label>
              <Input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                  }
                }}
                aria-invalid={Boolean(errors.confirmPassword)}
              />
              {errors.confirmPassword && (
                <p className="text-xs font-medium text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <UserPlus className="h-4 w-4" />
              <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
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
            onClick={handleGoogleRegister}
          >
            Continue with Institutional Google Account
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t border-border/70 pt-4 text-sm text-muted-foreground">
          <span>
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in here
            </Link>
          </span>
        </CardFooter>
      </Card>
    </div>
  );
}
