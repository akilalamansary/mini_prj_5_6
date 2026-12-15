import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export function NotFoundPage() {
  const { isAuthorizedUser } = useAuth();

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card className="text-center">
        <CardHeader className="items-center space-y-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Compass className="h-6 w-6" />
          </span>
          <CardTitle className="text-2xl">404 &mdash; Page Not Found</CardTitle>
          <CardDescription>
            The Campus Workspace route you requested does not exist or may have been moved.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </Button>
          {isAuthorizedUser && (
            <Button asChild variant="outline">
              <Link to="/dashboard">Open Dashboard</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
