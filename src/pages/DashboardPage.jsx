import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FileText,
  NotebookPen,
  ShieldCheck,
} from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { SummaryCard } from "@/components/SummaryCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserNotes } from "@/services/notesService";
import { formatNoteDate } from "@/lib/utils";

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [notesError, setNotesError] = useState("");

  useEffect(() => {
    if (!user?.uid) return undefined;

    setLoadingNotes(true);
    setNotesError("");

    const unsubscribe = subscribeToUserNotes(
      user.uid,
      (items) => {
        setNotes(items);
        setLoadingNotes(false);
      },
      (error) => {
        setNotesError(error?.message || "Failed to load your notes overview.");
        setLoadingNotes(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const recentNotes = notes.slice(0, 5);
  const latestNoteDate = notes[0] ? formatNoteDate(notes[0].createdAt) : "No notes yet";

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Private Workspace"
        title={`Welcome, ${user?.email || "Student"}`}
        description="Review your account verification status and a live summary of your personal cloud notes."
        actions={
          <Button asChild>
            <Link to="/notes">
              <NotebookPen className="h-4 w-4" />
              <span>Manage My Notes</span>
            </Link>
          </Button>
        }
      />

      {notesError && (
        <Alert variant="destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{notesError}</AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <SummaryCard
          title="Personal Notes"
          value={loadingNotes ? "..." : String(notes.length)}
          description="Notes stored privately under your authenticated institutional UID."
          icon={FileText}
          badgeText="Firestore Collection: notes"
          actionLabel="Open My Notes"
          onAction={() => navigate("/notes")}
        />

        <SummaryCard
          title="Account Verification"
          value="Verified"
          description={`Authenticated as ${user?.email}`}
          icon={ShieldCheck}
          badgeText="Institutional @ac.bd"
          badgeVariant="success"
        />

        <SummaryCard
          title="Latest Activity"
          value={loadingNotes ? "..." : notes.length > 0 ? "Active" : "Empty"}
          description={
            loadingNotes
              ? "Checking Firestore timestamps..."
              : `Most recent note: ${latestNoteDate}`
          }
          icon={Clock}
          actionLabel={notes.length === 0 ? "Create First Note" : "Add Another Note"}
          onAction={() => navigate("/notes")}
        />
      </div>

      {/* Recent Notes Table */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent Notes Overview</CardTitle>
            <CardDescription>
              Your five most recently created notes synced from Cloud Firestore.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/notes">
              <span>View All Notes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {loadingNotes ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading your notes overview...
            </p>
          ) : recentNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-10 text-center">
              <NotebookPen className="h-8 w-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">No notes saved yet</p>
                <p className="text-xs text-muted-foreground">
                  Create your first study or lecture note on the My Notes page.
                </p>
              </div>
              <Button asChild size="sm">
                <Link to="/notes">Create Note</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden md:table-cell">Preview</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentNotes.map((note) => (
                  <TableRow key={note.id}>
                    <TableCell className="font-medium text-foreground">
                      {note.title}
                    </TableCell>
                    <TableCell className="hidden max-w-md truncate text-muted-foreground md:table-cell">
                      {note.content}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatNoteDate(note.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
