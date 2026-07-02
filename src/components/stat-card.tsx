import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label, value, delta, deltaPositive, icon: Icon, accent = "primary",
}: {
  label: string; value: string; delta?: string; deltaPositive?: boolean;
  icon: LucideIcon;
  accent?: "primary" | "success" | "warning" | "destructive";
}) {
  const accentClass = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning-foreground",
    destructive: "bg-destructive/10 text-destructive",
  }[accent];

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-foreground truncate">{value}</p>
            {delta && (
              <p className={cn("mt-1 text-xs font-medium", deltaPositive ? "text-success" : "text-destructive")}>
                {delta}
              </p>
            )}
          </div>
          <div className={cn("h-10 w-10 rounded-lg grid place-items-center shrink-0", accentClass)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
