import { createFileRoute } from "@tanstack/react-router";
import { FileDown, FileSpreadsheet, BarChart3, TrendingUp, Users, Receipt, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/reports")({ component: ReportsPage });

const REPORTS = [
  { name: "Sales Report", desc: "Invoice-wise revenue & GST split", icon: Receipt },
  { name: "GST Report", desc: "GSTR-1, 3B summaries by period", icon: ShieldCheck },
  { name: "Outstanding Report", desc: "Aging analysis of receivables", icon: Wallet },
  { name: "Client Ledger", desc: "Client-wise dues & receipts", icon: Users },
  { name: "Payment Report", desc: "Mode-wise collections", icon: Wallet },
  { name: "Compliance Report", desc: "Filing status across clients", icon: ShieldCheck },
  { name: "Revenue Analytics", desc: "Trends, growth, forecasts", icon: TrendingUp },
  { name: "Staff Performance", desc: "Tasks completed & timeliness", icon: BarChart3 },
];

export function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Export financial, compliance and operational reports"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("Excel export queued")}>
              <FileSpreadsheet className="h-4 w-4 mr-1" />Export Excel
            </Button>
            <Button onClick={() => toast.success("PDF export queued")}>
              <FileDown className="h-4 w-4 mr-1" />Export PDF
            </Button>
          </>
        }
      />

      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Standard reports</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {REPORTS.map((r) => (
          <Card key={r.name} className="cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => toast.success(`Generating ${r.name}...`)}>
            <CardContent className="p-4">
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center mb-3">
                <r.icon className="h-4 w-4" />
              </div>
              <p className="font-medium text-sm">{r.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
