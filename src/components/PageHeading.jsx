import { Badge } from "@/components/ui/badge";

/**
 * Reusable page header with eyebrow badge, main title, subtitle, and optional actions.
 */
export function PageHeading({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        {eyebrow && (
          <Badge variant="secondary" className="font-medium text-primary">
            {eyebrow}
          </Badge>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
