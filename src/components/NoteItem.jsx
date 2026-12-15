import { CalendarClock, Eye, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatNoteDate } from "@/lib/utils";

/**
 * Reusable note card component displaying a note's title, preview, timestamp,
 * and action callbacks passed from the parent page.
 */
export function NoteItem({ note, onView, onEdit, onDelete, isEditing = false }) {
  return (
    <Card
      className={
        isEditing
          ? "flex flex-col justify-between border-primary ring-1 ring-primary/30"
          : "flex flex-col justify-between transition-shadow hover:shadow-sm"
      }
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="line-clamp-2 text-base font-semibold leading-snug">
            {note.title}
          </CardTitle>
          {isEditing && <Badge variant="default">Editing</Badge>}
        </div>
        <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
          <span>{formatNoteDate(note.createdAt)}</span>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {note.content}
        </p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onView(note)}
          aria-label={`View ${note.title}`}
        >
          <Eye className="h-4 w-4" />
          <span>View</span>
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(note)}
            aria-label={`Edit ${note.title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => onDelete(note)}
            aria-label={`Delete ${note.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
