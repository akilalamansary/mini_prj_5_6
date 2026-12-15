import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Reusable summary metric card used on the dashboard and landing sections.
 */
export function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  badgeText,
  badgeVariant = "secondary",
  actionLabel,
  onAction,
}) {
  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="space-y-1">
          <CardDescription className="text-xs font-semibold uppercase tracking-wider">
            {title}
          </CardDescription>
          <CardTitle className="text-2xl font-bold">{value}</CardTitle>
        </div>
        {Icon && (
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="h-5 w-5" />
          </span>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
        {badgeText && <Badge variant={badgeVariant}>{badgeText}</Badge>}
      </CardContent>

      {actionLabel && onAction && (
        <CardFooter>
          <Button type="button" variant="outline" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
