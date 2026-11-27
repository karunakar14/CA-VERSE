import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, HelpCircle, Search } from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { navGroups, type PageId } from "@/lib/navigation";
import { clearCredentials, currentUser, type AppRole, type AuthUser } from "@/lib/auth";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/mock-data";
import { LoginPage } from "@/components/login-page";
import { toast } from "sonner";

import { DashboardPage } from "@/routes/index";
import { ClientsPage } from "@/routes/clients";
import { ServicesPage } from "@/routes/services";
import { QuotationsPage } from "@/routes/quotations";
import { InvoicesPage } from "@/routes/invoices";
import { PaymentsPage } from "@/routes/payments";
import { DebtorsReceivablesPage } from "@/routes/debtors-receivables";
import { BankAccountsPage } from "@/routes/bank-accounts";
import { CompliancePage } from "@/routes/compliance";
import { TasksPage } from "@/routes/tasks";
import { DocumentsPage } from "@/routes/documents";
import { NotificationsPage } from "@/routes/notifications";
import { ReportsPage } from "@/routes/reports";
import { UsersPage } from "@/routes/users";
import { SettingsPage } from "@/routes/settings";

const ROLE_PAGES: Record<AppRole, PageId[]> = {
  "Super Admin": navGroups.flatMap(group => group.items.map(item => item.id)),
  "CA Partner": navGroups.flatMap(group => group.items.map(item => item.id)),
  Accountant: ["dashboard", "clients", "services", "quotations", "invoices", "payments", "debtors-receivables", "bank-accounts", "compliance", "tasks", "documents", "notifications", "reports"],
  Auditor: ["dashboard", "clients", "services", "quotations", "invoices", "payments", "debtors-receivables", "bank-accounts", "compliance", "tasks", "documents", "notifications", "reports"],
  Staff: ["clients", "services", "compliance", "tasks", "documents", "notifications"],
  "Client Portal": ["clients", "invoices", "payments", "documents"],
};

export default function App() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const allowedPages = useMemo(() => new Set(user ? ROLE_PAGES[user.role] : []), [user]);
  useEffect(() => {
    currentUser().then(setUser).catch(clearCredentials).finally(() => setCheckingSession(false));
  }, []);
  useEffect(() => {
    if (user && allowedPages.size > 0 && !allowedPages.has(page)) setPage(allowedPages.values().next().value ?? "clients");
  }, [user, allowedPages, page]);
  const navigate = (next: PageId) => { if (allowedPages.has(next)) setPage(next); };

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <DashboardPage onNavigate={navigate} />;
      case "clients":
        return <ClientsPage />;
      case "services":
        return <ServicesPage />;
      case "quotations":
        return <QuotationsPage />;
      case "invoices":
        return <InvoicesPage />;
      case "payments":
        return <PaymentsPage />;
      case "debtors-receivables":
        return <DebtorsReceivablesPage />;
      case "bank-accounts":
        return <BankAccountsPage />;
      case "compliance":
        return <CompliancePage />;
      case "tasks":
        return <TasksPage />;
      case "documents":
        return <DocumentsPage />;
      case "notifications":
        return <NotificationsPage onNavigate={navigate} />;
      case "reports":
        return <ReportsPage />;
      case "users":
        return <UsersPage canManage={user?.role === "Super Admin"} />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={setPage} />;
    }
  };

  if (checkingSession) return <main className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading your account…</main>;
  if (!user) return <LoginPage onAuthenticated={setUser} />;
  if (!allowedPages.has(page)) return <main className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading your workspace…</main>;
  return (
    <SidebarProvider>
      <AppSidebar activePage={page} onNavigate={navigate} user={user} allowedPages={allowedPages} />
      <SidebarInset>
        <TopBar page={page} onNavigate={navigate} user={user} allowedPages={allowedPages} onSignOut={() => { clearCredentials(); setUser(null); }} />
        <main className="min-h-[calc(100vh-3.5rem)] p-4 sm:p-6 lg:p-8">{renderPage()}</main>
      </SidebarInset>
      <Toaster richColors position="top-right" />
    </SidebarProvider>
  );
}

function TopBar({ page, onNavigate, user, allowedPages, onSignOut }: { page: PageId; onNavigate: (page: PageId) => void; user: AuthUser; allowedPages: Set<PageId>; onSignOut: () => void }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const readStorageKey = `caverse.notifications.read.${user.email.toLowerCase()}`;
  const [readIds, setReadIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(readStorageKey) ?? "[]") as string[]; }
    catch { return []; }
  });
  const loadNotifications = useCallback(async () => {
    try {
      setNotifications(await api.list<Notification>("notifications"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load notifications");
    }
  }, []);
  useEffect(() => { void loadNotifications(); }, [loadNotifications]);
  const unreadCount = notifications.filter(notification => !readIds.includes(notification.id)).length;
  const markRead = (ids: string[]) => {
    setReadIds(current => {
      const next = Array.from(new Set([...current, ...ids]));
      localStorage.setItem(readStorageKey, JSON.stringify(next));
      return next;
    });
  };
  const openNotification = (notification: Notification) => {
    markRead([notification.id]);
    const text = `${notification.title} ${notification.description}`.toLowerCase();
    const destination: PageId = /gstr|dsc|compliance|gst/.test(text) ? "compliance"
      : /invoice|quotation/.test(text) ? "invoices"
        : /payment|upi|paid/.test(text) ? "payments"
          : /task/.test(text) ? "tasks"
            : /client|onboard/.test(text) ? "clients" : "notifications";
    onNavigate(allowedPages.has(destination) ? destination : "notifications");
  };
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card/80 px-3 backdrop-blur sm:px-4">
      <SidebarTrigger />
      <div className="relative hidden flex-1 max-w-md md:block">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search clients, invoices, tasks..." className="h-9 bg-background pl-8" />
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
          <HelpCircle className="h-4 w-4" />
        </Button>
        {user.role !== "Client Portal" && <DropdownMenu onOpenChange={open => { if (open) void loadNotifications(); }}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}>
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-semibold leading-none text-destructive-foreground">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-1rem))]">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Badge variant="secondary">{unreadCount} unread</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-80 overflow-y-auto">
              {notifications.slice(0, 6).map(notification => (
                <DropdownMenuItem key={notification.id} onClick={() => openNotification(notification)} className="items-start gap-2 py-2.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${readIds.includes(notification.id) ? "bg-muted" : "bg-primary"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{notification.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{notification.description}</span>
                    <span className="mt-1 block text-[10px] text-muted-foreground">{notification.time}</span>
                  </span>
                </DropdownMenuItem>
              ))}
              {notifications.length === 0 && <p className="px-3 py-5 text-center text-sm text-muted-foreground">You’re all caught up.</p>}
            </div>
            {unreadCount > 0 && <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => markRead(notifications.map(notification => notification.id))} className="justify-center text-xs text-muted-foreground">
                Mark all as read
              </DropdownMenuItem>
            </>}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onNavigate("notifications")}>
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-2">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                RS
              </div>
              <div className="hidden flex-col items-start leading-tight sm:flex">
                <span className="text-xs font-medium">{user.name}</span>
                <span className="text-[10px] text-muted-foreground">{user.role}</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate("settings")}>Settings</DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={onSignOut}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
