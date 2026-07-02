import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  Receipt,
  Wallet,
  Landmark,
  HandCoins,
  ShieldCheck,
  ListChecks,
  BarChart3,
  UserCog,
  Settings,
  FolderOpen,
  Bell,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type PageId =
  | "dashboard"
  | "clients"
  | "services"
  | "quotations"
  | "invoices"
  | "payments"
  | "debtors-receivables"
  | "bank-accounts"
 // | "compliance"
  | "tasks"
  //| "documents"
 // | "notifications"
 // | "reports"
  | "users"
  | "settings";

export type NavItem = {
  id: PageId;
  title: string;
  icon: LucideIcon;
};

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Main",
    items: [
      { id: "dashboard", title: "Dashboard", icon: LayoutDashboard },
      { id: "clients", title: "Clients", icon: Users },
      { id: "services", title: "Services", icon: Briefcase },
    ],
  },
  {
    label: "Billing",
    items: [
      { id: "quotations", title: "Quotations", icon: FileText },
      { id: "invoices", title: "Invoices", icon: Receipt },
      { id: "payments", title: "Payments", icon: Wallet },
      { id: "debtors-receivables", title: "Debtors/Receivables", icon: HandCoins },
      { id: "bank-accounts", title: "Bank Accounts", icon: Landmark },
    ],
  },
  {
    label: "Operations",
    items: [
      // { id: "compliance", title: "Compliance", icon: ShieldCheck },
      { id: "tasks", title: "Tasks", icon: ListChecks },
      // { id: "documents", title: "Documents", icon: FolderOpen },
      // { id: "notifications", title: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Admin",
    items: [
      // { id: "reports", title: "Reports", icon: BarChart3 },
      { id: "users", title: "Users", icon: UserCog },
      { id: "settings", title: "Settings", icon: Settings },
    ],
  },
];

export const pageTitles: Record<PageId, string> = {
  dashboard: "Dashboard",
  clients: "Clients",
  services: "Services",
  quotations: "Quotations",
  invoices: "Invoices",
  payments: "Payments",
  "debtors-receivables": "Debtors/Receivables",
  "bank-accounts": "Bank Accounts",
  // { id: "compliance", title: "Compliance", icon: ShieldCheck },
  tasks: "Tasks",
  // documents: "Documents",
  //notifications: "Notifications",
// reports: "Reports",
  users: "Staff & Users",
  settings: "Settings",
};
