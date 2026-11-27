import { useMemo, useState } from "react";
import { HandCoins, Search, ArrowRightLeft, ReceiptText, Wallet } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { inr, type Client, type Invoice, type Payment } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

const MONTHS = [
  { value: "all", label: "All Months" },
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

type ClientSummary = {
  key: string;
  client: Client;
  invoiced: number;
  received: number;
  outstanding: number;
  invoiceCount: number;
  paymentCount: number;
  lastActivity?: string;
};

type LedgerRow = {
  date: string;
  kind: "Invoice" | "Payment";
  invoiceId: string;
  invoiceAmount: number | null;
  paymentId: string | null;
  paymentAmount: number | null;
  runningBalance: number;
};

export function DebtorsReceivablesPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientSummary | null>(null);
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const { items: clients } = useApiCollection<Client>("clients");
  const { items: invoices } = useApiCollection<Invoice>("invoices");
  const { items: payments } = useApiCollection<Payment>("payments");

  const summaries = useMemo(() => buildSummaries(clients, invoices, payments), [clients, invoices, payments]);
  const filteredSummaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return summaries.filter((row) => {
      const name = getClientLabel(row.client).toLowerCase();
      return !q || name.includes(q) || row.client.id.toLowerCase().includes(q);
    });
  }, [search, summaries]);

  const totals = useMemo(() => {
    return summaries.reduce(
      (acc, row) => {
        acc.invoiced += row.invoiced;
        acc.received += row.received;
        acc.outstanding += row.outstanding;
        return acc;
      },
      { invoiced: 0, received: 0, outstanding: 0 },
    );
  }, [summaries]);

  const history = useMemo(() => {
    if (!selectedClient) return null;
    return buildLedger(selectedClient.client, yearFilter, monthFilter, invoices, payments);
  }, [selectedClient, yearFilter, monthFilter, invoices, payments]);

  const years = useMemo(() => getYears(invoices, payments), [invoices, payments]);

  return (
    <>
      <PageHeader
        title="Debtors/Receivables"
        subtitle="Client-wise invoices, receipts and outstanding balances"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Invoiced" value={inr(totals.invoiced)} icon={ReceiptText} accent="primary" />
        <StatCard label="Total Received" value={inr(totals.received)} icon={Wallet} accent="success" />
        <StatCard label="Outstanding" value={inr(totals.outstanding)} icon={HandCoins} accent="warning" />
        <StatCard label="Clients" value={String(summaries.length)} icon={ArrowRightLeft} accent="primary" />
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clients..."
                className="pl-8"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Click a client name to open their history.
            </div>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Invoices</TableHead>
                  <TableHead>Payments</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead>Last Activity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSummaries.map((row) => (
                  <TableRow key={row.client.id}>
                    <TableCell>
                      <Button
                        variant="link"
                        className="h-auto p-0 text-left font-medium text-foreground"
                        onClick={() => setSelectedClient(row)}
                      >
                        {getClientLabel(row.client)}
                      </Button>
                      <div className="text-xs text-muted-foreground">{row.client.id}</div>
                    </TableCell>
                    <TableCell>{inr(row.invoiced)}</TableCell>
                    <TableCell>{inr(row.received)}</TableCell>
                    <TableCell className="text-right font-semibold">{inr(row.outstanding)}</TableCell>
                    <TableCell className="text-muted-foreground">{row.lastActivity ?? "—"}</TableCell>
                  </TableRow>
                ))}
                {filteredSummaries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      No clients found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selectedClient)} onOpenChange={(open) => !open && setSelectedClient(null)}>
        <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedClient ? `${getClientLabel(selectedClient.client)} history` : "Client history"}
            </DialogTitle>
          </DialogHeader>

          {selectedClient && history && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <MiniStat label="Outstanding balance" value={inr(selectedClient.outstanding)} />
                <MiniStat label="Invoiced" value={inr(selectedClient.invoiced)} />
                <MiniStat label="Received" value={inr(selectedClient.received)} />
                <MiniStat label="Records in period" value={String(history.filteredRows.length)} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Year</Label>
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      {years.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Month</Label>
                  <Select value={monthFilter} onValueChange={setMonthFilter}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MONTHS.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Invoice ID</TableHead>
                      <TableHead className="text-right">Invoice Amount</TableHead>
                      <TableHead>Payment ID</TableHead>
                      <TableHead className="text-right">Payment Amount</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.filteredRows.map((row) => (
                      <TableRow key={`${row.kind}-${row.date}-${row.invoiceId}-${row.paymentId ?? "na"}`}>
                        <TableCell className="text-muted-foreground">{row.date}</TableCell>
                        <TableCell>
                          <span className="rounded bg-muted px-2 py-0.5 text-xs">{row.kind}</span>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{row.invoiceId || "—"}</TableCell>
                        <TableCell className="text-right">{row.invoiceAmount ? inr(row.invoiceAmount) : "—"}</TableCell>
                        <TableCell className="font-mono text-xs">{row.paymentId ?? "—"}</TableCell>
                        <TableCell className="text-right">{row.paymentAmount ? inr(row.paymentAmount) : "—"}</TableCell>
                        <TableCell className="text-right font-semibold">{inr(row.runningBalance)}</TableCell>
                      </TableRow>
                    ))}
                    {history.filteredRows.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                          No records found for the selected month and year.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="text-xs text-muted-foreground">
                Opening balance: {inr(history.openingBalance)} · Closing balance: {inr(history.closingBalance)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function buildSummaries(clientList: Client[], invoices: Invoice[], payments: Payment[]): ClientSummary[] {
  return clientList
    .map((client) => {
      const key = getClientLabel(client);
      const clientInvoices = invoices.filter((invoice) => invoice.client === key);
      const clientPayments = payments.filter((payment) => payment.client === key);
      const invoiced = clientInvoices.reduce((sum, invoice) => sum + invoice.total, 0);
      const received = clientPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const lastActivity = [...clientInvoices.map((i) => i.date), ...clientPayments.map((p) => p.date)]
        .sort()
        .at(-1);

      return {
        key,
        client,
        invoiced,
        received,
        outstanding: invoiced - received,
        invoiceCount: clientInvoices.length,
        paymentCount: clientPayments.length,
        lastActivity,
      };
    })
    .sort((a, b) => b.outstanding - a.outstanding);
}

function buildLedger(client: Client, yearFilter: string, monthFilter: string, invoices: Invoice[], payments: Payment[]) {
  const clientKey = getClientLabel(client);
  const invoiceRows = invoices
    .filter((invoice) => invoice.client === clientKey)
    .map((invoice) => ({
      date: invoice.date,
      kind: "Invoice" as const,
      invoiceId: invoice.id,
      invoiceAmount: invoice.total,
      paymentId: null,
      paymentAmount: null,
      delta: invoice.total,
    }));

  const paymentRows = payments
    .filter((payment) => payment.client === clientKey)
    .map((payment) => ({
      date: payment.date,
      kind: "Payment" as const,
      invoiceId: payment.invoiceId,
      invoiceAmount: null,
      paymentId: payment.id,
      paymentAmount: payment.amount,
      delta: -payment.amount,
    }));

  const allRows = [...invoiceRows, ...paymentRows].sort((a, b) => {
    if (a.date === b.date) {
      return a.kind === b.kind ? 0 : a.kind === "Invoice" ? -1 : 1;
    }
    return a.date.localeCompare(b.date);
  });

  const filteredRows = allRows.filter((row) => matchesPeriod(row.date, yearFilter, monthFilter));
  const openingBalance = allRows
    .filter((row) => isBeforeFilterWindow(row.date, yearFilter, monthFilter))
    .reduce((sum, row) => sum + row.delta, 0);

  let running = openingBalance;
  const rowsWithBalance: LedgerRow[] = filteredRows.map((row) => {
    running += row.delta;
    return {
      date: row.date,
      kind: row.kind,
      invoiceId: row.invoiceId,
      invoiceAmount: row.invoiceAmount,
      paymentId: row.paymentId,
      paymentAmount: row.paymentAmount,
      runningBalance: running,
    };
  });

  return {
    filteredRows: rowsWithBalance,
    openingBalance,
    closingBalance: running,
  };
}

function matchesPeriod(dateStr: string, yearFilter: string, monthFilter: string) {
  const date = new Date(dateStr);
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  if (yearFilter !== "all" && year !== yearFilter) return false;
  if (monthFilter !== "all" && month !== monthFilter) return false;
  return true;
}

function isBeforeFilterWindow(dateStr: string, yearFilter: string, monthFilter: string) {
  if (yearFilter === "all") return false;

  const date = new Date(dateStr);
  const year = String(date.getFullYear());
  if (year < yearFilter) return true;
  if (year > yearFilter) return false;

  if (monthFilter === "all") {
    return false;
  }

  const month = String(date.getMonth() + 1).padStart(2, "0");
  return month < monthFilter;
}

function getYears(invoices: Invoice[], payments: Payment[]) {
  const yearSet = new Set<number>();
  [...invoices, ...payments].forEach((record) => {
    yearSet.add(new Date(record.date).getFullYear());
  });
  return [...yearSet].sort((a, b) => b - a).map(String);
}

function getClientLabel(client: Client) {
  return client.firmName ?? client.name;
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/30 p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-base font-semibold">{value}</div>
    </div>
  );
}
