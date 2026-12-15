import { useEffect, useState } from "react";
import { AlertCircle, Plus, Save, X } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
  validateNoteForm,
} from "@/lib/validation";

/**
 * Reusable form component for creating or editing a personal note.
 */
export function NoteForm({ editingNote, onSubmit, onCancel, isSubmitting = false }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const isEditing = Boolean(editingNote);

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title || "");
      setContent(editingNote.content || "");
    } else {
      setTitle("");
      setContent("");
    }
    setErrors({});
    setSubmitError("");
  }, [editingNote]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const validation = validateNoteForm({ title, content });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    try {
      await onSubmit({ title: title.trim(), content: content.trim() });
      if (!isEditing) {
        setTitle("");
        setContent("");
      }
    } catch (error) {
      setSubmitError(error?.message || "Failed to save note. Please try again.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Note" : "Add a New Note"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Update your selected note below. Changes sync directly to Firestore."
            : "Create a personal study or campus note stored privately under your account."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {submitError && (
            <Alert variant="destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="note-title">Title</Label>
              <span className="text-xs text-muted-foreground">
                {title.length}/{NOTE_TITLE_MAX_LENGTH}
              </span>
            </div>
            <Input
              id="note-title"
              name="title"
              type="text"
              placeholder="e.g., CSE-2340 Mid-Term Checklist"
              value={title}
              maxLength={NOTE_TITLE_MAX_LENGTH}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
              }}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && (
              <p className="text-xs font-medium text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="note-content">Content</Label>
              <span className="text-xs text-muted-foreground">
                {content.length}/{NOTE_CONTENT_MAX_LENGTH}
              </span>
            </div>
            <Textarea
              id="note-content"
              name="content"
              rows={5}
              placeholder="Write your lecture notes, lab reminders, or assignment tasks..."
              value={content}
              maxLength={NOTE_CONTENT_MAX_LENGTH}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: "" }));
              }}
              aria-invalid={Boolean(errors.content)}
            />
            {errors.content && (
              <p className="text-xs font-medium text-destructive">{errors.content}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" disabled={isSubmitting}>
              {isEditing ? (
                <>
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? "Saving changes..." : "Save Changes"}</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>{isSubmitting ? "Adding note..." : "Add Note"}</span>
                </>
              )}
            </Button>

            {isEditing && onCancel && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={onCancel}
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
