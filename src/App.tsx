import { useState } from "react";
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
import { pageTitles, type PageId } from "@/lib/navigation";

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

const PIE_COLORS = ["var(--success)", "var(--warning)", "var(--destructive)"];

export default function App() {
  const [page, setPage] = useState<PageId>("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <DashboardPage onNavigate={setPage} />;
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
        return <NotificationsPage onNavigate={setPage} />;
      case "reports":
        return <ReportsPage />;
      case "users":
        return <UsersPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={setPage} />;
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar activePage={page} onNavigate={setPage} />
      <SidebarInset>
        <TopBar page={page} onNavigate={setPage} />
        <main className="min-h-[calc(100vh-3.5rem)] p-4 sm:p-6 lg:p-8">{renderPage()}</main>
      </SidebarInset>
      <Toaster richColors position="top-right" />
    </SidebarProvider>
  );
}

function TopBar({ page, onNavigate }: { page: PageId; onNavigate: (page: PageId) => void }) {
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Badge variant="secondary">5 new</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onNavigate("compliance")}>
              GSTR-3B due in 6 days
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate("invoices")}>
              Invoice INV-2026-0004 overdue
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate("payments")}>
              Payment received
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onNavigate("notifications")}>
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-2">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                RS
              </div>
              <div className="hidden flex-col items-start leading-tight sm:flex">
                <span className="text-xs font-medium">Rajesh Sharma</span>
                <span className="text-[10px] text-muted-foreground">{pageTitles[page]}</span>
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
            <DropdownMenuItem className="text-destructive">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
