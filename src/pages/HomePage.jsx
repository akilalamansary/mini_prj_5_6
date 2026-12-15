import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Lock,
  NotebookPen,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Institutional Access Control",
    description:
      "Sign-in and registration are strictly limited to verified @ac.bd university email addresses.",
  },
  {
    icon: Lock,
    title: "Private Workspace Isolation",
    description:
      "Protected dashboard and notes routes keep your personal academic workspace inaccessible after sign-out.",
  },
  {
    icon: Cloud,
    title: "Real-Time Cloud Notes",
    description:
      "Create, view, edit, and organize personal study notes backed by Firebase Firestore with user-scoped security rules.",
  },
];

export function HomePage() {
  const { isAuthorizedUser, user } = useAuth();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="rounded-2xl border border-border bg-card px-6 py-10 shadow-xs sm:px-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold text-primary">
            Department of Computer Science &amp; Engineering &middot; IIUC
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Your Private Campus Workspace for Study &amp; Cloud Notes
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Extend your institutional login portal into a focused student workspace.
            Authenticate with your verified <code className="font-mono text-sm font-medium text-foreground">@ac.bd</code>{" "}
            email and keep personal course notes synced securely across sessions.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            {isAuthorizedUser ? (
              <>
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/dashboard">
                    <span>Open Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link to="/notes">
                    <NotebookPen className="h-4 w-4" />
                    <span>Go to My Notes</span>
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/login">
                    <span>Sign In with Institutional Email</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link to="/register">Create Student Account</Link>
                </Button>
              </>
            )}
          </div>

          {isAuthorizedUser && user && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>Signed in as {user.email}</span>
            </p>
          )}
        </div>
      </section>

      {/* Feature Highlights */}
      <section aria-labelledby="workspace-pillars" className="space-y-6">
        <div className="text-center">
          <h2 id="workspace-pillars" className="text-xl font-bold tracking-tight sm:text-2xl">
            Built for Focused Institutional Productivity
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Clean client-side navigation paired with Firebase Authentication and Firestore ownership rules.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="transition-shadow hover:shadow-sm">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle>{title}</CardTitle>
                <CardDescription className="pt-1 leading-relaxed">
                  {description}
                </CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
