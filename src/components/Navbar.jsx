import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  NotebookPen,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Shared top navigation bar with active-route highlighting, user email display,
 * sign-out button, and mobile drawer toggle.
 */
export function Navbar({ user, isAuthorizedUser, onSignOut, isSigningOut = false }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = isAuthorizedUser
    ? [
        { to: "/", label: "Home", icon: BookOpen, end: true },
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/notes", label: "My Notes", icon: NotebookPen },
      ]
    : [
        { to: "/", label: "Home", icon: BookOpen, end: true },
        { to: "/login", label: "Sign In", icon: LogIn },
        { to: "/register", label: "Register", icon: UserPlus },
      ];

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <BookOpen className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-tight sm:text-base">
              Campus Workspace
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              IIUC CSE-2340
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Desktop user status & sign-out */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-1.5">
                <ShieldCheck
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isAuthorizedUser ? "text-emerald-600" : "text-amber-600"
                  )}
                />
                <span
                  className="max-w-[200px] truncate text-xs font-medium text-foreground"
                  title={user.email}
                >
                  {user.email}
                </span>
                <Badge variant={isAuthorizedUser ? "success" : "warning"}>
                  {isAuthorizedUser ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSignOut}
                disabled={isSigningOut}
              >
                <LogOut className="h-4 w-4" />
                <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Get Started</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {user && (
            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-2">
                <span className="truncate text-xs font-medium text-foreground">
                  {user.email}
                </span>
                <Badge variant={isAuthorizedUser ? "success" : "warning"}>
                  {isAuthorizedUser ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={isSigningOut}
                onClick={() => {
                  closeMobileMenu();
                  onSignOut();
                }}
              >
                <LogOut className="h-4 w-4" />
                <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
