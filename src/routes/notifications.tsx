import { createFileRoute } from "@tanstack/react-router";
import { Bell, AlertTriangle, CheckCircle2, Info, AlertOctagon, Settings as SettingsIcon } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type Notification } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/notifications")({ component: NotificationsPage });

const ICONS = {
  warning: AlertTriangle,
  danger: AlertOctagon,
  success: CheckCircle2,
  info: Info,
};
const TONE = {
  warning: "bg-warning/15 text-warning-foreground",
  danger: "bg-destructive/10 text-destructive",
  success: "bg-success/15 text-success",
  info: "bg-primary/10 text-primary",
};

export function NotificationsPage({
  onNavigate,
}: {
  onNavigate?: (page: "settings") => void;
}) {
  const { items: notifications } = useApiCollection<Notification>("notifications");
  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="In-app, email and WhatsApp alerts"
        actions={
          <Button variant="outline" onClick={() => onNavigate?.("settings")}>
            <SettingsIcon className="h-4 w-4 mr-1" />
            Preferences
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0 divide-y">
          {notifications.map((n) => {
            const Icon = ICONS[n.type];
            return (
              <div key={n.id} className="flex items-start gap-3 p-4 hover:bg-muted/40 transition-colors">
                <div className={cn("h-9 w-9 rounded-lg grid place-items-center shrink-0", TONE[n.type])}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.description}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
              </div>
            );
          })}
          {notifications.length === 0 && (
            <div className="p-12 text-center text-sm text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
              You're all caught up
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
