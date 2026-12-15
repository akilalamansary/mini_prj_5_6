import { CalendarClock, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatNoteDate } from "@/lib/utils";

/**
 * Modal viewer for reading the full content of a selected note.
 */
export function NoteDetailDialog({ note, open, onOpenChange, onEdit }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug">{note?.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-1.5 pt-1">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Created {formatNoteDate(note?.createdAt)}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {note?.content}
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {note && onEdit && (
            <Button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onEdit(note);
              }}
            >
              <Pencil className="h-4 w-4" />
              <span>Edit Note</span>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
