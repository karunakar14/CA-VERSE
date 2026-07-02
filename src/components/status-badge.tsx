import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const map: Record<string, string> = {
  Active: "bg-success/15 text-success border-success/30",
  Inactive: "bg-muted text-muted-foreground border-border",
  Paid: "bg-success/15 text-success border-success/30",
  Filed: "bg-success/15 text-success border-success/30",
  Approved: "bg-success/15 text-success border-success/30",
  Done: "bg-success/15 text-success border-success/30",
  Sent: "bg-primary/10 text-primary border-primary/30",
  Draft: "bg-muted text-muted-foreground border-border",
  Todo: "bg-muted text-muted-foreground border-border",
  "In Progress": "bg-primary/10 text-primary border-primary/30",
  Review: "bg-warning/15 text-warning-foreground border-warning/40",
  Pending: "bg-warning/15 text-warning-foreground border-warning/40",
  Partial: "bg-warning/15 text-warning-foreground border-warning/40",
  Unpaid: "bg-muted text-muted-foreground border-border",
  Overdue: "bg-destructive/10 text-destructive border-destructive/30",
  Rejected: "bg-destructive/10 text-destructive border-destructive/30",
  Expired: "bg-destructive/10 text-destructive border-destructive/30",
  Urgent: "bg-destructive/10 text-destructive border-destructive/30",
  High: "bg-warning/15 text-warning-foreground border-warning/40",
  Medium: "bg-primary/10 text-primary border-primary/30",
  Low: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", map[status] ?? "bg-muted text-muted-foreground border-border")}>
      {status}
    </Badge>
  );
}
