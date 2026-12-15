import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, NotebookPen, Search } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { NoteForm } from "@/components/NoteForm";
import { NoteItem } from "@/components/NoteItem";
import { DeleteNoteDialog } from "@/components/DeleteNoteDialog";
import { NoteDetailDialog } from "@/components/NoteDetailDialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import {
  createNote,
  deleteNote,
  subscribeToUserNotes,
  updateNote,
} from "@/services/notesService";

export function NotesPage() {
  const { user } = useAuth();

  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [notesError, setNotesError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [viewingNote, setViewingNote] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
        setNotesError(error?.message || "Failed to load your notes from Firestore.");
        setLoadingNotes(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (note) =>
        (note.title || "").toLowerCase().includes(q) ||
        (note.content || "").toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  async function handleSaveNote(payload) {
    setFeedback(null);
    setIsSubmitting(true);

    try {
      if (editingNote) {
        await updateNote(editingNote.id, payload);
        setFeedback({ type: "success", message: "Note updated successfully." });
        setEditingNote(null);
      } else {
        await createNote({ ...payload, userId: user.uid });
        setFeedback({ type: "success", message: "New note added to your workspace." });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete(note) {
    setFeedback(null);
    setIsDeleting(true);

    try {
      await deleteNote(note.id);
      if (editingNote?.id === note.id) {
        setEditingNote(null);
      }
      setDeletingNote(null);
      setFeedback({ type: "success", message: `Deleted "${note.title}".` });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error?.message || "Failed to delete the selected note.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Cloud Notes"
        title="My Notes"
        description="Add, view, edit, and remove your personal notes. Only your verified account can read or modify them."
        actions={
          <Badge variant="secondary" className="px-3 py-1 text-xs">
            {notes.length} {notes.length === 1 ? "note" : "notes"} total
          </Badge>
        }
      />

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          {feedback.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      {notesError && (
        <Alert variant="destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{notesError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Note Form Column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <NoteForm
              editingNote={editingNote}
              onSubmit={handleSaveNote}
              onCancel={() => setEditingNote(null)}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>

        {/* Notes List Column */}
        <div className="space-y-5 lg:col-span-7">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search your notes"
              placeholder="Filter notes by title or content..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loadingNotes ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Loading your personal notes...
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <NotebookPen className="h-9 w-9 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-foreground">
                  {notes.length === 0 ? "Your notes workspace is empty" : "No matching notes"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {notes.length === 0
                    ? "Use the form to add your first personal course or study note."
                    : "Try adjusting your search filter to see other notes."}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredNotes.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  isEditing={editingNote?.id === note.id}
                  onView={(selected) => setViewingNote(selected)}
                  onEdit={(selected) => {
                    setEditingNote(selected);
                    setFeedback(null);
                  }}
                  onDelete={(selected) => setDeletingNote(selected)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <NoteDetailDialog
        note={viewingNote}
        open={Boolean(viewingNote)}
        onOpenChange={(open) => {
          if (!open) setViewingNote(null);
        }}
        onEdit={(selected) => setEditingNote(selected)}
      />

      <DeleteNoteDialog
        note={deletingNote}
        open={Boolean(deletingNote)}
        onOpenChange={(open) => {
          if (!open) setDeletingNote(null);
        }}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
