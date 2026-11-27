import { createFileRoute } from "@tanstack/react-router";
import { FileDown, FileSpreadsheet, BarChart3, TrendingUp, Users, Receipt, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useApiCollection } from "@/hooks/use-api-collection";
import type { Client, Compliance, Invoice, Payment, Task } from "@/lib/mock-data";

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
  const { items: invoices } = useApiCollection<Invoice>("invoices");
  const { items: compliance } = useApiCollection<Compliance>("compliance");
  const { items: payments } = useApiCollection<Payment>("payments");
  const { items: clients } = useApiCollection<Client>("clients");
  const { items: tasks } = useApiCollection<Task>("tasks");
  const datasets: Record<string, object[]> = {
    "Sales Report": invoices,
    "GST Report": invoices.map(({ id, client, subtotal, cgst, sgst, igst, total, date }) => ({ id, client, date, subtotal, cgst, sgst, igst, total })),
    "Outstanding Report": invoices.map(({ id, client, date, dueDate, total, paid, status }) => ({ id, client, date, dueDate, total, paid, outstanding: total - paid, status })),
    "Client Ledger": clients,
    "Payment Report": payments,
    "Compliance Report": compliance,
    "Revenue Analytics": invoices,
    "Staff Performance": tasks,
  };

  const exportCsv = (name: string, rows: object[]) => {
    if (rows.length === 0) {
      toast.error(`No records available for ${name}`);
      return;
    }
    const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const csv = [keys.join(","), ...rows.map((row) => keys.map((key) => csvCell((row as Record<string, unknown>)[key])).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (invoices.length === 0) {
      toast.error("No invoices available to export");
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("CA-VERSE Invoice Report", 14, 18);
    autoTable(doc, {
      startY: 26,
      head: [["Invoice", "Client", "Date", "Total", "Paid", "Status"]],
      body: invoices.map((invoice) => [invoice.id, invoice.client, invoice.date, String(invoice.total), String(invoice.paid), invoice.status]),
      styles: { fontSize: 8 },
    });
    doc.save("ca-verse-invoices.pdf");
  };

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Export financial, compliance and operational reports"
        actions={
          <>
            <Button variant="outline" onClick={() => exportCsv("sales-report", invoices)}>
              <FileSpreadsheet className="h-4 w-4 mr-1" />Export Excel
            </Button>
            <Button onClick={exportPdf}>
              <FileDown className="h-4 w-4 mr-1" />Export PDF
            </Button>
          </>
        }
      />

      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Standard reports</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {REPORTS.map((r) => (
          <Card key={r.name} className="cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => exportCsv(r.name, datasets[r.name] ?? [])}>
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

function csvCell(value: unknown) {
  const raw = typeof value === "object" && value !== null ? JSON.stringify(value) : String(value ?? "");
  return `"${raw.replaceAll('"', '""')}"`;
}
