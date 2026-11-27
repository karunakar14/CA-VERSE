import { canMutate } from "@/lib/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Receipt, Wallet, TrendingUp, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inr, type Payment, type Invoice } from "@/lib/mock-data";
import { useApiCollection } from "@/hooks/use-api-collection";

export const Route = createFileRoute("/payments")({ component: PaymentsPage });

type FormValues = {
  invoiceId: string; amount: number; date: string;
  mode: Payment["mode"]; reference: string; bank?: string;
};

export function PaymentsPage() {
  const { items, create, update } = useApiCollection<Payment>("payments");
  const canEdit = canMutate("payments");
  const { items: invoices } = useApiCollection<Invoice>("invoices");
  const [open, setOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const { register, handleSubmit, setValue, reset, watch } = useForm<FormValues>({
    defaultValues: { mode: "Bank Transfer", date: new Date().toISOString().slice(0, 10) },
  });
  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    setValue: setEditValue,
    reset: resetEdit,
    watch: watchEdit,
  } = useForm<FormValues>({
    defaultValues: { mode: "Bank Transfer", date: new Date().toISOString().slice(0, 10) },
  });

  useEffect(() => {
    if (!editingPayment) return;
    resetEdit({
      invoiceId: editingPayment.invoiceId,
      amount: editingPayment.amount,
      date: editingPayment.date,
      mode: editingPayment.mode,
      reference: editingPayment.reference,
      bank: editingPayment.bank,
    });
  }, [editingPayment, resetEdit]);

  const total = items.reduce((s, i) => s + i.amount, 0);
  const last30 = items.filter((p) => Date.now() - new Date(p.date).getTime() < 30 * 86400000)
    .reduce((s, p) => s + p.amount, 0);

  const onSubmit = async (d: FormValues) => {
    const inv = invoices.find((i) => i.id === d.invoiceId);
    const p = await create({
      invoiceId: d.invoiceId, client: inv?.client ?? "—",
      amount: Number(d.amount), date: d.date, mode: d.mode,
      reference: d.reference, bank: d.bank,
    });
    if (!p) return;
    toast.success(`Receipt ${p.id} recorded`);
    reset(); setOpen(false);
  };

  const onEditSubmit = async (d: FormValues) => {
    if (!editingPayment) return;
    const inv = invoices.find((i) => i.id === d.invoiceId);
    const next: Payment = {
      ...editingPayment,
      invoiceId: d.invoiceId,
      client: inv?.client ?? "—",
      amount: Number(d.amount),
      date: d.date,
      mode: d.mode,
      reference: d.reference,
      bank: d.bank,
    };
    if (!(await update(next))) return;
    toast.success(`Receipt ${next.id} updated`);
    setEditingPayment(null);
    resetEdit();
  };

  return (
    <>
      <PageHeader
        title="Payments"
        subtitle="Track collections, generate receipts, send reminders"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button disabled={!canEdit}><Plus className="h-4 w-4 mr-1" />Record Payment</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Record a payment</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Invoice *</Label>
                  <Select onValueChange={(v) => setValue("invoiceId", v)}>
                    <SelectTrigger><SelectValue placeholder="Select invoice" /></SelectTrigger>
                    <SelectContent>
                      {invoices.filter((i) => i.status !== "Paid").map((i) =>
                        <SelectItem key={i.id} value={i.id}>{i.id} — {i.client} · {inr(i.total - i.paid)} due</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Amount (₹) *</Label>
                  <Input type="number" {...register("amount", { required: true, min: 1 })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Date</Label>
                  <Input type="date" {...register("date")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Mode</Label>
                  <Select defaultValue="Bank Transfer" onValueChange={(v) => setValue("mode", v as Payment["mode"])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Bank Transfer", "UPI", "Cheque", "Cash", "Card"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Bank</Label>
                  <Input {...register("bank")} placeholder="HDFC Bank" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>UTR / Ref number</Label>
                  <Input {...register("reference", { required: true })} placeholder="UTR8821AB" />
                </div>
                <DialogFooter className="col-span-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Save</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total collected" value={inr(total)} icon={Wallet} accent="success" />
        <StatCard label="Last 30 days" value={inr(last30)} icon={TrendingUp} accent="primary" />
        <StatCard label="Receipts" value={String(items.length)} icon={Receipt} accent="primary" />
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt #</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.id}</TableCell>
                  <TableCell className="font-mono text-xs">{p.invoiceId}</TableCell>
                  <TableCell className="font-medium">{p.client}</TableCell>
                  <TableCell className="text-muted-foreground">{p.date}</TableCell>
                  <TableCell><span className="text-xs px-2 py-0.5 rounded bg-muted">{p.mode}</span></TableCell>
                  <TableCell className="font-mono text-xs">{p.reference}</TableCell>
                  <TableCell>{p.bank ?? "—"}</TableCell>
                  <TableCell className="text-right font-semibold text-success">{inr(p.amount)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!canEdit}
                      onClick={() => setEditingPayment(p)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingPayment)} onOpenChange={(open) => !open && setEditingPayment(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit payment</DialogTitle></DialogHeader>
          <form onSubmit={handleEditSubmit(onEditSubmit)} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Invoice *</Label>
              <Select value={watchEdit("invoiceId")} onValueChange={(v) => setEditValue("invoiceId", v)}>
                <SelectTrigger><SelectValue placeholder="Select invoice" /></SelectTrigger>
                <SelectContent>
                  {invoices.map((i) => (
                    <SelectItem key={i.id} value={i.id}>{i.id} — {i.client} · {inr(i.total - i.paid)} due</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Amount (₹) *</Label>
              <Input type="number" {...editRegister("amount", { required: true, min: 1 })} />
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" {...editRegister("date")} />
            </div>
            <div className="space-y-1.5">
              <Label>Mode</Label>
              <Select value={watchEdit("mode")} onValueChange={(v) => setEditValue("mode", v as Payment["mode"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Bank Transfer", "UPI", "Cheque", "Cash", "Card"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Bank</Label>
              <Input {...editRegister("bank")} placeholder="HDFC Bank" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>UTR / Ref number</Label>
              <Input {...editRegister("reference", { required: true })} placeholder="UTR8821AB" />
            </div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditingPayment(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
